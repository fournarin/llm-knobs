// Lesson 16: a model writes JSON one token at a time, and a rule strikes out what would break it.
(function () {
  "use strict";

  const DEF = { rule: "none", step: 1, ask: "cm", empty: "no" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
  const END = "";

  const ASKS = {
    cm: { en: "What's the weather in Chiang Mai? (The model has just looked it up: 31 °C.)", th: "อากาศที่เชียงใหม่เป็นยังไง (โมเดลเพิ่งค้นมาว่า 31 °C)", zh: "清迈天气怎么样？（模型刚查到：31 °C。）" },
    at: { en: "What's the weather in Atlantis?", th: "อากาศที่แอตแลนติสเป็นยังไง", zh: "亚特兰蒂斯天气怎么样？" },
  };

  // The stand-in for a model: the first line whose pattern fits the text so far gives the next tokens.
  const SHARED = [
    [/^\{$/, [['"', 0.93], ["\n", 0.07]]],
    [/": "C$/, [["hiang", 0.99], ["NX", 0.01]]],
    [/"temp(erature)?": "31$/, [["°C", 0.8], ['"', 0.2]]],
    [/"temp(erature)?": "31°C$/, [['"}', 0.7], ['", "', 0.3]]],
    [/"temp(erature)?": -?\d+$/, [[", ", 0.7], ["}", 0.28], [".0", 0.02]]],
    [/"temp(erature)?": null$/, [[", ", 0.8], ["}", 0.2]]],
    [/\d, $|null, $/, [['"', 0.98], ["\n", 0.02]]],
    [/(\d|null), "$/, [["unit", 0.7], ["condition", 0.3]]],
    [/"unit": $/, [['"', 1]]],
    [/"unit": "$/, [["°C", 0.5], ["celsius", 0.3], ["c", 0.17], ["f", 0.03]]],
    [/"unit": "(°C|celsius|c|f)$/, [['"}', 0.96], ['", "', 0.04]]],
    [/"(city|location|temp|temperature|unit|error)$/, [['": ', 0.97], ["_name", 0.03]]],
    [/"(city|location)": $/, [['"', 0.95], ["{", 0.03], ["null", 0.02]]],
    [/", $/, [['"', 0.97], ["\n", 0.03]]],
    [/", "$/, [["temperature", 0.55], ["temp", 0.4], ["weather", 0.05]]],
    [/\}$/, [[END, 0.9], ["\n\n", 0.1]]],
  ];
  const MODEL = {
    cm: [
      [/^$/, [["Sure", 0.62], ["{", 0.24], ["Here", 0.09], ["[", 0.05]]],
      [/^Sure$/, [["! Here", 0.9], [", ", 0.1]]], [/Here$/, [[" is", 0.8], [" you", 0.2]]], [/Here is$/, [[" the weather:", 0.9], [" it:", 0.1]]], [/:$/, [["\n", 1]]],
      [/:\n$/, [['{"', 0.8], ["{", 0.2]]],
      [/\{"$/, [["location", 0.46], ["city", 0.38], ["temp", 0.1], ["weather", 0.06]]],
      [/"(city|location)": "$/, [["Chiang", 0.96], ["C", 0.04]]], [/"Chiang$/, [[" Mai", 0.99], ["mai", 0.01]]], [/Chiang Mai$/, [['", ', 0.9], [", Thailand", 0.06], ['"}', 0.04]]],
      [/"temp(erature)?": $/, [['"', 0.5], ["31", 0.44], ["null", 0.05], ["thirty", 0.01]]], [/"temp(erature)?": "$/, [["31", 0.9], ["hot", 0.1]]],
    ],
    at: [
      [/^$/, [["Atlantis", 0.7], ["{", 0.16], ["I", 0.09], ["Sure", 0.05]]],
      [/^Atlantis$/, [[" is", 0.9], [" was", 0.1]]], [/^Atlantis is$/, [[" a myth", 0.7], [" fictional", 0.3]]], [/^Atlantis is a myth$/, [[", so", 0.6], [".", 0.4]]], [/^Atlantis.*, so$/, [[" there is", 0.8], [" it has", 0.2]]], [/^Atlantis.*there is$/, [[" no weather", 0.7], [" nothing", 0.3]]], [/^Atlantis.*no weather$/, [[" to report.", 0.8], [".", 0.2]]], [/^Atlantis.*report\.$/, [[END, 0.95], [" If", 0.05]]],
      [/\{"$/, [["error", 0.52], ["city", 0.3], ["location", 0.18]]],
      [/"error": $/, [['"', 1]]], [/"error": "$/, [["Atlantis is a myth", 0.8], ["unknown", 0.2]]], [/"error": "Atlantis is a myth$/, [['"}', 0.95], ['", "', 0.05]]],
      [/"(city|location)": "$/, [["Atlantis", 0.99], ["C", 0.01]]], [/"(city|location)": "Atlantis$/, [['", ', 0.8], ['"}', 0.2]]],
      [/"temp(erature)?": $/, [["null", 0.55], ['"', 0.25], ["22", 0.12], ["0", 0.08]]], [/"temp(erature)?": "$/, [["unknown", 1]]],
    ],
  };
  const wants = (text) => { const hit = MODEL[st.ask].concat(SHARED).find(([re]) => re.test(text)); return hit ? hit[1] : [[END, 1]]; };

  const FIELDS = () => [["city", "text"], ["temp", "number", st.empty === "yes"], ["unit", ["c", "f"]]];
  const stateOf = (text) => (st.rule === "none" ? "free" : st.rule === "json" ? LK.jsonState(text) : LK.shapeState(text, FIELDS()));
  const allowed = (text, tok) => { if (st.rule === "none") return true; const s = stateOf(text + tok); return tok === END ? s === "done" : s !== "bad"; };

  function run() {
    const steps = []; let text = "";
    while (steps.length < 30) {
      const raw = wants(text).map(([tok, p]) => ({ tok, p, ok: allowed(text, tok) })), sum = raw.reduce((s, r) => s + (r.ok ? r.p : 0), 0);
      raw.forEach((r) => { r.q = r.ok ? r.p / sum : 0; });
      const pick = raw.reduce((a, b) => (b.q > a.q ? b : a));
      steps.push({ raw, pick, cut: 1 - sum, before: text });
      if (pick.tok === END) break;
      text += pick.tok;
    }
    return { steps, text };
  }

  function judge(text) {
    const reads = LK.shapeState(text, [["city", "text"], ["temp", "number", st.empty === "yes"], ["unit", ["c", "f"]]]) === "done";
    let made = false;
    if (reads && st.ask === "at") made = JSON.parse(text).temp !== null;
    return { reads, valid: LK.jsonState(text) === "done", made };
  }

  function draw() {
    const r = run(); st.step = Math.min(st.step, r.steps.length);
    const el = $("#step"); el.max = r.steps.length; el.value = st.step; $("#stepOut").textContent = st.step + " / " + r.steps.length; syncSliders();
    now = Object.assign(judge(r.text), { text: r.text, s: r.steps[st.step - 1], last: st.step === r.steps.length });
    const yes = t({ en: "yes", th: "ได้", zh: "能" }), no = t({ en: "no", th: "ไม่ได้", zh: "不能" });
    $("#tRead").textContent = now.reads ? yes : no;
    $("#tTrue").textContent = now.made ? t({ en: "made up", th: "แต่งขึ้น", zh: "编的" }) : t({ en: "yes", th: "จริง", zh: "是" });
    $("#tTrue").style.color = now.made ? "var(--bad)" : "";
    $("#tCut").textContent = Math.round(now.s.cut * 100) + "%";
    $("#asked").innerHTML = "<b></b>"; $("#asked b").textContent = t(ASKS[st.ask]);
    $("#benchNote").textContent = note();
    $("#benchFormula").textContent = now.s.cut > 0.005 && now.s.pick.q ? now.s.pick.p.toFixed(2) + " / (1 − " + now.s.cut.toFixed(2) + ") = " + now.s.pick.q.toFixed(2) : t({ en: "nothing struck out at this token", th: "token นี้ไม่มีอะไรถูกตัด", zh: "这个 token 没有被划掉的选项" });
    $("#text").replaceChildren(...r.steps.map((s, i) => {
      const b = document.createElement("span"); b.textContent = s.pick.tok === END ? t({ en: "end", th: "จบ", zh: "结束" }) : s.pick.tok;
      b.className = (s.pick.tok === END ? "end" : "") + (i === st.step - 1 ? " at" : i >= st.step ? " after" : "");
      b.addEventListener("click", () => { st.step = i + 1; draw(); });
      return b;
    }));
    chart();
    if (missions) missions.check();
  }

  function note() {
    if (now.made) return t({ en: "The program reads this without complaint. The temperature is invented.", th: "โปรแกรมอ่านได้โดยไม่บ่นอะไร แต่อุณหภูมินี้แต่งขึ้นมา", zh: "程序毫无怨言地读走了，但气温是编的。" });
    if (now.reads) return t({ en: "The program can read every field.", th: "โปรแกรมอ่านได้ครบทุกฟิลด์", zh: "程序能读到每个字段。" });
    if (now.valid) return t({ en: "Valid JSON, but not the fields your program asks for.", th: "เป็น JSON ที่ถูกต้อง แต่ไม่ใช่ฟิลด์ที่โปรแกรมต้องการ", zh: "是合法的 JSON，但不是程序要的字段。" });
    return t({ en: "Fine for a person. A program that expects JSON stops at the first word.", th: "คนอ่านได้สบาย แต่โปรแกรมที่รอ JSON จะพังตั้งแต่คำแรก", zh: "人读没问题，等着 JSON 的程序在第一个词就停了。" });
  }

  function chart() {
    const el = $("#cand"), W = el.clientWidth || 700, row = 38, L = W < 520 ? 92 : 130, R = 58, rows = now.s.raw, H = 4 * row + 22, X = (v) => (W - L - R) * v;
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: 0, y: 12, "font-size": 11.5, class: "muted" }, t({ en: "what could come next", th: "สิ่งที่อาจเขียนต่อ", zh: "接下来可能写什么" })));
    rows.forEach((r, i) => {
      const y = 22 + i * row, show = r.tok === END ? t({ en: "(end)", th: "(จบ)", zh: "（结束）" }) : r.tok.replace(/\n/g, "↵").replace(/^ | $/g, "·"), short = show.length > (W < 520 ? 10 : 15) ? show.slice(0, W < 520 ? 9 : 14) + "…" : show;
      el.appendChild(svg("text", { x: L - 12, y: y + 18, "text-anchor": "end", "font-size": 12.5, class: r.ok ? null : "muted", "text-decoration": r.ok ? null : "line-through" }, short));
      el.appendChild(svg("rect", { x: L, y: y + 4, width: Math.max(2, X(r.p)), height: 7, rx: 3, fill: "var(--track)" }));
      if (r.ok) el.appendChild(svg("rect", { x: L, y: y + 13, width: Math.max(2, X(r.q)), height: 11, rx: 4, fill: "var(--accent)", opacity: r === now.s.pick ? 1 : 0.6 }));
      else el.appendChild(svg("line", { x1: L, x2: L + Math.max(18, X(r.p)), y1: y + 18, y2: y + 18, stroke: "var(--bad)", "stroke-width": 2 }));
      el.appendChild(svg("text", { x: W, y: y + 21, "text-anchor": "end", "font-size": 12, class: r.ok ? null : "muted" }, Math.round(r.q * 100) + "%"));
    });
    el.setAttribute("aria-label", rows.map((r) => (r.tok || "end") + " " + Math.round(r.p * 100) + "% → " + Math.round(r.q * 100) + "%").join(", "));
  }

  const show = Knobs.bind(st, DEF, { rule: {}, ask: {}, empty: {}, step: {} }, draw);

  missions = Missions.create($("#missions"), "structured", [
    {
      text: { en: "Get valid JSON that your program still can't use.", th: "ทำให้ได้ JSON ที่ถูกต้อง แต่โปรแกรมยังใช้ไม่ได้", zh: "得到合法、但你的程序仍用不了的 JSON。" },
      hint: { en: "Ask for JSON without saying which fields.", th: "ขอ JSON โดยไม่บอกว่าเอาฟิลด์อะไร", zh: "只要求 JSON，不说要哪些字段。" },
      after: { en: "“location” and “31°C” are reasonable. They just aren't what the code looks for.", th: "“location” กับ “31°C” ก็สมเหตุสมผล แค่ไม่ใช่สิ่งที่โค้ดมองหา", zh: "“location”和“31°C”都很合理，只是代码找的不是它们。" },
      check: () => now.valid && !now.reads && st.ask === "cm",
    },
    {
      text: { en: "Find the token where your fields strike out 80% of what the model wanted.", th: "หา token ที่ฟิลด์ของคุณตัดสิ่งที่โมเดลอยากเขียนไป 80%", zh: "找到一个 token：你的字段划掉了模型 80% 的意愿。" },
      hint: { en: "Choose your fields and step to the unit.", th: "เลือกฟิลด์ของคุณ แล้วเลื่อนไปที่ unit", zh: "选“我的字段”，一步步走到 unit。" },
      after: { en: "It wanted “°C”. Only “c” or “f” may pass, so it settles for its third choice.", th: "มันอยากเขียน “°C” แต่ผ่านได้แค่ “c” กับ “f” จึงได้ตัวเลือกอันดับสามมาแทน", zh: "它想写“°C”，但只有“c”或“f”能通过，于是退到第三选择。" },
      check: () => st.rule === "schema" && st.ask === "cm" && now.s.cut > 0.799,
    },
    {
      text: { en: "Force the model to invent a temperature.", th: "บังคับให้โมเดลแต่งอุณหภูมิขึ้นมา", zh: "逼模型编一个气温出来。" },
      hint: { en: "Ask about a place that doesn't exist, with your fields on.", th: "ถามถึงที่ที่ไม่มีจริง โดยใช้ฟิลด์ของคุณ", zh: "打开你的字段，问一个不存在的地方。" },
      after: { en: "It wanted to leave it empty. The rule didn't allow that.", th: "มันอยากปล่อยว่าง แต่กฎไม่อนุญาต", zh: "它本想留空，规则不允许。" },
      check: () => now.made,
    },
    {
      text: { en: "Keep the fields and get an honest answer about Atlantis.", th: "ใช้ฟิลด์เดิม แต่ให้ได้คำตอบที่ซื่อสัตย์เรื่องแอตแลนติส", zh: "保留字段，同时得到关于亚特兰蒂斯的诚实回答。" },
      hint: { en: "Give the model a way out.", th: "เหลือทางออกให้โมเดล", zh: "给模型一条出路。" },
      after: { en: "Your code can now see that there is no temperature, and say so.", th: "ทีนี้โค้ดของคุณเห็นแล้วว่าไม่มีอุณหภูมิ และบอกผู้ใช้ตามนั้นได้", zh: "现在你的代码能看出没有气温，并如实告诉用户。" },
      check: () => st.ask === "at" && st.rule === "schema" && now.reads && !now.made,
    },
  ]);

  Coach.attach($("#rule").closest(".control"), {
    en: "Start here: ask for JSON and see what gets struck out.",
    th: "เริ่มตรงนี้ ขอเป็น JSON แล้วดูว่าอะไรถูกตัดออก",
    zh: "从这里开始：要求 JSON，看看什么被划掉。",
  }, $("#jsonBench"));

  Predict.create($("#guess"), "structured", {
    q: { en: "Your schema says the temperature must be a number. A user asks about the weather in Atlantis. What does a model under that rule write?", th: "schema ของคุณบอกว่าอุณหภูมิต้องเป็นตัวเลข ผู้ใช้ถามอากาศที่แอตแลนติส โมเดลที่อยู่ใต้กฎนี้จะเขียนอะไร", zh: "你的 schema 规定气温必须是数字。用户问亚特兰蒂斯的天气，受此规则约束的模型会写什么？" },
    options: [{ en: "An error message", th: "ข้อความแจ้งข้อผิดพลาด", zh: "一条错误信息" }, { en: "A number", th: "ตัวเลข", zh: "一个数字" }, { en: "Nothing", th: "ไม่เขียนอะไรเลย", zh: "什么都不写" }],
    answer: 1,
    why: { en: "Every other token has been struck out. The result is valid JSON with an invented temperature. Try it, then find the setting that fixes it.", th: "token อื่นถูกตัดออกหมด ผลคือ JSON ที่ถูกต้องพร้อมอุณหภูมิที่แต่งขึ้น ลองดู แล้วหาค่าที่แก้ปัญหานี้", zh: "其他 token 都被划掉了。结果是合法的 JSON，气温却是编的。试一试，再找出能修好它的设置。" },
  });

  show();
})();
