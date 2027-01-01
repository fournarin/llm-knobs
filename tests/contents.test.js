// The course list, the lessons folder and the home page have to agree.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const CHAPTERS = require("../assets/contents.js");
const lessons = CHAPTERS.flatMap((c) => c.lessons);

test("every lesson is in the contents once", () => {
  assert.deepEqual(lessons.map((l) => l.dir).sort(), fs.readdirSync(path.join(root, "lessons")).sort());
});

test("the home page lists the lessons in the same order and with the same numbers", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const found = Array.from(home.matchAll(/data-done="[^"]+"><\/td><td><a href="lessons\/([^/]+)\/index\.html">([\d.]+) /g), (m) => m[1] + " " + m[2]);
  assert.deepEqual(found, lessons.map((l) => l.dir + " " + l.no));
});

// the examples say what they print, so run them
for (const file of ["index.html", "lessons/01-sampling/index.html"]) {
  test("the code examples in " + file + " print what the page says", () => {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const all = Array.from(html.matchAll(/<pre class="js" data-prints="([^"]*)">([^]*?)<\/pre>/g));
    assert.ok(all.length > 0);
    for (const [, prints, code] of all) {
      const out = [];
      vm.runInNewContext(code.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"), { console: { log: (x) => out.push(typeof x === "string" ? x : JSON.stringify(x)) } });
      if (prints === "*") assert.equal(out.length, 1);   // a random draw
      else assert.equal(out.join(" / "), prints.replace(/&quot;/g, '"'));
    }
  });
}
