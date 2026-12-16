// cache per l'uso offline
// Pagina: prima la rete, la copia salvata solo se la rete manca. Immagini e script: dalla copia salvata.
const V = 'alex26-3e28e46997';
const FILES = ["index.html", "app.e40cb9e1.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "img/food_ai_s_ahwa_45ff95.png", "img/food_ai_s_asab_2d54fb.png", "img/food_ai_s_basbousa_25361b.png", "img/food_ai_s_calamari_05e5a4.png", "img/food_ai_s_gambari_c5ab0d.png", "img/food_ai_s_karkadeh_fecab4.png", "img/food_ai_s_kebda_7722b8.png", "img/food_ai_s_konafa_45c7fe.webp", "img/food_ai_s_koshari_9159bd.png", "img/food_ai_s_omali_97bde0.png", "img/food_ai_s_orange_d92826.png", "img/food_ai_s_samak_70155e.png", "img/food_ai_s_sayadeya_d94c19.png", "img/food_ai_s_shai_6d80cb.png", "img/food_ai_s_shorba_9fe1d7.png", "img/food_mascot_s_allarme_5de4b7.webp", "img/food_mascot_s_ciao_faad4c.webp", "img/food_mascot_s_fotografo_627df1.webp", "img/food_mascot_s_indica_3bf25c.webp", "img/food_mascot_s_mangia_d79e1e.webp", "img/food_mascot_s_mappa_c9075b.webp", "img/food_mascot_s_orologio_30f85e.webp", "img/food_mascot_s_passaporto_8850cf.webp", "img/food_mascot_s_pollice_f457cf.webp", "img/food_mascot_s_valigia_982dc3.webp", "img/gmaps_img_carob_c14dc0.jpg", "img/gmaps_img_hassan_4b18d9.jpg", "img/manga_dot_pink_dcf008.png", "img/manga_dot_teal_fdd292.png", "img/map_web_cibo_porto_973f64.webp", "img/map_web_cibo_raml_115163.webp", "img/map_web_full_b4fff7.webp", "img/map_web_souv_catacombe_1ff55c.webp", "img/map_web_souv_mansheya_f0fd02.webp", "img/map_web_souv_raml_1b87c9.webp", "img/tappe_opt_gmaps_s_arous_jpg_578a9e.jpg", "img/tappe_opt_gmaps_s_blueharbor_jpg_f31aa5.jpg", "img/tappe_opt_gmaps_s_brazilian_jpg_df406f.jpg", "img/tappe_opt_gmaps_s_delices_jpg_f3c246.jpg", "img/tappe_opt_gmaps_s_elabd_jpg_253ee6.jpg", "img/tappe_opt_gmaps_s_fishmarket_jpg_155df9.jpg", "img/tappe_opt_gmaps_s_kebda_jpg_627178.jpg", "img/tappe_opt_gmaps_s_koshary_jpg_e4bada.jpg", "img/tappe_opt_gmaps_s_saidy_jpg_318cee.jpg", "img/tappe_opt_gmaps_s_whiteblue_jpg_86a9da.jpg", "img/tappe_opt_gmaps_s_zafeer_jpg_885f33.jpg", "img/tappe_opt_gmaps_sv_abuauf_jpg_ba3f39.jpg", "img/tappe_opt_gmaps_sv_antiq_jpg_1222a6.jpg", "img/tappe_opt_gmaps_sv_bashop_jpg_af1e42.jpg", "img/tappe_opt_gmaps_sv_elkady_jpg_0d27f7.jpg", "img/tappe_opt_gmaps_sv_gold_jpg_a6ad8c.jpg", "img/tappe_opt_gmaps_sv_madi_jpg_4ac3ce.jpg", "img/tappe_opt_gmaps_sv_svbazzar_jpg_5ef447.jpg", "img/tappe_opt_map_a3_raml_png_19e799.jpg", "img/tappe_opt_map_tz_cover_png_77dbd2.jpg", "img/tappe_opt_map_tz_z0_png_96a8a5.jpg", "img/tappe_opt_map_tz_z10_png_674781.jpg", "img/tappe_opt_map_tz_z1_png_cfe45e.jpg", "img/tappe_opt_map_tz_z2_png_ddd257.jpg", "img/tappe_opt_map_tz_z6_png_583b26.jpg", "img/tappe_opt_map_tz_z8_png_71a21c.jpg", "img/tappe_opt_pose_img_loc_1_jpg_c5db23.jpg", "img/tappe_opt_pose_img_loc_2_jpg_883caf.jpg", "img/tappe_opt_pose_img_loc_3_jpg_e4fad7.jpg", "img/tappe_opt_pose_img_loc_4_jpg_bbbb15.jpg", "img/tappe_opt_pose_img_loc_5_jpg_f5e33c.jpg", "img/tappe_opt_pose_img_loc_6_jpg_466897.jpg", "img/tappe_opt_pose_img_p1_1_jpg_b0e120.jpg", "img/tappe_opt_pose_img_p1_2_jpg_4ffb8a.jpg", "img/tappe_opt_pose_img_p1_3_jpg_599e43.jpg", "img/tappe_opt_pose_img_p1_4_jpg_56e819.jpg", "img/tappe_opt_pose_img_p2_1_jpg_e2da8c.jpg", "img/tappe_opt_pose_img_p2_2_jpg_026c62.jpg", "img/tappe_opt_pose_img_p2_3_jpg_da16e3.jpg", "img/tappe_opt_pose_img_p2_4_jpg_d1c930.jpg", "img/tappe_opt_pose_img_p3_1_jpg_cd1f0d.jpg", "img/tappe_opt_pose_img_p3_2_jpg_7a4388.jpg", "img/tappe_opt_pose_img_p3_3_jpg_2424b6.jpg", "img/tappe_opt_pose_img_p3_4_jpg_5a428e.jpg", "img/tappe_opt_pose_img_p4_1_jpg_9e2415.jpg", "img/tappe_opt_pose_img_p4_2_jpg_1d7243.jpg", "img/tappe_opt_pose_img_p4_3_jpg_4582b4.jpg", "img/tappe_opt_pose_img_p4_4_jpg_799b32.jpg"];
// Safari non accetta risposte salvate dopo un reindirizzamento: le ricostruisce pulite
const clean = r => (r && r.redirected) ? r.blob().then(b => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers })) : Promise.resolve(r);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f =>
    fetch(f, { cache: 'reload' }).then(r => r.ok ? clean(r).then(x => c.put(f, x)) : null).catch(() => null)
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // altre pagine del sito (es. prova-gps.html): solo dalla rete, senza toccare la copia della guida
  if (e.request.mode === 'navigate' && u.origin === location.origin && !/\/(index\.html)?$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
      if (r.ok) { const cp = r.clone(); clean(cp).then(x => caches.open(V).then(c => c.put('index.html', x))); }
      return r;
    }).catch(() => caches.match('index.html').then(r => r ? clean(r) : Response.error())));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r ? clean(r) : fetch(e.request)));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(V).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { c.put(e.request, n.clone()); return n; }))));
  }
});
