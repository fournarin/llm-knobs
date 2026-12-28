// Lesson 14: three ways to find the ten closest of 1,000 points. Every search here really runs.
(function () {
  "use strict";

  const N = 1000, K = 10, GROUPS = 30, ASKS = 12;
  const DEF = { how: "groups", effort: 1, ask: 5 };
  const st = Object.assign({}, DEF);
  let now = null;

  // 14 loose clouds of points, always the same ones
  const mids = LK.normals(3 * 14, 1.5, 5), jig = LK.normals(3 * N, 0.42, 6), dice = LK.rng(7);
  const pts = Array.from({ length: N }, (_, i) => { const c = Math.floor(dice() * 14); return [0, 1, 2].map((a) => mids[c * 3 + a] * (a === 1 ? 0.55 : 1) + jig[i * 3 + a]); });
  const asks = Array.from({ length: ASKS }, (_, i) => { const p = pts[Math.floor(dice() * N)], n = LK.normals(3, 0.5, 100 + i); return p.map((v, a) => v + n[a]); });
  const all = pts.map((_, i) => i), truth = asks.map((q) => LK.nearestFew(all, pts, q, K));

  // an index is built the first time it is needed
  const built = {}, curves = {};
  const need = (k) => built[k] || (built[k] = k === "graph" ? LK.linkPoints(pts, 5, 1, 4) : LK.groupPoints(pts, GROUPS, 3));
  const search = (how, q, effort) =>
    how === "all" ? { found: LK.nearestFew(all, pts, q, K), seen: all, compared: N }
      : how === "groups" ? LK.searchGroups(need(how), pts, q, effort, K) : LK.searchGraph(need(how), pts, q, K - 1 + effort, K);
  const hits = (r, i) => r.found.filter((x) => truth[i].includes(x)).length;
  const curve = (how) => curves[how] || (curves[how] = [1, 2, 3, 4, 5, 7, 10, 15, 20, 30].map((e) => {
    let f = 0, c = 0; asks.forEach((q, i) => { const r = search(how, q, e); f += hits(r, i); c += r.compared; });
    return { e, recall: f / ASKS / K, cost: c / ASKS };
  }));

  const cloud = window.Cloud3D && $("#cloud3d") ? Cloud3D.create($("#cloud3d"), pts) : null;

  function draw() {
    const i = st.ask - 1, r = search(st.how, asks[i], st.effort);
    now = Object.assign(r, { hits: hits(r, i), missed: truth[i].filter((x) => !r.found.includes(x)) });
    $("#tFound").textContent = now.hits + " / 10";
    $("#tSeen").textContent = r.compared.toLocaleString("en");
    $("#tShare").textContent = (r.compared / N * 100).toFixed(1).replace(".0", "") + "%";
    $("#effort").disabled = st.how === "all";
    $("#effortOut").textContent = st.how === "all" ? "–" : st.how === "groups"
      ? t({ en: "open " + st.effort + " of " + GROUPS, th: "เปิด " + st.effort + " จาก " + GROUPS, zh: "打开 " + st.effort + " / " + GROUPS })
      : t({ en: "keep " + (K - 1 + st.effort), th: "จดไว้ " + (K - 1 + st.effort), zh: "保留 " + (K - 1 + st.effort) });
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = t({ en: "recall", th: "recall", zh: "召回率" }) + " = " + now.hits + " / 10 = " + now.hits * 10 + "%";
    if (cloud) cloud.update({ q: asks[i], seen: r.seen, found: r.found, missed: now.missed, steps: r.steps || [] });
    chart();
  }

  function note() {
    if (st.how === "all") return t({ en: "Every point is compared, so nothing can be missed. With a million points this would be a million distances per question.", th: "เทียบทุกจุด จึงไม่มีทางพลาด แต่ถ้ามีล้านจุดก็ต้องคำนวณล้านครั้งต่อหนึ่งคำถาม", zh: "每个点都比较，所以不会漏。但如果有一百万个点，每个问题就要算一百万次距离。" });
    const miss = 10 - now.hits;
    if (!miss) return t({ en: "All ten found, after skipping " + (N - now.seen.length) + " points.", th: "เจอครบสิบจุด โดยข้ามไป " + (N - now.seen.length) + " จุด", zh: "十个全部找到，跳过了 " + (N - now.seen.length) + " 个点。" });
    return t({ en: miss + " of the ten closest " + (miss > 1 ? "were" : "was") + " never looked at.", th: "มี " + miss + " จากสิบจุดที่ใกล้สุดไม่ถูกตรวจเลย", zh: "最近的十个里有 " + miss + " 个从没被看过。" });
  }

  function chart() {
    if (st.how !== "all") curve(st.how);
    const el = $("#curve"), W = el.clientWidth || 700, H = 190, L = 44, R = 14, B = 40, T0 = 14, lo = 50;
    const x = (c) => L + (W - L - R) * Math.log(c / 40) / Math.log(N / 40), y = (v) => T0 + (H - T0 - B) * (100 - Math.max(lo, v)) / (100 - lo);
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    [50, 75, 100].forEach((v) => {
      el.appendChild(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: "var(--ghost)" }));
      el.appendChild(svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11, class: "muted" }, v + "%"));
    });
    [50, 100, 200, 500, 1000].forEach((c) => el.appendChild(svg("text", { x: x(c), y: H - B + 18, "text-anchor": c === 1000 ? "end" : "middle", "font-size": 11, class: "muted" }, c.toLocaleString("en"))));
    el.appendChild(svg("text", { x: W - R, y: H - 4, "text-anchor": "end", "font-size": 11.5, class: "muted" }, t({ en: "distances worked out", th: "จำนวนครั้งที่คำนวณระยะ", zh: "计算距离的次数" })));
    Object.keys(curves).forEach((k) => {
      const c = curves[k], on = k === st.how, col = on ? "var(--accent)" : "#6f86b8";
      el.appendChild(svg("path", { d: "M" + c.map((p) => x(p.cost).toFixed(1) + " " + y(p.recall * 100).toFixed(1)).join("L"), fill: "none", stroke: col, "stroke-width": 2, opacity: on ? 1 : 0.7 }));
      c.forEach((p) => el.appendChild(svg("circle", { cx: x(p.cost), cy: y(p.recall * 100), r: 3, fill: col })));
      const a = c[0], name = k === "graph" ? t({ en: "graph", th: "กราฟ", zh: "图" }) : t({ en: "groups", th: "กลุ่ม", zh: "分组" });
      el.appendChild(svg("text", { x: x(a.cost) + 8, y: y(a.recall * 100) + (a.recall > 0.9 ? 18 : 14), "font-size": 12, fill: col }, name));
    });
    if (st.how === "all") el.appendChild(svg("circle", { cx: x(N), cy: y(100), r: 6, fill: "var(--accent)" }));
    else {
      let f = 0, c = 0; asks.forEach((q, i) => { const r = search(st.how, q, st.effort); f += hits(r, i); c += r.compared; });
      now.avg = f / ASKS / K; now.avgCost = c / ASKS;
      el.appendChild(svg("circle", { cx: x(now.avgCost), cy: y(now.avg * 100), r: 6.5, fill: "none", stroke: "var(--ink)", "stroke-width": 2 }));
    }
    el.setAttribute("aria-label", st.how === "all" ? "100%" : Math.round(now.avg * 100) + "%, " + Math.round(now.avgCost));
  }

  const show = Knobs.bind(st, DEF, { how: {}, ask: { out: (v) => v + " / " + ASKS }, effort: {} }, draw);

  show();
})();
