// Run with: node --test tests/
// Every number a lesson shows comes from assets/math.js, so this is where
// the claims on the pages get checked.
const test = require("node:test");
const assert = require("node:assert/strict");
const LK = require("../assets/math.js");

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

// ------------------------------------------------------------ sampling
test("softmax sums to 1 and matches a hand calculation", () => {
  const p = LK.softmax([2, 1, 0], 1);
  close(p.reduce((a, b) => a + b, 0), 1);
  const z = Math.exp(2) + Math.exp(1) + 1;
  close(p[0], Math.exp(2) / z);
});

test("softmax survives huge logits (no overflow)", () => {
  const p = LK.softmax([1000, 999], 1);
  close(p[0], 1 / (1 + Math.exp(-1)));
});

test("temperature 0 is rejected instead of silently dividing by zero", () => {
  assert.throws(() => LK.softmax([1, 2], 0));
});

test("temperature never changes the ranking, so top-k keeps the same set", () => {
  const logits = [7.6, 5.6, 4.9, 4.3, 3.6, 3.4];
  const base = LK.topKMask(LK.softmax(logits, 1), 3);
  for (const T of [0.1, 0.5, 1.7, 2]) {
    assert.deepEqual(LK.topKMask(LK.softmax(logits, T), 3), base);
  }
});

test("top-p keeps the smallest prefix that reaches p (crossing token included)", () => {
  const probs = [0.5, 0.3, 0.15, 0.05];
  assert.deepEqual(LK.topPMask(probs, 0.5), [true, false, false, false]);
  assert.deepEqual(LK.topPMask(probs, 0.6), [true, true, false, false]);
  assert.deepEqual(LK.topPMask(probs, 0.95), [true, true, true, false]);
  assert.deepEqual(LK.topPMask(probs, 1), [true, true, true, true]);
});

test("slips always add up to 100 and never favour a less likely word", () => {
  const { SCENARIOS } = browserData("lessons/01-sampling/scenarios.js");
  for (const s of SCENARIOS) for (const T of [0.05, 0.2, 0.5, 1, 1.5, 2]) {
    const p = LK.softmax(s.logits, T), n = LK.slipCounts(p, 100), by = LK.order(p);
    assert.equal(n.reduce((a, b) => a + b, 0), 100);
    n.forEach((x, i) => assert.ok(Math.abs(x - p[i] * 100) < 1, `${s.id} at ${T}: ${x} slips for ${p[i]}`));
    for (let i = 1; i < by.length; i++) assert.ok(n[by[i - 1]] >= n[by[i]]);
  }
  const breakfast = SCENARIOS.find((s) => s.id === "breakfast");
  assert.equal(LK.slipCounts(LK.softmax(breakfast.logits, 1), 100)[0], 46);
});

test("pipeline renormalises the survivors", () => {
  const { keep, after } = LK.samplingPipeline([3, 2, 1, 0], { temperature: 1, topK: 2, topP: 1 });
  assert.deepEqual(keep, [true, true, false, false]);
  close(after[0] + after[1], 1);
  close(after[0] / after[1], Math.E); // ratio of exp(3)/exp(2) is preserved
});

test("lesson 01 callout: capital prompt at T=0.5, top-p=0.9 keeps one token", () => {
  const logits = [7.6, 5.6, 4.9, 4.3, 3.6, 3.4, 3.1, 2.8, 2.6, 2.4, 2.2, 1.9];
  const { keep } = LK.samplingPipeline(logits, { temperature: 0.5, topK: 0, topP: 0.9 });
  assert.equal(keep.filter(Boolean).length, 1);
});

test("lesson 01 interview answer: higher temperature keeps more tokens at the same top-p", () => {
  const logits = [6.2, 5.8, 5.6, 5.4, 5.1, 4.6, 4.3, 4.2, 3.9, 3.6, 3.3, 2.9];
  const n = (T) => LK.samplingPipeline(logits, { temperature: T, topK: 0, topP: 0.9 }).keep.filter(Boolean).length;
  assert.ok(n(1.0) > n(0.7));
});

const CAPITAL = [7.6, 5.6, 4.9, 4.3, 3.6, 3.4, 3.1, 2.8, 2.6, 2.4, 2.2, 1.9];
const COLOUR = [6.2, 5.8, 5.6, 5.4, 5.1, 4.6, 4.3, 4.2, 3.9, 3.6, 3.3, 2.9];

test("README: same top-p = 0.9 keeps 3 tokens on the capital prompt and 8 on the colour prompt", () => {
  const n = (l) => LK.samplingPipeline(l, { temperature: 1, topK: 0, topP: 0.9 }).keep.filter(Boolean).length;
  assert.equal(n(CAPITAL), 3);
  assert.equal(n(COLOUR), 8);
});

test("lesson 01 prose: k = 5 drops about 4% on the capital prompt and 20% on the colour prompt", () => {
  const dropped = (l) => 1 - LK.softmax(l, 1).slice(0, 5).reduce((a, b) => a + b, 0);
  assert.equal(Math.round(dropped(CAPITAL) * 100), 4);
  assert.equal(Math.round(dropped(COLOUR) * 100), 20);
});

test("entropy of a fair coin is 1 bit", () => {
  close(LK.entropyBits([0.5, 0.5]), 1);
});

// ------------------------------------------------------------ KV cache
const llama31_8b = { layers: 32, heads: 32, kvHeads: 8, headDim: 128, params: 8.03e9 };
const llama2_7b = { layers: 32, heads: 32, kvHeads: 32, headDim: 128, params: 6.74e9 };

test("Llama 3.1 8B fp16 cache is 128 KiB per token", () => {
  assert.equal(LK.kvBytesPerToken(llama31_8b, "fp16"), 131072);
});

test("lesson 02 interview answer: 8,192 tokens is exactly 1 GiB", () => {
  assert.equal(LK.kvBytes(llama31_8b, "fp16", 8192, 1), 1024 ** 3);
});

test("lesson 02 prose: one 128k request is 16 GiB, weights about 15 GiB", () => {
  assert.equal(LK.kvBytes(llama31_8b, "fp16", 131072, 1), 16 * 1024 ** 3);
  const w = LK.weightBytes(llama31_8b, "bf16") / 1024 ** 3;
  assert.ok(w > 14.9 && w < 15.0, String(w));
});

test("GQA with 8 KV heads is 4x smaller than 32-head MHA", () => {
  assert.equal(LK.kvBytesPerToken(llama2_7b, "fp16") / LK.kvBytesPerToken(llama31_8b, "fp16"), 4);
});

test("cache scales linearly with batch, weights do not", () => {
  assert.equal(LK.kvBytes(llama31_8b, "fp16", 4096, 8), 8 * LK.kvBytes(llama31_8b, "fp16", 4096, 1));
});

test("work without a cache is n(n+1)/2", () => {
  assert.equal(LK.kvWorkWithoutCache(6), 21);
  assert.equal(LK.kvWorkWithCache(6), 6);
});

test("maxCachedTokens is 0 when the weights alone don't fit", () => {
  assert.equal(LK.maxCachedTokens(llama31_8b, "fp16", "bf16", 12 * 1024 ** 3), 0);
});

// ------------------------------------------------- speculative decoding
test("Eq. 1: alpha=0.8, gamma=4 gives about 3.36 tokens per round", () => {
  close(LK.expectedTokensPerRound(0.8, 4), (1 - 0.8 ** 5) / 0.2);
  close(LK.expectedTokensPerRound(0.8, 4), 3.3616, 1e-4);
});

test("Eq. 1 edge cases: alpha=0 gives 1, alpha=1 gives gamma+1", () => {
  close(LK.expectedTokensPerRound(0, 5), 1);
  close(LK.expectedTokensPerRound(1, 5), 6);
});

test("Theorem 3.8 speedup formula", () => {
  close(LK.walltimeSpeedup(0.8, 4, 0.05), ((1 - 0.8 ** 5) / 0.2) / (4 * 0.05 + 1));
});

test("lesson 03 prose: gamma 4, alpha 0.4, c 0.2 drops the speedup below 1 (but gamma 1 does not)", () => {
  assert.ok(LK.walltimeSpeedup(0.4, 4, 0.2) < 1);
  assert.ok(Math.abs(LK.walltimeSpeedup(0.4, 4, 0.2) - 0.92) < 0.005);
  assert.ok(LK.walltimeSpeedup(0.4, 1, 0.2) > 1);
});

test("simulated rounds average out to Eq. 1", () => {
  const rand = LK.rng(1);
  let total = 0;
  const n = 200000;
  for (let i = 0; i < n; i++) total += LK.simulateRound(0.8, 4, rand);
  close(total / n, LK.expectedTokensPerRound(0.8, 4), 0.02);
});

test("speculative sampling output follows the target p, not the draft q", () => {
  const p = [0.55, 0.2, 0.12, 0.08, 0.05];
  const q = [0.05, 0.1, 0.15, 0.6, 0.1]; // a terrible draft
  const rand = LK.rng(42);
  const counts = p.map(() => 0);
  let acc = 0;
  const n = 200000;
  for (let i = 0; i < n; i++) {
    const r = LK.speculativeSample(p, q, rand);
    counts[r.token]++;
    if (r.accepted) acc++;
  }
  counts.forEach((c, i) => close(c / n, p[i], 0.006));
  close(acc / n, LK.acceptanceRate(p, q), 0.006);
});

test("acceptance rate is sum of min(p, q)", () => {
  close(LK.acceptanceRate([0.5, 0.5], [0.9, 0.1]), 0.6);
  close(LK.acceptanceRate([0.3, 0.7], [0.3, 0.7]), 1);
});

// --------------------------------------------------------------- misc
test("byte formatting", () => {
  assert.equal(LK.fmtBytes(131072), "128 KiB");
  assert.equal(LK.fmtBytes(16 * 1024 ** 3), "16.0 GiB");
  assert.equal(LK.fmtInt(1234567), "1,234,567");
});

test("seeded rng is repeatable", () => {
  const a = LK.rng(3), b = LK.rng(3);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});

// ---------------------------------------------------------------- lesson 04
// The numbers quoted in lessons/04-quantization come from this exact sample.
function quantSample(outlier) {
  const w = LK.normals(128, 0.02, 2024);
  if (outlier) w[37] = 0.32;
  return w;
}
function quantStats(outlier, bits, group) {
  const w = quantSample(outlier), q = LK.quantize(w, bits, group);
  return { err: LK.meanAbsRelError(w, q.deq), zeros: q.codes.filter((c) => c === 0).length };
}

test("quantize: symmetric absmax, codes stay in range and 8-bit is near exact", () => {
  const w = quantSample(false);
  const q = LK.quantize(w, 8, 0);
  assert.equal(q.qmax, 127);
  assert.ok(q.codes.every((c) => c >= -127 && c <= 127));
  assert.ok(LK.meanAbsRelError(w, q.deq) < 0.01);
  // the largest weight maps exactly onto the top level
  const i = w.reduce((b, x, k) => (Math.abs(x) > Math.abs(w[b]) ? k : b), 0);
  close(q.deq[i], w[i], 1e-12);
});

test("lesson 04 text: 4-bit, one scale: about 12% error, 20 weights hit zero", () => {
  const s = quantStats(false, 4, 0);
  close(s.err, 0.123, 0.002);
  assert.equal(s.zeros, 20);
});

test("lesson 04 text: one outlier at 4-bit, one scale: about 65% error, 93 of 128 weights hit zero", () => {
  const s = quantStats(true, 4, 0);
  close(s.err, 0.655, 0.003);
  assert.equal(s.zeros, 93);
});

test("lesson 04 text: groups of 16 bring it back to about 16% and 23 zeros", () => {
  const s = quantStats(true, 4, 16);
  close(s.err, 0.159, 0.003);
  assert.equal(s.zeros, 23);
});

test("lesson 04 text: each bit you drop roughly doubles the error", () => {
  const e = [8, 6, 4, 3].map((b) => quantStats(false, b, 0).err);
  // two bits from 8 to 6 and from 6 to 4 are each about 4x; one bit from 4 to 3 is about 2x
  assert.ok(e[1] / e[0] > 3 && e[1] / e[0] < 5);
  assert.ok(e[2] / e[1] > 3 && e[2] / e[1] < 5.5);
  assert.ok(e[3] / e[2] > 1.8 && e[3] / e[2] < 2.6);
});

test("lesson 04 goal: only 4-bit groups of 16 gets 8B under 5 GiB with error under 20%", () => {
  const ok = [];
  for (const b of [8, 6, 4, 3, 2]) for (const g of [0, 64, 32, 16]) {
    const gib = (8.03e9 * LK.bitsPerWeight(b, g || 128)) / 8 / 2 ** 30;   // "all 128" still stores one scale
    if (gib < 5 && quantStats(true, b, g).err < 0.2) ok.push(b + "/" + g);
  }
  assert.deepEqual(ok, ["4/16"]);
});

test("bits per weight and model sizes quoted in lesson 04", () => {
  assert.equal(LK.bitsPerWeight(4, 32), 4.5);
  assert.equal(LK.bitsPerWeight(4, 0), 4);
  close((8.03e9 * 16) / 8 / 2 ** 30, 14.96, 0.01);
  close((8.03e9 * LK.bitsPerWeight(4, 128)) / 8 / 2 ** 30, 3.86, 0.01);
  close((68.98e9 * LK.bitsPerWeight(4, 128)) / 8 / 2 ** 30, 33.1, 0.05);
});

// ---------------------------------------------------------------- lesson 05
const MOE_KINDS = ["word", "word", "word", "word", "word", "word", "punct", "code", "code", "punct", "code", "punct", "code", "punct", "punct", "code"];
function moeRun(E, k, balanced, factor) {
  const sc = LK.toyRouterLogits(MOE_KINDS, E, 7);
  const bias = balanced ? LK.balanceBias(sc, k, E, 40, 0.05) : null;
  const r = LK.routeTopK(sc, k, bias);
  return LK.applyCapacity(r, E, LK.capacityFor(MOE_KINDS.length, k, E, factor));
}

test("routeTopK: picks k distinct experts, gate weights sum to 1, bias changes the pick but not the weights' source", () => {
  const sc = [[3, 1, 2, 0]];
  const r = LK.routeTopK(sc, 2)[0];
  assert.deepEqual(r.experts, [0, 2]);
  close(r.weights[0] + r.weights[1], 1, 1e-12);
  close(r.weights[0], 1 / (1 + Math.exp(-1)), 1e-12);
  const b = LK.routeTopK(sc, 2, [-5, 0, 0, 0])[0];
  assert.deepEqual(b.experts, [2, 1]);
  close(b.weights[0], 1 / (1 + Math.exp(-1)), 1e-12);   // softmax over original scores 2 and 1
});

test("Mixtral-shaped parameter count: 8 experts, top-2 gives about 46.7B total and 12.9B active", () => {
  const p = LK.moeParams(1.63e9, 5.6333e9, 8, 2);
  close(p.total / 1e9, 46.7, 0.05);
  close(p.active / 1e9, 12.9, 0.05);
  close(LK.moeParams(1.63e9, 5.6333e9, 32, 2).total / LK.moeParams(1.63e9, 5.6333e9, 8, 2).total, 3.9, 0.05);
});

test("lesson 05 text: default (8 experts, top-2, capacity 1.25, no balancing) drops 2, one expert wants 7 slots of 5", () => {
  const a = moeRun(8, 2, false, 1.25);
  assert.equal(a.dropped, 2);
  assert.equal(Math.max(...a.demand), 7);
  assert.equal(LK.capacityFor(16, 2, 8, 1.25), 5);
});

test("lesson 05 goals: balancing removes the drops at 1.25; without it you need capacity 1.75", () => {
  assert.equal(moeRun(8, 2, true, 1.25).dropped, 0);
  assert.equal(moeRun(8, 2, false, 1.5).dropped, 1);
  assert.equal(moeRun(8, 2, false, 1.75).dropped, 0);
});

// ---------------------------------------------------------------- lesson 06
test("RoPE: the score only depends on how far apart the two tokens are", () => {
  const r = LK.rng(3), q = [], k = [];
  for (let i = 0; i < 16; i++) { q.push(r() - 0.5); k.push(r() - 0.5); }
  const a = LK.dot(LK.ropeRotate(q, 120, 10000), LK.ropeRotate(k, 100, 10000));
  const b = LK.dot(LK.ropeRotate(q, 1120, 10000), LK.ropeRotate(k, 1100, 10000));
  close(a, b, 1e-9);
  close(LK.dot(LK.ropeRotate(q, 0, 10000), LK.ropeRotate(k, 0, 10000)), LK.dot(q, k), 1e-12);
});

test("lesson 06 text: base 10,000 with 128 numbers per head: fastest pair turns every 6.3 tokens, slowest every ~54,000; 18 pairs take longer than 4,096", () => {
  close(LK.ropeWavelength(0, 1e4, 128), 2 * Math.PI, 1e-9);
  close(LK.ropeWavelength(63, 1e4, 128), 54410, 1);
  let n = 0; for (let i = 0; i < 64; i++) if (LK.ropeWavelength(i, 1e4, 128) > 4096) n++;
  assert.equal(n, 18);
});

test("lesson 06 guess: Llama 2 (base 10,000, trained on 4,096) at 16,384 tokens apart: 12 of its 18 slow pairs show an unseen angle; position interpolation x4 fixes it", () => {
  assert.equal(LK.ropeUnseen(16384, 1e4, 4096, 128).length, 12);
  assert.equal(LK.ropeUnseen(16000, 1e4, 4096, 128).length, 13);
  assert.equal(LK.ropeUnseen(4096, 1e4, 4096, 128).length, 0);
  assert.equal(LK.ropeUnseen(16000, 1e4, 4096, 128, 0.25).length, 0);
  assert.equal(LK.ropeUnseen(16000, 5e5, 8192, 128).length, 25);
});

test("lesson 06: the all-ones score starts at 1 and falls off with distance", () => {
  close(LK.ropeScore(0, 1e4, 128), 1, 1e-12);
  assert.ok(LK.ropeScore(10, 1e4, 128) < LK.ropeScore(1, 1e4, 128));
  assert.ok(LK.ropeScore(1000, 1e4, 128) < LK.ropeScore(100, 1e4, 128));
  close(LK.ropeScore(1000, 1e4, 128), 0.159, 0.001);
});

// ---------------------------------------------------------------- data files
// models.js and scenarios.js are browser scripts, so give them a window to fill
const fs = require("node:fs");
const path = require("node:path");
function browserData(file) {
  const window = {};
  new Function("window", fs.readFileSync(path.join(__dirname, "..", file), "utf8"))(window);
  return window;
}

test("lesson 01: real scenarios show what share of the model's probability they cover", () => {
  const { SCENARIOS } = browserData("lessons/01-sampling/scenarios.js");
  const real = SCENARIOS.filter((s) => s.source !== "illustrative");
  assert.equal(real.length, 3);
  SCENARIOS.forEach((s) => assert.equal(s.tokens.length, s.logits.length));
  real.forEach((s) => assert.ok(s.shown > 0 && s.shown <= 1));
});

test("lesson 02: the goals still point at Llama 3.1 8B and the RTX 4090, and ids are unique", () => {
  const { MODELS, GPUS } = browserData("lessons/02-kv-cache/models.js");
  assert.equal(MODELS[2].id, "llama31-8b");
  assert.equal(GPUS[1].id, "4090");
  [MODELS, GPUS].forEach((l) => assert.equal(new Set(l.map((x) => x.id)).size, l.length));
});

// ------------------------------------------------------------ prompt caching
const chat = { tools: 3000, sys: 4000, doc: 13000, turn: 400, n: 10, gap: 2, life: 5, write: 1.25, read: 0.1, min: 1024 };

test("prompt cache: only what comes before the changing line is read back", () => {
  const hit = (change) => LK.cacheRun({ ...chat, change }).rows[4].hit;
  assert.equal(hit("tools"), 0);
  assert.equal(hit("top"), 3000);
  assert.equal(hit("doc"), 7000);
  assert.equal(hit("end"), 20000 + 4 * 400);
  assert.equal(LK.cacheRun({ ...chat, change: "end" }).rows[0].hit, 0);
});

test("prompt cache: the bills quoted in lesson 07", () => {
  close(LK.cacheRun({ ...chat, change: "top" }).ratio, 1.11, 0.001);      // "about 11% dearer"
  assert.ok(LK.cacheRun({ ...chat, change: "end" }).ratio < 0.25);        // first goal can be reached
  close(LK.cacheRun({ ...chat, change: "end", gap: 6 }).ratio, 1.25);     // too late: every request writes
  assert.ok(LK.cacheRun({ ...chat, change: "end", gap: 10, life: 60, write: 2 }).ratio < 0.5);
});

test("prompt cache: a prompt under the minimum costs the ordinary price", () => {
  const r = LK.cacheRun({ ...chat, tools: 75, sys: 100, doc: 325, n: 1, change: "end" });
  assert.ok(r.rows[0].short);
  close(r.ratio, 1);
});

test("prompt cache: how many requests until it pays off", () => {
  assert.equal(LK.cacheBreakEven(1.25, 0.1), 2);
  assert.equal(LK.cacheBreakEven(2, 0.1), 3);
});

// ------------------------------------------------------------ retrieval
test("BM25 matches a hand calculation", () => {
  const docs = [["a", "b"], ["a", "a", "c", "d"], ["e", "f"]];
  const [x, y, z] = LK.bm25(["a"], docs, 1.2, 0.75);
  const idf = Math.log(1 + (3 - 2 + 0.5) / 2.5), avg = 8 / 3;
  close(x, idf * (1 / (1.2 * (0.25 + (0.75 * 2) / avg) + 1)));
  close(y, idf * (2 / (1.2 * (0.25 + (0.75 * 4) / avg) + 2)));
  assert.equal(z, 0);
});

test("ranks skip zeros and fusion rewards being high in either list", () => {
  assert.deepEqual(LK.ranks([0.2, 0, 0.9]), [2, null, 1]);
  const f = LK.fuse([[1, null, 2], [3, 1, null]]);
  close(f[0], 1 / 61 + 1 / 63);
  close(f[1], 1 / 61);
  close(LK.cosine([1, 0, 0], [0, 2, 0]), 0);
  close(LK.cosine([1, 2, 3], [2, 4, 6]), 1);
});

// --------------------------------------------------------------- agents
test("an agent's steps multiply and its prompt grows", () => {
  close(LK.allStepsRight(0.95, 20), 0.358, 0.001);
  close(LK.allStepsRight(0.99, 20), 0.818, 0.001);
  close(LK.allStepsRight(0.95, 20, 2), 0.951, 0.001);
  assert.ok(LK.allStepsRight(0.95, 10) > LK.allStepsRight(0.97, 20));
  const o = { base: 3000, decision: 150, result: 2000, note: 20, steps: 20, keep: Infinity, cache: false, write: 1.25, read: 0.1 };
  assert.equal(LK.agentRun(o).cost, 468500);
  const twice = LK.agentRun({ ...o, steps: 40 }).cost / 468500;
  assert.ok(twice > 3.7 && twice < 4, twice);
  // nothing edited: every step reads the whole previous prompt back
  const c = LK.agentRun({ ...o, cache: true });
  assert.equal(c.rows[5].hit, c.rows[4].total);
  // trimming edits the middle, so the cache stops there
  const k = LK.agentRun({ ...o, cache: true, keep: 3 });
  assert.equal(k.rows[10].hit, 3000 + 6 * 170);
});

// ---------------------------------------------------------------- evals
test("a small test often picks the worse prompt", () => {
  close(LK.binomial(4, 0.5)[2], 6 / 16, 1e-12);
  close(LK.binomial(1000, 0.7).reduce((a, b) => a + b, 0), 1, 1e-9);
  close(LK.marginOfError(0.7, 100), 0.09, 0.001);
  assert.ok(LK.marginOfError(0.7, 1000) < 0.03);
  close(LK.betterWins(0.7, 0.75, 100), 0.79, 0.01);          // loses about one time in five
  close(LK.betterWins(0.7, 0.7, 50), 0.5, 1e-9);
  close(LK.judged(0.75, 0.25) - LK.judged(0.7, 0.25), 0.025, 1e-12);
});

// --------------------------------------------------------------- tokens
test("byte-pair encoding joins the most common pair first and loses nothing", () => {
  const m = LK.bpeTrain([{ text: "the cat and the hat and the other cat", times: 1 }], 4);
  assert.deepEqual(m[0].slice(0, 2), [116, 104]);               // t + h
  const text = "the cat แมว 猫", ids = LK.bpeEncode(text, m);
  const back = new TextDecoder().decode(new Uint8Array(ids.flatMap((id) => LK.bpeBytes(id, m))));
  assert.equal(back, text);
  assert.equal(LK.bpeEncode("แมว", []).length, 9);               // three bytes a character
  assert.equal(LK.bpeEncode("cat", []).length, 3);
});

// ------------------------------------------------------------ attention
test("attention shares add up, hide later words and sharpen with the scale", () => {
  const w = LK.attend([4, 0, 0, 1.6], 2, { causal: true, scale: 1 });
  close(w.reduce((a, b) => a + b, 0), 1, 1e-12);
  assert.equal(w[3], 0);
  assert.ok(LK.attend([2, 1], 1, { scale: 4 })[0] > LK.attend([2, 1], 1, { scale: 1 })[0]);
  // the typical size of a dot product grows with the square root of the length
  const size = (d) => { let s = 0; for (let i = 0; i < 400; i++) s += LK.dot(LK.normals(d, 1, i * 2 + 1), LK.normals(d, 1, i * 2 + 2)) ** 2; return Math.sqrt(s / 400); };
  close(size(64) / size(4), 4, 0.6);
});

// ------------------------------------------------------------ serving
test("refilling seats never loses a token and beats waiting for the batch", () => {
  const reqs = [10, 80, 15, 70, 5, 20].map((out) => ({ at: 0, out })), o = { seats: 2, base: 20, per: 1 };
  const a = LK.serve(reqs, { ...o, refill: false }), b = LK.serve(reqs, { ...o, refill: true });
  assert.equal(a.tokens, 200); assert.equal(b.tokens, 200);
  assert.ok(b.rate > a.rate && b.wait < a.wait && b.idle < a.idle);
  // equal lengths and nobody late: both ways are the same
  const same = [40, 40, 40, 40].map((out) => ({ at: 0, out }));
  close(LK.serve(same, { ...o, refill: false }).rate, LK.serve(same, { ...o, refill: true }).rate, 1e-9);
  // one seat: every token takes one step of 21 ms
  close(LK.serve([{ at: 0, out: 10 }], { seats: 1, base: 20, per: 1, refill: true }).span, 210, 1e-9);
});

// ------------------------------------------------------------ vector search
test("both indexes skip most points and still find nearly all neighbours", () => {
  const n = 600, z = LK.normals(3 * n, 1, 21), pts = Array.from({ length: n }, (_, i) => z.slice(i * 3, i * 3 + 3)), all = pts.map((_, i) => i);
  const ix = LK.groupPoints(pts, 20, 3), links = LK.linkPoints(pts, 6, 1, 4);
  assert.equal(ix.groups.flat().length, n);
  let g = 0, w = 0, seen = 0;
  for (let q = 0; q < 20; q++) {
    const at = LK.normals(3, 1, 300 + q), truth = new Set(LK.nearestFew(all, pts, at, 10));
    const a = LK.searchGroups(ix, pts, at, 5, 10), b = LK.searchGraph(links, pts, at, 40, 10);
    g += a.found.filter((i) => truth.has(i)).length; w += b.found.filter((i) => truth.has(i)).length; seen += b.compared;
    assert.equal(LK.searchGroups(ix, pts, at, 20, 10).found.filter((i) => truth.has(i)).length, 10);
  }
  assert.ok(g / 200 > 0.9 && w / 200 > 0.95); assert.ok(seen / 20 < n / 2);
});

// ------------------------------------------------------------ LoRA
test("a table splits into patterns that add back up to it", () => {
  const m = Array.from({ length: 6 }, (_, i) => LK.normals(6, 1, 40 + i)), ps = LK.patterns(m), full = LK.lowRank(ps, 6);
  m.forEach((r, i) => r.forEach((x, j) => close(full[i][j], x, 1e-9)));
  for (let k = 1; k < 6; k++) assert.ok(ps[k - 1].s >= ps[k].s);
  // a table made from two lists needs one pattern only
  const one = LK.patterns([[1, -1, 0], [2, -2, 0], [3, -3, 0]]);
  assert.ok(one[0].s > 1 && one[1].s < 1e-9);
  assert.equal(LK.loraNumbers(4096, 4096, 8), 65536);
});

// ------------------------------------------------------------ structured output
test("the JSON checker agrees with JSON.parse at every cut", () => {
  const good = ['{"a": [1, -2.5e3, true, null], "b": {"c": "x\\n\\u00e9"}}', '[]', '{}', '"hi"', '[{"a": 0}, "b"]'];
  for (const g of good) { assert.equal(LK.jsonState(g), "done"); for (let i = 1; i < g.length; i++) assert.equal(LK.jsonState(g.slice(0, i)), "part", g.slice(0, i)); }
  for (const b of ['Sure', '{a', '{"a" 1', '[1,]', '{"a": 01', '"a\n', '{} x', 'nul!']) { assert.equal(LK.jsonState(b), "bad", b); assert.throws(() => JSON.parse(b)); }
});
test("the shape checker wants the fields in order and nothing else", () => {
  const f = [["city", "text"], ["temp", "number"], ["unit", ["c", "f"]]], ok = '{"city": "Chiang Mai", "temp": 31, "unit": "c"}';
  assert.equal(LK.shapeState(ok, f), "done");
  for (let i = 0; i < ok.length; i++) assert.equal(LK.shapeState(ok.slice(0, i), f), "part", ok.slice(0, i));
  for (const b of ['{"town', '{"city": 3', '{"city": "x", "temp": "31', '{"city": "x", "temp": null', '{"city": "x", "temp": 31, "unit": "k', ok + " "]) assert.equal(LK.shapeState(b, f), "bad", b);
  assert.equal(LK.shapeState('{"city": "x", "temp": null', [f[0], ["temp", "number", true], f[2]]), "part");
});

// ------------------------------------------------------------ many tries
test("a vote amplifies whatever is most common, a checker does not need a majority", () => {
  close(LK.voteWins([0.45, 0.55], 1), 0.45, 1e-9);
  // three tries at 60%: 0.6^3 + 3 * 0.6^2 * 0.4
  close(LK.voteWins([0.6, 0.4], 3), 0.648, 1e-9);
  const all = [0.4, 0.3, 0.2, 0.1], total = all.reduce((s, _, i) => s + LK.voteWins(all.slice(i).concat(all.slice(0, i)), 7), 0);
  close(total, 1, 1e-9);
  assert.ok(LK.voteWins([0.45, 0.1375, 0.1375, 0.1375, 0.1375], 25) > 0.95);
  assert.ok(LK.voteWins([0.45, 0.55], 25) < 0.35);
  close(LK.checkWins(0.3, 1, 0.9, 0.1), 0.3, 1e-9);
  close(LK.checkWins(0.3, 10, 1, 0), 1 - Math.pow(0.7, 10), 1e-9);
});

// ------------------------------------------------------------ will it fit
test("a plan adds weights and chats and compares them with the card", () => {
  const llama = { params: 8.03e9, layers: 32, kvHeads: 8, headDim: 128 }, card = { gb: 24, gbps: 1008 };
  const p = LK.planCard(llama, { bits: 16, tokens: 8192, users: 1 }, card);
  close(p.weights, 16.06, 1e-9); close(p.chat, 2 * 32 * 8 * 128 * 2 * 8192 / 1e9, 1e-9);
  assert.ok(p.fits); assert.equal(p.max, 5);
  assert.ok(!LK.planCard(llama, { bits: 16, tokens: 8192, users: 6 }, card).fits);
  assert.ok(LK.planCard(llama, { bits: 4, tokens: 8192, users: 6 }, card).fits);
  // a mixture reads only its active weights
  const moe = { params: 46.7e9, active: 12.9e9, layers: 32, kvHeads: 8, headDim: 128 }, a = LK.planCard(moe, { bits: 4, tokens: 1024, users: 1 }, { gb: 32, gbps: 1792 });
  assert.ok(a.speed > 200 && a.weights > 23);
});
