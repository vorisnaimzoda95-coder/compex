/* COMPEX: категорияҳо, молҳои намунавӣ ва расмҳои муваққатӣ.
   Ҳамаи нархҳои ин ҷо НАМУНА мебошанд, админ онҳоро иваз мекунад. */
(function () {
  const CX = window.CX = window.CX || {};

  CX.CATS = [
    { id: 'laptop',   tj: 'Ноутбукҳо',            ru: 'Ноутбуки' },
    { id: 'pc',       tj: 'Компютерҳо',           ru: 'Компьютеры' },
    { id: 'monitor',  tj: 'Мониторҳо',            ru: 'Мониторы' },
    { id: 'gpu',      tj: 'Видеокартаҳо',         ru: 'Видеокарты' },
    { id: 'storage',  tj: 'Хотира ва SSD',        ru: 'Память и SSD' },
    { id: 'keyboard', tj: 'Клавиатураҳо',         ru: 'Клавиатуры' },
    { id: 'mouse',    tj: 'Мушҳо',                ru: 'Мыши' },
    { id: 'headset',  tj: 'Гӯшмонакҳо',           ru: 'Наушники' }
  ];

  CX.SLOTS = [
    { id: 'case',   tj: 'Корпус',          ru: 'Корпус' },
    { id: 'cpu',    tj: 'Протсессор',      ru: 'Процессор' },
    { id: 'board',  tj: 'Платаи асосӣ',    ru: 'Материнская плата' },
    { id: 'cooler', tj: 'Хунуккунак',      ru: 'Охлаждение' },
    { id: 'gpu',    tj: 'Видеокарта',      ru: 'Видеокарта' },
    { id: 'ram',    tj: 'Хотираи фаврӣ',   ru: 'Оперативная память' },
    { id: 'ssd',    tj: 'Диски SSD',       ru: 'SSD-диск' },
    { id: 'psu',    tj: 'Блоки таъминот',  ru: 'Блок питания' }
  ];

  const P = (id, cat, name, price, oldPrice, specs, featured) => ({
    id, cat, name, price, oldPrice: oldPrice || 0, stock: 5, specs, descTj: '', descRu: '',
    featured: !!featured, active: true, sample: true, images: [], thumb: '', sort: 0
  });
  CX.SEED_PRODUCTS = [
    P('s-pc1', 'pc', 'Компютери бозӣ, RTX 4070 Super', 16900, 0, 'CPU: Ryzen 7 7800X3D\nGPU: RTX 4070 Super 12 GB\nRAM: 32 GB DDR5\nSSD: 1 TB NVMe', true),
    P('s-lt1', 'laptop', 'Ноутбук барои кор, 15.6″', 6400, 6900, 'CPU: Core i5\nRAM: 16 GB\nSSD: 512 GB\nЭкран: 15.6″ Full HD IPS'),
    P('s-mn1', 'monitor', 'Монитор 27″, 165 Hz', 2350, 0, 'Экран: 27″ IPS\nRes: 2560 × 1440\nHz: 165'),
    P('s-gp1', 'gpu', 'Видеокарта RTX 4060, 8 GB', 3900, 0, 'VRAM: 8 GB GDDR6\nPower: 115 W\nOut: HDMI, DisplayPort'),
    P('s-lt2', 'laptop', 'Ноутбуки бозӣ, 16″', 13800, 0, 'CPU: Ryzen 7\nGPU: RTX 4060\nRAM: 16 GB\nSSD: 1 TB'),
    P('s-kb1', 'keyboard', 'Клавиатураи механикӣ, 75%', 620, 740, 'Layout: 75%\nUSB: USB-C\nHot-swap: +'),
    P('s-ms1', 'mouse', 'Муши бесим, 26 000 DPI', 480, 0, 'DPI: 26 000\nWireless: 2.4 GHz, Bluetooth'),
    P('s-hs1', 'headset', 'Гӯшмонаки бозӣ бо микрофон', 550, 0, 'Wireless: 2.4 GHz\nMic: +'),
    P('s-sd1', 'storage', 'SSD NVMe, 1 TB', 890, 0, 'Type: M.2 NVMe\nSize: 1 TB'),
    P('s-pc2', 'pc', 'Компютери идора', 4200, 0, 'CPU: Core i3\nRAM: 8 GB\nSSD: 256 GB')
  ].map((p, i) => (p.sort = i, p));

  const T = (id, slot, name, price, x) => Object.assign({ id, slot, name, price, socket: '', watts: 0, look: '', sample: true }, x);
  CX.SEED_PARTS = [
    T('c1', 'case', 'Корпуси сафед, шишадор', 950, { look: '#f3f5f9' }),
    T('c2', 'case', 'Корпуси сиёҳ, шишадор', 900, { look: '#1a1d26' }),
    T('c3', 'case', 'Корпуси кабуди COMPEX', 1100, { look: '#0b4dff' }),
    T('u1', 'cpu', 'Ryzen 5 7600', 2100, { socket: 'AM5', watts: 88 }),
    T('u2', 'cpu', 'Ryzen 7 7800X3D', 4300, { socket: 'AM5', watts: 162 }),
    T('u3', 'cpu', 'Core i5-14400F', 1950, { socket: 'LGA1700', watts: 148 }),
    T('u4', 'cpu', 'Core i7-14700K', 4400, { socket: 'LGA1700', watts: 253 }),
    T('b1', 'board', 'B650, DDR5', 1650, { socket: 'AM5' }),
    T('b2', 'board', 'B760, DDR5', 1600, { socket: 'LGA1700' }),
    T('l1', 'cooler', 'Бурҷи ҳавоӣ, 1 вентилятор', 420, { look: 'air' }),
    T('l2', 'cooler', 'Хунуккунаки обӣ, 360 мм', 1350, { look: 'aio' }),
    T('g1', 'gpu', 'RTX 4060, 8 GB', 3900, { watts: 115, look: '2' }),
    T('g2', 'gpu', 'RTX 4070 Super, 12 GB', 7600, { watts: 220, look: '3' }),
    T('g3', 'gpu', 'RX 7800 XT, 16 GB', 6400, { watts: 263, look: '3' }),
    T('r1', 'ram', '16 GB DDR5 (2 × 8)', 650, { look: '2' }),
    T('r2', 'ram', '32 GB DDR5 (2 × 16)', 1150, { look: '2' }),
    T('r3', 'ram', '64 GB DDR5 (4 × 16)', 2300, { look: '4' }),
    T('d1', 'ssd', 'NVMe 512 GB', 520, {}),
    T('d2', 'ssd', 'NVMe 1 TB', 890, {}),
    T('d3', 'ssd', 'NVMe 2 TB', 1700, {}),
    T('p1', 'psu', '550 W, 80+ Bronze', 620, { watts: 550 }),
    T('p2', 'psu', '750 W, 80+ Gold', 1100, { watts: 750 }),
    T('p3', 'psu', '850 W, 80+ Gold', 1350, { watts: 850 })
  ].map((p, i) => (p.sort = i, p));

  CX.DEFAULT_SETTINGS = {
    id: 'main',
    heroTj: 'Компютер барои кор, бозӣ ва таҳсил', heroRu: 'Компьютер для работы, игр и учёбы',
    subTj: 'Моли тайёрро интихоб кунед ё компютери худро қисм ба қисм ҷамъ кунед.',
    subRu: 'Выберите готовую технику или соберите свой компьютер по деталям.',
    phone: '', whatsapp: '', telegram: '', instagram: '', addressTj: '', addressRu: '', hours: '',
    dcCard: '', dcName: '', dcLogo: '', alifCard: '', alifName: '', alifLogo: ''
  };

  /* Тасвири 3D, то вақте ки админ сурати ҳақиқӣ мегузорад */
  const BY_ID = { 's-pc1': 'pc-black', 's-pc2': 'office', 's-lt2': 'laptop-pro' };
  CX.art = (cat, id) => `<img class="art" src="img/${BY_ID[id] || (CX.CATS.some(c => c.id === cat) ? cat : 'pc')}.webp" alt="" loading="lazy" width="1000" height="750">`;
})();
