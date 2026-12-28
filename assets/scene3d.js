// Small shared setup for the 3D scenes: renderer, bloom, drag-to-orbit,
// resize handling and a plain fallback when WebGL isn't available.
(function () {
  "use strict";

  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
  }

  // opts: { container, fov, camPos:[x,y,z], target:[x,y,z], bloom:{strength,radius,threshold}, autoRotate, onDrag(dx, dy) }
  function createScene(opts) {
    const host = opts.container;
    if (!window.THREE || !webglOK()) {
      host.classList.add("fallback");
      return null;
    }
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;   // phones: lighter settings
    // a sharp canvas costs a lot with bloom on top; 1.5x looks the same on a phone and keeps 60 fps
    let pr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pr);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    // soft studio reflections for the metal and glass, generated in code (no image files)
    if (THREE.RoomEnvironment && opts.environment !== false) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    }
    const camera = new THREE.PerspectiveCamera(opts.fov || 35, 1, 0.1, 200);
    const target = new THREE.Vector3().fromArray(opts.target || [0, 0, 0]);
    const start = new THREE.Vector3().fromArray(opts.camPos || [0, 4, 12]).sub(target);
    const orbit = { r: start.length(), theta: Math.atan2(start.x, start.z), phi: Math.acos(start.y / start.length()) };
    const baseR = orbit.r;
    const goal = { theta: orbit.theta, phi: orbit.phi };

    let composer = null, bloom = null;
    if (THREE.EffectComposer && THREE.UnrealBloomPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      const b = opts.bloom || {};
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), b.strength ?? 0.9, b.radius ?? 0.55, b.threshold ?? 0.15);
      composer.addPass(bloom);
      if (THREE.VignetteShader && opts.vignette !== false) {
        const v = new THREE.ShaderPass(THREE.VignetteShader);
        v.uniforms.offset.value = 1.05; v.uniforms.darkness.value = 1.0;
        composer.addPass(v);
      }
      // glow-only scenes: turn black into see-through so the page shows behind
      if (opts.alphaFromLuma) {
        composer.addPass(new THREE.ShaderPass({
          uniforms: { tDiffuse: { value: null } },
          vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); float a = clamp(max(max(c.r, c.g), c.b) * 1.15, 0.0, 1.0); gl_FragColor = vec4(min(c.rgb, vec3(a)), a); }",
        }));
      }
    }

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      if (composer) { composer.setPixelRatio && composer.setPixelRatio(pr); composer.setSize(w, h); }
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // keep a given world width in view on narrow screens by stepping back
      if (opts.fitWidth) {
        const need = (opts.fitWidth / 2) / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
        orbit.r = Math.max(baseR, need);
      }
    }
    new ResizeObserver(resize).observe(host);
    resize();

    // drag to orbit, gently springs back toward a slow auto-rotation
    let dragging = false, lastX = 0, lastY = 0, idle = 0;
    // idle motion is a slow sway around where the camera was left, so it never ends up
    // looking at a scene edge-on after someone leaves the page open
    let swayHome = null, swayT = 0;
    const SWAY = 0.32;
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", (e) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY; idle = 0; swayHome = null;
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = "grabbing";
    });
    renderer.domElement.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (opts.onDrag) opts.onDrag(e.clientX - lastX, e.clientY - lastY);
      else {
        goal.theta -= (e.clientX - lastX) * 0.008;
        goal.phi = Math.min(1.45, Math.max(0.35, goal.phi - (e.clientY - lastY) * 0.006));
      }
      lastX = e.clientX; lastY = e.clientY;
    });
    const lean = { x: 0, y: 0, gx: 0, gy: 0 };
    if (opts.parallax) {
      host.addEventListener("pointermove", (e) => {
        const r = host.getBoundingClientRect();
        lean.gx = ((e.clientX - r.left) / r.width - 0.5) * opts.parallax;
        lean.gy = ((e.clientY - r.top) / r.height - 0.5) * opts.parallax;
      });
      host.addEventListener("pointerleave", () => { lean.gx = 0; lean.gy = 0; });
    }
    const end = () => { dragging = false; renderer.domElement.style.cursor = "grab"; };
    renderer.domElement.addEventListener("pointerup", end);
    renderer.domElement.addEventListener("pointercancel", end);

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const callbacks = [];
    const clock = new THREE.Clock();
    let visible = true;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(host);

    // if frames come slowly for a couple of seconds, draw fewer pixels
    let slow = 0, sampled = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) { clock.getDelta(); return; }
      const raw = clock.getDelta(), dt = Math.min(raw, 0.05), time = reduced ? 0 : clock.elapsedTime;   // reduced motion: no twinkling or drifting, only answers to your own moves
      if (raw < 0.25) {
        sampled++; if (raw > 1 / 42) slow++;
        if (sampled >= 120) {
          if (slow > 60 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); resize(); }
          sampled = 0; slow = 0;
        }
      }
      if (!dragging) {
        idle += dt;
        if (opts.autoRotate && !reduced && idle > 1.2) {
          if (swayHome === null) { swayHome = goal.theta; swayT = 0; }
          swayT += dt;
          goal.theta = swayHome + SWAY * Math.sin(swayT * opts.autoRotate / SWAY);
        }
      }
      orbit.theta += (goal.theta - orbit.theta) * Math.min(1, dt * 6);
      orbit.phi += (goal.phi - orbit.phi) * Math.min(1, dt * 6);
      camera.position.set(
        target.x + orbit.r * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        target.y + orbit.r * Math.cos(orbit.phi),
        target.z + orbit.r * Math.sin(orbit.phi) * Math.cos(orbit.theta));
      lean.x += (lean.gx - lean.x) * Math.min(1, dt * 3);
      lean.y += (lean.gy - lean.y) * Math.min(1, dt * 3);
      if (lean.x || lean.y) {
        camera.position.x += Math.cos(orbit.theta) * lean.x;
        camera.position.z -= Math.sin(orbit.theta) * lean.x;
        camera.position.y -= lean.y * 0.6;
      }
      camera.lookAt(target);
      callbacks.forEach((fn) => fn(dt, time));
      if (composer) composer.render(); else renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);

    // project a world point to CSS pixels inside the host (for HTML labels)
    function toScreen(v) {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * host.clientWidth, y: (-p.y * 0.5 + 0.5) * host.clientHeight, behind: p.z > 1 };
    }

    return { THREE, scene, camera, renderer, onFrame: (fn) => callbacks.push(fn), reduced, toScreen, orbit, goal, small, bloom };
  }

  // a soft round dot, drawn once on a canvas, for particle sprites
  let dotTex = null;
  function softDot(THREE) {
    if (dotTex) return dotTex;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, "rgba(255,255,255,0.85)");
    grd.addColorStop(0.6, "rgba(255,255,255,0.18)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    dotTex = new THREE.CanvasTexture(c);
    return dotTex;
  }

  // A faint deep network with twinkling nodes, plus out-of-focus specks, for
  // behind a scene. o: { nodes, spread:[x,y], z:[near,far], seed }
  function backdrop(ctx, o) {
    const THREE = ctx.THREE, scene = ctx.scene, rnd = window.LK ? LK.rng(o.seed || 21) : Math.random;
    const sx = (o.spread || [24, 12])[0], sy = (o.spread || [24, 12])[1], z0 = (o.z || [-6, -16])[0], z1 = (o.z || [-6, -16])[1];
    const time = { value: 0 };
    // one twinkling node net; drawn twice, the second one wider, denser and dimmer far behind, for depth
    function net(n, wx, wy, za, zb, lineOp, bright, k) {
      const pts = [];
      for (let i = 0; i < n; i++) pts.push(new THREE.Vector3((rnd() - 0.5) * wx, (rnd() - 0.5) * wy + (o.y || 0), za + rnd() * (zb - za)));
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const ph = new Float32Array(n); for (let i = 0; i < n; i++) ph[i] = rnd() * 6.283;
      g.setAttribute("aPh", new THREE.BufferAttribute(ph, 1));
      scene.add(new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: { uTime: time, uMap: { value: softDot(THREE) }, uPx: { value: ctx.renderer.getPixelRatio() } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: "attribute float aPh; uniform float uTime; uniform float uPx; varying float vB;" +
          "void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = 0.5 + 0.5 * sin(uTime * 0.9 + aPh * 3.0);" +
          "vB = 0.35 + 0.65 * pow(tw, 3.0); gl_PointSize = (2.0 + 5.0 * pow(tw, 4.0)) * uPx * (9.0 / -mv.z); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform sampler2D uMap; varying float vB;" +
          "void main() { float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.45, 0.62, 1.0) * a * vB * " + bright.toFixed(2) + ", 1.0); }",
      })));
      const seg = [];
      pts.forEach((p, i) => {
        pts.map((q, j) => ({ j, d: p.distanceToSquared(q) })).filter((x) => x.j !== i).sort((a, b) => a.d - b.d).slice(0, k)
          .forEach((x) => { if (x.j > i) seg.push(p, pts[x.j]); });
      });
      scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),
        new THREE.LineBasicMaterial({ color: 0x3f66d6, transparent: true, opacity: lineOp, depthWrite: false, blending: THREE.AdditiveBlending })));
    }
    const n = ctx.small ? Math.round(o.nodes / 2) : o.nodes;
    net(n, sx, sy, z0, z1, o.lines ?? 0.11, 0.9, 3);
    if (o.far !== false) net(Math.round(n * 1.5), sx * 1.9, sy * 1.9, z1 - 1, z1 - 14, (o.lines ?? 0.11) * 0.5, 0.5, 4);
    // big soft out-of-focus dots in front, and smaller ones in the middle distance
    function blur(count, zA, zB, size, opacity, color) {
      const bg = new THREE.BufferGeometry(), pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) { pos[i * 3] = (rnd() - 0.5) * sx * 0.6; pos[i * 3 + 1] = (rnd() - 0.5) * sy * 0.7 + (o.y || 0); pos[i * 3 + 2] = zA + rnd() * (zB - zA); }
      bg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const p = new THREE.Points(bg, new THREE.PointsMaterial({ color, size, map: softDot(THREE), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
      scene.add(p); return p;
    }
    const near = o.near === false ? null : blur(ctx.small ? 8 : 16, o.nearZ ? o.nearZ[0] : 3, o.nearZ ? o.nearZ[1] : 6, 1.1, 0.12, 0x5f8fff);
    const warm = o.near === false ? null : blur(ctx.small ? 5 : 10, o.nearZ ? o.nearZ[0] : 3, o.nearZ ? o.nearZ[1] : 6, 1.0, 0.1, 0xff8a4c);
    const mid = blur(ctx.small ? 18 : 36, z0 + 2, -2, 0.3, 0.2, 0x8fb0ff);
    ctx.onFrame((dt, t) => {
      time.value = t;
      if (near) near.position.x = Math.sin(t * 0.07) * 0.4;
      if (warm) warm.position.x = -Math.sin(t * 0.06) * 0.4;
      mid.rotation.y = Math.sin(t * 0.05) * 0.05;
    });
  }

  // ease a value toward a target each frame
  function approach(cur, to, dt, speed) { return cur + (to - cur) * Math.min(1, dt * (speed || 6)); }

  window.Scene3D = { createScene, approach, softDot, backdrop };
})();
