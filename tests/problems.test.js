// Every solution on the problems page has to agree with the maths the lessons use.
const test = require("node:test");
const assert = require("node:assert/strict");
const LK = require("../assets/math.js");
const { PROBLEMS, same } = require("../problems/problems.js");

const expected = {
  softmax: (scores, T) => LK.softmax(scores, T),
  pick: (chances, u) => LK.sampleIndex(chances, u),
  "top-k": (chances, k) => LK.renormalize(chances, LK.topKMask(chances, k)),
  "top-p": (chances, p) => LK.renormalize(chances, LK.topPMask(chances, p)),
};

for (const p of PROBLEMS) {
  test(`problem ${p.id}: the solution passes, the empty start does not`, () => {
    const solve = new Function(p.solution + "return " + p.fn)(), start = new Function(p.start + "return " + p.fn)();
    for (const args of p.tests) {
      const want = expected[p.id](...args);
      assert.ok(same(solve(...args), want), `${p.id}(${JSON.stringify(args)}) gave ${solve(...args)}, wanted ${want}`);
    }
    assert.ok(!same(start(...p.tests[0]), expected[p.id](...p.tests[0])));
    for (const s of [p.name, p.hint, ...p.text]) for (const l of ["en", "th", "zh"]) assert.ok(s[l], `${p.id} is missing ${l}`);
  });
}

test("an answer of the wrong shape is not accepted", () => {
  assert.ok(!same(undefined, 1)); assert.ok(!same([1], [1, 0])); assert.ok(!same(NaN, 0)); assert.ok(!same("1", 1));
});
