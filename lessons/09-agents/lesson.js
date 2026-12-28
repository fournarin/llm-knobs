// Lesson 09: how far an agent gets, and what it pays on the way.
(function () {
  "use strict";

  const DEF = { steps: 20, good: 95, tool: 50, check: "off", keep: "all", cache: "off" };
  const st = Object.assign({}, DEF);
  let now = null;
  const r3d = window.Runs3D && $("#runs3d") ? Runs3D.create($("#runs3d")) : null;
  const fmt = (n) => LK.fmtInt(Math.round(n));
  const sizeOf = (v) => { const x = 200 * Math.pow(100, v / 100), p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };   // 200 to 20,000
  const pct = (x) => (x * 100).toFixed(x < 0.0995 || (x > 0.9905 && x < 1) ? 1 : 0) + "%";
  const run = (over) => LK.agentRun(Object.assign({
    base: 3000, decision: 150, result: sizeOf(st.tool), note: 20, steps: st.steps,
    keep: st.keep === "all" ? Infinity : 3, cache: st.cache === "on", write: 1.25, read: 0.1,
  }, over));

  function draw() {
    const r = run(), tries = st.check === "on" ? 2 : 1, end = LK.allStepsRight(st.good / 100, st.steps, tries);
    const other = run({ keep: st.keep === "all" ? 3 : Infinity });
    now = { end, cost: r.cost, plain: run({ cache: false, keep: Infinity }).cost, last: r.last, other: other.cost };
    $("#aEnd").textContent = pct(end);
    $("#aEnd").style.color = end < 0.5 ? "var(--bad)" : "";
    $("#aPaid").textContent = fmt(r.cost);
    $("#aLast").textContent = fmt(r.last);
    $("#benchNote").textContent = note(r, end);
    const p = (st.good / 100).toFixed(3).replace(/0$/, "");
    $("#benchFormula").innerHTML = (tries === 2 ? "(1 − (1 − " + p + ")²)" : p) + "<sup>" + st.steps + "</sup> = <span class=hl>" + pct(end) + "</span>";
    drawBars(r);
    if (r3d) r3d.update({ steps: st.steps, chance: 1 - Math.pow(1 - st.good / 100, tries) });
  }

  function note(r, end) {
    const n = Math.round(end * 100);
    if (st.cache === "on" && st.keep === "3" && st.steps > 5 && now.other < r.cost) return t({
      en: "Trimming edits the middle of the prompt at every step, so the cache has to be written again from there. Keeping everything would cost less here.",
      th: "การตัดทำให้กลางพรอมต์เปลี่ยนทุกขั้น จึงต้องเขียนแคชใหม่ตั้งแต่ตรงนั้น ค่านี้เก็บไว้ทั้งหมดจะถูกกว่า",
      zh: "删减让提示的中段每一步都变，缓存得从那里重新写入。在这组设置下，全部保留反而更便宜。",
    });
    return t({
      en: "Of 100 jobs, about " + n + " get through all " + st.steps + " steps without a mistake. The last step alone sends " + fmt(r.last) + " tokens.",
      th: "จาก 100 งาน มีราว " + n + " งานที่ผ่านครบ " + st.steps + " ขั้นโดยไม่พลาด แค่ขั้นสุดท้ายขั้นเดียวก็ส่งไป " + fmt(r.last) + " token",
      zh: "100 次任务里，大约 " + n + " 次能无失误地走完 " + st.steps + " 步。光是最后一步就要发送 " + fmt(r.last) + " 个 token。",
    });
  }

  function drawBars(r) {
    const el = $("#bars"), W = el.clientWidth || 700, H = 190, padL = 46, padB = 24, top = 22, n = r.rows.length;
    const max = Math.max(...r.rows.map((x) => x.total)), y = (v) => (v / max) * (H - top - padB);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: padL, y: 12, "font-size": 12, class: "muted" }, t({ en: "tokens in the prompt, step by step", th: "จำนวน token ในพรอมต์ของแต่ละขั้น", zh: "每一步提示里的 token 数" })));
    [1, 0.5].forEach((f) => {
      const yy = H - padB - y(max * f);
      el.appendChild(svg("line", { x1: padL, x2: W, y1: yy, y2: yy, stroke: "var(--line)" }));
      el.appendChild(svg("text", { x: padL - 6, y: yy + 4, "text-anchor": "end", "font-size": 11, class: "muted" }, max * f >= 1000 ? Math.round(max * f / 1000) + "k" : fmt(max * f)));
    });
    const bw = (W - padL) / n;
    r.rows.forEach((s, i) => {
      const x = padL + i * bw + bw * 0.1, w = Math.max(1, bw * 0.8), a = y(s.hit), b = y(s.fresh);
      if (a) el.appendChild(svg("rect", { x, y: H - padB - a, width: w, height: a, rx: Math.min(2, w / 3), fill: "#5b8fe0" }));
      el.appendChild(svg("rect", { x, y: H - padB - a - b, width: w, height: Math.max(0.5, b), rx: Math.min(2, w / 3), fill: "var(--accent)" }));
      const every = n > 25 ? 10 : n > 10 ? 5 : 1;
      if (i === 0 || (i + 1) % every === 0) el.appendChild(svg("text", { x: x + w / 2, y: H - 7, "text-anchor": "middle", "font-size": 11, class: "muted" }, String(i + 1)));
    });
    el.setAttribute("aria-label", t({
      en: "The prompt grows from " + fmt(r.rows[0].total) + " tokens at step 1 to " + fmt(r.last) + " at step " + n + ".",
      th: "พรอมต์โตจาก " + fmt(r.rows[0].total) + " token ในขั้นที่ 1 เป็น " + fmt(r.last) + " ในขั้นที่ " + n,
      zh: "提示从第 1 步的 " + fmt(r.rows[0].total) + " 个 token 增长到第 " + n + " 步的 " + fmt(r.last) + " 个。",
    }));
  }

  const show = Knobs.bind(st, DEF, {
    steps: {}, good: { out: (v) => v + "%" }, tool: { out: (v) => fmt(sizeOf(v)) }, check: {}, keep: {}, cache: {},
  }, draw);

  show();
})();
