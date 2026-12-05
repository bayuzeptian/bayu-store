'use strict';
/* =========================================================
   HADIAHKU — logika situs (mode DEMO, tanpa backend)
   Semua data tersimpan di localStorage perangkat.
   ========================================================= */
(() => {
  /* ---------- Util ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  };
  const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmtDate = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const pad = n => String(n).padStart(2, '0');
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  const hhmmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); };
  const rand = (n, set = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join('');
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Disalin: ' + t, 'ok'); } catch (e) { toast('Gagal menyalin', 'bad'); } };

  function toast(msg, kind = '') {
    const box = $('#toasts'); const t = document.createElement('div');
    t.className = 'toast ' + kind; t.textContent = msg; box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 3200);
  }

  /* ---------- Data ---------- */
  const GAMES = {
    ml: {
      name: 'Mobile Legends', unit: 'Diamond', cat: 'MOBA', img: 'asset/ML.jpg', mono: 'ML',
      id: { label: 'User ID', ph: 'Contoh: 12345678', re: /^\d{6,12}$/, hint: '6–12 digit angka', num: true },
      zone: { label: 'Zone ID', ph: 'Contoh: 1234', re: /^\d{3,5}$/, hint: '3–5 digit angka', num: true },
      packs: [
        { id: 'ml86', label: '86 Diamond', price: 21500, tag: 'POPULER' },
        { id: 'ml172', label: '172 Diamond', price: 43000 },
        { id: 'ml257', label: '257 Diamond', price: 64000 },
        { id: 'ml344', label: '344 Diamond', price: 85000 },
        { id: 'ml514', label: '514 Diamond', price: 127000 },
        { id: 'ml706', label: '706 Diamond', price: 173000 },
        { id: 'ml1050', label: '1.050 Diamond', price: 255000, tag: 'HEMAT' },
        { id: 'mlwdp', label: 'Weekly Diamond Pass', price: 28000, tag: 'MINGGUAN' }
      ]
    },
    ff: {
      name: 'Free Fire', unit: 'Diamond', cat: 'Battle Royale', img: 'asset/FF.jpg', mono: 'FF',
      id: { label: 'Player ID / UID', ph: 'Contoh: 123456789', re: /^\d{8,12}$/, hint: '8–12 digit angka', num: true },
      packs: [
        { id: 'ff70', label: '70 Diamond', price: 10000, tag: 'POPULER' },
        { id: 'ff140', label: '140 Diamond', price: 20000 },
        { id: 'ff355', label: '355 Diamond', price: 50000 },
        { id: 'ff720', label: '720 Diamond', price: 100000 },
        { id: 'ff1450', label: '1.450 Diamond', price: 200000 },
        { id: 'ff2180', label: '2.180 Diamond', price: 300000, tag: 'HEMAT' },
        { id: 'ffmem', label: 'Membership Mingguan', price: 29000, tag: 'MINGGUAN' }
      ]
    },
    rb: {
      name: 'Roblox', unit: 'Robux', cat: 'Sandbox', img: 'asset/Roblox.jpg', mono: 'RB',
      id: { label: 'Username Roblox', ph: 'Contoh: NeonWolf_99', re: /^[A-Za-z0-9_]{3,20}$/, hint: '3–20 karakter: huruf, angka, garis bawah', num: false },
      packs: [
        { id: 'rb80', label: '80 Robux', price: 16000 },
        { id: 'rb400', label: '400 Robux', price: 78000, tag: 'POPULER' },
        { id: 'rb800', label: '800 Robux', price: 156000 },
        { id: 'rb1700', label: '1.700 Robux', price: 325000 },
        { id: 'rb4500', label: '4.500 Robux', price: 870000, tag: 'HEMAT' }
      ]
    },
    hok: {
      name: 'Honor of Kings', unit: 'Token', cat: 'MOBA', img: 'asset/HOK.jpg', mono: 'HOK',
      id: { label: 'Player ID', ph: 'Contoh: 1234567890', re: /^\d{8,20}$/, hint: '8–20 digit angka', num: true },
      zone: { label: 'Server / Region', type: 'select', options: ['Indonesia', 'Asia Tenggara', 'Global'], optional: true },
      packs: [
        { id: 'hok80', label: '80 Token', price: 15000, tag: 'POPULER' },
        { id: 'hok240', label: '240 Token', price: 45000 },
        { id: 'hok400', label: '400 Token', price: 74000 },
        { id: 'hok800', label: '800 Token', price: 148000 },
        { id: 'hok1200', label: '1.200 Token', price: 220000, tag: 'HEMAT' }
      ]
    },

    pubg: {
      name: 'PUBG Mobile', unit: 'UC', cat: 'RPG', img: 'asset/PUBG.jpg', mono: 'PUBG',
      id: { label: 'Player ID', ph: 'Contoh: 5123456789', re: /^\d{8,12}$/, hint: '8–12 digit angka', num: true },
      packs: [
        { id: 'pubg60', label: '60 UC', price: 15000 },
        { id: 'pubg325', label: '325 UC', price: 75000, tag: 'POPULER' }
      ]
    },

    fcm: {
      name: 'FC Mobile', unit: 'FC Points', cat: 'MOBA', img: 'asset/FC.jpg', mono: 'FCM',
      id: { label: 'Player ID / UID', ph: 'Contoh: 123456789', re: /^\d{8,12}$/, hint: '8–12 digit angka', num: true },
      packs: [
        { id: 'fcm40', label: '40 FC Points', price: 8000 },
        { id: 'fcm100', label: '100 FC Points', price: 16000, tag: 'POPULER' },
        { id: 'fcm520', label: '520 FC Points', price: 79000 },
        { id: 'fcm1070', label: '1.070 FC Points', price: 159000 },
        { id: 'fcm2200', label: '2.200 FC Points', price: 319000 },
        { id: 'fcm5750', label: '5.750 FC Points', price: 799000, tag: 'HEMAT' }
      ]
    },

    codm: {
      name: 'Call of Duty Mobile', unit: 'CP', cat: 'Battle Royale', img: 'asset/CODM.jpg', mono: 'CODM',
      id: { label: 'Open ID / Player ID', ph: 'Contoh: 6742189053214', re: /^\d{8,20}$/, hint: '8–20 digit angka', num: true },
      packs: [
        { id: 'codm31', label: '31 CP', price: 5000 },
        { id: 'codm63', label: '63 CP', price: 10000 },
        { id: 'codm128', label: '128 CP', price: 20000, tag: 'POPULER' },
        { id: 'codm321', label: '321 CP', price: 50000 },
        { id: 'codm645', label: '645 CP', price: 100000 },
        { id: 'codm1373', label: '1.373 CP', price: 210000 },
        { id: 'codm2800', label: '2.800 CP', price: 420000, tag: 'HEMAT' },
        { id: 'codmbp', label: 'Battle Pass', price: 140000, tag: 'SEASON' }
      ]
    },

    genshin: {
      name: 'Genshin Impact', unit: 'Genesis Crystal', cat: 'RPG', img: 'asset/GI.jpg', mono: 'GI',
      id: { label: 'UID', ph: 'Contoh: 812345678', re: /^\d{9,10}$/, hint: '9–10 digit angka', num: true },
      zone: { label: 'Server', type: 'select', options: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
      packs: [
        { id: 'gi60', label: '60 Genesis Crystal', price: 16000 },
        { id: 'gi330', label: '300 + 30 Genesis Crystal', price: 79000, tag: 'POPULER' },
        { id: 'gi1090', label: '980 + 110 Genesis Crystal', price: 249000 },
        { id: 'gi2240', label: '1.980 + 260 Genesis Crystal', price: 499000 },
        { id: 'gi3880', label: '3.280 + 600 Genesis Crystal', price: 799000 },
        { id: 'gi8080', label: '6.480 + 1.600 Genesis Crystal', price: 1599000, tag: 'HEMAT' },
        { id: 'giwm', label: 'Blessing of the Welkin Moon', price: 79000, tag: 'BULANAN' }
      ]
    },

    hsr: {
      name: 'Honkai: Star Rail', unit: 'Oneiric Shard', cat: 'RPG', img: 'asset/HSR.jpg', mono: 'HSR',
      id: { label: 'UID', ph: 'Contoh: 801234567', re: /^\d{9,10}$/, hint: '9–10 digit angka', num: true },
      zone: { label: 'Server', type: 'select', options: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
      packs: [
        { id: 'hsr60', label: '60 Oneiric Shard', price: 16000 },
        { id: 'hsr330', label: '300 + 30 Oneiric Shard', price: 79000, tag: 'POPULER' },
        { id: 'hsr1090', label: '980 + 110 Oneiric Shard', price: 249000 },
        { id: 'hsr2240', label: '1.980 + 260 Oneiric Shard', price: 499000 },
        { id: 'hsr3880', label: '3.280 + 600 Oneiric Shard', price: 799000 },
        { id: 'hsr8080', label: '6.480 + 1.600 Oneiric Shard', price: 1599000, tag: 'HEMAT' },
        { id: 'hsrpass', label: 'Express Supply Pass', price: 79000, tag: 'BULANAN' }
      ]
    },

    valorant: {
      name: 'Valorant', unit: 'Valorant Points', cat: 'Battle Royale', img: 'asset/Valorant.jpg', mono: 'VAL',
      id: { label: 'Riot ID', ph: 'Contoh: NeonWolf#1234', re: /^.{3,16}#[A-Za-z0-9]{3,5}$/, hint: 'Format Nama#Tag, mis. NeonWolf#1234', num: false },
      packs: [
        { id: 'val475', label: '475 VP', price: 59000 },
        { id: 'val1000', label: '1.000 VP', price: 119000, tag: 'POPULER' },
        { id: 'val2050', label: '2.050 VP', price: 239000 },
        { id: 'val3650', label: '3.650 VP', price: 419000 },
        { id: 'val5350', label: '5.350 VP', price: 599000 },
        { id: 'val11000', label: '11.000 VP', price: 1199000, tag: 'HEMAT' }
      ]
    },
  };


  // Diskon flash sale (persen) per item
  const FLASH = { ml86: 20, ff70: 25, rb400: 15, rb800: 20, ml172: 10 };

  const PAYS = [
    { id: 'qris', grp: 'QRIS', name: 'QRIS', ico: 'QR', pct: 0.7, type: 'qris' },
    { id: 'gopay', grp: 'E-Wallet', name: 'GoPay', ico: 'GP', pct: 1.5, type: 'ewallet' },
    { id: 'ovo', grp: 'E-Wallet', name: 'OVO', ico: 'OVO', pct: 1.5, type: 'ewallet' },
    { id: 'dana', grp: 'E-Wallet', name: 'DANA', ico: 'DN', pct: 1.5, type: 'ewallet' },
    { id: 'shopee', grp: 'E-Wallet', name: 'ShopeePay', ico: 'SP', pct: 1.5, type: 'ewallet' },
    { id: 'bca', grp: 'Virtual Account', name: 'BCA VA', ico: 'BCA', flat: 2000, type: 'va', code: '70012' },
    { id: 'bri', grp: 'Virtual Account', name: 'BRI VA', ico: 'BRI', flat: 2000, type: 'va', code: '26215' },
    { id: 'mandiri', grp: 'Virtual Account', name: 'Mandiri VA', ico: 'MDR', flat: 2000, type: 'va', code: '88608' },
    { id: 'alfa', grp: 'Minimarket', name: 'Alfamart', ico: 'ALF', flat: 2500, type: 'store' },
    { id: 'indo', grp: 'Minimarket', name: 'Indomaret', ico: 'IDM', flat: 2500, type: 'store' }
  ];

  const VOUCHERS = {
    CYBER10: { label: 'Diskon 10% maks Rp10.000 (min. Rp20.000)', type: 'pct', value: 10, max: 10000, min: 20000 },
    HEMAT5K: { label: 'Potongan Rp5.000 (min. Rp30.000)', type: 'flat', value: 5000, min: 30000 },
    NEWGAMER: { label: 'Diskon 15% maks Rp15.000, pesanan pertama (min. Rp10.000)', type: 'pct', value: 15, max: 15000, min: 10000, first: true }
  };
  const REWARD_V = {
    flat5: { type: 'flat', value: 5000, min: 30000, label: 'Potongan Rp5.000 (min. Rp30.000)' },
    pct10: { type: 'pct', value: 10, max: 10000, min: 20000, label: 'Diskon 10% maks Rp10.000 (min. Rp20.000)' },
    flat15: { type: 'flat', value: 15000, min: 100000, label: 'Potongan Rp15.000 (min. Rp100.000)' }
  };
  const REDEEM = [{ id: 'flat5', cost: 100 }, { id: 'pct10', cost: 250 }, { id: 'flat15', cost: 500 }];
  const LEVELS = [{ n: 'Rookie', min: 0 }, { n: 'Runner', min: 200 }, { n: 'Netrunner', min: 600 }, { n: 'Legend', min: 1500 }];
  const CHECKIN = [5, 5, 10, 10, 15, 15, 50];
  const PRIZES = [
    { t: '+10 poin', pts: 10, w: 30 }, { t: '+25 poin', pts: 25, w: 20 }, { t: 'Voucher 5K', v: 'flat5', w: 8 },
    { t: '+50 poin', pts: 50, w: 10 }, { t: 'ZONK', w: 17 }, { t: '+15 poin', pts: 15, w: 10 },
    { t: 'Voucher 10%', v: 'pct10', w: 4 }, { t: '+100 poin', pts: 100, w: 1 }
  ];
  const STATUS = { wait: 'Menunggu Pembayaran', proc: 'Diproses', ok: 'Berhasil', bad: 'Dibatalkan' };
  const INVOICE_TTL = 15 * 60 * 1000;
  const PROCESS_MS = 4000;
  const SPIN_COST = 30;

  /* ---------- State tersimpan ---------- */
  let user = store.get('hk_user', null);
  let orders = store.get('hk_orders', []);
  let points = store.get('hk_points', 0);
  let xp = store.get('hk_xp', 0);
  let ci = store.get('hk_ci', { last: null, streak: 0 });
  let spinLast = store.get('hk_spin', null);
  let owned = store.get('hk_vouchers', []);
  let last = store.get('hk_last', { pay: null, contact: '' });
  const saveOrders = () => store.set('hk_orders', orders);
  const savePoints = () => { store.set('hk_points', points); store.set('hk_xp', xp); };
  const addPoints = n => { points += n; xp += Math.max(0, n); savePoints(); };

  /* ---------- Harga & voucher ---------- */
  const basePrice = p => FLASH[p.id] ? Math.round(p.price * (100 - FLASH[p.id]) / 100) : p.price;
  function findPack(id) { for (const k in GAMES) { const p = GAMES[k].packs.find(x => x.id === id); if (p) return { key: k, pack: p }; } return null; }

  function checkVoucher(code, sub) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, msg: '' };
    const def = VOUCHERS[code] || owned.find(v => v.code === code);
    if (!def) return { ok: false, msg: 'Kode voucher tidak ditemukan.' };
    if (def.first && orders.some(o => o.status !== 'bad')) return { ok: false, msg: 'Voucher ini hanya untuk pesanan pertama.' };
    if (!sub) return { ok: false, msg: 'Pilih nominal dulu untuk memakai voucher.' };
    if (sub < def.min) return { ok: false, msg: 'Minimal belanja ' + rp(def.min) + '.' };
    let d = def.type === 'pct' ? Math.floor(sub * def.value / 100) : def.value;
    if (def.max) d = Math.min(d, def.max);
    d = Math.min(d, sub);
    return { ok: true, discount: d, msg: 'Voucher aktif: hemat ' + rp(d) + '.' };
  }

  /* =========================================================
     Latar belakang partikel neon
     ========================================================= */
  function startFx() {
    const c = $('#fx'); if (!c) return; const ctx = c.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, pts = [], mx = -999, my = -999, raf = 0, color = '#00f0ff';
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(24, Math.min(70, Math.floor(w * h / 24000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
      color = getComputedStyle(document.documentElement).getPropertyValue('--a1').trim() || color;
    }
    function frame() {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = color; ctx.strokeStyle = color;
      for (const p of pts) {
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = 1 - d2 / 14000; p.vx += dx / 900 * f; p.vy += dy / 900 * f; }
        p.vx *= .99; p.vy *= .99;
        p.x += p.vx + (Math.random() - .5) * .04; p.y += p.vy + (Math.random() - .5) * .04;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.globalAlpha = .9; ctx.fillRect(p.x, p.y, 2, 2);
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 11000) { ctx.globalAlpha = (1 - d / 11000) * .35; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    size(); frame();
    addEventListener('resize', () => { size(); if (reduce) frame(); });
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener('pointerleave', () => { mx = my = -999; });
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) frame(); });
    window.__fxRecolor = () => { color = getComputedStyle(document.documentElement).getPropertyValue('--a1').trim() || color; if (reduce) frame(); };
  }

  /* =========================================================
     Router
     ========================================================= */
  const VIEWS = ['home', 'topup', 'transaksi', 'promo', 'hadiahku'];
  const TITLES = { home: 'Beranda', topup: 'Top Up', transaksi: 'Transaksi', promo: 'Promo', hadiahku: 'Hadiahku' };
  function route() {
    const [name, arg] = (location.hash || '#home').slice(1).split('/');
    let v = VIEWS.includes(name) ? name : 'home';
    if (v === 'topup' && !GAMES[arg]) v = 'home';
    VIEWS.forEach(x => { $('#view-' + x).hidden = x !== v; });
    const navKey = v === 'topup' ? 'home' : v;
    $$('.nav a').forEach(a => a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = (v === 'topup' ? GAMES[arg].name + ' · ' : TITLES[v] + ' · ') + 'Hadiahku';
    if (v === 'topup') renderTopup(arg);
    if (v === 'home') { renderGames(); renderRecent(); }
    if (v === 'transaksi') renderTx();
    if (v === 'promo') renderPromo();
    if (v === 'hadiahku') renderRewards();
    window.scrollTo(0, 0);
  }

  /* =========================================================
     Home
     ========================================================= */
  let catFilter = 'all', query = '';
  function renderGames() {
    const q = query.trim().toLowerCase();
    const list = Object.keys(GAMES).filter(k => (catFilter === 'all' || GAMES[k].cat === catFilter) && (!q || GAMES[k].name.toLowerCase().includes(q)));
    $('#game-grid').innerHTML = list.map(k => {
      const g = GAMES[k];
      return `<a class="game-card" href="#topup/${k}" aria-label="Top up ${esc(g.name)}">
        <span class="tag">${esc(g.cat)}</span>
        <span class="thumb"><span class="mono">${g.mono}</span><img src="${g.img}" alt="" loading="lazy" onerror="this.remove()"></span>
        <span class="game-meta"><span class="game-name">${esc(g.name)}</span><span class="game-item">${esc(g.unit)}</span></span>
      </a>`;
    }).join('');
    $('#game-empty').hidden = list.length > 0;
  }

  // efek tilt + spotlight mengikuti pointer
  function bindTilt() {
    const grid = $('#game-grid'); const canHover = matchMedia('(hover: hover)').matches;
    grid.addEventListener('pointermove', e => {
      const card = e.target.closest('.game-card'); if (!card) return;
      const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      if (canHover) { card.style.setProperty('--ry', (x - .5) * 12 + 'deg'); card.style.setProperty('--rx', (.5 - y) * 12 + 'deg'); }
    });
    grid.addEventListener('pointerout', e => {
      const card = e.target.closest('.game-card'); if (!card) return;
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  }

  function txItemHTML(o, actions) {
    const acts = actions ? `<div class="tx-actions">
      <button class="btn btn-ghost btn-sm" type="button" data-act="detail" data-inv="${o.inv}">Detail</button>
      ${o.status === 'wait' ? `<button class="btn btn-sm" type="button" data-act="pay" data-inv="${o.inv}">Bayar (demo)</button><button class="btn btn-danger btn-sm" type="button" data-act="cancel" data-inv="${o.inv}">Batalkan</button>` : ''}
      ${o.status === 'ok' || o.status === 'bad' ? `<button class="btn btn-alt btn-sm" type="button" data-act="again" data-inv="${o.inv}">Beli Lagi</button>` : ''}
    </div>` : '';
    return `<li class="tx is-${o.status}">
      <span class="tx-name">${esc(o.pkgLabel)} · ${esc(o.gameName)}</span>
      <span class="tx-amount">${rp(o.total)}</span>
      <span class="tx-date">${esc(o.inv)} · ${fmtDate(o.created)}</span>
      <span class="tx-status"><span class="chip ${o.status}">${STATUS[o.status]}</span></span>
      ${acts}
    </li>`;
  }
  function renderRecent() {
    const box = $('#recent');
    if (!orders.length) { box.innerHTML = '<div class="empty">Belum ada transaksi.<br><button class="btn btn-sm" type="button" data-scroll="games">Top up sekarang</button></div>'; return; }
    box.innerHTML = '<ul class="tx-list">' + orders.slice(0, 4).map(o => txItemHTML(o, false)).join('') + '</ul>';
  }

  /* =========================================================
     Halaman top up
     ========================================================= */
  let S = null;
  function calc() {
    const g = GAMES[S.game]; const p = g.packs.find(x => x.id === S.pkg);
    const sub = p ? basePrice(p) : 0;
    const v = S.voucher ? checkVoucher(S.voucher, sub) : { ok: false, msg: '' };
    const disc = v.ok ? v.discount : 0; const after = Math.max(0, sub - disc);
    const m = PAYS.find(x => x.id === S.pay);
    const fee = m && sub ? Math.ceil(m.pct ? after * m.pct / 100 : m.flat) : 0;
    return { p, sub, disc, fee, total: after + fee, v, m };
  }
  function fieldHTML(key, f, extra) {
    if (f.type === 'select') {
      return `<div class="field" id="fld-${key}"><label for="f-${key}">${esc(f.label)}</label>
        <select id="f-${key}">${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select><span class="hint">Opsional</span></div>`;
    }
    return `<div class="field" id="fld-${key}"><label for="f-${key}">${esc(f.label)}</label>
      <input type="text" id="f-${key}" ${f.num ? 'inputmode="numeric"' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(f.ph)}" maxlength="24">
      <span class="hint" id="h-${key}">${esc(f.hint)}</span></div>`;
  }

  function renderTopup(key) {
    const g = GAMES[key];
    S = { game: key, id: '', zone: g.zone && g.zone.type === 'select' ? g.zone.options[0] : '', nick: '', pkg: null, pay: last.pay, contact: last.contact || '', voucher: '' };
    const groups = [...new Set(PAYS.map(p => p.grp))];
    const myV = owned.map(v => `<button class="chip-btn" type="button" data-act="usev" data-code="${esc(v.code)}">${esc(v.code)}</button>`).join('');
    $('#topup-root').innerHTML = `
    <a class="back" href="#home">◂ Kembali</a>
    <div class="tu-layout">
      <div class="tu-main">
        <section class="panel tu-hero">
          <span class="thumb"><span class="mono">${g.mono}</span><img src="${g.img}" alt="" onerror="this.remove()"></span>
          <div><span class="tag">${esc(g.cat)}</span><h1>${esc(g.name)}</h1><p class="sub">Top up ${esc(g.unit)} · proses otomatis</p></div>
        </section>

        <section class="panel step" id="step-1" aria-labelledby="s1">
          <div class="step-head"><span class="step-num">1</span><h2 class="title" id="s1">Data Akun</h2></div>
          <div class="row-2">
            ${fieldHTML('id', g.id)}
            ${g.zone ? fieldHTML('zone', g.zone) : ''}
          </div>
          <div style="margin-top:.8rem"><button class="btn btn-ghost btn-sm" type="button" id="btn-cek" disabled>Cek ID (simulasi)</button></div>
          <div class="nick" id="nick" hidden></div>
        </section>

        <section class="panel step" id="step-2" aria-labelledby="s2">
          <div class="step-head"><span class="step-num">2</span><h2 class="title" id="s2">Pilih Nominal</h2></div>
          <div class="pack-grid" role="radiogroup" aria-label="Pilih nominal">
            ${g.packs.map(p => {
      const f = FLASH[p.id];
      return `<button class="pack" type="button" role="radio" aria-checked="false" data-pack="${p.id}">
                ${f ? `<span class="badge">-${f}%</span>` : (p.tag ? `<span class="badge alt">${esc(p.tag)}</span>` : '')}
                <span class="pack-name">${esc(p.label)}</span>
                ${f ? `<span class="old">${rp(p.price)}</span>` : ''}
                <span class="pack-price">${rp(basePrice(p))}</span></button>`;
    }).join('')}
          </div>
        </section>

        <section class="panel step" id="step-3" aria-labelledby="s3">
          <div class="step-head"><span class="step-num">3</span><h2 class="title" id="s3">Metode Pembayaran</h2></div>
          <div role="radiogroup" aria-label="Metode pembayaran">
            ${groups.map(gr => `<h3 class="pay-group-title">${gr}</h3><div class="pay-grid">${PAYS.filter(p => p.grp === gr).map(p =>
      `<button class="pay" type="button" role="radio" aria-checked="false" data-pay="${p.id}"><span class="pay-ico">${p.ico}</span><span><b>${p.name}</b><small>${p.pct ? 'Biaya ' + p.pct + '%' : 'Biaya ' + rp(p.flat)}</small></span></button>`).join('')}</div>`).join('')}
          </div>
        </section>

        <section class="panel step" id="step-4" aria-labelledby="s4">
          <div class="step-head"><span class="step-num">4</span><h2 class="title" id="s4">Kontak &amp; Voucher</h2></div>
          <div class="field" id="fld-wa"><label for="f-wa">No. WhatsApp</label>
            <input type="tel" id="f-wa" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" maxlength="16">
            <span class="hint" id="h-wa">Untuk bukti transaksi</span></div>
          <div class="field" style="margin-top:1rem"><label for="f-v">Kode Voucher</label>
            <div class="vouch-row"><input type="text" id="f-v" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Masukkan kode" maxlength="20">
            <button class="btn btn-ghost" type="button" id="btn-v">Pakai</button></div></div>
          <div class="vmsg" id="vmsg" role="status"></div>
          <div class="vchips">${['CYBER10', 'HEMAT5K', 'NEWGAMER'].map(c => `<button class="chip-btn" type="button" data-act="usev" data-code="${c}">${c}</button>`).join('')}${myV}</div>
        </section>
      </div>

      <aside class="tu-side"><div class="panel summary" aria-live="polite">
        <h2>Ringkasan</h2>
        <div class="sum-row"><span>Game</span><span>${esc(g.name)}</span></div>
        <div class="sum-row"><span>Akun</span><span id="s-akun">-</span></div>
        <div class="sum-row"><span>Item</span><span id="s-item">-</span></div>
        <div class="sum-row"><span>Harga</span><span id="s-sub">Rp0</span></div>
        <div class="sum-row disc" id="s-discrow" hidden><span>Diskon voucher</span><span id="s-disc">-</span></div>
        <div class="sum-row"><span>Biaya</span><span id="s-fee">Rp0</span></div>
        <div class="sum-row"><span>Pembayaran</span><span id="s-pay">-</span></div>
        <div class="sum-total"><span>Total</span><b id="s-total">Rp0</b></div>
        <button class="btn btn-block" type="button" id="btn-buy" data-act="buy">Beli Sekarang</button>
        <p class="missing" id="s-missing"></p>
      </div></aside>
    </div>
    <div class="checkout-bar"><div><small>Total</small><b id="bar-total">Rp0</b></div><button class="btn" type="button" data-act="buy">Beli</button></div>`;

    $('#f-wa').value = S.contact;
    if (S.pay) selectPay(S.pay, true);
    bindTopup(); validateAll(); updateSummary();
  }

  function setField(id, state, msg) {
    const wrap = $('#fld-' + id); if (!wrap) return;
    wrap.classList.toggle('is-ok', state === 'ok'); wrap.classList.toggle('is-err', state === 'err');
    const h = $('#h-' + id); if (h && msg !== undefined) h.textContent = msg;
  }
  function validateAll() {
    const g = GAMES[S.game];
    if (S.id === '') setField('id', '', g.id.hint);
    else if (g.id.re.test(S.id)) setField('id', 'ok', 'Format ID benar');
    else setField('id', 'err', 'Format salah: ' + g.id.hint);
    if (g.zone && g.zone.type !== 'select') {
      if (S.zone === '') setField('zone', '', g.zone.hint);
      else if (g.zone.re.test(S.zone)) setField('zone', 'ok', 'Format benar');
      else setField('zone', 'err', 'Format salah: ' + g.zone.hint);
    }
    const waOk = waValid(S.contact);
    if (S.contact === '') setField('wa', '', 'Untuk bukti transaksi');
    else setField('wa', waOk ? 'ok' : 'err', waOk ? 'Nomor valid' : 'Contoh: 081234567890');
    const btn = $('#btn-cek'); if (btn) btn.disabled = !accountValid();
  }
  const waValid = v => /^(\+?62|0)8\d{7,12}$/.test(String(v).replace(/[\s-]/g, ''));
  function accountValid() {
    const g = GAMES[S.game];
    if (!g.id.re.test(S.id)) return false;
    if (g.zone && g.zone.type !== 'select' && !g.zone.re.test(S.zone)) return false;
    return true;
  }
  function selectPay(id, silent) {
    S.pay = id;
    $$('.pay').forEach(b => b.setAttribute('aria-checked', String(b.dataset.pay === id)));
    if (!silent) updateSummary();
  }
  function selectPack(id) {
    S.pkg = id;
    $$('.pack').forEach(b => b.setAttribute('aria-checked', String(b.dataset.pack === id)));
    updateSummary();
  }
  function missingList() {
    const m = [];
    if (!accountValid()) m.push({ t: 'ID akun', s: 'step-1' });
    if (!S.pkg) m.push({ t: 'nominal', s: 'step-2' });
    if (!S.pay) m.push({ t: 'metode bayar', s: 'step-3' });
    if (!waValid(S.contact)) m.push({ t: 'No. WhatsApp', s: 'step-4' });
    return m;
  }
  function updateSummary() {
    if (!S) return;
    const c = calc(); const g = GAMES[S.game];
    const akun = accountValid() ? (S.id + (S.zone && g.zone && g.zone.type !== 'select' ? ' (' + S.zone + ')' : (g.zone && g.zone.type === 'select' ? ' · ' + S.zone : ''))) : '-';
    $('#s-akun').textContent = akun;
    $('#s-item').textContent = c.p ? c.p.label : '-';
    $('#s-sub').textContent = rp(c.sub);
    $('#s-discrow').hidden = !c.disc; $('#s-disc').textContent = '-' + rp(c.disc);
    $('#s-fee').textContent = rp(c.fee);
    $('#s-pay').textContent = c.m ? c.m.name : '-';
    $('#s-total').textContent = rp(c.total); $('#bar-total').textContent = rp(c.total);
    const vm = $('#vmsg');
    if (S.voucher) { vm.textContent = c.v.msg; vm.className = 'vmsg ' + (c.v.ok ? 'ok' : 'err'); } else { vm.textContent = ''; vm.className = 'vmsg'; }
    const miss = missingList();
    $('#s-missing').textContent = miss.length ? 'Lengkapi: ' + miss.map(x => x.t).join(', ') : '';
    $$('.step').forEach((el, i) => {
      const done = [accountValid(), !!S.pkg, !!S.pay, waValid(S.contact)][i]; el.classList.toggle('done', !!done);
    });
  }
  function bindTopup() {
    $('#f-id').addEventListener('input', e => { S.id = e.target.value.trim(); S.nick = ''; $('#nick').hidden = true; validateAll(); updateSummary(); });
    const z = $('#f-zone');
    if (z) z.addEventListener('input', e => { S.zone = e.target.value.trim(); S.nick = ''; $('#nick').hidden = true; validateAll(); updateSummary(); });
    $('#f-wa').addEventListener('input', e => { S.contact = e.target.value.trim(); validateAll(); updateSummary(); });
    $('#btn-cek').addEventListener('click', e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Memeriksa…';
      setTimeout(() => {
        const words = ['Neon', 'Cyber', 'Ghost', 'Pixel', 'Nova', 'Glitch', 'Byte', 'Volt'], animals = ['Wolf', 'Fox', 'Raven', 'Tiger', 'Viper', 'Hawk', 'Lynx', 'Cobra'];
        let h = 0; for (const ch of S.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        S.nick = words[h % 8] + animals[(h >> 3) % 8] + String(h % 100);
        const n = $('#nick'); n.hidden = false; n.textContent = '✔ Nickname: ' + S.nick + ' (simulasi)';
        b.textContent = 'Cek ID (simulasi)'; validateAll();
      }, 700);
    });
    $('#btn-v').addEventListener('click', () => { S.voucher = $('#f-v').value.trim().toUpperCase(); updateSummary(); });
    $('#f-v').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); S.voucher = e.target.value.trim().toUpperCase(); updateSummary(); } });
  }

  function buyClick() {
    const miss = missingList();
    if (miss.length) {
      toast('Lengkapi dulu: ' + miss[0].t, 'bad');
      const el = $('#' + miss[0].s); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const c = calc(); const g = GAMES[S.game];
    openDlg(`<h2>Konfirmasi Pesanan</h2>
      <div class="kv">
        <div class="sum-row"><span>Game</span><span>${esc(g.name)}</span></div>
        <div class="sum-row"><span>Akun</span><span>${esc(S.id)}${S.zone ? ' · ' + esc(S.zone) : ''}</span></div>
        ${S.nick ? `<div class="sum-row"><span>Nickname</span><span>${esc(S.nick)}</span></div>` : ''}
        <div class="sum-row"><span>Item</span><span>${esc(c.p.label)}</span></div>
        <div class="sum-row"><span>Harga</span><span>${rp(c.sub)}</span></div>
        ${c.disc ? `<div class="sum-row disc"><span>Diskon</span><span>-${rp(c.disc)}</span></div>` : ''}
        <div class="sum-row"><span>Biaya</span><span>${rp(c.fee)}</span></div>
        <div class="sum-row"><span>Bayar via</span><span>${esc(c.m.name)}</span></div>
      </div>
      <div class="sum-total"><span>Total</span><b>${rp(c.total)}</b></div>
      ${S.nick ? '' : '<p class="note">Kamu belum mengecek ID. Pastikan ID benar, pesanan tidak bisa diubah.</p>'}
      <div class="dlg-actions"><button class="btn btn-ghost" type="button" data-act="close">Ubah</button><button class="btn" type="button" data-act="confirm">Buat Invoice</button></div>`);
  }
  function confirmOrder() {
    const c = calc(); const g = GAMES[S.game];
    if (missingList().length) return;
    const inv = 'HK' + Date.now().toString(36).toUpperCase().slice(-6) + rand(2);
    const now = Date.now();
    const o = {
      inv, game: S.game, gameName: g.name, pkg: c.p.id, pkgLabel: c.p.label, userId: S.id, zone: S.zone, nick: S.nick,
      pay: c.m.id, payName: c.m.name, subtotal: c.sub, discount: c.disc, fee: c.fee, total: c.total,
      voucher: c.disc ? S.voucher : '', contact: S.contact, status: 'wait', created: now, expire: now + INVOICE_TTL
    };
    if (o.voucher) { owned = owned.filter(v => v.code !== o.voucher); store.set('hk_vouchers', owned); }
    orders.unshift(o); saveOrders();
    last = { pay: S.pay, contact: S.contact }; store.set('hk_last', last);
    openInvoice(inv);
    toast('Invoice dibuat: ' + inv, 'ok');
  }

  /* =========================================================
     Dialog & invoice
     ========================================================= */
  const dlg = $('#dlg'); let curInv = null;
  function openDlg(html) {
    $('#dlg-body').innerHTML = html;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  }
  function closeDlg() { curInv = null; if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } }
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', () => { curInv = null; });

  const byInv = inv => orders.find(o => o.inv === inv);
  function payBoxHTML(o) {
    const m = PAYS.find(x => x.id === o.pay) || {};
    const digits = o.inv.replace(/\D/g, '').padEnd(8, '7').slice(0, 8) + String(o.total).slice(-4).padStart(4, '0');
    if (m.type === 'qris') return `<div class="pay-box"><div class="fake-qr" role="img" aria-label="Contoh QR demo"></div><b>QRIS DEMO</b><p class="note">Bukan kode QR sungguhan. Tekan “Simulasi Bayar”.</p></div>`;
    if (m.type === 'ewallet') return `<div class="pay-box"><b>${esc(o.payName)}</b><p class="note">Pada situs sungguhan, aplikasi akan terbuka untuk konfirmasi. Di demo, tekan “Simulasi Bayar”.</p></div>`;
    if (m.type === 'va') return `<div class="pay-box"><small class="note">Nomor VA (demo)</small><br><code>${m.code}${digits}</code></div>`;
    return `<div class="pay-box"><small class="note">Kode pembayaran (demo)</small><br><code>HK${digits}</code></div>`;
  }
  function invoiceHTML(o) {
    const left = o.expire - Date.now();
    return `<h2>Invoice <span class="mono">${esc(o.inv)}</span></h2>
      <div><span class="chip ${o.status}">${STATUS[o.status]}</span>
        ${o.status === 'wait' ? ` <span class="cd" id="inv-cd">Sisa ${mmss(left)}</span>` : ''}</div>
      ${o.status === 'ok' ? `<p class="big-ok">TOP UP BERHASIL ✔</p><p class="center-text sub">Poin diterima: +${o.points || Math.floor(o.total / 1000)}</p>` : ''}
      ${o.status === 'proc' ? '<p class="center-text sub">Pesanan sedang diproses…</p>' : ''}
      <div class="kv">
        <div class="sum-row"><span>Game</span><span>${esc(o.gameName)}</span></div>
        <div class="sum-row"><span>Akun</span><span>${esc(o.userId)}${o.zone ? ' · ' + esc(o.zone) : ''}</span></div>
        <div class="sum-row"><span>Item</span><span>${esc(o.pkgLabel)}</span></div>
        <div class="sum-row"><span>Harga</span><span>${rp(o.subtotal)}</span></div>
        ${o.discount ? `<div class="sum-row disc"><span>Diskon (${esc(o.voucher)})</span><span>-${rp(o.discount)}</span></div>` : ''}
        <div class="sum-row"><span>Biaya</span><span>${rp(o.fee)}</span></div>
        <div class="sum-row"><span>Dibuat</span><span>${fmtDate(o.created)}</span></div>
      </div>
      <div class="sum-total"><span>Total</span><b>${rp(o.total)}</b></div>
      ${o.status === 'wait' ? payBoxHTML(o) : ''}
      <div class="dlg-actions">
        ${o.status === 'wait' ? `<button class="btn" type="button" data-act="pay" data-inv="${o.inv}">Simulasi Bayar</button><button class="btn btn-danger" type="button" data-act="cancel" data-inv="${o.inv}">Batalkan</button>` : ''}
        <button class="btn btn-ghost" type="button" data-act="copyinv" data-inv="${o.inv}">Salin Invoice</button>
        <button class="btn btn-ghost" type="button" data-act="close">Tutup</button>
      </div>`;
  }
  function openInvoice(inv) {
    const o = byInv(inv); if (!o) return; curInv = inv; openDlg(invoiceHTML(o));
  }

  /* ---------- Status pesanan ---------- */
  function payOrder(inv) {
    const o = byInv(inv); if (!o || o.status !== 'wait') return;
    if (Date.now() > o.expire) { tick(); return; }
    o.status = 'proc'; o.procUntil = Date.now() + PROCESS_MS; saveOrders(); refreshAll();
  }
  function cancelOrder(inv) {
    const o = byInv(inv); if (!o || o.status !== 'wait') return;
    o.status = 'bad'; o.note = 'Dibatalkan pengguna'; saveOrders(); toast('Pesanan dibatalkan'); refreshAll();
  }
  function tick() {
    const now = Date.now(); let changed = false;
    for (const o of orders) {
      if (o.status === 'wait' && now > o.expire) { o.status = 'bad'; o.note = 'Kedaluwarsa'; changed = true; }
      if (o.status === 'proc' && now >= o.procUntil) {
        o.status = 'ok'; o.points = Math.floor(o.total / 1000); addPoints(o.points); changed = true;
        toast('Top up berhasil: ' + o.pkgLabel + ' (+' + o.points + ' poin)', 'ok');
      }
    }
    if (changed) { saveOrders(); refreshAll(); }
    else if (curInv && dlg.open) { const o = byInv(curInv), cd = $('#inv-cd'); if (o && cd && o.status === 'wait') cd.textContent = 'Sisa ' + mmss(o.expire - now); }
    // hitung mundur flash sale
    const end = new Date(); end.setHours(24, 0, 0, 0);
    $$('.js-flash-cd').forEach(el => { el.textContent = hhmmss(end - now); });
  }
  function refreshAll() {
    const v = (location.hash || '#home').slice(1).split('/')[0];
    if (v === 'transaksi') renderTx(); if (v === 'home' || v === '') renderRecent(); if (v === 'hadiahku') renderRewards();
    if (curInv && dlg.open) { const o = byInv(curInv); if (o) $('#dlg-body').innerHTML = invoiceHTML(o); }
  }

  /* =========================================================
     Transaksi
     ========================================================= */
  let stFilter = 'all';
  function renderTx() {
    const list = orders.filter(o => stFilter === 'all' || o.status === stFilter);
    $('#tx-list').innerHTML = list.length
      ? '<ul class="tx-list">' + list.map(o => txItemHTML(o, true)).join('') + '</ul>'
      : `<div class="empty">${orders.length ? 'Tidak ada transaksi dengan status ini.' : 'Belum ada transaksi.'}<br><a class="btn btn-sm" href="#home">Top up sekarang</a></div>`;
  }

  /* =========================================================
     Promo
     ========================================================= */
  function renderPromo() {
    $('#promo-flash').innerHTML = Object.keys(FLASH).map(id => {
      const f = findPack(id); if (!f) return ''; const g = GAMES[f.key];
      return `<div class="promo-card"><span class="badge">DISKON ${FLASH[id]}%</span>
        <h3>${esc(g.name)}</h3><p class="promo-amount">${esc(f.pack.label)}</p>
        <p class="old">${rp(f.pack.price)}</p><p class="new-price">${rp(basePrice(f.pack))}</p>
        <a class="btn" href="#topup/${f.key}" data-pickpack="${id}">Ambil Promo</a></div>`;
    }).join('');
    const rows = Object.entries(VOUCHERS).map(([c, v]) => ({ code: c, label: v.label }))
      .concat(owned.map(v => ({ code: v.code, label: v.label + ' · milikmu' })));
    $('#promo-vouchers').innerHTML = rows.map(v => `<div class="voucher"><code>${esc(v.code)}</code><small>${esc(v.label)}</small>
      <button class="btn btn-ghost btn-sm" type="button" data-act="copy" data-code="${esc(v.code)}">Salin Kode</button></div>`).join('');
  }

  /* =========================================================
     Hadiahku
     ========================================================= */
  const levelOf = x => { let l = LEVELS[0]; for (const it of LEVELS) if (x >= it.min) l = it; return l; };
  function effStreak() {
    if (!ci.last) return 0; if (ci.last === ymd()) return ci.streak;
    const y = new Date(); y.setDate(y.getDate() - 1); return ci.last === ymd(y) ? ci.streak : 0;
  }
  function renderRewards() {
    const name = user ? user.name : 'Tamu';
    $('#r-name').textContent = name; $('#r-avatar').textContent = name.charAt(0).toUpperCase();
    const lv = levelOf(xp); const idx = LEVELS.indexOf(lv); const nx = LEVELS[idx + 1];
    $('#r-level').textContent = lv.n; $('#r-points').textContent = points.toLocaleString('id-ID');
    const pct = nx ? Math.min(100, Math.round((xp - lv.min) / (nx.min - lv.min) * 100)) : 100;
    $('#r-bar').style.width = pct + '%'; $('#r-barwrap').setAttribute('aria-valuenow', pct);
    $('#r-next').textContent = nx ? (nx.min - xp) + ' poin lagi menuju level ' + nx.n : 'Level tertinggi tercapai!';
    // absen
    const st = effStreak(); const claimed = ci.last === ymd();
    const doneCount = claimed ? ((st - 1) % 7) + 1 : st % 7; const next = claimed ? -1 : st % 7;
    $('#checkin-grid').innerHTML = CHECKIN.map((p, i) => `<div class="day ${i < doneCount ? 'done' : ''} ${i === next ? 'next' : ''}">H${i + 1}<b>+${p}</b></div>`).join('');
    const b = $('#btn-checkin'); b.disabled = claimed; b.textContent = claimed ? 'Sudah absen hari ini ✔' : 'Absen Hari Ini';
    // spin
    const free = spinLast !== ymd();
    $('#spin-info').textContent = free ? 'Putaran gratis tersedia hari ini!' : 'Putaran berikutnya ' + SPIN_COST + ' poin.';
    $('#btn-spin').textContent = free ? 'Putar Gratis' : 'Putar (' + SPIN_COST + ' poin)';
    // tukar poin
    $('#redeem-list').innerHTML = REDEEM.map(r => {
      const d = REWARD_V[r.id];
      return `<div class="redeem"><div><b>${esc(d.label)}</b><br><span class="sub mono">${r.cost} poin</span></div>
        <button class="btn btn-sm" type="button" data-act="redeem" data-id="${r.id}" ${points < r.cost ? 'disabled' : ''}>Tukar</button></div>`;
    }).join('');
    $('#my-vouchers').innerHTML = owned.length ? owned.map(v => `<div class="voucher"><code>${esc(v.code)}</code><small>${esc(v.label)}</small>
      <button class="btn btn-ghost btn-sm" type="button" data-act="copy" data-code="${esc(v.code)}">Salin Kode</button></div>`).join('')
      : '<div class="empty" style="grid-column:1/-1">Belum punya voucher. Tukar poin atau menangkan dari Lucky Spin.</div>';
    drawWheel();
  }
  function giveVoucher(kind) {
    const d = REWARD_V[kind]; const v = Object.assign({ code: 'RWD-' + rand(5) }, d);
    owned.push(v); store.set('hk_vouchers', owned); return v;
  }
  function drawWheel() {
    const c = $('#wheel'); if (!c) return; const x = c.getContext('2d'); const R = c.width / 2;
    const css = getComputedStyle(document.documentElement); const c1 = css.getPropertyValue('--a1').trim(), c2 = css.getPropertyValue('--a2').trim();
    x.clearRect(0, 0, c.width, c.height); const n = PRIZES.length, a = 2 * Math.PI / n;
    PRIZES.forEach((p, i) => {
      x.beginPath(); x.moveTo(R, R); x.arc(R, R, R - 6, -Math.PI / 2 + i * a, -Math.PI / 2 + (i + 1) * a); x.closePath();
      x.fillStyle = i % 2 ? '#15152e' : '#0a0a1a'; x.fill(); x.strokeStyle = c1; x.lineWidth = 2; x.stroke();
      x.save(); x.translate(R, R); x.rotate(-Math.PI / 2 + i * a + a / 2);
      x.fillStyle = (p.pts >= 50 || p.v) ? c2 : '#e8f6ff'; x.font = '700 24px Rajdhani, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle';
      x.fillText(p.t, R - 28, 0); x.restore();
    });
    x.beginPath(); x.arc(R, R, 26, 0, 7); x.fillStyle = '#05050c'; x.fill(); x.strokeStyle = c2; x.lineWidth = 3; x.stroke();
  }
  let wheelDeg = 0, spinning = false;
  function spin() {
    if (spinning) return;
    const free = spinLast !== ymd();
    if (!free && points < SPIN_COST) return toast('Poin tidak cukup untuk memutar.', 'bad');
    spinning = true; $('#btn-spin').disabled = true; $('#spin-result').textContent = '';
    if (free) { spinLast = ymd(); store.set('hk_spin', spinLast); } else { points -= SPIN_COST; savePoints(); }
    let r = Math.random() * PRIZES.reduce((s, p) => s + p.w, 0), idx = 0;
    for (; idx < PRIZES.length; idx++) { r -= PRIZES[idx].w; if (r < 0) break; }
    idx = Math.min(idx, PRIZES.length - 1);
    const seg = 360 / PRIZES.length;
    wheelDeg = wheelDeg - (wheelDeg % 360) + 360 * 6 + (360 - (idx * seg + seg / 2));
    $('#wheel').style.transform = `rotate(${wheelDeg}deg)`;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      const p = PRIZES[idx]; let msg;
      if (p.pts) { addPoints(p.pts); msg = 'Kamu dapat ' + p.t + '!'; }
      else if (p.v) { const v = giveVoucher(p.v); msg = 'Kamu dapat voucher ' + v.code + '!'; }
      else msg = 'Belum beruntung, coba lagi!';
      $('#spin-result').textContent = msg; toast(msg, p.pts || p.v ? 'ok' : '');
      spinning = false; $('#btn-spin').disabled = false; renderRewards();
    }, reduce ? 50 : 4400);
  }

  /* =========================================================
     Login & pencarian & aksen
     ========================================================= */
  function updateUserBtn() { $('#masuk').textContent = user ? user.name : 'Masuk'; }
  function openLogin() {
    if (user) {
      openDlg(`<h2>Akun</h2><p>Masuk sebagai <b>${esc(user.name)}</b>.</p>
        <div class="dlg-actions"><button class="btn btn-ghost" type="button" data-act="close">Tutup</button><button class="btn btn-danger" type="button" data-act="logout">Keluar</button></div>`);
      return;
    }
    openDlg(`<h2>Masuk</h2><p class="sub">Demo: cukup isi nama panggilan, tanpa kata sandi.</p>
      <form id="login-form" class="field"><label for="f-name">Nama Panggilan</label>
        <input type="text" id="f-name" maxlength="16" autocomplete="nickname" placeholder="Contoh: NeonWolf" required>
        <div class="dlg-actions" style="margin-top:.8rem"><button class="btn btn-ghost" type="button" data-act="close">Batal</button><button class="btn" type="submit">Masuk</button></div></form>`);
    setTimeout(() => { const f = $('#f-name'); if (f) f.focus(); }, 50);
  }
  function doSearch(q) {
    const box = $('#hasil'); q = q.trim().toLowerCase(); query = q;
    if (!$('#view-home').hidden) renderGames();
    if (!q) { box.hidden = true; return; }
    const gs = Object.keys(GAMES).filter(k => GAMES[k].name.toLowerCase().includes(q));
    const os = orders.filter(o => o.inv.toLowerCase().includes(q) || o.gameName.toLowerCase().includes(q) || o.pkgLabel.toLowerCase().includes(q)).slice(0, 4);
    let h = gs.map(k => `<a href="#topup/${k}">${esc(GAMES[k].name)}<small>GAME</small></a>`).join('')
      + os.map(o => `<a href="#transaksi" data-inv="${o.inv}">${esc(o.pkgLabel)}<small>${esc(o.inv)}</small></a>`).join('');
    box.innerHTML = h || '<p>Tidak ada hasil.</p>'; box.hidden = false;
  }
  const ACCENTS = ['cyan', 'magenta', 'yellow', 'green'];
  function setAccent(a) {
    document.documentElement.dataset.accent = a; store.set('hk_accent', a);
    if (window.__fxRecolor) window.__fxRecolor(); if (!$('#view-hadiahku').hidden) drawWheel();
  }

  /* =========================================================
     Event global
     ========================================================= */
  document.addEventListener('click', e => {
    const sc = e.target.closest('[data-scroll]');
    if (sc) { if (location.hash && location.hash !== '#home') { location.hash = '#home'; setTimeout(() => $('#' + sc.dataset.scroll).scrollIntoView({ behavior: 'smooth' }), 60); } else $('#' + sc.dataset.scroll).scrollIntoView({ behavior: 'smooth' }); return; }
    const cat = e.target.closest('[data-cat]'); if (cat) { catFilter = cat.dataset.cat; $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(b === cat))); renderGames(); return; }
    const st = e.target.closest('[data-st]'); if (st) { stFilter = st.dataset.st; $$('[data-st]').forEach(b => b.setAttribute('aria-pressed', String(b === st))); renderTx(); return; }
    const pk = e.target.closest('[data-pack]'); if (pk && S) { selectPack(pk.dataset.pack); return; }
    const py = e.target.closest('[data-pay]'); if (py && S) { selectPay(py.dataset.pay); return; }
    const pp = e.target.closest('[data-pickpack]'); if (pp) { window.__pick = pp.dataset.pickpack; }
    const a = e.target.closest('[data-act]');
    if (!a) { if (!e.target.closest('.search')) $('#hasil').hidden = true; return; }
    const inv = a.dataset.inv;
    switch (a.dataset.act) {
      case 'close': closeDlg(); break;
      case 'buy': buyClick(); break;
      case 'confirm': confirmOrder(); break;
      case 'detail': openInvoice(inv); break;
      case 'pay': payOrder(inv); break;
      case 'cancel': cancelOrder(inv); break;
      case 'copyinv': copy(inv); break;
      case 'copy': copy(a.dataset.code); break;
      case 'again': { const o = byInv(inv); if (o) { window.__pick = o.pkg; location.hash = '#topup/' + o.game; } break; }
      case 'usev': if (S) { S.voucher = a.dataset.code; $('#f-v').value = a.dataset.code; updateSummary(); } break;
      case 'redeem': {
        const r = REDEEM.find(x => x.id === a.dataset.id); if (!r || points < r.cost) break;
        points -= r.cost; savePoints(); const v = giveVoucher(r.id); toast('Voucher ' + v.code + ' didapat!', 'ok'); renderRewards(); break;
      }
      case 'logout': user = null; store.set('hk_user', null); updateUserBtn(); closeDlg(); toast('Kamu sudah keluar'); if (!$('#view-hadiahku').hidden) renderRewards(); break;
    }
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'login-form') {
      e.preventDefault(); const n = $('#f-name').value.trim().slice(0, 16);
      if (!n) return; user = { name: n }; store.set('hk_user', user); updateUserBtn(); closeDlg(); toast('Halo, ' + n + '!', 'ok');
      if (!$('#view-hadiahku').hidden) renderRewards();
    }
    if (e.target.id === 'form-invoice') {
      e.preventDefault(); const code = $('#inv-input').value.trim().toUpperCase(); const o = byInv(code);
      if (o) openInvoice(code); else toast('Invoice tidak ditemukan di perangkat ini.', 'bad');
    }
  });
  $('#masuk').addEventListener('click', openLogin);
  $('#aksen').addEventListener('click', () => { const cur = document.documentElement.dataset.accent || 'cyan'; setAccent(ACCENTS[(ACCENTS.indexOf(cur) + 1) % ACCENTS.length]); });
  $('#cari').addEventListener('input', e => doSearch(e.target.value));
  $('#cari').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; doSearch(''); } });
  $('#hasil').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { $('#hasil').hidden = true; $('#cari').value = ''; query = ''; if (a.dataset.inv) setTimeout(() => openInvoice(a.dataset.inv), 50); } });
  $('#btn-checkin').addEventListener('click', () => {
    if (ci.last === ymd()) return; const s = effStreak(); const p = CHECKIN[s % 7];
    ci = { last: ymd(), streak: s + 1 }; store.set('hk_ci', ci); addPoints(p); toast('Absen berhasil: +' + p + ' poin', 'ok'); renderRewards();
  });
  $('#btn-spin').addEventListener('click', spin);
  addEventListener('hashchange', () => { route(); if (window.__pick && S) { const p = window.__pick; window.__pick = null; if (GAMES[S.game].packs.some(x => x.id === p)) selectPack(p); } });
  addEventListener('storage', () => { orders = store.get('hk_orders', orders); refreshAll(); });

  /* ---------- Mulai ---------- */
  setAccent(store.get('hk_accent', 'cyan'));
  updateUserBtn(); bindTilt(); startFx(); route(); tick();
  setInterval(tick, 1000);
})();
