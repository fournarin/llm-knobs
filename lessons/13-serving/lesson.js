// Lesson 13: 24 questions arrive at one GPU. The chart shows which seat worked on which one, and who waited.
(function () {
  "use strict";

  const N = 24, BASE = 20, PER = 1.2;
  const DEF = { mode: "static", seats: 4, rate: 4, len: "mix" };
  const st = Object.assign({}, DEF);
  let now = null;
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
      if (w > 22 && row > 20) el.appendChild(svg("text", { x: x(p.start) + w / 2, y: y + 14, "text-anchor": "middle", "font-size": 11, fill: "#1a0a02" }, p.out));
      const yq = mid + i * qr;
      if (p.start > p.at) el.appendChild(svg("rect", { x: x(p.at), y: yq, width: x(p.start) - x(p.at), height: 3, rx: 1.5, fill: "#3b4a6b" }));
      el.appendChild(svg("rect", { x: x(p.start), y: yq, width: w, height: 3, rx: 1.5, fill: "var(--accent)" }));
    });
    const step = [1, 2, 5, 10, 20, 40].find((s) => end / 1000 / s < (small ? 5 : 9));
    for (let s = 0; s * 1000 <= end; s += step) el.appendChild(svg("text", { x: x(s * 1000), y: H - 6, "font-size": 11, class: "muted", "text-anchor": s ? "middle" : "start" }, s + "s"));
    el.setAttribute("aria-label", note());
  }

  const show = Knobs.bind(st, DEF, { mode: {}, len: {}, seats: {}, rate: {} }, draw);

  show();
})();
