// Home page hero: a temperature knob in the middle, the 12 candidate next
// tokens standing around it as glass pillars, and a pulse that samples one of
// them every second or so and writes it after the prompt.
//
// Pillar heights follow softmax(logits / T), square-rooted so the tail stays
// visible. The prompts and logits are the same hand-written ones lesson 01
// uses. Drag sideways to turn the knob; left alone it turns by itself.
(function () {
  "use strict";
  const host = document.getElementById("hero3d");
  if (!host || !window.SCENARIOS) return;

  const T_MIN = 0.2, T_MAX = 2.0;
  let temp = 0.8, manualUntil = 0;

  const ctx = Scene3D.createScene({
    container: host, fov: 32, camPos: [0, 5.2, 9.4], target: [0, 0.75, 0],
    bloom: { strength: 0.85, radius: 0.6, threshold: 0.55 }, autoRotate: 0.05, parallax: 0.9,
    onDrag: (dx) => {
      temp = Math.min(T_MAX, Math.max(T_MIN, temp + dx * 0.006));
      manualUntil = performance.now() + 5000;
    },
  });
  if (!ctx) return;
  const { THREE, scene } = ctx;

  scene.fog = new THREE.FogExp2(0x07070d, 0.022);   // a little haze for depth

  // ---------------------------------------------------------------- light
  scene.add(new THREE.AmbientLight(0xffffff, 0.08));
  const key = new THREE.DirectionalLight(0xfff1e6, 1.0); key.position.set(4, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5aa2ff, 0.7); rim.position.set(-7, 3, -6); scene.add(rim);
  const warm = new THREE.PointLight(0xff6b2c, 1.2, 9, 1.6); warm.position.set(0, 0.25, 0); scene.add(warm);

  // ---------------------------------------------------------------- plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(3.9, 4.0, 0.14, 160),
    new THREE.MeshStandardMaterial({ color: 0x08080d, metalness: 0.1, roughness: 0.7, envMapIntensity: 0.12 }));
  plate.position.y = -0.07; scene.add(plate);
  // a thin bright edge so the plate reads against the dark page
  const edge = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.012, 6, 220), new THREE.MeshBasicMaterial({ color: 0x3a3a48 }));
  edge.rotation.x = Math.PI / 2; scene.add(edge);

  // engraved ticks, and a 270° scale for temperature around the knob
  const tickMat = new THREE.MeshBasicMaterial({ color: 0x2c2c38 });
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2, long = i % 8 === 0;
    const tk = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, long ? 0.24 : 0.12), tickMat);
    tk.position.set(Math.sin(a) * 3.62, 0.006, Math.cos(a) * 3.62); tk.rotation.y = a; scene.add(tk);
  }
  const SCALE_START = Math.PI * 0.75, SCALE_SPAN = Math.PI * 1.5;   // 0.2 at -135°, 2.0 at +135°
  const scaleGroup = new THREE.Group(); scene.add(scaleGroup);
  const SEG = 54, segs = [];
  for (let i = 0; i < SEG; i++) {
    const a = SCALE_START - (i + 0.5) / SEG * SCALE_SPAN;
    const c = new THREE.Color(0x5aa2ff).lerp(new THREE.Color(0xff6b2c), i / (SEG - 1));
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.16), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18 }));
    m.position.set(Math.sin(a) * 1.62, 0.01, Math.cos(a) * 1.62); m.rotation.y = a;
    scaleGroup.add(m); segs.push({ m, c });
  }

  // ---------------------------------------------------------------- knob
  const knob = new THREE.Group(); scene.add(knob);
  const metal = new THREE.MeshPhysicalMaterial({ color: 0x23232b, metalness: 0.95, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 1.1 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.22, 0.78, 128), metal);
  body.position.y = 0.39; knob.add(body);
  const knurl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.6, 0.07), metal, 60);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 1.185, 0.38, Math.cos(a) * 1.185); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
    knurl.setMatrixAt(i, dummy.matrix);
  }
  knob.add(knurl);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.1, 128),
    new THREE.MeshPhysicalMaterial({ color: 0x15151b, metalness: 1, roughness: 0.22, envMapIntensity: 0.9 }));
  cap.position.y = 0.83; knob.add(cap);
  // fine concentric rings on the cap, like turned aluminium
  for (let r = 0.2; r < 0.98; r += 0.13) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.004, 4, 96), new THREE.MeshBasicMaterial({ color: 0x2f2f3a }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.885; knob.add(ring);
  }
  const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.5), new THREE.MeshBasicMaterial({ color: 0xffa06a }));
  indicator.position.set(0, 0.9, -0.66); knob.add(indicator);
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.016, 8, 200), new THREE.MeshBasicMaterial({ color: 0xff7a3a }));
  glowRing.rotation.x = Math.PI / 2; glowRing.position.y = 0.012; scene.add(glowRing);

  // ---------------------------------------------------------------- pillars
  const N = 12, R = 2.7;
  const pillarGeo = new THREE.CylinderGeometry(0.13, 0.13, 1, 32); pillarGeo.translate(0, 0.5, 0);
  const capGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.03, 32);
  const labels = document.createElement("div"); labels.className = "hero-labels"; host.appendChild(labels);
  const pillars = [];
  const CAP_DIM = new THREE.Color(0x4a1e0a), CAP_HOT = new THREE.Color(0xffd2ae);
  for (let i = 0; i < N; i++) {
    // most likely token stands at the back, the rest go round both sides
    const k = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2);
    const a = Math.PI + (k / N) * Math.PI * 2;
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x120804, emissive: 0xff6b2c, emissiveIntensity: 0.3, metalness: 0.1, roughness: 0.12,
      clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9, transparent: true, opacity: 0.6,
    });
    const m = new THREE.Mesh(pillarGeo, mat);
    m.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    m.rotation.y = a;
    scene.add(m);
    const top = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial({ color: 0xffc9a0 }));
    scene.add(top);
    const lab = document.createElement("span"); lab.className = "hero-tok"; labels.appendChild(lab);
    pillars.push({ m, top, lab, h: 0.05, flash: 0, x: m.position.x, z: m.position.z });
  }

  // halos on the plate under each pillar, and threads of light from the knob out to them
  const haloGeo = new THREE.CircleGeometry(0.42, 40);
  pillars.forEach((p) => {
    p.halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ color: 0xff7a3a, map: Scene3D.softDot(THREE), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.halo.rotation.x = -Math.PI / 2; p.halo.position.set(p.x, 0.012, p.z); scene.add(p.halo);
  });
  const PER = 7, flowPos = new Float32Array(N * PER * 3), flowCol = new Float32Array(N * PER * 3), flowGeo = new THREE.BufferGeometry();
  flowGeo.setAttribute("position", new THREE.BufferAttribute(flowPos, 3));
  flowGeo.setAttribute("color", new THREE.BufferAttribute(flowCol, 3));
  const flow = new THREE.Points(flowGeo, new THREE.PointsMaterial({
    size: 0.14, vertexColors: true, map: Scene3D.softDot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(flow);
  const flowPhase = Array.from({ length: N * PER }, (_, i) => (i % PER) / PER + Math.random() * 0.05);

  // ---------------------------------------------------------------- dust
  function dustLayer(count, rMin, rMax, size, opacity, color) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = rMin + Math.random() * (rMax - rMin), a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 5 - 1; pos[i * 3 + 2] = Math.sin(a) * r;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({
      color, size, map: Scene3D.softDot(THREE), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    }));
    scene.add(pts);
    return pts;
  }
  const dustNear = dustLayer(ctx.small ? 90 : 180, 3, 7, 0.07, 0.7, 0xffb38a);
  const dustFar = dustLayer(ctx.small ? 30 : 60, 7, 14, 0.5, 0.12, 0x8fb8ff);   // big and dim: reads as out-of-focus

  // ---------------------------------------------------------------- sampling pulse
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff0e0 }));
  comet.visible = false; scene.add(comet);
  const TRAIL = 22, trailPos = new Float32Array(TRAIL * 3), trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  // each trail dot fades with its age, so overlapping dots never add up to a white blob
  const trailCol = new Float32Array(TRAIL * 3);
  for (let i = 0; i < TRAIL; i++) { const f = Math.pow(1 - i / TRAIL, 1.6) * 0.5; trailCol[i * 3] = f; trailCol[i * 3 + 1] = f * 0.6; trailCol[i * 3 + 2] = f * 0.35; }
  trailGeo.setAttribute("color", new THREE.BufferAttribute(trailCol, 3));
  const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({
    size: 0.15, vertexColors: true, map: Scene3D.softDot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  trail.visible = false; scene.add(trail);
  const history = [];
  let pulse = null, nextPulse = 1.2, seed = 3;
  const rand = LK.rng(seed);

  // ---------------------------------------------------------------- prompt + chip
  const promptEl = document.getElementById("heroPrompt");
  const chip = document.getElementById("heroChip");
  let S = null, written = "";
  function pickScenario() {
    const lang = document.documentElement.getAttribute("data-lang");
    S = window.SCENARIOS.find((s) => s.lang === lang) || window.SCENARIOS[0];
    pillars.forEach((p, i) => { p.lab.textContent = S.tokens[i].trim(); });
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
  let knobAngle = 0;
  const v = new THREE.Vector3();
  ctx.onFrame((dt, time) => {
    if (performance.now() > manualUntil) {
      const goalT = T_MIN + (T_MAX - T_MIN) * (0.5 - 0.5 * Math.cos(time * 0.32));
      temp = Scene3D.approach(temp, goalT, dt, 1.2);
    }
    const probs = LK.softmax(S.logits, temp);
    const maxH = 2.5;
    pillars.forEach((p, i) => {
      const target = Math.max(0.05, Math.sqrt(probs[i]) * maxH);
      p.h = Scene3D.approach(p.h, target, dt, 7);
      p.flash = Math.max(0, p.flash - dt * 1.6);
      p.m.scale.y = p.h;
      p.m.material.emissiveIntensity = Math.min(1.1, 0.2 + probs[i] * 1.6) + p.flash * 0.45;
      p.m.material.opacity = Math.min(1, 0.5 + probs[i] * 3 + p.flash);
      p.top.position.set(p.x, p.h + 0.015, p.z);
      p.top.material.color.copy(CAP_DIM).lerp(CAP_HOT, Math.min(1, probs[i] * 2.5 + p.flash * 0.6));
      // label floats just above the pillar
      v.set(p.x, p.h + 0.32, p.z);
      const s = ctx.toScreen(v);
      // labels only for tokens with a real chance (2% or more), so the ring stays readable
      const op = probs[i] < 0.02 && p.flash < 0.05 ? 0 : Math.min(1, 0.45 + probs[i] * 3 + p.flash);
      p.halo.material.opacity = Math.min(0.7, probs[i] * 2 + p.flash * 0.25);
      // particles flow outward faster and brighter toward likely tokens
      const r0 = 1.35, r1 = R - 0.18, bright = Math.min(1, 0.3 + probs[i] * 2.5);
      for (let j = 0; j < PER; j++) {
        const id = i * PER + j;
        flowPhase[id] = (flowPhase[id] + dt * (0.15 + probs[i] * 1.2)) % 1;
        const f = flowPhase[id], rr = r0 + (r1 - r0) * f, ang = Math.atan2(p.x, p.z);
        flowPos[id * 3] = Math.sin(ang) * rr; flowPos[id * 3 + 1] = 0.05 + Math.sin(Math.PI * f) * 0.08; flowPos[id * 3 + 2] = Math.cos(ang) * rr;
        const fade = Math.sin(Math.PI * f) * bright;
        flowCol[id * 3] = fade; flowCol[id * 3 + 1] = fade * 0.55; flowCol[id * 3 + 2] = fade * 0.25;
      }
      p.lab.style.transform = "translate(" + s.x.toFixed(1) + "px," + s.y.toFixed(1) + "px) translate(-50%,-100%)";
      p.lab.style.opacity = op.toFixed(2);
      p.lab.classList.toggle("hot", p.flash > 0.05);
    });

    // temperature scale lights up to the current value
    const f = (temp - T_MIN) / (T_MAX - T_MIN);
    segs.forEach((sg, i) => { sg.m.material.opacity = i / SEG <= f ? 0.95 : 0.14; });
    const goalAngle = SCALE_START - f * SCALE_SPAN - Math.PI;   // indicator points at the lit end of the scale
    knobAngle = Scene3D.approach(knobAngle, goalAngle, dt, 8);
    knob.rotation.y = knobAngle;

    // sample a token now and then, and fly a pulse to it
    nextPulse -= dt;
    if (!pulse && nextPulse <= 0) {
      const idx = LK.sampleIndex(probs, rand());
      pulse = { idx, t: 0, from: new THREE.Vector3(0, 0.95, 0), to: new THREE.Vector3(pillars[idx].x, pillars[idx].h + 0.05, pillars[idx].z) };
      history.length = 0;
      for (let i = 0; i < TRAIL; i++) { trailPos[i * 3] = 0; trailPos[i * 3 + 1] = 0.95; trailPos[i * 3 + 2] = 0; }
      trailGeo.attributes.position.needsUpdate = true;
      comet.visible = trail.visible = true;
    }
    if (pulse) {
      pulse.t += dt / 0.75;
      const u = Math.min(1, pulse.t), e = 1 - Math.pow(1 - u, 3);
      comet.position.lerpVectors(pulse.from, pulse.to, e);
      comet.position.y += Math.sin(Math.PI * e) * 1.4;
      history.unshift(comet.position.clone()); if (history.length > TRAIL) history.pop();
      for (let i = 0; i < TRAIL; i++) {
        const h = history[Math.min(i, history.length - 1)];
        trailPos[i * 3] = h.x; trailPos[i * 3 + 1] = i < history.length ? h.y : -50; trailPos[i * 3 + 2] = h.z;
      }
      trailGeo.attributes.position.needsUpdate = true;
      if (u >= 1) {
        pillars[pulse.idx].flash = 1;
        written = S.tokens[pulse.idx];
        drawPrompt();
        comet.visible = trail.visible = false;
        pulse = null; nextPulse = 1.1;
      }
    }

    flowGeo.attributes.position.needsUpdate = true; flowGeo.attributes.color.needsUpdate = true;
    dustNear.rotation.y = time * 0.015;
    dustFar.rotation.y = -time * 0.006;
    warm.intensity = 0.7 + probs[0] * 1.2;
    glowRing.material.color.setHSL(0.06, 1, 0.5 + 0.08 * Math.sin(time * 2));
    if (chip) {
      chip.innerHTML = "temperature <b>" + temp.toFixed(2) + "</b> &nbsp;·&nbsp; " +
        t({ en: "top token", th: "token อันดับหนึ่ง", zh: "第一名" }) + " <b>" + Math.round(probs[0] * 100) + "%</b>";
    }
  });
})();
