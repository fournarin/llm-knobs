// Lesson 10: two prompts, one test, and how often the test picks the wrong one.
(function () {
  "use strict";

  const DEF = { tests: 44, gain: 5, base: 70, judge: "0" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null, once = null, seed = 1;
  const two = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
  const testsOf = (v) => two(10 * Math.pow(200, v / 100));                 // 10 to 2,000
  const fmt = (n) => LK.fmtInt(n);
  const pct = (x) => (x * 100).toFixed(x > 0.995 && x < 1 ? 1 : 0) + "%";
  const pts = (x) => (x * 100).toFixed(1).replace(".0", "") + t({ en: " points", th: " แต้ม", zh: " 分" });

  function draw() {
    const n = testsOf(st.tests), wrong = +st.judge / 100;
    const a = LK.judged(st.base / 100, wrong), b = LK.judged((st.base + st.gain) / 100, wrong);
    const win = LK.betterWins(a, b, n), margin = LK.marginOfError(a, n);
    now = { n, a, b, win, margin, gain: st.gain, wrong };
    if (once && once.key !== [n, a, b].join()) once = null;
    $("#eWin").textContent = st.gain ? pct(win) : "50%";
    $("#eWin").style.color = win < 0.9 ? "var(--bad)" : "";
    $("#eMargin").textContent = "± " + pts(margin);
    $("#eSeen").textContent = pts(b - a);
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = "1.96 × √(" + a.toFixed(2) + " × " + (1 - a).toFixed(2) + " / " + fmt(n) + ") = <span class=hl>± " + pts(margin) + "</span>";
    drawHills(); drawOnce();
  }

  function note() {
    if (!st.gain) return t({
      en: "The two are equally good, and still one of them will come out ahead almost every time.",
      th: "สองแบบดีเท่ากัน แต่แทบทุกครั้งก็ยังมีแบบหนึ่งได้คะแนนนำ",
      zh: "两者一样好，可几乎每次都会有一个得分领先。",
    });
    const lose = Math.round((1 - now.win) * 100);
    return lose < 1 ? t({
      en: "With " + fmt(now.n) + " questions the better prompt comes out ahead practically every time.",
      th: "ใช้ " + fmt(now.n) + " คำถาม พรอมต์ที่ดีกว่าได้คะแนนนำแทบทุกครั้ง",
      zh: "用 " + fmt(now.n) + " 道题，更好的提示几乎每次都领先。",
    }) : t({
      en: "Run this test 100 times and the worse prompt wins about " + lose + " of them.",
      th: "ถ้าทดสอบแบบนี้ 100 รอบ พรอมต์ที่แย่กว่าจะชนะราว " + lose + " รอบ",
      zh: "这样测 100 次，较差的提示大约会赢 " + lose + " 次。",
    });
  }

  function drawOnce() {
    const el = $("#onceSays");
    if (!once) { el.textContent = ""; return; }
    const d = once.b - once.a;
    el.textContent = t({ en: "old ", th: "เก่า ", zh: "旧 " }) + pct(once.a) + ", " + t({ en: "new ", th: "ใหม่ ", zh: "新 " }) + pct(once.b) + ". " + (d > 0
      ? t({ en: "The new one is ahead.", th: "แบบใหม่นำ", zh: "新的领先。" })
      : d < 0 ? t({ en: "The old one is ahead.", th: "แบบเก่านำ", zh: "旧的领先。" }) : t({ en: "A tie.", th: "เสมอกัน", zh: "平分。" }));
  }

  // two hills: how likely each score is
  function drawHills() {
    const el = $("#hills"), W = el.clientWidth || 700, H = 210, padB = 26, top = 20;
    const { n, a, b } = now, A = LK.binomial(n, a), B = LK.binomial(n, b);
    const lo = Math.max(0, a - 0.32), hi = Math.min(1, b + 0.32), x = (p) => ((p - lo) / (hi - lo)) * W;
    const peak = Math.max(...A, ...B), y = (v) => H - padB - (v / peak) * (H - padB - top);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    const hill = (d, fill, line) => {
      let path = "M" + x(lo) + "," + (H - padB);
      for (let k = Math.ceil(lo * n); k <= hi * n; k++) path += " L" + x(k / n).toFixed(1) + "," + y(d[k]).toFixed(1);
      el.appendChild(svg("path", { d: path + " L" + x(hi) + "," + (H - padB) + " Z", fill, "fill-opacity": 0.32, stroke: line, "stroke-width": 1.6 }));
    };
    hill(A, "#5b8fe0", "#7fb0ff"); hill(B, "var(--accent)", "var(--accent-ink)");
    for (let p = Math.ceil(lo * 10) / 10; p <= hi + 1e-9; p += 0.1) {
      const xx = Math.min(W - 16, Math.max(16, x(p)));
      el.appendChild(svg("text", { x: xx, y: H - 8, "text-anchor": "middle", "font-size": 11, class: "muted" }, Math.round(p * 100) + "%"));
    }
    el.appendChild(svg("line", { x1: 0, x2: W, y1: H - padB, y2: H - padB, stroke: "var(--line-strong)" }));
    el.appendChild(svg("text", { x: 0, y: 12, "font-size": 12, class: "muted" }, t({ en: "score on the test", th: "คะแนนที่จะได้จากเทสต์", zh: "测试得分" })));
    if (once) [[once.a, "#9cc0ff"], [once.b, "#ffb48a"]].forEach(([p, c]) => {
      el.appendChild(svg("line", { x1: x(p), x2: x(p), y1: top, y2: H - padB, stroke: c, "stroke-width": 2 }));
      el.appendChild(svg("circle", { cx: x(p), cy: top, r: 5, fill: c }));
    });
    el.setAttribute("aria-label", t({
      en: "The old prompt scores around " + pct(a) + " and the new one around " + pct(b) + ", each give or take " + pts(now.margin) + ".",
      th: "พรอมต์เก่าได้ราว " + pct(a) + " พรอมต์ใหม่ได้ราว " + pct(b) + " บวกลบ " + pts(now.margin),
      zh: "旧提示约 " + pct(a) + "，新提示约 " + pct(b) + "，各自上下浮动 " + pts(now.margin) + "。",
    }));
  }

  $("#runOnce").addEventListener("click", () => {
    const rnd = LK.rng(seed++ * 7919 + 13), { n, a, b } = now;
    const score = (p) => { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k / n; };
    once = { a: score(a), b: score(b), key: [n, a, b].join() };
    if (once.b < once.a && st.gain) once.fooled = true;
    draw();
  });

  const show = Knobs.bind(st, DEF, {
    tests: { out: (v) => fmt(testsOf(v)) }, gain: { out: (v) => "+" + v }, base: { out: (v) => v + "%" }, judge: {},
  }, draw);

  show();
})();
