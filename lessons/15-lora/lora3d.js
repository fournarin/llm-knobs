// Lesson 15: A on the left, B at the back, and the table they multiply into.
(function () {
  "use strict";
  const N = 32, CELL = 0.17, HALF = N * CELL / 2;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 10.4, fov: 30, camPos: [-4.2, 8.2, 11.2], target: [-0.9, 0, -0.4],
      bloom: { strength: 0.28, radius: 0.5, threshold: 0.55 }, autoRotate: 0.03, parallax: 0.6,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx, m = new THREE.Matrix4(), col = new THREE.Color(), up = new THREE.Color(0xff7a3c), down = new THREE.Color(0x4f86ff), flat = new THREE.Color(0x262b3d);
    Scene3D.backdrop(ctx, { nodes: 220, spread: [30, 14], z: [-9, -18], seed: 77, near: false, y: 0.4 });
    const grid = () => {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ metalness: 0.15, roughness: 0.45 }), N * N);
      mesh.frustumCulled = false; scene.add(mesh);
      return { mesh, h: new Float32Array(N * N), goal: new Float32Array(N * N), on: new Float32Array(N * N), rows: N, cols: N, w: CELL, d: CELL, x: 0, z: 0 };
    };
    const A = grid(), B = grid(), C = grid(), all = [A, B, C];
    const tags = ["A", "B", "A × B"].map((s) => { const el = document.createElement("div"); el.className = "tag"; el.textContent = s; host.appendChild(el); return el; });
    const at = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 0, HALF + 0.35)];
    let moving = true;

    const paint = (g) => {
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const n = i * N + j, v = g.h[n], live = i < g.rows && j < g.cols, h = live ? 0.04 + Math.abs(v) * 1.25 : 0.0001;
        m.makeScale(live ? g.w * 0.86 : 0.0001, h, live ? g.d * 0.86 : 0.0001);
        m.setPosition(g.x + (j + 0.5) * g.w, h / 2, g.z + (i + 0.5) * g.d);
        g.mesh.setMatrixAt(n, m);
        g.mesh.setColorAt(n, col.copy(flat).lerp(v > 0 ? up : down, Math.min(1, Math.abs(v) * 1.7)));
      }
      g.mesh.instanceMatrix.needsUpdate = true; g.mesh.instanceColor.needsUpdate = true;
    };
    ctx.onFrame((dt) => {
      if (moving) {
        moving = false; const k = ctx.reduced ? 1 : Math.min(1, dt * 6);
        all.forEach((g) => { for (let n = 0; n < N * N; n++) { const d = g.goal[n] - g.h[n]; if (Math.abs(d) > 0.002) { g.h[n] += d * k; moving = true; } else g.h[n] = g.goal[n]; } paint(g); });
      }
      tags.forEach((el, i) => { const s = ctx.toScreen(at[i]); el.style.left = s.x + "px"; el.style.top = s.y + 14 + "px"; });
    });

    // o: { ps: patterns, rank, table: what they add up to }
    function update(o) {
      const r = o.rank, wide = Math.min(CELL, 2.2 / r), top = Math.max(...o.full.flat().map(Math.abs));
      Object.assign(C, { x: -HALF, z: -HALF });
      Object.assign(A, { cols: r, w: wide, x: -HALF - 0.45 - r * wide, z: -HALF });
      Object.assign(B, { rows: r, d: wide, x: -HALF, z: -HALF - 0.45 - r * wide });
      A.goal.fill(0); B.goal.fill(0);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) C.goal[i * N + j] = o.table[i][j] / top;
      for (let k = 0; k < r; k++) { const s = Math.sqrt(o.ps[k].s / o.ps[0].s) * 2.4; for (let i = 0; i < N; i++) { A.goal[i * N + k] = o.ps[k].left[i] * s; B.goal[k * N + i] = o.ps[k].right[i] * s; } }
      at[0].set(A.x + r * wide / 2, 0, HALF + 0.35); at[1].set(HALF + 0.4, 0, B.z + r * wide / 2);
      moving = true;
    }
    return { update };
  }

  window.Lora3D = { create };
})();
