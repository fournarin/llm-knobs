// Lesson 13: 24 questions arrive at one GPU. The chart shows which seat worked on which one, and who waited.
(function () {
  "use strict";

  const N = 24, BASE = 20, PER = 1.2;
  const DEF = { mode: "static", seats: 4, rate: 4, len: "mix" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
  const sec = (ms) => (ms / 1000).toFixed(ms < 9950 ? 1 : 0) + t({ en: " s", th: " วิ", zh: " 秒" });

  // the same people every time: only their spacing follows the rate
  const luck = (() => { const r = LK.rng(8); return Array.from({ length: N }, () => ({ gap: -Math.log(1 - r()), size: r() })); })();
  function people() {
    let at = 0;
    return luck.map((p, i) => {
      if (i) at += p.gap * 1000 / st.rate;
      return { at, out: st.len === "same" ? 90 : Math.round(15 * Math.pow(18, p.size)) };       // 15 to 270 tokens
    });
  }

  function draw() {
    const r = LK.serve(people(), { seats: st.seats, base: BASE, per: PER, refill: st.mode === "cont" });
    now = r;
    $("#tWait").textContent = sec(r.wait);
    $("#tRate").textContent = Math.round(r.rate);
    $("#tIdle").textContent = Math.round(r.idle * 100) + "%";
    $("#tEach").textContent = Math.round(r.each) + t({ en: " tokens/s", th: " token/วิ", zh: " token/秒" });
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = r.tokens.toLocaleString("en") + " tokens / " + sec(r.span) + " = " + Math.round(r.rate) + t({ en: " tokens per second", th: " token ต่อวินาที", zh: " token/秒" });
    chart(r);
    if (missions) missions.check();
  }

  function note() {
    const w = now.rows.filter((r) => r.start - r.at > 1000).length;
    if (!w) return t({ en: "Nobody waits longer than a second. The last answer is done after " + sec(now.span) + ".", th: "ไม่มีใครรอเกินหนึ่งวินาที คำตอบสุดท้ายเสร็จที่ " + sec(now.span), zh: "没有人等超过一秒，最后一个回答在 " + sec(now.span) + " 时完成。" });
    return t({ en: w + " of 24 people wait more than a second for a seat. The last answer is done after " + sec(now.span) + ".", th: w + " จาก 24 คนรอที่นั่งเกินหนึ่งวินาที คำตอบสุดท้ายเสร็จที่ " + sec(now.span), zh: "24 人中有 " + w + " 人等座位超过一秒，最后一个回答在 " + sec(now.span) + " 时完成。" });
  }

  function chart(r) {
    const el = $("#gantt"), W = el.clientWidth || 700, small = W < 520, padL = 4, padR = 6, row = st.seats > 8 ? 17 : 24, qr = 5;
    const top = 28, mid = top + st.seats * row + 30, H = mid + N * qr + 26, end = Math.max(8000, r.span), x = (ms) => padL + (W - padL - padR) * ms / end;
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    const say = (y, s) => el.appendChild(svg("text", { x: padL, y, "font-size": 11.5, class: "muted" }, s));
    say(20, t({ en: "seats on the GPU, over time", th: "ที่นั่งบน GPU ตามเวลา", zh: "GPU 上的座位（随时间）" }));
    for (let i = 0; i < st.seats; i++) el.appendChild(svg("rect", { x: padL, y: top + i * row, width: x(r.span) - padL, height: row - 4, rx: 4, fill: "var(--ghost)" }));
    say(mid - 8, t({ en: "each person, from question to last word", th: "แต่ละคน ตั้งแต่ถามจนได้คำสุดท้าย", zh: "每个人：从提问到最后一个字" }));
    r.rows.forEach((p, i) => {
      const w = Math.max(1.5, x(p.end) - x(p.start) - 1.5), y = top + p.seat * row;
      el.appendChild(svg("rect", { x: x(p.start), y, width: w, height: row - 4, rx: 4, fill: "var(--accent)", opacity: i % 2 ? 0.72 : 1 }));
      if (w > 22 && row > 20) el.appendChild(svg("text", { x: x(p.start) + w / 2, y: y + 14, "text-anchor": "middle", "font-size": 11, fill: "var(--on-accent)" }, p.out));
      const yq = mid + i * qr;
      if (p.start > p.at) el.appendChild(svg("rect", { x: x(p.at), y: yq, width: x(p.start) - x(p.at), height: 3, rx: 1.5, fill: "var(--track)" }));
      el.appendChild(svg("rect", { x: x(p.start), y: yq, width: w, height: 3, rx: 1.5, fill: "var(--accent)" }));
    });
    const step = [1, 2, 5, 10, 20, 40].find((s) => end / 1000 / s < (small ? 5 : 9));
    for (let s = 0; s * 1000 <= end; s += step) el.appendChild(svg("text", { x: x(s * 1000), y: H - 6, "font-size": 11, class: "muted", "text-anchor": s ? "middle" : "start" }, s + "s"));
    el.setAttribute("aria-label", note());
  }

  const show = Knobs.bind(st, DEF, { mode: {}, len: {}, seats: {}, rate: {} }, draw);

  missions = Missions.create($("#missions"), "serving", [
    {
      text: { en: "Bring the average wait under 3 seconds without adding a seat.", th: "ลดเวลารอเฉลี่ยให้ต่ำกว่า 3 วินาทีโดยไม่เพิ่มที่นั่ง", zh: "不增加座位，把平均等待降到 3 秒以下。" },
      hint: { en: "Stop waiting for the slowest answer.", th: "เลิกรอคำตอบที่ช้าที่สุด", zh: "别再等最慢的那个回答。" },
      after: { en: "Same GPU, same four seats. Only the moment of refilling changed.", th: "GPU ตัวเดิม สี่ที่นั่งเท่าเดิม เปลี่ยนแค่จังหวะเติม", zh: "同一块 GPU，同样四个座位，只改了补位的时机。" },
      check: () => st.mode === "cont" && st.seats <= 4 && st.rate >= 4 && st.len === "mix" && now.wait < 3000,
    },
    {
      text: { en: "Find the case where waiting for the whole batch wastes under 15% of the seat time.", th: "หากรณีที่การรอทั้ง batch เสียเวลาที่นั่งไปไม่ถึง 15%", zh: "找出等整批完成也只浪费不到 15% 座位时间的情况。" },
      hint: { en: "What if every answer ended at the same moment, with plenty of people waiting?", th: "ถ้าทุกคำตอบจบพร้อมกัน และมีคนรออยู่เยอะล่ะ", zh: "如果每个回答同时结束，而且一直有很多人在等呢？" },
      after: { en: "With equal lengths there is nothing to refill. Real chats are never like that.", th: "ถ้ายาวเท่ากันก็ไม่มีอะไรให้เติม แต่แชตจริงไม่เคยเป็นแบบนั้น", zh: "长度相同就没什么可补的。真实的聊天从来不是这样。" },
      check: () => st.mode === "static" && now.idle < 0.15 && st.seats > 1,
    },
    {
      text: { en: "Get past 200 tokens per second.", th: "ทำให้เกิน 200 token ต่อวินาที", zh: "超过每秒 200 个 token。" },
      hint: { en: "It takes enough people and enough seats, refilled right away.", th: "ต้องมีคนมากพอ ที่นั่งมากพอ และเติมทันที", zh: "要有足够多的人、足够多的座位，并且立刻补位。" },
      after: { en: "Now look at the speed one person sees. That is what you paid with.", th: "ทีนี้ดูความเร็วที่แต่ละคนเห็น นั่นคือสิ่งที่คุณจ่ายไป", zh: "再看看单个用户的速度，那就是你付出的代价。" },
      check: () => now.rate > 200,
    },
    {
      text: { en: "Nobody shares the GPU: see what one seat does to the queue.", th: "ไม่ให้ใครแบ่ง GPU ลองดูว่าที่นั่งเดียวทำให้คิวเป็นยังไง", zh: "谁也不共享 GPU：看看只有一个座位时队伍会怎样。" },
      hint: { en: "Move the seats to 1.", th: "ลดที่นั่งเหลือ 1", zh: "把座位调到 1。" },
      after: { en: "Each person gets the fastest stream possible, after the longest wait possible.", th: "แต่ละคนได้ความเร็วสูงสุด หลังจากรอนานที่สุด", zh: "每个人都得到最快的输出，但要先经历最长的等待。" },
      check: () => st.seats === 1,
    },
  ]);

  Coach.attach($("#mode").closest(".control"), {
    en: "Start here: refill seats right away and watch the grey gaps.",
    th: "เริ่มตรงนี้ ลองเติมที่นั่งทันที แล้วดูช่องว่างสีเทา",
    zh: "从这里开始：改成立刻补位，看看灰色空档。",
  }, $("#serveBench"));

  Predict.create($("#guess"), "serving", {
    q: { en: "One GPU writes 47 tokens per second for one person. You let 8 people share it. About how fast does each of them see text?", th: "GPU ตัวหนึ่งเขียนได้ 47 token ต่อวินาทีให้คนเดียว ถ้าให้ 8 คนใช้พร้อมกัน แต่ละคนจะเห็นข้อความเร็วประมาณเท่าไหร่", zh: "一块 GPU 给一个人写，每秒 47 个 token。让 8 个人共用，每个人看到的速度大约是多少？" },
    options: [{ en: "6 tokens per second", th: "6 token ต่อวินาที", zh: "每秒 6 个 token" }, { en: "20 tokens per second", th: "20 token ต่อวินาที", zh: "每秒 20 个 token" }, { en: "34 tokens per second", th: "34 token ต่อวินาที", zh: "每秒 34 个 token" }],
    answer: 2,
    why: { en: "Most of a step is reading the weights, and that is shared. In this simulation a step grows from 21 to 30 ms, not eight times. Eight people at 34 is about 270 tokens per second together.", th: "เวลาส่วนใหญ่ของหนึ่งรอบคือการอ่านน้ำหนัก ซึ่งใช้ร่วมกันได้ ในการจำลองนี้หนึ่งรอบยาวจาก 21 เป็น 30 ms ไม่ใช่แปดเท่า แปดคนที่ 34 รวมกันได้ราว 270 token ต่อวินาที", zh: "一步的大部分时间在读权重，而这是共享的。在这个模拟里，一步从 21 毫秒变成 30 毫秒，而不是八倍。八个人各 34，合计约每秒 270 个 token。" },
  });

  show();
})();
