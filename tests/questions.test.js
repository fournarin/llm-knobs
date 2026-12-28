// The "Check yourself" questions: complete in every language, one right option each,
// and every number worked out again with the lesson's own maths.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const LK = globalThis.LK = require("../assets/math.js");

const lessons = path.join(__dirname, "../lessons");
for (const dir of fs.readdirSync(lessons)) {
  const file = path.join(lessons, dir, "questions.js");
  if (fs.existsSync(file)) require(file);
}
const Q = globalThis.QUESTIONS;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

const said = (x, where) => {
  for (const lang of ["en", "th", "zh"]) assert.ok(x && x[lang] && x[lang].trim(), `${where}: missing ${lang}`);
};

for (const key in Q) {
  Q[key].forEach((item, i) => {
    test(`${key} question ${i + 1} is complete`, () => {
      said(item.q, "question");
      if (item.options) {
        assert.equal(item.options.filter((o) => o.ok).length, 1);
        item.options.forEach((o) => { said(o.text, "option"); said(o.why, "why"); });
      } else {
        said(item.unit, "unit"); said(item.working, "working");
        if (item.calc) assert.ok(Math.abs(item.calc() - item.answer) <= item.tol + 1e-9, `works out to ${item.calc()}, not ${item.answer}`);
        item.slips.forEach((s) => {
          said(s.say, "slip");
          assert.ok(Math.abs(s.near - item.answer) > item.tol + (s.tol || 0), "a slip overlaps the right answer");
        });
      }
    });
  });
}

test("sampling answers", () => {
  const p = [0.5, 0.3, 0.15, 0.05];
  const keep = LK.topPMask(p, 0.9);
  assert.equal(keep.filter(Boolean).length, Q.sampling[1].answer);
  close(LK.renormalize(p, keep)[0] * 100, Q.sampling[2].answer, 0.05);
});

test("kv cache answers", () => {
  assert.equal(LK.kvWorkWithCache(1001) - LK.kvWorkWithCache(1000), Q["kv-cache"][0].answer);
  const perToken = LK.kvBytesPerToken({ layers: 40, kvHeads: 8, headDim: 128 }, "fp16");
  assert.equal(perToken / 1024, Q["kv-cache"][1].answer);
});

test("speculative decoding answers", () => {
  const keep = Math.min(1, 0.1 / 0.4);
  close(keep * 100, Q.speculative[1].answer, 1e-9);
  close(LK.expectedTokensPerRound(0.5, 3), Q.speculative[2].answer, 1e-9);
});

test("quantization answers", () => {
  close((7e9 * 4) / 8 / 1e9, Q.quantization[0].answer, 1e-9);
  close(LK.bitsPerWeight(4, 32, 16), Q.quantization[2].answer, 1e-9);
  // "most of them turn into 0": 31 ordinary weights and one 20 times the typical size
  for (let seed = 1; seed <= 20; seed++) {
    const w = LK.normals(31, 1, seed);
    const typical = w.reduce((a, x) => a + Math.abs(x), 0) / w.length;
    const zeros = LK.quantize([...w, 20 * typical], 4, 0).deq.slice(0, 31).filter((x) => x === 0).length;
    assert.ok(zeros > 15, `seed ${seed}: only ${zeros} of 31`);
  }
});

test("mixture of experts answers", () => {
  assert.equal(LK.capacityFor(64, 2, 16, 1.25), Q.moe[1].answer);
});

test("RoPE answers", () => {
  close((2 * Math.PI) / 0.01, Q.rope[1].answer, 1);
  close(LK.ropeScore(20, 10000, 128), LK.dot(LK.ropeRotate(Array(128).fill(1), 5120, 10000), LK.ropeRotate(Array(128).fill(1), 5100, 10000)) / 128, 1e-9);
});

test("prompt caching answers", () => {
  const r = LK.cacheRun({ tools: 0, sys: 0, doc: 10000, turn: 0, n: 5, change: "end", gap: 1, life: 5, write: 1.25, read: 0.1, min: 1024 });
  close(r.cost, Q["prompt-caching"][0].answer, 1e-6);
});

test("retrieval answers", () => {
  close(LK.fuse([[1], [3]])[0], Q.retrieval[0].answer, Q.retrieval[0].tol);
});
