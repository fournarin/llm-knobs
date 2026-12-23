// Lesson 02: the KV cache in 3D.
//   x: tokens. The cache grows to the right, one token after another.
//   y: layers. Every layer keeps its own keys and values, so the cache is a
//      stack of thin plates, one per layer.
//   z: bytes each layer stores per token (2 x KV heads x head size x bytes).
// The outlined box is the GPU's memory on the same scale: the weights sit at
// the start, the cache fills the rest, and whatever doesn't fit turns red.
// Thin threads run from the whole cache to the newest token: to write one
// more token, the model reads every key and value it has stored.
(function () {
  "use strict";

  const WIDTH = 10;         // world units for the longest of (cache, GPU memory)
  const MAX_LAYERS = 80;
  const STACK_H = 3.0;      // the tallest stack (80 layers) is this high
  const Z_REF = 16384;      // bytes/token/layer of Llama 2 7B in fp16 -> depth Z_DEPTH
  const Z_DEPTH = 2.4;

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 12.5, fov: 28, camPos: [3.4, 6.4, 12.6], target: [0.1, 1.05, 0],
      bloom: { strength: 0.95, radius: 0.7, threshold: 0.16 }, autoRotate: 0.035, parallax: 0.8,
      environment: false, vignette: true,
    });
    if (!ctx) return { update() {} };
    const { THREE, scene } = ctx;
    // the same deep network as the other scenes, low and behind the GPU
    Scene3D.backdrop(ctx, { nodes: 380, spread: [34, 16], z: [-7, -18], seed: 22, nearZ: [5, 8], y: 1.2, lines: 0.1 });

    const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0.5, 0.5, 0.5);
    const U = {
      uTime: { value: 0 },
      uX0: { value: 0 },        // cache start
      uLen: { value: 1 },       // cache length drawn so far
      uGpuEnd: { value: 5 },    // end of GPU memory
      uWrite: { value: 0 },     // 1 while new tokens are being written
      uOver: { value: 0 },
    };

    // ---------------------------------------------------------- layer plates
    const plateMat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `
        varying vec3 vW; varying vec2 vUv; varying vec3 vN;
        void main() { vUv = uv; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uTime, uX0, uLen, uGpuEnd, uWrite;
        varying vec3 vW; varying vec2 vUv; varying vec3 vN;
        void main() {
          float f = clamp((vW.x - uX0) / max(uLen, 1e-3), 0.0, 1.0);
          // token ticks along the plate
          float tick = smoothstep(0.82, 1.0, abs(fract(vW.x * 9.0) - 0.5) * 2.0);
          // a bright frame at the plate's edges
          vec2 e = min(vUv, 1.0 - vUv);
          float edge = 1.0 - smoothstep(0.0, 0.06, min(e.x, e.y));
          vec3 old = vec3(0.45, 0.1, 0.02), fresh = vec3(1.0, 0.5, 0.16), hot = vec3(1.0, 0.86, 0.7);
          vec3 col = mix(old, fresh, pow(f, 1.6));
          // the newest tokens glow while they are written
          col = mix(col, hot, smoothstep(0.92, 1.0, f) * (0.35 + 0.65 * uWrite));
          float over = step(uGpuEnd, vW.x);
          col = mix(col, vec3(0.85, 0.12, 0.12), over);
          // a read sweep: each new token reads the whole cache
          float sweep = exp(-pow((f - fract(uTime * 0.45)) * 14.0, 2.0));
          float top = abs(vN.y) > 0.5 ? 1.0 : 0.55;
          float a = (0.07 + 0.12 * tick + 0.45 * edge + 0.28 * sweep * (1.0 - 0.7 * over)) * top * (1.0 - 0.55 * over);
          gl_FragColor = vec4(col * a, 1.0);
        }`,
    });
    const plates = [];
    for (let l = 0; l < MAX_LAYERS; l++) {
      const m = new THREE.Mesh(box, plateMat); m.visible = false; scene.add(m); plates.push(m);
    }

    // ---------------------------------------------------------- weights
    const weightMat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uTime; varying vec3 vW; varying vec2 vUv;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          // a chip-like surface: tiles of tiny lit cells, a few of them blinking
          vec2 g = vec2(vW.x + vW.z * 0.7, vW.y) * 16.0;
          vec2 cell = floor(g), fr = fract(g) - 0.5;
          float sq = 1.0 - smoothstep(0.26, 0.34, max(abs(fr.x), abs(fr.y)));
          float r = h(cell);
          float tw = 0.25 + 0.75 * step(0.82, fract(r * 7.0 + floor(uTime * 0.7 + r * 5.0) * 0.37));
          vec2 tile = abs(fract(g / 8.0) - 0.5);
          float lane = 1.0 - smoothstep(0.47, 0.5, max(tile.x, tile.y));
          vec2 e = min(vUv, 1.0 - vUv);
          float edge = 1.0 - smoothstep(0.0, 0.02, min(e.x, e.y));
          vec3 col = mix(vec3(0.28, 0.4, 1.0), vec3(0.6, 0.75, 1.0), tw);
          float a = sq * lane * 0.16 * tw + (1.0 - lane) * 0.1 + edge * 0.35 + 0.015;
          gl_FragColor = vec4(col * a, 1.0);
        }`,
    });
    const weights = new THREE.Mesh(box, weightMat); scene.add(weights);

    // ---------------------------------------------------------- GPU outline
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x8cc2ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    const gpu = new THREE.LineSegments(new THREE.EdgesGeometry(box), edgeMat); scene.add(gpu);
    const floorMat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() { float d = length(vUv - 0.5); float a = smoothstep(0.5, 0.0, d) * 0.07; gl_FragColor = vec4(vec3(0.35, 0.55, 1.0) * a, 1.0); }`,
    });
    const glowFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), floorMat); glowFloor.rotation.x = -Math.PI / 2; scene.add(glowFloor);

    // ---------------------------------------------------------- attention threads
    const N_TH = ctx.small ? 180 : 360, TSEG = 24;
    const tBase = new Float32Array(TSEG * 2);
    for (let s = 0; s < TSEG; s++) { tBase[s * 2] = s / TSEG; tBase[s * 2 + 1] = (s + 1) / TSEG; }
    const tGeo = new THREE.InstancedBufferGeometry();
    tGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TSEG * 2 * 3), 3));
    tGeo.setAttribute("aU", new THREE.BufferAttribute(tBase, 1));
    const rnd = LK.rng(5), aR = new Float32Array(N_TH * 4);
    for (let i = 0; i < N_TH; i++) { aR[i * 4] = Math.pow(rnd(), 0.8); aR[i * 4 + 1] = rnd(); aR[i * 4 + 2] = rnd(); aR[i * 4 + 3] = rnd(); }
    tGeo.setAttribute("aR", new THREE.InstancedBufferAttribute(aR, 4));
    tGeo.instanceCount = N_TH;
    const TU = {
      uTime: U.uTime,
      uA: { value: new THREE.Vector3() },   // cache box min corner
      uB: { value: new THREE.Vector3() },   // cache box size
      uQ: { value: new THREE.Vector3() },   // the newest token
      uGain: { value: 1 },
    };
    const threadMat = new THREE.ShaderMaterial({
      uniforms: TU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aU; attribute vec4 aR;
        uniform vec3 uA, uB, uQ; uniform float uTime;
        varying float vU; varying float vS;
        void main() {
          vec3 s = uA + vec3(aR.x, aR.y, aR.z) * uB;
          vec3 mid = mix(s, uQ, 0.5) + vec3(0.0, 0.9 + aR.w * 0.8, 0.0);
          float t = aU, m = 1.0 - t;
          vec3 p = m * m * s + 2.0 * m * t * mid + t * t * uQ;
          vU = aU; vS = aR.w;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `
        uniform float uTime, uGain; varying float vU; varying float vS;
        void main() {
          float head = fract(uTime * (0.35 + vS * 0.3) + vS * 9.0);
          float d = vU - head;
          float packet = exp(-d * d * 500.0);
          float ends = smoothstep(0.0, 0.08, vU) * smoothstep(1.0, 0.9, vU);
          vec3 col = mix(vec3(1.0, 0.45, 0.15), vec3(1.0, 0.9, 0.8), vU);
          float a = (0.03 + packet * 0.55) * ends * uGain;
          gl_FragColor = vec4(col * a, 1.0);
        }`,
    });
    const threads = new THREE.LineSegments(tGeo, threadMat); threads.frustumCulled = false; scene.add(threads);
    const qGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: Scene3D.softDot(THREE), color: 0xffc9a0, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    qGlow.scale.set(0.5, 0.5, 1); scene.add(qGlow);
    const qCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: Scene3D.softDot(THREE), color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    qCore.scale.set(0.14, 0.14, 1); scene.add(qCore);

    // ---------------------------------------------------------- specks
    const dg = new THREE.BufferGeometry(), DN = ctx.small ? 90 : 200, dp = new Float32Array(DN * 3);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - 0.5) * 24; dp[i * 3 + 1] = rnd() * 7 - 1; dp[i * 3 + 2] = (rnd() - 0.5) * 14 - 2; }
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9cc4ff, size: 0.05, map: Scene3D.softDot(THREE), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);

    // ---------------------------------------------------------- labels
    function tag(cls) { const d = document.createElement("div"); d.className = "tag " + (cls || ""); host.appendChild(d); return d; }
    const tTokens = tag(), tLayers = tag("dim"), tFree = tag("free"), tW = tag("dim"), tOver = tag("over");

    const cur = { cache: 0, w: 1, free: 3, z: 1 };
    let goal = { cache: 1, w: 1, free: 3, z: 1, layers: 32, labels: {}, over: false };
    let writing = 0, first = true;

    ctx.onFrame((dt, time) => {
      const grow = goal.cache > cur.cache + 1e-3;
      // write new tokens at a steady pace so you see the cache being filled
      if (grow) cur.cache = Math.min(goal.cache, cur.cache + dt * Math.max(1.6, goal.cache * 0.9));
      else cur.cache = Scene3D.approach(cur.cache, goal.cache, dt, 6);
      for (const k of ["w", "free", "z"]) cur[k] = Scene3D.approach(cur[k], goal[k], dt, 4);
      writing = Scene3D.approach(writing, grow ? 1 : 0, dt, grow ? 10 : 2);

      const L = goal.layers;
      const pitch = Math.min(0.1, STACK_H / L);
      const H = pitch * L, thick = pitch * 0.34;
      const span = Math.max(cur.w + cur.cache, cur.w + cur.free);
      const x0 = -span / 2, zOff = -cur.z / 2;
      const cacheX = x0 + cur.w, gpuEnd = x0 + cur.w + cur.free;
      const len = Math.max(0.0005, cur.cache);

      for (let l = 0; l < MAX_LAYERS; l++) {
        const p = plates[l];
        p.visible = l < L && cur.cache > 0.002;
        if (!p.visible) continue;
        p.position.set(cacheX, l * pitch, zOff);
        p.scale.set(len, thick, cur.z);
      }
      U.uTime.value = time; U.uX0.value = cacheX; U.uLen.value = len; U.uGpuEnd.value = gpuEnd; U.uWrite.value = writing;

      weights.position.set(x0, 0, zOff);
      weights.scale.set(Math.max(0.001, cur.w - 0.03), H, cur.z);
      const pad = 0.08;
      gpu.position.set(x0 - pad, -pad * 0.5, zOff - pad);
      gpu.scale.set(cur.w + cur.free + pad * 2, H + pad * 1.5, cur.z + pad * 2);
      const over = goal.over ? 1 : 0;
      U.uOver.value = Scene3D.approach(U.uOver.value, over, dt, 3);
      const pulse = 0.5 + 0.5 * Math.sin(time * (goal.over ? 6 : 1.6));
      const o = U.uOver.value;
      edgeMat.color.setRGB(0.55 + 0.45 * o, 0.76 - 0.5 * o, 1 - 0.8 * o);
      edgeMat.opacity = 0.5 + 0.3 * pulse;
      glowFloor.position.set(0, -0.02, 0); glowFloor.scale.set(span + 6, cur.z + 6, 1);

      // threads: from all over the cache to the newest token, just past its end
      TU.uA.value.set(cacheX, 0, zOff);
      TU.uB.value.set(len, H, cur.z);
      TU.uQ.value.set(cacheX + len + 0.25, H + 0.55, zOff + cur.z / 2);
      TU.uGain.value = Math.min(1, len * 1.2) * (goal.over ? 0.7 : 1);
      threads.visible = len > 0.05;
      qGlow.position.copy(TU.uQ.value); qCore.position.copy(TU.uQ.value);
      const qs = 0.45 + 0.12 * Math.sin(time * 3) + writing * 0.2;
      qGlow.scale.set(qs, qs, 1);
      qGlow.visible = qCore.visible = threads.visible;
      dust.rotation.y = time * 0.01;

      place(tTokens, new THREE.Vector3(cacheX + len + 0.25, H + 0.95, zOff + cur.z / 2), goal.labels.tokens);
      place(tLayers, new THREE.Vector3(x0 - 0.2, H * 0.5, zOff + cur.z), goal.over && ctx.small ? "" : goal.labels.layers, "right");   // small screens: the warning wins the space
      place(tFree, new THREE.Vector3(gpuEnd, -0.3, zOff + cur.z), goal.labels.free, "right");
      place(tW, new THREE.Vector3(x0 + cur.w / 2, H + 0.32, zOff + cur.z / 2), cur.w > 0.6 ? goal.labels.weights : "");
      apart(tW, tTokens);
      // the red tag sits over the part of the cache that doesn't fit
      place(tOver, new THREE.Vector3((Math.max(gpuEnd, cacheX) + cacheX + len) / 2, H * 0.5, zOff + cur.z), goal.over ? goal.labels.over : "");
      apart(tOver, tTokens); apart(tOver, tW);
    });

    function place(el, v, text, align) {
      const p = ctx.toScreen(v);
      el.textContent = text || "";
      el.style.transform = "none";
      el.style.display = p.behind || !text ? "none" : "";
      if (el.style.display === "none") return;
      const w = el.offsetWidth, h = el.offsetHeight, W = host.clientWidth, Hh = host.clientHeight;
      let x = align === "right" ? p.x - w : align === "left" ? p.x : p.x - w / 2;
      x = Math.max(6, Math.min(W - w - 6, x));
      const y = Math.max(6, Math.min(Hh - h - 6, p.y - h / 2));
      el.style.left = x + "px"; el.style.top = y + "px";
    }
    function apart(a, b) {
      if (a.style.display === "none" || b.style.display === "none") return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      if (ra.right > rb.left && ra.left < rb.right && ra.bottom > rb.top && ra.top < rb.bottom) a.style.top = (parseFloat(a.style.top) + rb.bottom - ra.top + 4) + "px";
    }

    // cfg: { layers, kvHeads, headDim, bytes, tokens, fitTokens, weightTokens, labels }
    // weightTokens: how many tokens of cache the weights' bytes would hold (puts both on one scale)
    function update(cfg) {
      const perLayer = 2 * cfg.kvHeads * cfg.headDim * cfg.bytes;
      const wT = Math.max(0, cfg.weightTokens || 0), fT = Math.max(0, cfg.fitTokens);
      const span = Math.max(cfg.tokens + wT, fT + wT, 1);
      goal = {
        cache: (cfg.tokens / span) * WIDTH,
        w: (wT / span) * WIDTH,
        free: (fT / span) * WIDTH,
        z: Math.max(0.12, (perLayer / Z_REF) * Z_DEPTH),
        layers: Math.min(MAX_LAYERS, cfg.layers),
        labels: cfg.labels,
        over: cfg.tokens > fT,
      };
      if (cur.cache > goal.cache) cur.cache = goal.cache;
      if (first) { Object.assign(cur, { cache: goal.cache, w: goal.w, free: goal.free, z: goal.z }); first = false; }
    }
    return { update };
  }

  window.KVCache3D = { create };
})();
