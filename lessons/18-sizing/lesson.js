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
  let now = null, missions = null;
  const g3d = window.Gpu3D && $("#gpu3d") ? Gpu3D.create($("#gpu3d")) : null;
  const tokens = (v) => 1024 * Math.pow(2, v);
  const gb = (x) => (x < 10 ? x.toFixed(1) : Math.round(x)) + " GB";
  const plan = (k) => LK.planCard(MODELS[st.model], { bits: +st.bits, tokens: tokens(st.ctx), users: st.users }, CARDS[k]);

  function draw() {
    const p = now = plan(st.gpu);
    $("#tNeed").textContent = gb(p.need);
    $("#tFit").textContent = p.fits ? t({ en: "it fits", th: "ใส่ได้", zh: "装得下" }) : t({ en: "too big", th: "ใส่ไม่ได้", zh: "装不下" });
    $("#tFit").style.color = p.fits ? "" : "var(--bad)";
    $("#tSpeed").textContent = p.fits ? Math.round(p.speed) : "–";
    $("#tMax").textContent = p.max > 999 ? "999+" : p.max;
    $("#benchNote").textContent = note(p);
    $("#benchFormula").innerHTML = (MODELS[st.model].params / 1e9).toFixed(1) + " × " + st.bits + "/8 + " + st.users + " × " + (p.chat < 0.95 ? p.chat.toFixed(2) : p.chat.toFixed(1)) + " = " + p.need.toFixed(1) + " GB";
    bars();
    if (g3d) g3d.update({ weights: p.weights, need: p.need, room: p.room, fits: p.fits, gb: CARDS[st.gpu].gb, name: CARDS[st.gpu].name });
    if (missions) missions.check();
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
      g.appendChild(svg("rect", { x: 0, y: y - 2, width: W, height: row - 4, rx: 8, fill: on ? "var(--box)" : "transparent" }));
      g.appendChild(svg("text", { x: 8, y: y + 13, "font-size": small ? 11 : 12.5, class: on ? null : "muted" }, c.name));
      g.appendChild(svg("text", { x: 8, y: y + 27, "font-size": 10.5, class: "muted" }, c.gb + " GB"));
      g.appendChild(svg("rect", { x: L, y: y + 6, width: X(c.gb), height: 18, rx: 5, fill: "var(--ghost)", stroke: p.fits ? "none" : "var(--bad)", "stroke-width": 1 }));
      const a = X(Math.min(p.weights, c.gb)), b = X(Math.min(p.need, c.gb)), s = X(c.gb * 0.1);
      g.appendChild(svg("rect", { x: L, y: y + 6, width: Math.max(2, a), height: 18, rx: 5, fill: "var(--accent)", opacity: p.fits ? 1 : 0.35 }));
      if (b > a) g.appendChild(svg("rect", { x: L + a, y: y + 6, width: b - a, height: 18, fill: "var(--blue)", opacity: p.fits ? 1 : 0.35 }));
      g.appendChild(svg("rect", { x: L + X(p.room), y: y + 6, width: Math.max(1, X(c.gb) - X(p.room)), height: 18, fill: "var(--track)", opacity: 0.45 }));
      g.appendChild(svg("text", { x: W - 4, y: y + 20, "text-anchor": "end", "font-size": 12.5, class: p.fits ? null : "muted", fill: p.fits ? null : "var(--bad)" }, p.fits ? Math.round(p.speed) : t({ en: "too big", th: "ไม่พอ", zh: "装不下" })));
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

  missions = Missions.create($("#missions"), "sizing", [
    {
      text: { en: "Run Llama 3.1 8B on an RTX 3060.", th: "รัน Llama 3.1 8B บน RTX 3060", zh: "在 RTX 3060 上运行 Llama 3.1 8B。" },
      hint: { en: "16 bits is too much for 12 GB.", th: "16 bit มากไปสำหรับ 12 GB", zh: "16 位对 12 GB 来说太多了。" },
      after: { en: "Halve the bits and the weights halve too. It also got faster.", th: "ลด bit ครึ่งหนึ่ง น้ำหนักก็ลดครึ่งหนึ่ง แถมเร็วขึ้นด้วย", zh: "位数减半，权重也减半，而且还更快了。" },
      check: () => st.model === "l8" && st.gpu === "g3060" && now.fits,
    },
    {
      text: { en: "Break a setup that fits by changing only the people or the length of their chats.", th: "ทำให้ชุดที่ใส่ได้กลายเป็นใส่ไม่ได้ โดยเปลี่ยนแค่จำนวนคนหรือความยาวแชต", zh: "只改人数或对话长度，让本来装得下的变成装不下。" },
      hint: { en: "Take an RTX 4090 and invite more people.", th: "ใช้ RTX 4090 แล้วชวนคนเพิ่ม", zh: "用 RTX 4090，再多请几个人来。" },
      after: { en: "The model didn't grow. The blue part did.", th: "โมเดลไม่ได้โตขึ้น ส่วนสีน้ำเงินต่างหากที่โต", zh: "模型没变大，变大的是蓝色部分。" },
      check: () => !now.fits && now.weights < now.room,
    },
    {
      text: { en: "Give 20 people 8,192 tokens each on one card.", th: "ให้ 20 คนใช้ได้คนละ 8,192 token บนการ์ดเดียว", zh: "一块卡上让 20 个人各有 8,192 个 token。" },
      hint: { en: "Llama 3.1 8B in 4 bits on 32 GB, or a much bigger card.", th: "Llama 3.1 8B แบบ 4 bit บนการ์ด 32 GB หรือการ์ดที่ใหญ่กว่านั้นเยอะ", zh: "4 位的 Llama 3.1 8B 配 32 GB，或换一块大得多的卡。" },
      after: { en: "With this many people the chats outweigh the model itself.", th: "พอมีคนเยอะขนาดนี้ แชตก็หนักกว่าตัวโมเดลเอง", zh: "人这么多时，对话比模型本身还重。" },
      check: () => now.fits && st.users >= 20 && st.ctx >= 3 && st.model !== "q3",
    },
    {
      text: { en: "Find a big model that fits but crawls, under 20 tokens per second.", th: "หาโมเดลใหญ่ที่ใส่ได้แต่คลาน ต่ำกว่า 20 token ต่อวินาที", zh: "找一个装得下却慢如爬行的大模型，每秒不到 20 个 token。" },
      hint: { en: "Lots of memory, modest bandwidth: a Mac and 70B.", th: "memory เยอะแต่ bandwidth ธรรมดา คือ Mac กับ 70B", zh: "内存很大、带宽一般：Mac 配 70B。" },
      after: { en: "Fitting and being fast are two different questions.", th: "ใส่ได้กับเร็วเป็นคนละคำถามกัน", zh: "装得下和跑得快是两个不同的问题。" },
      check: () => now.fits && now.speed < 20 && MODELS[st.model].params > 3e10 && st.users <= 4,
    },
  ]);

  Coach.attach($("#model").closest(".control"), {
    en: "Start here: pick the model you want, then your card.",
    th: "เริ่มตรงนี้ เลือกโมเดลที่อยากใช้ แล้วเลือกการ์ดของคุณ",
    zh: "从这里开始：选想用的模型，再选你的显卡。",
  }, $("#sizeBench"));

  Predict.create($("#guess"), "sizing", {
    q: { en: "Roughly how much memory do the weights of a 14B model take in 4 bits?", th: "น้ำหนักของโมเดล 14B แบบ 4 bit ใช้ memory ราวเท่าไหร่", zh: "14B 模型用 4 位存储，权重大约占多少显存？" },
    options: [{ en: "About 7 GB", th: "ราว 7 GB", zh: "约 7 GB" }, { en: "About 14 GB", th: "ราว 14 GB", zh: "约 14 GB" }, { en: "About 56 GB", th: "ราว 56 GB", zh: "约 56 GB" }],
    answer: 0,
    why: { en: "14 billion weights × half a byte = 7 GB. With the cache on top it runs on a 12 GB card.", th: "14 พันล้านน้ำหนัก × ครึ่งไบต์ = 7 GB บวก cache แล้วก็ยังรันบนการ์ด 12 GB ได้", zh: "140 亿个权重 × 半个字节 = 7 GB，加上缓存也能在 12 GB 的卡上运行。" },
  });

  show();
})();
