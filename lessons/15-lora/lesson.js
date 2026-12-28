// Lesson 15: how much of a change fits through two thin strips of numbers.
(function () {
  "use strict";

  const SIZE = 32, LAYERS = 32, TABLES = 2;
  const DEF = { rank: 1, kind: "task", width: "4096" };
  const st = Object.assign({}, DEF);
  let now = null;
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
      el.appendChild(svg("rect", { x, y: H - B - h, width: bw, height: h, rx: Math.min(3, bw / 3), fill: i < st.rank ? "var(--accent)" : "#3b4a6b" }));
      hit.addEventListener("click", () => { st.rank = i + 1; show(); }); el.appendChild(hit);
      if (i === 0 || (i + 1) % 8 === 0) el.appendChild(svg("text", { x: i === SIZE - 1 ? W : x + bw / 2, y: H - 8, "text-anchor": i === SIZE - 1 ? "end" : i ? "middle" : "start", "font-size": 11, class: "muted" }, i + 1));
    });
    el.setAttribute("aria-label", t({ en: "Kept: ", th: "เก็บไว้: ", zh: "保留：" }) + st.rank + " / " + SIZE + ", " + Math.floor(now.got * 100) + "%");
  }

  const show = Knobs.bind(st, DEF, {
    rank: {}, kind: {},
    width: { options: [["1024", "1B"], ["4096", "7B"], ["8192", "70B"]].map(([v, m]) => ({ v, en: (+v).toLocaleString("en") + ", as in many " + m + " models", th: (+v).toLocaleString("en") + " แบบโมเดล " + m + " หลายตัว", zh: (+v).toLocaleString("en") + "，常见于 " + m + " 模型" })) },
  }, draw);

  show();
})();
