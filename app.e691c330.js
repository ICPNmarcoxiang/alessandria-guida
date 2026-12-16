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
  var sos = $$('section.appx', wrap).filter(function (s) { return !s.classList.contains('fonti') && !s.classList.contains('piano'); })[0];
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
  var piano = $('section.appx.piano'); if (piano) { piano.id = 'piano'; piano.classList.add('tool'); wrap.appendChild(piano); }


  // Cibo e Souvenir: mappa con etichette cliccabili + le schede prese dalle tappe
  var WM = {}; try { WM = JSON.parse(($('#wmaps-json') || {}).textContent || '{}'); } catch (e) {}
  var wmImg = {}; var tpl = $('#wmaps-img'); if (tpl) $$('img', tpl.content || tpl).forEach(function (im) { wmImg[im.getAttribute('data-k')] = im.getAttribute('src'); });
  function cardsByCode() { var o = {}; $$('.rcard').forEach(function (c) { var k = $('.rcode', c); if (k && !c.closest('section.tool')) o[k.textContent.trim()] = c; }); return o; }
  var CARDS = cardsByCode();
  function mapBlock(key, page) {
    var m = WM[key]; if (!m || !wmImg[key]) return '';
    return '<div class="wmap" id="wm-' + key + '"><div class="wm-t">🗺️ ' + m.title + (m.bb ? '<button class="geob" type="button">🎯 Dove siamo</button>' : '') + '</div><div class="geo-msg" hidden></div><div class="wm-box"' + (m.bb ? ' data-bb="' + m.bb.join(',') + '"' : '') + ' style="aspect-ratio:' + m.w + '/' + m.h + '"><img src="' + wmImg[key] + '" alt="Mappa: ' + m.title + '" loading="lazy">' +
      (m.stops || []).map(function (q) { var sid = (q.n === '3' || q.n === '4') ? 't3' : 't' + q.n; return document.getElementById(sid) ? '<a class="mstop" href="#' + sid + '" style="left:' + q.x + '%;top:' + q.y + '%" aria-label="Tappa ' + q.n + '">' + q.n + '</a>' : ''; }).join('') +
      m.pins.map(function (p) { return '<a class="mpin' + (p.avoid ? ' avoid' : '') + (m.kind === 'souv' ? ' sv' : '') + '" data-code="' + p.code + '" href="#' + page + '-' + p.code + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="Scheda ' + p.code + '">' + p.code + '</a>'; }).join('') +
      '</div><div class="wm-n">Toccate un\'etichetta per aprire la scheda. I cerchi rossi numerati sono le tappe.</div></div>';
  }
  function cardClone(code, page, mapKey) {
    var c = CARDS[code]; if (!c) return null;
    var k = c.cloneNode(true); k.id = page + '-' + code; k.classList.add('tcard');
    var sec = c.closest('section'), lab = sec && LABEL[sec.id];
    var links = '<div class="tc-l"><a href="#wm-' + mapKey + '" class="tc-m" data-code="' + code + '">🗺️ sulla mappa</a>' + (lab ? '<a href="#' + sec.id + '" class="tc-s">📍 tappa ' + lab + '</a>' : '') + '</div>';
    var body = $('.rbody', k) || k; body.insertAdjacentHTML('afterbegin', links);
    return k;
  }
  function mapPage(id, icon, title, groups, intro) {
    var t = toolPage(id, icon, 'Strumenti', title);
    t.insertAdjacentHTML('beforeend', '<p class="wm-i">' + intro + '</p>');
    groups.forEach(function (key) {
      var m = WM[key]; if (!m) return;
      t.insertAdjacentHTML('beforeend', mapBlock(key, id));
      m.pins.forEach(function (p) { var k = cardClone(p.code, id, key); if (k) t.appendChild(k); });
    });
    return t;
  }
  if (WM.cibo_porto) mapPage('cibo', '🍽️', 'Cibo: dove mangiare', ['cibo_porto', 'cibo_raml'], 'Le due zone dove si mangia oggi: <b>porto e Anfushi</b> (pranzo, pesce) e <b>Raml</b> (caffè, kebda, dolci). Etichetta verde = consigliato, rossa = da evitare.');
  if (WM.souv_raml) mapPage('souvenir', '🛍️', 'Souvenir: dove comprare', ['souv_catacombe', 'souv_raml', 'souv_mansheya'], 'I negozi della guida nell\'ordine della giornata: <b>Catacombe</b> (mattina), <b>Raml e Biblioteca</b> (dolci, datteri, argento, libri) e <b>Mansheya e Attarine</b> (mercati, spezie, oro, antiquari) a fine giornata.');
  // tocco su "sulla mappa": evidenzia l'etichetta
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a.tc-m'); if (!a) return; setTimeout(function () { var p = $('.mpin[data-code="' + a.getAttribute('data-code') + '"]'); if (p) { p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); } }, 60); });

  // Cerca e Mappa completa: in cima agli strumenti
  var tCerca = toolPage('cerca', '🔎', 'Strumenti', 'Cerca nella guida');
  tCerca.insertAdjacentHTML('beforeend', '<div class="srch"><input type="search" id="q" placeholder="Es. kebda, Uber, bancomat, Qaitbay…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Cerca nella guida"><div class="sr-n" aria-live="polite"></div><div class="sr-l"></div></div>');
  var FMJ = null; try { FMJ = JSON.parse(($('#fullmap-json') || {}).textContent || 'null'); } catch (e) {}
  var fmTpl = $('#fullmap-img'), fmImg = fmTpl ? $('img', fmTpl.content || fmTpl) : null;
  if (FMJ && fmImg) {
    var tMap = toolPage('mappa', '🗺️', 'Strumenti', 'Mappa completa');
    var LEG = [['lg-t', '1', 'tappe'], ['', 'F', 'facoltative', '#e67e22'], ['', 'R', 'ristoranti', '#2e7d32'], ['', 'J', 'succhi', '#00897b'], ['', 'S', 'souvenir', '#8e44ad'],
      ['', 'C', 'cambio', '#b7950b'], ['', 'B', 'banca', '#6d4c41'], ['', 'A', 'bancomat', '#1f618d'], ['', '★', 'curiosità', '#d81b60'], ['', 'X', 'se avanza tempo', '#3949ab']];
    tMap.insertAdjacentHTML('beforeend', '<p class="wm-i">La mappa del poster A3 con tutto: tappe, ristoranti, succhi, souvenir, cambio, curiosità e luoghi extra. <b>Toccate un\'etichetta</b> per aprire la sua pagina; con ＋ e － ingrandite, col dito vi spostate. <b>🎯 Dove siamo</b> mostra il pallino blu della vostra posizione (funziona anche senza internet e resta sul telefono).</p>' +
      '<div class="fm"><div class="fm-z"><button class="geob" type="button">🎯 Dove siamo</button><button data-z="-1" aria-label="Rimpicciolisci">－</button><button data-z="0">⤢ Intera</button><button data-z="1" aria-label="Ingrandisci">＋</button></div>' +
      '<div class="geo-msg" hidden></div><div class="fm-box"><div class="fm-in" data-bb="' + FMJ.bb.join(',') + '" style="aspect-ratio:' + FMJ.w + '/' + FMJ.h + '"><img src="' + fmImg.getAttribute('src') + '" alt="Mappa completa di Alessandria con tutte le tappe" loading="lazy">' +
      FMJ.pins.filter(function (q) { return document.getElementById(q.h); }).map(function (q) { return '<a class="fmp" href="#' + q.h + '" style="left:' + q.x + '%;top:' + q.y + '%;width:' + q.w + '%;height:' + q.hh + '%" aria-label="' + q.c + '"></a>'; }).join('') +
      '</div></div><div class="fm-leg">' + LEG.map(function (l) { return '<span><i class="' + l[0] + '"' + (l[3] ? ' style="background:' + l[3] + '"' : '') + '>' + l[1] + '</i>' + l[2] + '</span>'; }).join('') + '<span>⚠️ fregature</span></div></div>');
  }

  var TOOLS = [
    ['cerca', '🔎', 'Cerca', 'Una parola in tutta la guida'], ['mappa', '🗺️', 'Mappa completa', 'Tutto sulla mappa, etichette toccabili'],
    ['piano', '📋', 'Piano e verifiche', 'Opzioni, trasferimenti, budget, avvertenze'],
    ['cambio', '💱', 'Cambio', 'Convertitore EGP ⇄ €'], ['uber', '🚕', 'Uber', 'Prezzi giusti e frasi per l\'autista'],
    ['cibo', '🍽️', 'Cibo', 'Mappa dei ristoranti e schede'], ['souvenir', '🛍️', 'Souvenir', 'Mappa dei negozi e schede'],
    ['meteo', '🌤️', 'Meteo e vestiti', 'Ora per ora, cosa indossare'], ['zaino', '🎒', 'Zaino e soldi', 'Cosa portare, regole d\'oro'],
    ['nave', '🚢', 'Nave e gruppo', 'Orari della nave e punto d\'incontro'], ['pose', '📸', 'Manuale delle pose', 'Foto per 1, 2, 3 e 4 persone'],
    ['frasi', '🗣️', 'Frasi utili', 'Taxi, bar, ristorante, negozi'], ['sos', '🆘', 'Emergenze', 'Numeri, ospedali, ambasciata'],
    ['howto', '📖', 'Come si legge la guida', 'I pezzi di ogni tappa'], ['fonti', '📚', 'Fonti', 'Da dove vengono le informazioni']
  ].filter(function (t) { return document.getElementById(t[0]); });

  /* ================= 2. pagine: home, tappe, strumenti ================= */
  var home = $('.cover', wrap); home.id = home.id || 'home';
  [].slice.call(wrap.children).forEach(function (c) { if (c.tagName === 'SECTION' || c === home) c.classList.add('view'); });
  var ORDER = PLAN.map(function (p) { return p[0]; }).filter(function (id) { return document.getElementById(id); });
  function title(id) { var s = document.getElementById(id), h = s && $('h2', s); return h ? h.textContent.trim().replace(/(\w)-(\w)/g, '$1\u2011$2') : id; }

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
  // indice: prima le pagine da guardare prima di partire, poi la giornata
  var day = idx && $('.day', idx);
  if (day) {
    $$('a.drow[href="#howto"], a.drow[href="#pose"]', day).forEach(function (r) { r.remove(); });
    var PRE = [
      ['meteo', '🌤️', 'Meteo e vestiti', 'che tempo farà, cosa indossare', '#d68910'],
      ['zaino', '🎒', 'Cosa portare nello zaino', 'documenti, carta, contanti, giacca', '#7d6608']
    ].filter(function (r) { return document.getElementById(r[0]); });
    day.insertAdjacentHTML('afterbegin', '<div class="dhead">🧳 Prima di partire</div>' + PRE.map(function (r) {
      return '<a class="drow dpre" href="#' + r[0] + '" style="--c:' + r[4] + '"><span class="dnum" style="--c:' + r[4] + '">' + r[1] + '</span><span class="dtt"><b>' + r[2] + '</b><span class="dt">' + r[3] + '</span></span><span class="dots"></span><span class="dp">vai ▸</span></a>';
    }).join('') + '<div class="dhead">🗓️ La giornata</div>');
  }
  if (idx) idx.insertAdjacentHTML('afterend', '<div class="htools"><b>🧰 Strumenti</b><div>' + TOOLS.map(function (t) { return '<a href="#' + t[0] + '">' + t[1] + ' ' + t[2] + '</a>'; }).join('') + '</div></div>');

  /* barra in basso (zona del pollice): tappa precedente, posizione, tappa successiva */
  var bnav = el('nav', 'wbnav', '');
  bnav.setAttribute('aria-label', 'Tappe');
  document.body.appendChild(bnav);
  function short(id) { var t = title(id); return t.length > 22 ? t.slice(0, 21).trim() + '…' : t; }
  function setBnav(v) {
    var i = ORDER.indexOf(v.id);
    var isTool = v.classList.contains('tool');
    document.body.classList.toggle('has-bnav', true);
    if (v === home) { var f = ORDER[0];
      bnav.innerHTML = '<a class="bn-p wtools-open" href="#" aria-label="Apri gli strumenti"><span class="bn-a">🧰</span><span class="bn-t"><small>Utili</small><span class="bn-x">Strumenti</span></span></a>' +
        '<button class="bn-c" type="button" aria-label="Apri l\'elenco delle tappe"><b>☰</b><small>tappe</small></button>' +
        '<a class="bn-n" href="#' + f + '" aria-label="Prima tappa: ' + title(f) + '"><span class="bn-t"><small>Si parte</small><span class="bn-x">' + LABEL[f] + ' · ' + title(f) + '</span></span><span class="bn-a">▶</span></a>'; return; }
    if (isTool) { bnav.innerHTML = '<a class="bn-p" href="#home" aria-label="Torna all\'indice"><span class="bn-a">◀</span><span class="bn-t"><small>Inizio</small><span class="bn-x">Indice</span></span></a>' +
        '<button class="bn-c" type="button" aria-label="Apri l\'elenco delle tappe"><b>☰</b><small>tappe</small></button>' +
        '<a class="bn-n wtools-open" href="#" aria-label="Altri strumenti"><span class="bn-t"><small>Altri</small><span class="bn-x">🧰 Strumenti</span></span><span class="bn-a">▶</span></a>'; return; }
    if (i < 0) { document.body.classList.remove('has-bnav'); bnav.innerHTML = ''; return; }
    var p = ORDER[i - 1], n = ORDER[i + 1];
    bnav.innerHTML =
      (p ? '<a class="bn-p" href="#' + p + '" aria-label="Tappa precedente: ' + title(p) + '"><span class="bn-a">◀</span><span class="bn-t"><small>Prima</small><span class="bn-x">' + LABEL[p] + ' · ' + title(p) + '</span></span></a>'
         : '<a class="bn-p" href="#home" aria-label="Torna all\'indice"><span class="bn-a">◀</span><span class="bn-t"><small>Inizio</small><span class="bn-x">Indice</span></span></a>') +
      '<button class="bn-c" type="button" aria-label="Apri l\'elenco delle tappe"><b>☰</b><small>tappe</small></button>' +
      (n ? '<a class="bn-n" href="#' + n + '" aria-label="Tappa successiva: ' + title(n) + '"><span class="bn-t"><small>Poi</small><span class="bn-x">' + LABEL[n] + ' · ' + title(n) + '</span></span><span class="bn-a">▶</span></a>'
         : '<a class="bn-n" href="#sos" aria-label="Emergenze"><span class="bn-t"><small>Se serve</small><span class="bn-x">Emergenze</span></span><span class="bn-a">▶</span></a>');
  }
  bnav.addEventListener('click', function (e) { if (e.target.closest('.bn-c')) { openStops(); } });

  var current = null;
  function viewOf(e) { while (e && e.parentElement !== wrap) e = e.parentElement; return e && e.classList.contains('view') ? e : null; }
  function show(v) {
    if (current === v) return;
    if (current) current.classList.remove('on');
    v.classList.add('on'); current = v;
    titleEl.textContent = v === home ? 'Alessandria · tappa per tappa' : ((v.classList.contains('tool') ? '🧰 ' : (LABEL[v.id] ? LABEL[v.id] + ' · ' : '')) + title(v.id));
    document.title = (v === home ? '' : title(v.id) + ' · ') + 'Alessandria tappa per tappa';
    setBnav(v);
    if (typeof topDots !== 'undefined' && topDots) { var k = ORDER.indexOf(v.id); var hi = $('.wdi', topDots); if (hi) { hi.classList.toggle('cur', v === home); if (v === home) hi.setAttribute('aria-current', 'page'); else hi.removeAttribute('aria-current'); } $$('.wdt', topDots).forEach(function (a, j) { a.classList.toggle('cur', j === k); a.classList.toggle('done', k >= 0 && j < k); if (j === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); }); }
    if (typeof drawer !== 'undefined') $$('.wd-a', drawer).forEach(function (a) { var on = (a.getAttribute('data-id') || 'home') === (v === home ? 'home' : v.id); a.classList.toggle('cur', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    var t = id ? document.getElementById(id) : null;
    var v = (t && viewOf(t)) || home;
    var changed = current !== v;
    show(v);
    if (t && t !== v && id !== 'indice') { t.scrollIntoView(); if (t.classList.contains('tcard') || t.classList.contains('wmap')) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); } }
    else if (changed || !id || id === 'home' || id === 'indice') window.scrollTo(0, 0);
    onScroll();
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ================= 3. barra in alto ================= */
  var bar = el('div', 'wbar',
    '<button class="wb-sem" aria-label="Semaforo del tempo"><i></i></button>' +
    '<div class="wb-mid"><b class="wb-title">Alessandria · tappa per tappa</b><span class="wb-clock"></span></div>' +
    '<button class="wb-now" aria-label="Dove dovremmo essere adesso">📍 Adesso</button>' +
    '<button class="wb-tools" aria-label="Strumenti">🧰</button>');
  document.body.appendChild(bar);
  var prog = el('div', 'wprog'); bar.appendChild(prog);
  var titleEl = $('.wb-title', bar);

  // pallini delle tappe fissi in cima
  var topDots = el('nav', 'wdots', ORDER.map(function (id) {
    var r = $('#indice a.drow[href="#' + id + '"]'), c = r ? r.style.getPropertyValue('--c') : '', lab = LABEL[id], walk = lab === '🚶';
    return '<a class="wdt' + (walk ? ' walk' : '') + (lab.length > 2 && !walk ? ' wide' : '') + '" data-id="' + id + '" href="#' + id + '" style="--c:' + (c || '#2b2140') + '" aria-label="' + (walk ? 'In cammino: ' : 'Tappa ' + lab + ': ') + title(id) + '">' + (walk ? '' : lab.replace('-', '·')) + '</a>';
  }).join(''));
  topDots.insertAdjacentHTML('afterbegin', '<a class="wdi" href="#home" aria-label="Indice della giornata"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>');
  topDots.setAttribute('aria-label', 'Tappe della giornata');
  document.body.appendChild(topDots);

  // elenco delle tappe: foglio che sale dal basso
  var drawer = el('div', 'wdrawer', '<div class="wd-in"><div class="wd-h"><b>Le tappe della giornata</b><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    '<a class="wd-a" href="#home">🏠 Inizio</a>' +
    ORDER.map(function (id) { var r = $('#indice a.drow[href="#' + id + '"]'), t = r && $('.dt', r), c = r ? r.style.getPropertyValue('--c') : '';
      return '<a class="wd-a" data-id="' + id + '" href="#' + id + '" style="--c:' + (c || '#2b2140') + '"><span class="wd-n">' + LABEL[id] + '</span><span><b>' + title(id) + '</b><small>' + (t ? t.textContent : '') + '</small></span></a>'; }).join('') +
    '</div>');
  // strumenti a destra
  var tools = el('div', 'wdrawer right', '<div class="wd-in"><div class="wd-h"><b>🧰 Strumenti</b><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    TOOLS.map(function (t) { return '<a class="wd-a" href="#' + t[0] + '"><span class="wd-n">' + t[1] + '</span><span><b>' + t[2] + '</b><small>' + t[3] + '</small></span></a>'; }).join('') + '</div>');
  document.body.appendChild(drawer); document.body.appendChild(tools);
  function closeAll() { $$('.wdrawer.open').forEach(function (d) { d.classList.remove('open'); }); }
  function openStops() {
    var o = !drawer.classList.contains('open'); closeAll(); drawer.classList.toggle('open', o);
    if (o) { var a = $('.wd-a.cur', drawer) || $('.wd-a.now', drawer); var box = $('.wd-in', drawer); box.scrollTop = 0; if (a) box.scrollTop = Math.max(0, a.offsetTop - box.clientHeight / 2 + a.offsetHeight / 2); }
  }
  // trascinare il foglio verso il basso lo chiude
  (function () { var box = $('.wd-in', drawer), y0 = null, dy = 0;
    box.addEventListener('touchstart', function (e) { y0 = box.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    box.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { box.style.transition = 'none'; box.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: true });
    box.addEventListener('touchend', function () { box.style.transition = ''; box.style.transform = ''; if (y0 !== null && dy > 80) closeAll(); y0 = null; });
  })();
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
    // scorrendo giù le barre sopra e sotto si riducono, scorrendo su tornano intere
    var y = Math.max(0, scrollY), d = y - lastY, B = document.body;
    B.classList.toggle('at-end', h > 300 && y > h - 120);
    if (y < 40) { B.classList.remove('sc-dn'); lastY = y; return; }
    if (y > h - 2) { if (d > 0) B.classList.add('sc-dn'); lastY = y; return; }
    if (Math.abs(d) < 12) return;
    B.classList.toggle('sc-dn', d > 0); lastY = y;
  }
  var lastY = 0;
  // tasto per tornare in cima, compare in fondo alla pagina
  var topBtn = el('button', 'wtop', '<b>↑</b> Torna in cima');
  topBtn.type = 'button'; topBtn.setAttribute('aria-label', 'Torna in cima alla pagina');
  topBtn.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  document.body.appendChild(topBtn);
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
    $$('a[href="#' + st[0] + '"].drow, .wd-a[data-id="' + st[0] + '"], .wdt[data-id="' + st[0] + '"]').forEach(function (r) { r.classList.add('now'); });
  }

  /* ---- semaforo del tempo: si accende da solo con l'ora del Cairo ---- */
  // [prima di questa ora = in anticipo, da questa ora = in ritardo] (dai testi di ogni tappa)
  var SEM = { t0: ['08:45', '09:15'], t1: ['09:45', '10:15'], t2: ['11:30', '12:15'], w1: ['12:05', '12:15'], t3: ['12:30', '12:50'],
    t5: ['13:05', '13:30'], t6: ['13:50', '14:05'], t7: ['14:40', '15:15'], w2: ['15:05', '15:30'], t8: ['16:00', '16:30'],
    t9: ['17:05', '17:30'], t10: ['17:45', '18:30'], fine: ['18:45', '19:00'] };
  var SEMTXT = { g: '🟢 siete in anticipo', y: '🟡 siete in orario', r: '🔴 siete in ritardo' };
  var semBtn = $('.wb-sem', bar);
  // la luce va sopra, a sinistra, in ogni tappa
  $$('section.tappa').forEach(function (sec) {
    var c = $('.clock', sec), h = $('.shead', sec); if (!c || !h) return;
    h.parentNode.insertBefore(c, h.nextSibling);
    var clh = $('.clh', c);
    clh.insertAdjacentHTML('afterbegin', '<span class="sem" aria-hidden="true"><i></i></span>');
    clh.insertAdjacentHTML('afterend', '<div class="semnote"></div>');
  });
  function semMode() {
    var n = cairoNow(), q = (location.search.match(/[?&]ora=(\d\d:\d\d)/) || [])[1];
    if (q) return { t: q, m: 'prova', why: 'ora di prova ' + q };
    if (n.date === DAY) return { t: n.time, m: 'live' };
    if (n.time >= '08:00' && n.time < '19:30') return { t: n.time, m: 'prova', why: 'oggi non è il 24 dicembre: prova con l\'ora attuale del Cairo, ' + n.time };
    return { t: n.time, m: 'off' };
  }
  function semOf(id, t) { var s = SEM[id]; return s ? (t < s[0] ? 'g' : (t >= s[1] ? 'r' : 'y')) : ''; }
  function updSem() {
    var md = semMode();
    $$('section.tappa').forEach(function (sec) {
      var c = $('.clock', sec), note = c && $('.semnote', c); if (!note) return;
      var st = md.m === 'off' ? '' : semOf(sec.id, md.t);
      c.setAttribute('data-s', st);
      note.innerHTML = !st ? '⚫ Il semaforo si accende il 24 dicembre, con l\'ora del Cairo.'
        : (md.m === 'live' ? 'Sono le <b>' + md.t + '</b> al Cairo: <b>' + SEMTXT[st] + '</b>.' : '<b>' + SEMTXT[st] + '</b> <small>(' + md.why + ')</small>');
    });
    var id = semTarget(md), s = id && md.m !== 'off' ? semOf(id, md.t) : '';
    semBtn.setAttribute('data-s', s);
    semBtn.setAttribute('aria-label', 'Semaforo del tempo: ' + (s ? SEMTXT[s].slice(3) : 'spento'));
    if (semSheet.classList.contains('open')) fillSem();
  }
  // tappa di riferimento: quella aperta; altrimenti quella prevista dal programma a quest'ora
  function semTarget(md) {
    if (current && current.classList.contains('tappa') && SEM[current.id]) return current.id;
    var st = stopAt(md.t); return st && st !== 'dopo' ? st[0] : (st === 'dopo' ? 'fine' : 't0');
  }
  var semSheet = el('div', 'wdrawer wsemd', '<div class="wd-in"><div class="wd-h"><b>⏱️ Semaforo del tempo</b><button class="wd-x" aria-label="Chiudi">✕</button></div><div class="semb"></div></div>');
  document.body.appendChild(semSheet);
  semSheet.addEventListener('click', function (e) { if (e.target === semSheet || e.target.closest('.wd-x')) semSheet.classList.remove('open'); });
  function fillSem() {
    var md = semMode(), id = semTarget(md), sec = document.getElementById(id), c = sec && $('.clock', sec);
    var onPage = current && current.id === id;
    $('.semb', semSheet).innerHTML = '<div class="semtit">' + (onPage ? '' : 'Tappa prevista a quest\'ora: ') + '<b>' + title(id) + '</b>' +
      (onPage ? '' : ' <a class="semgo" href="#' + id + '">apri la tappa ›</a>') + '</div>';
    if (!c) return;
    var cl = c.cloneNode(true), h = $('.clh', cl);
    [].slice.call(h.childNodes).forEach(function (n) { if (n.nodeType === 3 && /Semaforo/.test(n.textContent)) n.textContent = ' '; });
    $('.semb', semSheet).appendChild(cl);
  }
  semBtn.onclick = function () {
    var o = !semSheet.classList.contains('open'); closeAll();
    if (o) { fillSem(); semSheet.classList.add('open'); $('.wd-in', semSheet).scrollTop = 0; }
  };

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


  /* ================= 7. ritocchi per il telefono ================= */
  // tabelle larghe → schede impilate (etichette prese dall'intestazione)
  $$('.wrap table').forEach(function (t) {
    if (t.closest('.xconv') || t.classList.contains('xc-t')) return;
    var ths = $$('thead th', t).map(function (th) { return th.textContent.trim(); });
    if (ths.length < 3) return;
    t.classList.add('stack');
    $$('tbody tr', t).forEach(function (tr) { $$('td', tr).forEach(function (td, i) {
      if (ths[i]) td.setAttribute('data-label', ths[i]);
      if (/[؀-ۿ]/.test(td.textContent) && !/[A-Za-z]/.test(td.textContent)) { td.setAttribute('dir', 'rtl'); td.classList.add('tdar'); }
    }); });
  });
  // numeri di emergenza: si chiamano con un tocco
  function telify(node) {
    var re = /(\+\d{1,3}(?:[  ]?\d{1,4}){2,5}|\b1\d{2,4}\b)/g;
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = w.nextNode())) { re.lastIndex = 0; if (re.test(n.nodeValue) && !n.parentElement.closest('a')) list.push(n); }
    list.forEach(function (tn) {
      var f = document.createDocumentFragment(), last = 0, txt = tn.nodeValue, m; re.lastIndex = 0;
      while ((m = re.exec(txt))) {
        f.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var a = document.createElement('a'); a.className = 'tel'; a.href = 'tel:' + m[0].replace(/[^\d+]/g, ''); a.textContent = '📞 ' + m[0]; f.appendChild(a);
        last = m.index + m[0].length;
      }
      f.appendChild(document.createTextNode(txt.slice(last))); tn.parentNode.replaceChild(f, tn);
    });
  }
  var sosSec = document.getElementById('sos');
  if (sosSec) $$('table td:nth-child(2)', sosSec).forEach(telify);
  $$('.sosrow > div').forEach(function (d) {
    var b = $('b', d); if (!b) return;
    var a = document.createElement('a'); a.className = 'sosa'; a.href = 'tel:' + b.textContent.replace(/[^\d+]/g, '');
    a.setAttribute('aria-label', 'Chiama ' + d.textContent.trim());
    while (d.firstChild) a.appendChild(d.firstChild); d.appendChild(a);
  });
  // righe "da annotare": un campo che resta salvato sul telefono
  var NK = 'alex26:note', notes = {};
  try { notes = JSON.parse(localStorage.getItem(NK) || '{}'); } catch (e) {}
  $$('.wrap li').forEach(function (li, i) {
    if (!/_{6,}/.test(li.textContent)) return;
    li.innerHTML = li.innerHTML.replace(/:?\s*_{6,}/, '');
    var inp = document.createElement('input'); inp.className = 'wnote'; inp.type = 'text'; inp.placeholder = 'scrivi qui…';
    var k = 'n' + i; inp.value = notes[k] || ''; inp.setAttribute('aria-label', li.textContent.trim());
    inp.addEventListener('input', function () { notes[k] = inp.value; try { localStorage.setItem(NK, JSON.stringify(notes)); } catch (e) {} });
    li.appendChild(inp);
  });
  // mappe: un tocco apre l'immagine intera (si ingrandisce con due dita)
  $$('.zmap img, .mappanel img').forEach(function (im) {
    var z = im.closest('.zmap, .mappanel'); if (!z || z.closest('.hzoom')) return;
    z.classList.add('zoomable'); z.setAttribute('role', 'button'); z.setAttribute('aria-label', 'Apri la mappa a tutto schermo');
    z.addEventListener('click', function () { window.open(im.currentSrc || im.src, '_blank'); });
  });
  // pallini della giornata: diventano link alle tappe; nella pagina finale si accende la nave
  $$('section.tappa .prog').forEach(function (pg) {
    var sec = pg.closest('section');
    $$('.pd', pg).forEach(function (d) {
      var t = d.textContent.trim(), id = t === '3' || t === '4' ? 't3' : 't' + t;
      if (!document.getElementById(id)) return;
      var a = document.createElement('a'); a.className = d.className; a.style.cssText = d.style.cssText; a.href = '#' + id; a.textContent = t;
      a.setAttribute('aria-label', 'Vai alla tappa ' + t); if (d.classList.contains('on')) a.setAttribute('aria-current', 'step');
      d.parentNode.replaceChild(a, d);
    });
    if (sec && sec.id === 'fine') { $$('.pd.on', pg).forEach(function (d) { d.classList.remove('on'); d.classList.add('done'); }); var ship = $$('.pl', pg).pop(); if (ship) ship.classList.add('shipon'); }
  });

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

  /* inizio della tappa: la mascotte introduce, poi la scheda colorata con mappa della zona e trasporto */
  $$('section.tappa').forEach(function (sec) {
    var si = $(':scope > .sintro', sec); if (!si) return;
    var sh = $(':scope > .shead', si), tip = $(':scope > .tip', si), go = $(':scope > .go', si), zm = $(':scope > .zmap', sec);
    if (tip) { tip.classList.add('tipintro'); si.insertBefore(tip, si.firstChild); }
    if (!sh) return;
    sh.classList.add('shjoin');
    if (zm) { zm.classList.add('inhead'); sh.appendChild(zm); }
    if (go) { go.classList.add('inhead'); sh.appendChild(go); }
    // il testo del luogo subito sotto la scheda colorata, poi tutti i tasti
    var pl = $(':scope > .plc.h3', sec); if (pl) sec.insertBefore(pl, si.nextSibling);
    if (sec.id === 'fine') return;
    var ex = $(':scope > .blk.extra', sec);
    if (!ex) {
      ex = el('div', 'blk extra', '<div class="bt">➕ Se avanza tempo, qui vicino</div><div class="xnone">Qui non ci sono tappe extra: se siete in anticipo godetevi il posto con calma, oppure passate alla tappa successiva.</div>');
      var prev = $$(':scope > .blk.money, :scope > .blk.phrase, :scope > .blk.frodi', sec).pop() || pl || si;
      sec.insertBefore(ex, prev.nextSibling);
    }
    var bt0 = $('.bt', ex); if (bt0) bt0.textContent = '➕ Se avanza tempo, qui vicino';
    var fc = $(':scope > .fac', sec); if (fc) { var xn = $('.xnone', ex); if (xn) xn.remove(); ex.appendChild(fc); }
    ex.classList.add('xbig');
    // curiosità e storie subito dopo bancomat, frasi e fregature; "Se avanza tempo" in fondo
    var at = $(':scope > .attach', sec);
    if (at) { var pv = $$(':scope > .blk.money, :scope > .blk.phrase, :scope > .blk.frodi', sec).pop() || pl || si; sec.insertBefore(at, pv.nextSibling); }
    var vn = $(':scope > .vnav', sec); sec.insertBefore(ex, vn || null);
  });

  /* curiosità, storie e attività extra: nella tappa solo il titolo, il resto in una finestra dal basso */
  var POPK = { sc: '🤯 Curiosità', lc: '📖 La storia', xc: '➕ Se avanza tempo', facx: '🧭 Meta facoltativa', psc: '📸 Posa da provare', money: '💶 Cambio e bancomat qui vicino', frodi: '⚠️ Occhio alle fregature', phrase: '🗣️ Frasi utili', souv: '🛍️ Souvenir', rest: '🍴 Dove mangiare', food: '😋 Cosa assaggiare', juice: '🍊 Succhi freschi', opts: '🐟 Le opzioni per il pranzo' };
  function kindOf(c) { var l = c.classList; return l.contains('facx') ? 'facx' : l.contains('psc') ? 'psc' : l.contains('money') ? 'money' : l.contains('frodi') ? 'frodi' : l.contains('phrase') ? 'phrase' : l.contains('souv') ? 'souv' : l.contains('rest') ? 'rest' : l.contains('food') ? 'food' : l.contains('juice') ? 'juice' : l.contains('opts') ? 'opts' : l.contains('sc') || l.contains('bc') ? 'sc' : l.contains('lc') ? 'lc' : 'xc'; }
  var popSheet = el('div', 'wdrawer wpopd', '<div class="wd-in"><div class="wd-h"><b></b><button class="wd-x" aria-label="Chiudi">✕</button></div><div class="popb"></div></div>');
  document.body.appendChild(popSheet);
  var popCard = null, popHold = null;
  function popClose() {
    if (popCard) { $$('.inpop', popCard).forEach(function (x) { x.classList.remove('inpop', 'open'); x.classList.add('cmini'); }); popCard.classList.add('cmini'); popCard.classList.remove('open'); popHold.parentNode.replaceChild(popCard, popHold); popCard = popHold = null; }
    popSheet.classList.remove('open');
  }
  function popOpen(card) {
    popClose(); closeAll(); if (typeof semSheet !== 'undefined') semSheet.classList.remove('open');
    popHold = card.cloneNode(true); card.parentNode.replaceChild(popHold, card);
    card.classList.remove('cmini'); if (card.classList.contains('lc')) card.classList.add('open');
    $$('.cmini', card).forEach(function (x) { x.classList.remove('cmini'); x.classList.add('inpop'); if (x.classList.contains('lc')) x.classList.add('open'); });
    var k = kindOf(card);
    $('.wd-h b', popSheet).textContent = POPK[k];
    var body = $('.popb', popSheet); body.innerHTML = ''; var wr = el('div', 'popw ' + (popHold.parentNode.tagName === 'SECTION' ? '' : popHold.parentNode.className), ''); wr.appendChild(card); body.appendChild(wr);
    popCard = card; popSheet.classList.add('open'); $('.wd-in', popSheet).scrollTop = 0;
  }
  // nel tasto: tipo, numero e luogo ("Curiosità 1 sulle Catacombe"), il titolo sotto in piccolo
  var SU = [
    [/^Porto orientale/, 'sul Porto orientale'], [/^Porto/, 'sul porto'], [/^Palazzo di Ras el-Tin/, 'sul Palazzo di Ras el-Tin'],
    [/^Catacombe/, 'sulle Catacombe'], [/^Colonna di Pompeo e Serapeo/, 'sulla Colonna di Pompeo e il Serapeo'], [/^Colonna di Pompeo/, 'sulla Colonna di Pompeo'],
    [/^Bibliotheca/, 'sulla Biblioteca'], [/^Piazza Saad Zaghloul/, 'su piazza Saad Zaghloul e l\'Hotel Cecil'],
    [/^Cattedrale copta/, 'sulla Cattedrale di San Marco'], [/^Via Nabi Daniel/, 'su via Nabi Daniel'], [/^Casa museo di Kavafis/, 'sulla casa di Kavafis'],
    [/^Moschea del Nabi Daniel/, 'sulla moschea del Nabi Daniel e Kom el-Dikka'], [/^Mansheya ed El-Gomrok/, 'su Mansheya ed El-Gomrok'],
    [/^Moschea Abu al-Abbas/, 'sulla moschea di Abu al-Abbas'], [/^Cittadella di Qaitbay/, 'sulla Cittadella di Qaitbay'],
    [/^Piazza Mansheya/, 'su piazza Mansheya e Santa Caterina']
  ];
  // sigla dei luoghi extra sulla mappa A3
  var EAT = /Trianon|Mohamed Ahmed|Kadoura|Caff[eè]|Ristorante|Pasticceria/i;
  var XTAG = [[/Trianon/, 'X1'], [/Hotel Cecil/, 'X2'], [/Mohamed Ahmed/, 'R11'], [/Kavafis/, 'X3'], [/Opera/, 'X4'], [/greco-romano/, 'X5'], [/Kadoura/, 'R12'], [/Acquario/, 'X6'], [/Milite Ignoto/, 'X7']];
  function su(place) {
    place = (place || '').replace(/^📍\s*/, '').replace(/\s*\(.*$/, '').replace(/,.*$/, '').trim();
    for (var i = 0; i < SU.length; i++) if (SU[i][0].test(place)) return SU[i][1];
    return place ? 'su ' + place : '';
  }
  $$('section.tappa').forEach(function (sec) {
    var n = { sc: 0, lc: 0, xc: 0 };
    var n2 = { psc: 0 };
    // ristoranti, bar e ogni posto dove si mangia restano sempre aperti
    $$('.sc, .bwrap .bc, .lc, .xc, .psc, .blk.money, .blk.frodi, .blk.phrase, .blk.souv, .blk.food', sec).forEach(function (c) {
      if (c.closest('.hsample')) return;
      if (c.classList.contains('souv')) { var sb = $('.bt', c); if (sb && /mangiare|Dolci/i.test(sb.textContent)) return; }
      if (c.classList.contains('xc')) { var xb = $('.xh b', c), xn0 = xb ? xb.textContent : ''; if (EAT.test(xn0)) { for (var q0 = 0; q0 < XTAG.length; q0++) if (XTAG[q0][0].test(xn0)) { xb.insertAdjacentHTML('beforebegin', '<span class="xtag">' + XTAG[q0][1] + '</span>'); break; } return; } }
      var k = kindOf(c), lab, sub, ic;
      n[k]++;
      if (k === 'sc' && c.classList.contains('bc')) { var bb2 = $('b', c); lab = 'Curiosità ' + n.sc + ' a tavola'; sub = bb2 ? bb2.textContent : ''; ic = '🤯'; }
      else if (k === 'sc') { var m = $('.sm span', c), t = $('.sh b', c); lab = 'Curiosità ' + n.sc + ' ' + su(m && m.textContent); sub = t ? t.textContent : ''; ic = '🤯'; }
      else if (k === 'lc') { var pl = $('.lh div span', c), tl = $('.lh b', c); lab = 'La storia lunga ' + su(pl && pl.textContent); sub = tl ? tl.textContent.replace(/^📖\s*/, '') : ''; ic = '📖'; }
      else if (k === 'money') { var codes = $$('.mgrid > *', c).map(function (x) { var m = x.textContent.match(/\b[ABC]\d{1,2}\b/); return m ? m[0] : ''; }).filter(Boolean); lab = 'Cambio e bancomat qui vicino'; sub = (codes.length ? codes.join(' · ') + ' · ' : '') + 'tocca per la lista'; ic = '💶'; }
      else if (k === 'frodi') { var tt = $$('.fgrid > *', c).map(function (x) { var bb = $('b', x); return bb ? bb.textContent.trim() : ''; }).filter(Boolean); lab = 'Occhio alle fregature'; sub = tt.length ? tt.join(' · ') : 'tocca per leggere'; ic = '⚠️'; }
      else if (k === 'phrase') { var nf = $$('.fpg > *', c).length; lab = 'Frasi utili qui'; sub = (nf ? nf + ' frasi in arabo · ' : '') + 'tocca per leggerle'; ic = '🗣️'; }
      else if (k === 'souv' || k === 'rest' || k === 'food' || k === 'juice' || k === 'opts') {
        var bh = $('.bt', c), bl = bh ? bh.textContent.trim() : POPK[k];
        ic = (bl.match(/^\S+/) || ['🛍️'])[0]; lab = bl.replace(/^\S+\s*/, '');
        var cods = (c.textContent.match(/\b[RJ]\d{1,2}\b/g) || []).filter(function (v, i, a) { return a.indexOf(v) === i; });
        var nms = $$('.rname', c).map(function (x) { return x.textContent.trim(); }).filter(Boolean);
        sub = cods.length ? cods.join(' · ') : nms.slice(0, 3).join(' · ');
        if (k === 'food') { var nf2 = $$('.cards > *', c).length; sub = nf2 ? nf2 + ' piatti con nome in arabo e prezzo · tocca per vederli' : ''; }
        if (!sub) sub = 'tocca per aprire';
      }
      else if (k === 'psc') { n2.psc++; var pt = $('.pst b', c), pp = $('.ppl', c); lab = 'Posa ' + n2.psc + ' · ' + (pt ? pt.textContent : ''); sub = (pp ? pp.textContent + ' · ' : '') + 'tocca per vedere la posa'; ic = '📸'; }
      else {
        var tx = $('.xh b', c), nm = tx ? tx.textContent : '', tg = '';
        for (var q = 0; q < XTAG.length; q++) if (XTAG[q][0].test(nm)) { tg = XTAG[q][1]; break; }
        if (tg && tx) tx.insertAdjacentHTML('beforebegin', '<span class="xtag">' + tg + '</span>');
        lab = nm; sub = tg ? 'sulla mappa A3: ' + tg + ' · se avanza tempo' : 'stesso edificio · se avanza tempo'; ic = tg || '➕';
      }
      var d = el('div', 'mlab', '<span class="mli' + (/^[A-Z]\d/.test(ic) ? ' mcode' : '') + '">' + ic + '</span><span class="mtx"><b></b><small></small></span>');
      $('b', d).textContent = lab; $('small', d).textContent = sub;
      c.insertBefore(d, c.firstChild);
      c.classList.add('cmini', 'm-' + k); c.setAttribute('role', 'button'); c.setAttribute('tabindex', '0'); c.setAttribute('aria-label', lab);
    });
  });
  // mete facoltative (F1, F4, F5–F7): solo la fascia arancione
  $$('section.tappa .fac').forEach(function (f) {
    var cur = null;
    [].slice.call(f.children).forEach(function (ch) {
      if (ch.classList.contains('plc')) { cur = el('div', 'facx', ''); f.insertBefore(cur, ch); }
      if (cur) cur.appendChild(ch);
    });
    $$('.facx', f).forEach(function (x) { var h = $('h4', x); x.classList.add('cmini'); x.setAttribute('role', 'button'); x.setAttribute('tabindex', '0'); if (h) x.setAttribute('aria-label', h.textContent); });
  });
  document.addEventListener('click', function (e) {
    var c = e.target.closest('.cmini'); if (!c || !c.closest('section.tappa')) return;
    e.preventDefault(); e.stopPropagation(); popOpen(c);
  }, true);
  document.addEventListener('keydown', function (e) { var c = e.target.closest && e.target.closest('.cmini'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); popOpen(c); } });
  popSheet.addEventListener('click', function (e) { if (e.target === popSheet || e.target.closest('.wd-x')) popClose(); });
  window.addEventListener('hashchange', popClose);
  var done = store.get('done') || {};
  $$('.chk li, .cki').forEach(function (li, i) {
    var k = 'c' + i;
    if (done[k]) li.classList.add('done');
    li.addEventListener('click', function () { li.classList.toggle('done'); done[k] = li.classList.contains('done'); store.set('done', done); });
  });
  $$('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });

  /* ================= Cerca nella guida ================= */
  (function () {
    var page = $('#cerca'); if (!page) return;
    var inp = $('#q', page), list = $('.sr-l', page), info = $('.sr-n', page), IDX = null, RES = [];
    var norm = function (x) { return (x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
    var esc = function (x) { return x.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var BLK = 'p,li,td,th,h2,h3,h4,h5,dd,dt,figcaption,.rname,.gpsc';
    function hidden(e, v) { for (var x = e; x && x !== v; x = x.parentElement) { var pa = x.parentElement; if (getComputedStyle(x).display === 'none' && !(pa && pa.classList.contains('cmini')) && !(pa && pa.classList.contains('plc') && pa.closest('.cmini'))) return true; } return false; }
    // testo leggibile: spazi tra un blocco e l'altro, senza l'etichetta del tasto
    function txt(b) { var c = b.cloneNode(true); $$('.mlab', c).forEach(function (x) { x.remove(); }); $$('div,p,li,h2,h3,h4,h5,td,th,dt,dd,br,small,figcaption', c).forEach(function (x) { x.before(' '); x.after(' '); }); $$('b,strong,span,i,em', c).forEach(function (x) { var n = x.nextSibling, a = x.textContent; if (n && n.nodeType === 3 && /[0-9A-Za-zÀ-ÿ.!?:)]$/.test(a) && /^[^\s,.;:!?)\]'’-]/.test(n.nodeValue)) x.after(' '); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
    function build() {
      IDX = [];
      $$('.view', wrap).forEach(function (v) {
        if (v.id === 'cerca') return;
        var vt = v === home ? '🏠 Indice' : (v.classList.contains('tool') ? '🧰 ' : LABEL[v.id] === '🚶' ? '🚶 In cammino · ' : (LABEL[v.id] ? 'Tappa ' + LABEL[v.id] + ' · ' : '')) + title(v.id);
        var on = v.classList.contains('on'); if (!on) v.classList.add('on');   // per leggere gli stili serve la pagina visibile
        var seen = [], texts = {}, w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT);
        for (var n; (n = w.nextNode());) {
          if (!n.nodeValue.trim()) continue;
          var pe = n.parentElement; if (!pe || pe.closest('script,style,template,.mlab,.vnav,svg,button,.htools')) continue;
          var b = pe.closest(BLK); if (!b || b.textContent.length > 500) b = pe;
          if (seen.indexOf(b) >= 0) continue; seen.push(b);
          var t = txt(b); if (t.length < 2 || texts[t] || hidden(b, v)) continue; texts[t] = 1;
          IDX.push({ v: v, vt: vt, el: b, t: t, n: norm(t) });
        }
        if (!on) v.classList.remove('on');
      });
    }
    function snip(t, q) {
      var i = norm(t).indexOf(q); if (i < 0) return esc(t.slice(0, 140));
      var a = Math.max(0, i - 50), z = Math.min(t.length, i + q.length + 90);
      return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, z)) + (z < t.length ? '…' : '');
    }
    var SUG = ['kebda', 'Uber', 'bancomat', 'pesce', 'Cleopatra', 'grazie', 'solo carta', 'souvenir', 'tramonto', 'nave'];
    function run() {
      var raw = inp.value.trim(), q = norm(raw); RES = [];
      if (q.length < 2) { info.textContent = 'Scrivete almeno 2 lettere: cerca in tappe, ristoranti, storie, frasi e strumenti. Oppure provate:'; list.innerHTML = '<div class="sr-sug">' + SUG.map(function (x) { return '<button type="button">' + x + '</button>'; }).join('') + '</div>'; return; }
      if (!IDX) build();
      var words = q.split(/\s+/).filter(Boolean);
      var hits = IDX.filter(function (r) { return words.every(function (x) { return r.n.indexOf(x) >= 0; }); });
      info.textContent = hits.length ? hits.length + (hits.length === 1 ? ' risultato' : ' risultati') + (hits.length > 80 ? ' · ecco i primi 80' : '') : 'Nessun risultato per «' + raw + '». Provate con un\'altra parola.';
      var html = '', last = null;
      hits.slice(0, 80).forEach(function (r, i) { if (r.v !== last) { html += '<div class="sr-g">' + esc(r.vt) + '</div>'; last = r.v; } RES.push(r); html += '<a class="sr-i" href="#' + r.v.id + '" data-i="' + i + '">' + snip(r.t, words[0]) + '</a>'; });
      list.innerHTML = html;
    }
    var tmr = null; inp.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 120); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); run(); } });
    function flashEl(t) { t.classList.remove('srflash'); void t.offsetWidth; t.classList.add('srflash'); setTimeout(function () { t.classList.remove('srflash'); }, 2600); }
    list.addEventListener('click', function (e) {
      var sb = e.target.closest('.sr-sug button'); if (sb) { inp.value = sb.textContent; run(); return; }
      var a = e.target.closest('a.sr-i'); if (!a) return;
      e.preventDefault(); e.stopPropagation();
      var r = RES[+a.getAttribute('data-i')]; if (!r) return;
      var h = '#' + r.v.id; if (location.hash === h) route(); else location.hash = h;
      setTimeout(function () {
        var mini = r.el.closest('.cmini'), tgt = mini || r.el;
        tgt.scrollIntoView({ block: 'center' }); flashEl(tgt);
        if (mini && mini.closest('section.tappa')) setTimeout(function () { popOpen(mini); setTimeout(function () { if (r.el !== mini) { r.el.scrollIntoView({ block: 'center' }); flashEl(r.el); } }, 120); }, 450);
      }, 80);
    });
    function onCerca() { if (location.hash === '#cerca') { if (!inp.value) run(); setTimeout(function () { inp.focus(); }, 60); } }
    window.addEventListener('hashchange', onCerca); setTimeout(onCerca, 0);
    run();
  })();

  var FMAP = {};
  /* ================= Mappa completa: zoom ================= */
  (function () {
    var fm = $('#mappa .fm'); if (!fm) return;
    var box = $('.fm-box', fm), inn = $('.fm-in', fm), Z = [1, 1.6, 2.5, 4], zi = innerWidth < 600 ? 2 : 1, ready = false;
    function setZ(nz, cx, cy) {
      var w = box.clientWidth, h = box.clientHeight;
      if (cx == null) { cx = (box.scrollLeft + w / 2) / inn.offsetWidth; cy = (box.scrollTop + h / 2) / inn.offsetHeight; }
      zi = Math.max(0, Math.min(Z.length - 1, nz));
      if (zi === 0) { inn.style.width = Math.min(w, h * FMJ.w / FMJ.h) + 'px'; inn.style.margin = '0 auto'; } else { inn.style.width = (Z[zi] * 100) + '%'; inn.style.margin = '0'; }
      box.scrollLeft = cx * inn.offsetWidth - w / 2; box.scrollTop = cy * inn.offsetHeight - h / 2;
      fm.setAttribute('data-z', zi);
    }
    fm.addEventListener('click', function (e) { var b = e.target.closest('.fm-z button'); if (!b) return; var d = +b.getAttribute('data-z'); setZ(d === 0 ? 0 : zi + d, d === 0 ? .5 : null, d === 0 ? .5 : null); });
    function init() { if (location.hash === '#mappa' && !ready && box.clientWidth) { ready = true; setZ(zi, .55, .42); } }
    FMAP.center = function (fx, fy) { init(); setZ(Math.max(zi, 2), fx, fy); };
    window.addEventListener('hashchange', function () { setTimeout(init, 30); }); setTimeout(init, 30);
  })();

  /* ================= Dove siamo: pallino GPS sulle mappe ================= */
  (function () {
    var wid = null, wantCenter = null, last = null;
    function btns(t, on) { $$('.geob').forEach(function (b) { b.textContent = t; b.classList.toggle('on', !!on); }); }
    function msg(t) { $$('.geo-msg').forEach(function (m) { m.textContent = t || ''; m.hidden = !t; }); }
    function clear() { $$('.gd, .ga').forEach(function (x) { x.remove(); }); }
    function stop() { if (wid !== null && navigator.geolocation) navigator.geolocation.clearWatch(wid); wid = null; wantCenter = null; clear(); btns('🎯 Dove siamo', false); msg(''); }
    function hhmm(t) { try { return new Date(t).toLocaleTimeString('it-IT', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }); } catch (e) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); } }
    function place(pos) {
      last = pos; var la = pos.coords.latitude, lo = pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0), here = null;
      $$('[data-bb]').forEach(function (b) {
        var bb = b.getAttribute('data-bb').split(',').map(Number);
        var fx = (lo - bb[0]) / (bb[1] - bb[0]), fy = (bb[3] - la) / (bb[3] - bb[2]);
        var d = $(':scope > .gd', b), a = $(':scope > .ga', b);
        if (!(fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1)) { if (d) d.remove(); if (a) a.remove(); return; }
        if (!d) { a = el('i', 'ga', ''); d = el('i', 'gd', ''); b.appendChild(a); b.appendChild(d); }
        d.style.left = a.style.left = fx * 100 + '%'; d.style.top = a.style.top = fy * 100 + '%';
        a.style.width = Math.max(2, acc / (111320 * Math.cos(la * Math.PI / 180)) / (bb[1] - bb[0]) * 200) + '%';
        if (current && current.contains(b) && !here) here = { b: b, d: d, fx: fx, fy: fy };
      });
      msg(here ? '🔵 Siete qui · precisione ±' + acc + ' m · aggiornato alle ' + hhmm(pos.timestamp) : '📡 Posizione trovata (±' + acc + ' m), ma siete fuori da questa mappa: ancora in nave o lontani dalla zona?');
      btns(here ? '🎯 Vi seguo · stop' : '🎯 Fuori mappa · stop', true);
      if (wantCenter && here) { if (here.b.classList.contains('fm-in') && FMAP.center) FMAP.center(here.fx, here.fy); else here.d.scrollIntoView({ block: 'center', behavior: 'smooth' }); wantCenter = null; }
    }
    function err(e) {
      if (e.code === 1) { stop(); msg('🚫 Il telefono non dà la posizione al sito. In Chrome: lucchetto accanto all\'indirizzo ▸ Autorizzazioni ▸ Posizione ▸ Consenti (e GPS acceso).'); }
      else if (!last) msg(e.code === 3 ? '⏳ Il GPS ci mette un po\'… restate all\'aperto, continuo a cercare.' : '📡 GPS non disponibile adesso: controllate che la posizione del telefono sia accesa.');
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.geob'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      if (wid !== null) { stop(); return; }
      if (!navigator.geolocation) { msg('Questo browser non dà la posizione ai siti.'); return; }
      btns('⏳ Cerco il GPS…', true); msg('Se il telefono lo chiede, consentite la posizione: resta sul telefono, il sito non la invia a nessuno.');
      wantCenter = b;
      wid = navigator.geolocation.watchPosition(place, err, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    }, true);
    // il pallino resta aggiornato su tutte le mappe; se si esce dalle pagine con le mappe il GPS si spegne
    window.addEventListener('hashchange', function () { setTimeout(function () { if (wid === null) return; if (!current || !$('[data-bb]', current)) stop(); else if (last) { wantCenter = true; place(last); } }, 120); });
  })();

  /* ================= avvio ================= */
  route();
  fit(); window.addEventListener('resize', fit);
  markNow(); updSem(); setInterval(function () { markNow(); updSem(); }, 30000);
  window.addEventListener('hashchange', updSem);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    // arriva una versione nuova: la pagina si ricarica una volta da sola
    var hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadSW || sessionStorage.getItem('swr')) return;
      sessionStorage.setItem('swr', '1'); location.reload();
    });
    navigator.serviceWorker.register('sw.js').then(function () {
      if (!store.get('offline')) navigator.serviceWorker.ready.then(function () { store.set('offline', 1); toast('✅ Guida salvata sul telefono: da ora funziona anche senza rete.', 4500); });
    }).catch(function () {});
  }
})();
