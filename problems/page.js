// The problem list, and one problem at a time: #softmax opens the problem with that id.
(function () {
  "use strict";
  const SOLVED = "llm-knobs-solved", DRAFT = "llm-knobs-draft-";
  const LEVEL = { easy: { en: "Easy", th: "ง่าย", zh: "简单" }, medium: { en: "Medium", th: "ปานกลาง", zh: "中等" } };
  const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch (e) { return or; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const round = (v) => (Array.isArray(v) ? "[" + v.map(round).join(", ") + "]" : typeof v === "number" ? String(+v.toFixed(3)) : v === undefined ? "undefined" : JSON.stringify(v));
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
  const answer = (p, args) => new Function(p.solution + "return " + p.fn)()(...JSON.parse(JSON.stringify(args)));
  const given = (p, args) => p.args.map((a, i) => a + " = " + JSON.stringify(args[i])).join(", ");
  const list = $("#list"), one = $("#one");
  let cur = null, box = null;

  function paintList() {
    const done = read(SOLVED, []);
    $("#solved").textContent = t({ en: done.length + " of " + PROBLEMS.length + " solved", th: "ทำได้ " + done.length + " จาก " + PROBLEMS.length + " ข้อ", zh: "已完成 " + done.length + " / " + PROBLEMS.length });
    $("#rows").replaceChildren(...PROBLEMS.map((p, i) => {
      const tr = make("tr"), ok = make("td", "ok", done.includes(p.id) ? "✓" : ""), name = make("td"), a = make("a", "", i + 1 + ". " + t(p.name));
      if (done.includes(p.id)) { ok.setAttribute("role", "img"); ok.setAttribute("aria-label", t({ en: "solved", th: "ทำได้แล้ว", zh: "已完成" })); }
      a.href = "#" + p.id; name.append(a);
      const from = make("td"), l = make("a", "", "1.4");
      l.href = "../lessons/" + p.lesson + "/index.html#" + p.at; from.append(l);
      tr.append(ok, name, from, make("td", p.level, t(LEVEL[p.level])));
      return tr;
    }));
  }

  function paintOne() {
    const p = cur, i = PROBLEMS.indexOf(p);
    $("#title").textContent = i + 1 + ". " + t(p.name);
    const lv = $("#level"); lv.textContent = t(LEVEL[p.level]); lv.className = "tag " + p.level;
    const from = $("#from"); from.href = "../lessons/" + p.lesson + "/index.html#" + p.at;
    const text = $("#text"); text.replaceChildren();
    p.text.forEach((x) => { const q = make("p"); q.innerHTML = t(x); text.append(q); });
    p.tests.slice(0, p.shown).forEach((args, n) => {
      text.append(make("h3", "", t({ en: "Example ", th: "ตัวอย่างที่ ", zh: "示例 " }) + (n + 1)));
      const pre = make("pre", "io");
      pre.textContent = t({ en: "Input:  ", th: "รับเข้า: ", zh: "输入：" }) + given(p, args) + "\n" + t({ en: "Output: ", th: "คืนค่า: ", zh: "输出：" }) + round(answer(p, args));
      text.append(pre);
    });
    text.append(make("h3", "", t({ en: "Limits", th: "ขอบเขต", zh: "限制" })));
    const ul = make("ul"); p.limits.forEach((x) => { const li = make("li"); li.append(make("code", "", x)); ul.append(li); });
    const near = make("li", "", t({ en: "An answer within 0.001 counts as right", th: "ผิดได้ไม่เกิน 0.001", zh: "误差不超过 0.001 就算对" })); ul.append(near);
    text.append(ul);
    $("#hint").innerHTML = t(p.hint);
    const sol = $("#solution"); sol.textContent = p.solution.trim(); Code.paint(sol);
    const prev = PROBLEMS[i - 1], next = PROBLEMS[i + 1];
    $("#prev").href = "#" + (prev ? prev.id : ""); $("#prev").hidden = !prev;
    $("#next").href = "#" + (next ? next.id : ""); $("#next").hidden = !next;
    box.setAttribute("aria-label", t({ en: "Your code", th: "โค้ดของคุณ", zh: "你的代码" }));
  }

  function verdict(cls, text, extra) {
    const res = $("#result"); res.replaceChildren(make("b", cls, text));
    if (extra) res.append(make("pre", "io", extra));
  }

  async function check(all) {
    const p = cur, tests = all ? p.tests : p.tests.slice(0, p.shown);
    const buttons = [$("#run"), $("#submit")];
    buttons.forEach((b) => { b.disabled = true; });
    const r = await Code.run(box.value, p.fn, tests);
    buttons.forEach((b) => { b.disabled = false; });
    if (p !== cur) return;
    const printed = r.log.length ? t({ en: "Printed:\n", th: "พิมพ์ออกมา:\n", zh: "打印：\n" }) + r.log.join("\n") : "";
    if (r.slow) return verdict("no", Code.tooSlow());
    if (r.missing) return verdict("no", t({ en: "There is no function called " + p.fn + " in the code.", th: "ไม่พบฟังก์ชันชื่อ " + p.fn + " ในโค้ด", zh: "代码里没有名为 " + p.fn + " 的函数。" }));
    if (r.error) return verdict("no", t({ en: "The code has an error", th: "โค้ดมีข้อผิดพลาด", zh: "代码出错了" }), r.error);
    const bad = tests.findIndex((args, i) => r.results[i].error || !sameAnswer(r.results[i].got, answer(p, args)));
    if (bad >= 0) {
      const x = r.results[bad];
      return verdict("no", t({ en: "Test " + (bad + 1) + " of " + tests.length + " is wrong", th: "ชุดที่ " + (bad + 1) + " จาก " + tests.length + " ยังไม่ถูก", zh: "第 " + (bad + 1) + " 组（共 " + tests.length + " 组）不对" }),
        t({ en: "Input:    ", th: "รับเข้า:  ", zh: "输入：" }) + given(p, tests[bad]) + "\n" +
        t({ en: "Yours:    ", th: "ของคุณ: ", zh: "你的：" }) + (x.error || round(x.got)) + "\n" +
        t({ en: "Expected: ", th: "ที่ถูก:    ", zh: "应为：" }) + round(answer(p, tests[bad])) + (printed ? "\n\n" + printed : ""));
    }
    if (!all) return verdict("yes", t({ en: "Both examples pass. Submit to run all " + p.tests.length + " tests.", th: "ผ่านตัวอย่างทั้งสองชุด กดส่งคำตอบเพื่อตรวจครบ " + p.tests.length + " ชุด", zh: "两个示例都通过了。点“提交”运行全部 " + p.tests.length + " 组测试。" }), printed);
    const done = read(SOLVED, []);
    if (!done.includes(p.id)) write(SOLVED, done.concat(p.id));
    verdict("yes", t({ en: "Accepted. All " + tests.length + " tests pass.", th: "ผ่านแล้ว ถูกครบ " + tests.length + " ชุด", zh: "通过，" + tests.length + " 组测试全部正确。" }), printed);
  }

  function open() {
    cur = PROBLEMS.find((p) => p.id === location.hash.slice(1)) || null;
    list.hidden = !!cur; one.hidden = !cur;
    document.body.classList.toggle("solving", !!cur);
    if (!cur) { paintList(); return; }
    const p = cur;
    box = Code.editor(read(DRAFT + p.id, p.start), "");
    box.id = "code";
    box.addEventListener("input", () => write(DRAFT + p.id, box.value));
    $("#code").replaceWith(box);
    one.querySelectorAll("details").forEach((d) => { d.open = false; });
    $("#result").replaceChildren(make("span", "", t({ en: "Run checks the examples. Submit checks everything.", th: "กดรันเพื่อตรวจกับตัวอย่าง กดส่งคำตอบเพื่อตรวจทั้งหมด", zh: "“运行”只检查示例，“提交”检查全部测试。" })));
    paintOne(); scrollTo(0, 0);
  }

  $("#run").addEventListener("click", () => check(false));
  $("#submit").addEventListener("click", () => check(true));
  $("#restart").addEventListener("click", () => { box.value = cur.start; box.dispatchEvent(new Event("input")); box.focus(); });
  window.addEventListener("hashchange", open);
  document.addEventListener("langchange", () => { if (cur) { paintOne(); } else paintList(); });
  open();
})();
