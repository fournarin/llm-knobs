// Lesson 08: the three meaning numbers as directions. Every chunk is a point on a quarter
// dome, and so is the question. The nearer two points are, the smaller the angle between
// them, and the closer their cosine is to 1.
(function () {
  "use strict";
  const R = 3.1;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 7.6, fov: 30, camPos: [7.4, 6.2, 8.4], target: [1.25, 1.15, 1.1],
      bloom: { strength: 0.7, radius: 0.55, threshold: 0.2 }, autoRotate: 0.03, parallax: 0.6, environment: false,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx, dot = Scene3D.softDot(THREE), add = THREE.AdditiveBlending;
    Scene3D.backdrop(ctx, { nodes: 260, spread: [28, 14], z: [-7, -17], seed: 88, near: false, y: 0.3 });

    // meaning [paying, faults, time] sits on the axes x, y, z
    const at = (v) => { const p = new THREE.Vector3(v[0], v[1], v[2]); return p.normalize().multiplyScalar(R); };
    const line = (pts, color, opacity) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: add })); scene.add(l); return l; };
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI / 2, up = [], round = [];
      for (let j = 0; j <= 32; j++) {
        const b = (j / 32) * Math.PI / 2;
        up.push(new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)).multiplyScalar(R));
        round.push(new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)).multiplyScalar(R));
      }
      line(up, 0x4a72e0, 0.28); line(round, 0x4a72e0, 0.28);
    }
    const ends = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => { const p = at(v).multiplyScalar(1.12); line([new THREE.Vector3(), p], 0x9fb4ff, 0.65); return p; });

    const AXES = [{ en: "paying", th: "เรื่องเงิน", zh: "付款" }, { en: "faults", th: "ของเสีย", zh: "故障" }, { en: "time", th: "เวลา", zh: "时间" }];
    const tag = (cls) => { const el = document.createElement("div"); el.className = "tag " + (cls || ""); host.appendChild(el); return el; };
    const axisTags = AXES.map(() => tag("dim")), ask = tag(), marks = [];
    let group = null, qAt = new THREE.Vector3(0, R, 0), qGoal = qAt.clone(), arrow = null, threads = [];

    const place = (el, p, up) => {
      const s = ctx.toScreen(p), W = host.clientWidth, w = el.offsetWidth;
      el.style.left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, s.x)) + "px"; el.style.top = Math.max(14, s.y - (up || 0)) + "px";
    };
    ctx.onFrame((dt, time) => {
      qAt.lerp(qGoal, Math.min(1, dt * 5)).normalize().multiplyScalar(R);
      if (arrow) { const a = arrow.geometry.attributes.position; a.setXYZ(1, qAt.x, qAt.y, qAt.z); a.needsUpdate = true; head.position.copy(qAt); }
      threads.forEach((l, i) => { l.material.opacity = 0.55 + 0.3 * Math.sin(time * 3 - i); const a = l.geometry.attributes.position; a.setXYZ(0, qAt.x, qAt.y, qAt.z); a.needsUpdate = true; });
      axisTags.forEach((el, i) => place(el, ends[i], i === 1 ? 14 : -14));
      place(ask, qAt, 22);
      marks.forEach((m) => { if (m.el.style.display !== "none") place(m.el, m.p, -17); });
    });
    const sprite = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, depthWrite: false, blending: add })); s.scale.setScalar(size); return s; };
    const head = sprite(0xff8a4c, 0.62); scene.add(head);
    arrow = line([new THREE.Vector3(), qAt.clone()], 0xff8a4c, 0.95);

    // d: { r: the search result, how, sentences, sections }
    function update(d) {
      if (group) scene.remove(group);
      threads.forEach((l) => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); });
      group = new THREE.Group(); scene.add(group); threads = [];
      const r = d.r;
      qGoal = at(r.q.v);
      r.chunks.forEach((c, i) => {
        const rank = r.top.indexOf(i), s = sprite(rank >= 0 ? 0xffffff : 0x6f9cff, rank >= 0 ? 0.5 : 0.34);
        s.position.copy(at(c.v)); group.add(s);
        if (rank >= 0) threads.push(line([qAt.clone(), s.position.clone()], 0xffb48a, 0.8));
      });
      while (marks.length < 6) marks.push({ el: tag(), p: new THREE.Vector3() });
      // chunks that share a spot get one label: "1 · 2"
      const spots = [];
      r.top.forEach((i, n) => { const p = at(r.chunks[i].v), near = spots.find((s) => s.p.distanceTo(p) < 0.3); if (near) near.n.push(n + 1); else spots.push({ p, n: [n + 1] }); });
      marks.forEach((m, i) => { const s = spots[i]; m.el.style.display = s ? "" : "none"; if (s) { m.p.copy(s.p); m.el.textContent = s.n.join(" · "); } });
      axisTags.forEach((el, i) => { el.textContent = t(AXES[i]); });
      ask.textContent = t({ en: "question", th: "คำถาม", zh: "问题" });
    }
    return { update };
  }

  window.Meaning3D = { create };
})();
