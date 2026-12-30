/* COMPEX: компютери 3D, пурра бо код сохта шудааст (three.js r128).
   new CX.PC3D(canvas, {onFrame}) , power(bool), explode(bool), set({caseColor, cooler, gpu, ram}) */
(function () {
  const CX = window.CX = window.CX || {};
  const W = 4.4, H = 4.6, D = 2.2;
  const lin = c => new THREE.Color(c).convertSRGBToLinear();

  CX.webgl = () => {
    if (!window.THREE) return false;
    try {
      const g = document.createElement('canvas').getContext('webgl'); if (!g) return false;
      const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return true;
    } catch (e) { return false; }
  };

  /* ---------- асбобҳои умумӣ (барои расмҳои молҳо низ) ---------- */
  const K = CX.k3 = {
    lin,
    std: (color, roughness, metalness, x) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(color), roughness, metalness }, x)),
    led: (c, i = 2.4) => new THREE.MeshStandardMaterial({ color: lin('#1b2440'), roughness: .4, emissive: lin(c), emissiveIntensity: i }),
    slab(w, h, d, r, mat, bev) {
      const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y);
      s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
      s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
      const b = Math.min(bev || .03, d / 3, x * .6, y * .6);
      const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - b * 2), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 8 });
      g.translate(0, 0, -d / 2 + b); return new THREE.Mesh(g, mat);
    },
    put(g, o, x, y, z, rx, ry, rz) { o.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; },
    tube(pts, r, mat, seg) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg || 28, r, 10), mat); },
    canvas(w, h, f, srgb) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb !== false) t.encoding = THREE.sRGBEncoding; return t;
    },
    power(x, cx, cy, s, col) {
      x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = col; x.lineWidth = 45; x.lineCap = 'round';
      x.beginPath(); x.arc(0, 0, 95, -Math.PI / 2 + .62, Math.PI * 1.5 - .62); x.stroke(); x.beginPath(); x.moveTo(0, -126); x.lineTo(0, -34); x.stroke(); x.restore();
    },
    /* Студияи нур барои инъикос */
    studio(r, dark) {
      const s = new THREE.Scene(), p = new THREE.PMREMGenerator(r);
      const add = (w, h, d, x, y, z, c, i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
        m.position.set(x, y, z); s.add(m);
      };
      add(30, 30, 30, 0, 0, 0, 0x8fa3cf, dark ? .22 : .42);
      add(9, .2, 7, 0, 12, 3, 0xffffff, 9); add(.2, 14, 3, 13, 3, 5, 0xffffff, 8);
      add(.2, 13, 2, -13, 2, 4, 0x86a8ff, 9); add(5, 9, .2, -6, 4, 14, 0xffffff, 1.7); add(3, 12, .2, 9, 1, -14, 0x9d7bff, 5);
      const t = p.fromScene(s, .02).texture; p.dispose(); return t;
    },
    blade: null,
    fan(r, mats, led) {
      const g = new THREE.Group(), rot = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * .035, 10, 56), mats.dark));
      g.add(new THREE.Mesh(new THREE.TorusGeometry(r * .94, r * .04, 10, 56), led));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .27, r * .3, r * .2, 36), mats.dark); hub.rotation.x = Math.PI / 2; rot.add(hub);
      const cap = new THREE.Mesh(new THREE.TorusGeometry(r * .2, r * .022, 8, 32), led); cap.position.z = r * .105; rot.add(cap);
      if (!K.blade) {
        const s = new THREE.Shape(); s.moveTo(.24, -.13); s.bezierCurveTo(.5, -.34, .8, -.2, .89, .06); s.quadraticCurveTo(.9, .24, .78, .42); s.bezierCurveTo(.66, .18, .44, .06, .22, .14);
        K.blade = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1, curveSegments: 7 });
      }
      for (let i = 0; i < 9; i++) {
        const h = new THREE.Group(), b = new THREE.Mesh(K.blade, mats.blade); b.scale.setScalar(r); b.rotation.x = .3; h.rotation.z = i * Math.PI * 2 / 9; h.add(b); rot.add(h);
      }
      g.add(rot); g.rot = rot; return g;
    },
    glowTex: null,
    glow(size, color) {
      K.glowTex = K.glowTex || K.canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.35, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTex, color: lin(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      s.scale.setScalar(size); return s;
    }
  };

  const boardTex = () => K.canvas(1024, 1024, (x, w, h) => {
    x.fillStyle = '#0d1a3a'; x.fillRect(0, 0, w, h);
    let q = 7; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
    x.lineWidth = 3; for (let i = 0; i < 130; i++) { x.strokeStyle = `rgba(${70 + R() * 50},${110 + R() * 60},220,${.18 + R() * .25})`; let a = R() * w, b = R() * h; x.beginPath(); x.moveTo(a, b); a += (R() - .5) * 340; x.lineTo(a, b); const k = (R() - .5) * 160; a += k; b += Math.abs(k); x.lineTo(a, b); b += R() * 240; x.lineTo(a, b); x.stroke(); x.fillStyle = '#6d8ad6'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); }
    for (let i = 0; i < 150; i++) { x.fillStyle = ['#050a17', '#8d9bbd', '#24365f', '#c9a45c'][i % 4]; x.fillRect(R() * w, R() * h, 10 + R() * 22, 8 + R() * 12); }
    x.fillStyle = '#dfe8ff'; x.font = '700 46px Geologica,Arial'; x.fillText('COMPEX', 560, 940);
  });

  const word = (txt, col, bg) => K.canvas(1024, 192, (x, w, h) => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); } x.fillStyle = col; x.font = '800 128px Geologica,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6, w * .94); });

  CX.PC3D = class {
    constructor(canvas, opt) {
      this.c = canvas; this.opt = opt || {};
      this.on = 0; this.onT = 0; this.ex = 0; this.exT = 0;
      this.yaw = this.yawT = this.opt.yaw || -0.6; this.pitch = this.pitchT = 0.12;
      this.fans = []; this.leds = []; this.glows = []; this.parts = {}; this.cfg = { caseColor: '#f3f5f9', cooler: 'aio', gpu: 3, ram: 4 };
      this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = this.small = innerWidth < 760 && !this.opt.shot;
      const r = this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!this.opt.shot });
      r.setPixelRatio(this.opt.shot ? 1 : Math.min(devicePixelRatio || 1, small ? 1.6 : 2));
      r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
      if (!small) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
      this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
      this.scene.environment = K.studio(r, true);
      const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 7, 7); key.castShadow = !small;
      key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 5; this.scene.add(key);
      this.lamp = new THREE.PointLight(0x2f66ff, 0, 6, 1.7); this.lamp2 = new THREE.PointLight(0x8a4dff, 0, 6, 1.7);
      this.mats(); this.root = new THREE.Group(); this.scene.add(this.root); this.root.add(this.lamp, this.lamp2);
      this.lamp.position.set(.6, 1.2, .5); this.lamp2.position.set(-.6, -.2, .3);
      this.build(); this.floor(); if (!this.opt.shot) this.input();
      if (this.opt.shot) return;
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas.parentElement); this.size();
      this.io = new IntersectionObserver(e => { this.vis = e[e.length - 1].isIntersecting; if (this.vis) this.run(); }); this.io.observe(canvas);
      document.addEventListener('visibilitychange', () => { if (!document.hidden && this.vis) this.run(); });
    }

    mats() {
      const S = K.std;
      this.m = {
        shell: S('#f3f5f9', .34, .12), inner: S('#0c1630', .62, .4), dark: S('#0a1022', .42, .5), soft: S('#151e38', .7, .2),
        metal: S('#cdd6e8', .24, .95), steel: S('#7d8aa8', .32, .9), cable: S('#e8eefc', .75, 0),
        board: new THREE.MeshStandardMaterial({ map: boardTex(), roughness: .5, metalness: .35 }),
        blade: S('#8fa6dc', .3, .1, { transparent: true, opacity: .82, side: THREE.DoubleSide, emissive: lin('#2b5cff'), emissiveIntensity: 0 }),
        led: K.led('#2f6bff', 0),
        glass: new THREE.MeshPhysicalMaterial({ color: lin('#c9d8ff'), roughness: .02, metalness: 0, transparent: true, opacity: .1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })
      };
      this.leds = [];
    }
    /* Ҳар вентилятор ранги худро дорад: кабуд → фирӯзаӣ → бунафш */
    newLed() { const l = K.led('#2f6bff', 0); this.leds.push(l); return l; }
    part(name, ex) {
      const old = this.parts[name]; if (old) this.root.remove(old);
      const g = new THREE.Group(); g.exv = new THREE.Vector3(...ex); this.parts[name] = g; this.root.add(g); return g;
    }
    addGlow(g, x, y, z, size, col) { const s = K.glow(size, col); s.position.set(x, y, z); g.add(s); this.glows.push(s); return s; }

    build() {
      const m = this.m, sl = K.slab, put = K.put;
      const cs = this.part('case', [0, 0, -.5]);
      const flat = (w, d, h, mat, r) => { const o = sl(w, d, h, r || .16, mat, .05); o.rotation.x = Math.PI / 2; return o; };
      put(cs, flat(W, D, .2, m.shell), 0, H / 2, 0, Math.PI / 2); put(cs, flat(W, D, .2, m.shell), 0, -H / 2, 0, Math.PI / 2);
      put(cs, sl(W - .1, H, .1, .05, m.inner), 0, 0, -D / 2 + .06);
      put(cs, sl(D - .1, H, .1, .05, m.shell), -W / 2 + .06, 0, 0, 0, Math.PI / 2);
      [-1, 1].forEach(s => put(cs, sl(.12, H, .12, .05, m.shell), W / 2 - .08, 0, s * (D / 2 - .07)));
      put(cs, sl(.12, H, .12, .05, m.shell), -W / 2 + .08, 0, D / 2 - .07);
      put(cs, sl(W - .5, .035, .03, .015, m.led), 0, -H / 2 + .02, D / 2 - .002);
      for (let i = 0; i < 16; i++) put(cs, sl(.07, D * .62, .02, .03, m.dark), -1.5 + i * .2, H / 2 + .1, 0, Math.PI / 2);
      [-1, 1].forEach(a => put(cs, sl(.55, D - .5, .2, .1, m.dark), a * 1.5, -H / 2 - .16, 0, Math.PI / 2));
      put(cs, sl(.16, .16, .05, .08, m.led), W / 2 - .35, H / 2 + .1, D / 2 - .4, Math.PI / 2);

      const gl = this.part('glass', [0, 0, 2.3]);
      put(gl, new THREE.Mesh(new THREE.PlaneGeometry(W - .26, H - .22), m.glass), 0, 0, D / 2 - .03);

      const mb = this.part('board', [0, 0, 0]), z = -D / 2;
      const bd = put(mb, sl(2.9, 3.25, .06, .05, m.dark), -.5, .5, z + .17); bd.receiveShadow = true;
      put(mb, new THREE.Mesh(new THREE.PlaneGeometry(2.84, 3.19), m.board), -.5, .5, z + .205);
      const sink = (w, h, x, y, n, vert) => { put(mb, sl(w, h, .16, .05, m.steel), x, y, z + .3); for (let i = 0; i < n; i++) put(mb, vert ? sl(w - .06, h / n * .55, .12, .02, m.metal) : sl(w / n * .55, h - .06, .12, .02, m.metal), vert ? x : x - w / 2 + (i + .5) * w / n, vert ? y - h / 2 + (i + .5) * h / n : y, z + .42); };
      sink(.36, 1.3, -1.68, 1.35, 9, true); sink(1.2, .3, -.72, 1.94, 9, false);
      put(mb, sl(.95, .72, .12, .08, m.steel), .32, -.62, z + .28); put(mb, sl(.6, .05, .03, .02, m.led), .32, -.62, z + .35);
      [-.28, -1.02].forEach(y => put(mb, sl(1.9, .1, .12, .02, m.steel), -.85, y, z + .26));
      for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .14, 14), m.metal); put(mb, c, -1.35 + i * .13, .42, z + .28, Math.PI / 2); }
      const cab = (x0, y0, n, pts) => { for (let i = 0; i < n; i++) mb.add(K.tube(pts.map((p, k) => [p[0] + (k ? 0 : 0), p[1] - i * .062, p[2]]), .027, m.cable, 18)); };
      cab(0, 0, 9, [[.86, 1.3, z + .3], [1.02, 1.3, z + .5], [1.25, 1.24, z + .42], [1.42, 1.18, z + .12]]);

      const cpu = this.part('cpu', [-.2, .3, .75]);
      put(cpu, sl(.72, .72, .08, .05, m.steel), -.72, 1.12, z + .25); put(cpu, sl(.5, .5, .08, .07, m.metal), -.72, 1.12, z + .32);

      const ssd = this.part('ssd', [-.7, -.5, 1]);
      put(ssd, sl(1.35, .28, .1, .05, m.dark), -.85, .1, z + .28); put(ssd, sl(.42, .035, .03, .015, m.led), -.5, .1, z + .335);

      const psu = this.part('psu', [-.5, -.9, .9]);
      put(psu, sl(W - 1.1, .86, D - .3, .06, m.shell, .04), -.45, -H / 2 + .55, .02);
      const lab = new THREE.MeshBasicMaterial({ map: word('COMPEX', '#0b1836'), transparent: true, opacity: .85 }); put(psu, new THREE.Mesh(new THREE.PlaneGeometry(1.5, .28), lab), -1.05, -H / 2 + .55, D / 2 - .118); this.label = lab;
      for (let i = 0; i < 14; i++) put(psu, sl(.045, .5, .02, .02, m.dark), .25 + i * .062, -H / 2 + .55, D / 2 - .125, 0, 0, -.35);

      const ff = this.part('fans', [1.5, 0, 0]);
      [1.45, 0, -1.45].forEach(y => { put(ff, sl(1.4, 1.4, .1, .14, m.dark), W / 2 - .3, y, 0, 0, Math.PI / 2); put(ff, K.fan(.64, m, this.newLed()), W / 2 - .16, y, 0, 0, Math.PI / 2); this.addGlow(ff, W / 2 - .1, y, 0, 1.9, '#3f7bff'); });
      const rf = this.part('rear', [-.9, .3, 0]); put(rf, K.fan(.55, m, this.newLed()), -W / 2 + .26, 1.35, .15, 0, Math.PI / 2);
      this.fixed = this.leds.length; this.fixedG = this.glows.length; this.dyn();
    }

    /* Қисмҳое, ки аз интихоби муштарӣ вобастаанд */
    dyn() {
      const m = this.m, sl = K.slab, put = K.put, c = this.cfg, z = -D / 2;
      this.leds.length = this.fixed; this.glows.length = this.fixedG;
      const col = new THREE.Color(c.caseColor), l = col.r * .3 + col.g * .59 + col.b * .11;
      m.shell.color.copy(col).convertSRGBToLinear(); m.shell.envMapIntensity = l > .75 ? 1 : .8; m.shell.metalness = l < .2 ? .55 : .12;
      if (this.word !== (l > .5)) { this.word = l > .5; this.label.map = word('COMPEX', l > .5 ? '#0b1836' : '#e9f0ff'); this.label.needsUpdate = true; }

      const co = this.part('cooler', [-.3, .75, 1.7]), cx = -.72, cy = 1.12;
      if (c.cooler === 'aio') {
        put(co, new THREE.Mesh(new THREE.CylinderGeometry(.5, .54, .42, 64), m.dark), cx, cy, z + .56, Math.PI / 2);
        const led = this.newLed(); put(co, new THREE.Mesh(new THREE.TorusGeometry(.475, .028, 12, 72), led), cx, cy, z + .78);
        if (!m.logo) m.logo = new THREE.MeshBasicMaterial({ map: K.canvas(512, 512, x => { const g = x.createRadialGradient(256, 256, 40, 256, 256, 250); g.addColorStop(0, '#1d4fff'); g.addColorStop(1, '#07112c'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); K.power(x, 256, 270, 1.05, '#fff'); }), transparent: true });
        put(co, new THREE.Mesh(new THREE.CircleGeometry(.44, 56), m.logo), cx, cy, z + .785);
        put(co, sl(3.7, .24, 1.25, .05, m.dark), 0, H / 2 - .28, -.12);
        for (let i = 0; i < 30; i++) put(co, sl(.05, .16, .02, .01, m.steel), -1.75 + i * .12, H / 2 - .28, .51);
        [[-.2, .1], [.02, .3]].forEach(([dx, dz]) => co.add(K.tube([[cx + .3 + dx, cy + .2, z + .6], [cx + .55 + dx, cy + .5, z + .95 + dz], [cx + 1.25 + dx, cy + .72, z + .95 + dz], [cx + 1.75 + dx, H / 2 - .35, z + .8]], .075, m.soft, 40)));
        this.addGlow(co, cx, cy, z + .9, 2, '#4d86ff');
      } else {
        [-.27, .27].forEach(dx => { for (let i = 0; i < 15; i++) put(co, sl(.5, 1.25, .022, .04, m.metal), cx + dx, cy, z + .42 + i * .052); });
        put(co, sl(1.08, .08, .82, .04, m.dark), cx, cy + .67, z + .78);
        put(co, sl(1.08, 1.2, .16, .12, m.dark), cx, cy, z + 1.27); put(co, K.fan(.5, m, this.newLed()), cx, cy, z + 1.37); this.addGlow(co, cx, cy, z + 1.5, 1.7, '#4d86ff');
      }

      const n = Math.max(1, Math.min(3, +c.gpu || 3)), len = [0, 1.6, 2.45, 3.45][n], g = this.part('gpu', [.1, -.35, 1.6]), gx = -W / 2 + .2 + len / 2, gy = -.72;
      put(g, sl(len, 1.12, .3, .14, m.shell, .06), gx, gy, .02); put(g, sl(len - .16, .98, .08, .12, m.dark), gx, gy, .19);
      for (let i = 0; i < Math.round(len * 14); i++) put(g, sl(.02, .9, .03, .005, m.steel), gx - len / 2 + .16 + i * (len - .32) / Math.round(len * 14), gy, .21);
      for (let i = 0; i < n; i++) put(g, K.fan(.42, m, this.newLed()), gx + (i - (n - 1) / 2) * 1.08, gy, .27);
      if (n > 1) for (let i = 0; i < n - 1; i++) { const x = gx + (i - (n - 2) / 2) * 1.08; put(g, sl(.12, .5, .05, .05, m.shell, .02), x, gy + .3, .26, 0, 0, .5); put(g, sl(.12, .5, .05, .05, m.shell, .02), x, gy - .3, .26, 0, 0, .5); }
      put(g, sl(len * .8, .045, .04, .02, m.led), gx, gy + .535, .16); this.addGlow(g, gx, gy, .5, len * 1.1, '#2c5cff');
      const px = gx + len / 2 - .5; for (let i = 0; i < 6; i++) g.add(K.tube([[px + i * .06, gy + .5, -.05], [px + i * .06, gy + .78, .05], [px + .16 + i * .06, gy + .72, -.35], [px + .25 + i * .06, gy + .1, -.7]], .026, m.cable, 22));

      const k = +c.ram >= 4 ? 4 : 2, rm = this.part('ram', [.5, .55, 1.1]);
      for (let i = 0; i < k; i++) {
        const x = .12 + i * .17 * (k === 2 ? 1.9 : 1), led = this.newLed();
        put(rm, sl(.1, 1.45, .44, .03, m.shell), x, 1.12, z + .46); put(rm, sl(.1, 1.43, .1, .03, led), x, 1.12, z + .73);
      }
      this.root.traverse(o => { if (o.isMesh && o.material !== m.glass) { o.castShadow = o.material !== m.led; o.receiveShadow = true; } });
      this.fans = []; this.root.traverse(o => { if (o.rot) this.fans.push(o.rot); });
    }

    floor() {
      const mk = (stops, add) => new THREE.MeshBasicMaterial({ map: K.canvas(256, 256, x => { const g = x.createRadialGradient(128, 128, 6, 128, 128, 127); stops.forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
      const p = (w, h, mat, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); o.rotation.x = -Math.PI / 2; o.position.y = y; o.userData.floor = 1; this.root.add(o); return o; };
      this.light = p(12, 9, mk([[0, 'rgba(70,120,255,.75)'], [.4, 'rgba(50,80,255,.26)'], [1, 'rgba(40,40,255,0)']], true), -H / 2 - .3); this.light.material.opacity = 0;
      this.sh = p(7, 4.4, mk([[0, 'rgba(1,4,16,.9)'], [.5, 'rgba(1,4,16,.5)'], [1, 'rgba(1,4,16,0)']]), -H / 2 - .28);
      if (this.opt.shot) this.light.visible = false;
    }

    input() {
      let d = null; const c = this.c;
      c.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); c.classList.add('grab'); });
      c.addEventListener('pointermove', e => {
        if (!d) return;
        this.yawT = Math.max(-1.45, Math.min(.75, this.yawT + (e.clientX - d.x) * .007)); this.pitchT = Math.max(-.08, Math.min(.6, this.pitchT + (e.clientY - d.y) * .004));
        d = { x: e.clientX, y: e.clientY }; this.touched = true; this.run();
      });
      const up = () => { d = null; c.classList.remove('grab'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    }

    size(w, h) {
      const b = this.c.parentElement; w = w || b.clientWidth; h = h || b.clientHeight; if (!w || !h) return;
      this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.vis) this.run();
    }
    power(v) { this.onT = v ? 1 : 0; this.run(); }
    explode(v) { this.exT = v ? 1 : 0; this.run(); }
    set(c) { Object.assign(this.cfg, c); this.dyn(); this.run(); }
    spot(name) {
      const g = this.parts[name]; if (!g) return null;
      const b = new THREE.Box3(); g.children.forEach(o => { if (!o.isSprite) b.expandByObject(o); });
      const v = b.getCenter(new THREE.Vector3()).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h };
    }

    run() { if (this.raf || this.opt.shot) return; this.t = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); }
    pose(t) {
      const m = this.m, on = this.on;
      m.led.emissiveIntensity = on * 3.4; m.blade.emissiveIntensity = on * .5; this.lamp.intensity = on * 9; this.lamp2.intensity = on * 6;
      this.leds.forEach((l, i) => { l.emissiveIntensity = on * 3; l.emissive.setHSL(.615 + Math.sin(t / 1500 + i * .75) * .09, 1, .5); });
      this.glows.forEach(s => { s.material.opacity = on * .5; }); this.light.material.opacity = on * (1 - this.ex * .4);
      if (m.logo) m.logo.color.setScalar(.22 + on * .95);
      for (const n in this.parts) { const g = this.parts[n]; g.position.copy(g.exv).multiplyScalar(this.ex); }
      this.sh.material.opacity = 1 - this.ex * .5;
      const half = Math.tan(13 * Math.PI / 180), need = 2.95 + this.ex * .95, wide = (this.opt.wide || 3.05) + this.ex * 1.15;
      this.cam.position.set(0, .15, Math.max(need / half, wide / (half * this.cam.aspect)) + 1.2); this.cam.lookAt(0, -.1, 0);
      this.r.render(this.scene, this.cam);
    }
    tick(t) {
      this.raf = 0; const dt = Math.min(.05, Math.max(0, (t - this.t) / 1000)); this.t = t; const k = this.still ? 1 : 1 - Math.exp(-dt * 4);
      this.on += (this.onT - this.on) * (this.still ? 1 : 1 - Math.exp(-dt * 1.9)); this.ex += (this.exT - this.ex) * k;
      this.yaw += (this.yawT - this.yaw) * k; this.pitch += (this.pitchT - this.pitch) * k;
      const sway = this.touched || this.still ? 0 : Math.sin(t / 2600) * .09; this.root.rotation.set(this.pitch, this.yaw + sway, 0);
      if (!this.still) this.fans.forEach(f => { f.rotation.z -= this.on * 11 * dt; });
      this.pose(this.still ? 0 : t); if (this.opt.onFrame) this.opt.onFrame(this);
      if (this.vis && !document.hidden && !this.still) this.raf = requestAnimationFrame(q => this.tick(q));
    }
    /* Акси тайёр барои расми мол */
    shot(w, h, o) { this.size(w, h); this.on = 1; this.ex = 0; this.root.rotation.set(o.pitch || .12, o.yaw || -.6, 0); this.pose(o.t || 0); }
  };
})();
