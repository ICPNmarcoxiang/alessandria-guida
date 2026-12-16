(function () {
  'use strict';
  var RATE = 60; // EGP per 1 €
  var DAY = '2026-12-24';
  // [id sezione, inizio, fine, nome breve]
  var PLAN = [
    ['t0', '08:00', '09:00', 'Porto, allo sbarco'], ['t1', '09:00', '10:00', 'Catacombe'],
    ['t2', '10:00', '12:00', 'Biblioteca'], ['w1', '12:00', '12:30', 'Passeggiata sulla Corniche'],
    ['t3', '12:30', '13:00', 'Caffè e kebda'], ['t5', '13:00', '13:20', 'Dolci'],
    ['t6', '13:20', '14:00', 'Moschea'], ['t7', '14:00', '15:00', 'Pranzo'],
    ['w2', '15:00', '15:20', 'Anfushi → Qaitbay'], ['t8', '15:20', '16:30', 'Qaitbay'],
    ['t9', '16:30', '17:20', 'Corniche e tramonto'], ['t10', '17:20', '18:30', 'Mercati di Mansheya'],
    ['fine', '18:30', '19:00', 'Rientro a bordo']
  ];
  var wrap = document.querySelector('.wrap');
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('alex26:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('alex26:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- adattamento alla larghezza dello schermo ---------- */
  var DESIGN = wrap.getBoundingClientRect().width || 454;
  function fit() {
    var w = document.documentElement.clientWidth;
    var z = Math.min(1.5, w / DESIGN);
    wrap.style.zoom = z.toFixed(4);
  }
  fit();
  window.addEventListener('resize', fit);

  /* ---------- ora del Cairo ---------- */
  function cairoNow() {
    var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var hh = p.hour === '24' ? '00' : p.hour;
    return { date: p.year + '-' + p.month + '-' + p.day, time: hh + ':' + p.minute };
  }
  function stopAt(t) {
    if (t < PLAN[0][1]) return null;
    for (var i = 0; i < PLAN.length; i++) if (t < PLAN[i][2]) return PLAN[i];
    return 'dopo';
  }

  /* ---------- barra in alto ---------- */
  var bar = document.createElement('div');
  bar.className = 'wbar';
  bar.innerHTML = '<button class="wb-menu" aria-label="Indice">☰</button>' +
    '<div class="wb-mid"><b class="wb-title">Alessandria · tappa per tappa</b><span class="wb-clock"></span></div>' +
    '<button class="wb-now" aria-label="Dove dovremmo essere adesso">📍 Adesso</button>' +
    '<button class="wb-cur" aria-label="Convertitore">💱</button>';
  document.body.appendChild(bar);
  var prog = document.createElement('div'); prog.className = 'wprog'; bar.appendChild(prog);

  /* indice a scomparsa: copia delle righe dell'indice di copertina */
  var drawer = document.createElement('div');
  drawer.className = 'wdrawer';
  var rows = [].slice.call(document.querySelectorAll('#indice a.drow'));
  drawer.innerHTML = '<div class="wd-in"><div class="wd-h"><b>Indice della giornata</b><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    '<a class="wd-a" href="#indice" data-go="1">🏠 Inizio e copertina</a>' +
    rows.map(function (a) {
      var b = a.querySelector('.dtt b'), t = a.querySelector('.dt'), n = a.querySelector('.dnum');
      return '<a class="wd-a" href="' + a.getAttribute('href') + '" style="--c:' + (a.style.getPropertyValue('--c') || '#2b2140') + '"><span class="wd-n">' + (n ? n.textContent : '') + '</span><span><b>' + (b ? b.textContent : '') + '</b><small>' + (t ? t.textContent : '') + '</small></span></a>';
    }).join('') +
    '<a class="wd-a" href="#sos">🆘 Contatti di emergenza</a></div>';
  document.body.appendChild(drawer);
  var sos = document.querySelector('section.appx'); if (sos) sos.id = 'sos';
  function toggleDrawer(open) { drawer.classList.toggle('open', open); }
  bar.querySelector('.wb-menu').onclick = function () { toggleDrawer(!drawer.classList.contains('open')); };
  drawer.onclick = function (e) { if (e.target === drawer || e.target.closest('.wd-x') || e.target.closest('a')) toggleDrawer(false); };

  /* titolo della sezione visibile + barra di avanzamento */
  var secs = [].slice.call(document.querySelectorAll('section.sec'));
  function secTitle(s) {
    var h = s.querySelector('h2'); var k = s.querySelector('.skick');
    return (k ? k.textContent.split('·')[0].trim() + ' · ' : '') + (h ? h.textContent.trim() : '');
  }
  var titleEl = bar.querySelector('.wb-title'), ticking = false;
  function onScroll() {
    ticking = false;
    var y = 70, cur = null;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= y) cur = secs[i]; else break; }
    titleEl.textContent = cur ? secTitle(cur) : 'Alessandria · tappa per tappa';
    var h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* orologio del Cairo e tappa "adesso" */
  var clock = bar.querySelector('.wb-clock');
  function markNow() {
    var n = cairoNow();
    clock.textContent = '🇪🇬 ' + n.time + ' al Cairo';
    document.querySelectorAll('section.sec.now').forEach(function (s) { s.classList.remove('now'); });
    document.querySelectorAll('.nowtag').forEach(function (s) { s.remove(); });
    if (n.date !== DAY) return;
    var st = stopAt(n.time);
    if (!st || st === 'dopo') return;
    var s = document.getElementById(st[0]);
    if (s) { s.classList.add('now'); var h = s.querySelector('h2'); if (h) h.insertAdjacentHTML('beforeend', '<span class="nowtag">ADESSO</span>'); }
  }
  markNow(); setInterval(markNow, 30000);

  var toastEl = document.createElement('div'); toastEl.className = 'wtoast'; document.body.appendChild(toastEl);
  var toastT;
  function toast(html, ms) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 5000); }
  function go(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  bar.querySelector('.wb-now').onclick = function () {
    var n = cairoNow(), st = stopAt(n.time);
    var today = n.date === DAY;
    if (st === null) { toast(today ? 'Sono le ' + n.time + ' al Cairo: si scende dalla nave alle 08:30. Ripassate lo zaino!' : 'Il 24 dicembre, alle ' + n.time + ' (ora del Cairo), sareste ancora a bordo: si scende alle 08:30.'); go('t0'); return; }
    if (st === 'dopo') { toast(today ? 'Sono le ' + n.time + ': dovreste essere a bordo. La nave riparte alle 22:00.' : 'Il 24 dicembre, alle ' + n.time + ' (ora del Cairo), sareste già a bordo.'); go('fine'); return; }
    toast((today ? 'Adesso (' + n.time + ' al Cairo)' : 'Il 24 dicembre alle ' + n.time + ' (ora del Cairo)') + ' dovreste essere qui: <b>' + st[3] + '</b> (' + st[1] + '–' + st[2] + ').');
    go(st[0]);
  };

  /* ---------- convertitore EGP / € ---------- */
  var conv = document.createElement('div');
  conv.className = 'wconv';
  conv.innerHTML = '<div class="wc-h"><b>💱 Convertitore</b><small>1 € = ' + RATE + ' EGP</small><button class="wd-x" aria-label="Chiudi">✕</button></div>' +
    '<label>EGP<input type="number" inputmode="decimal" class="wc-egp" placeholder="es. 150"></label>' +
    '<label>€<input type="number" inputmode="decimal" class="wc-eur" placeholder="es. 2,5"></label>' +
    '<div class="wc-q">' + [20, 50, 100, 200, 500, 1000].map(function (v) { return '<button data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>' +
    '<p class="wc-n">Uber: confrontate il prezzo dell\'app con il riferimento della tappa.</p>';
  document.body.appendChild(conv);
  var ie = conv.querySelector('.wc-egp'), iu = conv.querySelector('.wc-eur');
  function fmt(x) { return (Math.round(x * 100) / 100).toLocaleString('it-IT'); }
  ie.oninput = function () { iu.value = ie.value === '' ? '' : (parseFloat(ie.value) / RATE).toFixed(2); };
  iu.oninput = function () { ie.value = iu.value === '' ? '' : Math.round(parseFloat(iu.value) * RATE); };
  conv.querySelectorAll('.wc-q button').forEach(function (b) { b.onclick = function () { ie.value = b.dataset.v; ie.oninput(); }; });
  bar.querySelector('.wb-cur').onclick = function () { conv.classList.toggle('open'); if (conv.classList.contains('open')) ie.focus(); };
  conv.querySelector('.wd-x').onclick = function () { conv.classList.remove('open'); };
  void fmt;

  /* ---------- quiz: tocca per la risposta ---------- */
  document.querySelectorAll('.sq, .qz').forEach(function (q) {
    q.setAttribute('role', 'button');
    q.addEventListener('click', function () { q.classList.toggle('open'); });
  });

  /* ---------- storie lunghe apribili ---------- */
  document.querySelectorAll('.lc').forEach(function (lc) {
    if (lc.closest('.hsample')) { lc.classList.add('open'); return; }
    var t = lc.querySelector('.lmeta span:last-child');
    var b = document.createElement('button');
    b.className = 'lopen';
    var lab = '📖 Leggi la storia' + (t ? ' · ' + t.textContent.replace('⏱', '').trim() : '');
    b.textContent = lab;
    b.onclick = function () { var o = lc.classList.toggle('open'); b.textContent = o ? '▲ Chiudi la storia' : lab; if (!o) lc.scrollIntoView({ block: 'nearest' }); };
    var h = lc.querySelector('.lh'); h.parentNode.insertBefore(b, h.nextSibling);
  });

  /* ---------- liste da spuntare (restano salvate sul telefono) ---------- */
  var done = store.get('done') || {};
  document.querySelectorAll('.chk li, .cki').forEach(function (li, i) {
    var k = 'c' + i;
    if (done[k]) li.classList.add('done');
    li.addEventListener('click', function () { li.classList.toggle('done'); done[k] = li.classList.contains('done'); store.set('done', done); });
  });

  /* ---------- link esterni in una nuova scheda ---------- */
  document.querySelectorAll('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });

  /* ---------- offline ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').then(function (r) {
      if (!store.get('offline')) {
        navigator.serviceWorker.ready.then(function () { store.set('offline', 1); toast('✅ Guida salvata sul telefono: da ora funziona anche senza rete.', 4500); });
      }
      void r;
    }).catch(function () {});
  }
})();
