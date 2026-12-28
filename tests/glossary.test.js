// Every glossary entry is written in all three languages and points at a real lesson.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

globalThis.window = globalThis.window || {};
require("../assets/glossary.js");

test("glossary entries are complete", () => {
  const ids = new Set();
  for (const g of window.GLOSSARY) {
    assert.ok(!ids.has(g.id), `${g.id} twice`);
    ids.add(g.id);
    assert.ok(fs.existsSync(path.join(__dirname, "../lessons", g.at || "-", "index.html")), `${g.id}: no lesson`);
    for (const lang of ["en", "th", "zh"]) {
      assert.ok(g.name[lang] && g[lang].def && g[lang].match.length, `${g.id}: ${lang}`);
    }
  }
});
