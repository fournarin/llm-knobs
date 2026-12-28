// Lesson 07: requests as rows of blocks, the newest in front. A light runs along each row
// the way the model reads it: quickly over the blue glass it can reuse, then the orange
// blocks light up one after another because they have to be worked out.
(function () {
  "use strict";
  const X0 = -3.8, X1 = 3.8, MAX = 9, STEP = 0.74;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 9, fov: 30, camPos: [3.4, 5.4, 11.2], target: [0, 0, 0.1],
      bloom: { strength: 0.35, radius: 0.5, threshold: 0.7 }, autoRotate: 0.02, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    Scene3D.backdrop(ctx, { nodes: 260, spread: [28, 14], z: [-7, -17], seed: 77, near: false, y: 0.4 });
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(3, 7, 5); scene.add(key);

    const box = new THREE.BoxGeometry(1, 1, 1);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x2f6fe0, envMapIntensity: 0.6, metalness: 0.1, roughness: 0.18, clearcoat: 1, transparent: true, opacity: 0.78, emissive: 0x1c4fae, emissiveIntensity: 0.35 });
    const plain = new THREE.MeshStandardMaterial({ color: 0x70707e, metalness: 0.2, roughness: 0.5 });
    const cutMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    scene.add(runner);

    const tag = (cls) => { const el = document.createElement("div"); el.className = "tag " + (cls || ""); host.appendChild(el); return el; };
    const tags = ["tools", "sys", "doc", "chat"].map((k) => ({ k, el: tag("dim"), x: 0 }));
    let group = null, hot = [], front = 0, runT = 0, hitX = X0, endX = X1, back = 0;
    const v = new THREE.Vector3();

    ctx.onFrame((dt) => {
      runT = ctx.reduced ? 2.9 : (runT + dt) % 4.2;
      // fast over the cached part, slow over the rest, then a short rest
      const a = Math.min(1, runT / 0.5), b = Math.min(1, Math.max(0, (runT - 0.5) / 2.4));
      const x = runT < 0.5 ? X0 + (hitX - X0) * a : hitX + (endX - hitX) * b;
      runner.position.set(x, 0.18, front); runner.visible = runT < 2.9;
      hot.forEach((m) => { const lit = m.userData.row ? 0.06 : (m.position.x < x ? 0.7 : 0.02); m.material.emissiveIntensity += (lit - m.material.emissiveIntensity) * Math.min(1, dt * 6); });
      const W = host.clientWidth;
      tags.forEach((q, i) => {
        const s = ctx.toScreen(v.set(q.x, i % 2 ? 0.62 : 0.95, back - 0.35)), w = q.el.offsetWidth;
        q.el.style.left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, s.x)) + "px"; q.el.style.top = Math.max(14, s.y) + "px";
      });
    });

    // o: { rows, o: block sizes, names }
    function update(d) {
      if (group) { scene.remove(group); hot.forEach((m) => m.material.dispose()); }
      group = new THREE.Group(); scene.add(group); hot = [];
      const rows = d.rows.slice(-MAX), n = rows.length, o = d.o, fixed = o.tools + o.sys + o.doc;
      const max = d.rows[d.rows.length - 1].total, xOf = (tok) => X0 + (tok / max) * (X1 - X0);
      const z0 = ((n - 1) * STEP) / 2;
      const edges = [[0, o.tools], [o.tools, o.tools + o.sys], [o.tools + o.sys, fixed]];
      const cut = { tools: 0, top: o.tools, doc: o.tools + o.sys, end: null }[o.change];
      rows.forEach((r, i) => {
        const z = i * STEP - z0, newest = i === n - 1;
        const put = (from, to, mat, h, gap) => {
          if (to <= from) return null;
          const m = new THREE.Mesh(box, mat), w = Math.max(0.02, xOf(to) - xOf(from) - gap);
          m.scale.set(w, h, 0.42); m.position.set(xOf(from) + w / 2, h / 2 - 0.1, z); group.add(m); return m;
        };
        edges.concat([[fixed, r.total]]).forEach(([a, b]) => {
          put(a, Math.min(b, Math.max(a, r.hit)), glass, 0.26, r.hit >= b ? 0.05 : 0);
          const f = Math.max(a, r.hit);
          if (r.short) put(f, b, plain, 0.3, 0.05);
          else {
            const m = put(f, b, new THREE.MeshStandardMaterial({ color: 0xb8481a, metalness: 0.3, roughness: 0.45, envMapIntensity: 0.55, emissive: 0xff6b2c, emissiveIntensity: 0 }), 0.42, 0.05);
            if (m) { m.userData.row = newest ? 0 : 1; hot.push(m); }
          }
        });
        const c = new THREE.Mesh(box, cutMat);
        c.scale.set(0.03, 0.56, 0.46); c.position.set(xOf(cut === null ? r.total - o.turn : cut), 0.16, z); group.add(c);
      });
      const last = rows[n - 1];
      front = (n - 1) * STEP - z0; back = -z0; hitX = xOf(last.hit); endX = xOf(last.total);
      tags.forEach((q, i) => {
        q.el.textContent = t(d.names[q.k]);
        q.x = i < 3 ? (xOf(edges[i][0]) + xOf(edges[i][1])) / 2 : (xOf(fixed) + X1) / 2;
      });
    }
    return { update };
  }

  window.Cache3D = { create };
})();
