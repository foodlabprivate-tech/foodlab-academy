// Новогоднее оформление академии: гирлянда, салют и поздравление.
// Без религиозных символов (ни рождественских, ни балийских храмовых) —
// только огни, салют и конфетти, как на балийском празднике Нового года.
// Включается само с 15 декабря по 15 января, потом исчезает без правок.
// Проверка в другое время: добавить к адресу ?ny=1, выключить: ?ny=0.
(function () {
  if (window.FL_NY) return;
  window.FL_NY = true;

  var q = location.search;
  var now = new Date();
  var force = /[?&]ny=1/.test(q);
  if (/[?&]ny=0/.test(q)) return;
  var y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  var season = (m === 11 && d >= 15) || (m === 0 && d <= 15);
  if (!season && !force) return;

  // Год, который встречаем: в декабре — следующий, в январе — текущий
  var NY = m === 11 ? y + 1 : y;
  if (!season) NY = y + 1;
  // Полночь по Бали (WITA, UTC+8)
  var TARGET = Date.UTC(NY, 0, 1, 0, 0, 0) - 8 * 3600 * 1000;

  var lang = 'ru';
  try { lang = localStorage.getItem('foodlab-lang') || 'ru'; } catch (e) {}
  if (lang !== 'id' && lang !== 'en') lang = 'ru';

  var T = {
    ru: { hi: 'С Новым ' + NY + ' годом!', left: 'До Нового года (по Бали):', d: 'дн', thanks: 'Спасибо команде за ' + (NY - 1) + ' год! 🧡', after: 'Пусть год будет вкусным, спокойным и удачным!', fire: 'Салют', hide: 'Свернуть' },
    id: { hi: 'Selamat Tahun Baru ' + NY + '!', left: 'Menuju Tahun Baru (WITA):', d: 'hari', thanks: 'Terima kasih, tim, untuk tahun ' + (NY - 1) + '! 🧡', after: 'Semoga tahun ini lancar, sehat, dan penuh rezeki!', fire: 'Kembang api', hide: 'Tutup' },
    en: { hi: 'Happy New Year ' + NY + '!', left: 'New Year in (Bali time):', d: 'd', thanks: 'Thank you, team, for ' + (NY - 1) + '! 🧡', after: 'Wishing everyone a tasty, calm and lucky year!', fire: 'Fireworks', hide: 'Close' }
  }[lang];

  var COLORS = ['#F5B83D', '#FF6B5B', '#22B8B0', '#8BC34A', '#4FA3E0', '#F27BB5', '#FFD84D'];
  var calm = false;
  try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var CSS = '' +
    '.flny-garland{position:fixed;left:0;right:0;top:0;height:30px;z-index:2147483000;pointer-events:none}' +
    '.flny-garland svg{display:block;width:100%;height:30px}' +
    '.flny-bulb{animation:flnyTw 2.4s ease-in-out infinite}' +
    '@keyframes flnyTw{0%,100%{opacity:1}50%{opacity:.35}}' +
    '.flny-card{position:fixed;right:16px;bottom:16px;z-index:2147483001;width:290px;max-width:calc(100vw - 32px);' +
      'background:linear-gradient(135deg,#13263F 0%,#1E3E66 60%,#2A4F7E 100%);color:#fff;border-radius:20px;' +
      'padding:16px 16px 14px;box-shadow:0 18px 40px rgba(19,38,63,.35);font-family:"Nunito","Onest",sans-serif;' +
      'overflow:hidden;animation:flnyIn .5s cubic-bezier(.2,.9,.3,1.2)}' +
    '@keyframes flnyIn{from{transform:translateY(30px) scale(.95);opacity:0}to{transform:none;opacity:1}}' +
    '.flny-card .h{display:flex;align-items:center;gap:8px;margin:0 26px 6px 0}' +
    '.flny-card .t{font-size:21px;font-weight:900;line-height:1.15;' +
      'background:linear-gradient(90deg,#FFD84D,#FFB36B,#FF8FB1);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.flny-card .s{font-family:"Onest",sans-serif;font-size:12.5px;opacity:.85;margin-bottom:4px}' +
    '.flny-card .c{font-family:"IBM Plex Mono",monospace;font-size:22px;font-weight:600;letter-spacing:.02em;margin-bottom:8px;color:#FFE6A3}' +
    '.flny-card .w{font-family:"Onest",sans-serif;font-size:13px;line-height:1.4;margin-bottom:12px}' +
    '.flny-card .b{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:8px 14px;' +
      'background:#F5B83D;color:#13263F;font:800 13px "Nunito",sans-serif;cursor:pointer}' +
    '.flny-card .x{position:absolute;top:10px;right:10px;width:28px;height:28px;border:0;border-radius:50%;' +
      'background:rgba(255,255,255,.14);color:#fff;font-size:16px;line-height:28px;cursor:pointer;padding:0}' +
    '.flny-card .dots{position:absolute;right:-20px;bottom:-20px;width:120px;height:120px;opacity:.25;pointer-events:none}' +
    '.flny-pill{position:fixed;right:16px;bottom:16px;z-index:2147483001;width:46px;height:46px;border-radius:50%;border:0;' +
      'background:linear-gradient(135deg,#13263F,#2A4F7E);box-shadow:0 8px 20px rgba(19,38,63,.3);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}' +
    '.flny-canvas{position:fixed;inset:0;z-index:2147482999;pointer-events:none}' +
    '@media (max-width:520px){.flny-card{right:10px;left:10px;bottom:10px;width:auto;padding:13px 14px 12px}.flny-card .t{font-size:18px}.flny-card .c{font-size:19px;margin-bottom:6px}.flny-card .w{font-size:12.5px;margin-bottom:9px}.flny-pill{right:10px;bottom:10px}}';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    e.setAttribute('data-fl-keep', '1');
    e.setAttribute('translate', 'no');
    return e;
  }

  // ---------- Гирлянда ----------
  function garland() {
    var w = Math.max(window.innerWidth, 320);
    var n = Math.round(w / 46);
    var step = w / n;
    var path = 'M0 4';
    var bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * step, x1 = x0 + step;
      path += ' Q' + (x0 + step / 2).toFixed(1) + ' 20 ' + x1.toFixed(1) + ' 4';
      var bx = x0 + step / 2, by = 12;
      var col = COLORS[i % COLORS.length];
      var delay = ((i * 0.37) % 2.4).toFixed(2);
      bulbs += '<rect x="' + (bx - 2.5).toFixed(1) + '" y="' + (by - 2) + '" width="5" height="4" rx="1" fill="#5B6E86"/>' +
        '<ellipse class="flny-bulb" style="animation-delay:' + delay + 's" cx="' + bx.toFixed(1) + '" cy="' + (by + 7) +
        '" rx="4.5" ry="6.5" fill="' + col + '"/>';
    }
    var g = el('div', 'flny-garland',
      '<svg viewBox="0 0 ' + w + ' 30" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + path + '" stroke="#4A5D75" stroke-width="1.3" fill="none"/>' + bulbs + '</svg>');
    return g;
  }

  // ---------- Салют и конфетти ----------
  var cv, ctx, parts = [], running = false;
  function canvas() {
    if (cv) return;
    cv = el('canvas', 'flny-canvas');
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    size();
    window.addEventListener('resize', size);
  }
  function size() {
    if (!cv) return;
    var r = window.devicePixelRatio || 1;
    cv.width = innerWidth * r; cv.height = innerHeight * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  function burst(x, y) {
    var col = COLORS[Math.floor(Math.random() * COLORS.length)];
    var col2 = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (var i = 0; i < 60; i++) {
      var a = Math.PI * 2 * i / 60, s = 2 + Math.random() * 3.5;
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: i % 3 ? col : col2, r: 2.2, k: 'spark' });
    }
  }
  function confetti() {
    for (var i = 0; i < 90; i++) {
      parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - .5) * 1.5,
        vy: 2 + Math.random() * 2.5, life: 1, c: COLORS[i % COLORS.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, k: 'paper' });
    }
  }
  function show() {
    if (calm) return;
    canvas();
    var W = innerWidth, H = innerHeight, k = 0;
    var shots = setInterval(function () {
      burst(W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.35));
      if (++k >= 6) clearInterval(shots);
    }, 380);
    confetti();
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.k === 'spark') { p.vy += 0.05; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.013; }
      else { p.rot += 0.12; p.vx += Math.sin(p.rot) * 0.05; if (p.y > innerHeight + 20) p.life = 0; }
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.c;
      if (p.k === 'spark') { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  // ---------- Поздравление ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function left() {
    var ms = TARGET - Date.now();
    if (ms <= 0) return null;
    var s = Math.floor(ms / 1000);
    var dd = Math.floor(s / 86400); s -= dd * 86400;
    return (dd ? dd + ' ' + T.d + ' ' : '') + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }

  // Значок салюта (рисунок, а не эмодзи — одинаково виден на всех телефонах)
  function fw(size) {
    var r = '';
    for (var i = 0; i < 12; i++) {
      var a = Math.PI * 2 * i / 12, c = COLORS[i % COLORS.length];
      r += '<line x1="' + (12 + Math.cos(a) * 4).toFixed(1) + '" y1="' + (12 + Math.sin(a) * 4).toFixed(1) +
        '" x2="' + (12 + Math.cos(a) * 10).toFixed(1) + '" y2="' + (12 + Math.sin(a) * 10).toFixed(1) +
        '" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-4px">' + r +
      '<circle cx="12" cy="12" r="2" fill="#FFD84D"/></svg>';
  }

  var card, pill, timer;
  function openCard() {
    if (pill) { pill.remove(); pill = null; }
    var l = left();
    card = el('div', 'flny-card',
      '<svg class="dots" viewBox="0 0 100 100" aria-hidden="true">' +
        '<g stroke="#FFD84D" stroke-width="2" stroke-linecap="round">' +
        '<path d="M50 50 L50 10"/><path d="M50 50 L85 30"/><path d="M50 50 L90 65"/><path d="M50 50 L65 90"/>' +
        '<path d="M50 50 L30 88"/><path d="M50 50 L12 65"/><path d="M50 50 L15 30"/><path d="M50 50 L32 12"/></g></svg>' +
      '<button class="x" aria-label="' + T.hide + '" title="' + T.hide + '">×</button>' +
      '<div class="h">' + fw(30) + '<div class="t">' + T.hi + '</div></div>' +
      (l ? '<div class="s">' + T.left + '</div><div class="c">' + l + '</div>' : '') +
      '<div class="w">' + T.thanks + '<br>' + T.after + '</div>' +
      '<button class="b">' + fw(16) + ' ' + T.fire + '</button>');
    document.body.appendChild(card);
    card.querySelector('.x').onclick = closeCard;
    card.querySelector('.b').onclick = show;
    var c = card.querySelector('.c');
    clearInterval(timer);
    if (c) timer = setInterval(function () {
      var v = left();
      if (v) c.textContent = v;
      else { clearInterval(timer); closeCard(true); openCard(); show(); }
    }, 1000);
  }
  function closeCard(silent) {
    clearInterval(timer);
    if (card) { card.remove(); card = null; }
    if (silent !== true) { try { localStorage.setItem('fl-ny-seen', today()); } catch (e) {} }
    pill = el('button', 'flny-pill', fw(28));
    pill.title = T.hi;
    pill.setAttribute('aria-label', T.hi);
    pill.onclick = function () { openCard(); show(); };
    document.body.appendChild(pill);
  }
  function today() { return now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate(); }

  function boot() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    document.body.appendChild(garland());
    var rs;
    window.addEventListener('resize', function () {
      clearTimeout(rs);
      rs = setTimeout(function () {
        var old = document.querySelector('.flny-garland');
        if (old) old.replaceWith(garland());
      }, 200);
    });
    // Открытка и салют — один раз в день; дальше маленькая кнопка в углу
    var seen = '';
    try { seen = localStorage.getItem('fl-ny-seen') || ''; } catch (e) {}
    if (seen !== today()) { openCard(); setTimeout(show, 600); }
    else closeCard(true);
  }

  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
