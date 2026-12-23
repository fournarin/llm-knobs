// Lesson 03: one round of speculative decoding, in 3D, on a loop.
// The small blue block (draft model) writes γ guesses one after another. The
// big block (target model) checks all of them in one pass. Guesses turn green
// until the first one it disagrees with; that one turns red and the big model
// puts its own token there. Everything after it is thrown away.
// Each guess is accepted with probability α, as in the race below.
(function () {
  "use strict";

  const WORDS = {
    en: "the old lighthouse keeper climbed the stairs every night to watch the ships pass by the rocks before dawn and wrote each one down in a small book".split(" "),
    th: "ทุก คืน ผู้ เฝ้า ประภาคาร จะ เดิน ขึ้น บันได ไป ดู เรือ ที่ แล่น ผ่าน โขด หิน แล้ว จด ชื่อ เรือ ทุก ลำ ลง ใน สมุด เล่ม เล็ก".split(" "),
    zh: "老 灯塔 守护人 每天 晚上 都 爬 上 楼梯 看 船 从 礁石 旁 经过 然后 把 每 一 艘 都 记 在 小 本子 上".split(" "),
  };

  // what a weaker draft model might plausibly guess at each position instead
  const MISS = {
    en: "a lonely lamp guard walked his steps each evening for see some boats go past near cliffs after dusk so kept every single up into his little notebook".split(" "),
    th: "บาง วัน คน ดูแล ท่าเรือ ก็ วิ่ง ลง ทาง เพื่อ มอง คลื่น ซึ่ง พัด เข้า ฝั่ง ทราย และ เขียน เลข นก บาง ตัว ไว้ บน กระดาษ แผ่น ใหญ่".split(" "),
    zh: "年轻 码头 看守 每周 早上 也 走 下 台阶 等 鸟 在 海浪 边 飞过 于是 将 这 两 只 也 写 进 大 日记 里".split(" "),
  };

  function create(host) {
    const ctx = Scene3D.createScene({
      container: host, fitWidth: 10.8, fov: 30, camPos: [0.4, 2.4, 9.8], target: [0.2, 0.15, 0],
      bloom: { strength: 1.0, radius: 0.7, threshold: 0.18 }, autoRotate: 0, parallax: 0.9,
      environment: false,
    });
    if (!ctx) return { set() {} };
    const { THREE, scene } = ctx;
    const rnd = LK.rng(17);
    const dot = Scene3D.softDot(THREE);

    // ---------------------------------------------------------- the two models
    function block(w, h, d, color, x) {
      const g = new THREE.Group(); g.position.x = x; scene.add(g);
      const geo = new THREE.BoxGeometry(w, h, d);
      const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending }));
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
      // a few layers inside, like a stack of transformer blocks
      const layers = [];
      const n = Math.round(h * 5);
      for (let i = 0; i < n; i++) {
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w * 0.86, d * 0.86)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
        l.rotation.x = -Math.PI / 2; l.position.y = -h / 2 + (i + 0.5) * (h / n); g.add(l); layers.push(l);
      }
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.scale.set(w * 2.2, h * 2.2, 1); g.add(glow);
      g.add(face, edge);
      return { g, face, edge, layers, glow, w, h, d, x };
    }
    const draft = block(0.9, 0.9, 0.9, 0x5aa2ff, -4.0);
    const big = block(2.0, 2.4, 1.6, 0xff8a4c, 3.2);

    // the slots where guesses wait to be checked
    const ROW_Y = -0.15, X0 = ctx.small ? -2.45 : -2.7, X1 = ctx.small ? 0.8 : 0.9;   // a little more room from the boxes on phones
    const MAXG = 12;
    const tiles = [];
    const tileGeo = new THREE.BoxGeometry(1, 0.34, 0.34);
    for (let i = 0; i < MAXG + 1; i++) {
      const m = new THREE.Mesh(tileGeo, new THREE.MeshBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.85 }));
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(tileGeo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
      m.add(e);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0x5aa2ff, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
      gl.scale.set(1.1, 0.9, 1); m.add(gl);
      m.visible = false; scene.add(m);
      const lab = document.createElement("span"); lab.className = "spec-tok"; host.appendChild(lab);
      tiles.push({ m, e, gl, lab, from: new THREE.Vector3(), to: new THREE.Vector3(), state: "idle", t: 0 });
    }

    // checking beams from the big model to each guess
    const BEAMS = 8 * MAXG, bPos = new Float32Array(BEAMS * 2 * 3), bCol = new Float32Array(BEAMS * 2 * 3);
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
    bGeo.setAttribute("color", new THREE.BufferAttribute(bCol, 3));
    const beams = new THREE.LineSegments(bGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    beams.frustumCulled = false; scene.add(beams);
    const beamSeed = Array.from({ length: BEAMS }, () => [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd()]);
    // bright packets travelling along the checking beams
    const pkPos = new Float32Array(BEAMS * 3), pkGeo = new THREE.BufferGeometry();
    pkGeo.setAttribute("position", new THREE.BufferAttribute(pkPos, 3));
    const packets = new THREE.Points(pkGeo, new THREE.PointsMaterial({ color: 0xffd2b0, size: 0.09, map: dot, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    packets.frustumCulled = false; scene.add(packets);

    Scene3D.backdrop(ctx, { nodes: 380, spread: [26, 12], z: [-5, -15], seed: 33, nearZ: [3.5, 6] });

    // specks
    const dg = new THREE.BufferGeometry(), DN = ctx.small ? 80 : 160, dp = new Float32Array(DN * 3);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - 0.5) * 18; dp[i * 3 + 1] = (rnd() - 0.5) * 7; dp[i * 3 + 2] = -1 - rnd() * 8; }
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9cc4ff, size: 0.05, map: dot, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })));

    // overlays: the text so far, and what happened this round
    const textEl = document.createElement("div"); textEl.className = "spec-text"; host.appendChild(textEl);
    const capEl = document.createElement("div"); capEl.className = "spec-cap"; host.appendChild(capEl);

    const BLUE = new THREE.Color(0x5aa2ff), GREEN = new THREE.Color(0x46e08a), RED = new THREE.Color(0xff4d4d), ORANGE = new THREE.Color(0xff8a4c), GREY = new THREE.Color(0x3a3f55);
    let alpha = 0.8, gamma = 4;
    let phase = "draft", pt = 0, round = null, roundNo = 0, wordAt = 2;
    const startWords = (l) => (WORDS[l] || WORDS.en).slice(0, 2).map((w) => ({ w, big: false, old: true }));
    let written = startWords(document.documentElement.getAttribute("data-lang"));

    function drawText(added) {
      textEl.innerHTML = "";
      const label = document.createElement("small");
      label.textContent = t({ en: "written so far", th: "เขียนได้แล้ว", zh: "已经写出" });
      textEl.appendChild(label);
      written.forEach((x, i) => {
        const fresh = i >= written.length - added;
        const el = document.createElement(fresh ? "b" : "span");
        if (fresh && x.big) el.className = "big";
        el.textContent = (i ? sep() : "") + x.w;
        textEl.appendChild(el);
      });
      textEl.appendChild(document.createElement("i"));
    }

    function lang() { const l = document.documentElement.getAttribute("data-lang"); return WORDS[l] ? l : "en"; }
      function slotX(i, g) { return g <= 1 ? (X0 + X1) / 2 : X0 + (i / (g - 1)) * (X1 - X0); }
    function sep() { return lang() === "en" ? " " : ""; }

    function startRound() {
      roundNo++;
      const g = gamma;
      // accept each guess with probability alpha, stop at the first miss
      let acc = 0; while (acc < g && rnd() < alpha) acc++;
      if (roundNo === 1 && g >= 2) acc = Math.min(acc, g - 2 >= 1 ? g - 2 : 1);   // the first round always shows a miss
      round = { g, acc, words: [] };
      const base = wordAt;
      const W = WORDS[lang()];
      // kept guesses match the sentence; the first miss and the ones after it are other words
      const M = MISS[lang()];
      for (let i = 0; i < g; i++) round.words.push(i < acc ? W[(base + i) % W.length] : M[(base + i) % M.length]);
      tiles.forEach((tl, i) => {
        tl.m.visible = false; tl.lab.style.opacity = "0"; tl.state = "idle";
        if (i < g) {
          tl.from.set(draft.x, 0, 0); tl.to.set(slotX(i, g), ROW_Y, 0);
          tl.word = round.words[i];
          tl.lab.textContent = tl.word;
          tl.m.scale.set(Math.min(1, (X1 - X0) / Math.max(1, g) * 0.82), 1, 1);
        }
      });
      phase = "draft"; pt = 0;
    }

    function setColor(tl, c, op) {
      tl.m.material.color.copy(c).multiplyScalar(0.5); tl.gl.material.color.copy(c);
      tl.m.material.opacity = op; tl.gl.material.opacity = op * 0.55; tl.e.material.opacity = op * 0.6;
    }

    function caption() {
      const r = round;
      if (!r) return "";
      const extra = 1;   // the big model always adds one token of its own
      return t({
        en: "round " + roundNo + ": " + r.acc + " of " + r.g + " guesses kept + " + extra + " from the big model = " + (r.acc + extra) + " tokens for one big-model pass",
        th: "รอบที่ " + roundNo + ": คำที่ร่างผ่าน " + r.acc + " จาก " + r.g + " + โมเดลใหญ่เติมอีก " + extra + " = ได้ " + (r.acc + extra) + " token จากการรันโมเดลใหญ่ครั้งเดียว",
        zh: "第 " + roundNo + " 轮：" + r.g + " 个草稿保留了 " + r.acc + " 个，大模型再补 " + extra + " 个 = 大模型跑一次得到 " + (r.acc + extra) + " 个 token",
      });
    }

    startRound();
    const v = new THREE.Vector3();
    const T_DRAFT = 0.22, T_FLY = 0.45, T_CHECK = 0.9, T_RESOLVE = 1.1, T_SLIDE = 0.55;

    ctx.onFrame((dt, time) => {
      pt += dt;
      const g = round.g;
      // ------------------------------------------------ phases
      if (phase === "draft") {
        tiles.forEach((tl, i) => {
          if (i >= g) return;
          const start = i * T_DRAFT;
          const u = Math.min(1, Math.max(0, (pt - start) / T_FLY));
          if (pt < start) return;
          tl.m.visible = true;
          const e = 1 - Math.pow(1 - u, 3);
          tl.m.position.lerpVectors(tl.from, tl.to, e);
          tl.m.position.y += Math.sin(Math.PI * e) * 0.9;
          setColor(tl, BLUE, 0.85);
          tl.lab.style.opacity = u > 0.6 ? "1" : "0";
        });
        draft.glow.material.opacity = 0.35 + 0.2 * Math.sin(time * 20);
        if (pt > (g - 1) * T_DRAFT + T_FLY + 0.15) { phase = "check"; pt = 0; }
      } else if (phase === "check") {
        draft.glow.material.opacity = 0.25;
        big.glow.material.opacity = 0.3 + 0.25 * Math.sin(Math.min(1, pt / T_CHECK) * Math.PI);
        if (pt > T_CHECK) {
          phase = "resolve"; pt = 0;
          tiles.forEach((tl, i) => {
            if (i >= g) return;
            if (i < round.acc) tl.state = "ok";
            else if (i === round.acc) tl.state = "bad";
            else tl.state = "gone";
          });
          if (round.acc === g) {
            // all guesses kept: the big model's bonus token goes after the last one
            const tl = tiles[g];
            tl.state = "bonus"; tl.word = WORDS[lang()][(wordAt + g) % WORDS[lang()].length];
            tl.lab.textContent = tl.word;
            tl.from.set(big.x - big.w / 2, 0.9, 0); tl.to.set(Math.min(slotX(g - 1, g) + (g > 1 ? (X1 - X0) / (g - 1) : 0.9) * 0.9, 1.55), ROW_Y, 0);
            tl.m.scale.copy(tiles[0].m.scale);
          }
        }
      } else if (phase === "resolve") {
        const u = Math.min(1, pt / T_RESOLVE);
        tiles.forEach((tl, i) => {
          if (tl.state === "ok") setColor(tl, GREEN, 0.9);
          else if (tl.state === "bad") {
            // red first, then the big model's own token replaces it
            if (u < 0.45) setColor(tl, RED, 0.95);
            else {
              setColor(tl, ORANGE, 0.95);
              if (!tl.swapped) { tl.swapped = true; tl.lab.textContent = WORDS[lang()][(wordAt + i) % WORDS[lang()].length]; tl.word = tl.lab.textContent; }
            }
            tl.m.position.y = ROW_Y + (u < 0.45 ? Math.sin(u * 60) * 0.03 : 0);
          } else if (tl.state === "gone") {
            setColor(tl, GREY, Math.max(0, 0.7 * (1 - u)));
            tl.m.position.y = ROW_Y - u * u * 1.6;
            tl.lab.style.opacity = String(Math.max(0, 1 - u * 1.5));
          } else if (tl.state === "bonus") {
            tl.m.visible = true;
            const e = 1 - Math.pow(1 - u, 3);
            tl.m.position.lerpVectors(tl.from, tl.to, e);
            setColor(tl, ORANGE, 0.95);
            tl.lab.style.opacity = u > 0.5 ? "1" : "0";
          }
        });
        if (u >= 1) { phase = "slide"; pt = 0; }
      } else if (phase === "slide") {
        const u = Math.min(1, pt / T_SLIDE);
        tiles.forEach((tl) => {
          if (tl.state === "ok" || tl.state === "bad" || tl.state === "bonus") {
            tl.m.position.x += (-2.4 - tl.m.position.x) * Math.min(1, dt * 3);
            tl.m.position.y = ROW_Y + u * u * 2.6;
            const op = Math.max(0, 1 - u * 1.2);
            tl.m.material.opacity = op; tl.gl.material.opacity = op * 0.5; tl.e.material.opacity = op * 0.6;
            tl.lab.style.opacity = String(Math.max(0, 1 - u * 4));
          }
        });
        if (u >= 1) {
          const kept = tiles.filter((tl) => tl.state === "ok" || tl.state === "bad" || tl.state === "bonus");
          kept.sort((a, b) => a.to.x - b.to.x).forEach((tl) => written.push({ w: tl.word, big: tl.state !== "ok" }));
          const added = kept.length;
          if (written.length > 14) written = written.slice(-14);
          drawText(added);
          wordAt += round.acc + 1;
          tiles.forEach((tl) => { tl.swapped = false; });
          startRound();
        }
      }

      // ------------------------------------------------ beams while checking
      let n = 0;
      const checking = phase === "check" ? Math.sin(Math.min(1, pt / T_CHECK) * Math.PI) : 0;
      for (let i = 0; i < g && checking > 0.01; i++) {
        const tp = tiles[i].m.position;
        for (let k = 0; k < 8; k++, n++) {
          const sd = beamSeed[n];
          bPos[n * 6] = big.x - big.w / 2 + 0.02; bPos[n * 6 + 1] = sd[1] * big.h * 0.8; bPos[n * 6 + 2] = sd[2] * big.d * 0.8;
          bPos[n * 6 + 3] = tp.x + sd[0] * 0.2; bPos[n * 6 + 4] = tp.y + sd[1] * 0.2; bPos[n * 6 + 5] = tp.z + sd[2] * 0.2;
          const a = checking * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 9 + n)));
          bCol[n * 6] = a; bCol[n * 6 + 1] = a * 0.6; bCol[n * 6 + 2] = a * 0.3;
          bCol[n * 6 + 3] = a * 0.25; bCol[n * 6 + 4] = a * 0.2; bCol[n * 6 + 5] = a * 0.15;
          const u = (time * 0.9 + sd[3]) % 1;
          pkPos[n * 3] = bPos[n * 6] + (bPos[n * 6 + 3] - bPos[n * 6]) * u;
          pkPos[n * 3 + 1] = bPos[n * 6 + 1] + (bPos[n * 6 + 4] - bPos[n * 6 + 1]) * u;
          pkPos[n * 3 + 2] = bPos[n * 6 + 2] + (bPos[n * 6 + 5] - bPos[n * 6 + 2]) * u;
        }
      }
      for (let k = n; k < BEAMS; k++) { for (let j = 0; j < 6; j++) bCol[k * 6 + j] = 0; pkPos[k * 3 + 1] = -99; }
      packets.material.opacity = checking * 0.9;
      beams.visible = packets.visible = checking > 0.01;
      pkGeo.attributes.position.needsUpdate = true;
      bGeo.attributes.position.needsUpdate = true; bGeo.attributes.color.needsUpdate = true;

      // layers inside the big model light up in turn while it checks
      big.layers.forEach((l, i) => {
        const lit = phase === "check" ? Math.max(0, 1 - Math.abs(pt / T_CHECK * big.layers.length - i)) : 0;
        l.material.opacity = 0.18 + lit * 0.8;
      });
      draft.layers.forEach((l, i) => { l.material.opacity = phase === "draft" ? 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(time * 18 + i)) : 0.2; });

      // labels on the tiles
      // on a narrow screen every other label goes under its tile, so long words don't collide
      const row = tiles.filter((x) => x.m.visible).sort((a, b) => a.m.position.x - b.m.position.x);
      tiles.forEach((tl) => {
        if (!tl.m.visible) { tl.lab.style.opacity = "0"; return; }
        const below = ctx.small && row.indexOf(tl) % 2 === 1;
        v.copy(tl.m.position); v.y += below ? -0.3 : 0.36;
        const s = ctx.toScreen(v);
        tl.lab.style.transform = "translate(" + s.x.toFixed(1) + "px," + s.y.toFixed(1) + "px) translate(-50%," + (below ? "0" : "-100%") + ")";
      });
      capEl.textContent = phase === "resolve" || phase === "slide" ? caption() : phase === "check"
        ? t({ en: "the big model checks all " + g + " guesses in one pass", th: "โมเดลใหญ่ตรวจทั้ง " + g + " คำในการรันครั้งเดียว", zh: "大模型一次检查全部 " + g + " 个草稿" })
        : t({ en: "the small model guesses " + g + " tokens, one at a time", th: "โมเดลเล็กร่าง " + g + " คำ ทีละคำ", zh: "小模型一个一个地草拟 " + g + " 个 token" });
    });

    document.addEventListener("langchange", () => { written = startWords(lang()); wordAt = 2; drawText(0); });
    drawText(0);

    return {
      set(p) {
        alpha = p.alpha;
        if (p.gamma !== gamma) { gamma = p.gamma; if (phase === "draft" && pt < 0.3) startRound(); }
      },
    };
  }

  window.Spec3D = { create };
})();
