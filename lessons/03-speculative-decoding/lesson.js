// Lesson 03: the race, the speedup curve and the exactness check.
(function () {
  "use strict";

  // ------------------------------------------------------------- race
  const RACE_STEPS = 48;  // run until plain decoding has made this many tokens
  let raceSeed = 11, rounds = [], anim = null, now = 0;
  let mRace = null, mExact = null, raceDone = null, theoryNow = null;

  const spec = window.Spec3D && $("#spec3d") ? Spec3D.create($("#spec3d")) : null;
  function syncSpec() { if (spec) { const p = params(); spec.set({ alpha: p.alpha, gamma: p.gamma }); } }

  function params() {
    return { alpha: +$("#alpha").value, gamma: +$("#gamma").value, c: +$("#cost").value };
  }

  // Pre-roll the speculative lane: each round costs gamma*c + 1 time units.
  function planRace() {
    const { alpha, gamma, c } = params();
    const rand = LK.rng(raceSeed++);
    rounds = [];
    let tStart = 0;
    while (tStart < RACE_STEPS) {
      const produced = LK.simulateRound(alpha, gamma, rand);
      const draftEnd = tStart + gamma * c;
      rounds.push({ start: tStart, draftEnd, end: draftEnd + 1, accepted: produced - 1, gamma });
      tStart = draftEnd + 1;
    }
  }

  // Tokens produced over time, as two step lines, plus a strip showing what
  // the speculative side spends its time on (blue = drafting, orange = checking).
  function drawRace() {
    const el = $("#race");
    const W = el.clientWidth || 700, padL = 40, padR = 12, padT = 12;
    const chartH = W < 520 ? 140 : 190, stripY = padT + chartH + 46, H = stripY + 30;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();

    const { alpha, gamma } = params();
    // Fixed for the current settings so the axis doesn't move while the race runs.
    // Headroom above the expected total covers lucky runs.
    const expected = RACE_STEPS * LK.expectedTokensPerRound(alpha, gamma);
    const total = rounds.reduce((a, r) => (r.end <= RACE_STEPS ? a + r.accepted + 1 : a), 0);
    const yMax = Math.min(RACE_STEPS * (gamma + 1), Math.ceil((Math.max(expected * 1.1, total * 1.06)) / 10) * 10);
    const x = (time) => padL + (time / RACE_STEPS) * (W - padL - padR);
    const y = (n) => padT + (1 - n / yMax) * chartH;

    // grid
    for (let k = 0; k <= RACE_STEPS; k += 8) {
      el.appendChild(svg("line", { x1: x(k), x2: x(k), y1: padT, y2: padT + chartH, stroke: "var(--line)" }));
      el.appendChild(svg("text", { x: x(k), y: padT + chartH + 14, "font-size": 11, "text-anchor": "middle", class: "muted" }, k));
    }
    el.appendChild(svg("text", { x: (padL + W - padR) / 2, y: padT + chartH + 30, "font-size": 10.5, "text-anchor": "middle", class: "muted" },
      t({ en: "time, counted in big-model steps →", th: "เวลา นับเป็นจำนวนครั้งที่โมเดลใหญ่รัน →", zh: "时间（以大模型运行次数计）→" })));
    [0, yMax / 2, yMax].forEach((n) => {
      el.appendChild(svg("text", { x: padL - 6, y: y(n) + 4, "font-size": 11, "text-anchor": "end", class: "muted" }, n));
    });

    const shown = Math.min(now, RACE_STEPS);

    // plain decoding: one token per big-model step
    const plainDone = Math.floor(shown);
    let d = "M" + x(0) + "," + y(0);
    for (let i = 1; i <= plainDone; i++) d += " H" + x(i) + " V" + y(i);
    d += " H" + x(shown);
    el.appendChild(svg("path", { d, fill: "none", stroke: "var(--muted)", "stroke-width": 2 }));

    // speculative: jumps by (accepted + 1) at the end of each round
    let spec = 0, ds = "M" + x(0) + "," + y(0);
    for (const r of rounds) {
      if (r.end > shown) break;
      spec += r.accepted + 1;
      ds += " H" + x(r.end) + " V" + y(spec);
    }
    ds += " H" + x(shown);
    const defs = svg("defs", {});
    const grad = svg("linearGradient", { id: "specFill", x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(svg("stop", { offset: "0%", "stop-color": "var(--accent)", "stop-opacity": 0.28 }));
    grad.appendChild(svg("stop", { offset: "100%", "stop-color": "var(--accent)", "stop-opacity": 0 }));
    defs.appendChild(grad);
    el.appendChild(defs);
    if (shown > 0) el.appendChild(svg("path", { d: ds + " V" + y(0) + " H" + x(0) + " Z", fill: "url(#specFill)", stroke: "none" }));
    el.appendChild(svg("path", { d: ds, fill: "none", stroke: "var(--accent)", "stroke-width": 2.5, class: "glow" }));

    // end labels
    if (now > 0) {
      el.appendChild(svg("text", { x: x(shown) - 4, y: y(plainDone) - 6, "font-size": 11, "text-anchor": "end", class: "muted" },
        t({ en: "plain ", th: "ปกติ ", zh: "普通 " }) + plainDone));
      el.appendChild(svg("text", { x: x(shown) - 4, y: Math.max(padT + 10, y(spec) - 6), "font-size": 11, "text-anchor": "end", fill: "var(--accent)" },
        "speculative " + spec));
    }
    el.appendChild(svg("text", { x: padL + 4, y: padT + 10, "font-size": 11, class: "muted" },
      t({ en: "tokens written", th: "token ที่เขียนได้", zh: "已生成 token" })));

    // what each round spends its time on
    el.appendChild(svg("text", { x: padL - 6, y: stripY + 9, "font-size": 11, "text-anchor": "end", class: "muted" },
      t({ en: "rounds", th: "รอบ", zh: "轮次" })));
    for (const r of rounds) {
      if (r.start > shown) break;
      const dEnd = Math.min(shown, r.draftEnd), vEnd = Math.min(shown, r.end);
      el.appendChild(svg("rect", { x: x(r.start), y: stripY, width: Math.max(0, x(dEnd) - x(r.start)), height: 12, fill: "var(--blue)" }));
      if (shown > r.draftEnd) el.appendChild(svg("rect", { x: x(r.draftEnd), y: stripY, width: Math.max(0, x(vEnd) - x(r.draftEnd) - 1.5), height: 12, fill: "var(--accent)", opacity: 0.6 }));
      if (shown >= r.end && x(r.end) - x(r.start) >= 16) {
        el.appendChild(svg("text", { x: (x(r.draftEnd) + x(r.end)) / 2, y: stripY + 24, "font-size": 10.5, "text-anchor": "middle", class: "muted" }, "+" + (r.accepted + 1)));
      }
    }

    if (now >= RACE_STEPS) raceDone = { spec, plain: plainDone };
    if (mRace) mRace.check();
    $("#raceNote").textContent = now > 0 ? t({
      en: "after " + shown.toFixed(0) + " big-model steps: plain " + plainDone + " tokens, speculative " + spec + " (α = " + alpha + ")",
      th: "หลังโมเดลใหญ่รัน " + shown.toFixed(0) + " รอบ: แบบปกติได้ " + plainDone + " token, speculative ได้ " + spec + " (α = " + alpha + ")",
      zh: "大模型运行 " + shown.toFixed(0) + " 次后：普通解码 " + plainDone + " 个 token，投机解码 " + spec + " 个（α = " + alpha + "）",
    }) : "";
    if (now > 0) el.setAttribute("aria-label", $("#raceNote").textContent);
  }

  function runRace() {
    cancelAnimationFrame(anim);
    planRace();
    const t0 = performance.now(), dur = 3200;
    const tick = (ts) => {
      now = Math.min(RACE_STEPS, ((ts - t0) / dur) * RACE_STEPS);
      drawRace();
      if (now < RACE_STEPS) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }

  // ---------------------------------------------------- theory + curve
  function drawTheory() {
    const { alpha, gamma, c } = params();
    $("#alphaOut").textContent = alpha.toFixed(2);
    $("#gammaOut").textContent = gamma;
    $("#costOut").textContent = c.toFixed(2);

    const perRound = LK.expectedTokensPerRound(alpha, gamma);
    const speed = LK.walltimeSpeedup(alpha, gamma, c);
    const best = LK.bestGamma(alpha, c, 12);
    theoryNow = { speed, best: best.gamma, gamma };
    $("#rTok").textContent = perRound.toFixed(2);
    $("#rSpeed").textContent = speed.toFixed(2) + "×";
    $("#rSpeed").style.color = speed < 1 ? "var(--bad)" : "";
    $("#rBest").textContent = "γ\u202F=\u202F" + best.gamma + " · " + best.speedup.toFixed(2) + "×";

    $("#specFormula").innerHTML =
      "(1 − <span class=hl>" + alpha.toFixed(2) + "</span>^" + (gamma + 1) + ") / ((1 − " + alpha.toFixed(2) + ") · (" +
      gamma + " · <span class=hl>" + c.toFixed(2) + "</span> + 1)) = <span class=hl>" + speed.toFixed(2) + "×</span>";

    // speedup for gamma = 1..12
    const el = $("#curve");
    el.setAttribute("aria-label", t({
      en: "Speedup by draft length. Now γ = " + gamma + " gives " + speed.toFixed(2) + "×. The best is γ = " + best.gamma + " with " + best.speedup.toFixed(2) + "×.",
      th: "ความเร็วตามจำนวนคำที่ร่าง ตอนนี้ γ = " + gamma + " ได้ " + speed.toFixed(2) + " เท่า ดีที่สุดคือ γ = " + best.gamma + " ได้ " + best.speedup.toFixed(2) + " เท่า",
      zh: "不同草稿长度的加速比。现在 γ = " + gamma + "，加速 " + speed.toFixed(2) + " 倍。最好的是 γ = " + best.gamma + "，加速 " + best.speedup.toFixed(2) + " 倍。",
    }));
    const W = el.clientWidth || 700, H = 150, padL = 36, padB = 22, padT = 30;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();
    const gs = Array.from({ length: 12 }, (_, i) => i + 1);
    const vals = gs.map((g) => LK.walltimeSpeedup(alpha, g, c));
    const maxV = Math.max(2, Math.ceil(Math.max(...vals)));
    const bx = (i) => padL + (i / gs.length) * (W - padL - 4);
    const by = (v) => padT + (1 - v / maxV) * (H - padT - padB);
    const bw = (W - padL - 4) / gs.length - 6;
    el.appendChild(svg("text", { x: padL + 4, y: 13, "font-size": 11, class: "muted" },
      t({ en: "expected speedup for each γ", th: "ความเร็วที่คาดไว้ของแต่ละ γ", zh: "每个 γ 的理论加速比" })));
    // 1x reference line
    el.appendChild(svg("line", { x1: padL, x2: W - 4, y1: by(1), y2: by(1), stroke: "var(--muted)", "stroke-dasharray": "4 4" }));
    el.appendChild(svg("text", { x: padL - 6, y: by(1) + 4, "font-size": 11, "text-anchor": "end", class: "muted" }, "1×"));
    el.appendChild(svg("text", { x: padL - 6, y: by(maxV) + 8, "font-size": 11, "text-anchor": "end", class: "muted" }, maxV + "×"));
    gs.forEach((g, i) => {
      const v = vals[i];
      el.appendChild(svg("rect", {
        x: bx(i) + 3, y: by(v), width: bw, height: Math.max(1, by(0) - by(v)), rx: 2,
        fill: g === gamma ? "var(--accent)" : g === best.gamma ? "var(--blue)" : "var(--ghost)",
        class: g === gamma ? "glow" : null,
      }));
      el.appendChild(svg("text", { x: bx(i) + 3 + bw / 2, y: H - 6, "font-size": 11, "text-anchor": "middle", class: "muted" }, "γ" + g));
      if (g === gamma || g === best.gamma) {
        el.appendChild(svg("text", { x: bx(i) + 3 + bw / 2, y: by(v) - 4, "font-size": 11, "text-anchor": "middle", fill: g === gamma ? "var(--accent-ink)" : "var(--blue)" }, v.toFixed(2) + "×"));
      }
    });
  }

  // ------------------------------------------------------- exactness
  const TOKENS = ["Paris", "the", "a", "Lyon", "France"];
  const P = [0.55, 0.2, 0.12, 0.08, 0.05];          // big model
  const Q = {
    good: [0.5, 0.24, 0.1, 0.1, 0.06],
    bad: [0.25, 0.4, 0.2, 0.05, 0.1],
    awful: [0.05, 0.1, 0.15, 0.6, 0.1],
  };
  let preset = "good", result = null, exactSeed = 5;

  function drawExact() {
    const q = Q[preset];
    $("#rAccTheory").textContent = (LK.acceptanceRate(P, q) * 100).toFixed(1) + "%";
    const el = $("#exact");
    const list = (d) => TOKENS.map((w, i) => w + " " + Math.round(d[i] * 100) + "%").join(", ");
    el.setAttribute("aria-label", t({
      en: "Big model: " + list(P) + ". Draft: " + list(q) + "." + (result ? " Speculative output: " + list(result.freq) + "." : ""),
      th: "โมเดลใหญ่: " + list(P) + " โมเดลร่าง: " + list(q) + (result ? " ผลจาก speculative: " + list(result.freq) : ""),
      zh: "大模型：" + list(P) + "。草稿：" + list(q) + "。" + (result ? "投机解码的输出：" + list(result.freq) + "。" : ""),
    }));
    const W = el.clientWidth || 700, H = 190, padB = 26, padT = W < 520 ? 36 : 18;
    el.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.setAttribute("height", H);
    el.replaceChildren();
    const groupW = W / TOKENS.length, bw = Math.min(26, groupW / 4.2);
    const by = (v) => padT + (1 - v / 0.7) * (H - padT - padB);
    const series = [
      { vals: q, fill: "var(--blue)", name: t({ en: "draft q", th: "ร่าง q", zh: "草稿 q" }) },
      { vals: P, fill: "var(--accent)", name: t({ en: "big model p", th: "โมเดลใหญ่ p", zh: "大模型 p" }) },
    ];
    if (result) series.push({ vals: result.freq, fill: "#ffffff", name: t({ en: "what came out", th: "ผลที่ได้", zh: "实际输出" }) });
    TOKENS.forEach((tok, i) => {
      const gx = i * groupW + groupW / 2 - (series.length * (bw + 3)) / 2;
      series.forEach((s, k) => {
        const v = s.vals[i];
        el.appendChild(svg("rect", { x: gx + k * (bw + 3), y: by(v), width: bw, height: by(0) - by(v), rx: 2, fill: s.fill, opacity: k === 2 ? 0.85 : 1 }));
      });
      el.appendChild(svg("text", { x: i * groupW + groupW / 2, y: H - 8, "font-size": 12, "text-anchor": "middle" }, tok));
    });
    // legend (the white "what came out" entry is there from the start, so the goals can name it)
    let lx = 0;
    const legend = result ? series : series.concat([{ fill: "#ffffff", name: t({ en: "what came out (after you sample)", th: "ผลที่ได้ (หลังกดสุ่ม)", zh: "实际输出（采样后显示）" }), ghost: true }]);
    let ly = 0;
    legend.forEach((s) => {
      const sq = el.appendChild(svg("rect", { x: lx, y: 2 + ly, width: 10, height: 10, rx: 2, fill: s.fill, opacity: s.ghost ? 0.35 : 1 }));
      const label = el.appendChild(svg("text", { x: lx + 14, y: 11 + ly, "font-size": 11 }, s.name));
      const w = 14 + label.getComputedTextLength();
      if (lx > 0 && lx + w > W) {            // no room left on this line: start a new one
        lx = 0; ly += 16;
        sq.setAttribute("x", 0); sq.setAttribute("y", 2 + ly);
        label.setAttribute("x", 14); label.setAttribute("y", 11 + ly);
      }
      lx += w + 16;
    });
  }

  function runExact() {
    const q = Q[preset];
    const rand = LK.rng(exactSeed++);
    const counts = P.map(() => 0);
    let accepted = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const r = LK.speculativeSample(P, q, rand);
      counts[r.token]++;
      if (r.accepted) accepted++;
    }
    const freq = counts.map((cnt) => cnt / n);
    const gap = Math.max(...freq.map((f, i) => Math.abs(f - P[i])));
    result = { freq };
    $("#rAccMeas").textContent = ((accepted / n) * 100).toFixed(1) + "%";
    $("#rGap").textContent = (gap * 100).toFixed(2) + t({ en: " pts", th: " จุด", zh: " 个百分点" });
    $("#exactNote").textContent = t({
      en: "The speculative output (white) matches the big model (orange), not the draft (blue).",
      th: "ผลจาก speculative (แท่งขาว) ตรงกับโมเดลใหญ่ (แท่งส้ม) ไม่ใช่โมเดลร่าง (แท่งฟ้า)",
      zh: "投机解码的输出（白色柱）和大模型（橙色柱）一致，而不是草稿（蓝色柱）。",
    });
    drawExact();
    if (mExact) mExact.check();
  }

  // ----------------------------------------------------------- wiring
  ["#alpha", "#gamma", "#cost"].forEach((s) => $(s).addEventListener("input", () => {
    drawTheory(); syncSpec();
    cancelAnimationFrame(anim); now = 0; rounds = []; raceDone = null; drawRace();
    clearTimeout(rerun); rerun = setTimeout(runRace, 350);   // run again with the new settings
  }));
  let rerun = 0;
  // run the first race as soon as the bench comes into view, so it never opens empty
  // until it scrolls into view, show the finished race so the chart is never empty
  planRace(); now = RACE_STEPS; drawRace(); raceDone = null;
  new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); runRace(); } }, { threshold: 0.35 }).observe($("#race"));
  $("#raceBtn").addEventListener("click", runRace);
  seg($("#draftPreset"), (v) => {
    preset = v; result = null;
    $("#rAccMeas").textContent = "-"; $("#rGap").textContent = "-"; $("#exactNote").textContent = "";
    drawExact();
  });
  $("#exactBtn").addEventListener("click", runExact);

  mRace = Missions.create($("#missionsRace"), "spec-race", [
    {
      text: { en: "Make speculative decoding slower than plain decoding.", th: "ทำให้ speculative decoding ช้ากว่าการ decode แบบปกติ", zh: "让投机解码比普通解码还慢。" },
      hint: { en: "Hint: a draft that's often wrong (low α) and not cheap (high c).", th: "คำใบ้: โมเดลร่างที่เดาผิดบ่อย (α ต่ำ) และไม่ถูก (c สูง)", zh: "提示：草稿经常猜错（α 低），又不便宜（c 高）。" },
      after: { en: "Under 1× means you'd be faster without the trick. In real systems people measure α before turning it on.", th: "ต่ำกว่า 1× แปลว่าไม่ใช้เทคนิคนี้จะเร็วกว่า ระบบจริงจึงวัด α ก่อนเปิดใช้", zh: "低于 1× 表示不用这个技巧反而更快。实际系统会先测 α 再决定是否开启。" },
      check: () => theoryNow.speed < 1,
    },
    {
      text: { en: "Set γ to the best value for your α and c.", th: "ตั้ง γ ให้เป็นค่าที่ดีที่สุดสำหรับ α และ c ตอนนี้", zh: "把 γ 设成当前 α 和 c 下的最佳值。" },
      hint: { en: "The best γ is the blue bar in the small chart.", th: "γ ที่ดีที่สุดคือแท่งสีฟ้าในกราฟเล็ก", zh: "最佳 γ 就是小图里的蓝色柱。" },
      after: { en: "Past the best γ, extra guesses are mostly rejected and only cost drafting time.", th: "ถ้าเกิน γ ที่ดีที่สุด คำเดาที่เพิ่มมามักถูกปฏิเสธ และแค่เสียเวลาร่าง", zh: "超过最佳 γ 后，多猜的部分大多被拒绝，只是白白花草拟时间。" },
      check: () => theoryNow.gamma === theoryNow.best && theoryNow.speed > 1,
    },
    {
      text: { en: "Win the race with at least 3 times as many tokens as plain decoding.", th: "ชนะการแข่งด้วยจำนวน token อย่างน้อย 3 เท่าของแบบปกติ", zh: "赢下比赛，token 数至少是普通解码的 3 倍。" },
      hint: { en: "Raise α until the expected speedup reads 3× or more, keep c low, then press Run the race.", th: "เพิ่ม α ให้ c ต่ำ แล้วกดเริ่มแข่ง", zh: "调高 α，保持 c 低，然后点开始比赛。" },
      after: { en: "Same big model, same output, three times the speed. That's why vLLM, SGLang and TensorRT-LLM all support it.", th: "โมเดลใหญ่ตัวเดิม ผลลัพธ์เดิม แต่เร็วขึ้นสามเท่า เพราะแบบนี้ vLLM, SGLang และ TensorRT-LLM จึงรองรับเทคนิคนี้ทั้งหมด", zh: "同一个大模型，同样的输出，速度快三倍。所以 vLLM、SGLang 和 TensorRT-LLM 都支持它。" },
      check: () => raceDone && raceDone.spec >= 3 * raceDone.plain && theoryNow.speed >= 3,
    },
  ]);
  mExact = Missions.create($("#missionsExact"), "spec-exact", [
    {
      text: { en: "Sample 20,000 tokens with the draft that's close to the big one.", th: "สุ่ม 20,000 token ด้วยโมเดลร่างที่ใกล้โมเดลใหญ่", zh: "用接近大模型的草稿采样 20,000 个 token。" },
      hint: { en: "Look at the measured acceptance: most guesses pass.", th: "ดูอัตราผ่านที่วัดได้ คำเดาส่วนใหญ่ผ่าน", zh: "看实测接受率：大部分猜测都通过了。" },
      check: () => preset === "good" && !!result,
    },
    {
      text: { en: "Now pick the awful draft and sample again.", th: "ทีนี้เลือกโมเดลร่างที่แย่มาก แล้วสุ่มอีกรอบ", zh: "现在换成很差的草稿，再采样一次。" },
      hint: { en: "Does the white bar (what came out) still match the orange one (the big model)?", th: "แท่งขาว (ผลที่ได้) ยังตรงกับแท่งส้ม (โมเดลใหญ่) อยู่ไหม", zh: "白色柱（实际输出）还和橙色柱（大模型）一样吗？" },
      after: { en: "Acceptance crashed, but the output still matches the big model. A bad draft costs you speed, never quality.", th: "อัตราผ่านตกฮวบ แต่ผลลัพธ์ยังตรงกับโมเดลใหญ่ โมเดลร่างแย่ทำให้เสียแค่ความเร็ว ไม่เสียคุณภาพ", zh: "接受率暴跌，但输出仍然和大模型一致。草稿差只会损失速度，绝不会损失质量。" },
      check: () => preset === "awful" && !!result,
    },
  ]);

  Coach.attach($("#alpha").closest(".control"), {
    en: "Move α and the race runs again. Lower it and watch the orange lead shrink.",
    th: "เลื่อน α แล้วการแข่งจะเริ่มใหม่ ลองลดลงแล้วดูเส้นส้มนำน้อยลง",
    zh: "拖动 α，比赛会重新开始。把它调低，看橙线的领先变小。",
  }, $("#raceBench"));

  function all() { drawTheory(); drawRace(); drawExact(); }
  Predict.create($("#guess"), "speculative", {
    q: { en: "A draft model guesses 4 tokens and 80% of its guesses pass. On average, how many tokens does one big-model step give?", th: "โมเดลร่างเดามา 4 token และผ่าน 80% โดยเฉลี่ยโมเดลใหญ่รันหนึ่งรอบได้กี่ token", zh: "草稿模型每次猜 4 个 token，80% 能通过。平均来说，大模型每步能产出几个 token？" },
    options: [{ en: "about 1.2", th: "ประมาณ 1.2", zh: "约 1.2" }, { en: "about 3.4", th: "ประมาณ 3.4", zh: "约 3.4" }, { en: "exactly 4", th: "4 พอดี", zh: "正好 4" }],
    answer: 1,
    why: { en: "3.36. A round stops at the first rejected guess, so the later guesses pass less often, and a round where everything passes gives 5, not 4.", th: "3.36 เพราะรอบหนึ่งจะหยุดที่คำเดาแรกที่ถูกปฏิเสธ คำเดาท้าย ๆ จึงผ่านน้อยกว่า และถ้าผ่านหมดทุกตัวจะได้ 5 ไม่ใช่ 4", zh: "3.36。一轮在第一个被拒绝的猜测处停止，所以靠后的猜测通过得更少；而全部通过的一轮会得到 5 个，不是 4 个。" },
  });
  document.addEventListener("langchange", all);
  window.addEventListener("resize", all);
  syncSpec();
  all();
})();
