// Figures that show the chances of the next word. A word keeps its colour in all of them.
(function () {
  "use strict";
  const COLOURS = ["#e6c478", "#d5917f", "#8fb0d0", "#9dbd96", "#dca97a", "#b3a3c9", "#93c4bd", "#d6cdb8", "#cf9fae", "#bcc184", "#a6b1be", "#c8c8c8"];
  const LINE = "var(--edge)";

  // A wheel whose slots are as wide as the chances. Click it, or press Enter, to spin.
  //   const paint = Figures.wheel(svgEl, () => ({ words, probs }), (i) => { ... })
  function wheel(el, get, landed) {
    el.setAttribute("viewBox", "0 0 440 400");
    const g = svg("g");
    el.append(g, svg("path", { d: "M212 2H228L220 26Z", fill: LINE }));
    let turn = 0, busy = false;
    const place = () => g.setAttribute("transform", "translate(220 206) rotate(" + turn + ")");
    function paint() {
      const { words, probs } = get();
      const at = (deg) => { const r = (deg - 90) * Math.PI / 180; return Math.cos(r) * 180 + " " + Math.sin(r) * 180; };
      let from = 0;
      g.replaceChildren();
      probs.forEach((p, i) => {
        const to = from + p * 360, mid = (from + to) / 2;
        g.append(svg("path", { d: "M0 0L" + at(from) + "A180 180 0 " + (p > 0.5 ? 1 : 0) + " 1 " + at(Math.min(to, from + 359.99)) + "Z", fill: COLOURS[i], stroke: LINE, "stroke-width": 1.5 }));
        if (p > 0.03) g.append(svg("text", { transform: "rotate(" + (mid - 90) + ") translate(168 5)", "text-anchor": "end", "font-size": p > 0.09 ? 19 : 14, fill: "#222" }, words[i].trim()));
        from = to;
      });
      g.append(svg("circle", { r: 13, fill: "var(--edge)", stroke: LINE, "stroke-width": 2 }));
      place();
    }
    function spin() {
      if (busy) return;
      busy = true;
      const { probs } = get(), i = LK.sampleIndex(probs, Math.random());
      const stop = (probs.slice(0, i).reduce((a, b) => a + b, 0) + probs[i] * (0.15 + Math.random() * 0.7)) * 360;
      const from = turn, to = turn + 1080 + ((360 - stop - turn % 360) + 720) % 360, start = performance.now();
      const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 2600;
      requestAnimationFrame(function step(now) {
        const k = Math.max(0, Math.min(1, (now - start) / ms));
        turn = from + (to - from) * (1 - (1 - k) ** 3); place();
        if (k < 1) requestAnimationFrame(step); else { busy = false; landed(i); }
      });
    }
    el.addEventListener("click", spin);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); spin(); } });
    paint();
    return paint;
  }

  // Upright bars. Dashed lines mark the chances in `before`.
  function bars(el, words, probs, before) {
    const w = el.clientWidth || 600, h = 290, left = 46, foot = 40, step = (w - left) / words.length, small = w < 520;
    const y = (v) => h - foot - v * (h - foot - 12);
    el.setAttribute("viewBox", "0 0 " + w + " " + h);
    el.style.height = h + "px";
    el.replaceChildren();
    for (let v = 0; v <= 100; v += 25) el.append(
      svg("path", { d: "M" + left + " " + y(v / 100) + "H" + w, stroke: "var(--line)" }),
      svg("text", { x: left - 7, y: y(v / 100) + 5, "text-anchor": "end", "font-size": 13, fill: "var(--soft)" }, v + "%"));
    words.forEach((word, i) => {
      const x = left + i * step + step * 0.18, wide = step * 0.64, edge = small && i === words.length - 1;
      el.append(
        svg("rect", { x, y: y(probs[i]), width: wide, height: h - foot - y(probs[i]), fill: COLOURS[i], stroke: LINE }),
        svg("path", { d: "M" + (x - 3) + " " + y(before[i]) + "h" + (wide + 6), stroke: "var(--ink)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }),
        svg("text", { x: edge ? w : x + wide / 2, y: h - foot + (small && i % 2 ? 35 : 18), "text-anchor": edge ? "end" : "middle", "font-size": small ? 12.5 : 14, fill: "var(--ink)" }, word.trim()));
    });
    el.append(svg("path", { d: "M" + left + " " + (h - foot) + "H" + w, stroke: "var(--ink)" }));
  }

  window.Figures = { COLOURS, wheel, bars };
})();
