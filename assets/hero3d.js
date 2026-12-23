// Home page hero: the next-token fan.
//
// Hundreds of thin light threads come in from the prompt on the left, squeeze
// through the temperature ring in the middle, and fan out to the 12 candidate
// next tokens on the right. Each token gets a share of the threads equal to
// its probability, softmax(logits / T), so turning the temperature up visibly
// spreads the fan and turning it down funnels almost everything into one
// token. Every second or so one token is sampled, its threads light up, and it
// is written after the prompt.
//
// The prompts and logits are the same hand-written ones lesson 01 uses. Drag
// sideways to turn the temperature; left alone it sweeps by itself.
(function () {
  "use strict";
  const T_MIN = 0.2, T_MAX = 2.0;

  // opts.auto: sweep the temperature and sample by itself (home page).
  // Otherwise call fan.set({ tokens, probs, temp }) and fan.pulse(index);
  // opts.onTemp(t) is called when the learner drags the fan sideways.
  function create(host, opts) {
  opts = opts || {};
  let temp = 0.8, manualUntil = 0;
  let ext = null;

  const ctx = Scene3D.createScene({
    container: host, fitWidth: opts.fitWidth, fov: 30, camPos: opts.camPos || [-4.0, 1.6, 8.3], target: opts.target || [0.3, 0, 0],
    bloom: { strength: 1.05, radius: 0.75, threshold: 0.12 }, autoRotate: 0, parallax: 1.1,
    environment: false, alphaFromLuma: true, vignette: false,
    onDrag: (dx) => {
      temp = Math.min(T_MAX, Math.max(T_MIN, temp + dx * 0.006));
      manualUntil = performance.now() + 5000;
      if (opts.onTemp) opts.onTemp(temp);
    },
  });
  if (!ctx) return null;
  const { THREE, scene } = ctx;
  host.classList.add("hero-live");

  const N_TOK = 12;
  const N_FIL = ctx.small ? 520 : 1100;       // threads
  const SEG = 40;                              // segments per thread
  const CORE = new THREE.Vector3(-1.05, 0, 0);
  const rnd = LK.rng(11);

  // ---------------------------------------------------------------- token anchors
  // ranked top to bottom on a gentle arc that curves away from the camera
  const anchors = [];
  for (let i = 0; i < N_TOK; i++) {
    const s = i / (N_TOK - 1) - 0.5;                   // -0.5 .. 0.5
    anchors.push(new THREE.Vector3(1.35 + 0.5 * Math.cos(s * Math.PI), 2.05 - (i / (N_TOK - 1)) * 4.1, -3.2 * s * s));
  }

  // ---------------------------------------------------------------- threads
  const base = new THREE.BufferGeometry();
  const uArr = new Float32Array(SEG * 2);
  for (let s = 0; s < SEG; s++) { uArr[s * 2] = s / SEG; uArr[s * 2 + 1] = (s + 1) / SEG; }
  base.setAttribute("aU", new THREE.BufferAttribute(uArr, 1));
  base.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SEG * 2 * 3), 3));   // unused, keeps three happy
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = null;
  geo.attributes.aU = base.attributes.aU;
  geo.attributes.position = base.attributes.position;
  geo.instanceCount = N_FIL;

  const aStart = new Float32Array(N_FIL * 3), aEnd = new Float32Array(N_FIL * 3), aSeed = new Float32Array(N_FIL), aTok = new Float32Array(N_FIL);
  const endGoal = new Float32Array(N_FIL * 3), jitter = new Float32Array(N_FIL * 3), quant = new Float32Array(N_FIL);
  for (let f = 0; f < N_FIL; f++) {
    // the prompt side: threads arrive from a wide, deep cloud
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    aStart[f * 3] = -4.6 - rnd() * 1.4;
    aStart[f * 3 + 1] = Math.sin(a) * r * 2.3;
    aStart[f * 3 + 2] = Math.cos(a) * r * 2.0 - 0.4;
    aSeed[f] = rnd();
    const ja = rnd() * Math.PI * 2, jr = Math.sqrt(rnd());
    jitter[f * 3] = 0; jitter[f * 3 + 1] = Math.sin(ja) * jr; jitter[f * 3 + 2] = Math.cos(ja) * jr;
    quant[f] = (f + 0.5) / N_FIL;
    aTok[f] = 0;
    aEnd[f * 3] = anchors[0].x; aEnd[f * 3 + 1] = anchors[0].y; aEnd[f * 3 + 2] = anchors[0].z;
  }
  // shuffle the quantiles so neighbouring starts don't all go to the same token
  for (let i = N_FIL - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = quant[i]; quant[i] = quant[j]; quant[j] = t; }
  const attStart = new THREE.InstancedBufferAttribute(aStart, 3);
  const attEnd = new THREE.InstancedBufferAttribute(aEnd, 3); attEnd.setUsage(THREE.DynamicDrawUsage);
  const attSeed = new THREE.InstancedBufferAttribute(aSeed, 1);
  const attTok = new THREE.InstancedBufferAttribute(aTok, 1); attTok.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("aStart", attStart);
  geo.setAttribute("aEnd", attEnd);
  geo.setAttribute("aSeed", attSeed);
  geo.setAttribute("aTok", attTok);

  const uniforms = {
    uTime: { value: 0 },
    uCore: { value: CORE },
    uProb: { value: new Array(N_TOK).fill(0) },
    uPulseTok: { value: -1 },
    uPulseHead: { value: -1 },
    uFlash: { value: new Array(N_TOK).fill(0) },
    uWaist: { value: 0.16 },
    uGain: { value: ctx.small ? 1.4 : 1.0 },
    uCount: { value: N_FIL },
  };
  const threadMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aU; attribute vec3 aStart; attribute vec3 aEnd; attribute float aSeed; attribute float aTok;
      uniform float uTime; uniform vec3 uCore; uniform float uProb[${N_TOK}]; uniform float uFlash[${N_TOK}];
      uniform float uPulseTok; uniform float uPulseHead; uniform float uWaist;
      uniform float uCount;
      varying float vU; varying vec3 vCol; varying float vA; varying float vSeed; varying float vPick; varying float vCrowd;
      vec3 bez(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
        float m = 1.0 - t;
        return m*m*m*a + 3.0*m*m*t*b + 3.0*m*t*t*c + t*t*t*d;
      }
      void main() {
        float u = aU;
        // each thread passes the ring at its own spot inside a small waist
        float wa = aSeed * 6.2831, wr = sqrt(fract(aSeed * 13.7));
        vec3 core = uCore + vec3(0.0, sin(wa), cos(wa)) * wr * uWaist;
        vec3 p;
        if (u < 0.5) {
          float t = u * 2.0;
          p = bez(aStart, aStart + vec3(1.9, 0.0, 0.0), core - vec3(1.35, 0.0, 0.0), core, t);
        } else {
          float t = (u - 0.5) * 2.0;
          p = bez(core, core + vec3(1.15, 0.0, 0.0), aEnd - vec3(1.1, 0.0, 0.0), aEnd, t);
        }
        // a slow drift so the bundle breathes
        float env = sin(3.14159 * u);
        p.y += sin(u * 9.0 + uTime * 0.7 + aSeed * 40.0) * 0.035 * env;
        p.z += cos(u * 7.0 + uTime * 0.6 + aSeed * 23.0) * 0.045 * env;

        int ti = int(aTok + 0.5);
        float prob = uProb[ti];
        float heat = clamp(sqrt(prob) * 1.25, 0.0, 1.0);
        vec3 cold = vec3(0.22, 0.48, 1.0);
        vec3 hot = mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.78, 0.45), smoothstep(0.55, 1.0, heat));
        vec3 outCol = mix(vec3(0.42, 0.36, 1.0), hot, smoothstep(0.05, 0.6, heat));
        vec3 inCol = cold;
        float k = smoothstep(0.38, 0.62, u);
        vCol = mix(inCol, outCol, k);
        // near the ring everything runs white hot
        vCol = mix(vCol, vec3(1.0, 0.92, 0.85), exp(-pow((u - 0.5) * 9.0, 2.0)) * 0.35);
        vPick = (abs(aTok - uPulseTok) < 0.5) ? 1.0 : 0.0;
        // keep crowded parts from piling up into a white blob: fewer, brighter threads read better
        float crowdAll = clamp(min(2.4 / sqrt(prob * uCount + 1.0), 34.0 / (prob * uCount + 1.0)), 0.02, 1.0);
        float crowd = mix(1.0, crowdAll, k);
        float waist = mix(1.0, 0.1, exp(-pow((u - 0.5) * 5.2, 2.0)));
        vCrowd = crowdAll;   // the pick pulse runs along every one of a token's threads, before the ring too
        // the incoming bundle is every thread at once, so it gets a lower base, or it burns white before the ring
        vA = ((mix(0.26, 0.5, k) + 0.9 * k * heat) * crowd + uFlash[ti] * 0.5 * k * crowd) * waist;
        vU = u; vSeed = aSeed;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime; uniform float uPulseHead; uniform float uGain;
      varying float vU; varying vec3 vCol; varying float vA; varying float vSeed; varying float vPick; varying float vCrowd;
      void main() {
        float ends = smoothstep(0.0, 0.12, vU) * smoothstep(1.0, 0.93, vU);
        // data packets running along each thread
        float head = fract(uTime * (0.10 + vSeed * 0.12) + vSeed * 7.0);
        float d = vU - head;
        float packet = exp(-d * d * 900.0) * (0.6 + 0.4 * step(0.5, fract(vSeed * 31.0)));
        float base = 0.075 + packet * 0.9;
        // the sampled token's threads light up as the pulse passes
        float pick = vPick * smoothstep(uPulseHead - 0.35, uPulseHead, vU) * (1.0 - smoothstep(uPulseHead, uPulseHead + 0.03, vU)) * 0.9 * vCrowd;
        // keep the pulse from flaring where every thread squeezes through the ring
        float kf = smoothstep(0.38, 0.62, vU);
        pick *= mix(1.0, 0.1, exp(-pow((vU - 0.5) * 5.2, 2.0))) * mix(0.35, 1.0, kf);
        float a = (base * vA + pick) * ends * uGain;
        gl_FragColor = vec4(vCol * a, 1.0);
      }`,
  });
  const threads = new THREE.LineSegments(geo, threadMat);
  threads.frustumCulled = false;
  scene.add(threads);

  // ---------------------------------------------------------------- the ring
  const ringGroup = new THREE.Group(); ringGroup.position.copy(CORE); ringGroup.rotation.y = -Math.PI / 2; scene.add(ringGroup);
  const ringMetal = new THREE.MeshStandardMaterial({ color: 0x15151d, metalness: 0.9, roughness: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 24, 160), ringMetal); ringGroup.add(ring);
  const ringEdge = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 8, 200), new THREE.MeshBasicMaterial({ color: 0xff8a4c, transparent: true, opacity: 0.9 }));
  ringEdge.position.z = 0.07; ringGroup.add(ringEdge);
  // a 270° temperature scale around the ring, cool to hot
  const SCALE_START = Math.PI * 1.25, SCALE_SPAN = Math.PI * 1.5, SEGS = 48, segs = [];
  for (let i = 0; i < SEGS; i++) {
    const a = SCALE_START - (i + 0.5) / SEGS * SCALE_SPAN;
    const c = new THREE.Color(0x4f8dff).lerp(new THREE.Color(0xff6b2c), i / (SEGS - 1));
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.01), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2 }));
    m.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.02); m.rotation.z = a - Math.PI / 2;
    ringGroup.add(m); segs.push(m);
  }
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: Scene3D.softDot(THREE), color: 0xffb27a, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
  coreGlow.scale.set(0.8, 0.8, 1); coreGlow.position.copy(CORE); scene.add(coreGlow);

  // ---------------------------------------------------------------- token orbs
  const orbs = anchors.map((p) => {
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: Scene3D.softDot(THREE), color: 0xff8a4c, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.copy(p); scene.add(glow);
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: Scene3D.softDot(THREE), color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    dot.position.copy(p); scene.add(dot);
    return { glow, dot, flash: 0, scale: 0.2 };
  });
  const labels = document.createElement("div"); labels.className = "hero-labels"; host.appendChild(labels);
  orbs.forEach((o) => {
    o.lab = document.createElement("span"); o.lab.className = "hero-tok";
    o.word = document.createElement("b"); o.pct = document.createElement("small");
    o.lab.append(o.word, o.pct); labels.appendChild(o.lab);
  });

  // ---------------------------------------------------------------- background
  // a faint deep network behind everything, and out-of-focus specks in front
  // two layers: a nearer one, and a wider, denser, dimmer one far back, so the net has depth
  [[ctx.small ? 260 : 560, 24, 12, -6, 10, 0.11, 0.9, 3], [ctx.small ? 380 : 900, 46, 24, -17, 14, 0.055, 0.5, 4]].forEach(([n, sx, sy, z0, zr, lineOp, nodeB, k]) => {
    const pts = [];
    for (let i = 0; i < n; i++) pts.push(new THREE.Vector3((rnd() - 0.5) * sx, (rnd() - 0.5) * sy, z0 - rnd() * zr));
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const ph = new Float32Array(n); for (let i = 0; i < n; i++) ph[i] = rnd() * 6.283;
    nodeGeo.setAttribute("aPh", new THREE.BufferAttribute(ph, 1));
    scene.add(new THREE.Points(nodeGeo, new THREE.ShaderMaterial({
      uniforms: { uTime: uniforms.uTime, uMap: { value: Scene3D.softDot(THREE) }, uPx: { value: ctx.renderer.getPixelRatio() } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aPh; uniform float uTime; uniform float uPx; varying float vB;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = 0.5 + 0.5 * sin(uTime * 0.9 + aPh * 3.0);
          vB = 0.35 + 0.65 * pow(tw, 3.0); gl_PointSize = (2.0 + 5.0 * pow(tw, 4.0)) * uPx * (9.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uMap; varying float vB;
        void main() { float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.45, 0.62, 1.0) * a * vB * ` + nodeB.toFixed(2) + `, 1.0); }`,
    })));
    const seg = [];
    pts.forEach((p, i) => {
      const near = pts.map((q, j) => ({ j, d: p.distanceToSquared(q) })).filter((x) => x.j !== i).sort((a, b) => a.d - b.d).slice(0, k);
      near.forEach((x) => { if (x.j > i) seg.push(p, pts[x.j]); });
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(seg);
    scene.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x3f66d6, transparent: true, opacity: lineOp, depthWrite: false, blending: THREE.AdditiveBlending })));
  });
  function bokeh(count, zMin, zMax, sMin, sMax, opacity, color) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { pos[i * 3] = (rnd() - 0.5) * (zMin > 2 && !opts.auto ? 8 : 14); pos[i * 3 + 1] = (rnd() - 0.5) * 8; pos[i * 3 + 2] = zMin + rnd() * (zMax - zMin); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: sMin + rnd() * (sMax - sMin), map: Scene3D.softDot(THREE), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(pts); return pts;
  }
  const specks = bokeh(ctx.small ? 70 : 140, -3, 3, 0.03, 0.05, 0.75, 0x9cc2ff);
  const bigBlue = bokeh(ctx.small ? 12 : 22, 3.0, 6.5, 1.0, 1.5, 0.16, 0x5f8fff);
  const bigWarm = bokeh(ctx.small ? 8 : 14, 3.0, 6.5, 0.9, 1.3, 0.13, 0xff8a4c);
  const midBokeh = bokeh(ctx.small ? 20 : 40, -6, -2, 0.25, 0.4, 0.2, 0x8fb0ff);

  // ---------------------------------------------------------------- prompt + chip
  const promptEl = opts.auto ? document.getElementById("heroPrompt") : null;
  const chip = opts.auto ? document.getElementById("heroChip") : null;
  let S = null, written = "";
  function pickScenario() {
    if (!opts.auto) return;
    const lang = document.documentElement.getAttribute("data-lang");
    S = window.SCENARIOS.find((s) => s.lang === lang) || window.SCENARIOS[0];
    orbs.forEach((o, i) => { o.word.textContent = S.tokens[i].trim(); });
    written = "";
    drawPrompt();
  }
  function drawPrompt() {
    if (!promptEl) return;
    promptEl.replaceChildren();
    const a = document.createElement("span"); a.textContent = S.prompt;
    const b = document.createElement("b"); b.textContent = written;
    const caret = document.createElement("i");
    promptEl.append(a, b, caret);
  }
  pickScenario();
  document.addEventListener("langchange", pickScenario);

  // ---------------------------------------------------------------- frame
  let pulse = null, nextPulse = 1.4;
  const rand = LK.rng(3);
  const cum = new Float64Array(N_TOK);
  const v = new THREE.Vector3();
  const tokCol = new THREE.Color(), cold = new THREE.Color(0x6a5cff), hot = new THREE.Color(0xff7a3a), gold = new THREE.Color(0xffc98f);

  ctx.onFrame((dt, time) => {
    let probs;
    if (opts.auto) {
      if (performance.now() > manualUntil) {
        const goalT = T_MIN + (T_MAX - T_MIN) * (0.5 - 0.5 * Math.cos(time * 0.3));
        temp = Scene3D.approach(temp, goalT, dt, 1.2);
      }
      probs = LK.softmax(S.logits, temp);
    } else {
      if (!ext) return;
      probs = ext.probs; temp = ext.temp;
    }
    let c = 0;
    for (let i = 0; i < N_TOK; i++) { c += probs[i]; cum[i] = c; uniforms.uProb.value[i] = probs[i]; }

    // hand each thread to a token by its quantile, and glide its end there
    let changed = false;
    for (let f = 0; f < N_FIL; f++) {
      let t = 0; while (t < N_TOK - 1 && cum[t] < quant[f]) t++;
      if (aTok[f] !== t) { aTok[f] = t; changed = true; }
      const spread = 0.04 + Math.sqrt(probs[t]) * 0.22;
      const g = anchors[t];
      const gx = g.x, gy = g.y + jitter[f * 3 + 1] * spread, gz = g.z + jitter[f * 3 + 2] * spread;
      const k = Math.min(1, dt * 5);
      aEnd[f * 3] += (gx - aEnd[f * 3]) * k;
      aEnd[f * 3 + 1] += (gy - aEnd[f * 3 + 1]) * k;
      aEnd[f * 3 + 2] += (gz - aEnd[f * 3 + 2]) * k;
    }
    attEnd.needsUpdate = true;
    if (changed) attTok.needsUpdate = true;

    // orbs and labels
    orbs.forEach((o, i) => {
      const p = probs[i];
      o.flash = Math.max(0, o.flash - dt * 1.4);
      uniforms.uFlash.value[i] = o.flash;
      const heat = Math.min(1, Math.sqrt(p) * 1.25);
      tokCol.copy(cold).lerp(hot, Math.min(1, heat * 1.6)).lerp(gold, Math.max(0, heat - 0.6) * 2);
      o.scale = Scene3D.approach(o.scale, 0.22 + Math.sqrt(p) * 0.75 + o.flash * 0.5, dt, 6);
      o.glow.scale.set(o.scale, o.scale, 1);
      o.glow.material.color.copy(tokCol);
      o.glow.material.opacity = Math.min(0.6, 0.2 + p * 0.8 + o.flash * 0.3);
      const ds = 0.06 + Math.sqrt(p) * 0.16 + o.flash * 0.1;
      o.dot.scale.set(ds, ds, 1);
      o.dot.material.opacity = Math.min(1, 0.35 + p * 3 + o.flash);
      v.copy(anchors[i]);
      const s = ctx.toScreen(v);
      const lx = Math.min(s.x + 12 + o.scale * 10, host.clientWidth - (o.lab.offsetWidth || 60) - 6);
      o.lab.style.transform = "translate(" + lx.toFixed(1) + "px," + s.y.toFixed(1) + "px) translateY(-50%)";
      o.lab.style.opacity = Math.min(1, 0.38 + p * 3 + o.flash).toFixed(2);
      o.lab.classList.toggle("faint", p < 0.02 && o.flash < 0.05);
      o.pct.textContent = p >= 0.995 ? ">99%" : p < 0.01 ? "<1%" : Math.round(p * 100) + "%";
      o.lab.classList.toggle("hot", o.flash > 0.05);
    });

    // ring: scale lights up to the current temperature, the needle points at it
    const f = Math.min(1, Math.max(0, (temp - T_MIN) / (T_MAX - T_MIN)));
    // low temperature piles every thread onto one path; ease the glow there so it doesn't turn into a white blob
    if (ctx.bloom) ctx.bloom.strength = (opts.auto ? 1.05 : 0.95) * (0.62 + 0.38 * Math.min(1, f * 2.2));
    const tip = Math.min(SEGS - 1, Math.floor(f * SEGS));
    segs.forEach((m, i) => {
      m.material.opacity = i <= tip ? 0.95 : 0.12;
      m.scale.y = i === tip ? 1.7 : 1;      // the lit end is the reading
    });
    uniforms.uWaist.value = 0.1 + f * 0.28;      // hotter: a looser bundle
    coreGlow.material.opacity = 0.12 + 0.04 * Math.sin(time * 2.2);

    // sample a token now and then: its threads light up from the ring outward
    nextPulse -= dt;
    if (opts.auto && !pulse && nextPulse <= 0) {
      pulse = { idx: LK.sampleIndex(probs, rand()), t: 0 };
      uniforms.uPulseTok.value = pulse.idx;
    }
    if (pulse) {
      pulse.t += dt / 0.9;
      uniforms.uPulseHead.value = 0.45 + pulse.t * 0.6;
      if (pulse.t >= 1) {
        orbs[pulse.idx].flash = 1;
        if (opts.auto) { written = S.tokens[pulse.idx]; drawPrompt(); }
        pulse = null; nextPulse = 1.0;
        uniforms.uPulseTok.value = -1;
      }
    }

    uniforms.uTime.value = time;
    specks.rotation.y = Math.sin(time * 0.05) * 0.08;
    bigBlue.position.x = Math.sin(time * 0.07) * 0.4;
    bigWarm.position.x = -Math.sin(time * 0.06) * 0.4;
    if (chip) {
      chip.innerHTML = "temperature <b>" + temp.toFixed(2) + "</b> &nbsp;·&nbsp; " +
        t({ en: "top token", th: "token อันดับหนึ่ง", zh: "第一名" }) + " <b>" + Math.round(probs[0] * 100) + "%</b>";
    }
  });

  return {
    set(st) {
      ext = { probs: st.probs, temp: st.temp };
      if (st.tokens) orbs.forEach((o, i) => { o.word.textContent = (st.tokens[i] || "").trim(); });
    },
    pulse(idx) { pulse = { idx, t: 0 }; uniforms.uPulseTok.value = idx; },
  };
  }

  window.TokenFan3D = { create };
  const heroHost = document.getElementById("hero3d");
  if (heroHost && window.SCENARIOS) create(heroHost, { auto: true });
})();
