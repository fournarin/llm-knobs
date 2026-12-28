// "Check yourself" questions. A wrong answer says what went wrong and lets you try again.
//
//   <div class="quiz" data-quiz="sampling"></div>   plus lessons/01-sampling/questions.js
//
// A question is either a choice:
//   { q, options: [{ text, why, ok: true }, { text, why }, ...] }
// or a number to work out:
//   { q, unit, answer, tol, working, slips: [{ near, tol, say }] }
// where slips are the wrong answers people usually get, each with its own reply.
// All text is { en, th, zh }. The answers are checked in tests/questions.test.js.
(function () {
  "use strict";
  const make = (tag, cls) => { const el = document.createElement(tag); if (cls) el.className = cls; return el; };

  // "1,875", "52.6%" and "๓" should all count as numbers
  function readNumber(s) {
    s = s.trim().replace(/[๐-๙]/g, (d) => d.charCodeAt(0) - 0x0e50).replace(/[０-９．]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
    s = s.replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".").replace(/[^\d.\-]/g, "");
    return s === "" ? NaN : Number(s);
  }

  function mount(host, key, list) {
    const store = "llm-knobs-quiz-" + key;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(store) || "{}"); } catch (e) {}
    const save = () => { try { localStorage.setItem(store, JSON.stringify(saved)); } catch (e) {} };
    const paints = [];

    function solved(i, tries) {
      if (saved[i]) return;
      saved[i] = tries ? "later" : "first";
      save(); paintAll();
      document.dispatchEvent(new CustomEvent("quizchange"));
    }

    function choice(item, i, box) {
      const wrong = new Set();
      const ul = make("ul", "quiz-options");
      const rows = item.options.map((o, j) => {
        const li = make("li"), b = make("button"), why = make("p", "quiz-why");
        b.type = "button";
        b.addEventListener("click", () => {
          if (saved[i]) return;
          if (o.ok) solved(i, wrong.size); else { wrong.add(j); paint(); }
        });
        li.append(b, why); ul.appendChild(li);
        return { o, j, li, b, why };
      });
      ul.setAttribute("aria-live", "polite");
      box.appendChild(ul);
      function paint() {
        rows.forEach(({ o, j, li, b, why }) => {
          const right = !!saved[i] && !!o.ok, no = wrong.has(j);
          b.textContent = t(o.text);
          li.className = right ? "right" : no ? "wrong" : "";
          b.disabled = !!saved[i] || no;
          why.textContent = right || no ? (right ? t({ en: "Right. ", th: "ถูกต้อง ", zh: "对。" }) : t({ en: "Not this one. ", th: "ยังไม่ใช่ ", zh: "不是这个。" })) + t(o.why) : "";
        });
      }
      return paint;
    }

    function number(item, i, box) {
      let tries = 0, last = null, open = false;
      const form = make("form", "quiz-number"), input = make("input"), unit = make("span"), go = make("button", "btn");
      const say = make("p", "quiz-why"), show = make("button", "quiz-show");
      input.type = "text"; input.inputMode = "decimal"; input.autocomplete = "off";
      go.type = "submit"; show.type = "button";
      say.setAttribute("aria-live", "polite");
      form.append(input, unit, go);
      box.append(form, say, show);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = readNumber(input.value);
        if (saved[i] || isNaN(v)) { input.focus(); return; }
        last = v;
        if (Math.abs(v - item.answer) <= item.tol) solved(i, tries + (open ? 1 : 0)); else { tries++; paint(); input.select(); }
      });
      show.addEventListener("click", () => { open = true; paint(); });
      function paint() {
        const ok = !!saved[i];
        input.setAttribute("aria-label", t(item.q));
        unit.textContent = t(item.unit);
        go.textContent = t({ en: "Check", th: "ตรวจ", zh: "检查" });
        go.hidden = ok; input.readOnly = ok;
        if (ok && !input.value) input.value = item.answer;
        box.classList.toggle("right", ok);
        show.textContent = t({ en: "Show me how", th: "ขอดูวิธีคิด", zh: "看看怎么算" });
        show.hidden = ok || open || tries < 2;
        if (ok) { say.textContent = t({ en: "Right. ", th: "ถูกต้อง ", zh: "对。" }) + t(item.working); return; }
        if (open) { say.textContent = t(item.working); return; }
        if (last === null) { say.textContent = ""; return; }
        const slip = item.slips.find((s) => Math.abs(last - s.near) <= (s.tol || 0));
        say.textContent = slip ? t(slip.say) : last > item.answer
          ? t({ en: "Too high. Try once more.", th: "มากไป ลองคิดอีกที", zh: "大了，再试一次。" })
          : t({ en: "Too low. Try once more.", th: "น้อยไป ลองคิดอีกที", zh: "小了，再试一次。" });
      }
      return paint;
    }

    function build() {
      host.replaceChildren(); paints.length = 0;
      const ol = make("ol");
      list.forEach((item, i) => {
        const li = make("li", "quiz-item"), q = make("p", "quiz-q");
        li.appendChild(q); ol.appendChild(li);
        const paint = (item.options ? choice : number)(item, i, li);
        paints.push(() => { q.textContent = t(item.q); paint(); });
      });
      const foot = make("div", "quiz-foot"), score = make("span"), again = make("button", "quiz-show");
      again.type = "button";
      again.addEventListener("click", () => { saved = {}; save(); build(); document.dispatchEvent(new CustomEvent("quizchange")); host.querySelector("button, input").focus(); });
      foot.append(score, again);
      host.append(ol, foot);
      paints.push(() => {
        const n = list.filter((x, i) => saved[i]).length, first = list.filter((x, i) => saved[i] === "first").length;
        foot.hidden = n < list.length;
        score.textContent = t({
          en: first === list.length ? "All " + list.length + " right on the first try." : "All " + list.length + " solved, " + first + " on the first try.",
          th: first === list.length ? "ถูกทั้ง " + list.length + " ข้อตั้งแต่ครั้งแรก" : "ทำได้ครบ " + list.length + " ข้อ ถูกตั้งแต่ครั้งแรก " + first + " ข้อ",
          zh: first === list.length ? list.length + " 题全部一次答对。" : list.length + " 题都做出来了，其中 " + first + " 题一次答对。",
        });
        again.textContent = t({ en: "Do them again", th: "ทำใหม่อีกรอบ", zh: "再做一遍" });
      });
      paintAll();
    }
    function paintAll() { paints.forEach((p) => p()); }
    document.addEventListener("langchange", paintAll);
    build();
  }

  window.Quiz = { mount };
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".quiz[data-quiz]").forEach((el) => {
      const list = (window.QUESTIONS || {})[el.dataset.quiz];
      if (list) mount(el, el.dataset.quiz, list);
    });
  });
})();
