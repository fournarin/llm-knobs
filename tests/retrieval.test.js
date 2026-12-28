// What lesson 08 says about its little help page has to be true in every language.
const test = require("node:test");
const assert = require("node:assert/strict");
const LK = require("../assets/math.js");
require("../lessons/08-retrieval/handbook.js");
const H = globalThis.HANDBOOK;

const REFUND = 1, CODE = 0, EARBUDS = 4, PARCEL = 5, PHUKET = 6;
const right = (o) => H.questions.filter((q, i) => H.search({ ...o, q: i }, LK).found).length;

test("the help page is complete", () => {
  for (const s of H.sentences) {
    assert.equal(s.v.length, 3);
    for (const lang of ["en", "th", "zh"]) assert.ok(s.s[lang] && s.w[lang].every(Boolean));
  }
});

for (const lang of ["en", "th", "zh"]) {
  const find = (o) => H.search({ k: 1, size: 1, lang, ...o }, LK);

  test(`${lang}: words miss the refund, meaning finds it`, () => {
    const r = find({ q: REFUND, how: "words" });
    assert.equal(r.top.length, 0);
    assert.ok(find({ q: REFUND, how: "meaning" }).found);
  });

  test(`${lang}: meaning mixes up the two error codes, words don't`, () => {
    assert.ok(!find({ q: CODE, how: "meaning" }).found);
    assert.ok(find({ q: CODE, how: "words" }).found);
    assert.ok(find({ q: CODE, how: "both" }).found);
  });

  test(`${lang}: the opened earbuds need two sentences`, () => {
    assert.ok(!find({ q: EARBUDS, how: "meaning" }).found);
    assert.ok(find({ q: EARBUDS, how: "meaning", size: 4 }).found);
  });

  test(`${lang}: four sentences per chunk lose the damaged parcel`, () => {
    assert.ok(find({ q: PARCEL, how: "meaning" }).found);
    assert.ok(!find({ q: PARCEL, how: "meaning", size: 4 }).found);
  });

  test(`${lang}: a question without an answer still scores above 0.9`, () => {
    const r = find({ q: PHUKET, how: "meaning" });
    assert.ok(r.score[r.top[0]] > 0.9);
    assert.ok(!r.found);
  });

  test(`${lang}: all six questions can be answered with four sentences`, () => {
    assert.equal(right({ how: "meaning", k: 2, size: 2, lang }), 6);
  });
}
