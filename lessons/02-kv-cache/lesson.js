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

    // the sentence written so far, newest word highlighted
    const sent = $("#stepSentence");
    sent.replaceChildren();
    if (step === 0) {
      sent.textContent = t({ en: "Nothing written yet. Press Next token.", th: "ยังไม่ได้เขียนอะไร กด token ถัดไป", zh: "还什么都没写。点“下一个 token”。" });
      sent.classList.add("empty");
    } else {
      sent.classList.remove("empty");
      WORDS.slice(0, step).forEach((w, i) => {
        const sp = document.createElement("span"); sp.textContent = w + " ";
        if (i === step - 1) sp.className = "new";
        sent.appendChild(sp);
      });
    }

    const no = LK.kvWorkWithoutCache(step), yes = LK.kvWorkWithCache(step);
    $("#wNo").textContent = LK.fmtInt(no);
    $("#wYes").textContent = LK.fmtInt(yes);
    $("#wSaved").textContent = no ? Math.round((1 - yes / no) * 100) + "%" : "0%";
    stepsSvg.setAttribute("aria-label", t({
      en: "After " + step + " words: " + no + " key and value computations without a cache, " + yes + " with one.",
      th: "เขียนไปแล้ว " + step + " คำ คำนวณ K และ V " + no + " ครั้งถ้าไม่มี cache และ " + yes + " ครั้งถ้ามี",
      zh: "写了 " + step + " 个词：不用缓存要算 " + no + " 次 K 和 V，用缓存只要 " + yes + " 次。",
    }));
    $("#stepBtn").disabled = step >= N;
    if (missions) missions.check();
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

  let missions = null, calcNow = null;

  // ------------------------------------------------------- calculator
  const CTX = [256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
  const BATCH = [1, 2, 4, 8, 16, 32, 64];
  const st = { model: 2, gpu: 1, wDtype: "bf16", kvDtype: "fp16", mha: false };

  // menus go from small to big; the option value stays the index into the list
  const bySize = (list, key) => list.map((x, i) => [x, i]).sort((a, b) => a[0][key] - b[0][key]);
  bySize(MODELS, "params").forEach(([m, i]) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = m.name + "  (" + m.attn + ")";
    $("#model").appendChild(o);
  });
  bySize(GPUS, "bytes").forEach(([g, i]) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = g.name;
    $("#gpu").appendChild(o);
  });
  const kv3d = KVCache3D.create($("#kv3d"));

  // The calculator's settings live in the address bar, so a setup can be shared as a link:
  // ?m=qwen3-8b&gpu=4090&ctx=32768&n=4&w=int4&kv=fp8#calcBench
  const DT_W = ["bf16", "fp8", "int4"], DT_KV = ["fp16", "fp8"];
  (function readUrl() {
    const q = new URLSearchParams(location.search);
    const mi = MODELS.findIndex((m) => m.id === q.get("m")); if (mi >= 0) st.model = mi;
    const gi = GPUS.findIndex((g) => g.id === q.get("gpu")); if (gi >= 0) st.gpu = gi;
    const ci = CTX.indexOf(+q.get("ctx")); if (ci >= 0) $("#ctx").value = ci;
    const bi = BATCH.indexOf(+q.get("n")); if (bi >= 0) $("#batch").value = bi;
    if (DT_W.includes(q.get("w"))) st.wDtype = q.get("w");
    if (DT_KV.includes(q.get("kv"))) st.kvDtype = q.get("kv");
    [["#wDtype", st.wDtype], ["#kvDtype", st.kvDtype]].forEach(([sel, v]) =>
      $(sel).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v))));
    syncSliders();
  })();
  let urlTouched = false;
  function writeUrl(ctx, batch) {
    if (!urlTouched) return;   // leave the address alone until someone actually turns a knob
    const q = new URLSearchParams(location.search);
    q.set("m", MODELS[st.model].id); q.set("gpu", GPUS[st.gpu].id);
    q.set("ctx", ctx); q.set("n", batch); q.set("w", st.wDtype); q.set("kv", st.kvDtype);
    history.replaceState(null, "", location.pathname + "?" + q.toString() + "#calcBench");
  }
  $("#calcBench").addEventListener("input", () => { urlTouched = true; }, true);
  $("#calcBench").addEventListener("click", (e) => { if (e.target.closest(".seg button")) urlTouched = true; }, true);
  $("#calcLink").addEventListener("click", () => {
    urlTouched = true; drawCalc();
    const b = $("#calcLink"), old = b.innerHTML;
    const done = () => { b.textContent = t({ en: "Link copied", th: "คัดลอกแล้ว", zh: "已复制" }); setTimeout(() => { b.innerHTML = old; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  });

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

    calcNow = { model: st.model, gpu: st.gpu, ctx, batch, fits: w + kv <= gpu.bytes, mha: st.mha };
    writeUrl(ctx, batch);
    if (missions) missions.check();
    drawBar(w, kv, gpu.bytes);
    kv3d.update({
      layers: m.layers, kvHeads: m.kvHeads, headDim: m.headDim, bytes: LK.BYTES[st.kvDtype],
      tokens: ctx * batch, fitTokens: Math.max(0, fit), weightTokens: w / per,
      labels: {
        tokens: (batch > 1 ? batch + " × " + LK.fmtInt(ctx) : LK.fmtInt(ctx)) + t({ en: " tokens", th: " token", zh: " 个 token" }),
        over: ctx * batch > fit
          ? (fit > 0
            ? t({ en: "doesn't fit: the cache needs " + (ctx * batch / fit).toFixed(1) + "× the free memory", th: "ใส่ไม่ลง: cache ต้องใช้ " + (ctx * batch / fit).toFixed(1) + " เท่าของที่เหลือ", zh: "放不下：缓存需要剩余显存的 " + (ctx * batch / fit).toFixed(1) + " 倍" })
            : t({ en: "doesn't fit: no room for any cache", th: "ใส่ไม่ลง: ไม่เหลือที่ให้ cache เลย", zh: "放不下：没有空间放缓存" }))
          : "",
        layers: m.layers + t({ en: " layers", th: " layer", zh: " 层" }),
        weights: t({ en: "weights " + LK.fmtBytes(w), th: "น้ำหนักโมเดล " + LK.fmtBytes(w), zh: "权重 " + LK.fmtBytes(w) }),
        free: fit > 0
          ? t({ en: "GPU holds up to " + LK.fmtInt(fit) + " tokens", th: "GPU ใส่ได้สูงสุด " + LK.fmtInt(fit) + " token", zh: "GPU 最多放 " + LK.fmtInt(fit) + " 个 token" })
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
    const left = cap - w - kv, size = LK.fmtBytes;
    bar.setAttribute("aria-label", t({
      en: "Weights " + size(w) + ", cache " + size(kv) + ", on a GPU with " + size(cap) + ": " + (left >= 0 ? size(left) + " left." : size(-left) + " too much."),
      th: "weight " + size(w) + " cache " + size(kv) + " บน GPU ขนาด " + size(cap) + " " + (left >= 0 ? "เหลือ " + size(left) : "เกินไป " + size(-left)),
      zh: "权重 " + size(w) + "，缓存 " + size(kv) + "，显存 " + size(cap) + "：" + (left >= 0 ? "还剩 " + size(left) + "。" : "超出 " + size(-left) + "。"),
    }));
    const total = Math.max(cap, w + kv);
    const sx = (b) => (b / total) * W;
    bar.appendChild(svg("rect", { x: 0, y: 14, width: sx(cap), height: 26, rx: 4, fill: "var(--ghost)" }));
    bar.appendChild(svg("rect", { x: 0, y: 14, width: sx(Math.min(w, total)), height: 26, rx: 4, fill: "var(--muted)" }));
    bar.appendChild(svg("rect", { x: sx(w), y: 14, width: Math.max(0, sx(kv)), height: 26, fill: w + kv > cap ? "var(--bad)" : "var(--accent)" }));
    // GPU capacity line
    bar.appendChild(svg("line", { x1: sx(cap), x2: sx(cap), y1: 6, y2: 48, stroke: "var(--ink)", "stroke-width": 2 }));
    // when the GPU line sits near the left edge, its label goes to the right of it
    const gx = Math.min(sx(cap), W), gLeft = gx > 90;
    bar.appendChild(svg("text", { x: gLeft ? gx - 4 : gx + 4, y: 59, "font-size": 11, "text-anchor": gLeft ? "end" : "start" }, "GPU " + LK.fmtBytes(cap)));
    bar.appendChild(svg("text", { x: 2, y: 10, "font-size": 11, class: "muted" }, t({ en: "weights", th: "weight", zh: "权重" })));
    if (sx(kv) > 40) {
      let kx = Math.max(sx(w) + 4, 64);
      if (kx < gx + 6 && kx + 58 > gx - 6) kx = gx + 6 + 58 < W ? gx + 6 : gx - 64;   // don't let the GPU line cut through it
      bar.appendChild(svg("text", { x: kx, y: 10, "font-size": 11, fill: "var(--accent)" }, "KV cache"));
    }
  }

  $("#model").addEventListener("change", (e) => { st.model = +e.target.value; drawCalc(); });
  $("#gpu").addEventListener("change", (e) => { st.gpu = +e.target.value; drawCalc(); });
  $("#ctx").addEventListener("input", drawCalc);
  $("#batch").addEventListener("input", drawCalc);
  seg($("#wDtype"), (v) => { st.wDtype = v; drawCalc(); });
  seg($("#kvDtype"), (v) => { st.kvDtype = v; drawCalc(); });
  seg($("#mha"), (v) => { st.mha = v === "mha"; drawCalc(); });

  missions = Missions.create($("#missions"), "kv-cache", [
    {
      text: { en: "In the decoding demo above, step all the way to the last word.", th: "ในตัวอย่างการ decode ด้านบน กดไปจนถึงคำสุดท้าย", zh: "在上面的逐步解码演示里，一直点到最后一个词。" },
      hint: { en: "Press Next token, or Play.", th: "กด token ถัดไป หรือเล่นอัตโนมัติ", zh: "点“下一个 token”或“自动播放”。" },
      after: { en: "Without the cache the work keeps growing with every word. With it, each new word costs the same small amount.", th: "ถ้าไม่มี cache งานจะโตขึ้นทุกคำ ถ้ามี cache แต่ละคำใหม่ใช้งานน้อยเท่าเดิม", zh: "没有缓存时，每多一个词工作量就更大；有了缓存，每个新词的工作量都一样小。" },
      check: () => step >= N,
    },
    {
      text: { en: "Make Llama 3.1 8B run out of memory on an RTX 4090.", th: "ทำให้ Llama 3.1 8B บน RTX 4090 memory ไม่พอ", zh: "让 RTX 4090 上的 Llama 3.1 8B 显存不够。" },
      hint: { en: "Pick Llama 3.1 8B and RTX 4090, then raise the tokens or the requests.", th: "เลือก Llama 3.1 8B กับ RTX 4090 แล้วเพิ่มจำนวน token หรือจำนวนคำขอ", zh: "选 Llama 3.1 8B 和 RTX 4090，然后增加 token 数或请求数。" },
      after: { en: "The weights stayed the same size. Only the cache grew, and it filled the GPU.", th: "weight ขนาดเท่าเดิม มีแค่ cache ที่โตขึ้นจน GPU เต็ม", zh: "权重大小没变，只是缓存变大，把 GPU 塞满了。" },
      check: () => calcNow.model === 2 && calcNow.gpu === 1 && !calcNow.fits,
    },
    {
      text: { en: "Fit 4 requests of 32k tokens each on that RTX 4090.", th: "ใส่ 4 คำขอ คำขอละ 32k token ลงใน RTX 4090 ตัวนั้นให้ได้", zh: "在这块 RTX 4090 上放下 4 个请求，每个 32k token。" },
      hint: { en: "Store the cache or the weights with fewer bytes per number.", th: "เก็บ cache หรือ weight ด้วยจำนวน byte ต่อหนึ่งตัวเลขที่น้อยลง", zh: "用更少的字节来存缓存或权重。" },
      after: { en: "Half the bytes per number means half the memory. What that costs in quality is the topic of lesson 2.2.", th: "byte ต่อตัวเลขลดครึ่ง memory ก็ลดครึ่ง ส่วนคุณภาพจะเสียแค่ไหนคือเรื่องของบทที่ 2.2", zh: "每个数的字节减半，显存就减半。这样会损失多少质量，是第 2.2 课的内容。" },
      check: () => calcNow.model === 2 && calcNow.gpu === 1 && calcNow.ctx >= 32768 && calcNow.batch >= 4 && calcNow.fits && !calcNow.mha,
    },
    {
      text: { en: "See what Llama 3.1 8B would need without GQA.", th: "ดูว่า Llama 3.1 8B จะใช้เท่าไหร่ถ้าไม่มี GQA", zh: "看看没有 GQA 的话 Llama 3.1 8B 需要多少。" },
      hint: { en: "Pick Llama 3.1 8B and press \"pretend MHA\".", th: "เลือก Llama 3.1 8B แล้วกด \"ลองปิด (MHA)\"", zh: "选 Llama 3.1 8B，再点“假装是 MHA”。" },
      after: { en: "The cache is 4 times bigger. That's how much GQA saves on this model, for almost no loss in quality.", th: "cache ใหญ่ขึ้น 4 เท่า นั่นคือที่ GQA ประหยัดให้โมเดลนี้ โดยคุณภาพแทบไม่ลด", zh: "缓存大了 4 倍。这就是 GQA 在这个模型上省下的量，而质量几乎没损失。" },
      check: () => calcNow.model === 2 && calcNow.mha,
    },
  ]);

  Coach.attach($("#stepBtn"), {
    en: "Press this to write one more word, then compare the two rows.",
    th: "กดเพื่อเขียนคำต่อไปอีกหนึ่งคำ แล้วเทียบสองแถว",
    zh: "点一下再写一个词，然后比较上下两行。",
  }, $("#stepBtn").closest(".bench"));
  // play the first few steps by itself the first time the demo scrolls into view
  let autoplayed = false;
  new IntersectionObserver((es) => {
    if (es[0].isIntersecting && !autoplayed && step === 0) {
      autoplayed = true;
      let n = 0;
      const id = setInterval(() => { if (step >= 3 || timer) { clearInterval(id); return; } next(); n++; }, 700);
    }
  }, { threshold: 0.6 }).observe(stepsSvg);

  function all() { drawSteps(); drawCalc(); }
  Predict.create($("#guess"), "kv-cache", {
    q: { en: "Llama 3.1 8B's weights take 15 GiB. How much memory does the cache need for one 128k-token conversation?", th: "weight ของ Llama 3.1 8B ใช้ 15 GiB ถ้าคุยกันยาว 128k token หนึ่งบทสนทนา cache ต้องใช้ memory เท่าไหร่", zh: "Llama 3.1 8B 的权重占 15 GiB。一段 128k token 的对话，缓存需要多少显存？" },
    options: [{ en: "about 1 GiB", th: "ประมาณ 1 GiB", zh: "约 1 GiB" }, { en: "about 4 GiB", th: "ประมาณ 4 GiB", zh: "约 4 GiB" }, { en: "about 16 GiB", th: "ประมาณ 16 GiB", zh: "约 16 GiB" }],
    answer: 2,
    why: { en: "16 GiB, more than the weights themselves: 128 KiB per token × 131,072 tokens. The calculator below shows where that comes from.", th: "16 GiB มากกว่าตัว weight เองเสียอีก มาจาก 128 KiB ต่อ token × 131,072 token เครื่องคำนวณด้านล่างจะแสดงว่ามาจากไหน", zh: "16 GiB，比权重本身还大：每个 token 128 KiB × 131,072 个 token。下面的计算器会告诉你它从哪来。" },
  });
  document.addEventListener("langchange", all);
  window.addEventListener("resize", all);
  all();
})();
