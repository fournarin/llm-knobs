// Lesson 18: the card as a glass box, filled with one block per gigabyte (or per few, for big ones).
(function () {
  "use strict";
  const MAX = 240, WIDE = 4, DEEP = 3, STEP = 0.5;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 7.6, fov: 30, camPos: [5.2, 4.6, 10.4], target: [0, 1.25, 0],
      bloom: { strength: 0.3, radius: 0.5, threshold: 0.5 }, autoRotate: 0.05, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx, m = new THREE.Matrix4(), col = new THREE.Color();
    Scene3D.backdrop(ctx, { nodes: 240, spread: [28, 14], z: [-8, -17], seed: 64, near: false, y: 0.8 });
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ metalness: 0.15, roughness: 0.4 }), MAX);
    const box = new THREE.Group(); scene.add(box);
    mesh.frustumCulled = false; box.add(mesh);
    const glass = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.75 }));
    box.add(glass);
    const tag = document.createElement("div"); tag.className = "tag"; host.appendChild(tag);
    const COLORS = [0xc2430f, 0x2f5fd0, 0xb3163a], size = new Float32Array(MAX), goal = new Float32Array(MAX), kind = new Uint8Array(MAX);
    let tall = 1, tallGoal = 1, moving = true; const v = new THREE.Vector3();

    ctx.onFrame((dt) => {
      const k = ctx.reduced ? 1 : Math.min(1, dt * 7);
      tall += (tallGoal - tall) * k; glass.scale.set(WIDE * STEP + 0.12, tall, DEEP * STEP + 0.12); glass.position.y = tall / 2 - 0.03;
      const big = Math.min(1.5, 3 / tall); box.scale.setScalar(big);
      const s = ctx.toScreen(v.set(0, tall * big + 0.3, 0)); tag.style.left = s.x + "px"; tag.style.top = Math.max(14, s.y) + "px";
      if (!moving) return; moving = false;
      for (let i = 0; i < MAX; i++) {
        const d = goal[i] - size[i]; if (Math.abs(d) > 0.004) { size[i] += d * k; moving = true; } else size[i] = goal[i];
        const s2 = Math.max(0.0001, size[i] * STEP * 0.88); m.makeScale(s2, s2, s2);
        const red = kind[i] === 2;
        m.setPosition((i % WIDE - (WIDE - 1) / 2) * STEP, (Math.floor(i / (WIDE * DEEP)) + 0.5) * STEP + (red ? 0.35 : 0), (Math.floor(i / WIDE) % DEEP - (DEEP - 1) / 2) * STEP);
        mesh.setMatrixAt(i, m); mesh.setColorAt(i, col.setHex(COLORS[kind[i]]));
      }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    });

    // o: { weights, need, room, gb } in GB
    function update(o) {
      const unit = [1, 2, 4, 8].find((u) => Math.max(o.need, o.gb) / u <= 144) || 8, fit = Math.floor(o.room / unit), w = Math.round(o.weights / unit), all = Math.min(MAX, Math.max(1, Math.round(o.need / unit)));
      for (let i = 0; i < MAX; i++) { goal[i] = i < all ? 1 : 0; if (i < all) kind[i] = !o.fits && i >= fit ? 2 : i < w ? 0 : 1; }
      tallGoal = Math.ceil(o.gb / unit) / (WIDE * DEEP) * STEP; moving = true;
      tag.textContent = o.name + " · " + t({ en: "1 block = ", th: "1 บล็อก = ", zh: "1 块 = " }) + unit + " GB";
    }
    return { update };
  }

  window.Gpu3D = { create };
})();
