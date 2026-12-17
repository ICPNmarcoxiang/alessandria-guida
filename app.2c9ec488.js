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
    tMap.insertAdjacentHTML('beforeend', '<p class="wm-i">La mappa con tutto: tappe, ristoranti, succhi, souvenir, cambio, curiosità e luoghi extra (gli stessi codici del poster A3). <b>Toccate un segno</b> per aprire la sua pagina; zoomando i segni restano della stessa grandezza e compaiono le scritte nascoste; <b>con due dita</b> ingrandite e rimpicciolite (anche doppio tocco), con un dito vi spostate. Il <b>pallino blu</b> è la vostra posizione (GPS, funziona anche senza internet e resta sul telefono); quello <b>sbiadito</b> è dove dovreste essere secondo il programma. Le linee sono i <b>tragitti</b> tra le tappe, presi da Google Maps: <span class="nw">🚕 viola</span> in Uber, <span class="nw">🚶 verde</span> a piedi.</p>' +
      '<div class="fm"><div class="fm-z"><button class="geob" type="button">🎯 Dove siamo</button><button type="button" class="fm-rtt on" aria-pressed="true" aria-label="Mostra o nascondi i tragitti">🛣️ Tragitti</button><button type="button" class="fm-lgb" aria-label="Legenda e istruzioni">ℹ️</button></div>' +
      '<div class="geo-msg" hidden></div><div class="fm-box"><div class="fm-in" data-bb="' + FMJ.bb.join(',') + '" style="aspect-ratio:' + FMJ.w + '/' + FMJ.h + '"><img src="' + fmImg.getAttribute('src') + '" alt="Mappa completa di Alessandria con tutte le tappe" loading="lazy">' +
      (function () {
        var b = FMJ.bb, X = function (lo) { return ((lo - b[0]) / (b[1] - b[0]) * 100).toFixed(3) + '%'; }, Y = function (la) { return ((b[3] - la) / (b[3] - b[2]) * 100).toFixed(3) + '%'; };
        var ok = function (h) { return h && document.getElementById(h); };
        return FMJ.warn.map(function (w, i) { return '<span class="mkr wn" role="button" tabindex="0" data-i="w' + i + '" aria-label="Attenzione: zona da fregature" style="left:' + X(w[1]) + ';top:' + Y(w[0]) + '">⚠️</span>'; }).join('') +
          FMJ.pts.map(function (q, i) { var t = ok(q.h) ? 'a' : 'span'; return '<' + t + ' class="fmp mkr pt" data-i="p' + i + '"' + (t === 'span' ? ' role="button" tabindex="0"' : '') + (t === 'a' ? ' href="#' + q.h + '"' : '') + ' aria-label="' + q.c + '" style="left:' + X(q.lon) + ';top:' + Y(q.lat) + ';--c:' + q.col + '"><i></i><span class="ml">' + q.c + '</span></' + t + '>'; }).join('') +
          FMJ.stops.map(function (q, i) { return '<a class="fmp mkr st" data-i="s' + i + '" href="#' + q.h + '" aria-label="' + q.n + '" style="left:' + X(q.lon) + ';top:' + Y(q.lat) + '"><b>' + q.n + '</b><span class="ml">' + q.name + '</span></a>'; }).join('');
      })() +
      '</div></div><div class="fm-info" hidden></div><div class="theo-msg" hidden></div><div class="dest-msg" hidden></div><div class="fm-leg"><span><i class="lg-car"></i>Uber</span><span><i class="lg-walk"></i>a piedi</span><span><i class="lg-theo"></i>dove dovreste essere</span>' + LEG.map(function (l) { return '<span><i class="' + l[0] + '"' + (l[3] ? ' style="background:' + l[3] + '"' : '') + '>' + l[1] + '</i>' + l[2] + '</span>'; }).join('') + '<span>⚠️ fregature</span></div></div>');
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
  var cover = $('.cover', wrap); cover.id = cover.id || 'giornata';
  var home = el('main', 'wdash view', ''); home.id = 'home'; home.setAttribute('aria-label', 'Oggi ad Alessandria'); document.body.appendChild(home);
  [].slice.call(wrap.children).forEach(function (c) { if (c.tagName === 'SECTION' || c === cover) c.classList.add('view'); });
  var ORDER = PLAN.map(function (p) { return p[0]; }).filter(function (id) { return document.getElementById(id); });
  function title(id) { var s = document.getElementById(id), h = s && $('h2', s); return h ? h.textContent.replace(/ADESSO\s*$/, '').trim().replace(/(\w)-(\w)/g, '$1\u2011$2') : id; }

  // tasti tappa precedente / successiva in fondo a ogni tappa
  ORDER.forEach(function (id, i) {
    var p = ORDER[i - 1], n = ORDER[i + 1];
    var nav = el('nav', 'vnav',
      (p ? '<a class="vp" href="#' + p + '"><small>◀ Prima</small><b>' + LABEL[p] + ' · ' + title(p) + '</b></a>' : '<a class="vp" href="#indice"><small>◀ Indice</small><b>Indice della giornata</b></a>') +
      (n ? '<a class="vn" href="#' + n + '"><small>Poi ▶</small><b>' + LABEL[n] + ' · ' + title(n) + '</b></a>' : '<a class="vn" href="#sos"><small>Se serve ▶</small><b>Emergenze</b></a>'));
    document.getElementById(id).appendChild(nav);
  });
  // in fondo agli strumenti: torna indietro
  $$('section.tool').forEach(function (s) { s.appendChild(el('nav', 'vnav', '<a class="vp" href="#indice"><small>◀ Indice</small><b>Indice della giornata</b></a><a class="vn wtools-open" href="#"><small>🧰</small><b>Altri strumenti</b></a>')); });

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
    if (v === home || v === cover) { var f = ORDER[0], dbn = v === home ? dashBn() : null;
      bnav.innerHTML = '<a class="bn-p wtools-open" href="#" aria-label="Apri gli strumenti"><span class="bn-a">🧰</span><span class="bn-t"><small>Utili</small><span class="bn-x">Strumenti</span></span></a>' +
        '<button class="bn-c" type="button" aria-label="Apri l\'elenco delle tappe"><b>☰</b><small>tappe</small></button>' +
        (dbn ? '<a class="bn-n" href="#' + dbn[1] + '" aria-label="' + dbn[0] + ': ' + title(dbn[1]) + '"><span class="bn-t"><small>' + dbn[0] + '</small><span class="bn-x">' + (LABEL[dbn[1]] && LABEL[dbn[1]] !== '🚢' ? LABEL[dbn[1]] + ' · ' : '') + title(dbn[1]) + '</span></span><span class="bn-a">▶</span></a>'
        : '<a class="bn-n" href="#' + f + '" aria-label="Prima tappa: ' + title(f) + '"><span class="bn-t"><small>Si parte</small><span class="bn-x">' + LABEL[f] + ' · ' + title(f) + '</span></span><span class="bn-a">▶</span></a>'); dashFit(); return; }
    if (isTool) { bnav.innerHTML = '<a class="bn-p" href="#home" aria-label="Torna all\'inizio"><span class="bn-a">◀</span><span class="bn-t"><small>Torna</small><span class="bn-x">🏠 Inizio</span></span></a>' +
        '<button class="bn-c" type="button" aria-label="Apri l\'elenco delle tappe"><b>☰</b><small>tappe</small></button>' +
        '<a class="bn-n wtools-open" href="#" aria-label="Altri strumenti"><span class="bn-t"><small>Altri</small><span class="bn-x">🧰 Strumenti</span></span><span class="bn-a">▶</span></a>'; return; }
    if (i < 0) { document.body.classList.remove('has-bnav'); bnav.innerHTML = ''; return; }
    var p = ORDER[i - 1], n = ORDER[i + 1];
    bnav.innerHTML =
      (p ? '<a class="bn-p" href="#' + p + '" aria-label="Tappa precedente: ' + title(p) + '"><span class="bn-a">◀</span><span class="bn-t"><small>Prima</small><span class="bn-x">' + LABEL[p] + ' · ' + title(p) + '</span></span></a>'
         : '<a class="bn-p" href="#home" aria-label="Torna all\'inizio"><span class="bn-a">◀</span><span class="bn-t"><small>Torna</small><span class="bn-x">🏠 Inizio</span></span></a>') +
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
    document.documentElement.classList.toggle('dashmode', v === home);
    if (v === home) renderDash();
    titleEl.textContent = v === home ? 'Alessandria · tappa per tappa' : v === cover ? 'Indice della giornata' : ((v.classList.contains('tool') ? '🧰 ' : (LABEL[v.id] ? LABEL[v.id] + ' · ' : '')) + title(v.id));
    document.title = (v === home ? '' : v === cover ? 'Indice · ' : title(v.id) + ' · ') + 'Alessandria tappa per tappa';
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
    '<button class="wb-now" aria-label="GPS: apre la mappa completa e mostra dove siete">📍 GPS</button>' +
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
    '<a class="wd-a" href="#home">🏠 Inizio</a><a class="wd-a" data-id="giornata" href="#indice">☰ Indice, percorso e strumenti</a>' +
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
    closeAll(); go($('#mappa') ? 'mappa' : 'indice');
    setTimeout(function () { if (GEO.start) GEO.start(); }, 160);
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

  var FMAP = {}, MAPX = {};
  /* ================= Mappa completa a schermo intero (la pagina non scorre) ================= */
  (function () {
    var fm = $('#mappa .fm'); if (!fm) return;
    var tm = $('#mappa'), intro = $('#mappa > .wm-i'), leg = $('.fm-leg', fm);
    var ov = el('div', 'fm-ov', ''); ['.dest-msg', '.fm-info', '.geo-msg', '.theo-msg'].forEach(function (q) { var x = $(q, fm); if (x) ov.appendChild(x); });
    fm.appendChild(ov);
    // pannello ℹ️: tre blocchi ordinati (come si usa · linee e pallini · luoghi)
    var chip = function (c, t) { return '<i class="lg-c" style="background:' + c + '">' + t + '</i>'; };
    var row = function (ic, t) { return '<div class="lg-r"><span class="lg-i">' + ic + '</span><span>' + t + '</span></div>'; };
    var pan = el('div', 'fm-lgp', '<button type="button" class="fm-lgx" aria-label="Chiudi">✕</button><b class="fm-lgt">ℹ️ Come si usa la mappa</b>' +
      '<div class="lg-sec"><h4>Come si usa</h4>' +
        row('👆', '<b>Toccate un segno</b>: dal basso esce una scheda con cos\'è e il tasto per la sua pagina') +
        row('🤏', '<b>Due dita</b> o doppio tocco per ingrandire, un dito per spostarvi') +
        row('🎯', '<b>Dove siamo</b>: la vostra posizione col GPS, anche senza internet') +
        row('🛣️', '<b>Tragitti</b>: accende o spegne le linee tra le tappe') + '</div>' +
      '<div class="lg-sec"><h4>Linee e pallini</h4><div class="lg-g">' +
        row('<i class="lg-car"></i>', 'Uber') + row('<i class="lg-walk"></i>', 'A piedi') +
        row('<i class="lg-gd"></i>', 'Voi (GPS)') + row('<i class="lg-theo"></i>', 'Dove dovreste essere') + '</div>' +
        '<p class="lg-note">Tragitti, tempi e km presi da Google Maps.</p></div>' +
      '<div class="lg-sec"><h4>Luoghi</h4><div class="lg-g">' +
        row('<i class="lg-st">1</i>', 'Tappe') + row(chip('#e67e22', 'F'), 'Facoltative') + row(chip('#2e7d32', 'R'), 'Ristoranti') + row(chip('#00897b', 'J'), 'Succhi') +
        row(chip('#8e44ad', 'S'), 'Souvenir') + row(chip('#b7950b', 'C'), 'Cambio') + row(chip('#6d4c41', 'B'), 'Banca') + row(chip('#1f618d', 'A'), 'Bancomat') +
        row(chip('#d81b60', '★'), 'Curiosità') + row(chip('#3949ab', 'X'), 'Se avanza tempo') + row('⚠️', 'Fregature') + row(chip('#b03a2e', 'R'), 'Locale da evitare') + '</div>' +
        '<p class="lg-note">Lettere e numeri sono gli stessi del poster A3.</p></div>');
    if (intro) intro.remove(); if (leg) leg.remove();
    pan.hidden = true; fm.appendChild(pan);
    fm.addEventListener('click', function (e) {
      if (e.target.closest('.fm-lgb')) { pan.hidden = !pan.hidden; return; }
      if (e.target.closest('.fm-lgx')) pan.hidden = true;
    });
    function lay() {
      var on = current === tm; document.documentElement.classList.toggle('mapmode', on);
      if (!on) return;
      document.body.classList.remove('sc-dn');
      var top = 0; $$('.wbar, .wdots').forEach(function (b) { var r = b.getBoundingClientRect(); if (getComputedStyle(b).display !== 'none') top = Math.max(top, r.bottom); });
      var bn = $('.wbnav'), bot = bn && getComputedStyle(bn).display !== 'none' ? innerHeight - bn.getBoundingClientRect().top : 0;
      var z = parseFloat(wrap.style.zoom) || 1;   // la guida è in .wrap con zoom proporzionale allo schermo
      document.documentElement.style.setProperty('--mt', (top / z).toFixed(1) + 'px'); document.documentElement.style.setProperty('--mb', Math.max(0, bot / z).toFixed(1) + 'px');
      if (FMAP.refit) FMAP.refit();
    }
    // le barre si animano per ~0,2 s: rimisuro a ogni fotogramma per un attimo
    var lt = 0; function layN() { lt = Date.now(); (function f() { lay(); if (Date.now() - lt < 700 && current === tm) requestAnimationFrame(f); })(); }
    FMAP.lay = layN;
    window.addEventListener('hashchange', function () { setTimeout(layN, 0); });
    window.addEventListener('resize', function () { setTimeout(layN, 50); });
    setTimeout(layN, 0); setTimeout(layN, 400);
  })();

  /* ================= Mappa completa: zoom con due dita ================= */
  (function () {
    var fm = $('#mappa .fm'); if (!fm) return;
    var box = $('.fm-box', fm), inn = $('.fm-in', fm), R = FMJ.w / FMJ.h, cur = 0, ready = false, pinchT = 0;
    function fitW() { return Math.min(box.clientWidth, box.clientHeight * R); }
    function maxW() { return Math.max(box.clientWidth * 7, FMJ.w * 2); }
    // nuova larghezza nw, tenendo il punto della mappa (ax, ay: frazioni) sotto il punto (px, py) del riquadro
    function setW(nw, ax, ay, px, py) {
      var w = box.clientWidth, h = box.clientHeight;
      nw = Math.max(fitW(), Math.min(maxW(), nw));
      cur = nw; inn.style.width = nw + 'px'; inn.style.margin = nw < w - 1 ? '0 auto' : '0';
      box.scrollLeft = ax * nw + inn.offsetLeft - px; box.scrollTop = ay * nw / R - py;
      fm.setAttribute('data-z', nw <= fitW() + 1 ? 0 : 1);
      later(); laterD();
    }
    // mattonelle nitide: solo quando l'immagine base verrebbe ingrandita, solo quelle visibili
    var TI = FMJ.tiles, tl = el('div', 'fm-tl', ''), have = {};
    $('img', inn).insertAdjacentElement('afterend', tl);
    function tiles() {
      var W = inn.offsetWidth, H = W * TI.H / TI.W, dpr = window.devicePixelRatio || 1, want = {};
      if (TI && W * dpr > FMJ.w * 1.1) {
        var s = W / TI.W, x0 = box.scrollLeft - inn.offsetLeft, y0 = box.scrollTop, x1 = x0 + box.clientWidth, y1 = y0 + box.clientHeight;
        var c0 = Math.max(0, Math.floor(x0 / (TI.T * s)) - 1), c1 = Math.min(TI.cols - 1, Math.floor(x1 / (TI.T * s)) + 1);
        var r0 = Math.max(0, Math.floor(y0 / (TI.T * s)) - 1), r1 = Math.min(TI.rows - 1, Math.floor(y1 / (TI.T * s)) + 1);
        for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) want[r + '_' + c] = [r, c];
      }
      Object.keys(have).forEach(function (k) { if (!want[k]) { have[k].remove(); delete have[k]; } });
      Object.keys(want).forEach(function (k) {
        if (have[k]) return; var r = want[k][0], c = want[k][1], im = document.createElement('img');
        im.alt = ''; im.decoding = 'async'; im.src = 'fm/' + k + '.webp';
        im.style.left = (c * TI.T / TI.W * 100) + '%'; im.style.top = (r * TI.T / TI.H * 100) + '%';
        im.style.width = (Math.min(TI.T, TI.W - c * TI.T) / TI.W * 100) + '%'; im.style.height = (Math.min(TI.T, TI.H - r * TI.T) / TI.H * 100) + '%';
        tl.appendChild(im); have[k] = im;
      });
    }
    // scritte dei segni: posto a destra, sinistra, sopra o sotto; se non c'è spazio si nascondono (prima le tappe)
    var MK = null;
    function declutter() {
      var W = inn.offsetWidth, H = inn.offsetHeight; if (!W) return;
      if (!MK) MK = $$('.mkr.st, .mkr.pt', inn).map(function (m) { var l = $('.ml', m); return { m: m, l: l, st: m.classList.contains('st'), fx: parseFloat(m.style.left) / 100, fy: parseFloat(m.style.top) / 100, w: l.offsetWidth, h: l.offsetHeight }; });
      if (MK.length && !MK[0].w) MK.forEach(function (k) { k.w = k.l.offsetWidth; k.h = k.l.offsetHeight; });
      var placed = MK.map(function (k) { var r = k.st ? 15 : 6, x = k.fx * W, y = k.fy * H; return [x - r, y - r, x + r, y + r]; });
      function free(a) { for (var i = 0; i < placed.length; i++) { var p = placed[i]; if (a[0] < p[2] && a[2] > p[0] && a[1] < p[3] && a[3] > p[1]) return false; } return true; }
      MK.slice().sort(function (a, b) { return b.st - a.st; }).forEach(function (k) {
        var x = k.fx * W, y = k.fy * H, g = k.st ? 18 : 8, w = k.w + 2, h = k.h + 2, pos = null;
        var C = { r: [x + g, y - h / 2], l: [x - g - w, y - h / 2], t: [x - w / 2, y - g - h], b: [x - w / 2, y + g] };
        ['r', 'l', 't', 'b'].some(function (d) { var a = [C[d][0], C[d][1], C[d][0] + w, C[d][1] + h]; if (free(a)) { placed.push(a); pos = d; return true; } return false; });
        k.m.setAttribute('data-p', pos || 'x');
      });
    }
    var rq = 0; function later() { if (rq) return; rq = requestAnimationFrame(function () { rq = 0; tiles(); }); }
    var dq = 0; function laterD() { clearTimeout(dq); dq = setTimeout(declutter, 90); }
    box.addEventListener('scroll', later, { passive: true });
    function at(px, py) { var W = inn.offsetWidth; return [(box.scrollLeft + px - inn.offsetLeft) / W, (box.scrollTop + py) / (W / R)]; }
    function zoomBy(f, px, py) { if (px == null) { px = box.clientWidth / 2; py = box.clientHeight / 2; } var q = at(px, py); setW(inn.offsetWidth * f, q[0], q[1], px, py); }
    function rel(t) { var r = box.getBoundingClientRect(), z = parseFloat(wrap.style.zoom) || 1; return [(t.clientX - r.left) / z, (t.clientY - r.top) / z]; }
    fm.addEventListener('click', function (e) {
      var b = e.target.closest('.fm-z button'); if (!b || !b.hasAttribute('data-z')) return; var d = +b.getAttribute('data-z');
      if (d === 0) setW(fitW(), .5, .5, box.clientWidth / 2, box.clientHeight / 2); else zoomBy(d > 0 ? 1.6 : 1 / 1.6);
    });
    // pizzico: due dita ingrandiscono/rimpiccioliscono e spostano, il punto tra le dita resta fermo
    var P = null, raf = 0, lastTap = 0;
    function two(e) { var a = rel(e.touches[0]), b = rel(e.touches[1]); return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; }
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { var t = two(e), q = at(t.x, t.y); P = { d0: t.d, w0: inn.offsetWidth, ax: q[0], ay: q[1] }; e.preventDefault(); }
      else if (e.touches.length === 1 && !e.target.closest('a')) {
        // doppio tocco su un punto vuoto: ingrandisce lì
        var now = Date.now(), p = rel(e.touches[0]);
        if (now - lastTap < 320) { e.preventDefault(); lastTap = 0; zoomBy(2, p[0], p[1]); } else lastTap = now;
      }
    }, { passive: false });
    box.addEventListener('touchmove', function (e) {
      if (!P || e.touches.length < 2) return; e.preventDefault(); pinchT = Date.now();
      var t = two(e); cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { setW(P.w0 * t.d / P.d0, P.ax, P.ay, t.x, t.y); });
    }, { passive: false });
    box.addEventListener('touchend', function (e) { if (P && e.touches.length < 2) { P = null; pinchT = Date.now(); } });
    // dopo un pizzico, un dito che si stacca sopra un'etichetta non la apre per sbaglio
    box.addEventListener('click', function (e) { if (Date.now() - pinchT < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
    // computer: rotellina (con o senza Ctrl) sul riquadro = zoom, doppio clic = ingrandisce
    box.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey && !e.altKey) return; e.preventDefault(); var p = rel(e); zoomBy(Math.exp(-e.deltaY / 300), p[0], p[1]); }, { passive: false });
    box.addEventListener('dblclick', function (e) { if (e.target.closest('a')) return; var p = rel(e); zoomBy(2, p[0], p[1]); });
    function init() { if (location.hash === '#mappa' && !ready && box.clientWidth) { ready = true; setW(innerWidth < 600 ? box.clientWidth * 2.5 : box.clientWidth * 1.6, .55, .42, box.clientWidth / 2, box.clientHeight / 2); } }
    FMAP.fit = function (x0, y0, x1, y1) {
      init(); var w = box.clientWidth, h = box.clientHeight, dx = Math.max(x1 - x0, .004), dy = Math.max(y1 - y0, .004);
      // spazio libero: sotto i pulsanti e sopra i messaggi che stanno sulla mappa
      var ov = $('.fm-ov', fm), zb = $('.fm-z', fm), ti = zb ? zb.offsetTop + zb.offsetHeight + 6 : 0, bi = ov && ov.offsetHeight ? ov.offsetHeight + 14 : 0, ah = Math.max(120, h - ti - bi);
      var nw = Math.min(w * .74 / dx, ah * .72 * R / dy); setW(nw, (x0 + x1) / 2, (y0 + y1) / 2, w / 2, ti + ah / 2);
    };
    FMAP.center = function (fx, fy) { init(); setW(Math.max(inn.offsetWidth, box.clientWidth * 2.5), fx, fy, box.clientWidth / 2, box.clientHeight / 2); };
    FMAP.refit = function () { if (ready && cur) { var q = at(box.clientWidth / 2, box.clientHeight / 2); setW(cur, q[0], q[1], box.clientWidth / 2, box.clientHeight / 2); } else init(); };
    window.addEventListener('resize', function () { if (ready && cur) { var q = at(box.clientWidth / 2, box.clientHeight / 2); setW(cur, q[0], q[1], box.clientWidth / 2, box.clientHeight / 2); } });
    window.addEventListener('hashchange', function () { setTimeout(init, 30); }); setTimeout(init, 30);
  })();

  /* ================= Dove siamo: pallino GPS sulle mappe ================= */
  var GEO = {};
  (function () {
    var wid = null, wantCenter = null, last = null;
    function btns(t, on) { $$('.geob').forEach(function (b) { b.textContent = t; b.classList.toggle('on', !!on); }); }
    function msg(t) { $$('.geo-msg').forEach(function (m) { m.textContent = t || ''; m.hidden = !t; }); }
    function clear() { $$('.gd, .ga').forEach(function (x) { x.remove(); }); }
    function stop() { if (wid !== null && navigator.geolocation) navigator.geolocation.clearWatch(wid); wid = null; wantCenter = null; clear(); btns('🎯 Dove siamo', false); msg(''); }
    function hhmm(t) { try { return new Date(t).toLocaleTimeString('it-IT', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }); } catch (e) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); } }
    function place(pos) {
      last = pos; GEO.last = pos; var la = pos.coords.latitude, lo = pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0), here = null;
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
      btns(here ? '🎯 Vi seguo ✕' : '📡 Fuori mappa ✕', true);
      if (MAPX.updDest) MAPX.updDest(la, lo);
      if (wantCenter && MAPX.focus && Date.now() - MAPX.focus < 20000) wantCenter = null;
      if (wantCenter && here) { if (here.b.classList.contains('fm-in') && FMAP.center) FMAP.center(here.fx, here.fy); else here.d.scrollIntoView({ block: 'center', behavior: 'smooth' }); wantCenter = null; }
    }
    function err(e) {
      if (e.code === 1) { stop(); msg('🚫 Il telefono non dà la posizione al sito. In Chrome: lucchetto accanto all\'indirizzo ▸ Autorizzazioni ▸ Posizione ▸ Consenti (e GPS acceso).'); }
      else if (!last) msg(e.code === 3 ? '⏳ Il GPS ci mette un po\'… restate all\'aperto, continuo a cercare.' : '📡 GPS non disponibile adesso: controllate che la posizione del telefono sia accesa.');
    }
    var autoOff = false;
    function start(noCenter) {
      if (!navigator.geolocation) { msg('Questo browser non dà la posizione ai siti.'); return; }
      wantCenter = !noCenter;
      if (wid !== null) { if (last) place(last); return; }
      btns('⏳ Cerco il GPS…', true); msg('Se il telefono lo chiede, consentite la posizione: resta sul telefono, il sito non la invia a nessuno.');
      wid = navigator.geolocation.watchPosition(place, err, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    }
    GEO.start = start;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.geob'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      if (wid !== null) { stop(); autoOff = true; } else start();
    }, true);
    // il pallino resta aggiornato su tutte le mappe; se si esce dalle pagine con le mappe il GPS si spegne
    // sulla mappa completa il GPS si accende da solo (se il permesso non è stato negato e non l'avete spento voi)
    function auto() {
      if (location.hash !== '#mappa' || wid !== null || autoOff || !navigator.geolocation) return;
      var go_ = function () { if (location.hash === '#mappa' && wid === null) start(!!(MAPX.focus && Date.now() - MAPX.focus < 20000)); };
      if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(function (r) { if (r.state !== 'denied') go_(); }, go_); else go_();
    }
    window.addEventListener('hashchange', function () { setTimeout(auto, 400); }); setTimeout(auto, 600);
    window.addEventListener('hashchange', function () { setTimeout(function () { if (wid === null) return; if (!current || !$('[data-bb]', current)) stop(); else if (last) { wantCenter = true; place(last); } }, 120); });
  })();

  /* ================= Percorsi tra le tappe, posizione teorica, meta senza rete ================= */
  var RJ = null; try { RJ = JSON.parse(($('#routes-json') || {}).textContent || 'null'); } catch (e) {}
  (function () {
    var fm = $('#mappa .fm'); if (!fm || !RJ || !FMJ) return;
    var inn = $('.fm-in', fm), bb = FMJ.bb, VH = 1000 * FMJ.h / FMJ.w;
    function fx(lo) { return (lo - bb[0]) / (bb[1] - bb[0]); }
    function fy(la) { return (bb[3] - la) / (bb[3] - bb[2]); }
    function xy(p) { return (fx(p[1]) * 1000).toFixed(1) + ',' + (fy(p[0]) * VH).toFixed(1); }
    var LEGS = {}; RJ.legs.forEach(function (l) { LEGS[l.id] = l; });
    MAPX.legs = LEGS;
    // linee dei tragitti sopra la mappa (non coprono i tocchi sulle etichette)
    var svg = '<svg class="fm-rt" viewBox="0 0 1000 ' + VH.toFixed(1) + '" preserveAspectRatio="none" aria-hidden="true">' +
      RJ.legs.map(function (l) { var d = 'M' + l.pts.map(xy).join('L'); return '<path class="rt-o ' + l.m + '" data-leg="' + l.id + '" d="' + d + '"/><path class="rt ' + l.m + '" data-leg="' + l.id + '" d="' + d + '"/>'; }).join('') +
      RJ.legs.map(function (l) { return '<path class="rt-hit" data-leg="' + l.id + '" d="M' + l.pts.map(xy).join('L') + '"/>'; }).join('') +
      '<line class="dline" x1="0" y1="0" x2="0" y2="0"/></svg>';
    ($('.fm-tl', inn) || $('img', inn)).insertAdjacentHTML('afterend', svg);
    var info = $('.fm-info', fm);
    var NAMES = { '0': 'Porto', '1': 'Catacombe', '2': 'Biblioteca', '3': 'Caffè', '4': 'Kebda', '5': 'Dolci', '6': 'Moschea', '7': 'Pranzo', '8': 'Qaitbay', '9': 'Tramonto', '10': 'Mercati' };
    var UBP = { '0-1': [50, 90], '1-2': [60, 100], '5-6': [45, 80], '9-10': [40, 70], '10-0': [35, 60] };   // EGP per l'auto intera, come nella tabella Uber
    var eu = function (v) { return (v / RATE).toFixed(1).replace(/\.0$/, '').replace('.', ','); };
    function ubp(id) { var u = UBP[id]; return u ? u[0] + '–' + u[1] + ' EGP ≈ ' + eu(u[0]) + '–' + eu(u[1]) + ' €' : ''; }
    function legTxt(l) { return (l.m === 'car' ? '🚕 Uber' : '🚶 A piedi') + ' · ' + l.min + ' · ' + l.km + (l.m === 'car' && UBP[l.id] ? ' · ' + ubp(l.id) : ''); }
    MAPX.legTxt = legTxt; MAPX.ubp = ubp; MAPX.names = NAMES;
    MAPX.showLeg = function (id, nofit) {
      var l = LEGS[id]; if (!l) return;
      setRt(true); fm.classList.add('one'); $$('.fm-rt [data-leg]', fm).forEach(function (p) { p.classList.toggle('sel', p.getAttribute('data-leg') === id); });
      var xs = l.pts.map(function (p) { return fx(p[1]); }), ys = l.pts.map(function (p) { return fy(p[0]); });
      info.innerHTML = '<b>' + l.a + ' ' + NAMES[l.a] + ' → ' + l.b + ' ' + NAMES[l.b] + '</b> · ' + legTxt(l) + ' <small>(Google Maps, via ' + l.via + ')</small> <button type="button" class="fm-all">Tutti i tragitti</button>';
      info.hidden = false; MAPX.focus = Date.now(); if (nofit) return;
      var fit = function () { FMAP.fit(Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)); };
      fit(); setTimeout(fit, 750);
    };
    var rtt = $('.fm-rtt', fm);
    function setRt(on) { fm.classList.toggle('nort', !on); rtt.classList.toggle('on', on); rtt.setAttribute('aria-pressed', on ? 'true' : 'false'); store.set('rt', on ? 1 : 0); }
    MAPX.setRt = setRt; if (store.get('rt') === 0) setRt(false);
    rtt.addEventListener('click', function () { setRt(fm.classList.contains('nort')); });
    fm.addEventListener('click', function (e) {
      if (!e.target.closest('.fm-all')) return;
      fm.classList.remove('one'); $$('.fm-rt .sel', fm).forEach(function (p) { p.classList.remove('sel'); }); info.hidden = true;
    });
    // pulsante "vedi il tragitto" nella card colorata di ogni tappa
    var VL = { t0: '0-1', t1: '0-1', t2: '1-2', w1: '2-3', t3: '3-4', t5: '4-5', t6: '5-6', t7: '6-7', w2: '7-8', t8: '7-8', t9: '8-9', t10: '9-10', fine: '10-0' };
    Object.keys(VL).forEach(function (v) {
      var s = document.getElementById(v), g = s && $('.go', s), l = LEGS[VL[v]]; if (!g || !l) return;
      var b = el('button', 'rtb', '🗺️ <b>Vedi il tragitto ' + l.a + ' → ' + l.b + '</b><small>' + legTxt(l) + ' secondo Google Maps · si vede anche senza rete</small>');
      b.type = 'button'; b.setAttribute('data-leg', l.id); (g.lastElementChild || g).appendChild(b);
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.rtb'); if (!b) return;
      var id = b.getAttribute('data-leg'); MAPX.focus = Date.now(); go('mappa');
      setTimeout(function () { MAPX.showLeg(id); }, 140);
    });

    /* ---- posizione teorica: dove dovreste essere secondo il programma ---- */
    var ST = RJ.stops;
    function m(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
    // [inizio, fine, 'tappa' | tratta]
    var TL = [['00:00', '08:40', '0'], ['08:40', '09:00', '0-1'], ['09:00', '10:00', '1'], ['10:00', '10:30', '1-2'], ['10:30', '12:00', '2'], ['12:00', '12:30', '2-3'],
      ['12:30', '12:45', '3'], ['12:45', '12:52', '3-4'], ['12:52', '13:00', '4'], ['13:00', '13:07', '4-5'], ['13:07', '13:20', '5'], ['13:20', '13:40', '5-6'],
      ['13:40', '14:00', '6'], ['14:00', '14:05', '6-7'], ['14:05', '15:00', '7'], ['15:00', '15:20', '7-8'], ['15:20', '16:30', '8'], ['16:30', '16:40', '8-9'],
      ['16:40', '17:20', '9'], ['17:20', '17:35', '9-10'], ['17:35', '18:30', '10'], ['18:30', '18:50', '10-0'], ['18:50', '24:00', '0']]; MAPX.TL = TL;
    function hav(a, b) { var p = Math.PI / 180, d = Math.pow(Math.sin((b[0] - a[0]) * p / 2), 2) + Math.cos(a[0] * p) * Math.cos(b[0] * p) * Math.pow(Math.sin((b[1] - a[1]) * p / 2), 2); return 12742000 * Math.asin(Math.sqrt(d)); }
    MAPX.hav = hav;
    function along(pts, f) {
      var seg = [], tot = 0; for (var i = 1; i < pts.length; i++) { var d = hav(pts[i - 1], pts[i]); seg.push(d); tot += d; }
      var want = f * tot; for (var k = 0; k < seg.length; k++) { if (want <= seg[k] || k === seg.length - 1) { var t = seg[k] ? Math.min(1, want / seg[k]) : 0; return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]; } want -= seg[k]; }
      return pts[pts.length - 1];
    }
    function theo(t) {
      var x = m(t);
      for (var i = 0; i < TL.length; i++) {
        var a = m(TL[i][0]), b = m(TL[i][1]), k = TL[i][2]; if (x < a || x >= b) continue;
        if (LEGS[k]) { var l = LEGS[k]; return { p: along(l.pts, (x - a) / (b - a)), txt: 'in viaggio ' + l.a + ' ' + NAMES[l.a] + ' → ' + l.b + ' ' + NAMES[l.b] + ' (' + (l.m === 'car' ? '🚕' : '🚶') + ')' }; }
        var lab = k === '0' ? (x < m('08:30') ? 'ancora a bordo, al porto' : x >= m('19:00') ? 'a bordo, al porto' : (x < 600 ? 'allo sbarco, al porto' : 'al varco del porto, verso la nave')) : 'tappa ' + k + ' · ' + NAMES[k];
        return { p: ST[k], txt: lab, at: true };
      }
      return { p: ST['0'], txt: 'al porto' };
    }
    MAPX.theo = theo;
    var tmsg = $('.theo-msg', fm);
    function drawTheo() {
      var n = cairoNow(), r = theo(n.time), today = n.date === DAY;
      $$('[data-bb]').forEach(function (b) {
        var q = b.getAttribute('data-bb').split(',').map(Number), X = (r.p[1] - q[0]) / (q[1] - q[0]), Y = (q[3] - r.p[0]) / (q[3] - q[2]);
        var d = $(':scope > .gt', b);
        if (!(X >= 0 && X <= 1 && Y >= 0 && Y <= 1)) { if (d) d.remove(); return; }
        if (!d) { d = el('i', 'gt', ''); d.title = 'Dove dovreste essere secondo il programma'; b.appendChild(d); }
        d.style.left = X * 100 + '%'; d.style.top = Y * 100 + '%'; d.classList.toggle('at', !!r.at);
      });
      tmsg.innerHTML = '<i class="lg-theo"></i> Programma' + (today ? '' : ' del 24/12') + ', ore ' + n.time + ': <b>' + r.txt + '</b>';
      tmsg.hidden = false;
    }
    drawTheo(); setInterval(drawTheo, 30000); window.addEventListener('hashchange', function () { setTimeout(drawTheo, 60); });

    /* ---- meta scelta senza rete: linea dritta dalla posizione alla meta ---- */
    var dmsg = $('.dest-msg', fm), dline = $('.dline', fm), DEST = null;
    function dir(a, b) {
      var y = Math.sin((b[1] - a[1]) * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180), x = Math.cos(a[0] * Math.PI / 180) * Math.sin(b[0] * Math.PI / 180) - Math.sin(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.cos((b[1] - a[1]) * Math.PI / 180);
      var g = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
      return ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][Math.round(g / 45) % 8];
    }
    function fmtd(d) { return d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; }
    MAPX.updDest = function (la, lo) {
      if (!DEST) return;
      var inside = DEST.x >= 0 && DEST.x <= 1 && DEST.y >= 0 && DEST.y <= 1;
      var t = '📍 Meta: <b>' + DEST.name + '</b>';
      if (la == null) { t += inside ? ' · accendo il GPS per tracciare la linea dalla vostra posizione…' : ' · è fuori da questa mappa.'; dline.classList.remove('on'); }
      else {
        var d = hav([la, lo], DEST.p); t += ' · <b>' + fmtd(d) + '</b> in linea d\'aria, verso <b>' + dir([la, lo], DEST.p) + '</b>' + (d > 1500 ? ' (meglio un Uber)' : ' (circa ' + Math.max(1, Math.round(d * 1.3 / 75)) + ' min a piedi)');
        var X = fx(lo), Y = fy(la);
        if (inside) { dline.setAttribute('x1', X * 1000); dline.setAttribute('y1', Y * VH); dline.setAttribute('x2', DEST.x * 1000); dline.setAttribute('y2', DEST.y * VH); dline.classList.add('on'); }
      }
      dmsg.innerHTML = t + ' <button type="button" class="dest-x">✕ togli</button>'; dmsg.hidden = false;
    };
    MAPX.setDest = function (lat, lon, name) {
      fm.classList.remove('one'); $$('.fm-rt .sel', fm).forEach(function (p) { p.classList.remove('sel'); }); info.hidden = true;
      DEST = { p: [lat, lon], name: name, x: fx(lon), y: fy(lat) };
      var old = $('.gdest', inn); if (old) old.remove();
      if (DEST.x >= 0 && DEST.x <= 1 && DEST.y >= 0 && DEST.y <= 1) { var d = el('i', 'gdest', ''); d.style.left = DEST.x * 100 + '%'; d.style.top = DEST.y * 100 + '%'; inn.appendChild(d); }
      MAPX.focus = Date.now(); MAPX.updDest(null);
      if (GEO.last) { var c = GEO.last.coords; MAPX.updDest(c.latitude, c.longitude); var X = fx(c.longitude), Y = fy(c.latitude);
        if (X >= 0 && X <= 1 && Y >= 0 && Y <= 1) { var f2 = function () { FMAP.fit(Math.min(X, DEST.x), Math.min(Y, DEST.y), Math.max(X, DEST.x), Math.max(Y, DEST.y)); }; f2(); setTimeout(f2, 750); return; } }
      var f3 = function () { FMAP.fit(DEST.x - .02, DEST.y - .015, DEST.x + .02, DEST.y + .015); }; f3(); setTimeout(f3, 750);
    };
    fm.addEventListener('click', function (e) {
      if (!e.target.closest('.dest-x')) return;
      DEST = null; dmsg.hidden = true; dline.classList.remove('on'); var o = $('.gdest', inn); if (o) o.remove();
    });
    MAPX.hasDest = function () { return !!DEST; };
  })();

  /* ---- link a Google Maps senza rete: "apri qui" o "prova su Google Maps" ---- */
  (function () {
    function ll(h) {
      var m = h.match(/query=(-?\d+\.\d+),(-?\d+\.\d+)/) || h.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || h.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      return m ? [+m[1], +m[2]] : null;
    }
    function nameOf(a) {
      var t = a.getAttribute('data-name'); if (t) return t;
      for (var n = a, k = 0; n && k < 7; n = n.parentElement, k++) {
        var h = n.querySelector && n.querySelector('.rname, .lt, h3, h4, h2, .stt h2');
        if (h && h.textContent.trim()) return h.textContent.replace(/\s+/g, ' ').trim().slice(0, 70);
      }
      return 'la meta';
    }
    var pop = el('div', 'offp', '<div class="offc" role="dialog" aria-modal="true" aria-labelledby="offt"><button type="button" class="off-x" aria-label="Chiudi">✕</button>' +
      '<div class="offt" id="offt">📵 Mi sa che non hai connessione</div><p class="offn"></p><div class="offb"><button type="button" class="off-here">🗺️ Apri qui</button><button type="button" class="off-g">Prova su Google Maps</button></div></div>');
    pop.hidden = true; document.body.appendChild(pop);
    var cur = null;
    function close() { pop.hidden = true; cur = null; }
    pop.addEventListener('click', function (e) {
      if (e.target === pop || e.target.closest('.off-x')) { close(); return; }
      if (!cur) return;
      if (e.target.closest('.off-g')) { var h = cur.href; close(); location.href = h; return; }
      if (e.target.closest('.off-here')) {
        var c = cur; close(); MAPX.focus = Date.now(); go('mappa');
        setTimeout(function () { if (MAPX.setDest) MAPX.setDest(c.p[0], c.p[1], c.name); if (GEO.start) GEO.start(true); }, 160);
      }
    });
    function ask(a, p) {
      cur = { href: a.href, p: p, name: nameOf(a) };
      $('.offn', pop).innerHTML = 'Vuoi aprire <b>' + cur.name.replace(/</g, '&lt;') + '</b> sulla mappa della guida? Funziona anche offline: vi mostro la meta e una linea dritta dalla vostra posizione.';
      pop.hidden = false; $('.off-here', pop).focus();
    }
    // la rete c'è davvero? (navigator.onLine dice "sì" anche col Wi-Fi senza internet)
    function probe(ms) {
      return new Promise(function (ok) {
        var done = false, t = setTimeout(function () { if (!done) { done = true; ok(false); } }, ms);
        fetch('https://www.google.com/generate_204?_=' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).then(function () { if (!done) { done = true; clearTimeout(t); ok(true); } }, function () { if (!done) { done = true; clearTimeout(t); ok(false); } });
      });
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="google.com/maps"]'); if (!a || e.defaultPrevented) return;
      var p = ll(a.href); if (!p) return;
      e.preventDefault();
      if (navigator.onLine === false) { ask(a, p); return; }
      var slow = setTimeout(function () { toast('📡 Controllo la connessione…', 2500); }, 450);
      probe(2500).then(function (on) { clearTimeout(slow); if (on) location.href = a.href; else ask(a, p); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
  })();

  // tocco su un segno della mappa: tendina dal basso con cos'è e il tasto per la sua pagina
  (function () {
    var fm = $('#mappa .fm'), FJ = $('#fullmap-json'); if (!fm || !FJ) return;
    var D = JSON.parse(FJ.textContent), cur = null;
    var sh = el('div', 'wdrawer wmkd', '<div class="wd-in"><div class="wd-h"><b></b><button class="wd-x" aria-label="Chiudi">✕</button></div><div class="mkb"></div></div>');
    document.body.appendChild(sh);
    var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var dist2 = function (a, b, c, d) { var x = (d - b) * Math.cos(a * Math.PI / 180); return x * x + (c - a) * (c - a); };
    function pageOf(h) {   // nome della pagina in cui si arriva
      var e = h && document.getElementById(h); if (!e) return '';
      var v = e.classList.contains('view') ? e : e.closest('.view'); if (!v) return '';
      var n = (v.querySelector('h2') || {}).textContent || ''; n = n.trim();
      if (/^t\d+$/.test(v.id)) { var k = v.querySelector('.skick'); return (k ? k.textContent.split('·')[0].trim() + ' · ' : '') + n; }
      return n || v.id;
    }
    function findCard(x) {   // la scheda della cosa dentro la sua pagina, se c'è
      var v = x.h && document.getElementById(x.h); if (!v || (!x.f && !x.fk)) return null;
      var cs = $$('.cmini', v).concat($$('.xc:not(.cmini), .blk:not(.cmini)', v)), c = null;
      if (x.f) c = cs.filter(function (y) { return y.textContent.indexOf(x.f) >= 0; })[0];
      if (!c && x.fk) c = cs.filter(function (y) { return kindOf(y) === x.fk; })[0];
      return c || null;
    }
    function close() { sh.classList.remove('open'); cur = null; }
    function open(m) {
      var id = m.getAttribute('data-i') || '', n = +id.slice(1), x = {};
      if (id[0] === 's') {
        var q = D.stops[n], s = document.getElementById(q.h);
        var kick = s && s.querySelector('.skick'), h2 = s && s.querySelector('h2'), ar = s && s.querySelector('.sar'), bub = s && s.querySelector('.tip .bubble'), mas = s && s.querySelector('.tip img.mas');
        x = { k: '📍 ' + (kick ? kick.textContent.trim() : 'Tappa ' + q.n), t: h2 ? h2.textContent.trim() : q.name, ar: ar ? ar.textContent.trim() : '', d: bub ? bub.innerHTML : '', mas: mas ? mas.getAttribute('src') : '',
          chip: '<b class="mk-st">' + esc(q.n) + '</b>', h: q.h, lat: q.lat, lon: q.lon, go: 'Apri la tappa ' + q.n };
      } else if (id[0] === 'p') {
        var p = D.pts[n], i = p.i || {};
        x = { k: i.k, t: i.t, ar: i.ar, m: i.m, d: i.d ? esc(i.d) : '', chip: '<b class="mk-cd" style="background:' + p.col + '">' + esc(p.c) + '</b>', h: p.h, lat: p.lat, lon: p.lon, f: i.f, fk: i.fk };
      } else if (id[0] === 'w') {
        var w = D.warn[n], best = null, bd = 1e9;   // la tappa più vicina che ha "Occhio alle fregature"
        D.stops.forEach(function (q) { var s = document.getElementById(q.h); if (!s || !s.querySelector('.frodi')) return; var d = dist2(w[0], w[1], q.lat, q.lon); if (d < bd) { bd = d; best = q; } });
        var fr = best && document.getElementById(best.h).querySelector('.frodi'), tt = fr ? $$('.fgrid > *', fr).map(function (y) { var b = $('b', y); return b ? b.textContent.trim() : ''; }).filter(Boolean) : [];
        x = { k: '⚠️ Zona da fregature', t: 'Qui state più attenti', m: best ? 'Vicino alla tappa ' + best.n + ' · ' + best.name : '', d: tt.length ? 'I trucchi da conoscere: <b>' + tt.map(esc).join('</b> · <b>') + '</b>.' : '', chip: '<b class="mk-wn">⚠️</b>',
          h: best && best.h, lat: w[0], lon: w[1], fk: 'frodi', go: 'Leggi «Occhio alle fregature»', nodest: 1 };
      }
      if (!x.t) return;
      if (!x.d && x.f) { var cc = findCard(x); if (cc) { var tx = $$('.xt, .ss, p:not(.op), li', cc).concat($$('p', cc)).map(function (y) { return y.textContent.trim(); }).filter(function (t) { return t.length > 30; })[0]; if (tx) x.d = esc(tx.length > 230 ? tx.slice(0, 230).replace(/\s+\S*$/, '') + '…' : tx); } }
      cur = x;
      $('.wd-h b', sh).textContent = x.k || 'Sulla mappa';
      var pg = x.h ? pageOf(x.h) : '';
      $('.mkb', sh).innerHTML = '<div class="mk-hd">' + x.chip + '<div><h3>' + esc(x.t) + '</h3>' + (x.ar ? '<div class="mk-ar" dir="rtl">' + esc(x.ar) + '</div>' : '') + (x.m ? '<div class="mk-m">' + esc(x.m) + '</div>' : '') + '</div></div>' +
        (x.d ? '<div class="mk-d' + (x.mas ? ' mas' : '') + '">' + (x.mas ? '<img src="' + x.mas + '" alt="">' : '') + '<p>' + x.d + '</p></div>' : '') +
        '<div class="mk-bt">' + (pg ? '<button type="button" class="mk-go"><span>📖</span><span><b>' + esc(x.go || 'Apri la pagina') + '</b><small>' + esc(pg) + '</small></span></button>' : '') +
        (x.nodest ? '' : '<button type="button" class="mk-dest"><span>🧭</span><span><b>Portami qui</b><small>linea da dove siete, anche senza rete</small></span></button>') + '</div>';
      sh.classList.add('open'); $('.wd-in', sh).scrollTop = 0;
    }
    function openPage(x) {
      close(); location.hash = '#' + x.h;
      if (!x.f && !x.fk) return;
      setTimeout(function () {
        var c = findCard(x); if (!c) return;
        if (c.classList.contains('cmini')) { popOpen(c); return; }
        var r = x.f && $$('tr, li', c).filter(function (y) { return y.textContent.indexOf(x.f) >= 0; })[0], t = r || c;   // schede sempre aperte (dove si mangia): ci si porta lì
        t.scrollIntoView({ block: 'center' }); t.classList.remove('mkflash'); void t.offsetWidth; t.classList.add('mkflash');
      }, 380);   // se ha una sua scheda nella pagina, apritela
    }
    function openLeg(id) {
      var l = MAPX.legs && MAPX.legs[id]; if (!l) return;
      MAPX.showLeg(id, true);
      var N = MAPX.names || {}, car = l.m === 'car', tl = (MAPX.TL || []).filter(function (t) { return t[2] === id; })[0];
      var dest = l.b === '0' ? 'fine' : l.b === '4' ? 't3' : 't' + l.b, pr = MAPX.ubp(id);
      cur = { leg: id, h: dest };
      $('.wd-h b', sh).textContent = car ? '🚕 Tragitto in Uber' : '🚶 Tragitto a piedi';
      $('.mkb', sh).innerHTML = '<div class="mk-hd"><b class="mk-cd mk-leg ' + l.m + '">' + (car ? '🚕' : '🚶') + '</b><div><h3>' + l.a + ' ' + esc(N[l.a]) + ' → ' + l.b + ' ' + esc(N[l.b]) + '</h3><div class="mk-m">via ' + esc(l.via) + ' · percorso di Google Maps</div></div></div>' +
        '<div class="mk-st3">' +
          '<div><span>⏱️</span><b>' + esc(l.min) + '</b><small>' + (car ? 'in auto, più l\'attesa' : 'a piedi') + '</small></div>' +
          '<div><span>📏</span><b>' + esc(l.km) + '</b><small>di strada</small></div>' +
          (car && pr ? '<div class="pr"><span>💶</span><b>' + pr.split(' ≈ ')[0] + '</b><small>≈ ' + pr.split(' ≈ ')[1] + ' per l\'auto intera</small></div>'
            : tl ? '<div><span>🕒</span><b>' + tl[0] + '–' + tl[1] + '</b><small>nel programma</small></div>' : '') +
        '</div>' +
        (car && tl ? '<p class="mk-tl">🕒 Nel programma: <b>' + tl[0] + '–' + tl[1] + '</b></p>' : '') +
        '<div class="mk-d"><p>' + (car ? 'Prezzo di riferimento della guida: quello giusto lo mostra l\'app prima di confermare. Se è più del doppio, aspettate 5 minuti o provate Careem o InDrive.'
          : (pr ? 'Stanchi? Un Uber per questo tratto costa circa <b>' + pr + '</b> per l\'auto intera.' : 'Tempo di Google Maps a passo normale: con le soste per le foto contate qualche minuto in più.')) + '</p></div>' +
        '<div class="mk-bt"><button type="button" class="mk-go"><span>📖</span><span><b>' + (l.b === '0' ? 'Apri il rientro al porto' : 'Apri la tappa ' + l.b) + '</b><small>' + esc(pageOf(dest)) + '</small></span></button>' +
        '<button type="button" class="mk-fit"><span>🔎</span><span><b>Inquadra tutto il tragitto</b><small>la mappa si sposta sulla linea</small></span></button></div>';
      sh.classList.add('open'); $('.wd-in', sh).scrollTop = 0;
    }
    fm.addEventListener('click', function (e) {
      var r = e.target.closest && e.target.closest('.rt-hit');
      if (r && fm.contains(r)) { e.preventDefault(); e.stopPropagation(); openLeg(r.getAttribute('data-leg')); return; }
      var m = e.target.closest('.mkr'); if (!m || !fm.contains(m) || !m.hasAttribute('data-i')) return;
      e.preventDefault(); e.stopPropagation(); open(m);
    });
    fm.addEventListener('keydown', function (e) { var m = e.target.closest && e.target.closest('.mkr[data-i]'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(m); } });
    sh.addEventListener('click', function (e) {
      if (e.target === sh || e.target.closest('.wd-x')) { close(); return; }
      if (!cur) return; var x = cur;
      if (e.target.closest('.mk-fit')) { close(); MAPX.showLeg(x.leg); return; }
      if (e.target.closest('.mk-go')) { if (x.leg) { close(); location.hash = '#' + x.h; } else openPage(x); }
      else if (e.target.closest('.mk-dest')) { close(); if (MAPX.setDest) MAPX.setDest(+x.lat, +x.lon, x.t); if (GEO.start) GEO.start(true); }
    });
    window.addEventListener('hashchange', function () { if (location.hash !== '#mappa') close(); });
  })();

  // Chiudi: il messaggio non torna finché la guida resta aperta (torna alla prossima apertura, solo nella sua fascia oraria).
  // Non mostrare più: non torna mai più su questo telefono.
  var WVIG_SHUT = {};
  // la sera, al rientro a bordo: SOLO il 24/12/2026 dalle 18:45 a mezzanotte (ora del Cairo), una volta sola
  function wvigSera() {
    var n = cairoNow();
    if (n.date !== '2026-12-24' || n.time < '18:45' || store.get('sera') || WVIG_SHUT.sera) return;
    var mas = document.querySelector('img[src*="mascot_s_pollice"]') || document.querySelector('img[src*="mascot_s_ciao"]');
    var v = el('div', 'wvig', '<div class="wvig-c night" lang="zh-Hans" role="dialog" aria-modal="true" aria-label="今天辛苦啦">' +
      '<div class="wvig-sn" aria-hidden="true">✦ ☾ ✧ ❄ ✧ ☾ ✦</div>' +
      (mas ? '<img class="wvig-m" src="' + mas.getAttribute('src') + '" alt="">' : '') +
      '<div class="wvig-k">12月24日 · 回到船上啦 🛳️</div>' +
      '<div class="wvig-h">今天辛苦啦！🌙</div>' +
      '<p class="np">从地下墓穴一路逛到<span class="nw">夕阳下的城堡，</span><span class="nw">你今天肯定表现得超级棒！👏</span></p>' +
      '<p class="np">今天走了不少路，回船舱<span class="nw">好好休息一下吧 😌</span></p>' +
      '<p class="np">在这里，我先偷偷提前祝你：<span class="nw"><b>圣诞快乐！</b>🎄✨</span></p>' +
      '<div class="wvig-f">Marco 和 Mishmish（喵～）🐾</div>' +
      '<div class="wvig-b one"><button type="button" class="wvig-x">收到！晚安 🌙</button></div><button type="button" class="wvig-no">不再显示 · non mostrare più</button></div>');
    document.body.appendChild(v);
    requestAnimationFrame(function () { v.classList.add('open'); });
    v.addEventListener('click', function (e) {
      var no = e.target.closest('.wvig-no');
      if (e.target === v || no || e.target.closest('.wvig-x')) { WVIG_SHUT.sera = 1; if (no) store.set('sera', 1); v.classList.remove('open'); setTimeout(function () { v.remove(); }, 260); }
    });
  }

  // auguri della Vigilia: SOLO il 24/12/2026, ora del Cairo, verso l'arrivo della nave (07:00–11:00), una volta sola
  function wvigMattina() {
    var n = cairoNow();
    if (n.date !== '2026-12-24' || n.time < '07:00' || n.time >= '11:00' || store.get('vigilia') || WVIG_SHUT.vigilia) return;
    var mas = document.querySelector('img[src*="mascot_s_ciao"]');
    var v = el('div', 'wvig', '<div class="wvig-c" role="dialog" aria-modal="true" aria-label="Buona Vigilia">' +
      '<div class="wvig-sn" aria-hidden="true">✦ ✧ ❄ ✦ ✧ ❄ ✦</div>' +
      (mas ? '<img class="wvig-m" src="' + mas.getAttribute('src') + '" alt="">' : '') +
      '<div class="wvig-k">24 dicembre · in arrivo ad Alessandria</div>' +
      '<div class="wvig-h">🎄 <span class="nw">Buona Vigilia</span> <span class="nw">di Natale!</span></div>' +
      '<p class="wvig-ar" dir="rtl">عيد ميلاد مجيد · أهلاً بكم في الإسكندرية</p>' +
      '<p class="wvig-tr"><i>ʿīd milād magīd · ahlan bīkum fil-Iskandariyya</i><br>Buon Natale · Benvenuti ad Alessandria</p>' +
      '<p>Oggi la Vigilia la passiamo sulla costa dove Alessandro Magno disegnò una città con la farina: catacombe, la nuova Biblioteca, caffè alla turca, il tramonto dal forte di Qaitbay. Buona visita, e godetevi <span class="nw">ogni tappa!</span></p>' +
      '<p class="wvig-r">🛳️ Ricordate: <b>a bordo entro le 19:00</b>.</p>' +
      '<div class="wvig-f">Marco e Mishmish 🐾</div>' +
      '<div class="wvig-b"><button type="button" class="wvig-go">🚢 Si parte: tappa 0</button><button type="button" class="wvig-x">Chiudi</button></div><button type="button" class="wvig-no">Non mostrare più</button></div>');
    document.body.appendChild(v);
    requestAnimationFrame(function () { v.classList.add('open'); });
    v.addEventListener('click', function (e) {
      var go_ = e.target.closest('.wvig-go');
      var no = e.target.closest('.wvig-no');
      if (e.target === v || go_ || no || e.target.closest('.wvig-x')) { WVIG_SHUT.vigilia = 1; if (no) store.set('vigilia', 1); v.classList.remove('open'); setTimeout(function () { v.remove(); }, 260); if (go_) go('t0'); }
    });
  }

  // i due messaggi del 24/12 sono già nel sito salvato sul telefono (funzionano senza rete):
  // si controlla l'ora all'apertura, ogni 20 secondi mentre la guida è aperta e ogni volta che si torna sulla guida
  function wvigCheck() { if (document.querySelector('.wvig')) return; wvigMattina(); if (!document.querySelector('.wvig')) wvigSera(); }
  wvigCheck();
  setInterval(function () { if (!document.hidden) wvigCheck(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wvigCheck(); });
  window.addEventListener('pageshow', wvigCheck); window.addEventListener('focus', wvigCheck);


  /* ================= cruscotto: la home di oggi, tutta in uno schermo ================= */
  var DT = { '0': ['08:30', '08:40'], '1': ['09:00', '10:00'], '2': ['10:30', '12:00'], '3': ['12:30', '12:45'], '4': ['12:45', '13:00'], '5': ['13:00', '13:20'],
    '6': ['13:40', '14:00'], '7': ['14:00', '15:00'], '8': ['15:20', '16:30'], '9': ['16:30', '17:20'], '10': ['17:35', '18:30'] };
  var DSEQ = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'fine'];
  function dPage(k) { return k === 'fine' ? 'fine' : (k === '3' || k === '4') ? 't3' : 't' + k; }
  function dName(k) { return k === '3' ? 'Caffè egiziano' : k === '4' ? 'Kebda' : title(dPage(k)); }
  function dMin(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function dDur(m) { m = Math.max(0, Math.round(m)); var h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; }
  function dMas(k) { var i = $('img[src*="mascot_s_' + k + '_"]'); return i ? i.getAttribute('src') : ''; }
  function dNow() { var q = (location.search.match(/[?&]ora=(\d\d:\d\d)/) || [])[1]; return q ? { date: DAY, time: q, prova: 1 } : cairoNow(); }
  function dLeg(a, b) { var L = MAPX.legs || {}, l = L[a + '-' + (b === 'fine' ? '0' : b)]; if (!l) return '';
    return (l.m === 'car' ? '🚕 Uber ' : '🚶 a piedi ') + l.min + ' · ' + l.km + (l.m === 'car' && MAPX.ubp ? ' · ' + MAPX.ubp(l.id).split(' ≈')[0] : ''); }
  function dState() {
    var n = dNow(), t = n.time, x = dMin(t);
    if (n.date < DAY) return { k: 'pre', n: n };
    if (n.date > DAY) return { k: 'post', n: n };
    if (t < '08:30') return { k: 'alba', n: n, x: x };
    if (t >= '19:00') return { k: 'sera', n: n, x: x };
    var TL = MAPX.TL || [], sg = null;
    for (var i = 0; i < TL.length; i++) if (x >= dMin(TL[i][0]) && x < dMin(TL[i][1])) { sg = TL[i]; break; }
    return { k: 'day', n: n, x: x, sg: sg || ['18:50', '24:00', '0'] };
  }
  // per la barra in basso: [etichetta, pagina]
  function dashBn() {
    var st = dState();
    if (st.k === 'pre' || st.k === 'post') return null;
    if (st.k === 'alba') return ['Si parte alle 08:30', 't0'];
    if (st.k === 'sera') return ['A bordo', 'fine'];
    var k = st.sg[2], dest = k.indexOf('-') > 0 ? k.split('-')[1] : k;
    if (dest === '0' && st.x >= dMin('18:30')) dest = 'fine';
    return [k.indexOf('-') > 0 ? 'In arrivo' : 'Siete qui', dPage(dest)];
  }
  function renderDash() {
    var st = dState(), x = st.x, day = st.k === 'day', h = '';
    var now = { lab: '', h: '', line: '', chip: '', page: 't0', mas: 'indica', pct: -1, mid: '' }, nx = null, ship = null;
    var TILES_DAY = [['mappa', '🗺️', 'Mappa', 'dove siamo, anche offline'], ['cambio', '💱', 'Cambio', '1 € = ' + RATE + ' EGP'], ['uber', '🚕', 'Uber', 'prezzi giusti e frasi'], ['frasi', '🗣️', 'Frasi', 'arabo per taxi e bar']];
    var TILES_PRE = [['meteo', '🌤️', 'Meteo', 'cosa indossare'], ['zaino', '🎒', 'Zaino', 'documenti e contanti'], ['nave', '🚢', 'Nave', 'orari e punto d\'incontro'], ['mappa', '🗺️', 'Mappa', 'tutte le tappe']];
    var tiles = TILES_DAY;
    if (st.k === 'pre') {
      var dd = Math.round((Date.parse(DAY) - Date.parse(st.n.date)) / 864e5);
      now = { lab: 'Il giorno di Alessandria', h: 'Giovedì 24 dicembre', line: 'tra <b>' + dd + (dd === 1 ? ' giorno' : ' giorni') + '</b> · sbarco alle 08:30', chip: '<span class="dc-o">⚪ Il 24 qui compare la tappa del momento</span>', page: 'indice', mas: 'valigia', pct: 0, mid: '11 tappe' };
      nx = { sm: 'Si comincia il 24, alle 08:30', b: '0 · ' + dName('0'), d: 'poi in Uber alle Catacombe', page: 't0', ic: '🚢' };
      ship = { sm: 'Nave in porto 08:00–22:00', b: 'a bordo entro le 19:00', page: 'nave' };
      tiles = TILES_PRE;
    } else if (st.k === 'post') {
      now = { lab: 'Il viaggio', h: 'Alessandria, 24 dicembre 2026', line: 'La guida resta qui, per ricordare la giornata', page: 'indice', mas: 'ciao' };
      nx = { sm: 'Rileggete', b: 'Le 11 tappe e il percorso', d: 'tutte le storie restano nella guida', page: 'indice', ic: '📖' };
    } else if (st.k === 'alba') {
      now = { lab: 'Ancora a bordo · sbarco alle 08:30', h: dName('0'), line: 'tra <b>' + dDur(510 - x) + '</b> si scende', page: 't0', mas: 'passaporto', pct: 0, mid: 'tappa 0 su 10' };
      nx = { sm: 'Poi, alle ' + DT['1'][0], b: '1 · ' + dName('1'), d: dLeg('0', '1'), page: 't1', ic: '🚕' };
    } else if (st.k === 'sera') {
      now = { lab: 'Giornata finita', h: 'Buona serata! 🌙', line: 'La nave riparte alle 22:00', page: 'fine', mas: 'pollice', pct: 100, mid: 'tutte le tappe' };
      nx = { sm: 'Rileggete', b: 'Le tappe di oggi', d: 'storie, foto e pose nell\'indice', page: 'indice', ic: '📖' };
      ship = { sm: 'A bordo entro le 19:00', b: 'siete a bordo? 🛳️', page: 'nave' };
    } else {
      var k = st.sg[2], leg = k.indexOf('-') > 0, dest = leg ? k.split('-')[1] : k;
      if (dest === '0' && x >= dMin('18:30')) dest = 'fine';
      var left = dMin(st.sg[1]) - x, num = dest === 'fine' ? '🚢' : dest;
      if (leg) {
        var from = k.split('-')[0], car = ((MAPX.legs || {})[k] || {}).m === 'car';
        now.lab = (car ? '🚕 In Uber' : '🚶 A piedi') + ' verso ' + (dest === 'fine' ? 'la nave' : 'la tappa ' + dest);
        now.line = 'arrivo alle <b>' + st.sg[1] + '</b> · <span class="nw">' + dLeg(from, dest).replace(/^\S+ (Uber|a piedi) /, '').split(' · ').slice(0, 2).join(' · ') + '</span>';
        now.mas = 'mappa';
      } else if (dest === 'fine') {
        now.lab = 'Al porto: rientro a bordo'; now.line = 'entro le <b>19:00</b> · ancora ' + dDur(1140 - x); now.mas = 'orologio';
      } else {
        now.lab = dest === '0' ? 'Sbarco · tappa 0' : 'Siete alla tappa ' + dest;
        now.line = '<b>' + DT[dest][0] + '–' + DT[dest][1] + '</b> · ancora ' + dDur(left);
      }
      now.h = (dest === 'fine' ? 'Rientro a bordo' : dName(dest)); now.page = dPage(dest); now.num = num;
      now.pct = Math.max(0, Math.min(100, (x - 510) / (1140 - 510) * 100));
      now.mid = dest === 'fine' ? 'rientro' : 'tappa ' + dest + ' su 10';
      var sid = (stopAt(st.n.time) || [])[0] || 'fine', sc = semOf(sid === 'dopo' ? 'fine' : sid, st.n.time);
      if (sc) now.chip = '<span class="dc-s ' + sc + '"><i></i>' + SEMTXT[sc].slice(3).replace(/^s/, 'S') + (st.n.prova ? ' <small>(prova)</small>' : '') + '</span>';
      var ni = DSEQ.indexOf(dest), nk = DSEQ[ni + 1];
      if (nk) nx = { sm: nk === 'fine' ? 'Poi, entro le 19:00' : 'Poi, alle ' + DT[nk][0], b: nk === 'fine' ? '🚢 Rientro a bordo' : nk + ' · ' + dName(nk), d: dLeg(dest, nk), page: dPage(nk), ic: ((MAPX.legs || {})[dest + '-' + (nk === 'fine' ? '0' : nk)] || {}).m === 'car' ? '🚕' : '🚶' };
    }
    if (!ship && st.k !== 'post') { var lf = 1140 - (x || 0); ship = { sm: 'A bordo entro le 19:00', b: 'tra ' + dDur(lf), page: 'nave', urg: lf <= 60 }; }
    h += '<a class="dnow" href="#' + now.page + '"><img class="dmas" src="' + dMas(now.mas) + '" alt=""><span class="dlab">' + now.lab + '</span>' +
      '<b class="dh">' + now.h + '</b><span class="dline">' + now.line + '</span>' + (now.chip || '') +
      (now.pct >= 0 ? '<span class="dbar"><i style="width:' + now.pct.toFixed(1) + '%"></i></span><span class="dbl"><span>08:30 sbarco</span><span>' + now.mid + '</span><span>19:00 a bordo</span></span>' : '') + '</a>';
    if (nx) h += '<a class="dnx" href="#' + nx.page + '"><span class="dic">' + nx.ic + '</span><span class="dnt"><small>' + nx.sm + '</small><b>' + nx.b + '</b><small>' + (nx.d || '') + '</small></span><span class="dgo">Apri ▶</span></a>';
    if (ship) h += '<a class="dship' + (ship.urg ? ' urg' : '') + '" href="#' + ship.page + '"><span class="dsi">🛳️</span><span><small>' + ship.sm + '</small><b>' + ship.b + '</b></span></a>';
    h += '<div class="dtiles">' + tiles.map(function (t) { return '<a class="dtile" href="#' + t[0] + '"><span class="dte">' + t[1] + '</span><b>' + t[2] + '</b><small>' + t[3] + '</small></a>'; }).join('') + '</div>';
    h += '<a class="dall" href="#indice"><i>☰</i><span><b>Indice della giornata</b>, percorso e strumenti</span><i>›</i></a>';
    if (home.getAttribute('data-h') !== h) { home.innerHTML = h; home.setAttribute('data-h', h); home.setAttribute('data-k', st.k); }
  }
  // il cruscotto riempie lo spazio fra le barre: in alto 90 px, in basso la barra dei tasti
  function dashFit() { var b = $('.wbnav'); if (b && home) home.style.setProperty('--dbn', (b.offsetHeight || 64) + 'px'); }
  window.addEventListener('resize', dashFit);
  setInterval(function () { if (current === home && !document.hidden) { renderDash(); setBnav(home); } }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && current === home) { renderDash(); setBnav(home); } });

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
