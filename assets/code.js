// Code you can change and run on the page.
//
//   <div class="example"><h3>Example</h3><pre class="js">...</pre></div>
//
// gets a "Try it yourself" button. Code runs in a worker with no access to the page, and
// is stopped after two seconds, so an endless loop can't freeze the tab.
(function () {
  "use strict";
  const LIMIT = 2000;

  // what the worker does: run the code, send back every console.log and, for a problem, each test result
  function inside() {
    const show = (v) => (typeof v === "string" ? v : typeof v === "function" ? String(v) : typeof v === "number" || v === undefined ? String(v) : JSON.stringify(v));
    self.onmessage = (e) => {
      const log = [], { code, name, tests } = e.data;
      console.log = (...a) => { if (log.length < 200) log.push(a.map(show).join(" ")); };
      const out = { log, results: [] };
      try {
        const fn = new Function('"use strict";\n' + code + (name ? "\n;return typeof " + name + ' === "function" ? ' + name + " : null;" : ""))();
        if (name && !fn) out.missing = true;
        else if (name) out.results = tests.map((args) => {
          try { return { got: fn(...JSON.parse(JSON.stringify(args))) }; } catch (err) { return { error: String(err) }; }
        });
      } catch (err) { out.error = String(err); }
      try { self.postMessage(out); } catch (err) { self.postMessage({ log, results: [], error: String(err) }); }
    };
  }

  // run(code) or run(code, "softmax", [[args], [args]]) -> promise of { log, results, error, missing, slow }
  function run(code, name, tests) {
    return new Promise((done) => {
      const url = URL.createObjectURL(new Blob(["(" + inside + ")()"], { type: "text/javascript" }));
      const worker = new Worker(url);
      const end = (r) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); done(r); };
      const timer = setTimeout(() => end({ log: [], results: [], slow: true }), LIMIT);
      worker.onmessage = (e) => end(e.data);
      worker.onerror = (e) => { e.preventDefault(); end({ log: [], results: [], error: e.message || "Error" }); };
      worker.postMessage({ code, name, tests });
    });
  }

  const tooSlow = () => t({ en: "Stopped after 2 seconds. Is there a loop that never ends?", th: "หยุดหลัง 2 วินาที มีลูปที่ไม่จบหรือเปล่า", zh: "运行 2 秒后停止。是不是有停不下来的循环？" });

  // colours for code that is only shown
  function paint(pre) {
    const words = /(\/\/.*)|("[^"\n]*"|`[^`]*`)|\b(const|let|for|of|if|else|return|function|new|break|while)\b|\b(\d[\d_.]*)\b/g;
    const text = pre.textContent, kinds = ["c", "s", "k", "n"];
    pre.replaceChildren();
    let at = 0;
    for (const m of text.matchAll(words)) {
      const i = document.createElement("i");
      i.className = kinds[[1, 2, 3, 4].findIndex((g) => m[g] !== undefined)]; i.textContent = m[0];
      pre.append(text.slice(at, m.index), i); at = m.index + m[0].length;
    }
    pre.append(text.slice(at));
  }

  // a plain text box for code: Tab indents, and Escape then Tab moves on
  function editor(code, label) {
    const box = document.createElement("textarea");
    box.className = "editor"; box.value = code; box.spellcheck = false;
    box.setAttribute("autocapitalize", "off"); box.setAttribute("autocomplete", "off"); box.wrap = "off";
    box.setAttribute("aria-label", label);
    let leave = false;
    const fit = () => { box.rows = Math.max(3, box.value.split("\n").length); };
    box.addEventListener("input", fit); fit();
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { leave = true; return; }
      if (e.key === "Tab" && !leave && !e.shiftKey) { e.preventDefault(); box.setRangeText("  ", box.selectionStart, box.selectionEnd, "end"); box.dispatchEvent(new Event("input", { bubbles: true })); }
      leave = false;
    });
    return box;
  }

  function example(box) {
    const pre = box.querySelector("pre"), code = pre.textContent;
    paint(pre);
    const bar = document.createElement("div"), go = document.createElement("button"), back = document.createElement("button"), out = document.createElement("pre");
    bar.className = "btnrow"; go.type = back.type = "button"; go.className = "btn run"; back.className = "btn"; back.hidden = true;
    out.className = "output"; out.hidden = true; out.setAttribute("aria-live", "polite");
    bar.append(go, back); box.append(bar, out);
    let edit = null;
    const names = () => {
      go.textContent = edit ? t({ en: "Run", th: "รัน", zh: "运行" }) : t({ en: "Try it yourself »", th: "ลองแก้แล้วรันเอง »", zh: "自己试试 »" });
      back.textContent = t({ en: "Undo my changes", th: "กลับเป็นโค้ดเดิม", zh: "恢复原来的代码" });
    };
    async function start() {
      const r = await run(edit.value);
      out.hidden = false; out.classList.toggle("bad", !!(r.error || r.slow));
      out.textContent = r.log.concat(r.slow ? tooSlow() : r.error || []).join("\n") || t({ en: "(nothing printed)", th: "(ไม่มีอะไรพิมพ์ออกมา)", zh: "（没有输出）" });
    }
    go.addEventListener("click", () => {
      if (!edit) { edit = editor(code, t({ en: "Code", th: "โค้ด", zh: "代码" })); pre.replaceWith(edit); back.hidden = false; names(); }
      start();
    });
    back.addEventListener("click", () => { edit.value = code; edit.dispatchEvent(new Event("input")); start(); });
    document.addEventListener("langchange", names); names();
  }

  window.Code = { run, editor, paint, tooSlow };
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".example").forEach(example));
})();
