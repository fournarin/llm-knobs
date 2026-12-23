// Lesson 05: the 16 tokens on the left, the router as a ring in the middle,
// and the experts as towers of slots standing on a floor on the right.
// Every route is a thread from a token, through the router, to an expert.
// A slot lights up for each token an expert takes; the wire frame on each
// tower is its room (capacity). Asks past the room stack up in red above
// the frame, and their threads stop there.
(function () {
  "use strict";
  const N_TOK = 16, SEG = 28;
  const TOK_X = -3.5, RING_X = -1.45, FLOOR_Y = -1.55, SLOT_H = 0.16, SLOT_GAP = 0.05;
  const KIND_COL = { word: 0xe8eeff, code: 0x8fbaff, punct: 0xc4a6ff };

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 10.6, fov: 30, camPos: [1.4, 2.6, 10.4], target: [0.45, -0.25, 0],
      bloom: { strength: 0.9, radius: 0.65, threshold: 0.15 }, autoRotate: 0.03, parallax: 0.8,
      environment: false,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    const dot = Scene3D.softDot(THREE);
    Scene3D.backdrop(ctx, { nodes: 360, spread: [28, 14], z: [-7, -17], seed: 55, nearZ: [4, 7], y: 0.5 });

    // ---------------------------------------------------------- tokens
    const tokY = (i) => 1.85 - (i / (N_TOK - 1)) * 3.7;
    const tokGeo = new THREE.BufferGeometry(), tokPos = new Float32Array(N_TOK * 3), tokCol = new Float32Array(N_TOK * 3);
    for (let i = 0; i < N_TOK; i++) { tokPos[i * 3] = TOK_X; tokPos[i * 3 + 1] = tokY(i); }
    tokGeo.setAttribute("position", new THREE.BufferAttribute(tokPos, 3));
    tokGeo.setAttribute("color", new THREE.BufferAttribute(tokCol, 3));
    scene.add(new THREE.Points(tokGeo, new THREE.PointsMaterial({ size: 0.34, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const tokLabs = [];
    for (let i = 0; i < N_TOK; i++) {
      const el = document.createElement("span"); el.className = "moe-tok"; host.appendChild(el); tokLabs.push(el);
    }

    // ---------------------------------------------------------- router ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffb07c, transparent: true, opacity: 1, blending: THREE.AdditiveBlending }));
    ring.position.set(RING_X, 0, 0); ring.rotation.y = Math.PI / 2; scene.add(ring);
    const tickPts = [];
    for (let s = 0; s < 64; s++) {
      const a = (s / 64) * Math.PI * 2, r0 = 0.68, r1 = s % 8 === 0 ? 0.8 : 0.73;
      tickPts.push(new THREE.Vector3(RING_X, Math.sin(a) * r0, Math.cos(a) * r0), new THREE.Vector3(RING_X, Math.sin(a) * r1, Math.cos(a) * r1));
    }
    const ticks = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tickPts), new THREE.LineBasicMaterial({ color: 0xffb07c, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending }));
    scene.add(ticks);
    const ringLab = document.createElement("span"); ringLab.className = "tag dim"; host.appendChild(ringLab);

    // ---------------------------------------------------------- floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6), new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.04, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(1.9, FLOOR_Y, 0); scene.add(floor);
    const fg = [];
    for (let x = -2.8; x <= 2.81; x += 0.4) fg.push(new THREE.Vector3(1.9 + x, FLOOR_Y, -1.8), new THREE.Vector3(1.9 + x, FLOOR_Y, 1.8));
    for (let z = -1.8; z <= 1.81; z += 0.4) fg.push(new THREE.Vector3(-0.9, FLOOR_Y, z), new THREE.Vector3(4.7, FLOOR_Y, z));
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(fg), new THREE.LineBasicMaterial({ color: 0x2c3f7a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })));

    // slots: one instanced box per used slot, rebuilt counts on update
    const MAX_SLOTS = 32 * 24;
    const slotMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }), MAX_SLOTS);
    slotMesh.count = 0; scene.add(slotMesh);
    let frames = null, emptyFrames = null;
    const expLabs = [];
    const overTag = document.createElement("span"); overTag.className = "tag over"; host.appendChild(overTag);

    // ---------------------------------------------------------- threads + packets
    const MAX_R = N_TOK * 4;
    const thrPos = new Float32Array(MAX_R * SEG * 2 * 3), thrCol = new Float32Array(MAX_R * SEG * 2 * 3);
    const thrGeo = new THREE.BufferGeometry();
    thrGeo.setAttribute("position", new THREE.BufferAttribute(thrPos, 3));
    thrGeo.setAttribute("color", new THREE.BufferAttribute(thrCol, 3));
    const threads = new THREE.LineSegments(thrGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    threads.frustumCulled = false; scene.add(threads);
    const pkGeo = new THREE.BufferGeometry(), pkPos = new Float32Array(MAX_R * 3), pkCol = new Float32Array(MAX_R * 3);
    pkGeo.setAttribute("position", new THREE.BufferAttribute(pkPos, 3));
    pkGeo.setAttribute("color", new THREE.BufferAttribute(pkCol, 3));
    const packets = new THREE.Points(pkGeo, new THREE.PointsMaterial({ size: 0.2, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    packets.frustumCulled = false; scene.add(packets);

    let routes = [], towers = [], E = 8, sel = -1;
    const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), col = new THREE.Color();

    // where expert e stands on the floor
    function towerPos(e, n) {
      const cols = n <= 8 ? n : 8, rows = Math.ceil(n / cols);
      const cx = e % cols, rz = Math.floor(e / cols);
      const dx = n <= 4 ? 1.05 : 0.62, dz = rows > 1 ? Math.min(1.05, 3.2 / rows) : 0;
      return new THREE.Vector3(1.9 + (cx - (cols - 1) / 2) * dx, FLOOR_Y, (rz - (rows - 1) / 2) * dz);
    }
    function slotSize(n) { return n <= 4 ? 0.5 : n <= 8 ? 0.38 : n <= 16 ? 0.34 : 0.3; }
    // a point on token i's thread to its expert at t in 0..1, through the ring
    function curve(i, r, t, out) {
      const p0 = a.set(TOK_X + 0.12, tokY(i), 0);
      const pr = b.set(RING_X, tokY(i) * 0.12, 0);
      const p2 = c.copy(r.end);
      if (t < 0.45) {
        const u = t / 0.45;
        return out.set(p0.x + (pr.x - p0.x) * u, p0.y + (pr.y - p0.y) * (1 - Math.pow(1 - u, 2)), 0);
      }
      const u = (t - 0.45) / 0.55;
      // ease out of the ring, rise a little, then come down onto the tower top
      const lift = Math.sin(u * Math.PI) * 0.55;
      return out.set(pr.x + (p2.x - pr.x) * u, pr.y + (p2.y - pr.y) * u * u + lift, pr.z + (p2.z - pr.z) * u);
    }

    ctx.onFrame((dt, time) => {
      ring.rotation.x += dt * 0.25; ticks.rotation.x = ring.rotation.x;
      let k = 0;
      routes.forEach((r, ri) => {
        const dim = sel >= 0 && sel !== r.i;
        const base = r.kept ? (0.14 + 0.55 * r.w) : 0.8;
        const br = dim ? 0.05 : base;
        if (r.kept) col.setRGB(1, 0.55, 0.24); else col.setRGB(1, 0.27, 0.27);
        const tEnd = r.kept ? 1 : 0.965;
        for (let s = 0; s < SEG; s++) {
          const t0 = (s / SEG) * tEnd, t1 = ((s + 1) / SEG) * tEnd;
          // dropped threads are dashed
          const on = r.kept || s % 2 === 0;
          curve(r.i, r, t0, v); thrPos[k * 6] = v.x; thrPos[k * 6 + 1] = v.y; thrPos[k * 6 + 2] = v.z;
          curve(r.i, r, t1, d); thrPos[k * 6 + 3] = d.x; thrPos[k * 6 + 4] = d.y; thrPos[k * 6 + 5] = d.z;
          const f = on ? br : 0;
          thrCol[k * 6] = col.r * f; thrCol[k * 6 + 1] = col.g * f; thrCol[k * 6 + 2] = col.b * f;
          thrCol[k * 6 + 3] = col.r * f; thrCol[k * 6 + 4] = col.g * f; thrCol[k * 6 + 5] = col.b * f;
          k++;
        }
        // one packet per route, looping; a dropped one stops at the frame and fades
        const ph = (time * 0.32 + r.i * 0.071 + ri * 0.013) % 1;
        const tt = r.kept ? ph : Math.min(ph * 1.15, 0.965);
        curve(r.i, r, tt, v);
        pkPos[ri * 3] = v.x; pkPos[ri * 3 + 1] = v.y; pkPos[ri * 3 + 2] = v.z;
        const fade = dim ? 0.08 : r.kept ? 1 : Math.max(0, 1 - Math.max(0, ph * 1.15 - 0.965) * 6);
        pkCol[ri * 3] = col.r * fade; pkCol[ri * 3 + 1] = col.g * fade; pkCol[ri * 3 + 2] = col.b * fade;
      });
      for (let j = k; j < MAX_R * SEG; j++) { thrCol.fill(0, j * 6, j * 6 + 6); }
      for (let j = routes.length; j < MAX_R; j++) { pkPos[j * 3 + 1] = -99; }
      thrGeo.attributes.position.needsUpdate = true; thrGeo.attributes.color.needsUpdate = true;
      pkGeo.attributes.position.needsUpdate = true; pkGeo.attributes.color.needsUpdate = true;

      // labels
      for (let i = 0; i < N_TOK; i++) {
        const s = ctx.toScreen(v.set(TOK_X - 0.22, tokY(i), 0));
        tokLabs[i].style.transform = "translate(" + s.x.toFixed(1) + "px," + s.y.toFixed(1) + "px) translate(-100%,-50%)";
        tokLabs[i].classList.toggle("dim", sel >= 0 && sel !== i);
      }
      const rs = ctx.toScreen(v.set(RING_X, 0.95, 0));
      ringLab.style.left = rs.x + "px"; ringLab.style.top = rs.y + "px";
      expLabs.forEach((el, e) => {
        const tp = towers[e]; if (!tp) return;
        const s = ctx.toScreen(v.set(tp.x, FLOOR_Y - 0.22, tp.z + slotSize(E) * 0.6));
        el.style.left = s.x + "px"; el.style.top = s.y + "px";
      });
      if (overTag.dataset.e !== "") {
        const e = +overTag.dataset.e, tp = towers[e];
        if (tp) {
          const s = ctx.toScreen(v.set(tp.x, FLOOR_Y + tp.top + 0.42, tp.z));
          const W = host.clientWidth, w = overTag.offsetWidth;
          overTag.style.left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, s.x + w / 2 - 14)) + "px";   // starts at the tower, reads to the right
          overTag.style.top = Math.max(16, s.y) + "px";
        }
      }
    });

    // c: result from the lesson (routes, kept, demand, capacity); kinds and tokens; selected token
    function update(res, tokens, kinds, nExperts, selected, text) {
      E = nExperts; sel = selected;
      for (let i = 0; i < N_TOK; i++) {
        col.set(KIND_COL[kinds[i]]); tokCol[i * 3] = col.r; tokCol[i * 3 + 1] = col.g; tokCol[i * 3 + 2] = col.b;
        tokLabs[i].textContent = tokens[i];
        tokLabs[i].style.color = "#" + new THREE.Color(KIND_COL[kinds[i]]).getHexString();
      }
      tokGeo.attributes.color.needsUpdate = true;
      ringLab.textContent = text.router;

      // towers
      const sz = slotSize(E), cap = res.capacity;
      towers = [];
      let n = 0;
      const framePts = [];
      for (let e = 0; e < E; e++) {
        const tp = towerPos(e, E), used = res.demand[e];
        const top = Math.max(cap, used) * (SLOT_H + SLOT_GAP);
        towers.push({ x: tp.x, z: tp.z, top, used });
        for (let s = 0; s < used && n < MAX_SLOTS; s++) {
          const over = s >= cap;
          m4.compose(p3.set(tp.x, FLOOR_Y + SLOT_GAP + s * (SLOT_H + SLOT_GAP) + SLOT_H / 2, tp.z), q4, s3.set(sz, SLOT_H, sz));
          slotMesh.setMatrixAt(n, m4);
          const lit = sel >= 0 && res.routes[sel].experts.includes(e);
          slotMesh.setColorAt(n, col.setRGB(...(over ? [0.9, 0.12, 0.12] : lit ? [0.75, 0.48, 0.24] : [0.5, 0.21, 0.07])));
          n++;
        }
        // the room: a wire frame up to the capacity
        const h = cap * (SLOT_H + SLOT_GAP) + SLOT_GAP, x0 = tp.x - sz / 2 - 0.03, x1 = tp.x + sz / 2 + 0.03, z0 = tp.z - sz / 2 - 0.03, z1 = tp.z + sz / 2 + 0.03, y0 = FLOOR_Y, y1 = FLOOR_Y + h;
        const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
        for (let j = 0; j < 4; j++) {
          const [ax, az] = C[j], [bx, bz] = C[(j + 1) % 4];
          framePts.push(new THREE.Vector3(ax, y1, az), new THREE.Vector3(bx, y1, bz), new THREE.Vector3(ax, y0, az), new THREE.Vector3(bx, y0, bz), new THREE.Vector3(ax, y0, az), new THREE.Vector3(ax, y1, az));
        }
      }
      slotMesh.count = n;
      slotMesh.instanceMatrix.needsUpdate = true;
      if (slotMesh.instanceColor) slotMesh.instanceColor.needsUpdate = true;
      if (frames) { scene.remove(frames); frames.geometry.dispose(); }
      frames = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(framePts), new THREE.LineBasicMaterial({ color: 0xb8cbff, transparent: true, opacity: E > 16 ? 0.28 : 0.42, depthWrite: false, blending: THREE.AdditiveBlending }));
      scene.add(frames);

      // expert names, when there's room to read them
      expLabs.forEach((el) => el.remove()); expLabs.length = 0;
      if (E <= 8) for (let e = 0; e < E; e++) {
        const el = document.createElement("span"); el.className = "tag dim moe-exp"; el.textContent = "E" + (e + 1); host.appendChild(el); expLabs.push(el);
      }

      // routes: where each thread lands (the top of the slot it took, or the frame top if dropped)
      routes = [];
      const fill = new Array(E).fill(0);
      res.routes.forEach((r, i) => r.experts.forEach((e, j) => {
        const tp = towers[e], kept = res.kept[i][j];
        const slot = fill[e]++;
        const y = FLOOR_Y + SLOT_GAP + Math.min(slot, kept ? slot : cap) * (SLOT_H + SLOT_GAP) + (kept ? SLOT_H : 0.06);
        routes.push({ i, e, w: r.weights[j], kept, end: new THREE.Vector3(tp.x, kept ? y : FLOOR_Y + cap * (SLOT_H + SLOT_GAP) + SLOT_GAP + 0.04, tp.z) });
      }));

      // the most overfull expert gets a tag
      let worst = -1;
      res.demand.forEach((dd, e) => { if (dd > cap && (worst < 0 || dd > res.demand[worst])) worst = e; });
      overTag.dataset.e = worst >= 0 ? String(worst) : "";
      overTag.style.display = worst >= 0 ? "" : "none";
      if (worst >= 0) overTag.textContent = text.over(worst, res.demand[worst], cap);
    }
    return { update };
  }

  window.MoE3D = { create };
})();
