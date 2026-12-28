// Lesson 07: what a prompt cache reads back, what it has to work out again, and what that costs.
(function () {
  "use strict";

  const MIN = 1024, TURN = 400;
  const DEF = { change: "top", gapV: 42, sizeV: 70, n: 10, life: 5, read: 0.1 };
  const WRITE = { 5: 1.25, 60: 2 };
  const st = Object.assign({}, DEF);
  const PLACES = [
    { v: "tools", en: "in the tool definitions", th: "ในนิยาม tool", zh: "在工具定义里" },
    { v: "top", en: "first line of the instructions", th: "บรรทัดแรกของคำสั่ง", zh: "指令的第一行" },
    { v: "doc", en: "just above the document", th: "เหนือเอกสารพอดี", zh: "紧挨在文档上面" },
    { v: "end", en: "in the new message, at the end", th: "ในข้อความใหม่ ท้ายสุด", zh: "在最末尾的新消息里" },
  ];
  const NAMES = {
    tools: { en: "tools", th: "tool", zh: "工具" }, sys: { en: "instructions", th: "คำสั่ง", zh: "指令" },
    doc: { en: "document", th: "เอกสาร", zh: "文档" }, chat: { en: "chat", th: "แชต", zh: "对话" },
  };
  let now = null, missions = null;
  const c3d = window.Cache3D && $("#cache3d") ? Cache3D.create($("#cache3d")) : null;

  const two = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
  const sizeOf = (v) => two(500 * Math.pow(200, v / 100));           // 500 to 100,000 tokens
  const gapOf = (v) => 0.1 * Math.pow(1200, v / 100);                // 6 seconds to 2 hours, in minutes
  const fmt = (n) => LK.fmtInt(n);
  const pct = (x) => (x * 100).toFixed(x < 0.0995 ? 1 : 0) + "%";
  const fmtGap = (m) => m < 1 ? Math.round(m * 60) + t({ en: " s", th: " วิ", zh: " 秒" })
    : m < 60 ? (m < 10 ? m.toFixed(1).replace(".0", "") : Math.round(m)) + t({ en: " min", th: " นาที", zh: " 分钟" })
    : (m / 60).toFixed(1).replace(".0", "") + t({ en: " h", th: " ชม.", zh: " 小时" });

  function compute() {
    const size = sizeOf(st.sizeV), gap = gapOf(st.gapV);
    const tools = Math.round(size * 0.15), sys = Math.round(size * 0.2), doc = size - tools - sys;
    const o = { tools, sys, doc, turn: TURN, n: st.n, change: st.change, gap, life: st.life, write: WRITE[st.life], read: st.read, min: MIN };
    return Object.assign({ size, o, gap }, LK.cacheRun(o));
  }

  function draw() {
    const c = compute(), last = c.rows[c.rows.length - 1];
    const hits = c.rows.reduce((a, r) => a + r.hit, 0);
    now = { change: st.change, late: c.gap > st.life, life: st.life, gap: c.gap, ratio: c.ratio, n: st.n, hits, short: c.rows[0].short };
    $("#gapOut").textContent = fmtGap(c.gap);
    $("#sizeOut").textContent = fmt(c.size);
    $("#timesOut").textContent = st.n;
    $("#cRatio").textContent = pct(c.ratio);
    $("#cRatio").style.color = c.ratio > 1 ? "var(--bad)" : "";
    $("#cHit").textContent = pct(hits / c.plain);
    $("#cFresh").textContent = fmt(last.fresh);
    $("#cacheNote").textContent = note(c, hits, last);
    $("#cacheFormula").innerHTML = last.short
      ? t({ en: "last request: ", th: "คำขอล่าสุด: ", zh: "最后一次请求：" }) + fmt(last.total) + " × 1 = <span class=hl>" + fmt(last.cost) + "</span>"
      : t({ en: "last request: ", th: "คำขอล่าสุด: ", zh: "最后一次请求：" }) + fmt(last.hit) + " × " + st.read + " + " + fmt(last.fresh) + " × " + WRITE[st.life] + " = <span class=hl>" + fmt(last.cost) + "</span> " +
        t({ en: "instead of ", th: "แทนที่จะเป็น ", zh: "而不是 " }) + fmt(last.total);
    drawRows(c);
    if (c3d) c3d.update({ rows: c.rows, o: c.o, names: NAMES });
    if (missions) missions.check();
  }

  function note(c, hits, last) {
    if (last.short) return t({
      en: "This prompt is under 1,024 tokens, so it is never cached. It costs the ordinary price.",
      th: "พรอมต์นี้สั้นกว่า 1,024 token จึงไม่ถูกแคชเลย และคิดราคาปกติ",
      zh: "这段提示不到 1,024 个 token，不会被缓存，按普通价格收费。",
    });
    if (st.n === 1) return t({
      en: "One request can only write. There is nothing to read back yet.",
      th: "คำขอเดียวทำได้แค่เขียนแคช ยังไม่มีอะไรให้อ่านกลับ",
      zh: "只有一次请求时只能写入，还没有东西可读。",
    });
    if (now.late) return t({
      en: "The next request comes after " + fmtGap(c.gap) + ", but the cache only lives " + fmtGap(st.life) + ". Every request writes it again and nobody reads it.",
      th: "คำขอถัดไปมาหลังจาก " + fmtGap(c.gap) + " แต่แคชอยู่ได้แค่ " + fmtGap(st.life) + " ทุกคำขอจึงต้องเขียนใหม่โดยไม่มีใครได้อ่านกลับ",
      zh: "下一次请求隔了" + fmtGap(c.gap) + "，而缓存只能活" + fmtGap(st.life) + "。每次都重新写入，却没人读到。",
    });
    if (!hits) return t({
      en: "Nothing in front of the changing line is long enough to reuse, so every request starts from the first token.",
      th: "ส่วนที่อยู่ก่อนบรรทัดที่เปลี่ยนสั้นเกินกว่าจะใช้ซ้ำได้ ทุกคำขอจึงเริ่มใหม่ตั้งแต่ token แรก",
      zh: "变动行前面没有足够长的内容可以复用，每次请求都从第一个 token 开始算。",
    });
    if (st.change === "end") return t({
      en: "The start never changes, so each request reads back everything before the newest message.",
      th: "ส่วนต้นไม่เคยเปลี่ยน แต่ละคำขอจึงอ่านกลับได้ทุกอย่างที่อยู่ก่อนข้อความใหม่",
      zh: "开头从不变化，所以每次请求都能读回最新消息之前的全部内容。",
    });
    return t({
      en: "The cache stops matching at the changing line. The " + fmt(last.fresh) + " tokens after it are worked out again, and paid for as a write, on every request.",
      th: "แคชหยุดตรงกันที่บรรทัดที่เปลี่ยน อีก " + fmt(last.fresh) + " token ที่อยู่หลังจากนั้นต้องคำนวณใหม่และจ่ายราคาเขียนทุกคำขอ",
      zh: "缓存在变动的那一行停止匹配。后面的 " + fmt(last.fresh) + " 个 token 每次都要重算，并按写入价格收费。",
    });
  }

  // one row per request; the middle ones are skipped when there are many
  function drawRows(c) {
    const el = $("#rows"), W = el.clientWidth || 700, small = W < 520;
    const n = c.rows.length, pick = n <= 7 ? c.rows.map((_, i) => i) : [0, 1, 2, -1, n - 3, n - 2, n - 1];
    const padL = 30, padR = 50, h = 20, step = 29, top = 38, H = top + pick.length * step;
    const o = c.o, max = c.rows[n - 1].total, x = (tok) => padL + (tok / max) * (W - padL - padR);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H);
    el.replaceChildren();
    const edges = [["tools", 0, o.tools], ["sys", o.tools, o.tools + o.sys], ["doc", o.tools + o.sys, c.size], ["chat", c.size, max]];
    edges.forEach(([k, a, b], i) => {
      const chat = k === "chat";
      el.appendChild(svg("text", { x: chat ? W - padR : x(a), y: i % 2 ? 28 : 12, "text-anchor": chat ? "end" : "start", "font-size": small ? 11 : 12 }, t(NAMES[k])));
    });
    el.appendChild(svg("text", { x: W, y: 12, "text-anchor": "end", "font-size": small ? 11 : 12 }, t({ en: "price", th: "ราคา", zh: "价格" })));
    const cut = { tools: 0, top: o.tools, doc: o.tools + o.sys, end: null }[st.change];
    pick.forEach((ri, k) => {
      const y = top + k * step;
      if (ri < 0) { el.appendChild(svg("text", { x: padL, y: y + 14, "font-size": 13 }, "⋯")); return; }
      const r = c.rows[ri];
      el.appendChild(svg("text", { x: 0, y: y + 14, "font-size": 12 }, String(ri + 1)));
      edges.forEach(([, a, b0], bi) => {
        const b = bi === 3 ? r.total : b0;
        const part = (from, to, fill, op) => { if (to > from) el.appendChild(svg("rect", { x: x(from), y, width: Math.max(0.8, x(to) - x(from) - (to === b ? 1.5 : 0)), height: h, rx: 2.5, fill, "fill-opacity": op })); };
        part(a, Math.min(b, Math.max(a, r.hit)), "#5b8fe0", 0.9);
        part(Math.max(a, r.hit), b, r.short ? "#777784" : "var(--accent)", 0.92);
      });
      const cx = x(cut === null ? r.total - TURN : cut) ;
      el.appendChild(svg("line", { x1: cx, x2: cx, y1: y - 4, y2: y + h + 4, stroke: "#fff", "stroke-width": 2 }));
      el.appendChild(svg("text", { x: W, y: y + 14, "text-anchor": "end", "font-size": 12, fill: r.cost > r.total ? "var(--bad)" : "var(--ink)" }, pct(r.cost / r.total)));
    });
    el.setAttribute("aria-label", t({
      en: "Request " + n + " reads " + fmt(c.rows[n - 1].hit) + " tokens from the cache and works out " + fmt(c.rows[n - 1].fresh) + " again.",
      th: "คำขอที่ " + n + " อ่านจากแคช " + fmt(c.rows[n - 1].hit) + " token และคำนวณใหม่ " + fmt(c.rows[n - 1].fresh) + " token",
      zh: "第 " + n + " 次请求从缓存读取 " + fmt(c.rows[n - 1].hit) + " 个 token，重新计算 " + fmt(c.rows[n - 1].fresh) + " 个。",
    }));
  }

  // ------------------------------------------------------------ wiring
  const press = (sel, v) => $(sel).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  const sel = $("#change");
  PLACES.forEach((p) => { const op = document.createElement("option"); op.value = p.v; sel.appendChild(op); });
  const names = () => PLACES.forEach((p, i) => { sel.options[i].textContent = t(p); });
  function show() {
    names(); sel.value = st.change;
    $("#gap").value = st.gapV; $("#size").value = st.sizeV; $("#times").value = st.n;
    press("#life", st.life); press("#read", st.read); syncSliders(); draw();
  }
  sel.addEventListener("change", () => { st.change = sel.value; draw(); });
  $("#gap").addEventListener("input", (e) => { st.gapV = +e.target.value; draw(); });
  $("#size").addEventListener("input", (e) => { st.sizeV = +e.target.value; draw(); });
  $("#times").addEventListener("input", (e) => { st.n = +e.target.value; draw(); });
  seg($("#life"), (v) => { st.life = +v; draw(); });
  seg($("#read"), (v) => { st.read = +v; draw(); });
  $("#cacheReset").addEventListener("click", () => { Object.assign(st, DEF); show(); });

  document.addEventListener("langchange", () => { names(); draw(); });
  window.addEventListener("resize", draw);
  show();
})();
