/* The Brandlifto cast: soft vinyl-toy mascots built from primitives.
   Mascots.build(kind) -> THREE.Group with a little rig (head, arms, eyes) that Mascots.animate() moves.
   Mascots.portraits(kinds, px) -> Promise of { kind: dataURL } rendered once, for use as image sources. */
(function(){
  const T = window.THREE;
  if (!T) return;

  const mat = (color, o) => new T.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new T.Color('#ffffff') }, o || {}));
  const metal = (color) => new T.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.25 });
  const M = (geo, m, p, r, s) => { const x = new T.Mesh(geo, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s) (typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(...s)); return x; };

  const SKIN = ['#f1c7a3', '#d9a07a', '#b97a55', '#8d5a3b', '#e8b48f', '#c98b62'];
  const LOOK = {
    graduate:  { body:'#1b1f4a', hair:'#1a1210', skin:1, hairStyle:'short' },
    student:   { body:'#FFC21A', hair:'#2a1a12', skin:4, hairStyle:'bun' },
    professor: { body:'#8a5a3c', hair:'#f2f2f2', skin:0, hairStyle:'bald' },
    coder:     { body:'#262a40', hair:'#111111', skin:2, hairStyle:'short' },
    designer:  { body:'#ff5fa2', hair:'#3a1f14', skin:5, hairStyle:'long' },
    speaker:   { body:'#ff7a1a', hair:'#1a1210', skin:3, hairStyle:'curly' },
    host:      { body:'#12b886', hair:'#2a1a12', skin:1, hairStyle:'long' },
    creator:   { body:'#00b3e6', hair:'#111111', skin:2, hairStyle:'cap' }
  };

  function build(kind){
    const L = LOOK[kind] || LOOK.student;
    const g = new T.Group();
    const skin = mat(SKIN[L.skin]), cloth = mat(L.body), hair = mat(L.hair, { roughness: 0.7, clearcoat: 0.2 });
    const dark = mat('#14162a'), white = mat('#ffffff'), shoe = mat('#14162a', { roughness: 0.3, clearcoat: 1 });

    // body and legs
    const body = M(new T.CapsuleGeometry(0.44, 0.46, 12, 32), cloth, [0, 0.82, 0]); g.add(body);
    [-1, 1].forEach(s => {
      g.add(M(new T.CapsuleGeometry(0.13, 0.22, 8, 16), mat(kind === 'graduate' ? '#1b1f4a' : '#2c3150'), [s * 0.18, 0.26, 0]));
      g.add(M(new T.SphereGeometry(0.17, 24, 16), shoe, [s * 0.19, 0.06, 0.06], null, [1, 0.6, 1.35]));
    });

    // head rig
    const head = new T.Group(); head.position.set(0, 1.72, 0); g.add(head);
    head.add(M(new T.SphereGeometry(0.52, 48, 32), skin));
    [-1, 1].forEach(s => head.add(M(new T.SphereGeometry(0.11, 16, 12), skin, [s * 0.51, -0.02, 0], null, [0.6, 1, 1])));
    const eyes = [];
    [-1, 1].forEach(s => {
      const e = new T.Group(); e.position.set(s * 0.18, 0.04, 0.47); head.add(e);
      e.add(M(new T.SphereGeometry(0.068, 20, 16), dark, null, null, [1, 1.25, 0.6]));
      e.add(M(new T.SphereGeometry(0.022, 10, 8), white, [0.022, 0.03, 0.04]));
      eyes.push(e);
      head.add(M(new T.CircleGeometry(0.075, 24), new T.MeshBasicMaterial({ color: '#ff8fa8', transparent: true, opacity: 0.55 }), [s * 0.3, -0.13, 0.452], [0, s * 0.42, 0]));
    });
    head.add(M(new T.TorusGeometry(0.085, 0.022, 8, 24, Math.PI), dark, [0, -0.14, 0.48], [0, 0, Math.PI]));

    // hair styles
    const cap = (r, y, s) => M(new T.SphereGeometry(r, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, y, -0.02], [-0.18, 0, 0], s);
    if (L.hairStyle === 'short') head.add(cap(0.55, 0.02, [1, 1, 1.02]));
    if (L.hairStyle === 'bun') { head.add(cap(0.55, 0.02)); head.add(M(new T.SphereGeometry(0.2, 24, 16), hair, [0, 0.5, -0.22])); }
    if (L.hairStyle === 'long') { head.add(cap(0.56, 0.02)); head.add(M(new T.CapsuleGeometry(0.3, 0.45, 8, 24), hair, [0, -0.25, -0.26], null, [1.6, 1, 0.7])); }
    if (L.hairStyle === 'curly') for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; head.add(M(new T.SphereGeometry(0.17, 16, 12), hair, [Math.cos(a) * 0.4, 0.32 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.34 - 0.08])); }
    if (L.hairStyle === 'bald') [-1, 1].forEach(s => head.add(M(new T.SphereGeometry(0.17, 16, 12), hair, [s * 0.44, 0.08, -0.1], null, [0.7, 1.1, 1.2])));
    if (L.hairStyle === 'cap') { head.add(cap(0.55, 0.02)); const c = mat('#FFC21A'); head.add(M(new T.SphereGeometry(0.56, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.45), c, [0, 0.06, 0])); head.add(M(new T.CylinderGeometry(0.4, 0.4, 0.04, 32, 1, false, 0, Math.PI), c, [0, 0.22, 0.32], [0.12, Math.PI / 2, 0], [1, 1, 1.1])); }

    // arms on shoulder pivots
    const arms = [-1, 1].map(s => {
      const a = new T.Group(); a.position.set(s * 0.46, 1.12, 0); g.add(a);
      a.add(M(new T.CapsuleGeometry(0.11, 0.36, 8, 16), cloth, [0, -0.26, 0]));
      a.add(M(new T.SphereGeometry(0.12, 20, 14), skin, [0, -0.52, 0]));
      a.rotation.z = s * 0.28;
      return a;
    });
    const hand = (s) => { const h = new T.Group(); h.position.set(0, -0.55, 0.05); arms[s > 0 ? 1 : 0].add(h); return h; };

    // props
    if (kind === 'graduate') {
      const board = new T.Group(); board.position.set(0, 0.5, 0); board.rotation.set(-0.12, 0.6, 0.06); head.add(board);
      board.add(M(new T.CylinderGeometry(0.38, 0.42, 0.18, 32), dark));
      board.add(M(new T.BoxGeometry(1.05, 0.05, 1.05), dark, [0, 0.11, 0]));
      board.add(M(new T.SphereGeometry(0.04, 12, 8), mat('#FFC21A'), [0, 0.15, 0]));
      board.add(M(new T.CylinderGeometry(0.012, 0.012, 0.5, 6), mat('#FFC21A'), [0.5, -0.12, 0.2], [0, 0, 0.15]));
      board.add(M(new T.ConeGeometry(0.06, 0.16, 12), mat('#FFC21A'), [0.53, -0.42, 0.2]));
      const scroll = new T.Group(); hand(1).add(scroll); scroll.rotation.set(0.3, 0, 1.2);
      scroll.add(M(new T.CylinderGeometry(0.09, 0.09, 0.62, 20), mat('#fffaf0')));
      scroll.add(M(new T.TorusGeometry(0.1, 0.025, 8, 20), mat('#ff3b5c'), null, [Math.PI / 2, 0, 0]));
      body.add(M(new T.ConeGeometry(0.22, 0.3, 3), mat('#ffffff'), [0, 0.3, 0.38], [0.3, 0, Math.PI]));
    }
    if (kind === 'student') {
      g.add(M(new T.CapsuleGeometry(0.32, 0.36, 8, 20), mat('#2340ff'), [0, 0.92, -0.42], null, [1.05, 1, 0.6]));
      [-1, 1].forEach(s => body.add(M(new T.TorusGeometry(0.36, 0.035, 8, 32, Math.PI), mat('#2340ff'), [s * 0.22, 0.12, 0], [0, Math.PI / 2, 0])));
      const ph = M(new T.BoxGeometry(0.2, 0.36, 0.03), mat('#0a0b14', { clearcoat: 1, roughness: 0.15 }), null, [0.2, 0.3, 0]); hand(-1).add(ph);
      ph.add(M(new T.PlaneGeometry(0.17, 0.32), new T.MeshBasicMaterial({ color: '#7fe7ff' }), [0, 0, 0.017]));
    }
    if (kind === 'professor') {
      head.add(M(new T.SphereGeometry(0.36, 32, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hair, [0, -0.08, 0.2], null, [1.15, 1.05, 0.9]));
      const gl = metal('#2b2b2b');
      [-1, 1].forEach(s => head.add(M(new T.TorusGeometry(0.12, 0.018, 8, 28), gl, [s * 0.18, 0.04, 0.53])));
      head.add(M(new T.BoxGeometry(0.12, 0.02, 0.02), gl, [0, 0.06, 0.54]));
      const book = new T.Group(); hand(1).add(book); book.rotation.set(0.2, 0.4, 0.3);
      book.add(M(new T.BoxGeometry(0.48, 0.62, 0.12), mat('#c0392b')));
      book.add(M(new T.BoxGeometry(0.44, 0.58, 0.13), mat('#fff8e8'), [0.03, 0, 0]));
      body.add(M(new T.BoxGeometry(0.12, 0.4, 0.04), mat('#e7b53c'), [0, 0.05, 0.43], [0.1, 0, 0]));
    }
    if (kind === 'coder') {
      const hp = metal('#FFC21A');
      head.add(M(new T.TorusGeometry(0.56, 0.05, 10, 40, Math.PI), hp, [0, 0.02, 0], [0, 0, 0]));
      [-1, 1].forEach(s => head.add(M(new T.CylinderGeometry(0.15, 0.15, 0.12, 24), hp, [s * 0.56, 0, 0], [0, 0, Math.PI / 2])));
      const lap = new T.Group(); lap.position.set(0, 0.86, 0.58); g.add(lap);
      lap.add(M(new T.BoxGeometry(0.9, 0.04, 0.6), metal('#c9ced9')));
      const lid = new T.Group(); lid.position.set(0, 0.02, -0.3); lid.rotation.x = -1.25; lap.add(lid);
      lid.add(M(new T.BoxGeometry(0.9, 0.6, 0.03), metal('#c9ced9'), [0, 0.3, 0]));
      lid.add(M(new T.CircleGeometry(0.07, 20), new T.MeshBasicMaterial({ color: '#ffffff' }), [0, 0.3, -0.017], [0, Math.PI, 0]));
      arms.forEach((a, i) => { a.rotation.x = -1.0; a.rotation.z = (i ? 1 : -1) * 0.1; });
    }
    if (kind === 'designer') {
      head.add(M(new T.SphereGeometry(0.42, 32, 16), mat('#2340ff'), [0.08, 0.42, -0.02], [0, 0, -0.25], [1.25, 0.35, 1.2]));
      head.add(M(new T.SphereGeometry(0.05, 12, 8), mat('#2340ff'), [0.1, 0.58, -0.02]));
      const pen = new T.Group(); hand(1).add(pen); pen.rotation.set(0, 0, -0.5);
      pen.add(M(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), mat('#ffd23d'), [0, 0.15, 0]));
      pen.add(M(new T.ConeGeometry(0.05, 0.14, 6), mat('#f1c7a3'), [0, -0.22, 0], [Math.PI, 0, 0]));
      pen.add(M(new T.CylinderGeometry(0.052, 0.052, 0.08, 12), mat('#ff5fa2'), [0, 0.49, 0]));
    }
    if (kind === 'speaker') {
      const meg = new T.Group(); hand(1).add(meg); meg.rotation.set(0, 0, -1.2); meg.position.y = -0.05;
      meg.add(M(new T.CylinderGeometry(0.28, 0.1, 0.5, 28, 1, true), mat('#ffffff', { side: T.DoubleSide }), [0, 0.3, 0]));
      meg.add(M(new T.CylinderGeometry(0.06, 0.06, 0.22, 12), mat('#14162a'), [0, -0.05, 0]));
      meg.add(M(new T.TorusGeometry(0.28, 0.03, 8, 28), mat('#ff3b5c'), [0, 0.55, 0], [Math.PI / 2, 0, 0]));
    }
    if (kind === 'host') {
      const mic = new T.Group(); hand(-1).add(mic); mic.rotation.set(0.4, 0, 0.3);
      mic.add(M(new T.CylinderGeometry(0.05, 0.035, 0.36, 16), mat('#14162a'), [0, 0.1, 0]));
      mic.add(M(new T.SphereGeometry(0.1, 20, 14), metal('#c9ced9'), [0, 0.32, 0]));
    }
    if (kind === 'creator') {
      const cam = new T.Group(); cam.position.set(0, 1.0, 0.6); g.add(cam);
      cam.add(M(new T.BoxGeometry(0.62, 0.4, 0.3), mat('#14162a', { clearcoat: 1 })));
      cam.add(M(new T.CylinderGeometry(0.15, 0.17, 0.22, 28), metal('#3a3f55'), [0, 0, 0.24], [Math.PI / 2, 0, 0]));
      cam.add(M(new T.CircleGeometry(0.11, 24), new T.MeshBasicMaterial({ color: '#7fe7ff' }), [0, 0, 0.352]));
      cam.add(M(new T.SphereGeometry(0.04, 10, 8), new T.MeshBasicMaterial({ color: '#ff3b5c' }), [0.22, 0.15, 0.15]));
      arms.forEach((a, i) => { a.rotation.x = -1.1; a.rotation.z = (i ? 1 : -1) * 0.35; });
    }

    g.userData.rig = { head, arms, eyes, kind, blink: 2 + Math.random() * 3, ph: Math.random() * 6, hop: 0 };
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
    return g;
  }

  /* idle life: bob, sway, blink, look toward a target, hop when poked */
  function animate(g, t, dt, look){
    const r = g.userData.rig; if (!r) return;
    const ph = r.ph;
    r.hop = Math.max(0, r.hop - dt * 1.6);
    const hopY = Math.sin(Math.min(1, 1 - r.hop) * Math.PI) * (r.hop > 0 ? 0.5 : 0);
    g.position.y = g.userData.baseY + Math.sin(t * 1.3 + ph) * 0.08 + hopY;
    g.rotation.z = Math.sin(t * 0.9 + ph) * 0.05;
    if (r.hop > 0) g.rotation.y = g.userData.baseRY + (1 - r.hop) * Math.PI * 2;
    else g.rotation.y += ((g.userData.baseRY + (look ? look.x * 0.35 : 0)) - g.rotation.y) * 0.06;
    r.head.rotation.x += (((look ? -look.y * 0.25 : 0) + Math.sin(t * 0.7 + ph) * 0.05) - r.head.rotation.x) * 0.08;
    r.head.rotation.z = Math.sin(t * 1.1 + ph) * 0.06;
    // blink
    r.blink -= dt;
    const closing = r.blink < 0.12 && r.blink > 0;
    r.eyes.forEach(e => e.scale.y = closing ? 0.12 : 1);
    if (r.blink <= 0) r.blink = 2.5 + Math.random() * 3.5;
    // waves
    if (r.kind === 'student' || r.kind === 'host') r.arms[1].rotation.z = 0.28 + 2.3 + Math.sin(t * 6 + ph) * 0.35;
    if (r.kind === 'speaker') r.arms[1].rotation.z = 0.28 + 1.9 + Math.sin(t * 2 + ph) * 0.12;
    if (r.kind === 'graduate') r.arms[1].rotation.z = 0.28 + 2.5 + Math.sin(t * 1.6 + ph) * 0.1;
    if (r.kind === 'coder') r.arms.forEach((a, i) => a.rotation.x = -1.0 + Math.sin(t * 14 + i * 2) * 0.05);
  }

  function lights(scene){
    scene.add(new T.HemisphereLight(0xffffff, 0x6070ff, 0.9));
    const k = new T.DirectionalLight(0xffffff, 2.4); k.position.set(-3, 5, 6); scene.add(k);
    const rim = new T.DirectionalLight(0xffc21a, 1.2); rim.position.set(4, 2, -4); scene.add(rim);
  }

  /* render each mascot once to a transparent PNG */
  let portraitCache = null;
  function portraits(kinds, px){
    if (portraitCache) return Promise.resolve(portraitCache);
    return new Promise(res => {
      const size = px || 640;
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(size, size); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
      const s = new T.Scene(); lights(s);
      if (window.Scenes && Scenes.env) s.environment = Scenes.env(r, 0x1a2080);
      const cam = new T.PerspectiveCamera(26, 1, 0.1, 50); cam.position.set(0, 1.2, 6.4); cam.lookAt(0, 1.08, 0);
      const out = {};
      kinds.forEach(k => {
        const m = build(k); m.rotation.y = -0.35; m.userData.baseY = 0; m.userData.baseRY = -0.35;
        animate(m, 1.2, 0, null); s.add(m); r.render(s, cam); out[k] = r.domElement.toDataURL('image/png'); s.remove(m);
      });
      r.dispose(); r.forceContextLoss();
      portraitCache = out; res(out);
    });
  }

  window.Mascots = { build, animate, lights, portraits, kinds: Object.keys(LOOK) };
})();
