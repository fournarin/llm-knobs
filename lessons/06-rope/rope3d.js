// Lesson 06: the rotation pairs as coils along the position axis.
// The key sits at the left end; position grows to the right. Each coil is
// one pair: its point turns around the axis by (distance x theta), so fast
// pairs wind tightly and slow pairs barely turn. Pairs that wind too fast to
// draw are shown as a glowing tube. The floor is lit up to the distance the
// model trained on; past it, a coil turns red wherever its angle is new.
(function () {
  "use strict";
  const X0 = -3.7, X1 = 3.7, MAX_SEG = 900;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 8.4, fov: 30, camPos: [1.6, 2.4, 10.2], target: [0, 0, 0],
      bloom: { strength: 0.85, radius: 0.6, threshold: 0.14 }, autoRotate: 0.025, parallax: 0.8,
      environment: false,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    const dot = Scene3D.softDot(THREE);
    Scene3D.backdrop(ctx, { nodes: 340, spread: [28, 14], z: [-7, -17], seed: 66, nearZ: [4, 7], y: 0.3 });

    // the position axis
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X0 - 0.2, 0, 0), new THREE.Vector3(X1 + 0.3, 0, 0)]),
      new THREE.LineBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })));

    // floor: lit where the model has trained, dim red past it
    const FLOOR_Y = -1.95;
    const seenFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 3.2), new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    seenFloor.rotation.x = -Math.PI / 2; seenFloor.position.y = FLOOR_Y; scene.add(seenFloor);
    const newFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 3.2), new THREE.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    newFloor.rotation.x = -Math.PI / 2; newFloor.position.y = FLOOR_Y; scene.add(newFloor);
    const grid = [];
    for (let z = -1.6; z <= 1.61; z += 0.4) grid.push(new THREE.Vector3(X0, FLOOR_Y, z), new THREE.Vector3(X1, FLOOR_Y, z));
    for (let x = X0; x <= X1 + 0.01; x += (X1 - X0) / 16) grid.push(new THREE.Vector3(x, FLOOR_Y, -1.6), new THREE.Vector3(x, FLOOR_Y, 1.6));
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grid), new THREE.LineBasicMaterial({ color: 0x2c3f7a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })));
    const edge = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, FLOOR_Y, -1.6), new THREE.Vector3(0, FLOOR_Y, 1.6), new THREE.Vector3(0, 1.8, 0)]),
      new THREE.LineBasicMaterial({ color: 0xff8080, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }));
    scene.add(edge);

    // coils, tubes and the key / query spokes, rebuilt on update
    let coils = null, tubes = [], spokes = null, heads = null;
    const coilMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
    const spokeMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const headMat = new THREE.PointsMaterial({ size: 0.22, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });

    const tag = (cls) => { const el = document.createElement("div"); el.className = "tag " + (cls || ""); host.appendChild(el); return el; };
    const tKey = tag("dim"), tQuery = tag(), tTrained = tag("over");
    let qx = 0, tx = 0;

    const cSeen = new THREE.Color(), cNew = new THREE.Color(0xff3b3b), c = new THREE.Color();
    const v = new THREE.Vector3();

    ctx.onFrame((dt, time) => {
      tubes.forEach((m, i) => { m.material.opacity = 0.028 + 0.01 * Math.sin(time * 3 + i); });
      const place = (el, p) => {
        const s = ctx.toScreen(p), W = host.clientWidth, w = el.offsetWidth;
        el.style.left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, s.x)) + "px"; el.style.top = Math.max(14, s.y) + "px";
      };
      place(tKey, v.set(X0, 1.95, 0));
      place(tQuery, v.set(qx, qx - X0 < 1.2 ? -1.4 : 1.95, 0));   // close to the key: put it underneath so the two don't overlap
      if (tTrained.style.display !== "none") place(tTrained, v.set(tx, FLOOR_Y - 0.3, 1.6));
    });

    // o: { dist, base, trained, scale, show, D }
    function update(o) {
      const span = Math.max(o.dist * 1.15, (o.trained / o.scale) * 1.25, 64);
      const xOf = (d) => X0 + (d / span) * (X1 - X0);
      qx = xOf(o.dist); tx = xOf(o.trained / o.scale);
      // floor
      const seenW = Math.min(tx, X1) - X0;
      seenFloor.scale.x = Math.max(0.001, seenW); seenFloor.position.x = X0 + seenW / 2;
      const newW = X1 - Math.min(tx, X1);
      newFloor.visible = newW > 0.01; newFloor.scale.x = Math.max(0.001, newW); newFloor.position.x = X1 - newW / 2;
      edge.visible = tx < X1; edge.position.x = tx;

      [coils, spokes, heads].forEach((m) => { if (m) { scene.remove(m); m.geometry.dispose(); } });
      tubes.forEach((m) => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); tubes = [];
      const pos = [], col = [], sp = [], spc = [], hp = [], hc = [];
      o.show.forEach((pi, k) => {
        const th = Math.pow(o.base, (-2 * pi) / o.D), r = 0.32 + 0.17 * k;
        const seenAng = o.trained * th, full = seenAng >= Math.PI * 2;
        cSeen.setHSL(0.6 - k * 0.025, 0.85, 0.62);
        const turns = (span * o.scale * th) / (Math.PI * 2);
        const qa = o.dist * o.scale * th;
        if (turns > 60) {
          // too fast to draw one turn at a time: a faint glowing tube
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, X1 - X0, 48, 1, true),
            new THREE.MeshBasicMaterial({ color: cSeen, transparent: true, opacity: 0.03, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
          tube.rotation.z = Math.PI / 2; tube.position.x = (X0 + X1) / 2;
          scene.add(tube); tubes.push(tube);
        } else {
          const n = Math.min(MAX_SEG, Math.max(80, Math.round(turns * 28)));
          for (let s = 0; s < n; s++) {
            const d0 = (s / n) * span, d1 = ((s + 1) / n) * span;
            const a0 = d0 * o.scale * th, a1 = d1 * o.scale * th;
            const bad = !full && ((a0 % (Math.PI * 2)) > seenAng + 1e-9);
            c.copy(bad ? cNew : cSeen);
            pos.push(xOf(d0), Math.cos(a0) * r, Math.sin(a0) * r, xOf(d1), Math.cos(a1) * r, Math.sin(a1) * r);
            col.push(c.r, c.g, c.b, c.r, c.g, c.b);
          }
        }
        // key spoke (angle 0) and query spoke
        const qbad = !full && ((qa % (Math.PI * 2)) > seenAng + 1e-9);
        sp.push(X0, 0, 0, X0, r, 0); spc.push(0.55, 0.73, 1, 0.55, 0.73, 1);
        const qc = qbad ? [1, 0.25, 0.25] : [1, 0.55, 0.22];
        sp.push(qx, 0, 0, qx, Math.cos(qa) * r, Math.sin(qa) * r); spc.push(...qc, ...qc);
        hp.push(X0, r, 0, qx, Math.cos(qa) * r, Math.sin(qa) * r); hc.push(0.55, 0.73, 1, ...qc);
      });
      const geo = (arr, carr) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(carr, 3)); return g; };
      coils = new THREE.LineSegments(geo(pos, col), coilMat); scene.add(coils);
      spokes = new THREE.LineSegments(geo(sp, spc), spokeMat); scene.add(spokes);
      heads = new THREE.Points(geo(hp, hc), headMat); heads.frustumCulled = false; scene.add(heads);

      tKey.textContent = "key";
      tQuery.textContent = "query · " + LK.fmtInt(o.dist);
      tTrained.style.display = tx < X1 ? "" : "none";
      tTrained.textContent = t({ en: "trained up to ", th: "เทรนถึง ", zh: "训练到 " }) + LK.fmtInt(Math.round(o.trained / o.scale));
    }
    return { update };
  }

  window.Rope3D = { create };
})();
