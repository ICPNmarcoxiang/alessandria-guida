(function () {
  'use strict';
  var RATE = 60; // EGP per 1 €
  var DAY = '2026-12-24';
  // [id pagina, inizio, fine, nome breve]
  var PLAN = [
    ['t0', '08:00', '09:00', 'Porto, allo sbarco'], ['t1', '09:00', '10:00', 'Catacombe'],
    ['t2', '10:00', '12:00', 'Biblioteca'], ['w1', '12:00', '12:30', 'Passeggiata sulla Corniche'],
    ['t3', '12:30', '13:00', 'Caffè e kebda'], ['t5', '13:00', '13:20', 'Dolci'],
    ['t6', '13:20', '14:00', 'Moschea'], ['t7', '14:00', '15:00', 'Pranzo'],
    ['w2', '15:00', '15:20', 'Anfushi → Qaitbay'], ['t8', '15:20', '16:30', 'Qaitbay'],
    ['t9', '16:30', '17:20', 'Corniche e tramonto'], ['t10', '17:20', '18:30', 'Mercati di Mansheya'],
    ['fine', '18:30', '19:00', 'Rientro a bordo']
  ];
  var LABEL = { t0: '0', t1: '1', t2: '2', w1: '🚶', t3: '3-4', t5: '5', t6: '6', t7: '7', w2: '🚶', t8: '8', t9: '9', t10: '10', fine: '🚢' };
  var wrap = document.querySelector('.wrap');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('alex26:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('alex26:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ================= 1. strumenti: le parti che non sono di una sola tappa ================= */
  function toolPage(id, icon, kick, title) {
    var s = el('section', 'sec prima tool', '<div class="shead walkh"><div class="snum">' + icon + '</div><div class="stt"><div class="skick">' + kick + '</div><h2>' + title + '</h2></div></div>');
    s.id = id; wrap.appendChild(s); return s;
  }
  var ship = $('section.ship'), meteo2 = ship && $('.meteo2', ship);
  var zaino = $$('section.sec.prima', wrap).filter(function (s) { return s.parentElement === wrap && !s.id && !s.classList.contains('ship'); })[0];
  var sos = $$('section.appx', wrap).filter(function (s) { return !s.classList.contains('fonti'); })[0];
  var fonti = $('section.appx.fonti');
  var uberBlk = $('.blk.money.uber'), taxiFrasi = uberBlk && uberBlk.parentElement.querySelector('.blk.phrase');

  // Cambio
  var tCambio = toolPage('cambio', '💱', 'Strumenti', 'Cambio EGP ⇄ euro');
  tCambio.insertAdjacentHTML('beforeend',
    '<div class="xconv"><p class="xc-r">1 € = <b>' + RATE + ' EGP</b> · 100 EGP ≈ 1,67 €</p>' +
    '<label>EGP<input type="number" inputmode="decimal" class="wc-egp" placeholder="es. 150"></label>' +
    '<label>€<input type="number" inputmode="decimal" class="wc-eur" placeholder="es. 2,5"></label>' +
    '<div class="wc-q">' + [10, 20, 50, 100, 200, 500, 1000].map(function (v) { return '<button data-v="' + v + '">' + v + ' EGP</button>'; }).join('') + '</div>' +
    '<table class="xc-t">' + [[10, 'mancia, bagno'], [25, 'caffè, kebda'], [50, 'corsa Uber breve'], [150, 'Biblioteca'], [200, 'Catacombe, Qaitbay'], [800, 'pesce a testa']].map(function (r) {
      return '<tr><td>' + r[0] + ' EGP</td><td>' + (r[0] / RATE).toFixed(2).replace('.', ',') + ' €</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
    '<p class="xc-n">Al bancomat scegliete sempre l\'addebito in <b>EGP</b>, mai la conversione in euro. Gli sportelli vicini sono in ogni tappa, nel riquadro «Cambio e bancomat qui vicino».</p></div>');
  var ie = $('.wc-egp', tCambio), iu = $('.wc-eur', tCambio);
  ie.oninput = function () { iu.value = ie.value === '' ? '' : (parseFloat(ie.value) / RATE).toFixed(2); };
  iu.oninput = function () { ie.value = iu.value === '' ? '' : Math.round(parseFloat(iu.value) * RATE); };
  $$('.wc-q button', tCambio).forEach(function (b) { b.onclick = function () { ie.value = b.dataset.v; ie.oninput(); }; });

  // Uber
  var tUber = toolPage('uber', '🚕', 'Strumenti', 'Uber: quanto deve costare');
  if (uberBlk) tUber.appendChild(uberBlk);
  if (taxiFrasi) tUber.appendChild(taxiFrasi.cloneNode(true));
  if (taxiFrasi) taxiFrasi.remove();

  // Meteo e vestiti
  var tMeteo = toolPage('meteo', '🌤️', 'Strumenti', 'Meteo e vestiti');
  if (meteo2) tMeteo.appendChild(meteo2);

  // Nave e gruppo (la sezione esistente, senza meteo)
  if (ship) { ship.id = 'nave'; ship.classList.add('tool'); var h = $('h2', ship); if (h) h.textContent = 'La nave e il gruppo'; wrap.appendChild(ship); }
  // Zaino e soldi
  if (zaino) { zaino.id = 'zaino'; zaino.classList.add('tool'); wrap.appendChild(zaino); }
  // Pose
  var tPose = $('#pose'); if (tPose) { tPose.classList.add('tool'); wrap.appendChild(tPose); }
  // Frasi: tutte le frasi della guida in un posto solo (restano anche nelle tappe)
  var tFrasi = toolPage('frasi', '🗣️', 'Strumenti', 'Frasi utili in arabo');
  $$('.blk.phrase').forEach(function (b) { if (!tFrasi.contains(b)) tFrasi.appendChild(b.cloneNode(true)); });
  if (sos) { var ft = $$('h3', sos).filter(function (x) { return /Frasi/.test(x.textContent); })[0]; if (ft && ft.nextElementSibling) { tFrasi.appendChild(el('h3', '', '🆘 Per le emergenze')); tFrasi.appendChild(ft.nextElementSibling.cloneNode(true)); } }
  // Emergenze, guida alla lettura, fonti
  if (sos) { sos.id = 'sos'; sos.classList.add('tool'); wrap.appendChild(sos); }
  var tHow = $('#howto'); if (tHow) { tHow.classList.add('tool'); wrap.appendChild(tHow); }
  if (fonti) { fonti.id = 'fonti'; fonti.classList.add('tool'); wrap.appendChild(fonti); }

  var TOOLS = [
    ['cambio', '💱', 'Cambio', 'Convertitore EGP ⇄ €'], ['uber', '🚕', 'Uber', 'Prezzi giusti e frasi per l\'autista'],
    ['meteo', '🌤️', 'Meteo e vestiti', 'Ora per ora, cosa indossare'], ['zaino', '🎒', 'Zaino e soldi', 'Cosa portare, regole d\'oro'],
    ['nave', '🚢', 'Nave e gruppo', 'Orari della nave e punto d\'incontro'], ['pose', '📸', 'Manuale delle pose', 'Foto per 1, 2, 3 e 4 persone'],
    ['frasi', '🗣️', 'Frasi utili', 'Taxi, bar, ristorante, negozi'], ['sos', '🆘', 'Emergenze', 'Numeri, ospedali, ambasciata'],
    ['howto', '📖', 'Come si legge la guida', 'I pezzi di ogni tappa'], ['fonti', '📚', 'Fonti', 'Da dove vengono le informazioni']
  ].filter(function (t) { return document.getElementById(t[0]); });

  /* ================= 2. pagine: home, tappe, strumenti ================= */
  var home = $('.cover', wrap); home.id = home.id || 'home';
  [].slice.call(wrap.children).forEach(function (c) { if (c.tagName === 'SECTION' || c === home) c.classList.add('view'); });
  var ORDER = PLAN.map(function (p) { return p[0]; }).filter(function (id) { return document.getElementById(id); });
  function title(id) { var s = document.getElementById(id), h = s && $('h2', s); return h ? h.textContent.trim() : id; }

  // tasti tappa precedente / successiva in fondo a ogni tappa
  ORDER.forEach(function (id, i) {
    var p = ORDER[i - 1], n = ORDER[i + 1];
    var nav = el('nav', 'vnav',
      (p ? '<a class="vp" href="#' + p + '"><small>◀ Prima</small><b>' + LABEL[p] + ' · ' + title(p) + '</b></a>' : '<a class="vp" href="#home"><small>◀ Inizio</small><b>Indice della giornata</b></a>') +
      (n ? '<a class="vn" href="#' + n + '"><small>Poi ▶</small><b>' + LABEL[n] + ' · ' + title(n) + '</b></a>' : '<a class="vn" href="#sos"><small>Se serve ▶</small><b>Emergenze</b></a>'));
    document.getElementById(id).appendChild(nav);
  });
  // in fondo agli strumenti: torna indietro
  $$('section.tool').forEach(function (s) { s.appendChild(el('nav', 'vnav', '<a class="vp" href="#home"><small>◀ Inizio</small><b>Indice della giornata</b></a><a class="vn wtools-open" href="#"><small>🧰</small><b>Altri strumenti</b></a>')); });

  // in home: rimando agli strumenti
  var idx = $('#indice');
  if (idx) idx.insertAdjacentHTML('afterend', '<div class="htools"><b>🧰 Strumenti</b><div>' + TOOLS.map(function (t) { return '<a href="#' + t[0] + '">' + t[1] + ' ' + t[2] + '</a>'; }).join('') + '</div></div>');

  var current = null;
  function viewOf(e) { while (e && e.parentElement !== wrap) e = e.parentElement; return e && e.classList.contains('view') ? e : null; }
  function show(v) {
    if (current === v) return;
    if (current) current.classList.remove('on');
    v.classList.add('on'); current = v;
    titleEl.textContent = v === home ? 'Alessandria · tappa per tappa' : ((v.classList.contains('tool') ? '🧰 ' : (LABEL[v.id] ? LABEL[v.id] + ' · ' : '')) + title(v.id));
    document.title = (v === home ? '' : title(v.id) + ' · ') + 'Alessandria tappa per tappa';
  }
  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    var t = id ? document.getElementById(id) : null;
    var v = (t && viewOf(t)) || home;
    var changed = current !== v;
    show(v);
    if (t && t !== v && id !== 'indice') t.scrollIntoView();
    else if (changed || !id || id === 'home' || id === 'indice') window.scrollTo(0, 0);
    onScroll();
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ================= 3. barra in alto ================= */
  var bar = el('div', 'wbar',
    '<button class="wb-menu" aria-label="Indice">☰</button>' +
    '<div class="wb-mid"><b class="wb-title">Alessandria · tappa per tappa</b><span class="wb-clock"></span></div>' +
    '<button class="wb-now" aria-label="Dove dovremmo essere adesso">📍 Adesso</button>' +
    '<button class="wb-tools" aria-label="Strumenti">🧰</button>');
  document.body.appendChild(bar);
  var prog = el('div', 'wprog'); bar.appendChild(prog);
  var titleEl = $('.wb-title', bar);

  // indice a sinistra
  var drawer = el('div', 'wdrawer', '<div class="wd-in"><div class="wd-h"><b>Indice della giornata</b><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    '<a class="wd-a" href="#home">🏠 Inizio</a>' +
    ORDER.map(function (id) { var r = $('#indice a.drow[href="#' + id + '"]'), t = r && $('.dt', r), c = r ? r.style.getPropertyValue('--c') : '';
      return '<a class="wd-a" data-id="' + id + '" href="#' + id + '" style="--c:' + (c || '#2b2140') + '"><span class="wd-n">' + LABEL[id] + '</span><span><b>' + title(id) + '</b><small>' + (t ? t.textContent : '') + '</small></span></a>'; }).join('') +
    '</div>');
  // strumenti a destra
  var tools = el('div', 'wdrawer right', '<div class="wd-in"><div class="wd-h"><b>🧰 Strumenti</b><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    TOOLS.map(function (t) { return '<a class="wd-a" href="#' + t[0] + '"><span class="wd-n">' + t[1] + '</span><span><b>' + t[2] + '</b><small>' + t[3] + '</small></span></a>'; }).join('') + '</div>');
  document.body.appendChild(drawer); document.body.appendChild(tools);
  function closeAll() { drawer.classList.remove('open'); tools.classList.remove('open'); }
  $('.wb-menu', bar).onclick = function () { var o = !drawer.classList.contains('open'); closeAll(); drawer.classList.toggle('open', o); };
  $('.wb-tools', bar).onclick = function () { var o = !tools.classList.contains('open'); closeAll(); tools.classList.toggle('open', o); };
  [drawer, tools].forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.wd-x')) closeAll(); }); });

  // tutti i link interni passano dal router (anche se si tocca la pagina già aperta)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.classList.contains('wtools-open')) { e.preventDefault(); closeAll(); tools.classList.add('open'); return; }
    var h = a.getAttribute('href'); if (h.length < 2) return;
    e.preventDefault(); closeAll();
    if (location.hash === h) route(); else location.hash = h;
  });
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  /* ================= 4. adattamento alla larghezza dello schermo ================= */
  var DESIGN = 0;
  function fit() {
    if (!DESIGN) { wrap.style.zoom = 1; DESIGN = wrap.getBoundingClientRect().width || 408; }
    wrap.style.zoom = Math.min(1.5, document.documentElement.clientWidth / DESIGN).toFixed(4);
  }

  /* ================= 5. avanzamento, ora del Cairo, "adesso" ================= */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  function cairoNow() {
    var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, time: (p.hour === '24' ? '00' : p.hour) + ':' + p.minute };
  }
  function stopAt(t) {
    if (t < PLAN[0][1]) return null;
    for (var i = 0; i < PLAN.length; i++) if (t < PLAN[i][2]) return PLAN[i];
    return 'dopo';
  }
  var clock = $('.wb-clock', bar);
  function markNow() {
    var n = cairoNow();
    clock.textContent = '🇪🇬 ' + n.time + ' al Cairo';
    $$('.now').forEach(function (s) { s.classList.remove('now'); });
    $$('.nowtag').forEach(function (s) { s.remove(); });
    if (n.date !== DAY) return;
    var st = stopAt(n.time); if (!st || st === 'dopo') return;
    var s = document.getElementById(st[0]);
    if (s) { s.classList.add('now'); var h = $('h2', s); if (h) h.insertAdjacentHTML('beforeend', '<span class="nowtag">ADESSO</span>'); }
    $$('a[href="#' + st[0] + '"].drow, .wd-a[data-id="' + st[0] + '"]').forEach(function (r) { r.classList.add('now'); });
  }

  var toastEl = el('div', 'wtoast'); document.body.appendChild(toastEl);
  var toastT;
  function toast(html, ms) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 5000); }
  function go(id) { if (location.hash === '#' + id) route(); else location.hash = '#' + id; }
  $('.wb-now', bar).onclick = function () {
    closeAll();
    var n = cairoNow(), st = stopAt(n.time), today = n.date === DAY;
    if (st === null) { toast(today ? 'Sono le ' + n.time + ' al Cairo: si scende dalla nave alle 08:30. Ripassate lo zaino!' : 'Il 24 dicembre, alle ' + n.time + ' (ora del Cairo), sareste ancora a bordo: si scende alle 08:30.'); go('t0'); return; }
    if (st === 'dopo') { toast(today ? 'Sono le ' + n.time + ': dovreste essere a bordo. La nave riparte alle 22:00.' : 'Il 24 dicembre, alle ' + n.time + ' (ora del Cairo), sareste già a bordo.'); go('fine'); return; }
    toast((today ? 'Adesso (' + n.time + ' al Cairo)' : 'Il 24 dicembre alle ' + n.time + ' (ora del Cairo)') + ' dovreste essere qui: <b>' + st[3] + '</b> (' + st[1] + '–' + st[2] + ').');
    go(st[0]);
  };

  /* ================= 6. quiz, storie, liste ================= */
  $$('.sq, .qz').forEach(function (q) { q.setAttribute('role', 'button'); q.addEventListener('click', function () { q.classList.toggle('open'); }); });
  $$('.lc').forEach(function (lc) {
    if (lc.closest('.hsample')) { lc.classList.add('open'); return; }
    var t = $('.lmeta span:last-child', lc), b = el('button', 'lopen');
    var lab = '📖 Leggi la storia' + (t ? ' · ' + t.textContent.replace('⏱', '').trim() : '');
    b.textContent = lab;
    b.onclick = function () { var o = lc.classList.toggle('open'); b.textContent = o ? '▲ Chiudi la storia' : lab; if (!o) lc.scrollIntoView({ block: 'nearest' }); };
    var h = $('.lh', lc); h.parentNode.insertBefore(b, h.nextSibling);
  });
  var done = store.get('done') || {};
  $$('.chk li, .cki').forEach(function (li, i) {
    var k = 'c' + i;
    if (done[k]) li.classList.add('done');
    li.addEventListener('click', function () { li.classList.toggle('done'); done[k] = li.classList.contains('done'); store.set('done', done); });
  });
  $$('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });

  /* ================= avvio ================= */
  route();
  fit(); window.addEventListener('resize', fit);
  markNow(); setInterval(markNow, 30000);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').then(function () {
      if (!store.get('offline')) navigator.serviceWorker.ready.then(function () { store.set('offline', 1); toast('✅ Guida salvata sul telefono: da ora funziona anche senza rete.', 4500); });
    }).catch(function () {});
  }
})();
