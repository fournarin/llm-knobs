// Lesson 09: a hundred jobs as threads. Each runs from left to right and drops, red,
// at the first step that goes wrong.
(function () {
  "use strict";
  const X0 = -4.4, X1 = 4.4, JOBS = 100;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 10, fov: 30, camPos: [2.6, 3.6, 12], target: [0, -0.05, 0],
      bloom: { strength: 0.4, radius: 0.45, threshold: 0.35 }, autoRotate: 0.02, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    Scene3D.backdrop(ctx, { nodes: 260, spread: [28, 14], z: [-7, -17], seed: 91, near: false, y: 0.4 });
    let group = null, runs = [], clock = 0, key = "";
    const dot = Scene3D.softDot(THREE), v = new THREE.Vector3();
    const tag = (cls) => { const el = document.createElement("div"); el.className = "tag " + (cls || ""); host.appendChild(el); return el; };
    const start = tag("dim"), end = tag();

    ctx.onFrame((dt) => {
      clock = ctx.reduced ? 1 : Math.min(1, clock + dt / 3.2);
      runs.forEach((r) => {
        const at = Math.min(r.pts.length - 1, Math.floor(clock * r.full));
        r.line.geometry.setDrawRange(0, at + 1);
        r.dot.position.copy(r.pts[at]);
        r.dot.material.opacity = r.fail && at === r.pts.length - 1 ? 0.35 : 0.95;
      });
      [[start, X0], [end, X1]].forEach(([el, x]) => {
        const s = ctx.toScreen(v.set(x, 1.75, 0)), w = el.offsetWidth;
        el.style.left = Math.max(w / 2 + 6, Math.min(host.clientWidth - w / 2 - 6, s.x)) + "px"; el.style.top = Math.max(14, s.y) + "px";
      });
    });

    // o: { steps, chance: chance that one step goes right, texts }
    function update(o) {
      const k = o.steps + "|" + o.chance;
      if (k !== key) {
        key = k; clock = 0;
        if (group) { scene.remove(group); runs.forEach((r) => { r.line.geometry.dispose(); r.line.material.dispose(); r.dot.material.dispose(); }); }
        group = new THREE.Group(); scene.add(group);
        const rnd = LK.rng(9), SUB = 6;
        runs = [];
        for (let i = 0; i < JOBS; i++) {
          const lane = ((i % 25) - 12) * 0.17, level = Math.floor(i / 25) * 0.42 - 0.2, wob = rnd() * 6.283;
          let fail = 0;
          for (let s = 1; s <= o.steps; s++) if (rnd() > o.chance && !fail) fail = s;
          const pts = [], total = o.steps * SUB, stop = fail ? fail * SUB : total;
          const place = (q) => new THREE.Vector3(X0 + (q / total) * (X1 - X0), level + Math.sin(q / total * 7 + wob) * 0.09, lane + Math.cos(q / total * 5 + wob) * 0.05);
          for (let q = 0; q <= stop; q++) pts.push(place(q));
          if (fail) for (let q = 1; q <= 14; q++) { const p = place(stop + q * total / 200); p.y -= Math.pow(q / 14, 2) * (1.4 + level); pts.push(p); }
          const color = fail ? 0xff3040 : 0xff6b2c;
          const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: fail ? 0.42 : 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
          const spot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: fail ? 0xff4b55 : 0xff9450, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          spot.scale.setScalar(fail ? 0.16 : 0.19);
          group.add(line, spot);
          runs.push({ line, dot: spot, pts, fail, full: total + 14 });
        }
      }
      const ok = runs.filter((r) => !r.fail).length;
      start.textContent = t({ en: "100 jobs start", th: "เริ่ม 100 งาน", zh: "100 次任务出发" });
      end.textContent = t({ en: ok + " arrive", th: "ถึงปลายทาง " + ok, zh: ok + " 次到达" });
    }
    return { update };
  }

  window.Runs3D = { create };
})();
