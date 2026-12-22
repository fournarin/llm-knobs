// Home page hero: a knob that sets the temperature, and a ring of candidate
// tokens around it whose heights follow softmax(logits / T) (square-rooted so the
// tail stays visible). The logits are made up for the picture.
// Drag sideways on it to turn the knob; left alone it turns by itself.
(function () {
  "use strict";
  const host = document.getElementById("hero3d");
  if (!host) return;

  // 24 next-token logits, falling off like a real distribution's tail
  const LOGITS = Array.from({ length: 24 }, (_, i) => 7.2 - 1.05 * Math.log(1 + i * 1.6) - i * 0.05);
  const T_MIN = 0.2, T_MAX = 2.0;
  let temp = 0.8, manualUntil = 0;

  const ctx = Scene3D.createScene({
    container: host, fov: 34, camPos: [0, 5.6, 8.4], target: [0, 0.55, 0],
    bloom: { strength: 0.75, radius: 0.55, threshold: 0.32 }, autoRotate: 0.06,
    onDrag: (dx) => {
      temp = Math.min(T_MAX, Math.max(T_MIN, temp + dx * 0.006));
      manualUntil = performance.now() + 4000;
    },
  });
  if (!ctx) return;
  const { THREE, scene } = ctx;

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 8, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5aa2ff, 0.7); rim.position.set(-6, 3, -5); scene.add(rim);
  const warm = new THREE.PointLight(0xff6b2c, 1.4, 12); warm.position.set(0, 1.6, 0); scene.add(warm);

  // dial plate with tick marks
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(3.7, 3.8, 0.12, 128),
    new THREE.MeshStandardMaterial({ color: 0x0d0d13, metalness: 0.6, roughness: 0.55 }));
  plate.position.y = -0.06; scene.add(plate);
  const tickMat = new THREE.MeshBasicMaterial({ color: 0x3a3a46 });
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, long = i % 6 === 0;
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, long ? 0.22 : 0.12), tickMat);
    t.position.set(Math.sin(a) * 3.5, 0.01, Math.cos(a) * 3.5); t.rotation.y = a; scene.add(t);
  }

  // the knob: brushed-metal body, knurled rim, glowing indicator
  const knob = new THREE.Group(); scene.add(knob);
  const metal = new THREE.MeshStandardMaterial({ color: 0x3c3c48, metalness: 0.7, roughness: 0.35 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.75, 96), metal);
  body.position.y = 0.375; knob.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.1, 0.12, 96),
    new THREE.MeshStandardMaterial({ color: 0x26262e, metalness: 0.85, roughness: 0.3 }));
  cap.position.y = 0.8; knob.add(cap);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.08), metal);
    r.position.set(Math.sin(a) * 1.21, 0.37, Math.cos(a) * 1.21); r.rotation.y = a; knob.add(r);
  }
  const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.55), new THREE.MeshBasicMaterial({ color: 0xff8a4c }));
  indicator.position.set(0, 0.88, -0.62); knob.add(indicator);
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.018, 8, 160), new THREE.MeshBasicMaterial({ color: 0xff6b2c }));
  glowRing.rotation.x = Math.PI / 2; glowRing.position.y = 0.02; scene.add(glowRing);

  // ring of candidate-token bars
  const N = LOGITS.length, R = 2.55, bars = [];
  const barGeo = new THREE.BoxGeometry(0.2, 1, 0.2); barGeo.translate(0, 0.5, 0);
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;   // most likely token sits at the back
    const mat = new THREE.MeshStandardMaterial({ color: 0x2a1308, emissive: 0xff6b2c, emissiveIntensity: 0.4, metalness: 0.2, roughness: 0.4 });
    const m = new THREE.Mesh(barGeo, mat);
    m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    m.rotation.y = -a;
    scene.add(m);
    bars.push({ m, h: 0.05 });
  }

  // a little dust for depth
  const dust = new THREE.BufferGeometry(), P = 260, pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    const r = 3 + Math.random() * 6, a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 4 - 0.5; pos[i * 3 + 2] = Math.sin(a) * r;
  }
  dust.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dots = new THREE.Points(dust, new THREE.PointsMaterial({ color: 0xffb38a, size: 0.035, transparent: true, opacity: 0.55, sizeAttenuation: true }));
  scene.add(dots);

  const chip = document.getElementById("heroChip");
  let knobAngle = 0;

  ctx.onFrame((dt, time) => {
    if (performance.now() > manualUntil) {
      const goalT = T_MIN + (T_MAX - T_MIN) * (0.5 - 0.5 * Math.cos(time * 0.45));
      temp = Scene3D.approach(temp, goalT, dt, 1.5);
    }
    const probs = LK.softmax(LOGITS, temp);
    const maxH = 2.6;
    bars.forEach((b, i) => {
      const target = Math.max(0.04, Math.sqrt(probs[i]) * maxH);   // sqrt so the tail stays visible
      b.h = Scene3D.approach(b.h, target, dt, 8);
      b.m.scale.y = b.h;
      b.m.material.emissiveIntensity = 0.25 + probs[i] * 3.2;
    });
    // knob angle follows temperature: 0.2 -> -135 deg, 2.0 -> +135 deg
    const goalAngle = -(((temp - T_MIN) / (T_MAX - T_MIN)) * 1.5 - 0.75) * Math.PI;
    knobAngle = Scene3D.approach(knobAngle, goalAngle, dt, 10);
    knob.rotation.y = knobAngle;
    dots.rotation.y = time * 0.02;
    warm.intensity = 0.9 + probs[0] * 1.5;
    if (chip) {
      chip.innerHTML = "temperature <b>" + temp.toFixed(2) + "</b> &nbsp;·&nbsp; " +
        t({ en: "top token", th: "token อันดับหนึ่ง", zh: "第一名" }) + " <b>" + Math.round(probs[0] * 100) + "%</b>";
    }
  });
})();
