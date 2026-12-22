// Lesson 01: the sampler bench.
(function () {
  "use strict";
  const S = window.SCENARIOS;
  const el = {
    scenario: $("#scenario"), temp: $("#temp"), topk: $("#topk"), topp: $("#topp"),
    tempOut: $("#tempOut"), topkOut: $("#topkOut"), toppOut: $("#toppOut"),
    chart: $("#chart"), note: $("#scenarioNote"), formula: $("#formula"),
    kept: $("#rKept"), top: $("#rTop"), ent: $("#rEnt"),
    sampleBtn: $("#sampleBtn"), resetBtn: $("#resetBtn"), sampleNote: $("#sampleNote"),
  };

  let counts = null;   // last "sample 200 times" result, cleared when a knob moves
  let seed = 7;

  S.forEach((s, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = "\u201C" + s.prompt + " \u2026\u201D";
    el.scenario.appendChild(o);
  });

  function state() {
    return {
      s: S[+el.scenario.value],
      temperature: +el.temp.value,
      topK: +el.topk.value,
      topP: +el.topp.value,
    };
  }

  // show a leading space as a faint dot so " the" and "the" look different
  function tokenLabel(tok) {
    return tok.startsWith(" ") ? "\u00B7" + tok.slice(1) : tok;
  }

  function pct(x) {
    if (x === 0) return "0%";
    if (x < 0.001) return "<0.1%";
    return (x * 100).toFixed(x < 0.1 ? 1 : 0) + "%";
  }

  function render() {
    const st = state();
    const { before, keep, after } = LK.samplingPipeline(st.s.logits, st);

    el.tempOut.textContent = st.temperature.toFixed(2);
    el.topkOut.textContent = st.topK === 0 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topK;
    el.toppOut.textContent = st.topP >= 1 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topP.toFixed(2);
    el.note.textContent = t(st.s.note);

    // rows stay in logit order so nothing jumps around while you drag
    const rows = st.s.tokens.map((tok, i) => ({ tok, i })).sort((a, b) => st.s.logits[b.i] - st.s.logits[a.i]);

    const W = el.chart.clientWidth || 700;
    const narrow = W < 520;
    const rowH = 28, top = 6, labelW = Math.min(150, W * (narrow ? 0.25 : 0.28)), numW = counts ? (narrow ? 92 : 112) : (narrow ? 52 : 70);
    const barW = Math.max(60, W - labelW - numW - 10);
    const H = top + rows.length * rowH + 4;
    el.chart.setAttribute("viewBox", "0 0 " + W + " " + H);
    el.chart.setAttribute("height", H);
    el.chart.replaceChildren();

    const maxCount = counts ? Math.max(...counts) : 0;

    rows.forEach((r, k) => {
      const y = top + k * rowH;
      const alive = keep[r.i];
      const g = svg("g", { opacity: alive ? 1 : 0.45 });
      g.appendChild(svg("text", { x: labelW - 8, y: y + 18, "text-anchor": "end", "font-size": 14,
        "text-decoration": alive ? "none" : "line-through", class: alive ? "" : "muted" }, tokenLabel(r.tok)));
      // track
      g.appendChild(svg("rect", { x: labelW, y: y + 5, width: barW, height: rowH - 10, rx: 3, fill: "var(--ghost)" }));
      // final probability (solid)
      g.appendChild(svg("rect", { x: labelW, y: y + 5, width: Math.max(0, after[r.i] * barW), height: rowH - 10, rx: 3,
        fill: "var(--accent)" }));
      // probability after temperature but before top-k / top-p (dashed outline)
      if (Math.abs(after[r.i] - before[r.i]) > 1e-9) {
        g.appendChild(svg("rect", { x: labelW, y: y + 5, width: Math.max(0, before[r.i] * barW), height: rowH - 10, rx: 3,
          fill: "none", stroke: "var(--muted)", "stroke-dasharray": "3 3" }));
      }
      if (counts && counts[r.i] > 0) {
        // tick marks for how often this token came out of the sampler
        const w = (counts[r.i] / maxCount) * Math.min(80, barW * 0.25);
        g.appendChild(svg("rect", { x: labelW + barW - w, y: y + rowH - 7, width: w, height: 3, fill: "var(--blue)" }));
      }
      g.appendChild(svg("text", { x: labelW + barW + 10, y: y + 18, "font-size": 13 },
        alive ? pct(after[r.i]) : t({ en: "cut", th: "ตัด", zh: "剔除" })));
      if (counts) {
        g.appendChild(svg("text", { x: W - 4, y: y + 18, "font-size": 12, "text-anchor": "end", fill: "var(--blue)" },
          counts[r.i] + "\u00D7"));
      }
      el.chart.appendChild(g);
    });

    const keptN = keep.filter(Boolean).length;
    const topIdx = LK.order(after)[0];
    el.kept.textContent = keptN + " / " + keep.length;
    el.top.textContent = pct(after[topIdx]);
    el.ent.textContent = LK.entropyBits(after).toFixed(2) + " bits";

    // the formula with this prompt's top logit plugged in
    const z = st.s.logits[rows[0].i];
    el.formula.innerHTML =
      "p(" + escapeHtml(tokenLabel(rows[0].tok)) + ") = exp(" + z + " / <span class=hl>" + st.temperature.toFixed(2) +
      "</span>) / \u03A3 exp(z\u1D62 / <span class=hl>" + st.temperature.toFixed(2) + "</span>) = " + pct(before[rows[0].i]) +
      " &nbsp;\u2192&nbsp; " + t({ en: "after top-k / top-p: ", th: "หลัง top-k / top-p: ", zh: "经过 top-k / top-p 后：" }) + pct(after[rows[0].i]);

    if (!counts) el.sampleNote.textContent = "";
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function sample() {
    const st = state();
    const { after } = LK.samplingPipeline(st.s.logits, st);
    const rand = LK.rng(seed++);
    counts = after.map(() => 0);
    for (let n = 0; n < 200; n++) counts[LK.sampleIndex(after, rand())]++;
    const distinct = counts.filter((c) => c > 0).length;
    render();
    el.sampleNote.textContent = t({
      en: distinct + " different tokens came out of 200 draws (blue ticks).",
      th: "สุ่ม 200 ครั้ง ได้ token ไม่ซ้ำกัน " + distinct + " แบบ (ขีดสีฟ้า)",
      zh: "200 次采样中出现了 " + distinct + " 种不同的 token（蓝色短线）。",
    });
  }

  function knobMoved() { counts = null; render(); }

  [el.temp, el.topk, el.topp].forEach((i) => i.addEventListener("input", knobMoved));
  el.scenario.addEventListener("change", knobMoved);
  el.sampleBtn.addEventListener("click", sample);
  el.resetBtn.addEventListener("click", () => {
    el.temp.value = 1; el.topk.value = 0; el.topp.value = 1; knobMoved();
  });
  document.addEventListener("langchange", render);
  window.addEventListener("resize", render);
  render();
})();
