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

  const LK = {
    rng, sampleIndex,
    softmax, renormalize, order, topKMask, topPMask, samplingPipeline, entropyBits,
    BYTES, kvBytesPerToken, kvBytes, weightBytes, kvWorkWithoutCache, kvWorkWithCache, maxCachedTokens,
    expectedTokensPerRound, walltimeSpeedup, bestGamma, acceptanceRate, speculativeSample, simulateRound,
    fmtBytes, fmtInt,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = LK;
  else root.LK = LK;
})(typeof window !== "undefined" ? window : globalThis);
