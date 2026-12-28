// The Python shown in the lessons has to run, and print exactly what the page says it prints.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const python = ["python3", "python"].find((p) => spawnSync(p, ["--version"]).status === 0);
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim();

const lessons = path.join(__dirname, "../lessons");
for (const dir of fs.readdirSync(lessons)) {
  const html = fs.readFileSync(path.join(lessons, dir, "index.html"), "utf8");
  for (const [, code, out] of html.matchAll(/<pre class="code"[^>]*>([\s\S]*?)<\/pre>[\s\S]*?<samp[^>]*>([\s\S]*?)<\/samp>/g)) {
    test(`python in ${dir} prints what the page shows`, { skip: !python }, () => {
      const run = spawnSync(python, ["-"], { input: text(code), encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(run.stdout.trim().replace(/\r/g, ""), text(out));
    });
  }
}
