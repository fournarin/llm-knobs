// Lesson 05: route 16 tokens to a handful of experts and watch who overflows.
(function () {
  "use strict";

  // the same 16 tokens and kinds as the tests
  const TOKENS = ["The", "cat", "sat", "on", "the", "mat", ".", "def", "add", "(", "a", ",", "b", ")", ":", "return"];
  const KINDS = ["word", "word", "word", "word", "word", "word", "punct", "code", "code", "punct", "code", "punct", "code", "punct", "punct", "code"];
  const KIND_COLOR = { word: "var(--ink)", code: "var(--blue)", punct: "var(--violet)" };
  const SEED = 7, BAL_STEPS = 40, BAL_GAMMA = 0.05;
  // Mixtral-shaped: shared part and one expert's weights summed over all layers
  const SHARED = 1.63e9, PER_EXPERT = 5.6333e9;
  const DEF = { E: 8, k: 2, cap: 1.25, balance: false };
  const st = Object.assign({ sel: -1 }, DEF);
  let now = null, missions = null;
  const m3d = window.MoE3D && $("#moe3d") ? MoE3D.create($("#moe3d")) : null;
  const SCENE_TEXT = {
    get router() { return t({ en: "router", th: "router", zh: "路由器" }); },
    over: (e, asked, room) => t({ en: "E" + (e + 1) + ": asked " + asked + "×, room for " + room, th: "E" + (e + 1) + ": ถูกเรียก " + asked + " ครั้ง รับได้ " + room, zh: "E" + (e + 1) + "：被请求 " + asked + " 次，容量 " + room }),
  };

  function billions(n) { return (n / 1e9).toFixed(n < 1e11 ? 1 : 0) + "B"; }

  function compute() {
    const scores = LK.toyRouterLogits(KINDS, st.E, SEED);
    const bias = st.balance ? LK.balanceBias(scores, st.k, st.E, BAL_STEPS, BAL_GAMMA) : null;
    const routes = LK.routeTopK(scores, st.k, bias);
    const capacity = LK.capacityFor(TOKENS.length, st.k, st.E, st.cap);
    const res = LK.applyCapacity(routes, st.E, capacity);
    const mean = (TOKENS.length * st.k) / st.E;
    const p = LK.moeParams(SHARED, PER_EXPERT, st.E, st.k);
    return { routes, capacity, mean, params: p, ...res, busiest: Math.max(...res.demand) };
  }

  function draw() {
    const c = compute();
    now = { E: st.E, k: st.k, cap: st.cap, balance: st.balance, dropped: c.dropped, sel: st.sel, total: c.params.total };
    $("#capOut").textContent = st.cap.toFixed(2) + "×";
    $("#mDrop").textContent = c.dropped + " / " + TOKENS.length * st.k;
    $("#mDrop").style.color = c.dropped ? "var(--bad)" : "";
    $("#mImb").textContent = (c.busiest / c.mean).toFixed(2) + "×";
    $("#mActive").textContent = billions(c.params.active);
    $("#mTotal").textContent = billions(c.params.total) + " · " + Math.round((c.params.total * 2) / 2 ** 30) + " GiB";
    $("#moeFormula").innerHTML =
      "capacity = ⌈<span class=hl>" + st.cap.toFixed(2) + "</span> × 16" + t({ en: " tokens", th: " token", zh: " 个 token" }) + " × <span class=hl>" + st.k + "</span> / <span class=hl>" + st.E +
      "</span>⌉ = <span class=hl>" + c.capacity + "</span> " + t({ en: "slots per expert", th: "ช่องต่อ expert", zh: "个位置 / 专家" });
    $("#moeNote").innerHTML = note(c);
    $("#moeChart").setAttribute("aria-label", t({
      en: "16 tokens and " + st.E + " experts with " + c.capacity + " slots each. The busiest was asked " + c.busiest + " times, and " + c.dropped + " choices were dropped.",
      th: "16 token กับ " + st.E + " expert ตัวละ " + c.capacity + " ช่อง ตัวที่งานเยอะสุดถูกเรียก " + c.busiest + " ครั้ง และมี " + c.dropped + " การเลือกที่ถูกทิ้ง",
      zh: "16 个 token，" + st.E + " 个专家，每个 " + c.capacity + " 个位置。最忙的被请求 " + c.busiest + " 次，有 " + c.dropped + " 次选择被丢弃。",
    }));
    drawChart(c);
    if (m3d) m3d.update(c, TOKENS, KINDS, st.E, st.sel, SCENE_TEXT);
    if (missions) missions.check();
  }

  function note(c) {
    if (st.sel >= 0) {
      const r = c.routes[st.sel], kept = c.kept[st.sel];
      const parts = r.experts.map((e, j) => "E" + (e + 1) + " " + Math.round(r.weights[j] * 100) + "%" + (kept[j] ? "" : t({ en: " (full, dropped)", th: " (เต็ม ถูกทิ้ง)", zh: "（已满，被丢弃）" })));
      return "<b>“" + esc(TOKENS[st.sel]) + "”</b> → " + parts.join(", ");
    }
    const over = c.demand.map((d, e) => ({ d, e })).filter((x) => x.d > c.capacity);
    if (!over.length) return t({ en: "Every token got the experts it asked for. Tap a token to see where it went.", th: "ทุก token ได้ expert ที่ต้องการครบ แตะที่ token เพื่อดูว่าไปหาใคร", zh: "每个 token 都去了它想去的专家。点一个 token 看它去了哪里。" });
    const w = over.sort((a, b) => b.d - a.d)[0];
    return t({
      en: "E" + (w.e + 1) + " was asked " + w.d + " times but has room for " + c.capacity + ". Tap a token to see where it went.",
      th: "E" + (w.e + 1) + " ถูกเรียก " + w.d + " ครั้ง แต่มีที่แค่ " + c.capacity + " ช่อง แตะที่ token เพื่อดูว่าไปหาใคร",
      zh: "E" + (w.e + 1) + " 被请求了 " + w.d + " 次，但只有 " + c.capacity + " 个位置。点一个 token 看它去了哪里。",
    });
  }

  function esc(s) { return s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]); }

  // tokens on the left, experts on the right with their slots, a curve per choice
  function drawChart(c) {
    const el = $("#moeChart");
    const W = el.clientWidth || 700;
    const small = W < 520;
    const tokW = small ? 58 : 76, expLabelW = small ? 30 : 36;
    const maxCells = Math.max(c.capacity, c.busiest);
    const cellW = Math.max(4, Math.min(16, Math.floor((W * (small ? 0.36 : 0.32)) / maxCells) - 2));
    const expW = expLabelW + maxCells * (cellW + 2) + 4;
    const rowE = st.E <= 8 ? 40 : st.E <= 16 ? 24 : 15;
    const H = Math.max(TOKENS.length * 24, st.E * rowE) + 8;
    const tokY = (i) => 4 + ((i + 0.5) * (H - 8)) / TOKENS.length;
    const expY = (e) => 4 + ((e + 0.5) * (H - 8)) / st.E;
    const xTok = tokW, xExp = W - expW;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();

    // curves first, so chips and bars sit on top
    const lines = svg("g", {});
    c.routes.forEach((r, i) => r.experts.forEach((e, j) => {
      const kept = c.kept[i][j];
      const y1 = tokY(i), y2 = expY(e), mx = (xTok + xExp) / 2;
      const dim = st.sel >= 0 && st.sel !== i;
      const path = svg("path", {
        d: "M" + (xTok + 6) + "," + y1 + " C" + mx + "," + y1 + " " + mx + "," + y2 + " " + (xExp - 4) + "," + y2,
        fill: "none",
        stroke: kept ? "var(--accent)" : "var(--bad)",
        "stroke-width": kept ? (0.8 + 3.2 * r.weights[j]).toFixed(2) : 1.4,
        "stroke-opacity": dim ? 0.07 : kept ? 0.25 + 0.6 * r.weights[j] : 0.85,
        "stroke-dasharray": kept ? null : "3 4",
      });
      lines.appendChild(path);
    }));
    el.appendChild(lines);

    TOKENS.forEach((tok, i) => {
      const g = svg("g", { class: "tok" + (st.sel === i ? " on" : ""), tabindex: 0, role: "button", "aria-pressed": String(st.sel === i), "aria-label": tok + " → " + c.routes[i].experts.map((e) => "E" + (e + 1)).join(", ") });
      const y = tokY(i);
      g.appendChild(svg("rect", { x: 2, y: y - 9.5, width: tokW - 4, height: 19, rx: 6 }));
      const tx = svg("text", { x: tokW / 2, y: y + 4, "text-anchor": "middle", "font-size": small ? 11 : 12, fill: KIND_COLOR[KINDS[i]] }, tok);
      tx.setAttribute("font-family", "var(--mono)");
      g.appendChild(tx);
      const pick = () => { st.sel = st.sel === i ? -1 : i; draw(); };
      g.addEventListener("click", pick);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); $("#moeChart").querySelectorAll(".tok")[i].focus(); } });
      el.appendChild(g);
    });

    const capX = xExp + expLabelW + c.capacity * (cellW + 2);
    for (let e = 0; e < st.E; e++) {
      const y = expY(e), ch = Math.min(rowE - 5, 18);
      const lit = st.sel >= 0 && c.routes[st.sel].experts.includes(e);
      el.appendChild(svg("text", { x: xExp + expLabelW - 6, y: y + 4, "text-anchor": "end", "font-size": small || st.E > 16 ? 10 : 11, class: lit ? null : "muted", fill: lit ? "var(--accent-ink)" : null }, "E" + (e + 1)));
      for (let s = 0; s < maxCells; s++) {
        const x = xExp + expLabelW + s * (cellW + 2);
        const used = s < c.demand[e];
        const over = used && s >= c.capacity;
        const empty = !used && s < c.capacity;
        if (!used && !empty) continue;
        el.appendChild(svg("rect", {
          x, y: y - ch / 2, width: cellW, height: ch, rx: Math.min(3, cellW / 3),
          fill: over ? "var(--bad)" : used ? "var(--accent)" : "var(--box)",
          "fill-opacity": over ? 0.85 : used ? 0.9 : 1,
          stroke: empty ? "var(--line)" : "none",
        }));
      }
    }
    // capacity marker
    el.appendChild(svg("line", { x1: capX - 1, x2: capX - 1, y1: 2, y2: H - 2, stroke: "var(--ink)", "stroke-opacity": 0.55, "stroke-width": 1.5 }));
  }

  // ------------------------------------------------------------ wiring
  function press(sel, v) { $(sel).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v)))); }
  seg($("#nExperts"), (v) => { st.E = +v; draw(); });
  seg($("#topK"), (v) => { st.k = +v; draw(); });
  seg($("#balance"), (v) => { st.balance = v === "on"; draw(); });
  $("#cap").addEventListener("input", (e) => { st.cap = +e.target.value; draw(); });
  $("#moeReset").addEventListener("click", () => {
    Object.assign(st, DEF, { sel: -1 });
    press("#nExperts", DEF.E); press("#topK", DEF.k); press("#balance", "off");
    $("#cap").value = DEF.cap; syncSliders();
    draw();
  });

  missions = Missions.create($("#missions"), "moe", [
    {
      text: { en: "Get rid of the red, dropped tokens without giving the experts more room.", th: "ทำให้เส้นสีแดง (token ที่ถูกทิ้ง) หายไป โดยไม่เพิ่มที่ว่างให้ expert", zh: "不给专家加容量，让红色的被丢弃 token 消失。" },
      hint: { en: "Leave room per expert at 1.25× and look at the last switch.", th: "ปล่อยที่ว่างต่อ expert ไว้ที่ 1.25× แล้วดูปุ่มสุดท้าย", zh: "容量保持 1.25×，看看最后一个开关。" },
      after: { en: "The bias nudged tokens away from the busy experts. Same room, no drops: that's the DeepSeek-V3 trick.", th: "bias ดัน token ออกจาก expert ที่งานเยอะ ที่ว่างเท่าเดิมแต่ไม่มีอะไรถูกทิ้ง นี่คือวิธีของ DeepSeek-V3", zh: "偏置把 token 从忙碌的专家那里推开。容量不变，一个都没丢：这就是 DeepSeek-V3 的做法。" },
      check: () => now.balance && now.cap <= 1.25 && now.dropped === 0,
    },
    {
      text: { en: "Tap a code token like def or return and see which experts it uses.", th: "แตะ token ที่เป็นโค้ด เช่น def หรือ return แล้วดูว่าใช้ expert ตัวไหน", zh: "点一个代码 token，比如 def 或 return，看它用了哪些专家。" },
      hint: { en: "Code tokens are the blue ones in the left column.", th: "token ที่เป็นโค้ดคือตัวสีฟ้าในคอลัมน์ซ้าย", zh: "代码 token 是左边一列里蓝色的那些。" },
      after: { en: "The code tokens here share experts because this page's scores were built that way. Mixtral found a real version of this: code indentation and words like self tend to go to the same expert.", th: "token ที่เป็นโค้ดในหน้านี้ใช้ expert ร่วมกันเพราะคะแนนถูกสร้างมาแบบนั้น Mixtral พบเรื่องแบบนี้จริง ๆ การย่อหน้าในโค้ดและคำอย่าง self มักไปหา expert ตัวเดิม", zh: "这里的代码 token 共用专家，是因为本页的分数就是这样构造的。Mixtral 真的发现过类似现象：代码缩进和 self 这样的词往往去同一个专家。" },
      check: () => now.sel >= 0 && KINDS[now.sel] === "code",
    },
    {
      text: { en: "Turn balancing off, then stop the drops only by adding room. How much is enough?", th: "ปิดการกระจายงาน แล้วหยุดการทิ้ง token ด้วยการเพิ่มที่ว่างอย่างเดียว ต้องเพิ่มแค่ไหนถึงพอ", zh: "关掉负载均衡，只靠加容量来消除丢弃。要加到多少才够？" },
      hint: { en: "Keep 8 experts and top-2, and drag room per expert to the right.", th: "ใช้ 8 expert และ top-2 แล้วลากที่ว่างต่อ expert ไปทางขวา", zh: "保持 8 个专家、top-2，把容量往右拖。" },
      after: { en: "1.75× is the least that works. That's 40% more slots than 1.25×, and most of the new ones sit empty on the quiet experts.", th: "1.75× คือค่าน้อยที่สุดที่ผ่าน มีช่องมากกว่า 1.25× อยู่ 40% และช่องที่เพิ่มมาส่วนใหญ่ว่างอยู่ที่ expert ที่งานน้อย", zh: "1.75× 是能过的最小值。比 1.25× 多 40% 的位置，而新增的大多空在冷门专家那里。" },
      check: () => !now.balance && now.E === 8 && now.k === 2 && now.dropped === 0,
    },
    {
      text: { en: "Make the model hold close to 4× Mixtral's parameters while each token still costs the same.", th: "ทำให้โมเดลมีพารามิเตอร์เกือบ 4 เท่าของ Mixtral โดยแต่ละ token ยังใช้เท่าเดิม", zh: "让模型的参数接近 Mixtral 的 4 倍，同时每个 token 的开销不变。" },
      hint: { en: "Watch parameters used per token: it must stay at 12.9B.", th: "ดูพารามิเตอร์ที่ใช้ต่อ token ต้องอยู่ที่ 12.9B เท่าเดิม", zh: "盯着每个 token 用到的参数：必须保持 12.9B。" },
      after: { en: "182B in memory, still 12.9B per token. Compute stays the same while memory grows. DeepSeek-V3 pushes this to 671B with 37B per token.", th: "อยู่ใน memory 182B แต่ต่อ token ยังเป็น 12.9B การคำนวณเท่าเดิม แต่ memory เพิ่มขึ้น DeepSeek-V3 ดันไปถึง 671B โดยใช้ต่อ token 37B", zh: "显存里放了 182B，每个 token 仍是 12.9B。计算不变，显存在涨。DeepSeek-V3 把它推到了 671B、每个 token 37B。" },
      check: () => now.E === 32 && now.k === 2,
    },
  ]);

  Coach.attach($("#balance").closest(".control"), {
    en: "The red lines are tokens an expert turned away. Turn this on and watch them go.",
    th: "เส้นสีแดงคือ token ที่ expert ไม่รับ ลองเปิดปุ่มนี้แล้วดูมันหายไป",
    zh: "红线是被专家拒收的 token。打开这个开关，看它们消失。",
  }, $("#moeBench"));

  Predict.create($("#guess"), "moe", {
    q: { en: "Mixtral 8x7B has 46.7B parameters. How many of them does each token actually run through?", th: "Mixtral 8x7B มีพารามิเตอร์ 46.7B แต่ละ token ใช้จริงกี่ตัว", zh: "Mixtral 8x7B 有 46.7B 参数。每个 token 实际经过其中多少？" },
    options: [{ en: "about 7B", th: "ประมาณ 7B", zh: "约 7B" }, { en: "about 13B", th: "ประมาณ 13B", zh: "约 13B" }, { en: "all 46.7B", th: "ทั้งหมด 46.7B", zh: "全部 46.7B" }],
    answer: 1,
    why: { en: "12.9B: the shared parts (attention, embeddings) plus 2 of the 8 experts. All 46.7B still have to sit in memory, which the bench below shows.", th: "12.9B คือส่วนที่ใช้ร่วมกัน (attention, embedding) บวก expert 2 จาก 8 ตัว แต่ทั้ง 46.7B ยังต้องอยู่ใน memory ลองดูในเครื่องทดลองด้านล่าง", zh: "12.9B：共享部分（attention、embedding）加上 8 个专家中的 2 个。但全部 46.7B 仍要放在显存里，下面的实验台会展示。" },
  });

  document.addEventListener("langchange", draw);
  window.addEventListener("resize", draw);
  draw();
})();
