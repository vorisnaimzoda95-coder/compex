/* COMPEX: панели админ */
(async function () {
  const CX = window.CX, S = CX.store, esc = CX.esc, $ = id => document.getElementById(id), M = $('main'), ed = $('ed');
  let products = [], parts = [], orders = [], topups = [], customers = [], set = {}, tab = 'products', q = '';
  const money = n => n > 0 ? Math.round(n).toLocaleString('ru-RU') + ' сомонӣ' : 'Нархро пурсед';
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  let tt; const toast = m => { const e = $('toast'); e.textContent = m; if (!e.showPopover) return; if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); clearTimeout(tt); tt = setTimeout(() => e.hidePopover(), 2800); };
  const MSG = { funds: 'Маблағ дар баланси муштарӣ намерасад.', already: 'Ин чек аллакай санҷида шудааст.', 'no-profile': 'Профили муштарӣ ёфт нашуд.', gone: 'Ин фармоиш дигар нест.' };
  const fail = e => { console.error(e); toast(MSG[e && e.code] || (e && e.code === 'permission-denied') ? MSG[e.code] || 'Иҷозат нест. Бо ҳисоби админ дароед.' : 'Нигоҳ дошта нашуд. Интернетро санҷед ва боз кӯшиш кунед.'); };
  const pic = p => { const s = CX.safeImg(p.thumb); return `<div class="pic${s ? ' ph' : ''}">${s ? `<img src="${s}" alt="">` : CX.art(p.cat, p.id)}</div>`; };
  const F = (label, name, val, attrs = '', cls = '') => `<label class="f ${cls}">${label}<input name="${name}" value="${esc(val)}" ${attrs}></label>`;
  const num = v => Math.max(0, Math.round(parseFloat(String(v).replace(/\s/g, '').replace(',', '.')) || 0));
  const head = t => `<div class="dh"><h2>${t}</h2><button class="ico" type="button" data-close aria-label="Пӯшидан">${X}</button></div>`;
  ed.addEventListener('click', e => { if (e.target.closest('[data-close]')) ed.close(); });

  /* ---------- вуруд ---------- */
  $('demo').hidden = S.cloud;
  try { await S.open(); } catch (e) { M.innerHTML = '<div class="pn"><h2>База кушода нашуд</h2><p>Интернет ва файли js/config.js-ро санҷед, баъд саҳифаро нав кунед.</p></div>'; return console.error(e); }
  $('out').onclick = () => S.logout();
  S.onAuth(async u => {
    if (!u) return login();
    if (!await S.isAdmin(u)) { $('tabs').hidden = true; $('out').hidden = false; M.innerHTML = `<div class="pn"><h2>Ин ҳисоб админ нест</h2><p>Дар Firebase Console, коллексияи <b>admins</b>, ҳуҷҷате бо ин ID созед ва саҳифаро нав кунед:</p><p><b>${esc(u.uid)}</b></p></div>`; return; }
    $('tabs').hidden = false; $('out').hidden = !S.cloud;
    try { await loadAll(); } catch (e) { return fail(e); }
    draw();
  });
  async function loadAll() { [products, parts, orders, topups, customers, set] = await Promise.all([S.products(), S.parts(), S.orders(), S.topups(), S.customers(), S.settings()]); }
  function login() {
    $('tabs').hidden = true; $('out').hidden = true;
    M.innerHTML = `<div class="pn login"><h2>Вуруд ба админ</h2><form id="lf">${F('Почта', 'email', '', 'type="email" autocomplete="username" required')}${F('Рамз', 'pass', '', 'type="password" autocomplete="current-password" required')}<p class="err" id="le" role="alert"></p><button class="btn">Даромадан</button></form></div>`;
    $('lf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; $('le').textContent = '';
      try { await S.login(f.email.value.trim(), f.pass.value); } catch (x) { b.disabled = false; $('le').textContent = x.code === 'auth/too-many-requests' ? 'Кӯшиш бисёр шуд. Чанд дақиқа интизор шавед.' : x.code === 'auth/network-request-failed' ? 'Интернет нест.' : 'Почта ё рамз нодуруст аст.'; }
    };
  }

  /* ---------- бахшҳо ---------- */
  $('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; q = ''; draw(); } };
  function draw() {
    document.querySelectorAll('[data-tab]').forEach(b => { if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    const n = orders.filter(o => o.status === 'new').length; $('newn').textContent = n; $('newn').hidden = !n;
    const m = topups.filter(o => o.status === 'pending').length; $('newt').textContent = m; $('newt').hidden = !m;
    ({ products: vProducts, orders: vOrders, topups: vTopups, customers: vCustomers, parts: vParts, settings: vSettings })[tab]();
  }

  function vProducts() {
    M.innerHTML = `<div class="mh"><h1>Молҳо</h1><input id="aq" type="search" placeholder="Ҷустуҷӯ" aria-label="Ҷустуҷӯ" value="${esc(q)}"><button class="btn" id="np" type="button">Моли нав</button></div>
      ${products.some(p => p.sample) ? '<p class="warn">Молҳои «Намуна» бо нархи тахминӣ сохта шудаанд. Онҳоро бо моли худ иваз кунед ё нест кунед. <button class="sm" id="rs" type="button">Нест кардани намунаҳо</button></p>' : ''}
      <div class="list" id="pl"></div>`;
    const list = () => {
      const l = products.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
      $('pl').innerHTML = l.map(p => `<div class="li" data-id="${esc(p.id)}">${pic(p)}<div><div class="nm">${esc(p.name)}</div><span class="muted">${esc((CX.CATS.find(c => c.id === p.cat) || {}).tj)}${p.sample ? ', намуна' : ''}${p.active === false ? ', пинҳон' : ''}</span></div><div class="price">${money(p.price)}</div><div class="stk"><button type="button" data-s="-1" aria-label="Кам кардан">−</button><b title="Дар анбор">${p.stock}</b><button type="button" data-s="1" aria-label="Зиёд кардан">+</button></div><div class="act"><button class="sm" type="button" data-e>Тағйир</button><button class="sm del" type="button" data-d>Нест</button></div></div>`).join('') || `<p class="pn">${products.length ? 'Чизе ёфт нашуд.' : 'Ҳанӯз мол нест. «Моли нав»-ро пахш кунед.'}</p>`;
    };
    list(); $('aq').oninput = e => { q = e.target.value; list(); }; $('np').onclick = () => editProduct();
    if ($('rs')) $('rs').onclick = async () => {
      if (!confirm('Ҳамаи молҳои намунавӣ нест карда шаванд? Баргардондан мумкин нест.')) return;
      try { for (const p of products.filter(x => x.sample)) await S.deleteProduct(p); products = products.filter(p => !p.sample); toast('Намунаҳо нест шуданд'); } catch (e) { fail(e); products = await S.products().catch(() => products); } draw();
    };
    $('pl').onclick = async e => {
      const r = e.target.closest('[data-id]'); if (!r) return; const p = products.find(x => x.id === r.dataset.id), s = e.target.closest('[data-s]');
      if (s) { const old = p.stock; p.stock = Math.max(0, p.stock + +s.dataset.s); r.querySelector('.stk b').textContent = p.stock; try { await S.put('products', p); } catch (x) { p.stock = old; list(); fail(x); } }
      else if (e.target.closest('[data-e]')) editProduct(p);
      else if (e.target.closest('[data-d]') && confirm(`«${p.name}» нест карда шавад? Баргардондан мумкин нест.`)) { try { await S.deleteProduct(p); products = products.filter(x => x !== p); toast('Мол нест шуд'); draw(); } catch (x) { fail(x); } }
    };
  }

  /* ---------- суратҳо: дар браузер хурд ва сабук карда мешаванд ---------- */
  function editProduct(p) {
    const isNew = !p; p = p ? JSON.parse(JSON.stringify(p)) : { id: CX.uid(), cat: 'laptop', name: '', price: 0, oldPrice: 0, stock: 1, specs: '', descTj: '', descRu: '', featured: false, active: true, sample: false, images: [], thumb: '', sort: -Date.now() };
    const oldIds = [...(p.images || [])]; let imgs = [], busy = 0;
    ed.innerHTML = head(isNew ? 'Моли нав' : 'Тағйири мол') + `<form id="pf" novalidate>
      <label class="drop" id="drop"><input type="file" id="file" accept="image/*" multiple><b>Суратҳоро интихоб кунед</b><span class="muted">ё ба ин ҷо кашед ё бо Ctrl+V гузоред. То 6 сурат, аввалинаш сурати асосӣ мешавад.</span></label><div class="imgs" id="imgs"></div>
      <div class="two" style="margin-top:18px">${F('Номи мол', 'name', p.name, 'maxlength="120"', 'full')}
      <label class="f">Категория<select name="cat">${CX.CATS.map(c => `<option value="${c.id}" ${c.id === p.cat ? 'selected' : ''}>${c.tj}</option>`).join('')}</select></label>
      ${F('Дар анбор, дона', 'stock', p.stock, 'inputmode="numeric"')}${F('Нарх, сомонӣ (0 = «Нархро пурсед»)', 'price', p.price || '', 'inputmode="numeric"')}${F('Нархи пештара (барои тахфиф)', 'oldPrice', p.oldPrice || '', 'inputmode="numeric"')}
      <label class="f full">Хусусиятҳо: ҳар сатр «Ном: қимат»<textarea name="specs" rows="5" maxlength="2000" placeholder="CPU: Core i5&#10;RAM: 16 GB">${esc(p.specs)}</textarea></label>
      <label class="f">Тавсиф (тоҷикӣ)<textarea name="descTj" rows="3" maxlength="3000">${esc(p.descTj)}</textarea></label><label class="f">Тавсиф (русӣ)<textarea name="descRu" rows="3" maxlength="3000">${esc(p.descRu)}</textarea></label>
      <label class="chk"><input type="checkbox" name="featured" ${p.featured ? 'checked' : ''}>Тавсияшуда: аввал ва калон</label><label class="chk"><input type="checkbox" name="active" ${p.active !== false ? 'checked' : ''}>Дар сайт нишон дода шавад</label></div>
      <div class="foot"><p class="err" id="pe" role="alert"></p><button class="btn line" type="button" data-close>Бекор</button><button class="btn" id="ps">Нигоҳ доштан</button></div></form>`;
    const f = $('pf'), er = m => { $('pe').textContent = m; };
    const drawImgs = () => { $('imgs').innerHTML = imgs.map((m, i) => `<div class="im"><img src="${m.data}" alt="Сурати ${i + 1}"><div>${i ? `<button type="button" data-m="${i}">Асосӣ</button>` : ''}<button type="button" data-x="${i}">Гирифтан</button></div></div>`).join(''); };
    $('imgs').onclick = e => { const m = e.target.dataset.m, x = e.target.dataset.x; if (m) imgs.unshift(imgs.splice(+m, 1)[0]); if (x) imgs.splice(+x, 1); drawImgs(); };
    const add = async files => {
      busy++; $('ps').disabled = true; er('');
      for (const file of files) {
        if (imgs.length >= 6) { er('Зиёда аз 6 сурат илова намешавад.'); break; }
        if (!file.type.startsWith('image/') || file.size > 30e6) { er(`«${file.name}» сурат нест ё аз 30 МБ калон аст.`); continue; }
                try { imgs.push({ id: CX.uid(), data: await CX.shrink(file, 1280, 320000), fresh: true }); drawImgs(); } catch (x) { er(`«${file.name}» кушода нашуд. Онро ба JPG ё PNG гардонед.`); }
      }
      if (!--busy) $('ps').disabled = false;
    };
    $('file').onchange = e => { add([...e.target.files]); e.target.value = ''; };
    const dr = $('drop'); dr.ondragover = e => { e.preventDefault(); dr.classList.add('over'); }; dr.ondragleave = () => dr.classList.remove('over'); dr.ondrop = e => { e.preventDefault(); dr.classList.remove('over'); add([...e.dataTransfer.files]); };
    ed.onpaste = e => { const l = [...e.clipboardData.files]; if (l.length && $('pf')) { e.preventDefault(); add(l); } };
    f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements; if (busy) return;
      if (v.name.value.trim().length < 2) { er('Номи молро нависед.'); return v.name.focus(); }
      Object.assign(p, { name: v.name.value.trim(), cat: v.cat.value, price: num(v.price.value), oldPrice: num(v.oldPrice.value), stock: num(v.stock.value), specs: v.specs.value.trim(), descTj: v.descTj.value.trim(), descRu: v.descRu.value.trim(), featured: v.featured.checked, active: v.active.checked, sample: false });
      $('ps').disabled = true; $('ps').textContent = 'Нигоҳ дошта мешавад…';
      try {
        p.images = imgs.map(m => m.id); p.thumb = imgs.length ? await CX.shrink(imgs[0].data, 640, 70000) : '';
        await S.saveProduct(p, imgs.filter(m => m.fresh).map(m => ({ id: m.id, pid: p.id, data: m.data })), oldIds);
        const i = products.findIndex(x => x.id === p.id); if (i < 0) products.unshift(p); else products[i] = p; ed.close(); toast('Нигоҳ дошта шуд'); draw();
      } catch (x) { fail(x); er('Нигоҳ дошта нашуд. Боз кӯшиш кунед.'); $('ps').disabled = false; $('ps').textContent = 'Нигоҳ доштан'; }
    };
    ed.showModal(); ed.scrollTop = 0;
    if (oldIds.length) {
      busy++; $('ps').disabled = true;
      Promise.all(oldIds.map(async id => ({ id, data: await S.media(id) }))).then(l => { if (!f.isConnected) return; imgs = [...l.filter(m => m.data), ...imgs]; drawImgs(); if (!--busy) $('ps').disabled = false; }).catch(x => { if (f.isConnected) er('Суратҳо бор нашуданд. Равзанаро пӯшида, аз нав кушоед.'); console.error(x); });
    }
  }

  /* ---------- фармоишҳо ---------- */
  const ST = { new: 'Нав', work: 'Дар кор', done: 'Супорида шуд', cancel: 'Бекор шуд' };
  function vOrders() {
    M.innerHTML = `<div class="mh"><h1>Фармоишҳо</h1><button class="sm" id="rf" type="button">Нав кардани рӯйхат</button></div>` + (orders.map(o => {
      const items = Array.isArray(o.items) ? o.items : [], odd = items.some(i => { const p = products.find(x => x.id === i.id); if (i.id === 'build') return (Array.isArray(i.parts) ? i.parts : []).reduce((s, id) => s + ((parts.find(x => x.id === id) || {}).price || 0), 0) !== i.price; return !p || p.price !== i.price; }) || Math.abs(items.reduce((s, i) => s + (+i.price || 0) * (+i.qty || 0), 0) - o.total) > 1;
      const tel = String(o.phone).replace(/[^\d+]/g, '');
      return `<article class="or ${o.status === 'new' ? 'new' : ''}" data-id="${esc(o.id)}"><div class="oh"><b>${esc(String(o.id).slice(-6).toUpperCase())}</b><span>${esc(new Date(+o.created).toLocaleString('ru-RU'))}</span><span>${esc(o.name)}</span><a href="tel:${tel}">${esc(o.phone)}</a><span class="st ${o.paid ? 'done' : ''}">${o.pay === 'balance' ? (o.paid ? 'Аз баланс, пардохт шуд' : 'Аз баланс, ҳанӯз гирифта нашуд') : 'Ҳангоми гирифтан'}</span><select aria-label="Ҳолати фармоиш">${Object.keys(ST).map(k => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${ST[k]}</option>`).join('')}</select><button class="sm del" type="button" data-d>Нест</button></div>
        <ul>${items.map(i => `<li>${esc(i.name)} × ${esc(i.qty)}, ${money(+i.price)}${i.info ? `<div class="muted">${esc(i.info)}</div>` : ''}</li>`).join('')}</ul>${odd ? '<p class="warn">Нархҳои ин фармоиш аз нархҳои ҳозираи сайт фарқ мекунанд. Пеш аз фурӯш санҷед.</p>' : ''}${o.note ? `<p>${esc(o.note)}</p>` : ''}<p class="price">${money(+o.total)}</p></article>`;
    }).join('') || '<p class="pn">Ҳанӯз фармоиш нест.</p>');
    $('rf').onclick = async () => { try { await loadAll(); draw(); toast('Рӯйхат нав шуд'); } catch (e) { fail(e); } };
    M.querySelectorAll('.or').forEach(a => {
      const o = orders.find(x => x.id === a.dataset.id);
      a.querySelector('select').onchange = async e => {
        const to = e.target.value, take = o.pay === 'balance' && !o.paid && (to === 'work' || to === 'done'), back = o.paid && (to === 'cancel' || to === 'new');
        if (take && !confirm(`Аз баланси ${o.name} ${money(o.total)} гирифта мешавад.${a.querySelector('.warn') ? ' Диққат: нархҳои фармоиш аз нархҳои сайт фарқ мекунанд.' : ''} Идома диҳем?`)) return draw();
        if (back && !confirm(`${money(o.total)} ба баланси ${o.name} баргардонда мешавад. Идома диҳем?`)) return draw();
        try { await S.orderStatus(o.id, to); await loadAll(); toast(take ? 'Пул аз баланс гирифта шуд' : back ? 'Пул ба баланс баргашт' : 'Ҳолат иваз шуд'); } catch (x) { fail(x); }
        draw();
      };
      a.querySelector('[data-d]').onclick = async () => { if (o.paid) return toast('Ин фармоиш аз баланс пардохт шудааст. Аввал онро бекор кунед, то пул баргардад.'); if (!confirm('Фармоиш нест карда шавад? Баргардондан мумкин нест.')) return; try { await S.del('orders', o.id); orders = orders.filter(x => x !== o); draw(); } catch (x) { fail(x); } };
    });
  }

  /* ---------- чекҳои пур кардан ---------- */
  const WAY = { dc: 'Душанбе Сити', alif: 'Алиф' }, TS = { pending: 'Интизори санҷиш', done: 'Қабул шуд', rejected: 'Рад шуд' };
  const refresh = () => { $('rf').onclick = async () => { try { await loadAll(); draw(); toast('Рӯйхат нав шуд'); } catch (e) { fail(e); } }; };
  function vTopups() {
    const l = [...topups].sort((a, b) => (b.status === 'pending') - (a.status === 'pending') || b.created - a.created);
    M.innerHTML = `<div class="mh"><h1>Пур кардани баланс</h1><button class="sm" id="rf" type="button">Нав кардани рӯйхат</button></div>${set.dcCard || set.alifCard ? '' : '<p class="warn">Рақами корт илова нашудааст, барои ҳамин муштарӣ балансро пур карда наметавонад. Онро дар «Танзимот» нависед.</p>'}<p class="muted" style="margin-bottom:14px">Пеш аз «Қабул» дар барномаи бонк бинед, ки пул дар ҳақиқат омадааст. Сурати чекро сохтан мумкин аст.</p>` + (l.map(p => `<article class="tp ${esc(p.status)}" data-id="${esc(p.id)}"><button class="rc" type="button" aria-label="Калон кардани чек"><img src="${CX.safeImg(p.receipt)}" alt="Чек"></button><div><div class="am">${money(+p.amount)}</div><div>${esc(p.name)}, <a href="tel:+${esc(p.phone)}">+${esc(p.phone)}</a></div><span class="muted">${WAY[p.method] || ''}, ${new Date(+p.created).toLocaleString('ru-RU')}</span></div><div class="act">${p.status === 'pending' ? '<button class="sm ok" type="button" data-y>Қабул</button><button class="sm del" type="button" data-n>Рад</button>' : `<span class="st ${esc(p.status)}">${TS[p.status] || ''}</span>`}</div></article>`).join('') || '<p class="pn">Ҳанӯз чек нест.</p>');
    refresh();
    M.querySelectorAll('.tp').forEach(a => {
      const p = topups.find(x => x.id === a.dataset.id);
      a.querySelector('.rc').onclick = () => { ed.innerHTML = head(`Чек, ${money(+p.amount)}`) + `<img class="big-rc" src="${CX.safeImg(p.receipt)}" alt="Чек">`; ed.showModal(); };
      const go = async ok => { if (!confirm(ok ? `${money(+p.amount)} ба баланси ${p.name} илова мешавад. Пул ба корт омадааст?` : 'Чек рад карда шавад?')) return; a.querySelectorAll('.sm').forEach(b => { b.disabled = true; }); try { await S.decideTopup(p.id, ok); toast(ok ? 'Баланс пур шуд' : 'Чек рад шуд'); } catch (x) { fail(x); } try { await loadAll(); } catch (x) { fail(x); } draw(); };
      if (p.status === 'pending') { a.querySelector('[data-y]').onclick = () => go(true); a.querySelector('[data-n]').onclick = () => go(false); }
    });
  }

  /* ---------- муштариён ---------- */
  function vCustomers() {
    M.innerHTML = `<div class="mh"><h1>Муштариён</h1><input id="cq" type="search" placeholder="Ном ё телефон" aria-label="Ном ё телефон"><button class="sm" id="rf" type="button">Нав кардани рӯйхат</button></div><div class="list" id="cl"></div>`; refresh();
    const list = () => {
      const v = $('cq').value.trim().toLowerCase(), l = customers.filter(c => (c.name + ' ' + c.phone).toLowerCase().includes(v));
      $('cl').innerHTML = l.map(c => `<div class="li c" data-id="${esc(c.id)}"><span class="ava">${esc((c.name[0] || '').toUpperCase())}</span><div><div class="nm">${esc(c.name)}</div><span class="muted"><a href="tel:+${esc(c.phone)}">+${esc(c.phone)}</a>${c.address ? ', ' + esc(c.address) : ''}, фармоишҳо: ${orders.filter(o => o.uid === c.id).length}</span></div><div class="price">${Math.round(c.balance).toLocaleString('ru-RU')} сомонӣ</div><div class="act"><button class="sm" type="button">Тағйири баланс</button></div></div>`).join('') || `<p class="pn">${customers.length ? 'Чизе ёфт нашуд.' : 'Ҳанӯз касе бақайд нагирифтааст.'}</p>`;
    };
    list(); $('cq').oninput = list; $('cl').onclick = e => { const b = e.target.closest('.sm'); if (b) editBalance(customers.find(c => c.id === b.closest('.li').dataset.id)); };
  }
  function editBalance(c) {
    ed.innerHTML = head(esc(c.name)) + `<form id="bf" novalidate><p style="margin-bottom:14px">Ҳоло дар баланс: <b>${Math.round(c.balance).toLocaleString('ru-RU')} сомонӣ</b></p><div class="two"><label class="f">Амал<select name="dir"><option value="1">Илова кардан</option><option value="-1">Кам кардан</option></select></label>${F('Маблағ, сомонӣ', 'sum', '', 'inputmode="numeric"')}${F('Сабаб (муштарӣ мебинад)', 'note', '', 'maxlength="100" placeholder="Нақд дар мағоза"', 'full')}</div><div class="foot"><p class="err" id="pe" role="alert"></p><button class="btn line" type="button" data-close>Бекор</button><button class="btn">Нигоҳ доштан</button></div></form>`;
    $('bf').onsubmit = async e => { e.preventDefault(); const v = e.target.elements, n = num(v.sum.value), b = e.target.querySelector('.foot .btn:last-child'); if (!n) { $('pe').textContent = 'Маблағро нависед.'; return; } b.disabled = true; try { await S.adjust(c.id, n * +v.dir.value, v.note.value.trim()); await loadAll(); ed.close(); draw(); toast('Баланс иваз шуд'); } catch (x) { b.disabled = false; $('pe').textContent = MSG[x.code] || 'Нигоҳ дошта нашуд. Боз кӯшиш кунед.'; } };
    ed.showModal();
  }

  /* ---------- қисмҳои ПК ---------- */
  function vParts() {
    M.innerHTML = `<div class="mh"><h1>Қисмҳои ПК</h1><button class="btn" id="nq" type="button">Қисми нав</button></div>${parts.some(p => p.sample) ? '<p class="warn">Нархҳои қисмҳо намунавианд. «Тағйир»-ро пахш карда, нархи худро нависед.</p>' : ''}` + CX.SLOTS.map(s => `<section class="pn"><h2>${s.tj}</h2>${parts.filter(p => p.slot === s.id).map(p => `<div class="li p" data-id="${esc(p.id)}"><div><div class="nm">${esc(p.name)}</div><span class="muted">${esc([p.socket, +p.watts ? p.watts + ' Вт' : '', p.sample ? 'намуна' : ''].filter(Boolean).join(', '))}</span></div><div class="price">${money(p.price)}</div><div class="act"><button class="sm" type="button" data-e>Тағйир</button><button class="sm del" type="button" data-d>Нест</button></div></div>`).join('') || '<p class="muted">Холӣ. Ин қисм дар сайт нишон дода намешавад.</p>'}</section>`).join('');
    $('nq').onclick = () => editPart();
    M.onclick = async e => {
      if (tab !== 'parts') return; const r = e.target.closest('.li.p'); if (!r) return; const p = parts.find(x => x.id === r.dataset.id);
      if (e.target.closest('[data-e]')) editPart(p);
      else if (e.target.closest('[data-d]') && confirm(`«${p.name}» нест карда шавад?`)) { try { await S.del('parts', p.id); parts = parts.filter(x => x !== p); draw(); } catch (x) { fail(x); } }
    };
  }
  function editPart(p) {
    const isNew = !p; p = Object.assign({ id: CX.uid(), slot: 'cpu', name: '', price: 0, socket: '', watts: 0, look: '', sort: Date.now() }, p);
    ed.innerHTML = head(isNew ? 'Қисми нав' : 'Тағйири қисм') + `<form id="qf" novalidate><div class="two"><label class="f">Навъ<select name="slot">${CX.SLOTS.map(s => `<option value="${s.id}" ${s.id === p.slot ? 'selected' : ''}>${s.tj}</option>`).join('')}</select></label>${F('Нарх, сомонӣ', 'price', p.price || '', 'inputmode="numeric"')}${F('Ном', 'name', p.name, 'maxlength="80"', 'full')}<div id="xt" class="two full"></div></div><div class="foot"><p class="err" id="pe" role="alert"></p><button class="btn line" type="button" data-close>Бекор</button><button class="btn">Нигоҳ доштан</button></div></form>`;
    const f = $('qf'), sel = (l, o) => `<label class="f">${l}<select name="look">${o.map(([v, n]) => `<option value="${v}" ${v === p.look ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    const extra = () => {
      const s = f.elements.slot.value; let h = '';
      if (s === 'cpu' || s === 'board') h += F('Сокет (дар протсессор ва плата як хел)', 'socket', p.socket, 'placeholder="AM5"');
      if (s === 'cpu' || s === 'gpu') h += F('Сарфи барқ, Вт', 'watts', p.watts || '', 'inputmode="numeric"');
      if (s === 'psu') h += F('Тавоноӣ, Вт', 'watts', p.watts || '', 'inputmode="numeric"');
      if (s === 'case') h += F('Ранг дар 3D', 'look', /^#/.test(p.look) ? p.look : '#f3f5f9', 'type="color"');
      if (s === 'cooler') h += sel('Намуд дар 3D', [['air', 'Ҳавоӣ'], ['aio', 'Обӣ']]);
      if (s === 'gpu') h += sel('Вентиляторҳо дар 3D', [['1', '1'], ['2', '2'], ['3', '3']]);
      if (s === 'ram') h += sel('Тахтачаҳо дар 3D', [['2', '2'], ['4', '4']]);
      $('xt').innerHTML = h;
    };
    extra(); f.elements.slot.onchange = extra;
    f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements; if (v.name.value.trim().length < 2) { $('pe').textContent = 'Номи қисмро нависед.'; return; }
      Object.assign(p, { slot: v.slot.value, name: v.name.value.trim(), price: num(v.price.value), socket: v.socket ? v.socket.value.trim().toUpperCase().replace(/\s/g, '') : '', watts: v.watts ? num(v.watts.value) : 0, look: v.look ? v.look.value : '', sample: false });
      try { await S.put('parts', p); const i = parts.findIndex(x => x.id === p.id); if (i < 0) parts.push(p); else parts[i] = p; ed.close(); toast('Нигоҳ дошта шуд'); draw(); } catch (x) { fail(x); }
    };
    ed.showModal();
  }

  /* ---------- танзимот ---------- */
  const lgImg = m => { const s = CX.safeImg(set[m + 'Logo']); return s ? `<span class="pl"><img src="${s}" alt=""></span>` : m === 'dc' ? '<span class="pl"><img class="dc" src="img/dc.jpg" alt=""></span>' : '<span class="pl alif">alif</span>'; };
  const lg = m => `<div class="lg">${lgImg(m)}<label class="sm" style="display:flex;align-items:center;cursor:pointer">Иваз кардани логои ${WAY[m]}<input type="file" accept="image/*" data-lg="${m}"></label></div>`;
  function vSettings() {
    M.innerHTML = `<div class="mh"><h1>Танзимот</h1></div><form id="sf"><section class="pn"><h2>Тамос</h2><div class="two">${F('Телефон', 'phone', set.phone, 'type="tel" placeholder="+992"')}${F('WhatsApp (рақам бо 992)', 'whatsapp', set.whatsapp, 'type="tel"')}${F('Telegram', 'telegram', set.telegram, 'placeholder="@ном"')}${F('Instagram', 'instagram', set.instagram, 'placeholder="@ном"')}${F('Суроға (тоҷикӣ)', 'addressTj', set.addressTj)}${F('Суроға (русӣ)', 'addressRu', set.addressRu)}${F('Вақти корӣ', 'hours', set.hours, 'placeholder="9:00–18:00"')}</div></section>
      <section class="pn"><h2>Пур кардани баланс</h2><p class="muted" style="margin-bottom:14px">Муштарӣ ба ин рақамҳо пул мегузаронад. Рақамро дақиқ санҷед. Агар холӣ монад, ин тарз дар сайт хомӯш аст.</p><div class="two">${F('Душанбе Сити: рақами корт ё ҳамён', 'dcCard', set.dcCard, 'maxlength="40" autocomplete="off"')}${F('Душанбе Сити: номи соҳиб', 'dcName', set.dcName, 'maxlength="60" autocomplete="off"')}${F('Алиф: рақами корт ё ҳамён', 'alifCard', set.alifCard, 'maxlength="40" autocomplete="off"')}${F('Алиф: номи соҳиб', 'alifName', set.alifName, 'maxlength="60" autocomplete="off"')}${lg('dc')}${lg('alif')}</div></section>
      <section class="pn"><h2>Экрани аввал</h2><div class="two">${F('Сарлавҳа (тоҷикӣ)', 'heroTj', set.heroTj, 'maxlength="70"')}${F('Сарлавҳа (русӣ)', 'heroRu', set.heroRu, 'maxlength="70"')}${F('Матн (тоҷикӣ)', 'subTj', set.subTj, 'maxlength="180"')}${F('Матн (русӣ)', 'subRu', set.subRu, 'maxlength="180"')}</div></section><button class="btn">Нигоҳ доштани танзимот</button></form>
      <section class="pn" style="margin-top:24px"><h2>Нусхаи эҳтиётӣ</h2><p class="muted" style="margin-bottom:14px">Ҳамаи молҳо, суратҳо ва фармоишҳо дар як файл. Бо ҳамин файл маълумотро аз ин браузер ба базаи онлайн мегузаронед.</p><div class="act"><button class="sm" id="bx" type="button">Гирифтани файл</button><label class="sm" style="display:flex;align-items:center;cursor:pointer">Бор кардани файл<input type="file" id="bi" accept=".json" hidden></label>${!products.length && !parts.length ? '<button class="sm" id="sd" type="button">Гузоштани намунаҳо</button>' : ''}</div></section>`;
    $('sf').onsubmit = async e => { e.preventDefault(); const n = Object.assign({}, set, { id: 'main' }); [...e.target.elements].forEach(i => { if (i.name) n[i.name] = i.value.trim(); }); try { await S.put('settings', n); set = n; toast('Танзимот нигоҳ дошта шуд'); } catch (x) { fail(x); } };
    M.querySelectorAll('[data-lg]').forEach(i => { i.onchange = async e => { const file = e.target.files[0]; if (!file) return; try { const n = Object.assign({}, set, { id: 'main', [i.dataset.lg + 'Logo']: await CX.shrink(file, 240, 40000) }); await S.put('settings', n); set = n; i.closest('.lg').querySelector('.pl').outerHTML = lgImg(i.dataset.lg); toast('Лого иваз шуд'); } catch (x) { fail(x); } }; });
    $('bx').onclick = async () => { try { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(await S.backup())], { type: 'application/json' })); a.href = u; a.download = `compex-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch (x) { fail(x); } };
    const reload = async m => { await loadAll(); draw(); toast(m); };
    $('bi').onchange = async e => { const file = e.target.files[0]; if (!file || !confirm('Маълумоти файл ба база илова мешавад. Молҳои ҳамном-ID иваз мешаванд. Идома диҳем?')) return; try { await S.restore(JSON.parse(await file.text())); await reload('Файл бор шуд'); } catch (x) { console.error(x); toast('Ин файл нусхаи COMPEX нест ё бор нашуд.'); } };
    if ($('sd')) $('sd').onclick = async () => { try { await S.seed(); await reload('Намунаҳо гузошта шуданд'); } catch (x) { fail(x); } };
  }
})();
