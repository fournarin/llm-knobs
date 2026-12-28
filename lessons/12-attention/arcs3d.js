// Lesson 12: the sentence as a row of posts, with an arc of light from the word that looks
// to every word it takes from.
(function () {
  "use strict";
  const STEP = 0.86;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 10.6, fov: 30, camPos: [1.6, 3.2, 12.4], target: [0, 0.75, 0],
      bloom: { strength: 0.5, radius: 0.5, threshold: 0.3 }, autoRotate: 0.02, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    Scene3D.backdrop(ctx, { nodes: 260, spread: [28, 14], z: [-7, -17], seed: 55, near: false, y: 0.8 });
    const tag = () => { const el = document.createElement("div"); el.className = "tag"; host.appendChild(el); return el; };
    const tags = [], posts = [], v = new THREE.Vector3(), dot = Scene3D.softDot(THREE);
    let arcs = [], n = 0;
    const base = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 32);

    ctx.onFrame((dt, time) => {
      arcs.forEach((a) => {
        a.mat.opacity += (a.goal - a.mat.opacity) * Math.min(1, dt * 5);
        const p = ctx.reduced ? 0.5 : (time * 0.35 + a.phase) % 1;
        a.spark.position.copy(a.curve.getPoint(1 - p)); a.spark.material.opacity = Math.min(1, a.w * 1.6) * Math.sin(p * Math.PI);
      });
      const W = host.clientWidth;
      tags.forEach((el, i) => {
        const s = ctx.toScreen(v.set((i - (n - 1) / 2) * STEP, 0, 0.35));
        el.style.left = s.x + "px"; el.style.top = s.y + (W < 900 && i % 2 ? 40 : 20) + "px";
      });
    });

    // o: { words, at, w: shares }
    function update(o) {
      n = o.words.length;
      while (tags.length < n) {
        tags.push(tag());
        const m = new THREE.Mesh(base, new THREE.MeshStandardMaterial({ color: 0x2a3350, metalness: 0.5, roughness: 0.35, emissive: 0xff6b2c, emissiveIntensity: 0 }));
        scene.add(m); posts.push(m);
      }
      const x = (i) => (i - (n - 1) / 2) * STEP;
      posts.forEach((m, i) => {
        m.position.set(x(i), 0, 0);
        m.material.emissive.setHex(i === o.at ? 0x4f8dff : 0xff6b2c);
        m.material.emissiveIntensity = i === o.at ? 1.1 : o.w[i] * 1.8;
      });
      tags.forEach((el, i) => { el.textContent = o.words[i]; el.style.opacity = o.w[i] === 0 ? 0.35 : 1; });
      arcs.forEach((a) => { scene.remove(a.mesh, a.spark); a.mesh.geometry.dispose(); a.mat.dispose(); a.spark.material.dispose(); });
      arcs = [];
      o.w.forEach((w, i) => {
        if (w < 0.005) return;
        const a = new THREE.Vector3(x(o.at), 0.05, 0), b = new THREE.Vector3(x(i), 0.05, 0), far = Math.abs(i - o.at);
        const top = i === o.at ? 0.5 : 0.35 + far * 0.3;
        const curve = i === o.at
          ? new THREE.CatmullRomCurve3([a, new THREE.Vector3(x(i) + 0.28, 0.35, 0), new THREE.Vector3(x(i), 0.62, 0), new THREE.Vector3(x(i) - 0.28, 0.35, 0), b.clone().add(new THREE.Vector3(-0.01, 0, 0))])
          : new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x + (b.x - a.x) * 0.2, top * 0.75, 0), new THREE.Vector3((a.x + b.x) / 2, top, 0), new THREE.Vector3(a.x + (b.x - a.x) * 0.8, top * 0.75, 0), b]);
        const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6b2c).lerp(new THREE.Color(0xffc79a), w * 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.008 + 0.07 * w, 8), mat);
        const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffe2c9, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
        spark.scale.setScalar(0.18 + 0.3 * w);
        scene.add(mesh, spark);
        arcs.push({ mesh, mat, spark, curve, w, goal: 0.18 + 0.75 * w, phase: i * 0.37 });
      });
    }
    return { update };
  }

  window.Arcs3D = { create };
})();
