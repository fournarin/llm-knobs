
// Lesson 14: the points as a cloud. Orange ones were looked at, white ones came back as the answer,
// red ones should have. In graph mode the walk is drawn step by step.
(function () {
  "use strict";

  function create(host, pts) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 6.3, fov: 32, camPos: [4.4, 2.6, 8.6], target: [0, 0, 0],
      bloom: { strength: 0.45, radius: 0.5, threshold: 0.35 }, autoRotate: 0.08, parallax: 0.5,
    });
    if (!ctx) return null;
    const { THREE, scene } = ctx, dot = Scene3D.softDot(THREE), add = THREE.AdditiveBlending, col = new THREE.Color();
    const layer = (size, opacity) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts.length * 3), 3));
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pts.length * 3), 3));
      const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dot, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: add }));
      m.frustumCulled = false; scene.add(m);
      return (rows) => {
        rows.forEach(([i, c], n) => { g.attributes.position.setXYZ(n, ...pts[i]); col.setHex(c); g.attributes.color.setXYZ(n, col.r, col.g, col.b); });
        g.setDrawRange(0, rows.length); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
      };
    };
    const small = layer(0.22, 0.9), mid = layer(0.28, 1), big = layer(0.42, 1);
    const me = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0x6fb0ff, transparent: true, depthWrite: false, depthTest: false, blending: add }));
    scene.add(me);
    const tag = document.createElement("div"); tag.className = "tag"; host.appendChild(tag);
    const walk = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xff8a4c, transparent: true, opacity: 0.75, depthWrite: false, blending: add }));
    walk.frustumCulled = false; scene.add(walk);
    let shown = 0, total = 0;
    ctx.onFrame((dt, time) => {
      me.scale.setScalar(0.5 + 0.08 * Math.sin(time * 3));
      if (shown < total) { shown = ctx.reduced ? total : Math.min(total, shown + dt * Math.max(14, total / 1.6)); walk.geometry.setDrawRange(0, Math.floor(shown) * 2); }
      const s = ctx.toScreen(me.position); tag.style.left = s.x + "px"; tag.style.top = s.y - 22 + "px";
    });

    function update(o) {
      const seen = new Set(o.seen), found = new Set(o.found), missed = new Set(o.missed), rows = [[], [], []];
      pts.forEach((_, i) => rows[found.has(i) || missed.has(i) ? 2 : seen.has(i) ? 1 : 0].push([i, found.has(i) ? 0xffffff : missed.has(i) ? 0xff3560 : seen.has(i) ? 0xff6b2c : 0x5a80d8]));
      small(rows[0]); mid(rows[1]); big(rows[2]);
      me.position.set(...o.q); tag.textContent = t({ en: "question", th: "คำถาม", zh: "问题" });
      walk.geometry.dispose(); walk.geometry = new THREE.BufferGeometry().setFromPoints(o.steps.flatMap(([a, b]) => [new THREE.Vector3(...pts[a]), new THREE.Vector3(...pts[b])]));
      total = o.steps.length; shown = 0; walk.geometry.setDrawRange(0, 0);
    }
    return { update };
  }

  window.Cloud3D = { create };
})();
