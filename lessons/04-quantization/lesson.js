// Lesson 04: round 128 weights to fewer bits and watch the error.
(function () {
  "use strict";

  const BITS = [8, 6, 4, 3, 2];
  const N = 128, OUT_I = 37, OUT_V = 0.32;           // 16x the spread of the rest
  const base = LK.normals(N, 0.02, 2024);              // same seed as the tests
  const st = { bitsI: 0, group: 0, outlier: false };
  const PARAMS_8B = 8.03e9;
  const GPU_MARKS = [{ name: "8 GiB", gib: 8 }, { name: "12 GiB", gib: 12 }, { name: "24 GiB", gib: 24 }];
  let now = null, missions = null;
  const q3d = window.Quant3D && $("#quant3d") ? Quant3D.create($("#quant3d")) : null;

  function weights() {
    const w = base.slice();
    if (st.outlier) w[OUT_I] = OUT_V;
    return w;
  }

  function pct(x) { return (x * 100).toFixed(x < 0.1 ? 1 : 0) + "%"; }

  function draw() {
    const bits = BITS[st.bitsI];
    $("#bitsOut").textContent = bits + " bit";
    const w = weights();
    const q = LK.quantize(w, bits, st.group);
    const err = LK.meanAbsRelError(w, q.deq);
    const zeros = q.codes.filter((c, i) => c === 0 && w[i] !== 0).length;
    const bpw = LK.bitsPerWeight(bits, st.group || N);   // "all 128" still stores one scale
    const gib = (PARAMS_8B * bpw) / 8 / 2 ** 30;
    now = { bits, group: st.group, outlier: st.outlier, err, zeros, gib };

    $("#qErr").textContent = pct(err);
    $("#qErr").style.color = err > 0.3 ? "var(--bad)" : "";
    $("#qZero").textContent = zeros + " / " + N;
    $("#qChart").setAttribute("aria-label", t({
      en: N + " weights at " + bits + " bits: average error " + pct(err) + ", and " + zeros + " of them became 0.",
      th: "weight " + N + " ตัวที่ " + bits + " bit คลาดเคลื่อนเฉลี่ย " + pct(err) + " และกลายเป็น 0 ไป " + zeros + " ตัว",
      zh: N + " 个权重用 " + bits + " 位存储：平均误差 " + pct(err) + "，其中 " + zeros + " 个变成了 0。",
    }));
    $("#qSize").textContent = gib.toFixed(2) + " GiB";
    $("#qNote").textContent = t({
      en: (2 * q.qmax + 1) + " values per group" + (st.group ? ", " + (N / st.group) + " groups of " + st.group : ", one group of 128") + ".",
      th: "แต่ละกลุ่มมีค่าให้เลือก " + (2 * q.qmax + 1) + " ค่า" + (st.group ? " มี " + (N / st.group) + " กลุ่ม กลุ่มละ " + st.group + " ตัว" : " ใช้กลุ่มเดียวทั้ง 128 ตัว"),
      zh: "每组 " + (2 * q.qmax + 1) + " 个可选值" + (st.group ? "，共 " + (N / st.group) + " 组，每组 " + st.group + " 个" : "，全部 128 个一组") + "。",
    });
    $("#qFormula").innerHTML =
      "scale = max|w| / (2^(<span class=hl>" + bits + "</span>−1) − 1) = max|w| / " + q.qmax +
      " &nbsp;·&nbsp; " + bits + " + 16/" + (st.group || N) + " = <span class=hl>" + (+bpw.toFixed(3)) + "</span> bits/weight";

    drawChart(w, q);
    if (q3d) q3d.update(w, q, st.outlier ? OUT_I : -1, t({ en: "the big weight", th: "weight ตัวใหญ่", zh: "那个大权重" }));
    drawMem(gib);
    if (missions) missions.check();
  }

  // one band per group: the values the group can store as faint ticks,
  // the original weights on top, where they landed below, linked by a line
  function drawChart(w, q) {
    const el = $("#qChart");
    const W = el.clientWidth || 700;
    const bands = Math.ceil(N / q.groupSize);
    const bandH = bands > 4 ? 46 : bands > 1 ? 64 : 150, gap = 8, padL = 34, padR = 10, axisH = 22;
    const H = bands * (bandH + gap) + axisH;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();
    const A = Math.max(...w.map(Math.abs)) * 1.06;
    const x = (v) => padL + ((v + A) / (2 * A)) * (W - padL - padR);

    for (let b = 0; b < bands; b++) {
      const y0 = b * (bandH + gap), top = y0 + bandH * 0.22, bot = y0 + bandH * 0.8;
      el.appendChild(svg("rect", { x: padL, y: y0, width: W - padL - padR, height: bandH, rx: 6, fill: "rgba(255,255,255,0.025)", stroke: "var(--line)" }));
      if (bands > 1) el.appendChild(svg("text", { x: padL - 6, y: y0 + bandH / 2 + 4, "font-size": 10, "text-anchor": "end", class: "muted" }, "#" + (b + 1)));
      // the grid this group's scale allows
      const scale = q.scales[b], step = x(scale) - x(0);
      if (step >= 2.5) {
        for (let k = -q.qmax; k <= q.qmax; k++) {
          const xx = x(k * scale);
          if (xx < padL || xx > W - padR) continue;
          el.appendChild(svg("line", { x1: xx, x2: xx, y1: y0 + 3, y2: y0 + bandH - 3, stroke: k === 0 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.12)" }));
        }
      } else {
        // steps too fine to draw one by one: shade the range instead
        const xa = Math.max(padL, x(-q.qmax * scale)), xb = Math.min(W - padR, x(q.qmax * scale));
        el.appendChild(svg("rect", { x: xa, y: y0 + 3, width: xb - xa, height: bandH - 6, fill: "rgba(255,255,255,0.05)" }));
      }
      const start = b * q.groupSize, end = Math.min(N, start + q.groupSize);
      for (let i = start; i < end; i++) {
        const zeroed = q.codes[i] === 0 && w[i] !== 0;
        const col = zeroed ? "var(--bad)" : "var(--accent)";
        el.appendChild(svg("line", { x1: x(w[i]), y1: top, x2: x(q.deq[i]), y2: bot, stroke: col, "stroke-opacity": zeroed ? 0.55 : 0.35, "stroke-width": 1 }));
        el.appendChild(svg("circle", { cx: x(w[i]), cy: top, r: i === OUT_I && st.outlier ? 4 : 2.2, fill: "var(--ink)", "fill-opacity": 0.9 }));
        el.appendChild(svg("circle", { cx: x(q.deq[i]), cy: bot, r: 2.4, fill: col, class: zeroed ? null : "glow" }));
      }
    }
    // shared axis
    const ay = bands * (bandH + gap) + 12;
    [-A, 0, A].forEach((v, k) => {
      el.appendChild(svg("text", { x: x(v), y: ay, "font-size": 10, "text-anchor": ["start", "middle", "end"][k], class: "muted" }, (v / 1.06).toFixed(2)));
    });
  }

  // Llama 3.1 8B at this setting, next to common GPU sizes
  function drawMem(gib) {
    const box = $("#qMem");
    box.replaceChildren();
    const max = 28;
    const row = (label, val, cls) => {
      const r = document.createElement("div"); r.className = "qmem-row";
      const l = document.createElement("span"); l.className = "qmem-label"; l.textContent = label;
      const tr = document.createElement("div"); tr.className = "qmem-track";
      const f = document.createElement("i"); f.className = cls; f.style.width = Math.min(100, (val / max) * 100) + "%";
      tr.appendChild(f);
      GPU_MARKS.forEach((g) => {
        const m = document.createElement("b"); m.className = "qmem-mark"; m.style.left = (g.gib / max) * 100 + "%";
        if (!box.children.length) { const tg = document.createElement("span"); tg.textContent = g.name; m.appendChild(tg); }
        tr.appendChild(m);
      });
      const v = document.createElement("span"); v.className = "qmem-val"; v.textContent = val.toFixed(2) + " GiB";
      r.append(l, tr, v);
      box.appendChild(r);
    };
    row("bf16", (PARAMS_8B * 16) / 8 / 2 ** 30, "base");
    row(t({ en: "this setting", th: "ค่าที่ตั้งไว้", zh: "当前设置" }), gib, "now");
  }

  // ------------------------------------------------------------ wiring
  $("#bits").addEventListener("input", (e) => { st.bitsI = +e.target.value; draw(); });
  seg($("#group"), (v) => { st.group = +v; draw(); });
  seg($("#outlier"), (v) => { st.outlier = v === "on"; draw(); });
  $("#qReset").addEventListener("click", () => {
    st.bitsI = 0; st.group = 0; st.outlier = false;
    $("#bits").value = 0; syncSliders();
    [["#group", "0"], ["#outlier", "off"]].forEach(([g, v]) => $(g).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v))));
    draw();
  });

  missions = Missions.create($("#missions"), "quantization", [
    {
      text: { en: "Drop to 4 bits and read the error.", th: "ลดเหลือ 4 bit แล้วดูความคลาดเคลื่อน", zh: "降到 4 位，看看误差是多少。" },
      hint: { en: "Drag bits per weight to 4.", th: "ลากจำนวน bit ไปที่ 4", zh: "把位数拖到 4。" },
      after: { en: "About 12%: each weight now has only 15 values to land on. The model is a quarter of the size.", th: "ประมาณ 12% เพราะแต่ละ weight มีที่ให้ลงแค่ 15 ค่า แต่โมเดลเล็กลงเหลือหนึ่งในสี่", zh: "约 12%：每个权重只有 15 个值可选，但模型只有原来的四分之一大。" },
      check: () => now.bits === 4,
    },
    {
      text: { en: "Add the outlier at 4 bits, one scale for all 128.", th: "ใส่ตัวที่ใหญ่ผิดปกติ ที่ 4 bit ใช้ scale เดียวทั้ง 128 ตัว", zh: "在 4 位、128 个共用一个缩放系数时加入离群值。" },
      hint: { en: "Press \"yes, add it\" and watch the red dots.", th: "กด \"มี ใส่เข้าไป\" แล้วดูจุดสีแดง", zh: "点“有，加进去”，看红点。" },
      after: { en: "One big weight stretched the steps so far that most of the others became 0.", th: "weight ใหญ่ตัวเดียวทำให้ขั้นกว้างจนตัวอื่นส่วนใหญ่กลายเป็น 0", zh: "一个大权重把档距拉得太宽，其他大部分权重都变成了 0。" },
      check: () => now.outlier && now.bits === 4 && now.group === 0 && now.zeros >= 60,
    },
    {
      text: { en: "Rescue the small weights without adding bits.", th: "ช่วย weight ตัวเล็ก ๆ กลับมาโดยไม่เพิ่ม bit", zh: "不加位数，把小权重救回来。" },
      hint: { en: "Give each smaller group its own scale.", th: "ให้แต่ละกลุ่มที่เล็กลงมี scale ของตัวเอง", zh: "让每个更小的组用自己的缩放系数。" },
      after: { en: "Only the outlier's own group still suffers. This is why most 4-bit formats use small groups.", th: "เหลือแค่กลุ่มของตัวผิดปกติที่ยังเสียหาย นี่คือเหตุผลที่ฟอร์แมต 4 bit ส่วนใหญ่ใช้กลุ่มเล็ก", zh: "只剩离群值所在的那一组还受影响。这就是大多数 4 位格式都用小分组的原因。" },
      check: () => now.outlier && now.bits === 4 && now.group > 0 && now.err < 0.25,
    },
    {
      text: { en: "With the outlier on, get Llama 3.1 8B under 5 GiB with error under 20%.", th: "เปิดตัวผิดปกติไว้ แล้วทำให้ Llama 3.1 8B เล็กกว่า 5 GiB โดยคลาดเคลื่อนไม่เกิน 20%", zh: "开着离群值，让 Llama 3.1 8B 小于 5 GiB，同时误差低于 20%。" },
      hint: { en: "Bits and group size both change the size. Only one setting works.", th: "ทั้งจำนวน bit และขนาดกลุ่มมีผลกับขนาด มีแค่ค่าเดียวที่ผ่าน", zh: "位数和分组大小都会影响体积，只有一种设置能过。" },
      after: { en: "4 bits in groups of 16: 5 bits per weight once you count the scales. Small groups aren't free.", th: "4 bit กลุ่มละ 16 ตัว รวม scale แล้วเป็น 5 bit ต่อ weight กลุ่มเล็กไม่ได้ฟรี", zh: "4 位、每 16 个一组：算上缩放系数是每个权重 5 位。小分组不是免费的。" },
      check: () => now.outlier && now.gib < 5 && now.err < 0.2,
    },
  ]);

  Coach.attach($("#bits").closest(".control"), {
    en: "Drag right to 4 bits and watch the dots snap to a coarser grid.",
    th: "ลากไปทางขวาจนถึง 4 bit แล้วดูจุดกระโดดไปเกาะตารางที่หยาบขึ้น",
    zh: "往右拖到 4 位，看点被吸到更粗的网格上。",
  }, $("#quantBench"));

  Predict.create($("#guess"), "quantization", {
    q: { en: "128 weights share one scale at 4 bits. One of them is 16 times bigger than a typical weight. How many of the 128 get rounded to exactly 0?", th: "weight 128 ตัวใช้ scale เดียวกันที่ 4 bit มีตัวหนึ่งใหญ่กว่าปกติ 16 เท่า จะมีกี่ตัวจาก 128 ที่ถูกปัดเป็น 0", zh: "128 个权重在 4 位下共用一个缩放系数，其中一个是常见大小的 16 倍。128 个里有多少会被舍入成 0？" },
    options: [{ en: "about 5", th: "ประมาณ 5", zh: "约 5 个" }, { en: "about 30", th: "ประมาณ 30", zh: "约 30 个" }, { en: "more than 90", th: "มากกว่า 90", zh: "超过 90 个" }],
    answer: 2,
    why: { en: "93 of them. The big weight forces the steps to be so wide that almost everything lands on 0. Try it below, then fix it.", th: "93 ตัว weight ใหญ่ตัวเดียวบังคับให้ขั้นกว้างมากจนแทบทุกตัวตกลงที่ 0 ลองดูด้านล่าง แล้วลองแก้", zh: "93 个。那个大权重让档距宽到几乎所有值都落在 0 上。下面试试，再想办法修好。" },
  });
  document.addEventListener("langchange", draw);
  window.addEventListener("resize", draw);
  draw();
})();
