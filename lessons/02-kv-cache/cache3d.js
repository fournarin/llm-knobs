// Lesson 02: the KV cache as a 3D block.
//   x: tokens in the cache (tokens per request x requests)
//   y: layers, one glowing slab per layer
//   z: bytes each layer stores per token (2 x KV heads x head size x bytes)
// The glass box is what is left on the GPU after the weights, on the same
// scale, so you can see whether the cache fits.
(function () {
  "use strict";

  const WIDTH = 9;          // world units for the longest of (cache, free memory)
  const LAYER_H = 0.05;     // height of one layer slab
  const Z_REF = 16384;      // bytes/token/layer of Llama 2 7B in fp16 -> depth Z_DEPTH
  const Z_DEPTH = 2.4;
  const MAX_LAYERS = 80;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fov: 30, camPos: [6.4, 5.0, 11.2], target: [0.3, 0.7, 0],
      bloom: { strength: 0.55, radius: 0.5, threshold: 0.42 }, autoRotate: 0.08,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;

    scene.fog = new THREE.Fog(0x06060a, 16, 34);
    scene.add(new THREE.AmbientLight(0xffffff, 0.22));
    const key = new THREE.DirectionalLight(0xffffff, 0.55); key.position.set(5, 9, 6); scene.add(key);
    const warm = new THREE.PointLight(0xff6b2c, 0.9, 18); warm.position.set(-3, 3, 3); scene.add(warm);
    const cool = new THREE.PointLight(0x5aa2ff, 0.8, 18); cool.position.set(5, 2, -4); scene.add(cool);

    const grid = new THREE.GridHelper(24, 48, 0x1d1d26, 0x121218);
    grid.material.transparent = true; grid.material.opacity = 0.32;
    scene.add(grid);

    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0.5, 0.5, 0.5);   // grow from the corner, not the centre

    function slabs(color, emissive) {
      const m = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.22, roughness: 0.45, metalness: 0.1 });
      const mesh = new THREE.InstancedMesh(box, m, MAX_LAYERS);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      scene.add(mesh);
      return mesh;
    }
    const inside = slabs(0xb8481a, 0xff5a1a);
    const over = slabs(0xb02a2a, 0xff2020);
    // per-layer brightness so the stack reads as layers, brighter at the top
    const col = new THREE.Color();
    for (let i = 0; i < MAX_LAYERS; i++) {
      const k = 0.45 + 0.55 * (i / (MAX_LAYERS - 1));
      inside.setColorAt(i, col.setRGB(k, k, k));
      over.setColorAt(i, col.setRGB(k, k, k));
    }

    // free GPU memory: glass box + bright edges
    const glass = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.06, depthWrite: false }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0x7db8ff, transparent: true, opacity: 0.9 }));
    scene.add(glass, edges);

    // the token being written right now: a thin bright sheet at the end of the cache
    const head = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: 0.55 }));
    scene.add(head);

    // HTML labels
    function tag(cls) { const d = document.createElement("div"); d.className = "tag " + (cls || ""); host.appendChild(d); return d; }
    const tTokens = tag(), tLayers = tag(), tFree = tag();

    const cur = { x: 1, cap: 4, y: 1, z: 1 };
    let goal = { x: 1, cap: 4, y: 1, z: 1, layers: 32, labels: { tokens: "", layers: "", free: "" }, over: false };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
    const x0 = -WIDTH / 2;

    ctx.onFrame((dt, time) => {
      cur.x = Scene3D.approach(cur.x, goal.x, dt, 5);
      cur.cap = Scene3D.approach(cur.cap, goal.cap, dt, 5);
      cur.y = Scene3D.approach(cur.y, goal.y, dt, 5);
      cur.z = Scene3D.approach(cur.z, goal.z, dt, 5);
      const L = goal.layers, gap = 0.3;
      const insideX = Math.min(cur.x, cur.cap), overX = Math.max(0, cur.x - cur.cap);
      const zOff = -cur.z / 2;
      inside.count = L; over.count = overX > 0.001 ? L : 0;
      for (let i = 0; i < L; i++) {
        const y = i * LAYER_H * cur.y;
        const h = LAYER_H * cur.y * (1 - gap);
        m4.compose(p3.set(x0, y, zOff), q, s3.set(Math.max(0.001, insideX), h, cur.z));
        inside.setMatrixAt(i, m4);
        if (over.count) {
          m4.compose(p3.set(x0 + insideX, y, zOff), q, s3.set(overX, h, cur.z));
          over.setMatrixAt(i, m4);
        }
      }
      inside.instanceMatrix.needsUpdate = true;
      over.instanceMatrix.needsUpdate = true;
      inside.instanceColor.needsUpdate = true;

      const H = Math.max(0.05, L * LAYER_H * cur.y);
      const pad = 0.06;
      glass.position.set(x0 - pad, -0.001, zOff - pad);
      glass.scale.set(cur.cap + pad * 2, H + pad, cur.z + pad * 2);
      edges.position.copy(glass.position); edges.scale.copy(glass.scale);
      edges.material.opacity = 0.55 + 0.25 * Math.sin(time * 2);

      head.position.set(x0 + cur.x - 0.02, 0, zOff - 0.01);
      head.scale.set(0.04, H, cur.z + 0.02);
      head.visible = cur.x > 0.05;
      warm.intensity = goal.over ? 0.5 : 0.9;

      place(tTokens, new THREE.Vector3(x0 + cur.x, H + 0.35, zOff + cur.z), goal.labels.tokens);
      place(tLayers, new THREE.Vector3(x0 - 0.25, H / 2, zOff + cur.z), goal.labels.layers);
      place(tFree, new THREE.Vector3(x0 + cur.cap, -0.35, zOff - 0.2), goal.labels.free);
    });

    function place(el, v, text) {
      const p = ctx.toScreen(v);
      el.textContent = text;
      el.style.left = p.x + "px"; el.style.top = p.y + "px";
      el.style.display = p.behind || !text ? "none" : "";
    }

    // cfg: { layers, kvHeads, headDim, bytes, tokens, fitTokens, labels }
    function update(cfg) {
      const perLayer = 2 * cfg.kvHeads * cfg.headDim * cfg.bytes;
      const span = Math.max(cfg.tokens, cfg.fitTokens, 1);
      goal = {
        x: (cfg.tokens / span) * WIDTH,
        cap: (Math.max(cfg.fitTokens, 0) / span) * WIDTH,
        y: 1,
        z: Math.max(0.12, (perLayer / Z_REF) * Z_DEPTH),
        layers: Math.min(MAX_LAYERS, cfg.layers),
        labels: cfg.labels,
        over: cfg.tokens > cfg.fitTokens,
      };
    }
    return { update };
  }

  window.KVCache3D = { create };
})();
