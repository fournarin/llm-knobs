// Lesson 09: how far an agent gets, and what it pays on the way.
(function () {
  "use strict";

  const DEF = { steps: 20, good: 95, tool: 50, check: "off", keep: "all", cache: "off" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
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
    if (missions) missions.check();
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
      if (a) el.appendChild(svg("rect", { x, y: H - padB - a, width: w, height: a, rx: Math.min(2, w / 3), fill: "var(--blue)" }));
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

  missions = Missions.create($("#missions"), "agents", [
    {
      text: { en: "Get 20 steps to finish at least 9 times in 10, with each step still at 95%.", th: "ทำให้งาน 20 ขั้นจบอย่างน้อย 9 ใน 10 ครั้ง โดยแต่ละขั้นยังถูก 95% เท่าเดิม", zh: "每步仍是 95%，让 20 步的任务十次里至少完成九次。" },
      hint: { en: "You can't make a step better, but you can notice when it fails.", th: "ทำให้แต่ละขั้นเก่งขึ้นไม่ได้ แต่จับได้ว่ามันพลาดเมื่อไร", zh: "没法让每一步更准，但可以在它出错时发现。" },
      after: { en: "One honest check per step took it from 36% to 95%.", th: "แค่ตรวจจริงขั้นละครั้ง จาก 36% กลายเป็น 95%", zh: "每步一次实在的检查，就从 36% 提高到 95%。" },
      check: () => st.steps >= 20 && st.good === 95 && now.end >= 0.9,
    },
    {
      text: { en: "Cut the tokens you pay for to under half, without the cache.", th: "ลด token ที่ต้องจ่ายให้เหลือไม่ถึงครึ่ง โดยไม่ใช้แคช", zh: "不用缓存，把付费的 token 减到一半以下。" },
      hint: { en: "Old results are sent again and again (on phones, under More).", th: "ผลลัพธ์เก่าถูกส่งซ้ำไปเรื่อย ๆ (บนมือถือ กดปุ่ม \"ปุ่มอื่น\")", zh: "旧结果在一遍遍重发（手机上在“更多”里）。" },
      after: { en: "The prompt stops growing once only three results are kept.", th: "พอเก็บแค่สามอัน พรอมต์ก็หยุดโต", zh: "只留三个结果后，提示就不再变长了。" },
      check: () => st.cache === "off" && st.keep === "3" && now.cost < now.plain / 2,
    },
    {
      text: { en: "Turn the cache on and find a job where keeping everything is cheaper than trimming.", th: "เปิดแคช แล้วหางานที่เก็บทุกอย่างไว้ถูกกว่าตัดทิ้ง", zh: "打开缓存，找出一种全部保留比删减更便宜的任务。" },
      hint: { en: "Switch the old results back and forth and compare the bill.", th: "สลับตัวเลือกผลลัพธ์เก่าไปมาแล้วเทียบค่าใช้จ่าย", zh: "来回切换“旧结果”，比较费用。" },
      after: { en: "Reading back costs a tenth. Editing the middle throws that away.", th: "อ่านกลับจ่ายแค่หนึ่งในสิบ แต่พอแก้กลางพรอมต์ก็เสียส่วนลดนั้นไป", zh: "读回只要十分之一的价钱，改动中段就把这个优惠丢了。" },
      check: () => st.cache === "on" && st.keep === "all" && st.steps > 5 && now.cost < now.other,
    },
    {
      text: { en: "Make the last prompt longer than 200,000 tokens.", th: "ทำให้พรอมต์ขั้นสุดท้ายยาวเกิน 200,000 token", zh: "让最后一步的提示超过 200,000 个 token。" },
      hint: { en: "Big results, many steps, nothing thrown away.", th: "ผลลัพธ์ใหญ่ ๆ หลาย ๆ ขั้น ไม่ทิ้งอะไรเลย", zh: "结果大、步数多，什么都不丢。" },
      after: { en: "That is a whole novel sent to choose one more tool call, and more than many models accept.", th: "เท่ากับส่งนิยายทั้งเล่มเพื่อเลือกเรียก tool อีกครั้งเดียว และเกินกว่าที่หลายโมเดลรับได้", zh: "为了再选一次工具，发了相当于一整本小说的内容，而且很多模型都装不下。" },
      check: () => now.last > 200000,
    },
  ]);

  Coach.attach($("#good").closest(".control"), {
    en: "Start here: how good must a step be for 20 of them to work?",
    th: "เริ่มตรงนี้ แต่ละขั้นต้องแม่นแค่ไหนถึงจะผ่านครบ 20 ขั้น",
    zh: "从这里开始：每一步要多准，20 步才走得完？",
  }, $("#agentBench"));

  Predict.create($("#guess"), "agents", {
    q: { en: "Your agent needs 20 steps, and each one goes right 95% of the time. How many jobs in 100 finish without a mistake?", th: "agent ของคุณต้องทำ 20 ขั้น แต่ละขั้นถูก 95% ของครั้ง จาก 100 งานจะจบโดยไม่พลาดเลยกี่งาน", zh: "你的智能体要走 20 步，每步有 95% 的机会做对。100 次任务里有多少次能无失误地完成？" },
    options: [{ en: "about 95", th: "ราว 95", zh: "约 95 次" }, { en: "about 75", th: "ราว 75", zh: "约 75 次" }, { en: "about 36", th: "ราว 36", zh: "约 36 次" }],
    answer: 2,
    why: { en: "All twenty have to go right, so the chances multiply: 0.95 × 0.95 × … twenty times is 0.36. The bench below starts here.", th: "ต้องถูกครบทั้งยี่สิบขั้น โอกาสจึงคูณกัน 0.95 × 0.95 × … ยี่สิบครั้งได้ 0.36 เครื่องทดลองด้านล่างเริ่มจากค่านี้", zh: "二十步都得对，所以概率相乘：0.95 连乘二十次是 0.36。下面的实验台就从这里开始。" },
  });

  show();
})();
