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

test("lesson 03 prose: alpha 0.4 with c 0.2 drops the speedup below 1", () => {
  assert.ok(LK.walltimeSpeedup(0.4, 4, 0.2) < 1);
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
