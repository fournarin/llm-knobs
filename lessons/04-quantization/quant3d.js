// Lesson 04: the 128 weights as a field of thin light filaments.
// Each filament rises (or drops) to its real value. The bright dot on it is
// where the weight lands after rounding; red dots got rounded to zero. The
// faint frames are the values each group is allowed to use: every group of
// rows has its own scale, so its own spacing. One big weight stretches the
// spacing of its whole group.
(function () {
  "use strict";
  const COLS = 16, ROWS = 8, GAP = 0.36;
  const Y_PER = 30;        // world units per unit of weight
  const Y_MAX = 2.5;       // tallest a filament is drawn

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 6.4, fov: 30, camPos: [4.6, 3.6, 7.6], target: [0, 0.45, 0],
      bloom: { strength: 0.95, radius: 0.65, threshold: 0.15 }, autoRotate: 0.04, parallax: 0.8,
      environment: false,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    const dot = Scene3D.softDot(THREE);
    const N = COLS * ROWS;
    const pos = (i) => ({ x: ((i % COLS) - (COLS - 1) / 2) * GAP, z: (Math.floor(i / COLS) - (ROWS - 1) / 2) * GAP });
    const yOf = (v) => Math.sign(v) * Math.min(Math.abs(v) * Y_PER, Y_MAX);

    Scene3D.backdrop(ctx, { nodes: 360, spread: [26, 14], z: [-6, -16], seed: 44, nearZ: [3, 5.5], y: 1 });

    // zero plane
    const W = COLS * GAP, D = ROWS * GAP;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, D + 0.4), new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    plane.rotation.x = -Math.PI / 2; scene.add(plane);
    const planeEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(W + 0.4, D + 0.4)), new THREE.LineBasicMaterial({ color: 0x8cc2ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }));
    planeEdge.rotation.x = -Math.PI / 2; scene.add(planeEdge);
    const gridPts = [];
    for (let c = 0; c <= COLS; c++) { const x = (c - COLS / 2) * GAP; gridPts.push(new THREE.Vector3(x, 0, -D / 2), new THREE.Vector3(x, 0, D / 2)); }
    for (let r = 0; r <= ROWS; r++) { const z = (r - ROWS / 2) * GAP; gridPts.push(new THREE.Vector3(-W / 2, 0, z), new THREE.Vector3(W / 2, 0, z)); }
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), new THREE.LineBasicMaterial({ color: 0x2c3f7a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })));

    // a faint tint under every other group, so you can see which rows share a scale
    const strips = [];
    for (let r = 0; r < ROWS; r++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, GAP), new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.set(0, 0.002, (r + 0.5 - ROWS / 2) * GAP); scene.add(m); strips.push(m);
    }

    // filaments: one thin glowing stick per weight, from 0 to its real value
    const fil = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 1, 0.03).translate(0, 0.5, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), N);
    const cBlue = new THREE.Color(0x3f7cff), cWarm = new THREE.Color(0xff8a4c), cGone = new THREE.Color(0x1b2238);   // rounded to 0: the stick fades to a dark ghost
    for (let i = 0; i < N; i++) fil.setColorAt(i, cBlue);
    scene.add(fil);

    // where each weight lands: a bright dot
    const capGeo = new THREE.BufferGeometry(), capPos = new Float32Array(N * 3), capCol = new Float32Array(N * 3);
    capGeo.setAttribute("position", new THREE.BufferAttribute(capPos, 3));
    capGeo.setAttribute("color", new THREE.BufferAttribute(capCol, 3));
    scene.add(new THREE.Points(capGeo, new THREE.PointsMaterial({ size: 0.2, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    // weights rounded all the way to zero get a bigger red marker on the zero plane
    const zGeo = new THREE.BufferGeometry(), zPos = new Float32Array(N * 3);
    zGeo.setAttribute("position", new THREE.BufferAttribute(zPos, 3));
    const zPts = new THREE.Points(zGeo, new THREE.PointsMaterial({ color: 0xff4a4a, size: 0.42, map: dot, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    zPts.frustumCulled = false;   // its points move a lot; the first bounding box would be wrong
    scene.add(zPts);
    // the rounding error: a short line from the real value to where it landed
    const errGeo = new THREE.BufferGeometry(), errPos = new Float32Array(N * 6), errCol = new Float32Array(N * 6);
    errGeo.setAttribute("position", new THREE.BufferAttribute(errPos, 3));
    errGeo.setAttribute("color", new THREE.BufferAttribute(errCol, 3));
    scene.add(new THREE.LineSegments(errGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

    // allowed values per group: faint frames at each level
    const levelMat = new THREE.LineBasicMaterial({ color: 0x9fb9ff, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending });
    const levelDim = new THREE.LineBasicMaterial({ color: 0x6f86c9, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending });
    let levels = null, levelsDim = null;

    // specks
    const rnd = LK.rng(9);
    const dg = new THREE.BufferGeometry(), DN = ctx.small ? 70 : 150, dp = new Float32Array(DN * 3);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - 0.5) * 16; dp[i * 3 + 1] = rnd() * 6 - 2; dp[i * 3 + 2] = (rnd() - 0.5) * 12 - 2; }
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9cc4ff, size: 0.04, map: dot, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })));

    const tag = document.createElement("div"); tag.className = "tag"; host.appendChild(tag);
    // a corner note: how the 128 weights are split, and how many values each group can use
    const note = document.createElement("div"); note.className = "tag corner"; host.appendChild(note);
    let lastQ = null;
    const paintNote = () => {
      if (!lastQ) return;
      const n = lastQ.scales.length, g = lastQ.groupSize, v = 2 * lastQ.qmax + 1;
      note.textContent = n === 1
        ? t({ en: "one scale for all 128 · " + v + " values", th: "scale เดียวทั้ง 128 ตัว · " + v + " ค่า", zh: "128 个共用一个 scale · " + v + " 个值" })
        : t({ en: n + " groups of " + g + ", each with its own scale · " + v + " values", th: n + " กลุ่ม กลุ่มละ " + g + " ตัว แต่ละกลุ่มมี scale ของตัวเอง · " + v + " ค่า", zh: n + " 组，每组 " + g + " 个，各有自己的 scale · " + v + " 个值" });
    };
    document.addEventListener("langchange", paintNote);

    const curY = new Float32Array(N), goalY = new Float32Array(N), realY = new Float32Array(N);
    let zeroed = new Uint8Array(N), outI = -1, first = true;
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), c3 = new THREE.Color();

    function rebuildLevels(q) {
      [levels, levelsDim].forEach((l) => { if (l) { scene.remove(l); l.geometry.dispose(); } });
      const used = [], dim = [];
      const g = q.groupSize, rowsPer = Math.max(1, g / COLS);
      for (let b = 0; b < q.scales.length; b++) {
        const z0 = (b * rowsPer - ROWS / 2) * GAP + 0.03, z1 = z0 + rowsPer * GAP - 0.06;
        const step = q.scales[b] * Y_PER;
        if (step < 0.07) continue;    // too fine to draw one by one
        const codes = new Set();
        for (let i = b * g; i < Math.min(N, (b + 1) * g); i++) codes.add(q.codes[i]);
        for (let k = -q.qmax; k <= q.qmax; k++) {
          const y = k * step;
          if (Math.abs(y) > Y_MAX || k === 0) continue;
          const pts = codes.has(k) ? used : dim;
          if (q.scales.length <= 2) {
            // one or two groups: whole frames, so you see the weights snap onto planes
            const x0 = -W / 2 - 0.08, x1 = W / 2 + 0.08;
            pts.push(new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z0), new THREE.Vector3(x1, y, z0), new THREE.Vector3(x1, y, z1),
              new THREE.Vector3(x1, y, z1), new THREE.Vector3(x0, y, z1), new THREE.Vector3(x0, y, z1), new THREE.Vector3(x0, y, z0));
          } else {
            // many groups: a small ruler beside each group's rows keeps it readable
            // many groups: short ticks on the group's own edge of the plate
            const xr = -W / 2 - 0.06;
            pts.push(new THREE.Vector3(xr, y, z0 + 0.04), new THREE.Vector3(xr, y, z1 - 0.04), new THREE.Vector3(xr, y, (z0 + z1) / 2), new THREE.Vector3(xr + 0.22, y, (z0 + z1) / 2));
          }
        }
      }
      if (q.scales.length > 2) {
        for (let b = 0; b < q.scales.length; b++) {     // the ruler's spine for each group
          const z0 = (b * rowsPer - ROWS / 2) * GAP + 0.03, z1 = z0 + rowsPer * GAP - 0.06, zm = (z0 + z1) / 2;
          const top = Math.min(Y_MAX, q.qmax * q.scales[b] * Y_PER);
          used.push(new THREE.Vector3(-W / 2 - 0.06, -top, zm), new THREE.Vector3(-W / 2 - 0.06, top, zm));   // stands on the plate's edge
        }
      }
      strips.forEach((m, r) => { m.material.opacity = q.scales.length > 1 && Math.floor(r / rowsPer) % 2 === 0 ? 0.16 : 0.03; });
      levels = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(used), levelMat);
      levelsDim = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dim), levelDim);
      scene.add(levels, levelsDim);
    }

    ctx.onFrame((dt) => {
      for (let i = 0; i < N; i++) {
        curY[i] = Scene3D.approach(curY[i], goalY[i], dt, 7);
        const p = pos(i), h = realY[i];
        m4.compose(p3.set(p.x, h < 0 ? h : 0, p.z), q4, s3.set(1, Math.max(0.001, Math.abs(h)), 1));
        fil.setMatrixAt(i, m4);
        capPos[i * 3] = p.x; capPos[i * 3 + 1] = curY[i]; capPos[i * 3 + 2] = p.z;
        zPos[i * 3] = p.x; zPos[i * 3 + 1] = zeroed[i] ? 0.01 : -99; zPos[i * 3 + 2] = p.z;
        if (zeroed[i]) c3.setRGB(1, 0.25, 0.25); else if (i === outI) c3.setRGB(1, 0.85, 0.6); else c3.setRGB(1, 0.62, 0.32);
        capCol[i * 3] = c3.r; capCol[i * 3 + 1] = c3.g; capCol[i * 3 + 2] = c3.b;
        errPos[i * 6] = p.x; errPos[i * 6 + 1] = h; errPos[i * 6 + 2] = p.z;
        errPos[i * 6 + 3] = p.x; errPos[i * 6 + 4] = curY[i]; errPos[i * 6 + 5] = p.z;
        const e = zeroed[i] ? 0.1 : 0.35;   // rounded-to-0 weights stay quiet: the red dot on the plate says it
        errCol[i * 6] = e; errCol[i * 6 + 1] = e * 0.3; errCol[i * 6 + 2] = e * 0.3;
        errCol[i * 6 + 3] = e; errCol[i * 6 + 4] = e * 0.3; errCol[i * 6 + 5] = e * 0.3;
      }
      fil.instanceMatrix.needsUpdate = true;
      capGeo.attributes.position.needsUpdate = true; capGeo.attributes.color.needsUpdate = true;
      zGeo.attributes.position.needsUpdate = true;
      errGeo.attributes.position.needsUpdate = true; errGeo.attributes.color.needsUpdate = true;
      if (outI >= 0) {
        const p = pos(outI), s = ctx.toScreen(new THREE.Vector3(p.x, realY[outI] + 0.25, p.z));
        tag.style.display = s.behind ? "none" : "";
        tag.style.left = Math.max(60, Math.min(host.clientWidth - 60, s.x)) + "px";
        tag.style.top = Math.max(26, s.y) + "px";
      } else tag.style.display = "none";
    });

    // w: real weights, q: result of LK.quantize, outlier: index of the big weight or -1
    function update(w, q, outlier, label) {
      outI = outlier;
      tag.textContent = label || "";
      for (let i = 0; i < N; i++) {
        realY[i] = yOf(w[i]);
        goalY[i] = yOf(q.deq[i]);
        zeroed[i] = q.codes[i] === 0 && w[i] !== 0 ? 1 : 0;
        fil.setColorAt(i, i === outlier ? cWarm : zeroed[i] ? cGone : cBlue);
        if (first) curY[i] = goalY[i];
      }
      first = false;
      lastQ = q; paintNote();
      fil.instanceColor.needsUpdate = true;
      rebuildLevels(q);
    }
    return { update };
  }

  window.Quant3D = { create };
})();
