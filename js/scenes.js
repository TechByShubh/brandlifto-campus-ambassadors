/* three.js scenes: the hanging glass ambassador pass in the hero, and the league medals. */
(function(){
  const T = window.THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = new Set();

  function studioEnv(renderer, tint){
    const pm = new T.PMREMGenerator(renderer);
    const s = new T.Scene();
    const room = new T.Mesh(new T.BoxGeometry(24, 24, 24), new T.MeshBasicMaterial({ color: tint || 0x0d1240, side: T.BackSide }));
    s.add(room);
    const panel = (w, h, col, k, pos, look) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(...pos); m.lookAt(...look); s.add(m);
    };
    panel(14, 5, 0xffffff, 3.2, [0, 10, 2], [0, 0, 0]);
    panel(3, 12, 0xffffff, 2.2, [-10, 1, 3], [0, 0, 0]);
    panel(3, 12, 0xffffff, 1.6, [10, 2, -2], [0, 0, 0]);
    panel(6, 3, 0xffc21a, 1.8, [6, -6, 6], [0, 0, 0]);
    panel(6, 3, 0xff5fa2, 1.6, [-7, -5, -6], [0, 0, 0]);
    panel(8, 4, 0x8fa0ff, 1.4, [0, -2, 11], [0, 0, 0]);
    const rt = pm.fromScene(s, 0.035);
    pm.dispose();
    return rt.texture;
  }

  function roundedRect(w, h, r){
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* the printed face of the pass */
  function printFront(me){
    const W = 1040, H = 1480, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,0.0)'; g.fillRect(0, 0, W, H);
    // slot for the clip
    g.fillStyle = 'rgba(10,12,40,.55)'; rr(g, W / 2 - 90, 58, 180, 30, 15); g.fill();
    // header
    g.fillStyle = '#ffffff'; g.font = '700 60px Unbounded, sans-serif'; g.textBaseline = 'alphabetic';
    g.fillText('Brand', 80, 220); const bw = g.measureText('Brand').width; g.fillStyle = '#FFC21A'; g.fillText('Lifto', 80 + bw, 220);
    const ax = 80 + bw + g.measureText('Lifto').width + 6; g.strokeStyle = '#FFC21A'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax, 196); g.lineTo(ax + 26, 170); g.moveTo(ax + 8, 170); g.lineTo(ax + 26, 170); g.lineTo(ax + 26, 188); g.stroke();
    g.font = '600 30px "Instrument Sans", sans-serif'; g.textAlign = 'right';
    g.fillText('CA ' + BRAND.season.replace('Season ', ''), W - 80, 214);
    g.textAlign = 'left';
    // holographic strip
    const hg = g.createLinearGradient(80, 0, W - 80, 0);
    ['#ff5fa2', '#ffb03a', '#FFC21A', '#3de1ff', '#7a6bff', '#ff5fa2'].forEach((col, i, a) => hg.addColorStop(i / (a.length - 1), col));
    g.fillStyle = hg; rr(g, 80, 262, W - 160, 14, 7); g.fill();
    // photo block
    const pg = g.createLinearGradient(80, 330, 420, 700);
    pg.addColorStop(0, '#FFC21A'); pg.addColorStop(1, '#9ef0ff');
    g.fillStyle = pg; rr(g, 80, 330, 340, 380, 36); g.fill();
    g.fillStyle = '#0a0b2a'; g.font = '700 150px Unbounded, sans-serif'; g.textAlign = 'center';
    g.fillText(me.initials, 250, 580); g.textAlign = 'left';
    // role
    g.fillStyle = '#ffffff'; g.font = '600 34px "Instrument Sans", sans-serif';
    g.fillText('Campus', 470, 400); g.fillText('Ambassador', 470, 446);
    g.fillStyle = 'rgba(255,255,255,.72)'; g.font = '500 30px "Instrument Sans", sans-serif';
    g.fillText(me.id, 470, 520);
    g.fillStyle = '#FFC21A'; rr(g, 470, 580, 250, 64, 32); g.fill();
    g.fillStyle = '#0a0b2a'; g.font = '700 30px "Instrument Sans", sans-serif'; g.fillText('● ' + me.league + ' league', 496, 623);
    // name
    g.fillStyle = '#ffffff'; g.font = '700 92px Unbounded, sans-serif';
    g.fillText(me.first, 80, 850); g.fillText(me.last, 80, 960);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '500 38px "Instrument Sans", sans-serif';
    g.fillText(me.college, 80, 1030); g.fillText(me.city + ' · ' + me.domain, 80, 1080);
    // stats row
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 1150); g.lineTo(W - 80, 1150); g.stroke();
    const stat = (x, v, l) => { g.fillStyle = '#fff'; g.font = '700 60px Unbounded, sans-serif'; g.fillText(v, x, 1250); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 28px "Instrument Sans", sans-serif'; g.fillText(l, x, 1295); };
    stat(80, '#' + me.rank.toLocaleString('en-IN'), 'National rank'); stat(400, me.points.toLocaleString('en-IN'), 'Points'); stat(760, String(me.streak), 'Day streak');
    // barcode
    let s = 11; g.fillStyle = 'rgba(255,255,255,.85)';
    for (let x = 80; x < W - 80;) { s = s * 16807 % 2147483647; const w = 3 + s % 9; if (s % 3) g.fillRect(x, 1350, w, 60); x += w + 4; }
    return c;
  }
  function drawCardQR(g, text, x, y, size){
    const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), cell = size / (n + 4);
    g.fillStyle = '#fff'; rr(g, x, y, size, size, 40); g.fill(); g.fillStyle = '#0a0b2a';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x + (c + 2) * cell, y + (r + 2) * cell, cell + 0.6, cell + 0.6);
  }
  function printBack(me){
    const W = 1040, H = 1480, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(10,12,40,.55)'; rr(g, W / 2 - 90, 58, 180, 30, 15); g.fill();
    g.fillStyle = '#fff'; g.font = '700 70px Unbounded, sans-serif'; g.fillText('Scan to', 80, 280); g.fillText('join my', 80, 370); g.fillText('campus', 80, 460);
    if (window.qrcode) { g.fillStyle = '#fff'; drawCardQR(g, 'https://' + BRAND.site + '/r/' + me.slug, 50, 530, 604); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 34px "Instrument Sans", sans-serif'; g.fillText(BRAND.site + '/r/' + me.slug, 80, 1290); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 28px "Instrument Sans", sans-serif'; g.fillText('Every sign-up through this link counts for me.', 80, 1350); return c; }
    // a decorative scan pattern (fallback when the QR library is unavailable)
    const x0 = 80, y0 = 560, cell = 34, n = 17; let s = 5;
    g.fillStyle = '#fff'; rr(g, x0 - 30, y0 - 30, cell * n + 60, cell * n + 60, 40); g.fill();
    g.fillStyle = '#0a0b2a';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const corner = (i < 5 && j < 5) || (i > n - 6 && j < 5) || (i < 5 && j > n - 6);
      if (corner) continue;
      s = s * 16807 % 2147483647; if (s % 2) { rr(g, x0 + i * cell + 2, y0 + j * cell + 2, cell - 4, cell - 4, 8); g.fill(); }
    }
    [[0, 0], [n - 5, 0], [0, n - 5]].forEach(([i, j]) => { g.lineWidth = 14; g.strokeStyle = '#0a0b2a'; rr(g, x0 + i * cell + 7, y0 + j * cell + 7, cell * 5 - 14, cell * 5 - 14, 22); g.stroke(); g.fillRect(x0 + i * cell + 51, y0 + j * cell + 51, cell * 5 - 102, cell * 5 - 102); });
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 34px "Instrument Sans", sans-serif';
    g.fillText(BRAND.site + '/r/' + me.slug, 80, 1290);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 28px "Instrument Sans", sans-serif';
    g.fillText('Every sign-up through this link counts for me.', 80, 1350);
    return c;
  }
  function ribbonTex(){
    const c = document.createElement('canvas'); c.width = 1024; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#0a0b14'; g.fillRect(0, 0, 1024, 64);
    g.fillStyle = '#FFC21A'; g.font = '700 30px Unbounded, sans-serif'; g.textBaseline = 'middle';
    for (let x = 10; x < 1024; x += 512) g.fillText(BRAND.name.toUpperCase() + '  ·  CA 27  ·', x, 34);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8;
    return t;
  }

  function hero(host){
    if (!T || !host) return null;
    const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = T.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new T.Scene();
    const bg = new T.Color('#2340FF');
    scene.background = bg;
    scene.environment = studioEnv(renderer, 0x10187a);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 0, 12);
    scene.add(new T.AmbientLight(0xffffff, 0.35));
    const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 6); scene.add(key);

    /* the cast: mascots float around the pass (and behind it, so the glass bends them) */
    const rim = new T.DirectionalLight(0xffc21a, 1.0); rim.position.set(5, 2, -5); scene.add(rim);
    scene.add(new T.HemisphereLight(0xffffff, 0x3040ff, 0.6));
    const deco = new T.Group(); scene.add(deco);
    const CAST = [
      ['graduate',  [-1.3, 1.25, -1.6],  0.55],
      ['professor', [ 1.95, 0.55, -1.9], -0.55],
      ['coder',     [ 2.15, -1.95, -1.2], -0.6],
      ['student',   [-3.35, 1.7, -2.8],  0.6],
      ['designer',  [ 3.15, -0.6, -3.8], -0.45],
      ['speaker',   [-0.2,  1.85, -3.4],  0.25]
    ];
    const blobs = window.Mascots ? CAST.map(([k, p, ry]) => { const m = Mascots.build(k); m.position.set(...p); m.userData.p0 = p; m.userData.baseY = p[1]; m.userData.baseRY = ry; m.rotation.y = ry; m.scale.setScalar(0.62); deco.add(m); return m; }) : [];
    const look = new T.Vector2();
    const onLook = e => look.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    addEventListener('pointermove', onLook, { passive: true });

    /* the pass */
    const CW = 2.6, CH = 3.7;
    const card = new T.Group(); scene.add(card);
    const glassGeo = new T.ExtrudeGeometry(roundedRect(CW, CH, 0.24), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 8, curveSegments: 24 });
    glassGeo.center();
    const glass = new T.Mesh(glassGeo, new T.MeshPhysicalMaterial({
      color: '#ffffff', transmission: 1, thickness: 0.6, roughness: 0.14, ior: 1.48,
      iridescence: 0.55, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 520],
      clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, envMapIntensity: 1.3,
      attenuationColor: new T.Color('#c9d3ff'), attenuationDistance: 2.5
    }));
    card.add(glass);
    const face = (cnv, back) => {
      const t = new T.CanvasTexture(cnv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      const m = new T.Mesh(new T.PlaneGeometry(CW - 0.06, CH - 0.06), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      m.position.z = back ? -0.091 : 0.091; if (back) m.rotation.y = Math.PI;
      card.add(m); return t;
    };
    const fronts = [];
    const paint = () => { fronts.forEach(m => card.remove(m)); fronts.length = 0; face(printFront(ME)); face(printBack(ME), true); };
    // clip
    const metal = new T.MeshStandardMaterial({ color: '#e9ecf5', metalness: 1, roughness: 0.22 });
    const clip = new T.Mesh(new T.BoxGeometry(0.5, 0.26, 0.16), metal); clip.position.set(0, CH / 2 + 0.06, 0); card.add(clip);
    const ring = new T.Mesh(new T.TorusGeometry(0.16, 0.035, 16, 48), metal); ring.position.set(0, CH / 2 + 0.3, 0); card.add(ring);
    card.scale.setScalar(0.86);

    /* lanyard: an inextensible strap from a fixed point above the screen to the clip.
       The clip is a point mass (gravity + air drag) held by the strap; the card is a second,
       lighter pendulum hanging from the clip. Everything is integrated in seconds. */
    const N = 22;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(new T.Vector3());
    const anchor = new T.Vector3(1.8, 5.4, 0), P = new T.Vector3(), V = new T.Vector3(), lastAnchor = new T.Vector3();
    let L = 2.3, placed = false;
    const G = 22, AIR = 1.35, CATCH = 0.1;
    const rib = new T.BufferGeometry();
    const pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
    for (let i = 0; i <= N; i++) { uv.set([i / N * 3, 0, i / N * 3, 1], i * 4); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    rib.setAttribute('position', new T.BufferAttribute(pos, 3)); rib.setAttribute('uv', new T.BufferAttribute(uv, 2)); rib.setIndex(idx);
    const ribbon = new T.Mesh(rib, new T.MeshStandardMaterial({ map: ribbonTex(), roughness: .55, side: T.DoubleSide }));
    scene.add(ribbon);

    let W = 1, H = 1, cx = 1.8, visH = 1, visW = 1;
    function layout(){
      W = host.clientWidth; H = host.clientHeight;
      renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
      visH = 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * cam.position.z; visW = visH * cam.aspect;
      const wide = W >= 900;
      cx = wide ? visW * 0.235 : 0;
      const s = wide ? Math.min(0.92, visH / 7.2) : Math.min(0.86, visH / 7.4);
      card.scale.setScalar(s);
      anchor.set(cx, visH / 2 + 0.6, 0);
      L = (wide ? visH * 0.27 : visH * 0.2) + 0.6;
      if (!placed) { placed = true; P.set(anchor.x + 0.75, anchor.y - Math.sqrt(L * L - 0.5625), 0); V.set(0, 0, 0); }
      else { P.add(anchor.clone().sub(lastAnchor)); }
      lastAnchor.copy(anchor);
      deco.position.set(cx, wide ? 0 : visH * 0.02, 0);
      deco.scale.setScalar(wide ? 1 : 0.8);
      const lim = (visW / 2 - 0.5) / (wide ? 1 : 0.8);
      const phoneCast = ['graduate', 'student', 'speaker'];
      blobs.forEach(b => { const p = b.userData.p0; b.visible = wide || phoneCast.includes(b.userData.rig.kind); const PH = { graduate: [-1.85, -2.05], student: [1.85, 0.95], speaker: [-1.85, 1.05] }; const q = PH[b.userData.rig.kind]; if (wide || !q) { b.position.x = p[0]; b.userData.baseY = p[1]; } else { b.position.x = Math.max(-lim, Math.min(lim, q[0])); b.userData.baseY = q[1]; } });
    }

    // pointer
    const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3();
    let drag = false, grab = new T.Vector3(), target = null, lastX = 0, moved = 0, spin = 0, spinV = 0, rest = 0, sway = 0, swayV = 0;
    const toWorld = e => { const b = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, cam); ray.ray.intersectPlane(plane, hit); return hit.clone(); };
    const onCard = e => { toWorld(e); return ray.intersectObject(glass, false).length > 0; };
    const cv = renderer.domElement;
    cv.addEventListener('pointerdown', e => { if (!onCard(e)) return; blobs.forEach((b, i) => setTimeout(() => { if (b.userData.rig.hop <= 0) b.userData.rig.hop = 1; }, i * 70)); drag = true; moved = 0; lastX = e.clientX; grab.copy(toWorld(e)).sub(P); cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => {
      if (!drag) {
        const overCard = onCard(e);
        const hitM = !overCard && blobs.length ? ray.intersectObjects(blobs, true)[0] : null;
        if (hitM) { let o = hitM.object; while (o && !o.userData.rig) o = o.parent; if (o && o.userData.rig.hop <= 0) o.userData.rig.hop = 1; }
        cv.style.cursor = overCard ? 'grab' : hitM ? 'pointer' : ''; return;
      }
      target = toWorld(e).sub(grab);
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      spinV = Math.max(-7, Math.min(7, spinV + Math.tanh(dx / 40) * 2.6));   // weighted: a quick flick turns it, it never whips
    });
    const up = e => { if (!drag) return; drag = false; target = null; cv.style.cursor = ''; if (moved < 6) { rest = rest ? 0 : Math.PI; if (window.burst) window.burst(e.clientX, e.clientY); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    let running = true, t0 = performance.now(), ready = false;
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); });
    io.observe(host);
    const ro = new ResizeObserver(layout); ro.observe(host);
    layout();

    function step(dt, time){
      // clip: point mass on a strap that can go slack but never stretch
      const sub = 6, h = dt / sub, acc = new T.Vector3();
      for (let k = 0; k < sub; k++) {
        if (drag && target) acc.copy(target).sub(P).multiplyScalar(320).addScaledVector(V, -2 * Math.sqrt(320));   // critically damped hand
        else acc.set(reduce ? 0 : Math.sin(time * 0.7) * 0.2, -G, 0);                                            // gravity and a faint breeze
        V.addScaledVector(acc, h).multiplyScalar(Math.exp(-AIR * h));
        P.addScaledVector(V, h);
        const d = P.clone().sub(anchor), dist = d.length();
        if (dist > L) {
          d.divideScalar(dist); P.copy(anchor).addScaledVector(d, L);
          const vr = V.dot(d); if (vr > 0) V.addScaledVector(d, -vr * (1 + CATCH));   // strap goes taut: radial speed is absorbed, a whisper of bounce
        }
      }
      P.z = 0; V.z = 0;
      // strap: straight when taut, sagging when slack
      const dist = P.distanceTo(anchor), slack = Math.max(0, L - dist);
      const C = anchor.clone().lerp(P, 0.5); C.y -= slack * 0.9;
      for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; pts[i].set(u * u * anchor.x + 2 * u * t * C.x + t * t * P.x, u * u * anchor.y + 2 * u * t * C.y + t * t * P.y, 0); }
      // card: a second pendulum hanging from the clip, lagging the strap and settling
      const ropeAng = Math.atan2(P.x - C.x, C.y - P.y);
      swayV += (70 * (ropeAng - sway) - 10 * swayV) * dt; sway += swayV * dt;
      spinV += (18 * (rest - spin) - 5.5 * spinV) * dt; spin += spinV * dt;
      card.rotation.set(0, spin, sway);
      const s = card.scale.x, off = (CH / 2 + 0.3) * s;
      card.position.set(P.x + Math.sin(sway) * off, P.y - Math.cos(sway) * off, 0);
      // ribbon strip
      const width = 0.2 * s / 0.86;
      for (let i = 0; i <= N; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], tx = b.x - a.x, ty = b.y - a.y, L = Math.hypot(tx, ty) || 1;
        const nx = -ty / L * width / 2, ny = tx / L * width / 2;
        pos.set([pts[i].x - nx, pts[i].y - ny, -0.12, pts[i].x + nx, pts[i].y + ny, -0.12], i * 6);
      }
      rib.attributes.position.needsUpdate = true; rib.computeVertexNormals();
      blobs.forEach(b => Mascots.animate(b, reduce ? 0 : time, dt, look));
    }
    function loop(){
      if (!running) return;
      const now = performance.now(), time = now / 1000, dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      step(dt, time);
      renderer.render(scene, cam);
      if (!ready) { ready = true; host.classList.add('ready'); }
      requestAnimationFrame(loop);
    }
    const fontsReady = document.fonts && document.fonts.load ? Promise.all(['700 64px Unbounded', '600 30px "Instrument Sans"', '500 30px "Instrument Sans"'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
    fontsReady.then(() => { paint(); loop(); });
    const api = { dispose(){ running = false; io.disconnect(); ro.disconnect(); removeEventListener('pointermove', onLook); renderer.dispose(); renderer.forceContextLoss(); host.innerHTML = ''; } };
    live.add(api); return api;
  }

  /* league medals: high-resolution struck coins on ribbons, and a brilliant-cut diamond with spectral fire */
  const TIER = {
    Bronze:  { base:'#b8703f', hi:'#f0b184', lo:'#6e3b1c', rib:['#c77b4a', '#2340ff'], stars:1 },
    Silver:  { base:'#b9c2cf', hi:'#ffffff', lo:'#6d7585', rib:['#c8d0dc', '#2340ff'], stars:2 },
    Gold:    { base:'#e2ac2e', hi:'#fff0a8', lo:'#8a5c0b', rib:['#e7b53c', '#2340ff'], stars:3 },
    Diamond: { base:'#9fe9ff', hi:'#ffffff', lo:'#3aa7d6', rib:['#8fe3ff', '#FFC21A'], stars:0 }
  };
  function starPath(g, x, y, R, r, n){ g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); }
  function arcText(g, text, cx, cy, rad, start, bottom){
    g.save(); g.translate(cx, cy);
    const chars = [...text], step = 0.12;
    let a = start - (chars.length - 1) * step / 2 * (bottom ? -1 : 1);
    chars.forEach(ch => { g.save(); g.rotate(a); g.translate(0, bottom ? rad : -rad); if (bottom) g.rotate(Math.PI); g.fillText(ch, 0, 0); g.restore(); a += bottom ? -step : step; });
    g.restore();
  }
  /* draws the coin face twice: colour (metal shading) and height (for the bump) */
  const faceCache = {};
  function coinFace(name){
    if (faceCache[name]) return faceCache[name];
    const P = TIER[name], S = 2048, C = S / 2;
    const make = () => { const c = document.createElement('canvas'); c.width = c.height = 1536; const x = c.getContext('2d'); x.scale(1536 / S, 1536 / S); return [c, x]; };
    const [col, g] = make(), [hgt, h] = make();
    const shape = (ctx, fill) => {
      ctx.fillStyle = fill.bg; ctx.fillRect(0, 0, S, S);
      // field with a radial sheen
      const rg = ctx.createRadialGradient(C * 0.75, C * 0.7, 40, C, C, C);
      fill.field(rg); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(C, C, C * 0.86, 0, 7); ctx.fill();
      // raised rim and inner bead ring
      ctx.lineWidth = 56; ctx.strokeStyle = fill.raised; ctx.beginPath(); ctx.arc(C, C, C * 0.95, 0, 7); ctx.stroke();
      ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(C, C, C * 0.72, 0, 7); ctx.stroke();
      ctx.fillStyle = fill.raised;
      // laurel wreath, two branches meeting at the bottom
      [-1, 1].forEach(sd => {
        ctx.lineWidth = 16; ctx.strokeStyle = fill.raised; ctx.beginPath(); ctx.arc(C, C, C * 0.6, Math.PI / 2 + sd * 0.3, Math.PI / 2 + sd * 2.3, sd < 0); ctx.stroke();
        for (let i = 0; i < 11; i++) {
          const a = Math.PI / 2 + sd * (0.4 + i * 0.18), x = C + Math.cos(a) * C * 0.6, y = C + Math.sin(a) * C * 0.6;
          [-1, 1].forEach(side => { ctx.save(); ctx.translate(x, y); ctx.rotate(a + sd * Math.PI / 2 + side * 0.55); ctx.beginPath(); ctx.ellipse(0, -52, 28, 62, 0, 0, 7); ctx.fill(); ctx.restore(); });
        }
      });
      // emblem: a prism star, plus tier stars
      starPath(ctx, C, C - 30, 400, 180, 5); ctx.fill();
      ctx.fillStyle = fill.inset; starPath(ctx, C, C - 30, 315, 140, 5); ctx.fill();
      ctx.fillStyle = fill.raised; ctx.font = '800 230px Unbounded, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name[0], C, C - 8);
      for (let i = 0; i < P.stars; i++) { starPath(ctx, C + (i - (P.stars - 1) / 2) * 130, C + 470, 52, 22, 5); ctx.fill(); }
      ctx.font = '800 110px Unbounded, sans-serif';
      arcText(ctx, name.toUpperCase(), C, C, C * 0.79, 0, false);
    };
    shape(g, { bg: P.lo, raised: P.hi, inset: P.base, field: rg => { rg.addColorStop(0, P.hi); rg.addColorStop(0.45, P.base); rg.addColorStop(1, P.lo); } });
    shape(h, { bg: '#000', raised: '#fff', inset: '#9a9a9a', field: rg => { rg.addColorStop(0, '#555'); rg.addColorStop(1, '#4a4a4a'); } });
    const tc = new T.CanvasTexture(col); tc.colorSpace = T.SRGBColorSpace; tc.anisotropy = 16;
    const th = new T.CanvasTexture(hgt); th.anisotropy = 16;
    [tc, th].forEach(t => { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; });
    return (faceCache[name] = [tc, th]);
  }
  function edgeTex(){
    const c = document.createElement('canvas'); c.width = 512; c.height = 32; const g = c.getContext('2d');
    for (let x = 0; x < 512; x += 8) { g.fillStyle = '#fff'; g.fillRect(x, 0, 4, 32); g.fillStyle = '#333'; g.fillRect(x + 4, 0, 4, 32); }
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(8, 1); return t;
  }
  function ribbonTexFor(cols){
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = cols[1]; g.fillRect(0, 0, 256, 64);
    g.fillStyle = cols[0]; g.fillRect(40, 0, 176, 64);
    g.fillStyle = '#ffffff'; g.fillRect(118, 0, 20, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function sparkleTex(){
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.2, 'rgba(255,255,255,.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.beginPath(); g.moveTo(64, 0); g.quadraticCurveTo(70, 58, 128, 64); g.quadraticCurveTo(70, 70, 64, 128); g.quadraticCurveTo(58, 70, 0, 64); g.quadraticCurveTo(58, 58, 64, 0); g.fill();
    return new T.CanvasTexture(c);
  }
  function brilliant(){
    // crown table, crown, girdle, pavilion down to the culet; 16 facets around
    const pts = [[0, -1.12], [0.98, -0.02], [1.0, 0.06], [0.62, 0.5], [0, 0.5]].map(p => new T.Vector2(p[0], p[1]));
    const geo = new T.LatheGeometry(pts, 16);
    return geo.toNonIndexed();
  }
  function medals(host, list, opts){
    if (!T || !host) return null;
    opts = opts || {};
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio * 1.5, 3));
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.outputColorSpace = T.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new T.Scene(); scene.environment = studioEnv(renderer, 0x10121f);
    const cam = new T.PerspectiveCamera(26, 1, 0.1, 100); cam.position.set(0, 0, 10);
    scene.add(new T.AmbientLight(0xffffff, 0.35));
    const dl = new T.DirectionalLight(0xffffff, 3); dl.position.set(3, 5, 6); scene.add(dl);
    const dl2 = new T.DirectionalLight(0x9fb0ff, 1.4); dl2.position.set(-5, -2, 4); scene.add(dl2);
    const spark = sparkleTex(), edge = edgeTex();
    const items = list.map((L, i) => {
      const P = TIER[L.name] || TIER.Gold;
      const grp = new T.Group(), spin = new T.Group(); grp.add(spin);
      // ribbon: a V of two striped bands above the medal
      const rt = ribbonTexFor(P.rib);
      [-1, 1].forEach(sd => {
        const band = new T.Mesh(new T.PlaneGeometry(0.42, 1.5), new T.MeshStandardMaterial({ map: rt, roughness: 0.5, side: T.DoubleSide }));
        band.position.set(sd * 0.3, 1.55, -0.12); band.rotation.z = sd * 0.38; grp.add(band);
      });
      if (L.name === 'Diamond') {
        const geo = brilliant();
        const gem = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: '#bfefff', metalness: 0.35, roughness: 0.02, transparent: true, opacity: 0.5, depthWrite: false, iridescence: 1, iridescenceIOR: 2.2, iridescenceThicknessRange: [100, 900], clearcoat: 1, envMapIntensity: 5, specularIntensity: 1, flatShading: true }));
        // spectral fire inside: a smaller faceted core with rainbow vertex colours
        const core = geo.clone(); const n = core.attributes.position.count, colors = new Float32Array(n * 3), c = new T.Color();
        for (let k = 0; k < n; k++) { c.setHSL((k / 3 % 16) / 16, 1, 0.6); colors.set([c.r, c.g, c.b], k * 3); }
        core.setAttribute('color', new T.BufferAttribute(colors, 3));
        const fire = new T.Mesh(core, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false }));
        fire.scale.setScalar(0.86); fire.userData.fire = true; gem.userData.gem = true; fire.renderOrder = 1; gem.renderOrder = 2;
        const edges = new T.LineSegments(new T.EdgesGeometry(geo, 1), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })); edges.rotation.x = 0.25; edges.userData.gem = true; spin.add(edges);
        gem.rotation.x = 0.25; fire.rotation.x = 0.25;
        spin.add(fire); spin.add(gem); spin.scale.setScalar(0.95); spin.position.y = 0.3;
        const bail = new T.Mesh(new T.TorusGeometry(0.16, 0.05, 16, 40), new T.MeshStandardMaterial({ color: '#e9f6ff', metalness: 1, roughness: 0.2 })); bail.position.y = 0.98; grp.add(bail);
      } else {
        const sideM = new T.MeshStandardMaterial({ color: P.base, metalness: 1, roughness: 0.3, bumpMap: edge, bumpScale: 1.5 });
        const capM = new T.MeshStandardMaterial({ bumpScale: 5, metalness: 0.7, roughness: 0.3, envMapIntensity: 1.7, color: P.base });
        const coin = new T.Mesh(new T.CylinderGeometry(1, 1, 0.18, 160, 1), [sideM, capM, capM]); coin.rotation.x = Math.PI / 2; spin.add(coin);
        const rim = new T.Mesh(new T.TorusGeometry(1, 0.075, 24, 160), new T.MeshStandardMaterial({ color: P.hi, metalness: 1, roughness: 0.2 })); spin.add(rim);
        const loop = new T.Mesh(new T.TorusGeometry(0.16, 0.05, 16, 40), new T.MeshStandardMaterial({ color: P.base, metalness: 1, roughness: 0.25 })); loop.position.y = 1.12; grp.add(loop);
      }
      // sparkles
      const sp = [];
      for (let k = 0; k < 7; k++) {
        const m = new T.Sprite(new T.SpriteMaterial({ map: spark, color: k % 2 ? '#ffffff' : P.hi, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
        const a = k / 7 * Math.PI * 2 + i; m.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.3); m.userData.ph = k * 1.3 + i; grp.add(m); sp.push(m);
      }
      grp.userData = { spin, sp, ph: i * 0.9, v: 0, s: 0 };
      scene.add(grp); return grp;
    });
    let W = 1, H = 1;
    const layout = () => {
      W = host.clientWidth; H = host.clientHeight; renderer.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      const vh = 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * cam.position.z, vw = vh * cam.aspect;
      const n = items.length, s = Math.min(vh * 0.26, vw / n * 0.3);
      items.forEach((m, i) => { m.position.set((-vw / 2) + vw * (i + .5) / n, -s * 0.35, 0); m.scale.setScalar(s); });
    };
    const ro = new ResizeObserver(layout); ro.observe(host); layout();
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    let hover = -1;
    host.addEventListener('pointermove', e => {
      const b = host.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ndc, cam); hover = -1;
      items.forEach((m, i) => { if (ray.intersectObject(m.userData.spin, true).length) hover = i; });
    });
    host.addEventListener('pointerleave', () => hover = -1);
    let running = true;
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }); io.observe(host);
    function loop(){
      if (!running) return;
      const t = performance.now() / 1000;
      items.forEach((m, i) => {
        const u = m.userData, goal = hover === i ? 0.12 : 0;
        u.v += (goal - u.v) * 0.06; u.s += u.v;
        if (hover !== i && u.v < 0.01) u.s += (Math.round(u.s / (Math.PI * 2)) * Math.PI * 2 - u.s) * 0.05;
        u.spin.rotation.y = u.s + (reduce ? 0 : Math.sin(t * 0.8 + u.ph) * 0.5);
        if (opts.tilt) u.spin.rotation.x = -0.12;
        if (!reduce) m.rotation.z = Math.sin(t * 0.9 + u.ph) * 0.04;
        u.spin.children.forEach(c => { if (c.userData.fire || c.userData.gem) c.rotation.y = t * 0.6; });
        u.sp.forEach(s => { const k = reduce ? 0.5 : Math.max(0, Math.sin(t * 2.2 + s.userData.ph)); s.scale.setScalar(0.05 + k * 0.38); s.material.opacity = k; });
      });
      renderer.render(scene, cam);
      requestAnimationFrame(loop);
    }
    const ready = document.fonts && document.fonts.load ? document.fonts.load('800 170px Unbounded').catch(() => {}) : Promise.resolve();
    ready.then(() => {
      items.forEach((m, i) => { const name = list[i].name; if (name === 'Diamond') return; const coin = m.userData.spin.children[0]; const [f, b] = coinFace(name); coin.material[1].map = f; coin.material[1].bumpMap = b; coin.material[1].color.set('#ffffff'); coin.material[1].needsUpdate = true; });
      loop();
    });
    const api = { dispose(){ running = false; io.disconnect(); ro.disconnect(); renderer.dispose(); renderer.forceContextLoss(); host.innerHTML = ''; } };
    live.add(api); return api;
  }

  window.Scenes = {
    hero, medals, env: studioEnv,
    disposeAll(){ live.forEach(a => a.dispose()); live.clear(); }
  };
})();
