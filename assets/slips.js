// Word slips: a chance drawn as paper you can count. 46% is 46 slips out of 100.
//   Slips.grid(el, tokens, probs)   fills a 10 x 10 sheet, returns whose slip each one is
//   Slips.bowl(svg, tokens, probs)  the glass bowl on the home page
(function () {
  "use strict";
  // paper colours, one per word, dark text readable on all of them
  const COLOURS = ["#ffe46b", "#ff9d8a", "#9fe0ff", "#ffc1e3", "#b9f0c0", "#ffbe5c", "#d3c4ff", "#ffffff", "#8fd3c8", "#f7a8c4", "#d6e36a", "#c9d0e3"];
  const INK = "#17213f";

  const word = (token) => (token === "\n" ? "\u21B5" : token.trim());

  function grid(el, tokens, probs) {
    const counts = LK.slipCounts(probs, 100);
    const owners = LK.order(probs).flatMap((i) => Array(counts[i]).fill(i));
    while (el.children.length < 100) el.appendChild(document.createElement("span"));
    owners.forEach((i, at) => {
      const slip = el.children[at];
      slip.className = "";
      slip.style.background = COLOURS[i % COLOURS.length];
      slip.textContent = word(tokens[i]);
    });
    return owners;
  }

  function bowl(el, tokens, probs) {
    const rand = LK.rng(7);
    const GLASS = "M150 176C40 220 30 420 170 468H390C530 420 520 220 410 176Z";
    const slip = (x, y, turn, i, size) => {
      const g = svg("g", { transform: "translate(" + x + " " + y + ") rotate(" + turn + ") scale(" + (size || 1) + ")" });
      g.append(
        svg("path", { d: "M-44-17H44V17H-44Z", fill: COLOURS[i % COLOURS.length] }),
        svg("path", { d: "M-44 10H44V17H-44Z", fill: INK, opacity: 0.12 }),
        svg("text", { y: 5, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: INK }, word(tokens[i])));
      return g;
    };
    const clip = svg("clipPath", { id: "bowlGlass" });
    clip.appendChild(svg("path", { d: GLASS }));
    const inside = svg("g", { "clip-path": "url(#bowlGlass)" });
    const pile = LK.slipCounts(probs, 90).flatMap((n, i) => Array(n).fill(i));
    for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; }
    pile.forEach((i, at) => inside.appendChild(slip(70 + rand() * 420, 280 + (at / pile.length) * 185, rand() * 110 - 55, i)));
    inside.appendChild(svg("path", { d: "M410 176C520 220 530 420 390 468H330C470 410 460 230 360 176Z", fill: INK, opacity: 0.2 }));
    el.replaceChildren(
      clip,
      svg("ellipse", { cx: 290, cy: 474, rx: 190, ry: 14, fill: "#0d1c63" }),
      svg("path", { d: GLASS, fill: "#4a68dc" }),
      inside,
      svg("path", { d: "M104 250C78 310 92 380 124 416", fill: "none", stroke: "#fff", "stroke-width": 9, "stroke-linecap": "round", opacity: 0.75 }),
      svg("ellipse", { cx: 280, cy: 176, rx: 132, ry: 20, fill: "#1b3296", stroke: "#c9d5ff", "stroke-width": 7 }),
      slip(292, 84, -9, LK.order(probs)[0], 1.9));
  }

  // the prompt written in the reader's own language
  function scenario() {
    const lang = document.documentElement.getAttribute("data-lang");
    return Math.max(0, window.SCENARIOS.findIndex((s) => s.lang === lang));
  }

  window.Slips = { COLOURS, word, grid, scenario };

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById("bowl");
    if (!el) return;
    const paint = () => { const s = window.SCENARIOS[scenario()]; bowl(el, s.tokens, LK.softmax(s.logits, 1)); };
    document.addEventListener("langchange", paint); paint();
  });
})();
