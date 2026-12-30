/* COMPEX: витрина, сабад, профил ва баланси муштарӣ */
(async function () {
  const CX = window.CX, S = CX.store, U = S.user, esc = CX.esc;
  const $ = id => document.getElementById(id), all = (s, r) => [...(r || document).querySelectorAll(s)];
  const ls = { get(k, d) { try { return JSON.parse(localStorage.getItem('cx_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cx_' + k, JSON.stringify(v)); } catch (e) { /* хотираи браузер баста аст */ } } };

  const TX = {
    tj: {
      demo: 'Ҳолати санҷишӣ: маълумот ва фармоишҳо танҳо дар ҳамин браузер мемонанд.',
      home: 'Асосӣ', pc: 'ПК', profile: 'Профил', balance: 'Баланс', signin: 'Даромадан',
      catalog: 'Каталог', build: 'Ҷамъ кардани ПК', contact: 'Тамос', cart: 'Сабад', see: 'Дидани каталог', buildOwn: 'Худам ҷамъ мекунам',
      on: 'Фаъол кардани компютер', off: 'Хомӯш кардани компютер', color: 'Ранги корпус', all: 'Ҳама', search: 'Ҷустуҷӯ', sort: 'Тартиб', s0: 'Аввал тавсияшуда', s1: 'Аввал арзон', s2: 'Аввал қимат',
      add: 'Ба сабад', added: 'Ба сабад илова шуд', cmp: 'Муқоиса', compare: 'Муқоиса кардан', cmpN: 'Барои муқоиса: ', cmpMax: 'То 3 молро муқоиса кардан мумкин аст', sample: 'Намуна', none: 'Чизе ёфт нашуд. Калимаи дигар нависед ё категорияи дигарро интихоб кунед.',
      buildH: 'Компютери худро ҷамъ кунед', buildP: 'Қисмро интихоб кунед: модел ва нарх дарҳол иваз мешаванд. Компютерро бо ангушт гардонед.',
      open: 'Дохилашро кушодан', close: 'Аз нав ҷамъ кардан', total: 'Ҳамагӣ', addBuild: 'Ба сабад', built: 'Компютери ҷамъшуда',
      okc: 'Қисмҳо ба ҳам мувофиқанд.', sock: (a, b) => `Протсессор (${a}) ба платаи асосӣ (${b}) намешинад. Платаи ${a}-ро интихоб кунед.`, psu: (n, h) => `Блоки таъминот суст аст: тақрибан ${n} Вт лозим аст, интихобшуда ${h} Вт.`,
      price0: 'Нархро пурсед', som: 'сомонӣ', stock: 'Дар мағоза ҳаст', nostock: 'Ҳоло нест', empty: 'Сабад холӣ аст. Аз каталог мол интихоб кунед ё компютер ҷамъ кунед.',
      name: 'Номи шумо', phone: 'Телефон', note: 'Суроға ё эзоҳ (ихтиёрӣ)', send: 'Фиристодани фармоиш', sending: 'Фиристода мешавад…', eName: 'Номатонро нависед.', ePhone: 'Рақами телефонро пурра нависед.', eSend: 'Фиристода нашуд. Интернетро санҷед ва боз кӯшиш кунед.',
      sent: 'Фармоиш қабул шуд', sentP: 'Рақами фармоиш: ', sentDemo: 'Ин фармоиши санҷишӣ аст, онро танҳо админ дар ҳамин браузер мебинад.', sentBal: 'Маблағ баъд аз тасдиқи мағоза аз балансатон гирифта мешавад.', wa: 'Ба WhatsApp низ фиристодан', closeW: 'Пӯшидан',
      pay: 'Тарзи пардохт', cash: 'Ҳангоми гирифтан', cashP: 'Нақд, дар мағоза ё ба хаткашон', fromBal: 'Аз баланс', needIn: 'Аввал ба профил дароед', needMore: n => `${n} намерасад`,
      footP: 'Компютерҳо, ноутбукҳо ва қисмҳо.', addr: 'Суроға', hours: 'Вақти корӣ', loadErr: 'Маълумот бор нашуд. Интернетро санҷида, саҳифаро нав кунед.', nocont: 'Маълумоти тамос ҳанӯз илова нашудааст.',
      walH: 'Балансро пур кунед ва зуд харед', w1: 'Ба рақами мағоза дар Душанбе Сити ё Алиф пул гузаронед.', w2: 'Маблағро нависед ва сурати чекро фиристед.', w3: 'Мағоза чекро месанҷад ва пул ба балансатон меояд.', topup: 'Пур кардани баланс',
      login: 'Даромадан', reg: 'Бақайдгирӣ', hi: 'Хуш омадед', pass: 'Рамз', passN: 'Рамз (камаш 6 аломат)', regB: 'Сохтани профил', ePass: 'Рамз бояд камаш 6 аломат дошта бошад.', eBusy: 'Ин рақам аллакай профил дорад. «Даромадан»-ро интихоб кунед.', eBad: 'Телефон ё рамз нодуруст аст.', eMany: 'Кӯшиш бисёр шуд. Чанд дақиқа интизор шавед.', forgot: 'Рамзро фаромӯш кардед? Ба мағоза занг занед.',
      inBal: 'Дар баланс', hold: n => `${n} барои фармоишҳои нав банд аст`, my: 'Фармоишҳо', hist: 'Амалиёт', data: 'Маълумот', address: 'Суроға', save: 'Нигоҳ доштан', saved: 'Нигоҳ дошта шуд', out: 'Баромадан аз профил', noOrd: 'Ҳанӯз фармоиш надоред. Аввалинашро аз каталог интихоб кунед.', noHist: 'Ҳанӯз амалиёт нест. Балансро пур кунед, ин ҷо пайдо мешавад.',
      st: { new: 'Нав', work: 'Дар кор', done: 'Супорида шуд', cancel: 'Бекор шуд', pending: 'Санҷида мешавад', rejected: 'Рад шуд', ok: 'Қабул шуд' }, kind: { topup: 'Пур кардани баланс', order: 'Пардохти фармоиш', refund: 'Баргардонидан', admin: 'Аз ҷониби мағоза' },
      amount: 'Маблағ, сомонӣ', where: 'Ба куҷо мегузаронед', noCard: 'Рақам ҳанӯз нест', noCards: 'Мағоза ҳанӯз рақами кортро илова накардааст. Баланс баъд аз илова кардани он пур мешавад.', copied: 'Рақам нусха шуд', copy: 'Нусхаи рақам', receipt: 'Сурати чек', receiptP: 'Скриншоти гузаронидан', sendR: 'Фиристодани чек', eAmt: 'Маблағро аз 1 то 50 000 нависед.', eRec: 'Сурати чекро илова кунед.', eImg: 'Сурат кушода нашуд. JPG ё PNG интихоб кунед.', recSent: 'Чек фиристода шуд. Мағоза онро месанҷад.', guest: 'Баланси шумо', dc: 'Душанбе Сити', alif: 'Алиф'
    },
    ru: {
      demo: 'Тестовый режим: данные и заказы остаются только в этом браузере.',
      home: 'Главная', pc: 'ПК', profile: 'Профиль', balance: 'Баланс', signin: 'Войти',
      catalog: 'Каталог', build: 'Сборка ПК', contact: 'Контакты', cart: 'Корзина', see: 'Смотреть каталог', buildOwn: 'Собрать самому',
      on: 'Включить компьютер', off: 'Выключить компьютер', color: 'Цвет корпуса', all: 'Все', search: 'Поиск', sort: 'Порядок', s0: 'Сначала рекомендуемые', s1: 'Сначала дешевле', s2: 'Сначала дороже',
      add: 'В корзину', added: 'Добавлено в корзину', cmp: 'Сравнение', compare: 'Сравнить', cmpN: 'К сравнению: ', cmpMax: 'Сравнить можно до 3 товаров', sample: 'Образец', none: 'Ничего не найдено. Введите другое слово или выберите другую категорию.',
      buildH: 'Соберите свой компьютер', buildP: 'Выберите деталь: модель и цена меняются сразу. Компьютер можно повернуть пальцем.',
      open: 'Показать, что внутри', close: 'Собрать обратно', total: 'Итого', addBuild: 'В корзину', built: 'Собранный компьютер',
      okc: 'Детали совместимы.', sock: (a, b) => `Процессор (${a}) не подходит к плате (${b}). Выберите плату ${a}.`, psu: (n, h) => `Слабый блок питания: нужно около ${n} Вт, выбрано ${h} Вт.`,
      price0: 'Уточните цену', som: 'сомони', stock: 'Есть в магазине', nostock: 'Нет в наличии', empty: 'Корзина пуста. Выберите товар в каталоге или соберите компьютер.',
      name: 'Ваше имя', phone: 'Телефон', note: 'Адрес или комментарий (необязательно)', send: 'Отправить заказ', sending: 'Отправляется…', eName: 'Введите имя.', ePhone: 'Введите номер телефона полностью.', eSend: 'Не отправлено. Проверьте интернет и попробуйте ещё раз.',
      sent: 'Заказ принят', sentP: 'Номер заказа: ', sentDemo: 'Это тестовый заказ: его видит только админ в этом же браузере.', sentBal: 'Сумма спишется с баланса после подтверждения магазином.', wa: 'Отправить и в WhatsApp', closeW: 'Закрыть',
      pay: 'Способ оплаты', cash: 'При получении', cashP: 'Наличными, в магазине или курьеру', fromBal: 'С баланса', needIn: 'Сначала войдите в профиль', needMore: n => `Не хватает ${n}`,
      footP: 'Компьютеры, ноутбуки и комплектующие.', addr: 'Адрес', hours: 'Время работы', loadErr: 'Данные не загрузились. Проверьте интернет и обновите страницу.', nocont: 'Контакты ещё не добавлены.',
      walH: 'Пополните баланс и покупайте быстро', w1: 'Переведите деньги на номер магазина в Душанбе Сити или Алиф.', w2: 'Укажите сумму и отправьте фото чека.', w3: 'Магазин проверит чек, и деньги появятся на балансе.', topup: 'Пополнить баланс',
      login: 'Вход', reg: 'Регистрация', hi: 'Добро пожаловать', pass: 'Пароль', passN: 'Пароль (минимум 6 символов)', regB: 'Создать профиль', ePass: 'Пароль должен быть не короче 6 символов.', eBusy: 'На этот номер уже есть профиль. Выберите «Вход».', eBad: 'Неверный телефон или пароль.', eMany: 'Слишком много попыток. Подождите несколько минут.', forgot: 'Забыли пароль? Позвоните в магазин.',
      inBal: 'На балансе', hold: n => `${n} зарезервировано под новые заказы`, my: 'Заказы', hist: 'Операции', data: 'Данные', address: 'Адрес', save: 'Сохранить', saved: 'Сохранено', out: 'Выйти из профиля', noOrd: 'Заказов пока нет. Выберите первый товар в каталоге.', noHist: 'Операций пока нет. Пополните баланс, и они появятся здесь.',
      st: { new: 'Новый', work: 'В работе', done: 'Выдан', cancel: 'Отменён', pending: 'Проверяется', rejected: 'Отклонён', ok: 'Принят' }, kind: { topup: 'Пополнение баланса', order: 'Оплата заказа', refund: 'Возврат', admin: 'От магазина' },
      amount: 'Сумма, сомони', where: 'Куда переводите', noCard: 'Номера пока нет', noCards: 'Магазин ещё не добавил номер карты. Пополнение заработает, когда номер появится.', copied: 'Номер скопирован', copy: 'Скопировать номер', receipt: 'Фото чека', receiptP: 'Скриншот перевода', sendR: 'Отправить чек', eAmt: 'Введите сумму от 1 до 50 000.', eRec: 'Добавьте фото чека.', eImg: 'Фото не открылось. Выберите JPG или PNG.', recSent: 'Чек отправлен. Магазин его проверит.', guest: 'Ваш баланс', dc: 'Душанбе Сити', alif: 'Алиф'
    }
  };

  let L = ls.get('lang', 'tj') === 'ru' ? 'ru' : 'tj', t = TX[L];
  let products = [], parts = [], set = Object.assign({}, CX.DEFAULT_SETTINGS), me = null, mine = { orders: [], topups: [], ledger: [] };
  let cat = 'all', cmp = [], cart = ls.get('cart', []), pick = {}, slot = 'case', hero3d, build3d, on = false, exploded = false, ready = false, form = null, pay = 'cash';
  if (!Array.isArray(cart)) cart = [];
  const loc = o => o[L] || o.tj, digits = s => String(s || '').replace(/\D/g, '');
  const num = n => Math.round(n).toLocaleString('ru-RU'), som = n => num(n) + ' ' + t.som, money = n => n > 0 ? som(n) : t.price0;
  const I = n => `<svg><use href="#i-${n}"/></svg>`, dh = h => `<div class="dh"><h2>${h}</h2><button class="ico" type="button" data-close aria-label="${t.closeW}">${I('x')}</button></div>`;
  const date = n => new Date(+n).toLocaleDateString('ru-RU'), no = id => String(id).slice(-6).toUpperCase();

  /* ---------- умумӣ ---------- */
  let tt; function toast(m) { const e = $('toast'); e.textContent = m; if (e.showPopover) { if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); clearTimeout(tt); tt = setTimeout(() => e.hidePopover(), 2400); } }
  all('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  $('dlg').addEventListener('close', () => { if (location.hash.startsWith('#p=')) history.replaceState(null, '', location.pathname + location.search); });
  const show = d => { if (!d.open) d.showModal(); d.scrollTop = 0; };
  const thumb = p => { const s = CX.safeImg(p.thumb); return s ? `<img src="${s}" alt="" loading="lazy">` : CX.art(p.cat, p.id); };
  const ph = p => CX.safeImg(p.thumb) ? ' ph' : '';
  const priceH = p => `<div class="price">${p.oldPrice > p.price && p.price > 0 ? `<s>${som(p.oldPrice)}</s>` : ''}${money(p.price)}</div>`;
  const logo = m => { const s = CX.safeImg(set[m + 'Logo']); return s ? `<span class="pl"><img src="${s}" alt=""></span>` : m === 'dc' ? '<span class="pl"><img class="dc" src="img/dc.jpg" alt=""></span>' : '<span class="pl alif">alif</span>'; };

  /* ---------- каталог ---------- */
  const specs = p => String(p.specs || '').split('\n').map(l => { const i = l.indexOf(':'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(x => x[0]);
  function cats() {
    $('cats').innerHTML = CX.CATS.map(c => `<button type="button" class="${c.id}" style="grid-area:${c.id}" data-c="${c.id}"><span>${esc(loc(c))}</span>${CX.art(c.id)}</button>`).join('');
  }
  $('cats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $('q').value = ''; chips(); grid(); $('catalog').scrollIntoView(); };
  function chips() {
    $('chips').innerHTML = [{ id: 'all', tj: t.all, ru: t.all }, ...CX.CATS].map(c => `<button type="button" data-c="${c.id}" aria-pressed="${c.id === cat}">${esc(loc(c))}</button>`).join('');
  }
  function grid() {
    const q = $('q').value.trim().toLowerCase(), s = $('sort').value;
    let l = products.filter(p => (cat === 'all' || p.cat === cat) && (!q || (p.name + ' ' + p.specs).toLowerCase().includes(q)));
    if (s === '1') l.sort((a, b) => a.price - b.price); else if (s === '2') l.sort((a, b) => b.price - a.price); else l.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    const plain = cat === 'all' && !q && s === '0';
    $('grid').innerHTML = l.length ? l.map((p, i) => `<article class="card${plain && i < 1 && p.featured ? ' big' : ''}" data-id="${esc(p.id)}">
      <button class="pic${ph(p)}" type="button" data-open aria-label="${esc(p.name)}">${p.sample ? `<span class="tag">${t.sample}</span>` : ''}${p.oldPrice > p.price && p.price > 0 ? `<span class="tag off">−${Math.round(100 - p.price / p.oldPrice * 100)}%</span>` : ''}${thumb(p)}</button>
      <h3>${esc(p.name)}</h3>
      <div class="cf">${priceH(p)}<button class="rnd" type="button" data-cmp aria-pressed="${cmp.includes(p.id)}" aria-label="${t.cmp}" title="${t.cmp}">${I('vs')}</button><button class="rnd go" type="button" data-add aria-label="${p.stock > 0 ? t.add : t.nostock}" title="${p.stock > 0 ? t.add : t.nostock}" ${p.stock > 0 ? '' : 'disabled'}>${I('plus')}</button></div>
    </article>`).join('') : `<p class="empty">${ready ? t.none : ''}</p>`;
  }
  $('chips').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; chips(); grid(); } };
  $('q').oninput = grid; $('sort').onchange = grid;
  $('grid').onclick = e => {
    const c = e.target.closest('[data-id]'); if (!c) return; const id = c.dataset.id;
    if (e.target.closest('[data-add]')) add(id);
    else if (e.target.closest('[data-cmp]')) {
      if (cmp.includes(id)) cmp = cmp.filter(x => x !== id); else if (cmp.length >= 3) return toast(t.cmpMax); else cmp.push(id);
      e.target.closest('[data-cmp]').setAttribute('aria-pressed', cmp.includes(id)); cmpbar();
    } else location.hash = 'p=' + encodeURIComponent(id);
  };
  /* Корт ба тарафи муш каме хам мешавад */
  if (matchMedia('(hover:hover) and (min-width:761px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('grid').addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 6 + 'deg'); });
    $('grid').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
  }

  /* ---------- саҳифаи мол ---------- */
  function product(id) {
    const p = products.find(x => x.id === id); if (!p) return;
    const d = $('dlg'), desc = (L === 'ru' && p.descRu) || p.descTj || p.descRu;
    d.innerHTML = `<div class="dh"><span class="muted">${esc(loc(CX.CATS.find(c => c.id === p.cat) || CX.CATS[0]))}</span><button class="ico" type="button" data-close aria-label="${t.closeW}">${I('x')}</button></div>
      <div class="pd"><div><div class="pic${ph(p)}" id="pdp">${thumb(p)}</div><div class="thumbs" id="pdt"></div></div>
      <div><h3>${esc(p.name)}</h3>${priceH(p)}<p class="muted">${p.stock > 0 ? t.stock : t.nostock}</p><button class="btn wide" id="pda" type="button" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? t.add : t.nostock}</button>
      ${desc ? `<p class="desc">${esc(desc)}</p>` : ''}<table class="specs">${specs(p).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div></div>`;
    d.dataset.pid = id; $('pda').onclick = () => add(id); show(d);
    const box = $('pdt'), pic = $('pdp');
    (p.images || []).forEach(async (mid, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 0); b.setAttribute('aria-label', (i + 1) + ''); if (p.images.length > 1) box.append(b);
      let src = ''; try { src = await S.media(mid); } catch (e) { /* сурати хурд мемонад */ }
      if (!src || d.dataset.pid !== id || !pic.isConnected) return b.remove();
      const im = new Image(); im.src = src; im.alt = ''; b.append(im);
      const use = () => { pic.className = 'pic ph'; pic.innerHTML = `<img src="${src}" alt="${esc(p.name)}">`; all('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); };
      b.onclick = use; if (i === 0) use();
    });
  }
  function route() { const m = location.hash.match(/^#p=(.+)$/); if (m) { try { product(decodeURIComponent(m[1])); } catch (e) { /* силкаи вайрон */ } } }
  addEventListener('hashchange', route);

  /* ---------- муқоиса ---------- */
  function cmpbar() { $('cmpbar').hidden = !cmp.length; $('cmpt').textContent = t.cmpN + cmp.length; $('cmpo').disabled = cmp.length < 2; }
  $('cmpx').onclick = () => { cmp = []; cmpbar(); grid(); };
  $('cmpo').onclick = () => {
    const l = cmp.map(id => products.find(p => p.id === id)).filter(Boolean), sp = l.map(p => new Map(specs(p))), keys = [...new Set(sp.flatMap(m => [...m.keys()]))];
    $('dlg').innerHTML = `${dh(t.cmp)}<div class="scroll"><table class="specs"><thead><tr><th></th>${l.map(p => `<th scope="col">${esc(p.name)}<br>${money(p.price)}</th>`).join('')}</tr></thead><tbody>${keys.map(k => `<tr><th scope="row">${esc(k)}</th>${sp.map(m => `<td>${esc(m.get(k) || '–')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; show($('dlg'));
  };

  /* ---------- ҳисоб ва баланс ---------- */
  const held = () => mine.orders.filter(o => o.pay === 'balance' && !o.paid && o.status === 'new').reduce((s, o) => s + o.total, 0);
  const free = () => me ? Math.max(0, me.balance - held()) : 0;
  const ini = n => esc(String(n).trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase());
  function who() {
    $('ava').innerHTML = me ? ini(me.name) : I('user'); $('proft').textContent = me ? som(free()) : t.signin; $('profb').setAttribute('aria-label', me ? `${t.profile}, ${som(free())}` : t.signin);
    $('wbal').textContent = me ? som(free()) : som(0); $('wname').textContent = me ? me.name : t.guest; $('wdc').innerHTML = logo('dc'); $('wal').innerHTML = logo('alif');
  }
  async function sync() { me = await U.me(); mine = me ? await U.mine(me.id) : { orders: [], topups: [], ledger: [] }; who(); }
  const need = then => { if (me) then(); else auth('login', then); };

  function auth(mode, then) {
    const d = $('pop'), reg = mode === 'reg';
    d.innerHTML = `${dh(t.hi)}<div class="body"><div class="seg"><button type="button" data-m="login" aria-pressed="${!reg}">${t.login}</button><button type="button" data-m="reg" aria-pressed="${reg}">${t.reg}</button></div>
      <form class="f1" id="af" novalidate>${reg ? `<label>${t.name}<input name="name" autocomplete="name" maxlength="80"></label>` : ''}<label>${t.phone}<input name="phone" type="tel" inputmode="tel" autocomplete="${reg ? 'tel' : 'username'}" maxlength="25" placeholder="+992"></label><label>${reg ? t.passN : t.pass}<input name="pass" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" maxlength="100"></label>
      <p class="err" id="ae" role="alert"></p><button class="btn wide">${reg ? t.regB : t.login}</button>${reg ? '' : `<p class="muted">${t.forgot}</p>`}</form></div>`;
    all('[data-m]', d).forEach(b => { b.onclick = () => auth(b.dataset.m, then); }); show(d);
    const f = $('af');
    f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements, er = m => { $('ae').textContent = m; }, phone = CX.phone(v.phone.value), b = f.querySelector('.btn'); er('');
      if (reg && v.name.value.trim().length < 2) { er(t.eName); return v.name.focus(); }
      if (phone.length < 9 || phone.length > 15) { er(t.ePhone); return v.phone.focus(); }
      if (v.pass.value.length < 6) { er(t.ePass); return v.pass.focus(); }
      b.disabled = true;
      try { if (reg) await U.register({ name: v.name.value.trim(), phone, pass: v.pass.value }); else await U.login(phone, v.pass.value); await sync(); }
      catch (x) { b.disabled = false; const c = x.code || ''; console.warn(c); return er(c.includes('already-in-use') ? t.eBusy : c.includes('too-many') ? t.eMany : /credential|password|user-not|no-profile/.test(c) ? t.eBad : t.eSend); }
      form = null; d.close(); (then || profile)();
    };
    f.elements[0].focus();
  }

  let ptab = 'my';
  async function profile() {
    try { await sync(); } catch (e) { return toast(t.eSend); } if (!me) return auth('login', profile);
    drawProfile(); show($('side'));
  }
  function drawProfile() {
    const d = $('side'), h = held(); d.dataset.v = 'profile';
    const badge = s => `<span class="st ${s === 'ok' ? 'done' : s}">${t.st[s] || esc(s)}</span>`;
    const ops = [...mine.topups.filter(x => x.status !== 'done').map(x => ({ c: x.created, h: `<div class="it"><div><b>${t.kind.topup}, ${t[x.method] || ''}</b><b>${som(x.amount)}</b></div><div><p>${date(x.created)}</p>${badge(x.status)}</div></div>` })), ...mine.ledger.map(x => ({ c: x.created, h: `<div class="it"><div><b>${t.kind[x.kind] || ''}</b><b class="${x.amount > 0 ? 'plus' : ''}">${x.amount > 0 ? '+' : '−'}${som(Math.abs(x.amount))}</b></div><p>${date(x.created)}${x.note ? ', ' + esc(t[x.note] && typeof t[x.note] === 'string' ? t[x.note] : x.note) : ''}</p></div>` }))].sort((a, b) => b.c - a.c);
    const V = {
      my: () => mine.orders.map(o => `<div class="it"><div><b>${no(o.id)}</b>${badge(o.status)}</div><p>${o.items.map(i => esc(i.name) + ' × ' + esc(i.qty)).join(', ')}</p><div><p>${date(o.created)}, ${o.pay === 'balance' ? t.fromBal : t.cash}</p><b>${som(o.total)}</b></div></div>`).join('') || `<p class="empty">${t.noOrd}</p>`,
      hist: () => ops.map(x => x.h).join('') || `<p class="empty">${t.noHist}</p>`,
      data: () => `<form class="f1" id="mf"><label>${t.name}<input name="name" autocomplete="name" maxlength="80" value="${esc(me.name)}"></label><label>${t.address}<input name="address" autocomplete="street-address" maxlength="200" value="${esc(me.address)}"></label><p class="err" id="me" role="alert"></p><button class="btn wide">${t.save}</button></form><button class="link" type="button" id="lo">${t.out}</button>`
    };
    d.innerHTML = `${dh(t.profile)}<div class="body"><div class="wcard"><div class="who"><span class="ava">${ini(me.name)}</span><div>${esc(me.name)}<small>+${esc(me.phone)}</small></div></div><span>${t.inBal}</span><strong>${som(me.balance)}</strong>${h ? `<span style="margin-top:4px">${t.hold(som(h))}</span>` : ''}<button class="btn white" type="button" id="ptop">${t.topup}</button></div>
      <div class="seg">${['my', 'hist', 'data'].map(k => `<button type="button" data-p="${k}" aria-pressed="${k === ptab}">${t[k]}</button>`).join('')}</div>${V[ptab]()}</div>`;
    $('ptop').onclick = topup; all('[data-p]', d).forEach(b => { b.onclick = () => { ptab = b.dataset.p; drawProfile(); }; });
    if ($('mf')) $('mf').onsubmit = async e => { e.preventDefault(); const v = e.target.elements; if (v.name.value.trim().length < 2) { $('me').textContent = t.eName; return; } try { me = await U.save(me.id, { name: v.name.value.trim(), address: v.address.value.trim() }); form = null; who(); drawProfile(); toast(t.saved); } catch (x) { $('me').textContent = t.eSend; } };
    if ($('lo')) $('lo').onclick = async () => { await U.logout(); form = null; pay = 'cash'; ptab = 'my'; await sync(); d.close(); };
  }

  /* ---------- пур кардани баланс ---------- */
  function topup() {
    const d = $('pop'), ways = ['dc', 'alif'], has = m => !!String(set[m + 'Card'] || '').trim(); let way = ways.find(has), amount = '', rec = '', busy = false;
    if (!way) { d.innerHTML = `${dh(t.topup)}<div class="body"><div class="pays">${ways.map(m => `<button type="button" disabled>${logo(m)}<span>${t[m]}<br><small>${t.noCard}</small></span></button>`).join('')}</div><p class="muted" style="margin-top:16px">${t.noCards}</p></div>`; return show(d); }
    d.innerHTML = `${dh(t.topup)}<div class="body"><form class="f1" id="tf" novalidate><label>${t.amount}<input name="amount" inputmode="numeric" maxlength="6" autocomplete="off"></label><div class="amt">${[100, 300, 500, 1000].map(n => `<button type="button" data-a="${n}">${num(n)}</button>`).join('')}</div>
      <span class="muted">${t.where}</span><div class="pays">${ways.map(m => `<button type="button" data-w="${m}" ${has(m) ? '' : 'disabled'}>${logo(m)}<span>${t[m]}${has(m) ? '' : `<br><small>${t.noCard}</small>`}</span></button>`).join('')}</div>
      <div class="cardno"><div><span id="cn"></span><b id="cc"></b></div><button class="ico" type="button" id="cp" aria-label="${t.copy}">${I('copy')}</button></div>
      <label class="upl"><input type="file" name="rec" accept="image/*"><span class="ico" id="ri">${I('plus')}</span><span><b>${t.receipt}</b><br><span class="muted">${t.receiptP}</span></span></label>
      <p class="err" id="te" role="alert"></p><button class="btn wide">${t.sendR}</button></form></div>`;
    const f = $('tf'), er = m => { $('te').textContent = m; };
    const drawT = () => { all('[data-w]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.w === way)); all('[data-a]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.a === amount)); $('cc').textContent = set[way + 'Card']; $('cn').textContent = [t[way], set[way + 'Name']].filter(Boolean).join(', '); };
    f.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-a]'); if (w && !w.disabled) way = w.dataset.w; if (a) f.elements.amount.value = amount = a.dataset.a; if (w || a) drawT(); };
    f.elements.amount.oninput = e => { amount = e.target.value = digits(e.target.value); drawT(); };
    $('cp').onclick = async () => { try { await navigator.clipboard.writeText(set[way + 'Card']); toast(t.copied); } catch (x) { const r = document.createRange(); r.selectNodeContents($('cc')); getSelection().removeAllRanges(); getSelection().addRange(r); } };
    f.elements.rec.onchange = async e => { const file = e.target.files[0]; if (!file) return; busy = true; er(''); try { rec = await CX.shrink(file, 1400, 480000); $('ri').outerHTML = `<img id="ri" src="${rec}" alt="">`; } catch (x) { rec = ''; er(t.eImg); } busy = false; };
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const n = +amount, b = f.querySelector('.btn.wide');
      if (!Number.isInteger(n) || n < 1 || n > 50000) { er(t.eAmt); return f.elements.amount.focus(); } if (!rec) return er(t.eRec);
      b.disabled = true; b.textContent = t.sending; er('');
      try { await S.put('topups', { id: CX.uid(), uid: me.id, name: me.name, phone: me.phone, amount: n, method: way, receipt: rec, status: 'pending', created: Date.now() }); } catch (x) { console.error(x); b.disabled = false; b.textContent = t.sendR; return er(t.eSend); }
      d.close(); ptab = 'hist'; await profile(); toast(t.recSent);
    };
    drawT(); show(d);
  }
  $('walb').onclick = () => { if (ready) need(topup); }; $('profb').onclick = $('dprof').onclick = () => { if (ready) need(profile); };

  /* ---------- сабад ---------- */
  const item = c => {
    if (c.b) {
      const l = c.b.map(id => parts.find(p => p.id === id)); if (!l.length || l.some(p => !p)) return null;
      return { id: 'build', name: t.built, info: l.map(p => p.name).join(', '), price: l.reduce((s, p) => s + p.price, 0), qty: c.q, cat: 'pc', parts: c.b };
    }
    const p = products.find(x => x.id === c.id); return p && p.stock > 0 ? { id: p.id, name: p.name, info: '', price: p.price, qty: Math.min(c.q, p.stock), cat: p.cat, thumb: p.thumb, max: p.stock } : null;
  };
  const total = l => l.reduce((s, i) => s + i.price * i.qty, 0);
  function saveCart() { ls.set('cart', cart); const n = cart.reduce((s, c) => s + (item(c) ? item(c).qty : 0), 0); all('.cartn').forEach(e => { e.textContent = n; e.hidden = !n; }); }
  function add(id) { const c = cart.find(x => x.id === id), p = products.find(x => x.id === id); if (c) c.q = Math.min(c.q + 1, p.stock); else cart.push({ id, q: 1 }); saveCart(); toast(t.added); }
  function drawCart() {
    cart = cart.filter(item); saveCart(); const l = cart.map(item), d = $('side'), sum = total(l), ok = me && free() >= sum && sum > 0; d.dataset.v = 'cart'; if (pay === 'balance' && !ok) pay = 'cash';
    form = form || { name: me ? me.name : '', phone: me ? '+' + me.phone : '', note: me ? me.address : '' };
    d.innerHTML = `${dh(t.cart)}<div class="cart">${l.length ? l.map((i, n) => `<div class="ci"><div class="pic${ph(i)}">${thumb(i)}</div><div><b>${esc(i.name)}</b>${i.info ? `<div class="muted">${esc(i.info)}</div>` : ''}<div class="qty"><button type="button" data-q="-1" data-n="${n}" aria-label="−1">−</button><b>${i.qty}</b><button type="button" data-q="1" data-n="${n}" aria-label="+1" ${i.max && i.qty >= i.max ? 'disabled' : ''}>+</button></div></div><b>${money(i.price * i.qty)}</b></div>`).join('') +
      `<div class="sum"><span>${t.total}</span><strong>${money(sum)}</strong></div><form class="f1" id="of" novalidate><span class="muted">${t.pay}</span><div class="pays"><button type="button" data-pay="cash" aria-pressed="${pay === 'cash'}"><span>${t.cash}<br><small>${t.cashP}</small></span></button><button type="button" data-pay="balance" aria-pressed="${pay === 'balance'}"><span>${t.fromBal}<br><small>${!me ? t.needIn : ok ? som(free()) : t.needMore(som(sum - free()))}</small></span></button></div>
      <label>${t.name}<input name="name" autocomplete="name" maxlength="80" value="${esc(form.name)}"></label><label>${t.phone}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="25" value="${esc(form.phone)}"></label><label>${t.note}<textarea name="note" rows="2" maxlength="500">${esc(form.note)}</textarea></label><p class="err" id="oe" role="alert"></p><button class="btn wide">${t.send}</button></form>` : `<p class="empty">${t.empty}</p>`}</div>`;
    const f = $('of'); if (!f) return;
    f.oninput = () => { form = { name: f.elements.name.value, phone: f.elements.phone.value, note: f.elements.note.value }; };
    all('[data-pay]', f).forEach(b => { b.onclick = () => { if (b.dataset.pay === 'cash') pay = 'cash'; else if (!me) return auth('login', drawCart); else if (!ok) return topup(); else pay = 'balance'; drawCart(); }; });
    f.onsubmit = e => { e.preventDefault(); order(f); };
  }
  $('side').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const c = cart[+b.dataset.n]; if (!c) return;
    c.q = Math.min(99, item(c).qty + +b.dataset.q); if (c.q < 1) cart.splice(+b.dataset.n, 1); drawCart();
  });
  const openCart = async () => { if (!ready) return; if (me) { try { await sync(); } catch (e) { /* рақами пештара мемонад */ } } drawCart(); show($('side')); };
  $('cartb').onclick = $('dcart').onclick = openCart;
  async function order(f) {
    const v = n => f.elements[n].value.trim(), er = m => { $('oe').textContent = m; };
    if (v('name').length < 2) { er(t.eName); return f.elements.name.focus(); }
    if (digits(v('phone')).length < 7) { er(t.ePhone); return f.elements.phone.focus(); }
    const l = cart.map(item).filter(Boolean), b = f.querySelector('.btn.wide'); b.disabled = true; b.textContent = t.sending; er('');
    const o = { id: CX.uid(), uid: me ? me.id : '', name: v('name'), phone: v('phone'), note: v('note'), lang: L, items: l.map(({ id, name, info, price, qty, parts: b }) => ({ id, name, info, price, qty, parts: b || [] })), total: total(l), status: 'new', pay, paid: false, created: Date.now() };
    try { await S.put('orders', o); } catch (e) { console.error(e); b.disabled = false; b.textContent = t.send; return er(t.eSend); }
    cart = []; saveCart(); form = null; pay = 'cash'; if (me) sync().catch(() => {});
    const wa = digits(set.whatsapp), msg = `COMPEX, ${no(o.id)}\n${o.items.map(i => `${i.name}${i.info ? ' (' + i.info + ')' : ''} × ${i.qty}`).join('\n')}\n${t.total}: ${money(o.total)}\n${o.name}, ${o.phone}`;
    $('side').querySelector('.cart').innerHTML = `<div class="done"><h2>${t.sent}</h2><p>${t.sentP}<b>${no(o.id)}</b></p>${o.pay === 'balance' ? `<p>${t.sentBal}</p>` : ''}${S.cloud ? '' : `<p class="muted">${t.sentDemo}</p>`}${wa ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}">${t.wa}</a>` : ''}</div>`;
  }

  /* ---------- ҷамъ кардани ПК ---------- */
  const bySlot = s => parts.filter(p => p.slot === s), chosen = () => CX.SLOTS.map(s => parts.find(p => p.id === pick[s.id])).filter(Boolean), got = s => parts.find(p => p.id === pick[s]) || {};
  function slots() {
    const sv = ls.get('pick', {}) || {}, def = { cooler: 'l2', gpu: 'g2', ram: 'r3', ssd: 'd2', psu: 'p2', cpu: 'u2' };
    CX.SLOTS.forEach(s => { const l = bySlot(s.id), has = id => l.some(p => p.id === id); if (!has(pick[s.id])) pick[s.id] = has(sv[s.id]) ? sv[s.id] : has(def[s.id]) ? def[s.id] : (l[0] || {}).id; });
    if (!bySlot(slot).length) slot = (CX.SLOTS.find(s => bySlot(s.id).length) || {}).id;
    const cpu = got('cpu'), bd = got('board'), psu = got('psu'), bad = [], mark = [];
    if (cpu.socket && bd.socket && cpu.socket !== bd.socket) { bad.push(t.sock(cpu.socket, bd.socket)); mark.push('cpu', 'board'); }
    const w = Math.ceil(((+cpu.watts || 0) + (+got('gpu').watts || 0) + 80) * 1.25 / 50) * 50; if (+psu.watts && +psu.watts < w) { bad.push(t.psu(w, psu.watts)); mark.push('psu'); }
    $('slots').innerHTML = CX.SLOTS.filter(s => bySlot(s.id).length).map(s => `<button type="button" data-s="${s.id}" class="${mark.includes(s.id) ? 'bad' : ''}" aria-pressed="${s.id === slot}"><b>${esc(loc(s))}</b><small>${esc(got(s.id).name)}</small></button>`).join('');
    $('opts').innerHTML = bySlot(slot).map(p => `<button type="button" data-o="${esc(p.id)}" aria-pressed="${p.id === pick[slot]}"><i></i><span>${esc(p.name)}</span><b>${money(p.price)}</b></button>`).join('');
    $('checks').innerHTML = bad.length ? bad.map(b => `<li class="bad">${esc(b)}</li>`).join('') : chosen().length ? `<li>${t.okc}</li>` : '';
    $('bsum').textContent = money(chosen().reduce((s, p) => s + p.price, 0)); $('badd').disabled = !!bad.length || !chosen().length;
    $('tags').innerHTML = CX.SLOTS.filter(s => pick[s.id] && s.id !== 'case').map(s => `<span data-p="${s.id}">${esc(loc(s))}</span>`).join('');
    $('pins').innerHTML = ['gpu', 'cpu', 'ram'].filter(s => pick[s]).map(s => `<span data-p="${s}">${esc(got(s).name)}</span>`).join('');
  }
  const HEX = /^#[0-9a-f]{6}$/i;
  const look = () => ({ caseColor: HEX.test(got('case').look || '') ? got('case').look : '#f3f5f9', cooler: got('cooler').look === 'air' ? 'air' : 'aio', gpu: +got('gpu').look || 3, ram: +got('ram').look || 2 });
  $('slots').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { slot = b.dataset.s; const x = $('slots').scrollLeft; slots(); $('slots').scrollLeft = x; } };
  $('opts').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; pick[slot] = b.dataset.o; ls.set('pick', pick); const x = $('slots').scrollLeft; slots(); $('slots').scrollLeft = x; if (build3d) build3d.set(look()); };
  $('badd').onclick = () => { const b = chosen().map(p => p.id), k = b.join(), c = cart.find(x => x.b && x.b.join() === k); if (c) c.q++; else cart.push({ b, q: 1 }); saveCart(); toast(t.added); };
  function place(pc) {
    const box = $('tags'); box.classList.toggle('show', pc.ex > .75 && exploded); if (pc.ex < .3) return;
    const used = [], gap = innerWidth < 760 ? 25 : 33;
    [...box.children].map(e => ({ e, p: pc.spot(e.dataset.p) })).filter(o => o.p).sort((a, b) => a.p.y - b.p.y).forEach(({ e, p }) => {
      const w = e.offsetWidth, x = Math.max(0, Math.min(pc.w - w, p.x - w / 2)); let y = p.y;
      used.forEach(u => { if (Math.abs(u.x - x) < Math.max(u.w, w) + 4 && y < u.y + gap) y = u.y + gap; }); used.push({ x, y, w }); e.style.transform = `translate(${x}px,${y - 12}px)`;
    });
  }
  /* Навиштаҷоти саҳнаи аввал дар ду тарафи корпус */
  function pins(pc) {
    const box = $('pins'); box.classList.toggle('show', on && pc.on > .8);
    [...box.children].forEach((e, i) => { const p = pc.spot(e.dataset.p); if (!p) return; const w = e.offsetWidth, half = pc.h * .36, x = i !== 1 ? Math.min(pc.w - w - 16, pc.w / 2 + half * .74) : Math.max(4, pc.w / 2 - half - w * .55), y = pc.h * [.68, .27, .2][i]; e.style.transform = `translate(${x}px,${y}px)`; });
  }
  function expT() { $('exp').textContent = exploded ? t.close : t.open; $('exp').setAttribute('aria-pressed', exploded); }
  $('exp').onclick = () => { exploded = !exploded; expT(); if (build3d) build3d.explode(exploded); };

  /* ---------- саҳнаи аввал ---------- */
  const SW = ['#f3f5f9', '#151922', '#0b4dff', '#8f7bff']; let hc = 0;
  function sw() { $('sw').setAttribute('aria-label', t.color); $('sw').innerHTML = SW.map((c, i) => `<button type="button" style="background:${c}" aria-pressed="${i === hc}" aria-label="${t.color} ${i + 1}"></button>`).join(''); }
  $('sw').onclick = e => { const b = e.target.closest('button'); if (!b) return; hc = [...$('sw').children].indexOf(b); sw(); $('sw').children[hc].focus({ preventScroll: true }); if (hero3d) hero3d.set({ caseColor: SW[hc] }); };
  function power(v) { on = v; $('hero').classList.toggle('on', on); $('power').setAttribute('aria-pressed', on); $('power').setAttribute('aria-label', on ? t.off : t.on); $('power').title = on ? t.off : t.on; if (hero3d) hero3d.power(on); }
  $('power').onclick = () => power(!on);

  const DOCK = all('.dock a'), secs = DOCK.map(a => a.hash === '#top' ? $('hero') : $(a.hash.slice(1)));
  const spy = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); DOCK.forEach((a, i) => a.classList.toggle('cur', i === k)); };
  addEventListener('scroll', spy, { passive: true }); spy();

  /* ---------- забон ва матнҳо ---------- */
  function contacts() {
    const h = [], user = s => String(s || '').trim().replace(/^https?:\/\/[^/]+\//, '').replace(/^@/, '').replace(/[^\w.+-]/g, '');
    const row = (k, v) => h.push(`<div><dt>${k}</dt><dd>${v}</dd></div>`), a = L === 'ru' ? set.addressRu || set.addressTj : set.addressTj || set.addressRu;
    if (set.phone) row(t.phone, `<a href="tel:+${digits(set.phone)}">${esc(set.phone)}</a>`);
    if (digits(set.whatsapp)) row('WhatsApp', `<a target="_blank" rel="noopener" href="https://wa.me/${digits(set.whatsapp)}">+${digits(set.whatsapp)}</a>`);
    if (user(set.telegram)) row('Telegram', `<a target="_blank" rel="noopener" href="https://t.me/${user(set.telegram)}">@${user(set.telegram)}</a>`);
    if (user(set.instagram)) row('Instagram', `<a target="_blank" rel="noopener" href="https://instagram.com/${user(set.instagram)}">@${user(set.instagram)}</a>`);
    if (a) row(t.addr, esc(a)); if (set.hours) row(t.hours, esc(set.hours));
    $('cont').innerHTML = h.join('') || `<div><dt>${t.nocont}</dt></div>`;
  }
  function draw() {
    t = TX[L]; document.documentElement.lang = L === 'ru' ? 'ru' : 'tg';
    all('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
    $('lang').textContent = L === 'ru' ? 'Тоҷикӣ' : 'Русский'; $('cartb').setAttribute('aria-label', t.cart); $('cmpx').setAttribute('aria-label', t.closeW);
    $('q').placeholder = t.search; $('q').setAttribute('aria-label', t.search); $('sort').setAttribute('aria-label', t.sort);
    const s = $('sort').value || '0'; $('sort').innerHTML = [t.s0, t.s1, t.s2].map((x, i) => `<option value="${i}">${x}</option>`).join(''); $('sort').value = s;
    $('h1').textContent = (L === 'ru' ? set.heroRu : set.heroTj) || set.heroTj; $('sub').textContent = (L === 'ru' ? set.subRu : set.subTj) || set.subTj;
    sw(); power(on); expT(); cats(); chips(); grid(); slots(); contacts(); cmpbar(); who(); if (ready) saveCart();
  }
  $('lang').onclick = () => { L = L === 'ru' ? 'tj' : 'ru'; ls.set('lang', L); draw(); };

  /* ---------- оғоз ---------- */
  $('demo').hidden = S.cloud; draw();
  try {
    await S.open();
    [products, parts, set] = await Promise.all([S.products(), S.parts(), S.settings()]);
    products = products.filter(p => p.active !== false); ready = true;
    await sync().catch(e => console.warn(e));
  } catch (e) { console.error(e); toast(t.loadErr); }
  draw(); route();

  const flat = () => { document.body.classList.add('no3d'); $('stage').innerHTML = CX.art('pc'); document.querySelector('.bstage').innerHTML = CX.art('pc'); $('exp').hidden = true; power(true); };
  if (!CX.webgl()) return flat();
  try {
    if (document.fonts) await Promise.race([document.fonts.load('800 40px Geologica', 'COMPEX'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    hero3d = new CX.PC3D($('pc'), { onFrame: pins, wide: 2.5 }); hero3d.set({ caseColor: SW[hc] }); setTimeout(() => power(true), 700);
    const io = new IntersectionObserver(e => {
      if (!e.some(x => x.isIntersecting)) return; io.disconnect();
      build3d = new CX.PC3D($('pc2'), { onFrame: place, wide: 2.6 }); build3d.set(look()); build3d.power(true); build3d.explode(exploded);
    }, { rootMargin: '300px' }); io.observe($('builder'));
  } catch (e) { console.error(e); flat(); }
})();
