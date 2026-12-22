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
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(opts.fov || 35, 1, 0.1, 200);
    const target = new THREE.Vector3().fromArray(opts.target || [0, 0, 0]);
    const start = new THREE.Vector3().fromArray(opts.camPos || [0, 4, 12]).sub(target);
    const orbit = { r: start.length(), theta: Math.atan2(start.x, start.z), phi: Math.acos(start.y / start.length()) };
    const goal = { theta: orbit.theta, phi: orbit.phi };

    let composer = null, bloom = null;
    if (THREE.EffectComposer && THREE.UnrealBloomPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      const b = opts.bloom || {};
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), b.strength ?? 0.9, b.radius ?? 0.55, b.threshold ?? 0.15);
      composer.addPass(bloom);
    }

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      if (composer) composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(host);
    resize();

    // drag to orbit, gently springs back toward a slow auto-rotation
    let dragging = false, lastX = 0, lastY = 0, idle = 0;
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", (e) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY; idle = 0;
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
    const end = () => { dragging = false; renderer.domElement.style.cursor = "grab"; };
    renderer.domElement.addEventListener("pointerup", end);
    renderer.domElement.addEventListener("pointercancel", end);

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const callbacks = [];
    const clock = new THREE.Clock();
    let visible = true;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(host);

    function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
      if (!dragging) {
        idle += dt;
        if (opts.autoRotate && !reduced && idle > 1.2) goal.theta += dt * opts.autoRotate;
      }
      orbit.theta += (goal.theta - orbit.theta) * Math.min(1, dt * 6);
      orbit.phi += (goal.phi - orbit.phi) * Math.min(1, dt * 6);
      camera.position.set(
        target.x + orbit.r * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        target.y + orbit.r * Math.cos(orbit.phi),
        target.z + orbit.r * Math.sin(orbit.phi) * Math.cos(orbit.theta));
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

    return { THREE, scene, camera, renderer, onFrame: (fn) => callbacks.push(fn), toScreen, orbit, goal };
  }

  // ease a value toward a target each frame
  function approach(cur, to, dt, speed) { return cur + (to - cur) * Math.min(1, dt * (speed || 6)); }

  window.Scene3D = { createScene, approach };
})();
