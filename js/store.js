/* COMPEX: қабати маълумот.
   local: IndexedDB дар ҳамин браузер (барои санҷиш)
   cloud: Firebase Firestore, агар js/config.js пур шуда бошад.
   Балансро танҳо админ тағйир медиҳад: инро firestore.rules дар сервер месанҷад. */
(function () {
  const CX = window.CX = window.CX || {};
  const CFG = window.CX_FIREBASE || {};
  const cloud = !!(CFG.apiKey && CFG.projectId);
  const COLS = ['products', 'parts', 'orders', 'settings', 'media', 'customers', 'topups', 'ledger'];
  const LOCAL = [...COLS, 'accounts'];
  const copy = o => JSON.parse(JSON.stringify(o));
  let idb, fs, auth;

  CX.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  CX.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  CX.safeImg = s => /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '';
  /* 900001122 ва +992 90 000 11 22 як рақаманд */
  CX.phone = s => { const d = String(s || '').replace(/\D/g, '').replace(/^00/, ''); return d.length === 9 ? '992' + d : d; };

  /* Сурат дар худи браузер хурд карда мешавад */
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('img')); i.src = src; });
  CX.shrink = async (src, side, max) => {
    const own = typeof src !== 'string', url = own ? URL.createObjectURL(src) : src;
    try {
      const img = await loadImg(url); let k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), q = .86, out;
      for (let n = 0; n < 14; n++) {
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
        if (out.length <= max) return out; if (q > .56) q -= .1; else k *= .8;
      }
      return out;
    } finally { if (own) URL.revokeObjectURL(url); }
  };

  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load ' + src)); document.head.appendChild(s); });
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const err = code => Object.assign(new Error(code), { code });

  const local = {
    async open() {
      const r = indexedDB.open('compex', 2);
      r.onupgradeneeded = () => LOCAL.forEach(c => { if (!r.result.objectStoreNames.contains(c)) r.result.createObjectStore(c, { keyPath: 'id' }); });
      idb = await req(r); idb.onversionchange = () => idb.close();
      if (!await this.get('settings', 'main')) {
        for (const p of CX.SEED_PRODUCTS) await this.put('products', p);
        for (const p of CX.SEED_PARTS) await this.put('parts', p);
        await this.put('settings', CX.DEFAULT_SETTINGS);
      }
    },
    os: (c, m) => idb.transaction(c, m).objectStore(c),
    all(c) { return req(this.os(c, 'readonly').getAll()); },
    async mine(c, uid) { return (await this.all(c)).filter(x => x.uid === uid); },
    get(c, id) { return req(this.os(c, 'readonly').get(id)); },
    put(c, o) { return this.tx([c], async t => { t.put(c, o); }); },
    del(c, id) { return req(this.os(c, 'readwrite').delete(id)); },
    /* Ё ҳама тағйирот сабт мешавад, ё ҳеҷ кадом */
    tx(cols, fn) {
      return new Promise((ok, no) => {
        const t = idb.transaction(cols, 'readwrite'); let out, bad;
        t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(bad || t.error || err('abort'));
        fn({ get: (c, id) => req(t.objectStore(c).get(id)), put: (c, o) => { t.objectStore(c).put(copy(o)); } }).then(v => { out = v; }, e => { bad = e; try { t.abort(); } catch (x) { no(e); } });
      });
    }
  };

  const remote = {
    async open() {
      await script('vendor/firebase-app-compat.js');
      await Promise.all([script('vendor/firebase-firestore-compat.js'), script('vendor/firebase-auth-compat.js')]);
      firebase.initializeApp(CFG); fs = firebase.firestore(); auth = firebase.auth();
    },
    docs: s => s.docs.map(d => Object.assign(d.data(), { id: d.id })),
    async all(c) { return this.docs(await fs.collection(c).get()); },
    async mine(c, uid) { return this.docs(await fs.collection(c).where('uid', '==', uid).get()); },
    async get(c, id) { const d = await fs.collection(c).doc(id).get(); return d.exists ? Object.assign(d.data(), { id }) : undefined; },
    put(c, o) { return fs.collection(c).doc(o.id).set(copy(o)); },
    del(c, id) { return fs.collection(c).doc(id).delete(); },
    tx: (cols, fn) => fs.runTransaction(t => fn({
      get: async (c, id) => { const d = await t.get(fs.collection(c).doc(id)); return d.exists ? Object.assign(d.data(), { id }) : undefined; },
      put: (c, o) => { t.set(fs.collection(c).doc(o.id), copy(o)); }
    }))
  };

  const db = cloud ? remote : local;
  const bySort = (a, b) => (a.sort || 0) - (b.sort || 0), byNew = (a, b) => b.created - a.created;
  const line = (uid, amount, kind, note) => ({ id: CX.uid(), uid, amount, kind, note: note || '', created: Date.now() });

  /* ---------- ҳисоби муштарӣ ---------- */
  const mail = p => p + '@compex-shop.app';
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function hash(pass, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, k, 256));
  }
  const sess = { get() { try { return localStorage.getItem('cx_me') || ''; } catch (e) { return ''; } }, set(v) { try { if (v) localStorage.setItem('cx_me', v); else localStorage.removeItem('cx_me'); } catch (e) { /* баста */ } } };
  const fresh = (id, d) => ({ id, name: d.name, phone: d.phone, address: '', balance: 0, created: Date.now() });

  const user = {
    /* Аввалин ҷавоби Firebase: кӣ даромадааст */
    async uid() { if (!cloud) return sess.get(); return new Promise(ok => { const off = auth.onAuthStateChanged(u => { off(); ok(u ? u.uid : ''); }); }); },
    async me() { const id = await this.uid(); return id ? (await db.get('customers', id)) || null : null; },
    async register(d) {
      if (cloud) {
        const c = await auth.createUserWithEmailAndPassword(mail(d.phone), d.pass), m = fresh(c.user.uid, d);
        await db.put('customers', m); return m;
      }
      const id = 'u' + d.phone, salt = CX.uid() + CX.uid(), h = await hash(d.pass, salt), m = fresh(id, d);
      await db.tx(['accounts', 'customers'], async t => { if (await t.get('accounts', id)) throw err('auth/email-already-in-use'); t.put('accounts', { id, salt, h }); t.put('customers', m); });
      sess.set(id); return m;
    },
    async login(phone, pass) {
      if (cloud) await auth.signInWithEmailAndPassword(mail(phone), pass);
      else { const a = await db.get('accounts', 'u' + phone); if (!a || a.h !== await hash(pass, a.salt)) throw err('auth/invalid-credential'); sess.set(a.id); }
      const m = await this.me(); if (!m) throw err('no-profile'); return m;
    },
    async logout() { if (cloud) await auth.signOut(); else sess.set(''); },
    save: (id, d) => db.tx(['customers'], async t => { const c = await t.get('customers', id); if (!c) throw err('no-profile'); Object.assign(c, { name: d.name, address: d.address }); t.put('customers', c); return c; }),
    mine: async id => { const [orders, topups, ledger] = await Promise.all(['orders', 'topups', 'ledger'].map(c => db.mine(c, id))); return { orders: orders.sort(byNew), topups: topups.sort(byNew), ledger: ledger.sort(byNew) }; }
  };

  CX.store = {
    cloud, user,
    open: () => db.open(),
    products: async () => (await db.all('products')).sort(bySort),
    parts: async () => (await db.all('parts')).sort(bySort),
    orders: async () => (await db.all('orders')).sort(byNew),
    topups: async () => (await db.all('topups')).sort(byNew),
    customers: async () => (await db.all('customers')).sort(byNew),
    settings: async () => Object.assign({}, CX.DEFAULT_SETTINGS, await db.get('settings', 'main')),
    media: async id => { const m = await db.get('media', id); return m ? CX.safeImg(m.data) : ''; },
    put: (c, o) => db.put(c, o),
    del: (c, id) => db.del(c, id),

    /* Аввал суратҳо, баъд мол: агар интернет канда шавад, мол бе сурат намемонад */
    async saveProduct(p, newMedia, oldIds) {
      for (const m of newMedia) await db.put('media', m);
      await db.put('products', p);
      for (const id of oldIds || []) if (!p.images.includes(id)) await db.del('media', id);
    },
    async deleteProduct(p) { await db.del('products', p.id); for (const id of p.images || []) await db.del('media', id); },

    /* ---------- пул: танҳо админ, ҳамеша дар як амалиёт ---------- */
    /* Чек дубора санҷида мешавад: ду бор пахш кардан ду бор пул намеафзояд */
    decideTopup: (id, ok) => db.tx(['topups', 'customers', 'ledger'], async t => {
      const p = await t.get('topups', id); if (!p || p.status !== 'pending') throw err('already');
      const c = await t.get('customers', p.uid); if (ok && !c) throw err('no-profile');
      p.status = ok ? 'done' : 'rejected'; p.decided = Date.now(); t.put('topups', p);
      if (ok) { c.balance += p.amount; t.put('customers', c); t.put('ledger', line(c.id, p.amount, 'topup', p.method)); }
      return p;
    }),
    adjust: (uid, amount, note) => db.tx(['customers', 'ledger'], async t => {
      const c = await t.get('customers', uid); if (!c) throw err('no-profile'); if (c.balance + amount < 0) throw err('funds');
      c.balance += amount; t.put('customers', c); t.put('ledger', line(uid, amount, 'admin', note)); return c;
    }),
    /* Пул аз баланс ҳангоми қабули фармоиш гирифта ва ҳангоми бекор кардан баргардонда мешавад */
    orderStatus: (id, status) => db.tx(['orders', 'customers', 'ledger'], async t => {
      const o = await t.get('orders', id); if (!o) throw err('gone');
      if (o.pay === 'balance' && o.uid) {
        const need = status === 'work' || status === 'done', charge = need && !o.paid, back = !need && o.paid;
        if (charge || back) {
          const c = await t.get('customers', o.uid); if (!c) throw err('no-profile'); if (charge && c.balance < o.total) throw err('funds');
          c.balance += back ? o.total : -o.total; o.paid = charge; t.put('customers', c); t.put('ledger', line(c.id, back ? o.total : -o.total, back ? 'refund' : 'order', o.id.slice(-6).toUpperCase()));
        }
      }
      o.status = status; t.put('orders', o); return o;
    }),

    async seed() { for (const p of CX.SEED_PRODUCTS) await db.put('products', p); for (const p of CX.SEED_PARTS) await db.put('parts', p); await db.put('settings', CX.DEFAULT_SETTINGS); },
    async backup() { const out = { app: 'compex', v: 2, mode: cloud ? 'cloud' : 'local' }; for (const c of COLS) out[c] = await db.all(c); return out; },
    async restore(data) {
      if (!data || data.app !== 'compex') throw new Error('format');
      /* Муштариёни санҷишӣ ба базаи ҳақиқӣ намегузаранд */
      const skip = cloud && data.mode !== 'cloud' ? ['customers', 'topups', 'ledger', 'orders'] : [];
      for (const c of COLS) if (!skip.includes(c)) for (const o of Array.isArray(data[c]) ? data[c] : []) if (o && typeof o.id === 'string') await db.put(c, o);
    },

    /* Вуруди админ: танҳо дар ҳолати cloud. Ҳуқуқро firestore.rules месанҷад. */
    onAuth(cb) { if (!cloud) return cb({ local: true }); auth.onAuthStateChanged(cb); },
    login: (email, pass) => auth.signInWithEmailAndPassword(email, pass),
    logout: () => auth.signOut(),
    async isAdmin(u) { if (!cloud) return true; try { return (await fs.collection('admins').doc(u.uid).get()).exists; } catch (e) { return false; } }
  };
})();
