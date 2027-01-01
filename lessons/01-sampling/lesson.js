// Lesson 1.4: the wheel, the bars, a hundred draws, and figure 3 with every setting.
(function () {
  "use strict";
  const S = window.SCENARIOS, $$ = (id) => document.getElementById(id);
  const lang = () => document.documentElement.getAttribute("data-lang");
  // The breakfast prompt in the reader's language. All three have the same scores.
  const mine = () => S.find((s) => s.id === { en: "breakfast-en", th: "breakfast", zh: "breakfast-zh" }[lang()]);
  const pct = (x) => (x > 0 && x < 0.001 ? "<0.1%" : (x * 100).toFixed(1) + "%");

  // figure 1
  let landed = null;
  const say = () => { const s = mine(); $$("got").textContent = s.prompt + (landed === null ? " …" : s.tokens[landed]); };
  const wheel = Figures.wheel($$("wheel"), () => ({ words: mine().tokens, probs: LK.softmax(mine().logits, 1) }), (i) => { landed = i; say(); });

  // figure 2
  function bars() {
    const s = mine(), T = +$$("warm").value, n = 8;
    $$("warmOut").textContent = T.toFixed(1);
    Figures.bars($$("plot"), s.tokens.slice(0, n), LK.softmax(s.logits, T).slice(0, n), LK.softmax(s.logits, 1).slice(0, n));
  }
  $$("warm").addEventListener("input", bars);
  const watch = new ResizeObserver(bars);
  watch.observe($$("plot").parentNode);

  // table 2
  let counts = [];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function draw() {
    const probs = LK.softmax(mine().logits, 1);
    counts = probs.map(() => 0);
    for (let i = 0; i < 100; i++) counts[LK.sampleIndex(probs, Math.random())]++;
    tally();
  }
  function tally() {
    const probs = LK.softmax(mine().logits, 1).map((p) => p * 100), first = 5;
    const row = (...cells) => { const tr = document.createElement("tr"); cells.forEach((c) => { tr.insertCell().textContent = c; }); return tr; };
    $$("runs").replaceChildren(
      ...mine().tokens.slice(0, first).map((w, i) => row(w.trim(), probs[i].toFixed(1), counts[i])),
      row(t({ en: "the other 7 words", th: "อีก 7 คำรวมกัน", zh: "其余 7 个词" }), sum(probs.slice(first)).toFixed(1), sum(counts.slice(first))));
  }
  $$("again").addEventListener("click", draw);

  // figure 3
  const knob = { scenario: $$("scenario"), temp: $$("temp"), topk: $$("topk"), topp: $$("topp") };
  S.forEach((s, i) => knob.scenario.add(new Option((s.source === "illustrative" ? "" : s.source + ": ") + s.prompt + " …", i)));
  const START = S.findIndex((s) => s.id === "colour-gpt2xl");
  knob.scenario.value = START;
  function settings() {
    const s = S[+knob.scenario.value], T = +knob.temp.value, k = +knob.topk.value, p = +knob.topp.value;
    const { keep, after } = LK.samplingPipeline(s.logits, { temperature: T, topK: k, topP: p });
    const off = t({ en: "off", th: "ปิด", zh: "关" }), top = Math.max(...after);
    $$("tempOut").textContent = T.toFixed(2);
    $$("topkOut").textContent = k ? k : off;
    $$("toppOut").textContent = p < 1 ? p.toFixed(2) : off;
    $$("rows").replaceChildren(...LK.order(s.logits).map((i) => {
      const li = document.createElement("li"), word = document.createElement("span"), track = document.createElement("div"), bar = document.createElement("i"), n = document.createElement("span");
      word.textContent = s.tokens[i] === "\n" ? "\\n" : s.tokens[i].trim();
      bar.style.width = Math.max(1, keep[i] ? after[i] / top * 100 : 1) + "%"; bar.style.background = Figures.COLOURS[i];
      n.textContent = keep[i] ? pct(after[i]) : t({ en: "out", th: "ตัดทิ้ง", zh: "去掉" });
      li.classList.toggle("cut", !keep[i]);
      track.append(bar); li.append(word, track, n);
      return li;
    }));
    const left = keep.filter(Boolean).length, bits = LK.entropyBits(after).toFixed(2);
    $$("benchSay").textContent = t({
      en: left + " of 12 words left. Entropy " + bits + " bits.",
      th: "เหลือ " + left + " จาก 12 คำ entropy " + bits + " bit",
      zh: "12 个词还剩 " + left + " 个，熵 " + bits + " bit。",
    });
    const real = s.source !== "illustrative";
    document.querySelectorAll("[data-source]").forEach((el) => { el.textContent = real ? t({
      en: "Scores from " + s.source + " for its 12 most likely tokens. At T = 1 they hold " + (s.shown * 100).toFixed(s.shown > 0.99 ? 1 : 0) + "% of the model's total chance, rescaled here to 100%.",
      th: "คะแนนจาก " + s.source + " เฉพาะ 12 token ที่น่าจะใช่ที่สุด ที่ T = 1 รวมกันได้ " + (s.shown * 100).toFixed(s.shown > 0.99 ? 1 : 0) + "% ของโอกาสทั้งหมดของโมเดล ในรูปปรับให้รวมเป็น 100%",
      zh: s.source + " 给出的分数，只取最可能的 12 个 token。T = 1 时它们占模型全部概率的 " + (s.shown * 100).toFixed(s.shown > 0.99 ? 1 : 0) + "%，图中重新按 100% 计算。",
    }) : t({ en: "Made-up scores, shaped like a real model's.", th: "คะแนนตั้งขึ้นเอง ให้หน้าตาคล้ายของโมเดลจริง", zh: "编写的分数，形状模仿真实模型。" }); });
  }
  Object.values(knob).forEach((el) => el.addEventListener("input", settings));
  knob.scenario.addEventListener("change", settings);
  $$("resetBtn").addEventListener("click", () => {
    knob.scenario.value = START; knob.temp.value = 1; knob.topk.value = 0; knob.topp.value = 1;
    settings();
  });

  document.addEventListener("langchange", () => { wheel(); say(); bars(); tally(); settings(); });
  say(); draw(); settings();
})();
