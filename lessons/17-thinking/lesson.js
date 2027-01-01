// Lesson 17: the same question many times. The curves are exact, the set of tries below them is one draw.
(function () {
  "use strict";

  const MAX = 25, TOKENS = 800, GOOD = 0.9, BAD = 0.1;
  const DEF = { tries: 5, how: "vote", skill: 45, wrong: "spread" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
  const p3d = window.Paths3D && $("#paths3d") ? Paths3D.create($("#paths3d")) : null;

  // the right answer first, then four wrong ones
  const shares = () => { const p = st.skill / 100, w = st.wrong === "same" ? [0.94, 0.02, 0.02, 0.02] : [0.25, 0.25, 0.25, 0.25]; return [p].concat(w.map((x) => x * (1 - p))); };
  const cache = {};
  const at = (how, n) => { const k = [how, n, st.skill, st.wrong].join(); return k in cache ? cache[k] : (cache[k] = how === "vote" ? LK.voteWins(shares(), n) : LK.checkWins(st.skill / 100, n, GOOD, BAD)); };
  const dice = (() => { const r = LK.rng(31); return Array.from({ length: MAX }, () => r()); })();
  const pct = (x) => Math.round(x * 100) + "%";

  function draw() {
    const right = at(st.how, st.tries), one = st.skill / 100;
    now = { right, gain: right - one, other: at(st.how === "vote" ? "check" : "vote", st.tries) };
    $("#tRight").textContent = pct(right);
    const g = Math.round(right * 100) - st.skill;
    $("#tGain").textContent = (g > 0 ? "+" : g < 0 ? "−" : "") + Math.abs(g) + t({ en: " points", th: " จุด", zh: " 个百分点" });
    $("#tGain").style.color = g < 0 ? "var(--bad)" : "";
    $("#tCost").textContent = (st.tries * TOKENS).toLocaleString("en");
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = st.tries + " × " + TOKENS + " = " + (st.tries * TOKENS).toLocaleString("en") + t({ en: " tokens for ", th: " token เพื่อความแม่นยำ ", zh: " 个 token，换来 " }) + pct(right) + t({ en: " accuracy", th: "", zh: " 的准确率" });
    curve();
    if (p3d) {
      const s = shares(), picks = dice.slice(0, st.tries).map((r) => { let a = 0; while (a < s.length - 1 && r > s[a]) { r -= s[a]; a++; } return a; });
      const count = s.map((_, a) => picks.filter((x) => x === a).length);
      p3d.update({ picks, final: st.how === "check" && picks.includes(0) ? 0 : count.indexOf(Math.max(...count)) });
    }
    if (missions) missions.check();
  }

  function note() {
    if (st.tries === 1) return t({ en: "One try. Whatever comes out first is the answer.", th: "ลองครั้งเดียว ออกมาอะไรก็ใช้อันนั้น", zh: "只试一次，出来什么就是什么。" });
    if (now.gain < -0.02) return t({ en: "Voting makes it worse here. The shared mistake is more common than the right answer.", th: "ตรงนี้การโหวตทำให้แย่ลง ความผิดที่ซ้ำกันพบบ่อยกว่าคำตอบที่ถูก", zh: "在这里投票反而更糟：共同的错误比正确答案更常见。" });
    if (now.gain < 0.03) return t({ en: "Hardly any gain for all those tokens.", th: "แทบไม่ได้อะไรเพิ่มจาก token ทั้งหมดนั้น", zh: "花了这么多 token，几乎没有提升。" });
    return t({ en: "Right " + pct(now.right) + " of the time, up from " + st.skill + "% with a single try.", th: "ถูก " + pct(now.right) + " เพิ่มจาก " + st.skill + "% เมื่อลองครั้งเดียว", zh: "正确率 " + pct(now.right) + "，只试一次时是 " + st.skill + "%。" });
  }

  function curve() {
    const el = $("#gain"), W = el.clientWidth || 700, H = 230, L = 42, R = 14, B = 40, T0 = 14, x = (n) => L + (W - L - R) * (n - 1) / (MAX - 1), y = (v) => T0 + (H - T0 - B) * (1 - v);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    [0, 0.5, 1].forEach((v) => {
      el.appendChild(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: "var(--ghost)" }));
      el.appendChild(svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11, class: "muted" }, v * 100 + "%"));
    });
    el.appendChild(svg("line", { x1: L, x2: W - R, y1: y(st.skill / 100), y2: y(st.skill / 100), stroke: "var(--faint)", "stroke-dasharray": "3 5" }));
    [1, 5, 10, 15, 20, 25].forEach((n) => el.appendChild(svg("text", { x: x(n), y: H - B + 18, "text-anchor": n === 25 ? "end" : "middle", "font-size": 11, class: "muted" }, n)));
    el.appendChild(svg("text", { x: W - R, y: H - 4, "text-anchor": "end", "font-size": 11.5, class: "muted" }, t({ en: "tries", th: "จำนวนครั้ง", zh: "尝试次数" })));
    [st.how === "vote" ? "check" : "vote", st.how].forEach((k, i) => {
      const d = "M" + Array.from({ length: MAX }, (_, n) => x(n + 1).toFixed(1) + " " + y(at(k, n + 1)).toFixed(1)).join("L"), col = i ? "var(--accent)" : "var(--blue)";
      el.appendChild(svg("path", { d, fill: "none", stroke: col, "stroke-width": i ? 2.5 : 1.8, opacity: i ? 1 : 0.75 }));
      const v = at(k, MAX), other = at(k === "vote" ? "check" : "vote", MAX), up = v < other ? 18 : -9;
      el.appendChild(svg("text", { x: W - R, y: Math.max(11, Math.min(H - B - 6, y(v) + up)), "text-anchor": "end", "font-size": 12, fill: col }, k === "vote" ? t({ en: "vote", th: "โหวต", zh: "投票" }) : t({ en: "checker", th: "ผู้ตรวจ", zh: "检查器" })));
    });
    el.appendChild(svg("circle", { cx: x(st.tries), cy: y(now.right), r: 6, fill: "var(--accent)", stroke: "var(--bg)", "stroke-width": 2 }));
    el.setAttribute("aria-label", st.tries + ": " + pct(now.right));
  }

  const show = Knobs.bind(st, DEF, { tries: {}, how: {}, wrong: {}, skill: { out: (v) => v + "%" } }, draw);

  missions = Missions.create($("#missions"), "thinking", [
    {
      text: { en: "Turn a model that is right 45% of the time into one that is right 90% of the time.", th: "เปลี่ยนโมเดลที่ถูก 45% ให้ถูก 90%", zh: "把正确率 45% 的模型变成正确率 90%。" },
      hint: { en: "Leave the model alone. Raise the tries.", th: "ไม่ต้องแตะโมเดล เพิ่มจำนวนครั้ง", zh: "别动模型，增加尝试次数。" },
      after: { en: "Its mistakes scatter, so the right answer is still the most common one.", th: "ความผิดกระจายกันไป คำตอบที่ถูกจึงยังซ้ำมากที่สุด", zh: "它的错误是分散的，所以正确答案仍然最常见。" },
      check: () => st.skill <= 45 && st.how === "vote" && now.right >= 0.9,
    },
    {
      text: { en: "Make 10 or more tries worse than a single one.", th: "ทำให้ลอง 10 ครั้งขึ้นไปแย่กว่าลองครั้งเดียว", zh: "让 10 次以上的尝试比只试一次更糟。" },
      hint: { en: "What if every wrong try makes the same mistake?", th: "ถ้าทุกครั้งที่ผิด ผิดเรื่องเดียวกันล่ะ", zh: "如果每次错的都是同一个错误呢？" },
      after: { en: "The vote is working fine. It elected the popular mistake.", th: "การโหวตทำงานถูกแล้ว แค่มันเลือกความผิดยอดนิยม", zh: "投票本身没问题，只是选出了最流行的错误。" },
      check: () => st.tries >= 10 && now.gain < -0.03,
    },
    {
      text: { en: "Rescue that case without a better model.", th: "กู้สถานการณ์นั้นโดยไม่ใช้โมเดลที่ดีกว่า", zh: "不换更好的模型，挽救刚才的情况。" },
      hint: { en: "Keep the shared mistake and let a checker choose.", th: "ปล่อยให้ผิดเรื่องเดียวกันไว้ แล้วให้ผู้ตรวจเลือก", zh: "保留共同错误，改由检查器来选。" },
      after: { en: "A checker doesn't count heads. One accepted answer is enough.", th: "ผู้ตรวจไม่ได้นับเสียง คำตอบเดียวที่ผ่านก็พอ", zh: "检查器不数人头，有一个被认可的答案就够了。" },
      check: () => st.wrong === "same" && st.how === "check" && st.skill <= 50 && now.gain > 0.3,
    },
    {
      text: { en: "Waste tokens: 20 tries or more for less than 11 points.", th: "เปลือง token: ลอง 20 ครั้งขึ้นไปแต่ได้เพิ่มไม่ถึง 11 จุด", zh: "浪费 token：试 20 次以上，提升却不到 11 个百分点。" },
      hint: { en: "Start with a model that is already good.", th: "เริ่มจากโมเดลที่เก่งอยู่แล้ว", zh: "从一个本来就很好的模型开始。" },
      after: { en: "Twenty times the price and the wait for the last few points. Sometimes worth it, mostly not.", th: "จ่ายและรอยี่สิบเท่าเพื่อไม่กี่จุดสุดท้าย บางครั้งคุ้ม ส่วนใหญ่ไม่", zh: "为最后几个百分点付二十倍的钱和时间。有时值得，多数时候不值得。" },
      check: () => st.tries >= 20 && st.skill >= 80 && now.gain < 0.11,
    },
  ]);

  Coach.attach($("#tries").closest(".control"), {
    en: "Start here: give the model more tries.",
    th: "เริ่มตรงนี้ ให้โมเดลลองหลายครั้งขึ้น",
    zh: "从这里开始：多给模型几次机会。",
  }, $("#thinkBench"));

  Predict.create($("#guess"), "thinking", {
    q: { en: "A model gets a question right 45% of the time. Its mistakes are all different. You ask 25 times and take the most common answer. How often is that right?", th: "โมเดลตอบคำถามหนึ่งถูก 45% และเวลาผิดก็ผิดไม่ซ้ำกัน ถ้าถาม 25 ครั้งแล้วเอาคำตอบที่ซ้ำมากสุด จะถูกบ่อยแค่ไหน", zh: "模型答对某题的概率是 45%，错误各不相同。问 25 次，取最常见的答案，正确率是多少？" },
    options: [{ en: "Still about 45%", th: "ยังราว 45%", zh: "还是约 45%" }, { en: "Less, because it is wrong more often than right", th: "น้อยลง เพราะผิดบ่อยกว่าถูก", zh: "更低，因为错的比对的多" }, { en: "About 95%", th: "ราว 95%", zh: "约 95%" }],
    answer: 2,
    why: { en: "The right answer doesn't need a majority, only more votes than each single wrong one. With 45% against about 14% each, 25 tries nearly always settle it.", th: "คำตอบที่ถูกไม่ต้องได้เกินครึ่ง แค่ได้มากกว่าคำตอบผิดแต่ละแบบ 45% สู้กับราว 14% ต่อแบบ ถาม 25 ครั้งแทบตัดสินได้ทุกครั้ง", zh: "正确答案不需要过半，只要比每一个错误答案票多。45% 对各约 14%，25 次几乎总能分出胜负。" },
  });

  show();
})();
