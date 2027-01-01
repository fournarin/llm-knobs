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
        part(a, Math.min(b, Math.max(a, r.hit)), "var(--blue)", 0.9);
        part(Math.max(a, r.hit), b, r.short ? "var(--track)" : "var(--accent)", 0.92);
      });
      const cx = x(cut === null ? r.total - TURN : cut) ;
      el.appendChild(svg("line", { x1: cx, x2: cx, y1: y - 4, y2: y + h + 4, stroke: "var(--ink)", "stroke-width": 2 }));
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

  missions = Missions.create($("#missions"), "prompt-caching", [
    {
      text: { en: "Move the changing line until the bill is under a quarter of the uncached one.", th: "ย้ายบรรทัดที่เปลี่ยนจนค่าใช้จ่ายเหลือไม่ถึงหนึ่งในสี่ของแบบไม่ใช้แคช", zh: "移动变动的那一行，让费用降到不用缓存时的四分之一以下。" },
      hint: { en: "Everything in front of the line can be read back. Put as much as you can in front of it.", th: "ทุกอย่างที่อยู่ก่อนบรรทัดนั้นอ่านจากแคชได้ ให้มีของอยู่ข้างหน้ามันมากที่สุด", zh: "这一行前面的内容都能读回来，让前面的内容尽量多。" },
      after: { en: "Same words, same model, a fraction of the price. Only the order changed.", th: "คำเดิม โมเดลเดิม แต่ราคาเหลือนิดเดียว สิ่งที่เปลี่ยนมีแค่ลำดับ", zh: "同样的文字，同样的模型，价格只剩一小部分。变的只有顺序。" },
      check: () => now.change === "end" && now.ratio < 0.25,
    },
    {
      text: { en: "Keep that order, and make every request miss anyway.", th: "ใช้ลำดับเดิม แล้วทำให้ทุกคำขอพลาดแคชอยู่ดี", zh: "保持这个顺序，但让每次请求都落空。" },
      hint: { en: "A cache doesn't live forever. Leave more time between requests.", th: "แคชไม่ได้อยู่ตลอดไป ลองเว้นระยะระหว่างคำขอให้นานขึ้น", zh: "缓存不会永远存在。把请求间隔拉长。" },
      after: { en: "The order was fine, but the cache was gone. Now you pay the write price each time.", th: "ลำดับไม่ผิด แต่แคชหมดอายุไปแล้ว ตอนนี้คุณจ่ายราคาเขียนทุกครั้ง", zh: "顺序没问题，但缓存已经过期，现在每次都付写入的价格。" },
      check: () => now.change === "end" && now.late && now.n > 1 && !now.short,
    },
    {
      text: { en: "Bring the savings back with at least 10 minutes between requests.", th: "ทำให้กลับมาประหยัดอีกครั้ง โดยเว้นระหว่างคำขออย่างน้อย 10 นาที", zh: "在请求间隔至少 10 分钟的情况下，把省下的钱找回来。" },
      hint: { en: "Change the cache lifetime (on phones, under More).", th: "เปลี่ยนอายุแคช (บนมือถือ กดปุ่ม \"ปุ่มอื่น\")", zh: "改缓存寿命（手机上在“更多”里）。" },
      after: { en: "Writing now costs 2×, but one write is read many times, so it still pays off.", th: "ตอนนี้ค่าเขียนเป็น 2 เท่า แต่เขียนครั้งเดียวแล้วอ่านได้หลายครั้ง จึงยังคุ้มอยู่", zh: "现在写入要 2 倍价格，但写一次能读很多次，仍然划算。" },
      check: () => now.gap >= 10 && !now.late && now.ratio < 0.5,
    },
    {
      text: { en: "Make a prompt that is too short to be cached at all.", th: "ทำพรอมต์ให้สั้นเกินกว่าจะถูกแคช", zh: "做一段短到根本不会被缓存的提示。" },
      hint: { en: "Shrink the part that never changes to its smallest.", th: "ลดส่วนที่ไม่เคยเปลี่ยนให้สั้นที่สุด", zh: "把不变的部分缩到最短。" },
      after: { en: "Below the minimum the request still works. You just pay the ordinary price, and no error tells you.", th: "ถ้าสั้นกว่าขั้นต่ำ คำขอยังทำงานได้ตามปกติ แค่จ่ายราคาเต็มโดยไม่มี error บอก", zh: "低于下限时请求照常运行，只是按普通价格收费，也不会报错。" },
      check: () => now.short,
    },
  ]);

  Coach.attach($("#change").closest(".control"), {
    en: "Start here: move the line to another place.",
    th: "เริ่มตรงนี้ ลองย้ายบรรทัดนี้ไปไว้ที่อื่น",
    zh: "从这里开始：把这一行换个地方。",
  }, $("#cacheBench"));

  Predict.create($("#guess"), "prompt-caching", {
    q: { en: "Your instructions start with the current time. You send the same 20,000-token prompt 10 times in a row with caching turned on. What happens to the bill?", th: "คำสั่งของคุณขึ้นต้นด้วยเวลาปัจจุบัน แล้วส่งพรอมต์ 20,000 token เดิมติดกัน 10 ครั้งโดยเปิดแคชไว้ ค่าใช้จ่ายจะเป็นยังไง", zh: "你的指令以当前时间开头。开着缓存，把同一段 20,000 个 token 的提示连续发 10 次，账单会怎样？" },
    options: [{ en: "about 80% cheaper", th: "ถูกลงราว 80%", zh: "便宜约 80%" }, { en: "the same as without a cache", th: "เท่ากับไม่ใช้แคช", zh: "和不用缓存一样" }, { en: "about 10% more expensive", th: "แพงขึ้นราว 10%", zh: "贵约 10%" }],
    answer: 2,
    why: { en: "It goes up. The time is different on every request, so everything after it has to be worked out and stored again, and storing costs 1.25 times an ordinary token. The bench below starts in exactly this state. Move the line and watch the bill drop.", th: "แพงขึ้น เพราะเวลาไม่เหมือนเดิมสักคำขอ ทุกอย่างที่อยู่หลังจากนั้นจึงต้องคำนวณและเก็บใหม่ ซึ่งการเก็บแพงเป็น 1.25 เท่าของปกติ เครื่องทดลองด้านล่างเริ่มจากสภาพนี้พอดี ลองย้ายบรรทัดแล้วดูค่าใช้จ่ายลดลง", zh: "会变贵。每次请求的时间都不同，它后面的内容都要重新计算并重新存一遍，而存储的价格是普通 token 的 1.25 倍。下面的实验台正好从这个状态开始，移动那一行，看账单降下来。" },
  });

  document.addEventListener("langchange", () => { names(); draw(); });
  window.addEventListener("resize", draw);
  show();
})();
