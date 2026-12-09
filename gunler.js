/* =========================================================
   ÖZEL GÜNLER TABLOSU  (içerik burada, kod ozelgun.js'te)
   Test: adresin sonuna  ?gun=<id>  ekle  (örn. ?gun=yilbasi  veya  ?gun=yilbasi-gecesi)

   tarihler: 'YYYY-MM-DD' (tek gün) | 'AA-GG' (her yıl) | 'YYYY-MM-DD/YYYY-MM-DD' (aralık)
   Sıra önemli: aynı güne iki kayıt denk gelirse üsttekiler kazanır.

   Her kayıtta istediğin parçaları kullan, gerisini boş bırak:
     acilis      { satir1, satir2, konfeti: 'konfeti'|'kar'|'yok', yazi: false (sadece kar/konfeti), siklik: 'gunde1' }
     kayanYazi   { metin: 'yazı' veya function, aralikMs, ilkMs, pxPerSn }   → tarih kutusunda haber bandı
     mesajlar    { sabah, ders, teneffus, ogle, bos, aksam, genel }           → zarf + dönen kart
     kisiler     { "ad-soyad": { ozel: "...", genel: [...] } }               → kişiye özel mesajlar
     renkler [3 renk]  emoji  vurgu  kart [2 renk]  parcacik: 'kristal'|'yuvarlak'  imza  sade
   ========================================================= */
(function () {
  'use strict';

  // Yeni yıla kalan gün (yerel takvime göre)
  function yilbasiMetin() {
    var d = new Date();
    var hedefYil = d.getMonth() === 0 ? d.getFullYear() : d.getFullYear() + 1;
    var kalan = Math.round((Date.UTC(hedefYil, 0, 1) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (kalan <= 0) return '🎆  Mutlu Yıllar!  🎆';
    if (kalan === 1) return '✨  Bu gece yeni yıl!  ✨';
    return '🎄  Yeni yıla ' + kalan + ' gün kaldı  ❄️';
  }

  var YILBASI_TEMA = {
    renkler: ['#16a34a', '#dc2626', '#f59e0b'],      // yeşil - kırmızı - altın
    kart: ['#14532d', '#166534'],
    vurgu: '#fcd34d',
    parcacik: 'yuvarlak',                            // tarih kutusunda yuvarlak noktalar
    ustAlan: { vurgu: '#16a34a', koyu: '#22c55e' }   // sabit üst bar + tarih şeridi: yeşil vurgu, hafif zemin, ince renkli çizgi
  };

  function tema(ekstra) {
    var o = {};
    for (var k in YILBASI_TEMA) o[k] = YILBASI_TEMA[k];
    for (var j in ekstra) o[j] = ekstra[j];
    return o;
  }

  var GUNLER = [

    // 31 Aralık ve 1 Ocak: büyük final (her açılışta yazı + kar)
    tema({ id: 'yilbasi-gecesi', tarihler: ['2026-12-31', '2027-01-01'], emoji: '✨',
      acilis: { satir1: 'Mutlu Yıllar!', satir2: '2027 sağlık, huzur ve güzel günler getirsin', konfeti: 'kar' },
      kayanYazi: { metin: yilbasiMetin } }),

    // 3-30 Aralık: kış teması, geri sayım, her açılışta ve yenilemede hafif kar (yazısız)
    tema({ id: 'yilbasi', tarihler: ['2026-12-03/2026-12-30'], emoji: '🎄',
      acilis: { yazi: false, konfeti: 'kar', sure: 3500 },
      kayanYazi: { metin: yilbasiMetin } })

    // Mesajlar (zarf) son hafta eklenecek: 'mesajlar' ve 'kisiler' alanları
  ];

  // ---------- eşleştirme ----------
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function eslesir(spec, t) {
    if (spec.indexOf('/') > -1) { var r = spec.split('/'); return t >= r[0] && t <= r[1]; }
    return spec.length === 5 ? t.slice(5) === spec : t === spec;
  }

  window.OZEL_GUNLER = GUNLER;
  var q = location.search.match(/[?&]gun=([\w-]+)/);
  var zorla = q && q[1];
  var bugun = ymd(new Date());
  var ev = null;
  for (var i = 0; i < GUNLER.length && !ev; i++) {
    var g = GUNLER[i];
    if (zorla ? g.id === zorla : g.tarihler.some(function (s) { return eslesir(s, bugun); })) ev = g;
  }
  if (!ev) return;

  var s = document.createElement('script');
  s.src = 'ozelgun.js?v=6';
  s.onload = function () { window.OzelGun.baslat(ev, { force: !!zorla }); };
  document.body.appendChild(s);
})();
