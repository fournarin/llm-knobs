// The numbers behind every lesson. Pure functions only, no DOM, so the same
// file runs in the browser (window.LK) and under `node --test`.
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- random
  // Small seeded PRNG (mulberry32) so a "sample 200 times" run is repeatable.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleIndex(probs, u) {
    let acc = 0;
    for (let i = 0; i < probs.length; i++) {
      acc += probs[i];
      if (u < acc) return i;
    }
    // floating point leftovers: return the last index with mass
    for (let i = probs.length - 1; i >= 0; i--) if (probs[i] > 0) return i;
    return probs.length - 1;
  }

  // ------------------------------------------------------- 01 sampling
  // Chances as a whole number of slips that always add up to `total`.
  // Round down, then hand the leftovers to whoever lost the most in rounding.
  function slipCounts(probs, total) {
    const exact = probs.map((p) => p * total), n = exact.map(Math.floor);
    const left = Math.round(total - n.reduce((a, b) => a + b, 0));
    exact.map((x, i) => [x - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, left).forEach(([, i]) => { n[i]++; });
    return n;
  }

  // softmax(logits / T). Subtract the max first so exp() never overflows.
  function softmax(logits, temperature) {
    const T = temperature === undefined ? 1 : temperature;
    if (!(T > 0)) throw new Error("temperature must be > 0 (T = 0 means greedy: use argmax)");
    const scaled = logits.map((z) => z / T);
    const m = Math.max(...scaled);
    const e = scaled.map((z) => Math.exp(z - m));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / s);
  }

  function renormalize(probs, keep) {
    const s = probs.reduce((a, p, i) => a + (keep[i] ? p : 0), 0);
    return probs.map((p, i) => (keep[i] ? p / s : 0));
  }

  // Indices sorted by probability, highest first (ties keep original order).
  function order(probs) {
    return probs.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
  }

  // top-k: keep the k most likely tokens. k <= 0 means "off".
  function topKMask(probs, k) {
    if (!k || k <= 0 || k >= probs.length) return probs.map(() => true);
    const keep = probs.map(() => false);
    order(probs).slice(0, k).forEach((i) => (keep[i] = true));
    return keep;
  }

  // top-p (nucleus): the smallest set of most likely tokens whose total
  // probability is >= p. The token that crosses the line is kept.
  function topPMask(probs, p) {
    if (p >= 1) return probs.map((x) => x > 0);
    const keep = probs.map(() => false);
    let acc = 0;
    for (const i of order(probs)) {
      if (probs[i] <= 0) break;
      keep[i] = true;
      acc += probs[i];
      if (acc >= p) break;
    }
    return keep;
  }

  // The full pipeline used on the page: temperature, then top-k, then top-p.
  // Returns the distribution before filtering, the mask, and the final one.
  function samplingPipeline(logits, opts) {
    const T = opts.temperature;
    const before = softmax(logits, T);
    const kMask = topKMask(before, opts.topK);
    const afterK = renormalize(before, kMask);
    const pMask = topPMask(afterK, opts.topP);
    const keep = kMask.map((k, i) => k && pMask[i]);
    const after = renormalize(before, keep);
    return { before, keep, after };
  }

  function entropyBits(probs) {
    return -probs.reduce((a, p) => (p > 0 ? a + p * Math.log2(p) : a), 0);
  }

  // ------------------------------------------------------- 02 KV cache
  const BYTES = { fp32: 4, fp16: 2, bf16: 2, fp8: 1, int8: 1, int4: 0.5 };

  // For every token, every layer stores one K and one V vector per KV head.
  //   bytes/token = 2 * layers * kv_heads * head_dim * bytes_per_value
  function kvBytesPerToken(cfg, dtype) {
    const b = BYTES[dtype];
    if (b === undefined) throw new Error("unknown dtype " + dtype);
    return 2 * cfg.layers * cfg.kvHeads * cfg.headDim * b;
  }

  function kvBytes(cfg, dtype, tokens, batch) {
    return kvBytesPerToken(cfg, dtype) * tokens * (batch || 1);
  }

  function weightBytes(cfg, dtype) {
    return cfg.params * BYTES[dtype];
  }

  // How many K/V vector computations n decoding steps cost, per layer and head.
  // Without a cache, step t recomputes K and V for all t tokens so far.
  function kvWorkWithoutCache(n) { return (n * (n + 1)) / 2; }
  function kvWorkWithCache(n) { return n; }

  // Largest batch * tokens that fits in what is left after the weights.
  function maxCachedTokens(cfg, kvDtype, weightDtype, gpuBytes) {
    const free = gpuBytes - weightBytes(cfg, weightDtype);
    if (free <= 0) return 0;
    return Math.floor(free / kvBytesPerToken(cfg, kvDtype));
  }

  // ------------------------------------------- 03 speculative decoding
  // Leviathan, Kalman, Matias (2023), arXiv:2211.17192.
  // alpha: expected acceptance rate. gamma: draft tokens per round.
  // c: time of one draft-model run / time of one target-model run.

  // Eq. (1): expected tokens produced per round (accepted drafts + 1 from target).
  function expectedTokensPerRound(alpha, gamma) {
    if (alpha >= 1) return gamma + 1;
    return (1 - Math.pow(alpha, gamma + 1)) / (1 - alpha);
  }

  // Theorem 3.8: expected improvement in walltime over plain decoding.
  function walltimeSpeedup(alpha, gamma, c) {
    return expectedTokensPerRound(alpha, gamma) / (gamma * c + 1);
  }

  function bestGamma(alpha, c, maxGamma) {
    let best = 1, bestS = -Infinity;
    for (let g = 1; g <= (maxGamma || 16); g++) {
      const s = walltimeSpeedup(alpha, g, c);
      if (s > bestS) { bestS = s; best = g; }
    }
    return { gamma: best, speedup: bestS };
  }

  // Probability that one drafted token is accepted when the draft samples
  // from q and the target is p: sum over tokens of min(p, q).
  function acceptanceRate(p, q) {
    return p.reduce((a, pi, i) => a + Math.min(pi, q[i]), 0);
  }

  // One step of speculative sampling for a single position (Section 2.3):
  // draw x ~ q; keep it with probability min(1, p(x)/q(x)); otherwise
  // draw from norm(max(0, p - q)). The result is distributed exactly as p.
  function speculativeSample(p, q, rand) {
    const x = sampleIndex(q, rand());
    const ratio = q[x] > 0 ? p[x] / q[x] : 0;
    if (rand() < Math.min(1, ratio)) return { token: x, accepted: true };
    const resid = p.map((pi, i) => Math.max(0, pi - q[i]));
    const s = resid.reduce((a, b) => a + b, 0);
    const norm = resid.map((r) => r / s);
    return { token: sampleIndex(norm, rand()), accepted: false };
  }

  // Simulate one round with i.i.d. acceptance probability alpha.
  // Returns how many tokens the round produced (1..gamma+1).
  function simulateRound(alpha, gamma, rand) {
    let accepted = 0;
    while (accepted < gamma && rand() < alpha) accepted++;
    // a rejection is replaced by a token from the adjusted distribution;
    // if all gamma were accepted the target's extra forward pass gives one more.
    return accepted + 1;
  }

  // ---------------------------------------------------------- formatting
  // ------------------------------------------------------------ quantization
  // Symmetric round-to-nearest ("absmax") quantization, as in the simplest
  // int8 / int4 weight formats. Each group of `groupSize` values gets one scale:
  //   scale = max|x| / qmax, q = clamp(round(x / scale), -qmax, qmax), x' = q * scale
  // with qmax = 2^(bits-1) - 1. groupSize = 0 means one scale for everything.
  function quantize(values, bits, groupSize) {
    const qmax = Math.pow(2, bits - 1) - 1;
    const g = groupSize > 0 ? groupSize : values.length;
    const deq = new Array(values.length), codes = new Array(values.length), scales = [];
    for (let start = 0; start < values.length; start += g) {
      const end = Math.min(values.length, start + g);
      let amax = 0;
      for (let i = start; i < end; i++) amax = Math.max(amax, Math.abs(values[i]));
      const scale = amax > 0 ? amax / qmax : 1;
      scales.push(scale);
      for (let i = start; i < end; i++) {
        const q = Math.max(-qmax, Math.min(qmax, Math.round(values[i] / scale)));
        codes[i] = q; deq[i] = q * scale;
      }
    }
    return { deq, codes, scales, qmax, groupSize: g };
  }

  // root-mean-square error as a share of the values' own RMS (0.05 = 5%)
  function relError(orig, approx) {
    let e = 0, r = 0;
    for (let i = 0; i < orig.length; i++) { e += (orig[i] - approx[i]) ** 2; r += orig[i] ** 2; }
    return r > 0 ? Math.sqrt(e / r) : 0;
  }

  // average size of the rounding error as a share of the average weight size (0.05 = 5%).
  // Unlike RMS error, one huge outlier can't hide what happens to everything else.
  function meanAbsRelError(orig, approx) {
    let e = 0, r = 0;
    for (let i = 0; i < orig.length; i++) { e += Math.abs(orig[i] - approx[i]); r += Math.abs(orig[i]); }
    return r > 0 ? e / r : 0;
  }

  // storage cost per weight, counting one 16-bit scale per group
  function bitsPerWeight(bits, groupSize, scaleBits) {
    return groupSize > 0 ? bits + (scaleBits || 16) / groupSize : bits;
  }

  // standard normal samples from a seeded rng (Box-Muller)
  function normals(n, sd, seed) {
    const r = rng(seed), out = [];
    while (out.length < n) {
      const u = Math.max(1e-12, r()), v = r();
      const m = Math.sqrt(-2 * Math.log(u));
      out.push(sd * m * Math.cos(2 * Math.PI * v));
      if (out.length < n) out.push(sd * m * Math.sin(2 * Math.PI * v));
    }
    return out;
  }

  // ------------------------------------------------------------ mixture of experts
  // Toy router scores for a list of token kinds ("word", "code", "punct"):
  // each kind leans toward a different part of the expert ring, one expert is
  // a little more popular with everyone (as real routers drift without
  // balancing), plus fixed-seed noise.
  function toyRouterLogits(kinds, E, seed) {
    const phase = { word: 0, code: 2.1, punct: 4.2 };
    const noise = normals(kinds.length * E, 1, seed);
    return kinds.map((k, t) => Array.from({ length: E }, (_, e) =>
      1.2 * Math.cos((2 * Math.PI * e) / E - phase[k]) + (e === 0 ? 0.8 : 0) + 0.9 * noise[t * E + e]));
  }

  // Top-k routing. bias (one per expert) only changes which experts are chosen,
  // as in DeepSeek-V3; the gate weights are a softmax over the chosen experts'
  // original scores, as in Mixtral.
  function routeTopK(scores, k, bias) {
    return scores.map((row) => {
      const order = row.map((v, e) => e).sort((a, b) => (row[b] + (bias ? bias[b] : 0)) - (row[a] + (bias ? bias[a] : 0)));
      const pick = order.slice(0, k);
      const m = Math.max(...pick.map((e) => row[e]));
      const w = pick.map((e) => Math.exp(row[e] - m));
      const sum = w.reduce((a, b) => a + b, 0);
      return { experts: pick, weights: w.map((x) => x / sum) };
    });
  }

  // Each expert takes at most `capacity` (token, expert) pairs, first come first
  // served in token order. The rest are dropped: that token skips this expert.
  function applyCapacity(routes, E, capacity) {
    const load = new Array(E).fill(0), demand = new Array(E).fill(0);
    let dropped = 0;
    const kept = routes.map((r) => r.experts.map((e) => {
      demand[e]++;
      if (load[e] < capacity) { load[e]++; return true; }
      dropped++; return false;
    }));
    return { load, demand, dropped, kept };
  }

  function capacityFor(nTokens, k, E, factor) { return Math.ceil((factor * nTokens * k) / E); }

  // Auxiliary-loss-free balancing in the style of DeepSeek-V3: after each step,
  // lower the bias of experts that got more than their share and raise the
  // bias of those that got less, by a fixed step gamma.
  function balanceBias(scores, k, E, steps, gamma) {
    const bias = new Array(E).fill(0);
    const mean = (scores.length * k) / E;
    // the updates can swing back and forth on a small batch, so keep the
    // bias from the step whose busiest expert was least busy
    let best = bias.slice(), bestMax = Infinity;
    for (let s = 0; s <= steps; s++) {
      const load = new Array(E).fill(0);
      routeTopK(scores, k, bias).forEach((r) => r.experts.forEach((e) => load[e]++));
      const max = Math.max(...load);
      if (max < bestMax) { bestMax = max; best = bias.slice(); }
      if (s === steps) break;
      for (let e = 0; e < E; e++) bias[e] -= gamma * Math.sign(load[e] - mean);
    }
    return best;
  }

  // parameters in a model with `shared` always-on parameters and E experts of
  // `perExpert` each, of which k run for every token
  function moeParams(shared, perExpert, E, k) {
    return { total: shared + E * perExpert, active: shared + k * perExpert };
  }


  // ---------------------------------------------------------------- RoPE
  // Rotary position embedding (Su et al., RoFormer): split a head's D numbers
  // into D/2 pairs and turn pair i by position * theta_i, with
  // theta_i = base^(-2i/D). Fast pairs turn a lot per token, slow ones barely.
  function ropeThetas(base, D) {
    const t = [];
    for (let i = 0; i < D / 2; i++) t.push(Math.pow(base, (-2 * i) / D));
    return t;
  }
  // tokens it takes pair i to turn once
  function ropeWavelength(i, base, D) { return (2 * Math.PI) / Math.pow(base, (-2 * i) / D); }
  // rotate a vector of D numbers to position pos (pairs are adjacent: 0-1, 2-3, ...)
  function ropeRotate(vec, pos, base, scale) {
    const D = vec.length, th = ropeThetas(base, D), out = new Array(D), s = scale || 1;
    for (let i = 0; i < D / 2; i++) {
      const a = pos * s * th[i], c = Math.cos(a), n = Math.sin(a), x = vec[2 * i], y = vec[2 * i + 1];
      out[2 * i] = x * c - y * n; out[2 * i + 1] = x * n + y * c;
    }
    return out;
  }
  function dot(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
  // attention score between a query and a key that are both all ones, `dist`
  // tokens apart, divided by the number of pairs: the average of cos(dist * theta_i)
  function ropeScore(dist, base, D, scale) {
    const th = ropeThetas(base, D), s = scale || 1;
    let sum = 0;
    for (let i = 0; i < th.length; i++) sum += Math.cos(dist * s * th[i]);
    return sum / th.length;
  }
  // how many pairs turn the key-to-query angle past anything they saw when
  // trained on `trained` tokens. A pair that completed a full turn in training
  // has seen every angle; a slower one has only seen 0 .. trained * theta.
  function ropeUnseen(dist, base, trained, D, scale) {
    const th = ropeThetas(base, D), s = scale || 1, TAU = 2 * Math.PI;
    const out = [];
    for (let i = 0; i < th.length; i++) {
      const seen = trained * th[i];
      if (seen >= TAU) continue;
      const a = (dist * s * th[i]) % TAU;
      if (a > seen + 1e-12) out.push(i);
    }
    return out;
  }

  // ------------------------------------------------------------- prompt caching

  // A chat that sends the same long start again and again. Blocks go out in the order
  // tools, instructions, document, chat; every request adds `turn` tokens to the chat.
  // A cache only matches from the first token up to the first difference, so where the
  // changing line sits decides how much can be read back.
  //   change: "tools" | "top" (first line of the instructions) | "doc" (above the document) | "end"
  //   gap, life: minutes. write, read: price next to an ordinary input token.
  // Assumes a cache mark at the end of every block, four in all.
  function cacheRun(o) {
    const same = { tools: 0, top: o.tools, doc: o.tools + o.sys, end: o.tools + o.sys + o.doc }[o.change];
    const rows = [];
    let cost = 0, plain = 0;
    for (let i = 0; i < o.n; i++) {
      const total = o.tools + o.sys + o.doc + (i + 1) * o.turn;
      let hit = i > 0 && o.gap <= o.life ? same + (o.change === "end" ? i * o.turn : 0) : 0;
      if (hit < o.min) hit = 0;
      const short = total < o.min;                       // too short: sent the ordinary way
      const c = short ? total : hit * o.read + (total - hit) * o.write;
      rows.push({ total, hit, fresh: total - hit, short, cost: c });
      cost += c; plain += total;
    }
    return { rows, cost, plain, ratio: cost / plain };
  }

  // How many requests before writing once and reading back beats never caching.
  function cacheBreakEven(write, read) { return Math.floor((write - read) / (1 - read) + 1e-9) + 1; }

  // ------------------------------------------------------------- retrieval

  // BM25 for one query over a list of token lists. k1 and b as in Robertson & Zaragoza;
  // the +1 inside the log keeps a word that is in most chunks from scoring below zero.
  function bm25(query, docs, k1, b) {
    k1 = k1 ?? 1.2; b = b ?? 0.75;
    const N = docs.length, avg = docs.reduce((a, d) => a + d.length, 0) / N;
    const terms = Array.from(new Set(query));
    const idf = terms.map((q) => { const n = docs.filter((d) => d.includes(q)).length; return Math.log(1 + (N - n + 0.5) / (n + 0.5)); });
    return docs.map((d) => terms.reduce((sum, q, i) => {
      const tf = d.filter((x) => x === q).length;
      return sum + (idf[i] * tf) / (k1 * (1 - b + (b * d.length) / avg) + tf);
    }, 0));
  }

  function cosine(a, b) { return dot(a, b) / (Math.sqrt(dot(a, a)) * Math.sqrt(dot(b, b))); }

  // Positions 1, 2, 3... for the scores above zero, best first; null for the rest.
  function ranks(scores) {
    const out = scores.map(() => null);
    scores.map((s, i) => ({ s, i })).filter((x) => x.s > 1e-9).sort((a, b) => b.s - a.s || a.i - b.i).forEach((x, r) => { out[x.i] = r + 1; });
    return out;
  }

  // Reciprocal rank fusion: add 1 / (60 + rank) from every list a chunk shows up in.
  function fuse(lists, k) {
    k = k ?? 60;
    return lists[0].map((_, i) => lists.reduce((a, l) => a + (l[i] ? 1 / (k + l[i]) : 0), 0));
  }

  function fmtBytes(b) {
    const units = ["B", "KiB", "MiB", "GiB", "TiB"];
    let i = 0;
    while (b >= 1024 && i < units.length - 1) { b /= 1024; i++; }
    const digits = b >= 100 || i === 0 ? 0 : b >= 10 ? 1 : 2;
    return b.toFixed(digits) + " " + units[i];
  }

  function fmtInt(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  // ------------------------------------------------------------------ agents
  // The prompt at every step of a tool loop. o: base, decision, result, note (tokens),
  // steps, keep (how many results stay whole), cache, write, read.
  function agentRun(o) {
    const rows = [];
    let before = null, cost = 0, plain = 0;
    for (let i = 0; i < o.steps; i++) {
      const parts = [o.base];
      for (let j = 0; j < i; j++) parts.push(o.decision + (j >= i - o.keep ? o.result : o.note));
      const total = parts.reduce((a, b) => a + b, 0);
      let hit = 0;
      if (o.cache && before) for (let k = 0; k < before.length && before[k] === parts[k]; k++) hit += parts[k];
      const paid = o.cache ? hit * o.read + (total - hit) * o.write : total;
      rows.push({ total, hit, fresh: total - hit, paid });
      cost += paid; plain += total; before = parts;
    }
    return { rows, cost, plain, last: rows[rows.length - 1].total };
  }

  // chance that every step goes right when each may be tried a number of times
  function allStepsRight(perStep, steps, tries) { return Math.pow(1 - Math.pow(1 - perStep, tries || 1), steps); }

  // ------------------------------------------------------------------- evals
  // chance of k right answers out of n, for every k
  function binomial(n, p) {
    const out = new Array(n + 1);
    let logC = 0;
    for (let k = 0; k <= n; k++) {
      if (k) logC += Math.log((n - k + 1) / k);
      out[k] = p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
    }
    return out;
  }

  // how often the better of two gets the higher score on n tests each; a tie counts as half
  function betterWins(low, high, n) {
    const a = binomial(n, low), b = binomial(n, high);
    let below = 0, win = 0;
    for (let k = 0; k <= n; k++) { win += b[k] * (below + a[k] / 2); below += a[k]; }
    return win;
  }

  const marginOfError = (p, n) => 1.96 * Math.sqrt((p * (1 - p)) / n);
  // what a judge who is wrong some of the time reports
  const judged = (p, wrong) => p * (1 - wrong) + (1 - p) * wrong;

  // ------------------------------------------------------------------ tokens
  // Byte-pair encoding. Words keep the space in front of them and are never joined to each other.
  const words = (text) => text.match(/\s*\S+|\s+$/g) || [];
  const bytes = (s) => Array.from(new TextEncoder().encode(s));
  function mergePair(seq, a, b, id) {
    const out = [];
    for (let i = 0; i < seq.length; i++) if (seq[i] === a && seq[i + 1] === b) { out.push(id); i++; } else out.push(seq[i]);
    return out;
  }

  // texts: [{ text, times }]. Returns the pairs in the order they were joined: [a, b, new id, how often seen].
  function bpeTrain(texts, merges) {
    const seen = new Map();
    texts.forEach(({ text, times }) => words(text).forEach((w) => seen.set(w, (seen.get(w) || 0) + times)));
    const list = Array.from(seen, ([w, n]) => ({ seq: bytes(w), n })), out = [];
    for (let m = 0; m < merges; m++) {
      const count = new Map();
      let best = null, top = 0;
      list.forEach(({ seq, n }) => {
        for (let i = 0; i + 1 < seq.length; i++) {
          const k = seq[i] * 100000 + seq[i + 1], c = (count.get(k) || 0) + n;
          count.set(k, c);
        }
      });
      count.forEach((c, k) => { if (c > top) { top = c; best = k; } });
      if (top < 2) break;
      const a = Math.floor(best / 100000), b = best % 100000, id = 256 + m;
      out.push([a, b, id, top]);
      list.forEach((x) => { x.seq = mergePair(x.seq, a, b, id); });
    }
    return out;
  }

  function bpeEncode(text, merges) {
    return words(text).flatMap((w) => merges.reduce((seq, [a, b, id]) => mergePair(seq, a, b, id), bytes(w)));
  }

  // the bytes behind a piece
  function bpeBytes(id, merges) {
    if (id < 256) return [id];
    const [a, b] = merges[id - 256];
    return bpeBytes(a, merges).concat(bpeBytes(b, merges));
  }

  // --------------------------------------------------------------- attention
  // One word looking at the others: scores in, shares out. Words after "at" are hidden when causal.
  function attend(scores, at, o) {
    const seen = scores.map((s, i) => (o.causal && i > at ? -Infinity : s * (o.scale ?? 1)));
    const top = Math.max(...seen), e = seen.map((s) => Math.exp(s - top)), sum = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / sum);
  }

  // --------------------------------------------------------------- serving
  // Requests { at: ms, out: tokens } share a batch of seats. One step gives every seat a token.
  function serve(reqs, o) {
    const q = reqs.map((r, id) => ({ id, at: r.at, left: r.out, out: r.out })), done = [];
    let seats = Array(o.seats).fill(null), t = 0, batch = 0;
    while (q.length || seats.some(Boolean)) {
      if (o.refill || !seats.some(Boolean)) {
        for (let i = 0; i < seats.length; i++) if (!seats[i] && q.length && q[0].at <= t) seats[i] = Object.assign(q.shift(), { seat: i, start: t });
        batch = seats.filter(Boolean).length;
      }
      if (!batch) { t = q[0].at; continue; }
      t += o.base + o.per * (o.refill ? seats.filter(Boolean).length : batch);
      seats = seats.map((r) => {
        if (!r) return null;
        if (r.left === r.out) r.first = t;
        if (--r.left) return r;
        r.end = t; done.push(r); return null;
      });
      if (o.refill) batch = seats.filter(Boolean).length;
    }
    done.sort((a, b) => a.id - b.id);
    const tokens = done.reduce((s, r) => s + r.out, 0), used = done.reduce((s, r) => s + r.end - r.start, 0), from = reqs[0].at;
    return {
      rows: done, span: t, tokens,
      rate: tokens / ((t - from) / 1000),
      wait: done.reduce((s, r) => s + r.first - r.at, 0) / done.length,
      idle: 1 - used / (o.seats * (t - from)),
      each: tokens / (used / 1000),
    };
  }

  // --------------------------------------------------------------- finding neighbours
  function gap2(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return s; }
  function nearestFew(ids, pts, q, k) { return ids.map((i) => [gap2(pts[i], q), i]).sort((a, b) => a[0] - b[0]).slice(0, k).map((x) => x[1]); }
  // Groups: k-means puts every point with its closest centre. A search opens only the nearest groups.
  function groupPoints(pts, k, seed, rounds) {
    const r = rng(seed), size = pts[0].length;
    let mids = Array.from({ length: k }, () => pts[Math.floor(r() * pts.length)].slice()), of = [];
    for (let n = 0; n < (rounds || 8); n++) {
      of = pts.map((p) => { let b = 0, bd = Infinity; mids.forEach((m, j) => { const d = gap2(p, m); if (d < bd) { bd = d; b = j; } }); return b; });
      mids = mids.map((m, j) => { const mine = pts.filter((_, i) => of[i] === j); return mine.length ? Array.from({ length: size }, (_, a) => mine.reduce((s, p) => s + p[a], 0) / mine.length) : m; });
    }
    const groups = mids.map(() => []); of.forEach((g, i) => groups[g].push(i));
    return { mids, groups, of };
  }
  function searchGroups(ix, pts, q, open, k) {
    const near = nearestFew(ix.mids.map((_, i) => i), ix.mids, q, open), seen = near.flatMap((g) => ix.groups[g]);
    return { found: nearestFew(seen, pts, q, k), seen, compared: ix.mids.length + seen.length };
  }
  // Graph: every point knows its nearest neighbours and a few far ones. A search walks towards the question.
  function linkPoints(pts, near, far, seed) {
    const r = rng(seed), all = pts.map((_, i) => i), links = pts.map(() => new Set());
    pts.forEach((p, i) => {
      nearestFew(all, pts, p, near + 1).forEach((j) => { if (j !== i) { links[i].add(j); links[j].add(i); } });
      for (let n = 0; n < far; n++) { const j = Math.floor(r() * pts.length); if (j !== i) { links[i].add(j); links[j].add(i); } }
    });
    return links.map((s) => [...s]);
  }
  function searchGraph(links, pts, q, keep, k, start) {
    const at = start || 0, seen = [at], known = new Set(seen), steps = [];
    let best = [[gap2(pts[at], q), at]], todo = best.slice();
    while (todo.length) {
      todo.sort((a, b) => a[0] - b[0]);
      const [d, i] = todo.shift();
      if (best.length >= keep && d > best[best.length - 1][0]) break;
      for (const j of links[i]) if (!known.has(j)) {
        const g = gap2(pts[j], q); known.add(j); seen.push(j);
        if (best.length < keep || g < best[best.length - 1][0]) {
          best.push([g, j]); best.sort((a, b) => a[0] - b[0]); if (best.length > keep) best.pop();
          todo.push([g, j]); steps.push([i, j]);
        }
      }
    }
    return { found: best.slice(0, k).map((x) => x[1]), seen, steps, compared: seen.length };
  }

  // --------------------------------------------------------------- low-rank changes
  // Splits a table into patterns, strongest first (one-sided Jacobi). m is a list of rows.
  function patterns(m) {
    const rows = m.length, cols = m[0].length;
    const u = Array.from({ length: cols }, (_, j) => m.map((r) => r[j])), v = Array.from({ length: cols }, (_, j) => Array.from({ length: cols }, (_, i) => +(i === j)));
    for (let turn = 0, off = 1; turn < 40 && off > 1e-10; turn++) {
      off = 0;
      for (let p = 0; p < cols; p++) for (let q = p + 1; q < cols; q++) {
        const a = dot(u[p], u[p]), b = dot(u[q], u[q]), c = dot(u[p], u[q]);
        if (Math.abs(c) < 1e-14 || a * b === 0) continue;
        off = Math.max(off, Math.abs(c) / Math.sqrt(a * b));
        const z = (b - a) / (2 * c), tn = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), cs = 1 / Math.sqrt(1 + tn * tn), sn = cs * tn;
        for (const w of [u, v]) for (let i = 0; i < w[p].length; i++) { const x = w[p][i], y = w[q][i]; w[p][i] = cs * x - sn * y; w[q][i] = sn * x + cs * y; }
      }
    }
    return u.map((c, j) => { const s = Math.sqrt(dot(c, c)); return { s, left: c.map((x) => (s ? x / s : 0)), right: v[j] }; }).sort((a, b) => b.s - a.s).slice(0, Math.min(rows, cols));
  }
  // The best table that r patterns can make.
  function lowRank(ps, r) {
    return ps[0].left.map((_, i) => ps[0].right.map((_, j) => { let x = 0; for (let k = 0; k < r; k++) x += ps[k].s * ps[k].left[i] * ps[k].right[j]; return x; }));
  }
  function loraNumbers(rows, cols, rank) { return rank * (rows + cols); }

  // --------------------------------------------------------------- structured output
  // Both checkers answer the same question about a piece of text: "done" (complete), "part"
  // (could still become valid) or "bad" (nothing that follows can repair it).
  function jsonState(text) {
    let i = 0;
    const cut = {}, bad = {};
    const gap = () => { while (/[ \n\t\r]/.test(text[i] || "")) i++; };
    const need = (s) => { for (const c of s) { if (i >= text.length) throw cut; if (text[i] !== c) throw bad; i++; } };
    const str = () => {
      need('"');
      for (;;) {
        if (i >= text.length) throw cut;
        const c = text[i++];
        if (c === '"') return;
        if (c < " ") throw bad;
        if (c === "\\") { if (i >= text.length) throw cut; const e = text[i++]; if (e === "u") { for (let k = 0; k < 4; k++) { if (i >= text.length) throw cut; if (!/[0-9a-fA-F]/.test(text[i++])) throw bad; } } else if (!'"\\/bfnrt'.includes(e)) throw bad; }
      }
    };
    const list = (end, item) => {
      i++; gap();
      if (text[i] === end) { i++; return; }
      for (;;) { gap(); if (i >= text.length) throw cut; item(); gap(); if (i >= text.length) throw cut; if (text[i] === end) { i++; return; } need(","); }
    };
    const value = () => {
      gap();
      if (i >= text.length) throw cut;
      const c = text[i];
      if (c === '"') str();
      else if (c === "{") list("}", () => { str(); gap(); need(":"); value(); });
      else if (c === "[") list("]", value);
      else if (c === "t") need("true"); else if (c === "f") need("false"); else if (c === "n") need("null");
      else {
        const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
        if (!m) { if (text.slice(i) === "-") throw cut; throw bad; }
        i += m[0].length;
        if (/^(?:\.|[eE][+-]?)$/.test(text.slice(i))) throw cut;
      }
    };
    try { value(); gap(); return i === text.length ? "done" : "bad"; } catch (e) { if (e === cut) return "part"; if (e === bad) return "bad"; throw e; }
  }
  // fields: [name, kind] in order; kind is "text", "number" or a list of allowed words. A third item of true lets it be null.
  function shapeState(text, fields) {
    let rest = text;
    const fixed = (s) => { if (rest.startsWith(s)) { rest = rest.slice(s.length); return ""; } return s.startsWith(rest) ? "part" : "bad"; };
    for (let n = 0; n < fields.length; n++) {
      const [name, kind, empty] = fields[n], a = fixed((n ? ", " : "{") + JSON.stringify(name) + ": ");
      if (a) return a;
      if (empty && rest && "null".startsWith(rest.slice(0, 4))) { const b = fixed("null"); if (b) return b; continue; }
      if (!rest) return "part";
      if (Array.isArray(kind)) {
        const w = kind.map((k) => JSON.stringify(k)), hit = w.find((k) => rest.startsWith(k));
        if (!hit) return w.some((k) => k.startsWith(rest)) ? "part" : "bad";
        rest = rest.slice(hit.length);
      } else {
        const m = (kind === "text" ? /^"(?:[^"\\\u0000-\u001f]|\\["\\/bfnrt])*"/ : /^-?(?:0|[1-9]\d*)(?:\.\d+)?/).exec(rest);
        if (!m) return (kind === "text" ? /^"(?:[^"\\\u0000-\u001f]|\\["\\/bfnrt])*\\?$/ : /^-$/).test(rest) ? "part" : "bad";
        rest = rest.slice(m[0].length);
        if (kind === "number" && rest === ".") return "part";
      }
    }
    return fixed("}") || (rest ? "bad" : "done");
  }

  // --------------------------------------------------------------- many tries
  // Chance that the first of these answers gets the most votes. shares add up to 1, ties are split evenly.
  function voteWins(shares, n) {
    const lf = [0]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
    let sum = 0;
    const go = (k, left, counts, lp) => {
      if (k === shares.length - 1) {
        if (left && !shares[k]) return;
        const c = counts.concat(left), top = Math.max(...c);
        if (c[0] === top) sum += Math.exp(lp + (left ? left * Math.log(shares[k]) : 0) - lf[left] + lf[n]) / c.filter((x) => x === top).length;
        return;
      }
      for (let x = 0; x <= left; x++) { if (x && !shares[k]) break; go(k + 1, left - x, counts.concat(x), lp + (x ? x * Math.log(shares[k]) : 0) - lf[x]); }
    };
    go(0, n, [], 0);
    return sum;
  }
  // Try until a checker accepts one, at most n times. good and bad: how often it accepts right and wrong answers.
  function checkWins(p, n, good, bad) {
    const yes = p * good, no = (1 - p) * bad, none = Math.pow(1 - yes - no, n);
    return (yes / (yes + no)) * (1 - none) + none * (p * (1 - good)) / (1 - yes - no);
  }

  // --------------------------------------------------------------- will it fit
  // cfg: { params, layers, kvHeads, headDim, active? }, card: { gb, gbps }. Sizes come back in GB (1e9 bytes).
  function planCard(cfg, o, card) {
    const weights = cfg.params * o.bits / 8 / 1e9, chat = kvBytes(cfg, "fp16", o.tokens, 1) / 1e9, room = card.gb * 0.9;
    const need = weights + chat * o.users, read = (cfg.active || cfg.params) * o.bits / 8 / 1e9;
    return { weights, chat, cache: chat * o.users, need, room, fits: need <= room, max: Math.max(0, Math.floor((room - weights) / chat)), speed: card.gbps / (read + chat * o.users) };
  }

  const LK = { slipCounts,
    rng, sampleIndex,
    softmax, renormalize, order, topKMask, topPMask, samplingPipeline, entropyBits,
    BYTES, kvBytesPerToken, kvBytes, weightBytes, kvWorkWithoutCache, kvWorkWithCache, maxCachedTokens,
    expectedTokensPerRound, walltimeSpeedup, bestGamma, acceptanceRate, speculativeSample, simulateRound,
    quantize, relError, meanAbsRelError, bitsPerWeight, normals,
    toyRouterLogits, routeTopK, applyCapacity, capacityFor, balanceBias, moeParams,
    ropeThetas, ropeWavelength, ropeRotate, ropeScore, ropeUnseen, dot,
    cacheRun, cacheBreakEven, bm25, cosine, ranks, fuse,
    fmtBytes, fmtInt, agentRun, allStepsRight, binomial, betterWins, marginOfError, judged, bpeTrain, bpeEncode, bpeBytes, attend, serve, gap2, nearestFew, groupPoints, searchGroups, linkPoints, searchGraph, patterns, lowRank, loraNumbers, jsonState, shapeState, voteWins, checkWins, planCard
  };

  if (typeof module !== "undefined" && module.exports) module.exports = LK;
  else root.LK = LK;
})(typeof window !== "undefined" ? window : globalThis);
