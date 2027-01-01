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
    if (missions) missions.check();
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
    hill(A, "var(--blue)", "var(--blue)"); hill(B, "var(--accent)", "var(--accent-ink)");
    for (let p = Math.ceil(lo * 10) / 10; p <= hi + 1e-9; p += 0.1) {
      const xx = Math.min(W - 16, Math.max(16, x(p)));
      el.appendChild(svg("text", { x: xx, y: H - 8, "text-anchor": "middle", "font-size": 11, class: "muted" }, Math.round(p * 100) + "%"));
    }
    el.appendChild(svg("line", { x1: 0, x2: W, y1: H - padB, y2: H - padB, stroke: "var(--line-strong)" }));
    el.appendChild(svg("text", { x: 0, y: 12, "font-size": 12, class: "muted" }, t({ en: "score on the test", th: "คะแนนที่จะได้จากเทสต์", zh: "测试得分" })));
    if (once) [[once.a, "var(--blue)"], [once.b, "var(--accent)"]].forEach(([p, c]) => {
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

  missions = Missions.create($("#missions"), "evals", [
    {
      text: { en: "Press “Run the test once” until the worse prompt wins.", th: "กด “ทดสอบหนึ่งรอบ” จนพรอมต์ที่แย่กว่าชนะ", zh: "反复点“测一次”，直到较差的提示获胜。" },
      hint: { en: "With 100 questions it doesn't take long.", th: "ใช้ 100 คำถาม กดไม่กี่ครั้งก็เจอ", zh: "只有 100 道题，很快就会出现。" },
      after: { en: "If that had been your only test, you would have thrown away the better prompt.", th: "ถ้าทดสอบแค่รอบนี้รอบเดียว คุณคงทิ้งพรอมต์ที่ดีกว่าไปแล้ว", zh: "如果只测了这一次，你就把更好的提示扔掉了。" },
      check: () => once && once.fooled,
    },
    {
      text: { en: "Use enough questions for the better prompt to win at least 95% of the time, with a real gain of 5.", th: "ใช้คำถามให้มากพอจนพรอมต์ที่ดีกว่าชนะอย่างน้อย 95% โดยที่ดีกว่าจริง 5 แต้ม", zh: "在实际提升 5 分的情况下，用足够多的题，让更好的提示至少 95% 的时候获胜。" },
      hint: { en: "Move the first slider and watch the hills pull apart.", th: "เลื่อนแถบแรกแล้วดูภูเขาสองลูกแยกออกจากกัน", zh: "移动第一个滑块，看两座山分开。" },
      after: { en: "More than 400 questions for five points. That is more than most people expect.", th: "ต้องใช้มากกว่า 400 คำถามเพื่อแยก 5 แต้ม มากกว่าที่คนส่วนใหญ่คิด", zh: "分辨 5 分要 400 多道题，比多数人想的多。" },
      check: () => now.gain === 5 && now.wrong === 0 && now.win >= 0.95,
    },
    {
      text: { en: "Now let the judge be wrong 25% of the time and get back to 95%.", th: "ให้คนตัดสินผิด 25% แล้วทำให้กลับมาถึง 95% อีกครั้ง", zh: "让评委有 25% 判错，再把胜率拉回 95%。" },
      hint: { en: "The judge is on phones under More. Then add questions, or test a bigger change.", th: "ตัวเลือกคนตัดสินบนมือถืออยู่ในปุ่ม \"ปุ่มอื่น\" จากนั้นเพิ่มคำถาม หรือลองการแก้ที่เห็นผลมากกว่านี้", zh: "手机上评委选项在“更多”里。然后加题，或者测一个更大的改动。" },
      after: { en: "Fixing the judge is usually cheaper than paying for all those extra questions.", th: "ปรับคนให้คะแนนให้แม่นมักถูกกว่าจ่ายค่าคำถามที่ต้องเพิ่ม", zh: "把评委修好，通常比多付那么多题的钱更便宜。" },
      check: () => now.wrong === 0.25 && now.gain > 0 && now.win >= 0.95,
    },
    {
      text: { en: "Bring the margin on one score under 3 points.", th: "ทำให้คะแนนหนึ่งค่าคลาดไม่เกิน 3 แต้ม", zh: "把单个分数的误差范围降到 3 分以下。" },
      hint: { en: "It shrinks slowly: four times the questions for half the margin.", th: "มันแคบลงช้า ต้องใช้คำถามสี่เท่าถึงจะแคบลงครึ่งหนึ่ง", zh: "它缩得很慢：四倍的题，才换来一半的误差。" },
      after: { en: "Around a thousand questions. That is why papers with 100 test items should show a margin.", th: "ใช้ราวพันคำถาม งานที่ทดสอบแค่ 100 ข้อจึงควรบอกค่าคลาดเคลื่อนไว้ด้วย", zh: "大约一千道题。所以只用 100 道题的结果应该标明误差范围。" },
      check: () => now.margin < 0.03,
    },
  ]);

  Coach.attach($("#tests").closest(".control"), {
    en: "Start here: add questions and see the hills separate.",
    th: "เริ่มตรงนี้ เพิ่มจำนวนคำถามแล้วดูภูเขาแยกจากกัน",
    zh: "从这里开始：增加题数，看两座山分开。",
  }, $("#evalBench"));

  Predict.create($("#guess"), "evals", {
    q: { en: "Your new prompt really is 5 points better (75% against 70%). You test each on 100 questions. How often does the old one get the higher score?", th: "พรอมต์ใหม่ดีกว่าจริง 5 แต้ม (75% กับ 70%) คุณทดสอบแบบละ 100 คำถาม บ่อยแค่ไหนที่แบบเก่าได้คะแนนสูงกว่า", zh: "新提示确实好 5 分（75% 对 70%）。各测 100 道题，旧提示得分更高的情况有多常见？" },
    options: [{ en: "almost never", th: "แทบไม่มี", zh: "几乎没有" }, { en: "about 1 time in 20", th: "ราว 1 ใน 20 ครั้ง", zh: "约二十次一次" }, { en: "about 1 time in 5", th: "ราว 1 ใน 5 ครั้ง", zh: "约五次一次" }],
    answer: 2,
    why: { en: "Each score wobbles by up to 9 points, more than the 5 you are looking for. The bench below shows both scores as hills. Where they overlap, luck decides.", th: "แต่ละคะแนนแกว่งได้ถึง 9 แต้ม มากกว่า 5 แต้มที่คุณกำลังหา เครื่องทดลองด้านล่างแสดงคะแนนทั้งสองเป็นภูเขา ตรงที่ซ้อนกันคือโชคเป็นคนตัดสิน", zh: "每个分数会上下波动最多 9 分，比你要找的 5 分还大。下面的实验台把两个分数画成两座山，重叠的地方由运气决定。" },
  });

  show();
})();
