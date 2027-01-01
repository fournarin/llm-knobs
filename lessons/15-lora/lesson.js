// Lesson 15: how much of a change fits through two thin strips of numbers.
(function () {
  "use strict";

  const SIZE = 32, LAYERS = 32, TABLES = 2;
  const DEF = { rank: 1, kind: "task", width: "4096" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
  const l3d = window.Lora3D && $("#lora3d") ? Lora3D.create($("#lora3d")) : null;

  // each change is a sum of wavy patterns whose strength falls quickly, slowly or hardly at all
  const FALL = { tone: 0.35, task: 0.78, lang: 0.94 };
  const wave = (k, seed) => { const r = LK.rng(seed), f = 0.5 + k * 0.45, p = r() * 6.3, n = LK.normals(SIZE, 0.35, seed + 9); return n.map((x, i) => Math.sin(i / SIZE * f * 6.283 + p) + x); };
  const cache = {};
  const change = (kind) => cache[kind] || (cache[kind] = (() => {
    const m = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    for (let k = 0; k < SIZE; k++) { const u = wave(k, 100 + k), v = wave(k, 500 + k), s = Math.pow(FALL[kind], k); for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) m[i][j] += s * u[i] * v[j]; }
    const ps = LK.patterns(m), all = ps.reduce((a, p) => a + p.s * p.s, 0);
    let sum = 0; ps.forEach((p) => { sum += p.s * p.s / all; p.upTo = sum; });
    return ps;
  })());
  const size = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" : (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + " MB");
  const pct = (x) => (x * 100).toFixed(x < 0.1 ? 2 : 0) + "%";

  function draw() {
    const ps = change(st.kind), w = +st.width, n = LK.loraNumbers(w, w, st.rank);
    now = { got: ps[st.rank - 1].upTo, n, file: n * 2 * LAYERS * TABLES };
    $("#tGot").textContent = Math.floor(now.got * 100) + "%";
    $("#tNum").textContent = n.toLocaleString("en");
    $("#tShare").textContent = pct(n / (w * w));
    $("#tFile").textContent = size(now.file);
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = "2 × " + w.toLocaleString("en") + " × " + st.rank + " = " + n.toLocaleString("en") + t({ en: " numbers, instead of ", th: " ตัวเลข แทนที่จะเป็น ", zh: " 个数，而不是 " }) + (w * w).toLocaleString("en");
    bars(ps);
    if (l3d) l3d.update({ ps, rank: st.rank, table: LK.lowRank(ps, st.rank), full: LK.lowRank(ps, SIZE) });
    if (missions) missions.check();
  }

  function note() {
    const g = now.got;
    if (g > 0.95) return t({ en: "Nearly the whole change fits. More rank would only add numbers.", th: "จับการเปลี่ยนแปลงได้เกือบหมดแล้ว เพิ่ม rank อีกก็แค่เพิ่มตัวเลข", zh: "几乎整个改动都装下了，再加秩只是多些数字。" });
    if (g > 0.7) return t({ en: "Most of it is there. What is missing are the finer patterns.", th: "ได้ส่วนใหญ่แล้ว ที่ขาดคือลวดลายที่ละเอียดกว่า", zh: "大部分都有了，缺的是更细的图案。" });
    return t({ en: "The strongest patterns are in, but a lot of the change is lost.", th: "ได้ลวดลายที่แรงที่สุดแล้ว แต่ยังหายไปอีกเยอะ", zh: "最强的图案进来了，但很多改动丢掉了。" });
  }

  function bars(ps) {
    const el = $("#parts"), W = el.clientWidth || 700, H = 190, B = 26, T0 = 26, gap = W < 520 ? 2 : 4, bw = (W - gap * (SIZE - 1)) / SIZE, top = ps[0].s;
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: 0, y: 12, "font-size": 11.5, class: "muted" }, t({ en: "patterns in the change, strongest first", th: "ลวดลายในการเปลี่ยนแปลง เรียงจากแรงสุด", zh: "改动里的图案，从强到弱" })));
    ps.forEach((p, i) => {
      const h = Math.max(2, (H - B - T0) * p.s / top), x = i * (bw + gap), hit = svg("rect", { x, y: T0, width: bw + gap, height: H - T0, fill: "transparent", style: "cursor:pointer" });
      el.appendChild(svg("rect", { x, y: H - B - h, width: bw, height: h, rx: Math.min(3, bw / 3), fill: i < st.rank ? "var(--accent)" : "var(--track)" }));
      hit.addEventListener("click", () => { st.rank = i + 1; show(); }); el.appendChild(hit);
      if (i === 0 || (i + 1) % 8 === 0) el.appendChild(svg("text", { x: i === SIZE - 1 ? W : x + bw / 2, y: H - 8, "text-anchor": i === SIZE - 1 ? "end" : i ? "middle" : "start", "font-size": 11, class: "muted" }, i + 1));
    });
    el.setAttribute("aria-label", t({ en: "Kept: ", th: "เก็บไว้: ", zh: "保留：" }) + st.rank + " / " + SIZE + ", " + Math.floor(now.got * 100) + "%");
  }

  const show = Knobs.bind(st, DEF, {
    rank: {}, kind: {},
    width: { options: [["1024", "1B"], ["4096", "7B"], ["8192", "70B"]].map(([v, m]) => ({ v, en: (+v).toLocaleString("en") + ", as in many " + m + " models", th: (+v).toLocaleString("en") + " แบบโมเดล " + m + " หลายตัว", zh: (+v).toLocaleString("en") + "，常见于 " + m + " 模型" })) },
  }, draw);

  missions = Missions.create($("#missions"), "lora", [
    {
      text: { en: "Catch 95% of a new tone with the lowest rank that does it.", th: "จับน้ำเสียงใหม่ให้ได้ 95% ด้วย rank ต่ำสุดที่ทำได้", zh: "用尽可能低的秩抓住新语气的 95%。" },
      hint: { en: "Choose the tone, then raise the rank one step at a time.", th: "เลือกน้ำเสียง แล้วเพิ่ม rank ทีละขั้น", zh: "选“语气”，再把秩一步步往上加。" },
      after: { en: "Two or three patterns are the whole story. Tone is a simple change.", th: "แค่สองสามลวดลายก็ครบแล้ว น้ำเสียงเป็นการเปลี่ยนแปลงที่ง่าย", zh: "两三种图案就是全部，语气是个简单的改动。" },
      check: () => st.kind === "tone" && now.got >= 0.95 && st.rank <= 3,
    },
    {
      text: { en: "Now catch 90% of a new language.", th: "ทีนี้จับภาษาใหม่ให้ได้ 90%", zh: "现在抓住一门新语言的 90%。" },
      hint: { en: "Its patterns are nearly equally strong, so you need many.", th: "ลวดลายของมันแรงใกล้เคียงกัน จึงต้องใช้เยอะ", zh: "它的图案强度相差不大，所以需要很多。" },
      after: { en: "This is where LoRA falls behind training the whole model.", th: "ตรงนี้คือจุดที่ LoRA สู้การเทรนทั้งโมเดลไม่ได้", zh: "这就是 LoRA 不如训练整个模型的地方。" },
      check: () => st.kind === "lang" && now.got >= 0.9,
    },
    {
      text: { en: "Teach a new task: at least 80%, with a file under 10 MB for a model 4,096 wide.", th: "สอนงานใหม่ให้ได้อย่างน้อย 80% โดยไฟล์ไม่ถึง 10 MB สำหรับโมเดลกว้าง 4,096", zh: "教一个新任务：至少 80%，宽 4,096 的模型，附件不到 10 MB。" },
      hint: { en: "Look at the file size while you raise the rank.", th: "ดูขนาดไฟล์ระหว่างที่เพิ่ม rank", zh: "加秩的同时看着文件大小。" },
      after: { en: "Less than a photo from your phone, on top of 14 GB that never changed.", th: "ไม่ใหญ่กว่ารูปถ่ายไม่กี่รูปจากมือถือ วางอยู่บน 14 GB ที่ไม่ถูกแตะเลย", zh: "也就几张手机照片大小，而下面的 14 GB 一点没变。" },
      check: () => st.kind === "task" && now.got >= 0.8 && now.file < 1e7 && st.width === "4096",
    },
    {
      text: { en: "Go past the point where more rank is worth it.", th: "เพิ่ม rank จนเลยจุดที่คุ้ม", zh: "把秩加到不再划算的地步。" },
      hint: { en: "Stay on the tone and use rank 16 or more.", th: "อยู่ที่น้ำเสียง แล้วใช้ rank 16 ขึ้นไป", zh: "停在“语气”，用 16 或更高的秩。" },
      after: { en: "Five times the numbers or more, and nothing left to catch. Spare numbers tend to memorise your examples.", th: "ตัวเลขเพิ่มห้าเท่าขึ้นไป แต่ไม่เหลืออะไรให้จับแล้ว ตัวเลขส่วนเกินมักเอาไปท่องจำตัวอย่าง", zh: "数字多了五倍以上，却没什么可抓的了。多余的数往往用来死记例子。" },
      check: () => st.kind === "tone" && st.rank >= 16,
    },
  ]);

  Coach.attach($("#rank").closest(".control"), {
    en: "Start here: raise the rank and watch the change fill in.",
    th: "เริ่มตรงนี้ เพิ่ม rank แล้วดูการเปลี่ยนแปลงค่อย ๆ ครบ",
    zh: "从这里开始：加大秩，看改动逐渐成形。",
  }, $("#loraBench"));

  Predict.create($("#guess"), "lora", {
    q: { en: "A table has 4,096 × 4,096 numbers, almost 17 million. How many does a rank-8 LoRA train for it?", th: "ตารางหนึ่งมี 4,096 × 4,096 ตัวเลข เกือบ 17 ล้าน LoRA ที่ rank 8 ต้องเทรนกี่ตัวสำหรับตารางนี้", zh: "一张表有 4,096 × 4,096 个数，近 1,700 万。秩为 8 的 LoRA 要为它训练多少个数？" },
    options: [{ en: "About 65,000", th: "ราว 65,000", zh: "约 65,000" }, { en: "About 2 million", th: "ราว 2 ล้าน", zh: "约 200 万" }, { en: "All 17 million, but only once", th: "ทั้ง 17 ล้าน แต่แค่ครั้งเดียว", zh: "全部 1,700 万，但只训练一次" }],
    answer: 0,
    why: { en: "Two strips, each 4,096 long and 8 wide: 2 × 4,096 × 8 = 65,536. That is 0.4% of the table.", th: "แถบสองแถบ ยาว 4,096 กว้าง 8 ได้ 2 × 4,096 × 8 = 65,536 หรือ 0.4% ของตาราง", zh: "两条细带，各长 4,096、宽 8：2 × 4,096 × 8 = 65,536，占整张表的 0.4%。" },
  });

  show();
})();
