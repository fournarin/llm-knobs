// Lesson 06: rotary position embedding as 64 clock hands.
(function () {
  "use strict";

  const D = 128, PAIRS = D / 2;
  const SHOW = [0, 16, 32, 46, 50, 54, 58, 63];    // more slow pairs, since those are the ones that go wrong       // the 8 pairs drawn as dials
  const TRAINED = { 10000: 4096, 500000: 8192 };
  const MAX_DIST = 32768;
  const DEF = { v: 60, shift: 0, base: 10000, stretch: 1 };
  const st = Object.assign({}, DEF);
  const TAU = Math.PI * 2;
  let now = null, missions = null, firstShiftDist = null;
  const r3d = window.Rope3D && $("#rope3d") ? Rope3D.create($("#rope3d")) : null;

  // the distance slider is logarithmic: small distances need fine control
  const distOf = (v) => (v <= 0 ? 0 : Math.round(Math.pow(MAX_DIST, v / 150)));
  const fmt = (n) => LK.fmtInt(n);
  const fmtTok = (n) => {
    if (document.documentElement.getAttribute("data-lang") === "zh" && n >= 1e4) return n >= 1e8 ? (n / 1e8).toFixed(1) + " 亿" : (n / 1e4).toFixed(n >= 1e5 ? 0 : 1) + " 万";
    return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1000) + "k" : fmt(n);
  };

  function compute() {
    const dist = distOf(st.v), trained = TRAINED[st.base], s = 1 / st.stretch;
    const score = LK.ropeScore(dist, st.base, D, s);
    const unseen = LK.ropeUnseen(dist, st.base, trained, D, s);
    return { dist, trained, s, score, unseen, key: st.shift, query: st.shift + dist };
  }

  function draw() {
    const c = compute();
    if (firstShiftDist === null) firstShiftDist = { dist: c.dist, score: c.score };
    now = { dist: c.dist, shift: st.shift, base: st.base, stretch: st.stretch, unseen: c.unseen.length, score: c.score };
    $("#distOut").textContent = fmt(c.dist);
    $("#shiftOut").textContent = fmt(st.shift);
    $("#rScore").textContent = c.score.toFixed(3);
    $("#scoreChart").setAttribute("aria-label", t({
      en: "Attention score " + c.score.toFixed(2) + " at a distance of " + fmt(c.dist) + " tokens. It starts at 1 and falls as the distance grows.",
      th: "คะแนน attention " + c.score.toFixed(2) + " ที่ระยะห่าง " + fmt(c.dist) + " token เริ่มจาก 1 แล้วลดลงเมื่อห่างขึ้น",
      zh: "相隔 " + fmt(c.dist) + " 个 token 时注意力分数为 " + c.score.toFixed(2) + "。分数从 1 开始，随距离增大而下降。",
    }));
    $("#rUnseen").textContent = c.unseen.length + " / " + PAIRS;
    $("#rUnseen").style.color = c.unseen.length ? "var(--bad)" : "";
    $("#dials").setAttribute("aria-label", t({
      en: "At a distance of " + fmt(c.dist) + " tokens, " + c.unseen.length + " of 64 pairs point to an angle never seen in training.",
      th: "ที่ระยะห่าง " + fmt(c.dist) + " token มี " + c.unseen.length + " จาก 64 คู่ที่ชี้ไปในมุมที่ไม่เคยเห็นตอนเทรน",
      zh: "相隔 " + fmt(c.dist) + " 个 token 时，64 对中有 " + c.unseen.length + " 对指向训练中没见过的角度。",
    }));
    $("#rWave").textContent = fmtTok(LK.ropeWavelength(PAIRS - 1, st.base, D) * st.stretch) + t({ en: " tokens", th: " token", zh: " 个 token" });
    const i = 63, th = Math.pow(st.base, (-2 * i) / D);
    $("#ropeFormula").innerHTML = t({ en: "pair 64: ", th: "คู่ 64: ", zh: "第 64 对：" }) + "θ = <span class=hl>" + fmt(st.base) + "</span><sup>−126/128</sup> = " + th.toPrecision(3) +
      " &nbsp;·&nbsp; " + t({ en: "angle", th: "มุม", zh: "角度" }) + " = " + fmt(c.dist) + (st.stretch > 1 ? " ÷ <span class=hl>" + st.stretch + "</span>" : "") +
      " × θ = <span class=hl>" + ((c.dist * c.s * th * 180) / Math.PI).toFixed(1) + "°</span>";
    $("#ropeNote").innerHTML = note(c);
    drawDials(c);
    drawChart(c);
    if (r3d) r3d.update({ dist: c.dist, base: st.base, trained: c.trained, scale: c.s, show: SHOW, D });
    if (missions) missions.check();
  }

  function note(c) {
    if (c.unseen.length && st.base === 500000) return t({
      en: "Llama 3 itself trained on 8,192 tokens, so past that its slow pairs go off the map too (" + c.unseen.length + " of 64 here). Llama 3.1 fixes it by stretching just the slow pairs 8×; try ÷4 for a rough version.",
      th: "Llama 3 เองเทรนมาแค่ 8,192 token เมื่อเกินนั้นคู่ที่หมุนช้าก็หลุดช่วงเหมือนกัน (ตอนนี้ " + c.unseen.length + " จาก 64 คู่) Llama 3.1 แก้ด้วยการยืดเฉพาะคู่ที่ช้า 8 เท่า ลองกด ÷4 เพื่อดูแบบคร่าว ๆ",
      zh: "Llama 3 本身只在 8,192 个 token 上训练，超过之后慢的对一样会越界（这里 64 对中有 " + c.unseen.length + " 对）。Llama 3.1 的办法是只把慢的对拉伸 8 倍；按 ÷4 可以看个大概。",
    });
    if (c.unseen.length) return t({
      en: "The key is " + fmt(c.dist) + " tokens back but this model only trained on " + fmt(c.trained) + ". " + c.unseen.length + " of the 64 pairs point to angles it never saw.",
      th: "key อยู่ห่างไป " + fmt(c.dist) + " token แต่โมเดลนี้เทรนมาแค่ " + fmt(c.trained) + " token มี " + c.unseen.length + " จาก 64 คู่ที่ชี้ไปในมุมที่ไม่เคยเห็น",
      zh: "key 在 " + fmt(c.dist) + " 个 token 之前，但这个模型只在 " + fmt(c.trained) + " 个 token 上训练过。64 对里有 " + c.unseen.length + " 对指向从没见过的角度。",
    });
    if (st.stretch > 1 && c.dist > c.trained) return t({
      en: "Divided by " + st.stretch + ", a distance of " + fmt(c.dist) + " lands at " + fmt(Math.round(c.dist * c.s)) + ", inside what the model trained on.",
      th: "พอหารด้วย " + st.stretch + " ระยะ " + fmt(c.dist) + " จะกลายเป็น " + fmt(Math.round(c.dist * c.s)) + " ซึ่งอยู่ในช่วงที่โมเดลเคยเทรน",
      zh: "除以 " + st.stretch + " 之后，" + fmt(c.dist) + " 的距离落在 " + fmt(Math.round(c.dist * c.s)) + "，在模型训练过的范围内。",
    });
    return t({
      en: "Fast dials on the left spin many times over this distance; slow ones on the right have barely moved.",
      th: "หน้าปัดทางซ้ายหมุนเร็ว วนไปหลายรอบในระยะนี้ ส่วนทางขวาหมุนช้าจนแทบไม่ขยับ",
      zh: "左边的快表盘在这段距离里转了很多圈，右边的慢表盘几乎没动。",
    });
  }

  // eight clock dials: key hand, query hand, and the arc of angles seen in training
  function drawDials(c) {
    const el = $("#dials");
    const W = el.clientWidth || 700, small = W < 520;
    const cols = small ? 4 : 8, rows = Math.ceil(SHOW.length / cols);
    const cell = W / cols, R = Math.min(cell * 0.36, 40), H = rows * (R * 2 + 44) + 4;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();
    SHOW.forEach((pi, n) => {
      const th = Math.pow(st.base, (-2 * pi) / D);
      const cx = (n % cols + 0.5) * cell, cy = Math.floor(n / cols) * (R * 2 + 44) + R + 8;
      const g = svg("g", {});
      g.appendChild(svg("circle", { cx, cy, r: R, fill: "var(--panel)", stroke: "var(--line)" }));
      const kA = c.key * c.s * th, qA = c.query * c.s * th;
      const seen = c.trained * th;
      const hand = (a) => [cx + Math.sin(a) * R * 0.86, cy - Math.cos(a) * R * 0.86];
      // seen arc, starting at the key hand
      if (seen >= TAU) {
        g.appendChild(svg("circle", { cx, cy, r: R * 0.93, fill: "none", stroke: "color-mix(in srgb, var(--blue) 25%, transparent)", "stroke-width": R * 0.12 }));
      } else {
        const a0 = kA, a1 = kA + seen, large = seen > Math.PI ? 1 : 0, rr = R * 0.93;
        const p0 = [cx + Math.sin(a0) * rr, cy - Math.cos(a0) * rr], p1 = [cx + Math.sin(a1) * rr, cy - Math.cos(a1) * rr];
        g.appendChild(svg("path", { d: "M" + p0[0] + "," + p0[1] + " A" + rr + "," + rr + " 0 " + large + " 1 " + p1[0] + "," + p1[1], fill: "none", stroke: "color-mix(in srgb, var(--blue) 35%, transparent)", "stroke-width": R * 0.12, "stroke-linecap": "round" }));
      }
      const bad = c.unseen.includes(pi);
      const [kx, ky] = hand(kA), [qx, qy] = hand(qA);
      g.appendChild(svg("line", { x1: cx, y1: cy, x2: kx, y2: ky, stroke: "var(--blue)", "stroke-width": 2.2, "stroke-linecap": "round" }));
      g.appendChild(svg("line", { x1: cx, y1: cy, x2: qx, y2: qy, stroke: bad ? "var(--bad)" : "var(--accent)", "stroke-width": 2.6, "stroke-linecap": "round" }));
      g.appendChild(svg("circle", { cx, cy, r: 2.6, fill: "var(--ink)" }));
      const wl = LK.ropeWavelength(pi, st.base, D) * st.stretch;
      g.appendChild(svg("text", { x: cx, y: cy + R + 16, "text-anchor": "middle", "font-size": small ? 11 : 12, class: "muted" }, t({ en: "pair ", th: "คู่ ", zh: "第 " }) + (pi + 1) + t({ en: "", th: "", zh: " 对" })));
      g.appendChild(svg("text", { x: cx, y: cy + R + 30, "text-anchor": "middle", "font-size": small ? 11 : 11.5, fill: bad ? "var(--bad)" : "var(--ink-2)" }, "↻ " + fmtTok(wl)));
      el.appendChild(g);
    });
  }

  // score vs distance on a log axis, with the trained length marked
  function drawChart(c) {
    const el = $("#scoreChart");
    const W = el.clientWidth || 700, H = W < 520 ? 150 : 170, padL = 34, padR = 10, padT = 14, padB = 26;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();
    const lx = (d) => padL + (Math.log10(d + 1) / Math.log10(MAX_DIST + 1)) * (W - padL - padR);
    const y = (v) => padT + ((1 - v) / 1.3) * (H - padT - padB);       // 1 at top, -0.3 at bottom
    [1, 0.5, 0].forEach((v) => {
      el.appendChild(svg("line", { x1: padL, x2: W - padR, y1: y(v), y2: y(v), stroke: "var(--line)", "stroke-dasharray": v === 0 ? null : "2 4" }));
      el.appendChild(svg("text", { x: padL - 6, y: y(v) + 4, "text-anchor": "end", "font-size": 11, class: "muted" }, String(v)));
    });
    [1, 10, 100, 1000, 10000].forEach((d) => el.appendChild(svg("text", { x: lx(d), y: H - 8, "text-anchor": "middle", "font-size": 11, class: "muted" }, fmtTok(d))));
    // trained length
    const tx = lx(c.trained / c.s);
    el.appendChild(svg("rect", { x: tx, y: padT, width: W - padR - tx, height: H - padT - padB, fill: "color-mix(in srgb, var(--bad) 8%, transparent)" }));
    el.appendChild(svg("line", { x1: tx, x2: tx, y1: padT, y2: H - padB, stroke: "var(--bad)", "stroke-dasharray": "3 3" }));
    el.appendChild(svg("text", { x: tx - 4, y: padT + 10, "text-anchor": "end", "font-size": 11, fill: "var(--bad)" }, t({ en: "trained on ", th: "เทรนมา ", zh: "训练长度 " }) + fmtTok(c.trained / c.s)));
    let d = "";
    for (let k = 0; k <= 240; k++) {
      const dist = Math.round(Math.pow(MAX_DIST + 1, k / 240)) - 1;
      d += (k ? "L" : "M") + lx(dist).toFixed(1) + "," + y(LK.ropeScore(dist, st.base, D, c.s)).toFixed(1);
    }
    el.appendChild(svg("path", { d, fill: "none", stroke: "var(--accent)", "stroke-width": 2 }));
    el.appendChild(svg("circle", { cx: lx(c.dist), cy: y(c.score), r: 5, fill: "var(--accent)", stroke: "var(--bg)", "stroke-width": 1.5 }));
    el.appendChild(svg("text", { x: padL + 2, y: padT - 2, "font-size": 11, class: "muted" }, t({ en: "score vs distance", th: "คะแนนเทียบกับระยะห่าง", zh: "分数随距离变化" })));
  }

  // ------------------------------------------------------------ wiring
  function press(sel, v) { $(sel).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v)))); }
  $("#dist").addEventListener("input", (e) => { st.v = +e.target.value; firstShiftDist = null; draw(); });
  $("#shift").addEventListener("input", (e) => { st.shift = +e.target.value; draw(); });
  seg($("#base"), (v) => { st.base = +v; draw(); });
  seg($("#stretch"), (v) => { st.stretch = +v; draw(); });
  $("#ropeReset").addEventListener("click", () => {
    Object.assign(st, DEF);
    $("#dist").value = DEF.v; $("#shift").value = DEF.shift; press("#base", DEF.base); press("#stretch", DEF.stretch);
    syncSliders(); firstShiftDist = null; draw();
  });

  missions = Missions.create($("#missions"), "rope", [
    {
      text: { en: "Move both tokens at least 5,000 positions later and check that the score doesn't change.", th: "เลื่อนทั้งสอง token ไปข้างหลังอย่างน้อย 5,000 ตำแหน่ง แล้วดูว่าคะแนนไม่เปลี่ยน", zh: "把两个 token 一起往后移至少 5,000 个位置，看看分数没变。" },
      hint: { en: "Drag \"move both later\" and keep an eye on the attention score.", th: "ลาก \"เลื่อนทั้งคู่ไปข้างหลัง\" แล้วดูคะแนน attention", zh: "拖动“两个一起往后移”，同时留意注意力分数。" },
      after: { en: "Every hand moved, the score didn't. Only the angle between query and key counts, so only the distance does.", th: "เข็มทุกอันขยับ แต่คะแนนไม่เปลี่ยน มีแค่มุมระหว่าง query กับ key ที่มีผล ระยะห่างจึงเป็นสิ่งเดียวที่สำคัญ", zh: "每根指针都动了，分数却没变。起作用的只有 query 和 key 之间的夹角，也就是只有距离。" },
      check: () => now.shift >= 5000 && firstShiftDist && now.dist === firstShiftDist.dist && Math.abs(now.score - firstShiftDist.score) < 1e-9,
    },
    {
      text: { en: "Put the key further back than Llama 2 was trained on, and find dials that turn red.", th: "วาง key ให้ห่างกว่าที่ Llama 2 เคยเทรน แล้วหาหน้าปัดที่กลายเป็นสีแดง", zh: "把 key 放得比 Llama 2 训练过的更远，找出变红的表盘。" },
      hint: { en: "Llama 2 trained on 4,096 tokens. Drag the distance past that.", th: "Llama 2 เทรนมา 4,096 token ลากระยะห่างให้เกินนั้น", zh: "Llama 2 在 4,096 个 token 上训练，把距离拖过这个数。" },
      after: { en: "The red ones are slow pairs that never finished a turn in training. The model has no idea what those angles mean.", th: "หน้าปัดสีแดงคือคู่ที่หมุนช้าและไม่เคยหมุนครบรอบตอนเทรน โมเดลไม่รู้เลยว่ามุมพวกนั้นหมายถึงอะไร", zh: "红色的是慢的对，它们在训练中从没转满一圈。模型完全不知道那些角度是什么意思。" },
      check: () => now.base === 10000 && now.stretch === 1 && now.unseen > 0,
    },
    {
      text: { en: "Keep the key more than 8,000 tokens back and get every dial back into what it saw in training.", th: "ให้ key ห่างเกิน 8,000 token แล้วทำให้หน้าปัดทุกอันกลับมาอยู่ในมุมที่เคยเห็นตอนเทรน", zh: "让 key 保持在 8,000 个 token 之外，再让所有表盘回到训练中见过的角度。" },
      hint: { en: "Try position interpolation.", th: "ลอง position interpolation", zh: "试试位置插值。" },
      after: { en: "Dividing by 4 maps 16,384 tokens onto 4,096. A short fine-tune teaches the model the squeezed spacing.", th: "การหารด้วย 4 ทำให้ 16,384 token ไปอยู่ในช่วง 4,096 แล้ว fine-tune สั้น ๆ ให้โมเดลชินกับระยะที่ถูกบีบ", zh: "除以 4 把 16,384 个 token 映射到 4,096 内，再用一次短的微调让模型适应被压缩的间距。" },
      check: () => now.base === 10000 && now.stretch > 1 && now.dist > 8000 && now.unseen === 0,
    },
    {
      text: { en: "Switch to Llama 3 and compare how fast the score falls off.", th: "เปลี่ยนเป็น Llama 3 แล้วเทียบว่าคะแนนลดลงเร็วแค่ไหน", zh: "切换到 Llama 3，比较分数下降得有多快。" },
      hint: { en: "The model buttons are in the bench (on phones, under More).", th: "ปุ่มโมเดลอยู่ในเครื่องทดลอง (บนมือถือ กดปุ่ม \"ปุ่มอื่น\")", zh: "模型按钮在实验台里（手机上在“更多”里）。" },
      after: { en: "A bigger base makes every pair slower, so far tokens stay distinguishable much longer. Llama 3 moved from 10,000 to 500,000.", th: "base ที่ใหญ่ขึ้นทำให้ทุกคู่หมุนช้าลง token ที่อยู่ไกลจึงยังแยกออกได้ไกลกว่าเดิมมาก Llama 3 เปลี่ยนจาก 10,000 เป็น 500,000", zh: "base 变大让每一对都转得更慢，远处的 token 在更长的范围内都能分清。Llama 3 从 10,000 改成了 500,000。" },
      check: () => now.base === 500000,
    },
  ]);

  Coach.attach($("#shift").closest(".control"), {
    en: "Drag this: every hand turns, but watch the score.",
    th: "ลองลากอันนี้ เข็มทุกอันจะหมุน แต่ให้ดูที่คะแนน",
    zh: "拖动这个：每根指针都在转，但请看分数。",
  }, $("#ropeBench"));

  Predict.create($("#guess"), "rope", {
    q: { en: "Llama 2 was trained on 4,096 tokens. Put the key 16,384 tokens before the query, four times that. How many of its 64 rotation pairs show an angle it never saw in training?", th: "Llama 2 เทรนมาด้วย 4,096 token ถ้าวาง key ไว้ก่อน query 16,384 token หรือสี่เท่าของนั้น จะมีกี่คู่จาก 64 คู่ที่อยู่ในมุมที่ไม่เคยเห็นตอนเทรน", zh: "Llama 2 在 4,096 个 token 上训练。把 key 放在 query 之前 16,384 个 token 处（四倍长度），64 个旋转对里有多少对处在训练中没见过的角度？" },
    options: [{ en: "none", th: "ไม่มีเลย", zh: "一对都没有" }, { en: "12", th: "12 คู่", zh: "12 对" }, { en: "all 64", th: "ทั้ง 64 คู่", zh: "全部 64 对" }],
    answer: 1,
    why: { en: "12. The fast pairs went round many times in 4,096 tokens, so they've seen every angle. Only the slow pairs can land somewhere new. Drag the distance below to 16,384 and watch the slow dials turn red.", th: "12 คู่ คู่ที่หมุนเร็ววนไปหลายรอบใน 4,096 token จึงเคยเห็นทุกมุมแล้ว มีแค่คู่ที่หมุนช้าเท่านั้นที่ไปอยู่ในมุมใหม่ได้ ลองลากระยะห่างด้านล่างไปที่ 16,384 แล้วดูหน้าปัดที่หมุนช้ากลายเป็นสีแดง", zh: "12 对。快的对在 4,096 个 token 里转了很多圈，所有角度都见过。只有慢的对会落到新的角度上。把下面的距离拖到 16,384，看慢的表盘变红。" },
  });

  document.addEventListener("langchange", draw);
  window.addEventListener("resize", draw);
  draw();
})();
