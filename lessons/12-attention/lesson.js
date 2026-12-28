// Lesson 12: one word looks back at a sentence. The scores are set by hand, the rest is the real formula.
(function () {
  "use strict";

  const WORDS = ["The", "cat", "did", "not", "cross", "the", "street", "because", "it", "was"];
  // (living, place): what each word offers, and what it asks for
  const KEY = { cat: [2, 0], street: [0, 2], it: [0.8, 0.8], tired: [1, 0], wide: [0, 1] };
  const ASK = { tired: [2, 0], wide: [0, 2], it: [1.4, 1.4], cross: [1, 1], was: [0.7, 0.7], because: [0.5, 0.5] };
  const DEF = { end: "tired", word: "10", head: "who", scale: 40, mask: "on" };
  const st = Object.assign({}, DEF);
  let now = null;
  const a3d = window.Arcs3D && $("#arcs3d") ? Arcs3D.create($("#arcs3d")) : null;
  const scaleOf = (v) => Math.round(0.25 * Math.pow(16, v / 50) * 100) / 100 / 2.3;      // middle of the slider is close to 1
  const pct = (x) => (x * 100).toFixed(x > 0 && x < 0.0995 ? 1 : 0) + "%";
  const sentence = () => WORDS.concat(st.end);
  const line = $("#line");

  function scoresFor(words, at) {
    return words.map((w, j) => {
      if (st.head === "prev") return j === at - 1 ? 4 : 0;
      if (st.head === "same") return j !== at && w.toLowerCase() === words[at].toLowerCase() ? 4 : j === at ? 1 : 0;
      const q = ASK[words[at]] || [0, 0], k = KEY[w] || [0, 0];
      return q[0] * k[0] + q[1] * k[1];
    });
  }

  function draw() {
    const words = sentence(), at = +st.word, scale = scaleOf(st.scale), raw = scoresFor(words, at);
    const w = LK.attend(raw, at, { causal: st.mask === "on", scale });
    const top = w.indexOf(Math.max(...w));
    now = { words, at, w, top, topWord: words[top], weight: w[top], scale };
    $("#tTop").textContent = "“" + words[top] + "”";
    $("#tWeight").textContent = pct(w[top]);
    $("#tHidden").textContent = st.mask === "on" ? words.length - 1 - at : 0;
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = "softmax(" + scale.toFixed(2) + " × [" + raw.map((x) => +x.toFixed(1)).join(", ") + "])";
    line.replaceChildren(...words.map((x, i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = x;
      b.style.setProperty("--w", w[i].toFixed(3));
      b.className = (i === at ? "at" : "") + (st.mask === "on" && i > at ? " off" : "");
      b.setAttribute("aria-pressed", String(i === at));
      b.addEventListener("click", () => { st.word = String(i); show(); line.children[i].focus(); });
      return b;
    }));
    drawScores(words, raw.map((x) => x * scale), w);
    if (a3d) a3d.update({ words, at, w });
  }

  function note() {
    const me = "“" + now.words[now.at] + "”", you = "“" + now.topWord + "”";
    if (now.weight < 0.25) return t({
      en: me + " has no clear favourite. Its look is spread over many words.",
      th: me + " ไม่มีคำที่สนใจเป็นพิเศษ น้ำหนักกระจายไปหลายคำ",
      zh: me + "没有明显的偏好，注意力分散在许多词上。",
    });
    return t({
      en: me + " looks at " + you + " with " + pct(now.weight) + " of its attention.",
      th: me + " มองไปที่ " + you + " ด้วยน้ำหนัก " + pct(now.weight),
      zh: me + "把 " + pct(now.weight) + " 的注意力放在" + you + "上。",
    });
  }

  function drawScores(words, scores, w) {
    const el = $("#scores"), W = el.clientWidth || 700, small = W < 520, row = 24, padL = small ? 76 : 104, padR = 52, H = words.length * row + 22;
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: padL, y: 12, "font-size": 11.5, class: "muted" }, t({ en: "score, then its share", th: "คะแนน แล้วเป็นสัดส่วน", zh: "分数，以及所占份额" })));
    words.forEach((x, i) => {
      const y = 22 + i * row, hid = st.mask === "on" && i > now.at;
      el.appendChild(svg("text", { x: padL - 34, y: y + 14, "text-anchor": "end", "font-size": small ? 11.5 : 12.5, fill: i === now.at ? "#7fb0ff" : null, class: i === now.at ? null : "muted" }, x.length > 6 && small ? x.slice(0, 5) + "…" : x));
      el.appendChild(svg("text", { x: padL - 6, y: y + 14, "text-anchor": "end", "font-size": 11, class: "muted" }, hid ? "−∞" : scores[i].toFixed(1)));
      el.appendChild(svg("rect", { x: padL, y: y + 3, width: W - padL - padR, height: 15, rx: 4, fill: "var(--ghost)" }));
      if (w[i] > 0.001) el.appendChild(svg("rect", { x: padL, y: y + 3, width: Math.max(2, (W - padL - padR) * w[i]), height: 15, rx: 4, fill: "var(--accent)" }));
      el.appendChild(svg("text", { x: W, y: y + 14, "text-anchor": "end", "font-size": 12, class: w[i] > 0.1 ? null : "muted" }, pct(w[i])));
    });
    el.setAttribute("aria-label", t({ en: "Most of the weight: ", th: "น้ำหนักมากสุด: ", zh: "权重最高：" }) + words.map((x, i) => [x, w[i]]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x, v]) => x + " " + pct(v)).join(", "));
  }

  const show = Knobs.bind(st, DEF, {
    end: {}, head: {}, mask: {}, scale: { out: (v) => scaleOf(v).toFixed(2) },
    word: { options: WORDS.concat("…").map((x, i) => i < 10 ? { v: String(i), en: x, th: x, zh: x } : { v: "10", en: "the last word", th: "คำสุดท้าย", zh: "最后一个词" }) },
  }, draw);

  show();
})();
