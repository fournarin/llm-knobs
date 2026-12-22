// Lesson 02: the step-through animation and the memory calculator.
(function () {
  "use strict";

  // ------------------------------------------------ step-through animation
  const WORDS = ["The", "cat", "sat", "on", "the", "warm", "mat", "and", "slowly", "fell", "asleep", "in", "the", "sun"];
  const N = WORDS.length;
  let step = 0, timer = null;
  const stepsSvg = $("#steps");

  function drawSteps() {
    const W = stepsSvg.clientWidth || 700;
    const narrow = W < 520;                 // on phones the row title goes above the cells
    const labelW = narrow ? 0 : 96, titleH = narrow ? 18 : 0;
    const cell = Math.min(40, (W - labelW - 8) / N);
    const showWords = cell >= 26;
    const panelH = titleH + cell + (showWords ? 26 : 8);
    const H = panelH * 2 + 10;
    stepsSvg.setAttribute("viewBox", "0 0 " + W + " " + H);
    stepsSvg.setAttribute("height", H);
    stepsSvg.replaceChildren();

    [
      { y: 0, cached: false, title: t({ en: "no cache", th: "ไม่มี cache", zh: "无缓存" }) },
      { y: panelH + 10, cached: true, title: t({ en: "KV cache", th: "มี KV cache", zh: "有 KV cache" }) },
    ].forEach((panel) => {
      const top = panel.y + titleH;
      stepsSvg.appendChild(svg("text", { x: 0, y: narrow ? panel.y + 12 : top + cell / 2 + 4, "font-size": 13, class: "muted" }, panel.title));
      for (let i = 0; i < N; i++) {
        const x = labelW + i * cell;
        let fill = "var(--ghost)";
        if (i < step) {
          const isNew = i === step - 1;
          fill = panel.cached ? (isNew ? "var(--accent)" : "var(--blue)") : "var(--accent)";
        }
        stepsSvg.appendChild(svg("rect", { x: x + 2, y: top + 2, width: cell - 4, height: cell - 4, rx: 4, fill }));
        if (i < step && showWords) {
          stepsSvg.appendChild(svg("text", {
            x: x + cell / 2, y: top + cell + 14, "font-size": Math.min(11, cell / 3.6), "text-anchor": "middle", class: "muted",
          }, WORDS[i]));
        }
      }
    });

    const no = LK.kvWorkWithoutCache(step), yes = LK.kvWorkWithCache(step);
    $("#wNo").textContent = LK.fmtInt(no);
    $("#wYes").textContent = LK.fmtInt(yes);
    $("#wSaved").textContent = no ? Math.round((1 - yes / no) * 100) + "%" : "0%";
    $("#stepBtn").disabled = step >= N;
  }

  function next() {
    if (step < N) step++;
    else stop();
    drawSteps();
  }
  function stop() { clearInterval(timer); timer = null; $("#playBtn").setAttribute("aria-pressed", "false"); }
  $("#stepBtn").addEventListener("click", () => { stop(); next(); });
  $("#playBtn").addEventListener("click", () => {
    if (timer) return stop();
    if (step >= N) step = 0;
    timer = setInterval(next, 450);
  });
  $("#stepReset").addEventListener("click", () => { stop(); step = 0; drawSteps(); });

  // ------------------------------------------------------- calculator
  const CTX = [256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
  const BATCH = [1, 2, 4, 8, 16, 32, 64];
  const st = { model: 2, gpu: 1, wDtype: "bf16", kvDtype: "fp16", mha: false };

  MODELS.forEach((m, i) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = m.name + "  (" + m.attn + ")";
    $("#model").appendChild(o);
  });
  GPUS.forEach((g, i) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = g.name;
    $("#gpu").appendChild(o);
  });
  const kv3d = KVCache3D.create($("#kv3d"));
  $("#model").value = st.model;
  $("#gpu").value = st.gpu;

  function shortTokens(n) { return n >= 1024 ? n / 1024 + "k" : String(n); }

  function drawCalc() {
    const m0 = MODELS[st.model];
    const m = st.mha ? Object.assign({}, m0, { kvHeads: m0.heads }) : m0;
    const gpu = GPUS[st.gpu];
    const ctx = CTX[+$("#ctx").value], batch = BATCH[+$("#batch").value];
    $("#ctxOut").textContent = shortTokens(ctx);
    $("#batchOut").textContent = batch;

    const per = LK.kvBytesPerToken(m, st.kvDtype);
    const kv = LK.kvBytes(m, st.kvDtype, ctx, batch);
    const w = LK.weightBytes(m, st.wDtype);
    const fit = LK.maxCachedTokens(m, st.kvDtype, st.wDtype, gpu.bytes);

    $("#rPer").textContent = LK.fmtBytes(per);
    $("#rKv").textContent = LK.fmtBytes(kv);
    $("#rW").textContent = LK.fmtBytes(w);
    $("#rFit").textContent = fit > 0 ? LK.fmtInt(fit) : t({ en: "weights don't fit", th: "weight ใส่ไม่ลง", zh: "权重放不下" });

    $("#kvFormula").innerHTML =
      "2 × " + m.layers + " layers × <span class=hl>" + m.kvHeads + "</span> kv_heads × " + m.headDim +
      " dims × " + LK.BYTES[st.kvDtype] + " B = " + LK.fmtInt(per) + " B/token<br>" +
      LK.fmtInt(per) + " B × " + LK.fmtInt(ctx) + " tokens × " + batch + " requests = <span class=hl>" + LK.fmtBytes(kv) + "</span>";

    const warns = [];
    if (ctx > m.maxCtx) warns.push(t({
      en: m.name + " was trained for " + shortTokens(m.maxCtx) + " tokens. The memory maths still holds, the model just won't work well past that.",
      th: m.name + " ถูกเทรนมาที่ " + shortTokens(m.maxCtx) + " token ตัวเลข memory ยังถูก แต่โมเดลจะทำงานได้ไม่ดีถ้ายาวเกินนั้น",
      zh: m.name + " 训练时的上下文是 " + shortTokens(m.maxCtx) + " token。显存计算依然成立，只是超过这个长度模型效果会变差。",
    }));
    if (st.mha && m0.attn === "GQA") warns.push(t({
      en: "Pretending: real " + m0.name + " has " + m0.kvHeads + " KV heads, so the real cache is " + (m0.heads / m0.kvHeads) + "× smaller.",
      th: "กำลังสมมติ: " + m0.name + " ตัวจริงมี KV " + m0.kvHeads + " head cache จริงจึงเล็กกว่านี้ " + (m0.heads / m0.kvHeads) + " เท่า",
      zh: "假设模式：真实的 " + m0.name + " 只有 " + m0.kvHeads + " 个 KV head，真实缓存要小 " + (m0.heads / m0.kvHeads) + " 倍。",
    }));
    if (w + kv > gpu.bytes) warns.push("<span class=warn>" + t({
      en: "Does not fit: you need " + LK.fmtBytes(w + kv) + " and the GPU has " + LK.fmtBytes(gpu.bytes) + ".",
      th: "ใส่ไม่ลง: ต้องใช้ " + LK.fmtBytes(w + kv) + " แต่ GPU มี " + LK.fmtBytes(gpu.bytes),
      zh: "放不下：需要 " + LK.fmtBytes(w + kv) + "，而 GPU 只有 " + LK.fmtBytes(gpu.bytes) + "。",
    }) + "</span>");
    $("#kvWarn").innerHTML = warns.join("<br>");

    drawBar(w, kv, gpu.bytes);
    kv3d.update({
      layers: m.layers, kvHeads: m.kvHeads, headDim: m.headDim, bytes: LK.BYTES[st.kvDtype],
      tokens: ctx * batch, fitTokens: Math.max(0, fit),
      labels: {
        tokens: LK.fmtInt(ctx * batch) + t({ en: " tokens", th: " token", zh: " 个 token" }),
        layers: m.layers + t({ en: " layers", th: " layer", zh: " 层" }),
        free: fit > 0
          ? t({ en: "room for " + LK.fmtInt(fit), th: "ใส่ได้ " + LK.fmtInt(fit), zh: "可放 " + LK.fmtInt(fit) })
          : t({ en: "no room left", th: "ไม่เหลือที่", zh: "没有剩余空间" }),
      },
    });
  }

  function drawBar(w, kv, cap) {
    const bar = $("#membar");
    const W = bar.clientWidth || 700, H = 62;
    bar.setAttribute("viewBox", "0 0 " + W + " " + H);
    bar.setAttribute("height", H);
    bar.replaceChildren();
    const total = Math.max(cap, w + kv);
    const sx = (b) => (b / total) * W;
    bar.appendChild(svg("rect", { x: 0, y: 14, width: sx(cap), height: 26, rx: 4, fill: "var(--ghost)" }));
    bar.appendChild(svg("rect", { x: 0, y: 14, width: sx(Math.min(w, total)), height: 26, rx: 4, fill: "var(--muted)" }));
    bar.appendChild(svg("rect", { x: sx(w), y: 14, width: Math.max(0, sx(kv)), height: 26, fill: w + kv > cap ? "var(--bad)" : "var(--accent)" }));
    // GPU capacity line
    bar.appendChild(svg("line", { x1: sx(cap), x2: sx(cap), y1: 6, y2: 48, stroke: "var(--ink)", "stroke-width": 2 }));
    bar.appendChild(svg("text", { x: Math.min(sx(cap), W) - 4, y: 59, "font-size": 11, "text-anchor": "end" }, "GPU " + LK.fmtBytes(cap)));
    bar.appendChild(svg("text", { x: 2, y: 10, "font-size": 11, class: "muted" }, t({ en: "weights", th: "weight", zh: "权重" })));
    if (sx(kv) > 40) bar.appendChild(svg("text", { x: sx(w) + 4, y: 10, "font-size": 11, fill: "var(--accent)" }, "KV cache"));
  }

  $("#model").addEventListener("change", (e) => { st.model = +e.target.value; drawCalc(); });
  $("#gpu").addEventListener("change", (e) => { st.gpu = +e.target.value; drawCalc(); });
  $("#ctx").addEventListener("input", drawCalc);
  $("#batch").addEventListener("input", drawCalc);
  seg($("#wDtype"), (v) => { st.wDtype = v; drawCalc(); });
  seg($("#kvDtype"), (v) => { st.kvDtype = v; drawCalc(); });
  seg($("#mha"), (v) => { st.mha = v === "mha"; drawCalc(); });

  function all() { drawSteps(); drawCalc(); }
  document.addEventListener("langchange", all);
  window.addEventListener("resize", all);
  all();
})();
