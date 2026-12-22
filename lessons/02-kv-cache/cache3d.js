// Lesson 02: the KV cache in 3D, built from cells.
//   x: tokens. Each column of cells stands for a slice of the tokens in the cache.
//   y: layers. One row of cells per layer (every layer keeps its own keys and values).
//   z: bytes each layer stores per token (2 x KV heads x head size x bytes).
// The glass chamber is the GPU's memory on the same scale: a dim block for the
// weights, then room for the cache. Columns that don't fit spill out in red.
(function () {
  "use strict";

  const WIDTH = 10;         // world units for the longest of (cache, GPU memory)
  const MAX_COLS = 140;     // columns drawn for the whole span
  const MAX_LAYERS = 80;
  const STACK_H = 2.4;      // the tallest stack (80 layers) is this high
  const Z_REF = 16384;      // bytes/token/layer of Llama 2 7B in fp16 -> depth Z_DEPTH
  const Z_DEPTH = 2.2;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fov: 30, camPos: [5.2, 4.6, 11.6], target: [0, 0.9, 0],
      bloom: { strength: 0.75, radius: 0.6, threshold: 0.5 }, autoRotate: 0.06, parallax: 0.7,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;

    scene.fog = new THREE.FogExp2(0x070812, 0.035);
    scene.add(new THREE.AmbientLight(0xbfd4ff, 0.18));
    const key = new THREE.DirectionalLight(0xffffff, 0.6); key.position.set(5, 9, 6); scene.add(key);
    const warm = new THREE.PointLight(0xff6b2c, 1.0, 16, 1.5); warm.position.set(-2, 1.2, 3); scene.add(warm);
    const cool = new THREE.PointLight(0x5aa2ff, 1.2, 18, 1.5); cool.position.set(4, 3, -4); scene.add(cool);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 96),
      new THREE.MeshStandardMaterial({ color: 0x06060b, metalness: 0.2, roughness: 0.9, envMapIntensity: 0.1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.012; scene.add(floor);
    const grid = new THREE.GridHelper(28, 56, 0x262636, 0x14141d);
    grid.material.transparent = true; grid.material.opacity = 0.5; scene.add(grid);

    // ---------------------------------------------------------- cells
    const cellGeo = new THREE.BoxGeometry(1, 1, 1); cellGeo.translate(0.5, 0.5, 0.5);
    const cellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, emissive: 0xff5a1a, emissiveIntensity: 0.08, roughness: 0.3, metalness: 0.05,
      clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.3,
    });
    const cells = new THREE.InstancedMesh(cellGeo, cellMat, MAX_COLS * MAX_LAYERS);
    cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // create the per-instance colour buffer before the first render, so the shader is built with it
    for (let i = 0; i < MAX_COLS * MAX_LAYERS; i++) cells.setColorAt(i, new THREE.Color(0xff7a32));
    cells.count = 0;
    scene.add(cells);
    const ORANGE = new THREE.Color(0xff7a32), DEEP = new THREE.Color(0x9a3410), RED = new THREE.Color(0xff3838), DEEP_RED = new THREE.Color(0x7a1414), HOT = new THREE.Color(0xfff0dc);

    // weights: a dim, solid block at the start of the GPU
    const weights = new THREE.Mesh(cellGeo, new THREE.MeshPhysicalMaterial({ color: 0x161924, roughness: 0.45, metalness: 0.5, clearcoat: 0.5, envMapIntensity: 0.25 }));
    scene.add(weights);
    const wGridTex = (() => {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const g = c.getContext("2d"); g.fillStyle = "#11131b"; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = "rgba(140,160,210,0.28)"; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62);
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
    })();
    weights.material.map = wGridTex; weights.material.emissive = new THREE.Color(0x3a4c7a); weights.material.emissiveMap = wGridTex; weights.material.emissiveIntensity = 0.6;
    const wEdges = new THREE.LineSegments(new THREE.EdgesGeometry(cellGeo), new THREE.LineBasicMaterial({ color: 0x5c6478, transparent: true, opacity: 0.6 }));
    scene.add(wEdges);

    // the GPU: a glass chamber with glowing edges
    const glass = new THREE.Mesh(cellGeo, new THREE.MeshPhysicalMaterial({
      color: 0x5aa2ff, transparent: true, opacity: 0.07, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
      envMapIntensity: 1.4, depthWrite: false,
    }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(cellGeo), new THREE.LineBasicMaterial({ color: 0x8cc2ff, transparent: true, opacity: 0.9 }));
    scene.add(glass, edges);

    // reading the cache: a light that sweeps along it once per generated token
    const sweep = new THREE.Mesh(cellGeo, new THREE.MeshBasicMaterial({ color: 0xffe2c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(sweep);

    // dust
    const dg = new THREE.BufferGeometry(), DN = ctx.small ? 120 : 260, dp = new Float32Array(DN * 3);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * 26; dp[i * 3 + 1] = Math.random() * 8 - 0.5; dp[i * 3 + 2] = (Math.random() - 0.5) * 18; }
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9cc4ff, size: 0.07, map: Scene3D.softDot(THREE), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);

    // HTML labels
    function tag(cls) { const d = document.createElement("div"); d.className = "tag " + (cls || ""); host.appendChild(d); return d; }
    const tTokens = tag(), tLayers = tag(), tFree = tag("free"), tW = tag("dim");

    // cur eases toward goal so changes animate; cols grows one column at a time
    const cur = { cache: 1, w: 1, free: 3, z: 1, cols: 0 };
    let goal = { cache: 1, w: 1, free: 3, z: 1, cols: 1, layers: 32, labels: {}, over: false };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), col = new THREE.Color();
    let x0 = -WIDTH / 2, flash = 0;

    ctx.onFrame((dt, time) => {
      for (const k of ["cache", "w", "free", "z"]) cur[k] = Scene3D.approach(cur[k], goal[k], dt, 4);
      // write new columns at a steady pace so you see the cache being filled
      if (cur.cols < goal.cols) cur.cols = Math.min(goal.cols, cur.cols + dt * Math.max(30, goal.cols * 0.9));
      else cur.cols = goal.cols;

      const L = goal.layers;
      const rowH = Math.min(0.075, STACK_H / L);
      const H = rowH * L;
      const total = cur.w + cur.cache, span = Math.max(total, cur.w + cur.free);
      x0 = -span / 2;
      const zOff = -cur.z / 2;
      const nCols = Math.floor(cur.cols);
      const colW = goal.cols > 0 ? cur.cache / goal.cols : 0;
      const gpuEnd = x0 + cur.w + cur.free;
      let n = 0;
      for (let c = 0; c < nCols; c++) {
        const x = x0 + cur.w + c * colW;
        const overflow = x + colW * 0.5 > gpuEnd + 1e-6;
        const newest = c >= nCols - 2;
        for (let l = 0; l < L; l++) {
          m4.compose(p3.set(x + colW * 0.08, l * rowH, zOff), q, s3.set(Math.max(0.002, colW * 0.84), rowH * 0.72, cur.z));
          cells.setMatrixAt(n, m4);
          const k = l / Math.max(1, L - 1);
          if (newest && cur.cols < goal.cols) col.copy(HOT);
          else if (overflow) col.copy(DEEP_RED).lerp(RED, 0.35 + 0.65 * k);
          else col.copy(DEEP).lerp(ORANGE, 0.3 + 0.7 * k);
          cells.setColorAt(n, col);
          n++;
        }
      }
      cells.count = n;
      cells.instanceMatrix.needsUpdate = true;
      if (cells.instanceColor) cells.instanceColor.needsUpdate = true;

      // weights block and GPU chamber
      weights.position.set(x0 + 0.02, 0, zOff + 0.02);
      weights.scale.set(Math.max(0.001, cur.w - 0.04), H, Math.max(0.001, cur.z - 0.04));
      wEdges.position.copy(weights.position); wEdges.scale.copy(weights.scale);
      wGridTex.repeat.set(Math.max(1, Math.round(cur.w * 6)), Math.max(1, Math.round(H * 6)));
      const pad = 0.08;
      glass.position.set(x0 - pad, -0.001, zOff - pad);
      glass.scale.set(cur.w + cur.free + pad * 2, H + pad * 2, cur.z + pad * 2);
      edges.position.copy(glass.position); edges.scale.copy(glass.scale);
      if (goal.over) flash = Math.min(1, flash + dt * 2); else flash = Math.max(0, flash - dt * 2);
      const pulse = 0.5 + 0.5 * Math.sin(time * (goal.over ? 6 : 2));
      edges.material.color.setRGB(0.55 + 0.45 * flash, 0.76 - 0.4 * flash, 1 - 0.75 * flash);
      edges.material.opacity = 0.55 + 0.35 * pulse;
      glass.material.color.setRGB(0.35 + 0.6 * flash, 0.64 - 0.4 * flash, 1 - 0.7 * flash);

      // sweep: reading the whole cache for the next token
      const u = (time * 0.5) % 1, cacheX = x0 + cur.w, len = Math.min(cur.cache, colW * nCols);
      sweep.visible = len > 0.05;
      sweep.position.set(cacheX + u * len - 0.03, -0.004, zOff - 0.02);
      sweep.scale.set(0.06, H + 0.008, cur.z + 0.04);
      sweep.material.opacity = 0.6 * Math.sin(Math.PI * u);
      warm.position.set(cacheX + len, 1.2, 2.5);
      warm.intensity = goal.over ? 0.6 : 1.0;
      dust.rotation.y = time * 0.01;

      place(tTokens, new THREE.Vector3(cacheX + len, H + 0.4, zOff + cur.z), goal.labels.tokens);
      place(tLayers, new THREE.Vector3(x0 - 0.35, H / 2, zOff + cur.z), goal.labels.layers);
      place(tFree, new THREE.Vector3(gpuEnd, -0.4, zOff + cur.z), goal.labels.free);
      place(tW, new THREE.Vector3(x0 + cur.w / 2, H / 2, zOff + cur.z + 0.05), cur.w > 0.6 ? goal.labels.weights : "");
    });

    function place(el, v, text) {
      const p = ctx.toScreen(v);
      el.textContent = text || "";
      el.style.left = p.x + "px"; el.style.top = p.y + "px";
      el.style.display = p.behind || !text ? "none" : "";
    }

    // cfg: { layers, kvHeads, headDim, bytes, tokens, fitTokens, weightTokens, labels }
    // weightTokens: how many tokens of cache the weights' bytes would hold (puts both on one scale)
    function update(cfg) {
      const perLayer = 2 * cfg.kvHeads * cfg.headDim * cfg.bytes;
      const wT = Math.max(0, cfg.weightTokens || 0), fT = Math.max(0, cfg.fitTokens);
      const span = Math.max(cfg.tokens + wT, fT + wT, 1);
      const cache = (cfg.tokens / span) * WIDTH;
      goal = {
        cache,
        w: (wT / span) * WIDTH,
        free: (fT / span) * WIDTH,
        z: Math.max(0.12, (perLayer / Z_REF) * Z_DEPTH),
        cols: Math.max(1, Math.min(MAX_COLS, Math.round((cache / WIDTH) * MAX_COLS))),
        layers: Math.min(MAX_LAYERS, cfg.layers),
        labels: cfg.labels,
        over: cfg.tokens > fT,
      };
      if (cur.cols > goal.cols) cur.cols = goal.cols;
    }
    return { update };
  }

  window.KVCache3D = { create };
})();
