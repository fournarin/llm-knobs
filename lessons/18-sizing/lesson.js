// Lesson 18: weights + chats against the memory of a card. Shapes from config.json, cards from their makers.
(function () {
  "use strict";

  const MODELS = {
    q3: { name: "Llama 3.2 3B", params: 3.21e9, layers: 28, kvHeads: 8, headDim: 128 },
    l8: { name: "Llama 3.1 8B", params: 8.03e9, layers: 32, kvHeads: 8, headDim: 128 },
    q14: { name: "Qwen3 14B", params: 14.77e9, layers: 40, kvHeads: 8, headDim: 128 },
    q32: { name: "Qwen3 32B", params: 32.8e9, layers: 64, kvHeads: 8, headDim: 128 },
    mix: { name: "Mixtral 8x7B", params: 46.7e9, active: 12.9e9, layers: 32, kvHeads: 8, headDim: 128 },
    l70: { name: "Llama 3.1 70B", params: 70.55e9, layers: 80, kvHeads: 8, headDim: 128 },
  };
  const CARDS = {
    m4: { name: "MacBook Air M4", gb: 16, gbps: 120 },
    g3060: { name: "RTX 3060", gb: 12, gbps: 360 },
    g4090: { name: "RTX 4090", gb: 24, gbps: 1008 },
    g5090: { name: "RTX 5090", gb: 32, gbps: 1792 },
    m4max: { name: "Mac M4 Max", gb: 128, gbps: 546 },
    h100: { name: "H100", gb: 80, gbps: 3350 },
  };
  const DEF = { model: "l8", gpu: "g4090", bits: "16", ctx: 3, users: 1 };
  const st = Object.assign({}, DEF);
  let now = null;
  const g3d = window.Gpu3D && $("#gpu3d") ? Gpu3D.create($("#gpu3d")) : null;
  const tokens = (v) => 1024 * Math.pow(2, v);
  const gb = (x) => (x < 10 ? x.toFixed(1) : Math.round(x)) + " GB";
  const plan = (k) => LK.planCard(MODELS[st.model], { bits: +st.bits, tokens: tokens(st.ctx), users: st.users }, CARDS[k]);

  function draw() {
    const p = now = plan(st.gpu);
    $("#tNeed").textContent = gb(p.need);
    $("#tFit").textContent = p.fits ? t({ en: "it fits", th: "ใส่ได้", zh: "装得下" }) : t({ en: "too big", th: "ใส่ไม่ได้", zh: "装不下" });
    $("#tFit").style.color = p.fits ? "" : "#ff8096";
    $("#tSpeed").textContent = p.fits ? Math.round(p.speed) : "–";
    $("#tMax").textContent = p.max > 999 ? "999+" : p.max;
    $("#benchNote").textContent = note(p);
    $("#benchFormula").innerHTML = (MODELS[st.model].params / 1e9).toFixed(1) + " × " + st.bits + "/8 + " + st.users + " × " + (p.chat < 0.95 ? p.chat.toFixed(2) : p.chat.toFixed(1)) + " = " + p.need.toFixed(1) + " GB";
    bars();
    if (g3d) g3d.update({ weights: p.weights, need: p.need, room: p.room, fits: p.fits, gb: CARDS[st.gpu].gb, name: CARDS[st.gpu].name });
  }

  function note(p) {
    const c = CARDS[st.gpu].name;
    if (p.weights > p.room) return t({ en: "The weights alone don't fit on this " + c + ". Try fewer bits.", th: "แค่น้ำหนักโมเดลก็ใส่ " + c + " ไม่พอแล้ว ลองลดจำนวน bit", zh: "光是权重就装不进 " + c + "，试试更少的位数。" });
    if (!p.fits) return t({ en: "The model fits, the chats don't. There is room for " + p.max + (p.max === 1 ? " person." : " people."), th: "โมเดลใส่ได้ แต่แชตใส่ไม่หมด มีที่ให้ " + p.max + " คน", zh: "模型装得下，对话装不下，只够 " + p.max + " 人。" });
    return t({ en: gb(p.room - p.need) + " to spare on this " + c + ".", th: "เหลือที่ว่างอีก " + gb(p.room - p.need) + " บน " + c, zh: c + " 上还剩 " + gb(p.room - p.need) + "。" });
  }

  function bars() {
    const el = $("#cards"), W = el.clientWidth || 700, small = W < 520, L = small ? 112 : 124, R = small ? 62 : 84, row = 38, keys = Object.keys(CARDS), H = keys.length * row + 44;
    const top = Math.max(140, now.need * 1.05), X = (v) => (W - L - R) * Math.sqrt(Math.min(v, top) / top);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: W, y: 12, "text-anchor": "end", "font-size": 11, class: "muted" }, t({ en: "tokens/s", th: "token/วิ", zh: "token/秒" })));
    keys.forEach((k, i) => {
      const p = plan(k), y = 22 + i * row, on = k === st.gpu, c = CARDS[k], g = svg("g", { style: "cursor:pointer" });
      g.appendChild(svg("rect", { x: 0, y: y - 2, width: W, height: row - 4, rx: 8, fill: on ? "rgba(255,255,255,0.05)" : "transparent" }));
      g.appendChild(svg("text", { x: 8, y: y + 13, "font-size": small ? 11 : 12.5, class: on ? null : "muted" }, c.name));
      g.appendChild(svg("text", { x: 8, y: y + 27, "font-size": 10.5, class: "muted" }, c.gb + " GB"));
      g.appendChild(svg("rect", { x: L, y: y + 6, width: X(c.gb), height: 18, rx: 5, fill: "var(--ghost)", stroke: p.fits ? "none" : "#ff5a7a", "stroke-width": 1 }));
      const a = X(Math.min(p.weights, c.gb)), b = X(Math.min(p.need, c.gb)), s = X(c.gb * 0.1);
      g.appendChild(svg("rect", { x: L, y: y + 6, width: Math.max(2, a), height: 18, rx: 5, fill: "var(--accent)", opacity: p.fits ? 1 : 0.35 }));
      if (b > a) g.appendChild(svg("rect", { x: L + a, y: y + 6, width: b - a, height: 18, fill: "#5b8cff", opacity: p.fits ? 1 : 0.35 }));
      g.appendChild(svg("rect", { x: L + X(p.room), y: y + 6, width: Math.max(1, X(c.gb) - X(p.room)), height: 18, fill: "#8a8f9f", opacity: 0.45 }));
      g.appendChild(svg("text", { x: W - 4, y: y + 20, "text-anchor": "end", "font-size": 12.5, class: p.fits ? null : "muted", fill: p.fits ? null : "#ff8096" }, p.fits ? Math.round(p.speed) : t({ en: "too big", th: "ไม่พอ", zh: "装不下" })));
      g.addEventListener("click", () => { st.gpu = k; show(); });
      el.appendChild(g);
    });
    const x = L + X(now.need);
    el.appendChild(svg("line", { x1: x, x2: x, y1: 20, y2: H - 18, stroke: "var(--ink)", "stroke-dasharray": "2 4", opacity: 0.7 }));
    el.appendChild(svg("text", { x: Math.min(W - 70, Math.max(L + 30, x)), y: H - 4, "text-anchor": "middle", "font-size": 11.5 }, t({ en: "needed: ", th: "ต้องใช้ ", zh: "需要 " }) + gb(now.need)));
    el.setAttribute("aria-label", keys.map((k) => { const p = plan(k); return CARDS[k].name + ": " + (p.fits ? Math.round(p.speed) + " tokens/s" : t({ en: "too big", th: "ใส่ไม่ได้", zh: "装不下" })); }).join(", "));
  }

  const opt = (o, f) => Object.keys(o).map((k) => ({ v: k, en: f(o[k]), th: f(o[k]), zh: f(o[k]) }));
  const show = Knobs.bind(st, DEF, {
    model: { options: opt(MODELS, (m) => m.name) }, gpu: { options: opt(CARDS, (c) => c.name + ", " + c.gb + " GB") }, bits: {}, users: {},
    ctx: { out: (v) => tokens(v).toLocaleString("en") + " token" + t({ en: "s", th: "", zh: "" }) },
  }, draw);

  show();
})();
