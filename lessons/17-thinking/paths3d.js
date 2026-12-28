// Lesson 17: every try is a line from the question to the answer it reached. Towers count the votes.
(function () {
  "use strict";
  const SPOTS = 5, NAMES = "ABCDE", RIGHT = 2;      // where the right answer stands

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 9.2, fov: 30, camPos: [-2.2, 4.4, 11.4], target: [0, 1.0, 0],
      bloom: { strength: 0.45, radius: 0.5, threshold: 0.35 }, autoRotate: 0.03, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx, add = THREE.AdditiveBlending, dot = Scene3D.softDot(THREE);
    Scene3D.backdrop(ctx, { nodes: 240, spread: [28, 14], z: [-8, -17], seed: 29, near: false, y: 0.8 });
    const start = new THREE.Vector3(0, 2.6, -4.2), spot = (i) => new THREE.Vector3((i - 2) * 1.6, 0, 1.5);
    const src = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0x7fb0ff, transparent: true, depthWrite: false, blending: add }));
    src.scale.setScalar(0.8); src.position.copy(start); scene.add(src);
    const tag = () => { const el = document.createElement("div"); el.className = "tag"; host.appendChild(el); return el; };
    const ask = tag(), towers = Array.from({ length: SPOTS }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: 0x39496f, metalness: 0.2, roughness: 0.4, emissive: 0xff6b2c, emissiveIntensity: 0 }));
      m.position.copy(spot(i)); m.scale.y = 0.03; scene.add(m);
      return { m, h: 0.03, goal: 0.03, el: tag(), votes: 0 };
    });
    const rand = LK.rng(12), wob = Array.from({ length: 25 }, () => Array.from({ length: 10 }, () => rand() - 0.5));
    let lines = [], v = new THREE.Vector3();

    ctx.onFrame((dt, time) => {
      towers.forEach((w) => {
        w.h += (w.goal - w.h) * (ctx.reduced ? 1 : Math.min(1, dt * 5)); w.m.scale.y = w.h; w.m.position.y = w.h / 2;
        const s = ctx.toScreen(v.set(w.m.position.x, w.h + 0.25, w.m.position.z)); w.el.style.left = s.x + "px"; w.el.style.top = s.y - 8 + "px";
      });
      const s = ctx.toScreen(start); ask.style.left = s.x + "px"; ask.style.top = s.y - 26 + "px";
      lines.forEach((l) => { const p = ctx.reduced ? 1 : (time * 0.25 + l.phase) % 1.25; l.spark.visible = p <= 1; if (p <= 1) l.spark.position.copy(l.curve.getPoint(p)); });
    });

    // o: { picks: answer of every try (0 is right), how, final: the chosen answer }
    function update(o) {
      const place = (a) => (a === 0 ? RIGHT : a <= RIGHT ? a - 1 : a), votes = Array(SPOTS).fill(0);
      lines.forEach((l) => { scene.remove(l.mesh, l.spark); l.mesh.geometry.dispose(); l.mesh.material.dispose(); l.spark.material.dispose(); });
      lines = o.picks.map((a, n) => {
        const i = place(a), end = spot(i).add(new THREE.Vector3(0, 0.12 + votes[i] * 0.02, -0.3)), w = wob[n], mid = [0.22, 0.45, 0.7].map((f, k) => start.clone().lerp(end, f).add(new THREE.Vector3(w[k + 3] * 3.2, w[k] * 1.5 + 0.35, 0)));
        votes[i]++;
        const curve = new THREE.CatmullRomCurve3([start, ...mid, end]), col = a === 0 ? 0xff7a3c : 0x5b79b8;
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.014, 6), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: a === 0 ? 0.75 : 0.55, depthWrite: false, blending: add }));
        const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: a === 0 ? 0xffc9a0 : 0xa9c4ff, transparent: true, depthWrite: false, blending: add }));
        spark.scale.setScalar(0.2); scene.add(mesh, spark);
        return { mesh, spark, curve, phase: n * 0.31 };
      });
      towers.forEach((w, i) => {
        w.goal = 0.03 + votes[i] * Math.min(0.32, 2.6 / Math.max(...votes)); const right = i === RIGHT, won = i === place(o.final);
        w.m.material.color.setHex(right ? 0x8f2c08 : 0x2b3a63); w.m.material.emissiveIntensity = won ? (right ? 0.12 : 0) : 0;
        w.el.textContent = NAMES[i] + (votes[i] ? " · " + votes[i] : ""); w.el.style.borderColor = won ? "#fff" : "";
      });
      ask.textContent = t({ en: "question", th: "คำถาม", zh: "问题" });
    }
    return { update };
  }

  window.Paths3D = { create };
})();
