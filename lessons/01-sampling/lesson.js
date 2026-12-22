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
  let rows = [];       // DOM rows for the current prompt, reused so widths can animate

  S.forEach((s, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = "\u201C" + s.prompt + " \u2026\u201D";
    el.scenario.appendChild(o);
  });

  function state() {
    return { s: S[+el.scenario.value], temperature: +el.temp.value, topK: +el.topk.value, topP: +el.topp.value };
  }

  function pct(x) {
    if (x === 0) return "0%";
    if (x < 0.001) return "<0.1%";
    return (x * 100).toFixed(x < 0.1 ? 1 : 0) + "%";
  }

  // one row per candidate token, in logit order so nothing jumps while you drag
  function buildRows(s) {
    el.chart.replaceChildren();
    const order = s.tokens.map((tok, i) => i).sort((a, b) => s.logits[b] - s.logits[a]);
    rows = order.map((i) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      const tok = document.createElement("div");
      tok.className = "tok";
      const t0 = s.tokens[i];
      if (t0.startsWith(" ")) {           // show a leading space as a faint dot
        const sp = document.createElement("span"); sp.className = "sp"; sp.textContent = "\u00B7";
        tok.append(sp, document.createTextNode(t0.slice(1)));
      } else tok.textContent = t0;
      tok.title = JSON.stringify(t0);
      const track = document.createElement("div"); track.className = "bar-track";
      const fill = document.createElement("div"); fill.className = "bar-fill";
      const before = document.createElement("div"); before.className = "bar-before";
      const sampled = document.createElement("div"); sampled.className = "bar-sampled";
      track.append(fill, before, sampled);
      const p = document.createElement("div"); p.className = "pct";
      const c = document.createElement("div"); c.className = "cnt";
      row.append(tok, track, p, c);
      el.chart.appendChild(row);
      return { i, row, fill, before, sampled, p, c };
    });
  }

  function render() {
    const st = state();
    const { before, keep, after } = LK.samplingPipeline(st.s.logits, st);

    el.tempOut.textContent = st.temperature.toFixed(2);
    el.topkOut.textContent = st.topK === 0 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topK;
    el.toppOut.textContent = st.topP >= 1 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topP.toFixed(2);
    el.note.textContent = t(st.s.note);

    const maxCount = counts ? Math.max(...counts) : 0;
    rows.forEach((r) => {
      const alive = keep[r.i];
      r.row.classList.toggle("cut", !alive);
      r.fill.style.width = (after[r.i] * 100).toFixed(3) + "%";
      const changed = Math.abs(after[r.i] - before[r.i]) > 1e-9;
      r.before.classList.toggle("on", changed && before[r.i] > 0.002);
      r.before.style.left = "calc(" + (before[r.i] * 100).toFixed(3) + "% - 1px)";
      r.sampled.style.width = counts ? ((counts[r.i] / maxCount) * 100).toFixed(1) + "%" : "0";
      r.p.textContent = alive ? pct(after[r.i]) : t({ en: "cut", th: "ตัด", zh: "剔除" });
      r.c.textContent = counts ? counts[r.i] + "\u00D7" : "";
    });

    const keptN = keep.filter(Boolean).length;
    const topIdx = LK.order(after)[0];
    el.kept.textContent = keptN + " / " + keep.length;
    el.top.textContent = pct(after[topIdx]);
    el.ent.textContent = LK.entropyBits(after).toFixed(2) + " bits";

    // the formula with this prompt's top logit plugged in
    const first = rows[0].i, z = st.s.logits[first];
    const label = st.s.tokens[first].trim();
    el.formula.innerHTML =
      "p(" + escapeHtml(label) + ") = exp(" + z + " / <span class=hl>" + st.temperature.toFixed(2) +
      "</span>) / \u03A3 exp(z\u1D62 / <span class=hl>" + st.temperature.toFixed(2) + "</span>) = " + pct(before[first]) +
      " &nbsp;\u2192&nbsp; " + t({ en: "after top-k / top-p: ", th: "หลัง top-k / top-p: ", zh: "经过 top-k / top-p 后：" }) + pct(after[first]);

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
      en: distinct + " different tokens came out of 200 draws.",
      th: "สุ่ม 200 ครั้ง ได้ token ไม่ซ้ำกัน " + distinct + " แบบ",
      zh: "200 次采样中出现了 " + distinct + " 种不同的 token。",
    });
  }

  function knobMoved() { counts = null; render(); }

  [el.temp, el.topk, el.topp].forEach((i) => i.addEventListener("input", knobMoved));
  el.scenario.addEventListener("change", () => { counts = null; buildRows(state().s); render(); });
  el.sampleBtn.addEventListener("click", sample);
  el.resetBtn.addEventListener("click", () => {
    el.temp.value = 1; el.topk.value = 0; el.topp.value = 1; syncSliders(); knobMoved();
  });
  document.addEventListener("langchange", render);
  buildRows(state().s);
  render();
})();
