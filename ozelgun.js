/* =========================================================
   ÖZEL GÜN MOTORU  (ortak kod – içerik gunler.js'te)
   Her özel gün için isteğe bağlı parçalar:
   acilis (açılış yazısı + konfeti/kar), tarihKutusu (parlayan çerçeve + emoji),
   kayanYazi (haber bandı), mesajlar / kisiler (zarf + dönen kart), imza, sade (konfetisiz saygılı mod)
   ========================================================= */
(function () {
  'use strict';

  var GELISTIRICI = { ad: 'Ali Şahin', unvan: 'Agenda Now' };
  var VARSAYILAN = {
    renkler: ['#f59e0b', '#ec4899', '#8b5cf6'],
    kart: ['#312E81', '#4F46E5'],
    emoji: '🎉',
    imza: true
  };

  window.OzelGun = { baslat: baslat };

  function baslat(ev, opts) {
    opts = opts || {};
    var FORCE = !!opts.force;
    var K = 'og_' + ev.id + '_';
    var SURUM = '6';
    var DEBUG = /[?&]debug/.test(location.search);
    function debugLabel(t) {
      if (!DEBUG) return;
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:10001;background:rgba(0,0,0,.8);color:#fff;font:12px/1.4 monospace;padding:6px 8px;border-radius:6px;pointer-events:none;max-width:90%';
      d.textContent = 'ozelgun v' + SURUM + ' | ' + ev.id + ' | ' + t;
      document.body.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.remove(); }, 9000);
    }
    debugLabel('yuklendi');
    var SADE = !!ev.sade;
    var renkler = ev.renkler || VARSAYILAN.renkler;
    var kart = ev.kart || VARSAYILAN.kart;
    var emoji = ev.emoji === undefined ? VARSAYILAN.emoji : ev.emoji;
    var imza = ev.imza === undefined ? VARSAYILAN.imza : ev.imza;
    var mesajVar = !!(ev.mesajlar || ev.kisiler);

    // ---------- uygulama değişkenlerine güvenli erişim ----------
    function getPId()   { try { return pId; }      catch (e) { return null; } }
    function getPType() { try { return pType; }    catch (e) { return null; } }
    function getCache() { try { return dayCache; } catch (e) { return null; } }
    function getName()  { try { return profileName() || ''; } catch (e) { return ''; } }

    // ---------- yardımcılar ----------
    function rgba(hex, a) {
      var h = String(hex).replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    function normalize(str) {
      return String(str || '').toLowerCase()
        .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
        .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '');
    }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function reducedMotion() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

    if (FORCE) {   // test modunda kayıtları sıfırla
      try {
        Object.keys(localStorage).filter(function (k) { return k.indexOf('og_') === 0; })
          .forEach(function (k) { localStorage.removeItem(k); });
      } catch (e) {}
    }

    // ---------- CSS ----------
    var root = document.documentElement;
    root.style.setProperty('--og-c1', renkler[0]);
    root.style.setProperty('--og-c2', renkler[1] || renkler[0]);
    root.style.setProperty('--og-c3', renkler[2] || renkler[0]);
    root.style.setProperty('--og-t1', rgba(renkler[0], .16));
    root.style.setProperty('--og-t2', rgba(renkler[2] || renkler[1] || renkler[0], .18));
    root.style.setProperty('--og-g1', rgba(renkler[0], .25));
    root.style.setProperty('--og-g2', rgba(renkler[2] || renkler[0], .5));
    root.style.setProperty('--og-emoji', '"' + (emoji || '') + '"');
    root.style.setProperty('--og-vurgu', ev.vurgu || renkler[0]);
    root.style.setProperty('--og-k1', kart[0]);
    root.style.setProperty('--og-k2', kart[1] || kart[0]);

    var style = document.createElement('style');
    style.textContent = `
      .og-badge { position: relative !important; overflow: hidden !important;
        border: 1.5px solid transparent !important;
        background:
          linear-gradient(135deg, var(--og-t1), var(--og-t2)) padding-box,
          linear-gradient(var(--chip), var(--chip)) padding-box,
          linear-gradient(90deg, var(--og-c1), var(--og-c2), var(--og-c3), var(--og-c1)) border-box !important;
        background-size: 100% 100%, 100% 100%, 300% 100% !important;
        animation: ogGlow 2.4s ease-in-out infinite alternate, ogFlow 6s linear infinite; }
      .og-badge::before { content: var(--og-emoji); font-size: 14px; line-height: 1; }
      @keyframes ogFlow { from { background-position: 0 0, 0 0, 0% 0; } to { background-position: 0 0, 0 0, 300% 0; } }
      @keyframes ogGlow { from { box-shadow: 0 0 6px var(--og-g1); } to { box-shadow: 0 0 18px var(--og-g2); } }
      .og-sade .og-badge { animation: none !important; background-size: 100% 100%, 100% 100%, 100% 100% !important; }
      .og-p { position: absolute !important; width: 5px; height: 5px; border-radius: 2px; opacity: 0; bottom: -10px;
        animation: ogUp 3s linear infinite; pointer-events: none; z-index: 0; }
      .og-p:nth-child(1) { left: 10%; background: var(--og-c1); animation-delay: 0s;   animation-duration: 2.5s; }
      .og-p:nth-child(2) { left: 30%; background: var(--og-c2); animation-delay: 1s;   animation-duration: 3.2s; }
      .og-p:nth-child(3) { left: 50%; background: var(--og-c3); animation-delay: .5s;  animation-duration: 2.8s; }
      .og-p:nth-child(4) { left: 70%; background: var(--og-c1); animation-delay: 1.5s; animation-duration: 3s; }
      .og-p:nth-child(5) { left: 85%; background: var(--og-c2); animation-delay: .2s;  animation-duration: 2.2s; }
      .og-p:nth-child(6) { left: 20%; background: var(--og-c3); animation-delay: 2s;   animation-duration: 3.5s; }
      @keyframes ogUp {
        0%   { bottom: -10px; transform: translateX(0) rotate(0deg); opacity: 1; }
        50%  { bottom: 50%;   transform: translateX(5px) rotate(180deg); opacity: 1; }
        100% { bottom: 110%;  transform: translateX(-5px) rotate(360deg); opacity: 0; }
      }
      .og-round .og-p { border-radius: 50%; }
      .og-crystal .og-p { width: 11px; height: 11px; border-radius: 0; background: #38bdf8;
        -webkit-mask: var(--og-flake) center / contain no-repeat; mask: var(--og-flake) center / contain no-repeat; }
      .og-crystal .og-p:nth-child(1) { background: #38bdf8; width: 12px; height: 12px; }
      .og-crystal .og-p:nth-child(2) { background: #60a5fa; width: 9px;  height: 9px; }
      .og-crystal .og-p:nth-child(3) { background: #7dd3fc; width: 13px; height: 13px; }
      .og-crystal .og-p:nth-child(4) { background: #3b82f6; width: 10px; height: 10px; }
      .og-crystal .og-p:nth-child(5) { background: #93c5fd; width: 12px; height: 12px; }
      .og-crystal .og-p:nth-child(6) { background: #38bdf8; width: 9px;  height: 9px; }
      html.og-crystal:not(.light) .og-p:nth-child(n) { background: #e0f2fe; }
      html.og-ust.light #appHeader, html.og-ust.light #dateStrip { --accent: var(--og-ust); background-image: linear-gradient(var(--og-ust-tl), var(--og-ust-tl)) !important; }
      html.og-ust:not(.light) #appHeader, html.og-ust:not(.light) #dateStrip { --accent: var(--og-ust-d); background-image: linear-gradient(var(--og-ust-td), var(--og-ust-td)) !important; }
      html.og-ust #dateStrip::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; pointer-events: none;
        background: linear-gradient(90deg, var(--og-c1), var(--og-c2), var(--og-c3)); }
      .og-badge > :not(.og-p):not(.og-ticker) { position: relative; z-index: 1; }

      .og-ticker { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 3; display: none; align-items: center;
        overflow: hidden; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .3s; font-weight: 700;
        background: linear-gradient(135deg, var(--og-t2), var(--og-t1)), linear-gradient(var(--chip), var(--chip)); }
      .og-ticker span { flex: none; white-space: nowrap; }

      @keyframes ogWiggle { 0%,100% { transform: rotate(0) scale(1); } 25% { transform: rotate(-10deg) scale(1.1); } 75% { transform: rotate(10deg) scale(1.1); } }
      .og-env { animation: ogWiggle 1.5s ease-in-out infinite; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
        width: 36px; height: 36px; border-radius: 50%; background: var(--og-t1); color: var(--og-c1); flex-shrink: 0;
        border: 1px solid var(--og-g1); transition: background .2s; padding: 0; }
      .og-env:hover { animation: none; }
      .og-sade .og-env { animation: none; }

      #statusCard { position: relative; }
      .og-cont { perspective: 1200px; }
      .og-inner { transition: transform .6s; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; position: relative; }
      .og-inner.og-flip { transform: rotateY(180deg); }
      .og-front { backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flow-root; }
      .og-back { backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateY(180deg);
        position: absolute; top: -16px; right: -16px; bottom: -16px; left: -16px; border-radius: 16px; padding: 20px 20px 44px;
        display: flex; flex-direction: column; justify-content: center; align-items: center; overflow: auto;
        background: linear-gradient(135deg, var(--og-k1), var(--og-k2)); color: #fff; text-align: center; cursor: pointer; }
      @media (min-width: 640px) { .og-back { top: -20px; right: -20px; bottom: -20px; left: -20px; } }
      .og-inner:not(.og-flip) .og-back { pointer-events: none; }
      .og-hint { position: absolute; left: 0; right: 0; bottom: 12px; font-size: 11px; opacity: .65; text-align: center; }
      .og-sign { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,.22); text-align: center; }
      .og-sign b { display: block; font-size: 13px; font-weight: 700; letter-spacing: .2px; }
      .og-sign span { display: block; font-size: 11px; opacity: .75; margin-top: 2px; }

      #ogSplash { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 9998; background: rgba(15,23,42,.85); backdrop-filter: blur(5px);
        display: flex; flex-direction: column; align-items: center; justify-content: center; animation: ogFade 4.5s forwards; pointer-events: none; }
      @keyframes ogFade { 0% { opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; } }
      .og-st { color: #fff; font-size: 26px; font-weight: 800; text-align: center; padding: 0 20px;
        text-shadow: 0 0 20px var(--og-g2); animation: ogScale 1s ease-out; }
      .og-st small { display: block; color: var(--og-vurgu); }
      .og-ss { margin-top: 22px; text-align: center; color: #fff; opacity: 0; animation: ogSign 1s ease-out 1s forwards; }
      .og-ss b { display: block; font-size: 15px; font-weight: 700; letter-spacing: .3px; }
      .og-ss span { display: block; font-size: 12px; opacity: .75; margin-top: 2px; }
      @keyframes ogScale { 0% { transform: scale(.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes ogSign { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      .og-sade .og-st { text-shadow: none; }
      @media (prefers-reduced-motion: reduce) {
        .og-env, .og-badge, .og-p { animation: none !important; }
        .og-inner { transition: none; }
      }
    `;
    document.head.appendChild(style);
    if (SADE) root.classList.add('og-sade');
    if (ev.parcacik === 'yuvarlak') root.classList.add('og-round');
    if (ev.parcacik === 'kristal') {
      root.classList.add('og-crystal');
      var svgFlake = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='15 15 170 170'><path d='" + flakePath(11) + "' fill='black'/></svg>";
      root.style.setProperty('--og-flake', 'url("data:image/svg+xml,' + encodeURIComponent(svgFlake) + '")');
    }
    if (ev.ustAlan) {
      var ua = ev.ustAlan;
      root.style.setProperty('--og-ust', ua.vurgu);
      root.style.setProperty('--og-ust-d', ua.koyu || ua.vurgu);
      root.style.setProperty('--og-ust-tl', rgba(ua.vurgu, .07));
      root.style.setProperty('--og-ust-td', rgba(ua.koyu || ua.vurgu, .12));
      root.classList.add('og-ust');
    }

    // ---------- konfeti / kar ----------
    var CONFETTI_URL = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js';
    var showId = 0, cleanupCurrent = null;
    var konfetiTur = (ev.acilis && ev.acilis.konfeti) || (SADE ? 'yok' : 'konfeti');
    var COLORS = konfetiTur === 'kar' ? ['#ffffff', '#dbeafe', '#bfdbfe'] : renkler.concat(['#FCD34D', '#34D399', '#60A5FA']);

    // Altı kollu kar tanesi (dolu çokgenlerden): merkez (100,100), kol uzunluğu 80
    function flakePath(hw) {
      var cx = 100, cy = 100, d = '';
      hw = hw || 7;
      function seg(x1, y1, x2, y2) {
        var dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l * hw, ny = dx / l * hw;
        d += 'M' + (x1 + nx).toFixed(1) + ' ' + (y1 + ny).toFixed(1) + 'L' + (x2 + nx).toFixed(1) + ' ' + (y2 + ny).toFixed(1) +
             'L' + (x2 - nx).toFixed(1) + ' ' + (y2 - ny).toFixed(1) + 'L' + (x1 - nx).toFixed(1) + ' ' + (y1 - ny).toFixed(1) + 'Z';
      }
      for (var k = 0; k < 6; k++) {
        var a = Math.PI / 3 * k, bx = cx + 46 * Math.cos(a), by = cy + 46 * Math.sin(a);
        seg(cx, cy, cx + 80 * Math.cos(a), cy + 80 * Math.sin(a));
        seg(bx, by, bx + 28 * Math.cos(a - .87), by + 28 * Math.sin(a - .87));
        seg(bx, by, bx + 28 * Math.cos(a + .87), by + 28 * Math.sin(a + .87));
      }
      return d;
    }

    function loadConfetti(cb) {
      if (window.confetti) return cb(true);
      var s = document.createElement('script');
      s.src = CONFETTI_URL; s.onload = function () { cb(true); }; s.onerror = function () { cb(false); };
      document.head.appendChild(s);
    }
    function stopConfetti() { showId++; if (cleanupCurrent) { cleanupCurrent(); cleanupCurrent = null; } }

    // o: { duration, rain, holeEl }
    function startConfetti(o) {
      if (konfetiTur === 'yok' || reducedMotion()) return;
      stopConfetti();
      var myId = showId;
      loadConfetti(function (ok) {
        if (!ok || !window.confetti || myId !== showId) return;
        var canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:10000';
        document.body.appendChild(canvas);
        var fire = window.confetti.create(canvas, { resize: true, useWorker: false });
        var end = Date.now() + (o.duration || 3000), raf = 0, spawn = 0, killer = 0;

        function updateHole() {
          if (!o.holeEl) return;
          var r = o.holeEl.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
          var x1 = Math.max(0, r.left), y1 = Math.max(0, r.top), x2 = Math.min(W, r.right), y2 = Math.min(H, r.bottom);
          canvas.style.clipPath = (x2 <= x1 || y2 <= y1) ? 'none' :
            'polygon(evenodd,0 0,' + W + 'px 0,' + W + 'px ' + H + 'px,0 ' + H + 'px,0 0,' +
            x1 + 'px ' + y1 + 'px,' + x1 + 'px ' + y2 + 'px,' + x2 + 'px ' + y2 + 'px,' + x2 + 'px ' + y1 + 'px,' + x1 + 'px ' + y1 + 'px)';
        }
        (function loop() { updateHole(); raf = requestAnimationFrame(loop); })();

        if (konfetiTur === 'kar') {
          var acik = root.classList.contains('light');
          var karRenk = acik ? ['#38bdf8', '#60a5fa', '#7dd3fc', '#3b82f6', '#93c5fd'] : ['#ffffff', '#e0f2fe', '#bae6fd'];
          var sekil = 'circle';
          var shapeOk = false;
          try { if (window.confetti.shapeFromPath) { sekil = window.confetti.shapeFromPath({ path: flakePath() }); shapeOk = true; } } catch (e) { sekil = 'circle'; }
          debugLabel('kar: ' + (shapeOk ? 'kristal' : 'DAIRE (yedek)') + ' | tema: ' + (acik ? 'acik' : 'koyu'));
          spawn = setInterval(function () {
            if (Date.now() > end) { clearInterval(spawn); return; }
            for (var i = 0; i < 2; i++) {
              fire({ particleCount: 1, startVelocity: 0, angle: 90, spread: 30, gravity: .35, drift: (Math.random() - .5) * 1.2, flat: true,
                ticks: 500, scalar: 2.2 + Math.random() * 1.4, shapes: [sekil], colors: karRenk, origin: { x: Math.random(), y: -.05 } });
            }
          }, 120);
        } else {
          if (!o.rain) fire({ particleCount: 120, spread: 100, origin: { x: .5, y: .55 }, colors: COLORS });
          spawn = setInterval(function () {
            if (Date.now() > end) { clearInterval(spawn); return; }
            if (o.rain) {
              fire({ particleCount: 6, angle: 90, spread: 80, startVelocity: 18, gravity: .8, ticks: 300, origin: { x: Math.random(), y: -.05 }, colors: COLORS });
              fire({ particleCount: 4, angle: 60, spread: 55, startVelocity: 48, origin: { x: 0, y: 1 }, colors: COLORS });
              fire({ particleCount: 4, angle: 120, spread: 55, startVelocity: 48, origin: { x: 1, y: 1 }, colors: COLORS });
            } else {
              fire({ particleCount: 7, angle: 60, spread: 60, startVelocity: 55, origin: { x: 0, y: .65 }, colors: COLORS });
              fire({ particleCount: 7, angle: 120, spread: 60, startVelocity: 55, origin: { x: 1, y: .65 }, colors: COLORS });
            }
          }, 140);
        }
        // Kar taneleri ~500 kare boyunca yavaşça silikleşerek erir; tuvali ancak hepsi bittikten sonra kaldır
        var omur = konfetiTur === 'kar' ? Math.round(500 / 60 * 1000) + 700 : 3500;
        var solTimer = setTimeout(function () {
          canvas.style.transition = 'opacity .9s ease-out'; canvas.style.opacity = '0';
        }, (o.duration || 3000) + omur - 900);
        function cleanup() {
          clearInterval(spawn); clearTimeout(killer); clearTimeout(solTimer); cancelAnimationFrame(raf);
          try { fire.reset(); } catch (e) {}
          if (canvas.parentNode) canvas.remove();
        }
        cleanupCurrent = cleanup;
        killer = setTimeout(function () { cleanup(); if (cleanupCurrent === cleanup) cleanupCurrent = null; }, (o.duration || 3000) + omur);
      });
    }

    // ---------- tarih kutusu + kayan yazı ----------
    var tk = ev.kayanYazi ? (typeof ev.kayanYazi === 'string' ? { metin: ev.kayanYazi } : ev.kayanYazi) : null;
    var tickerBusy = false;
    function tkMetin() { try { return typeof tk.metin === 'function' ? tk.metin() : tk.metin; } catch (e) { return ''; } }

    function applyDateBadge() {
      if (ev.tarihKutusu === false) return;
      var label = document.getElementById('dateLabel');
      if (!label || !label.parentElement) return;
      var pill = label.parentElement;
      if (pill.classList.contains('og-badge')) return;
      pill.classList.add('og-badge');
      if (!SADE) pill.insertAdjacentHTML('afterbegin', '<div class="og-p"></div>'.repeat(6));
      if (tk) {
        var t = document.createElement('div');
        t.className = 'og-ticker';
        var sp = document.createElement('span');
        sp.textContent = tkMetin();
        t.appendChild(sp);
        pill.appendChild(t);
      }
    }

    function runTicker() {
      if (!tk || tickerBusy || document.hidden || reducedMotion()) return;
      var t = document.querySelector('.og-ticker');
      var span = t && t.firstChild;
      if (!span || !span.animate) return;
      tickerBusy = true;
      span.textContent = tkMetin();   // geri sayım gibi değişen metinler için
      t.style.visibility = 'hidden'; t.style.display = 'flex'; t.style.opacity = '0';
      var W = t.clientWidth, T = span.offsetWidth;
      span.style.transform = 'translateX(' + W + 'px)';      // başlangıçta kutunun dışında bekle
      var dur = Math.max(5000, (W + T) / (tk.pxPerSn || 55) * 1000);
      var a = span.animate(
        [{ transform: 'translateX(' + W + 'px)' }, { transform: 'translateX(' + (-T) + 'px)' }],
        { duration: dur, easing: 'linear', fill: 'forwards' });   // bitince başa dönmez, solda kalır
      t.style.visibility = 'visible';
      requestAnimationFrame(function () { t.style.opacity = '1'; });
      a.onfinish = function () {
        t.style.opacity = '0';
        setTimeout(function () {
          t.style.display = 'none';
          try { a.cancel(); } catch (e) {}
          span.style.transform = '';
          tickerBusy = false;
        }, 350);
      };
    }
    if (tk) setTimeout(function () { runTicker(); setInterval(runTicker, tk.aralikMs || 30000); }, tk.ilkMs || 12000);

    // ---------- mesajlar / zarf / dönen kart ----------
    var isFlipped = false, flipTimeout = null, lastState = null, specialTimer = null;

    function getOzelSet() {
      if (!ev.kisiler || getPType() !== 'teacher') return null;
      var pid = normalize(getPId()), pname = normalize(getName());
      for (var key in ev.kisiler) {
        var k = normalize(key);
        if (k && (k === pid || k === pname)) return { key: k, set: ev.kisiler[key] };
      }
      return null;
    }
    function pickNoRepeat(arr, storeKey) {
      var used = [];
      try { used = JSON.parse(lsGet(storeKey) || '[]'); } catch (e) { used = []; }
      var avail = [];
      for (var i = 0; i < arr.length; i++) if (used.indexOf(i) === -1) avail.push(i);
      if (!avail.length) { used = []; for (var j = 0; j < arr.length; j++) avail.push(j); }
      var idx = avail[Math.floor(Math.random() * avail.length)];
      used.push(idx); lsSet(storeKey, JSON.stringify(used));
      return arr[idx];
    }
    function fillName(msg) {
      var first = getPType() === 'teacher' ? getName().trim().split(/\s+/)[0] : '';
      return msg.replace(/\[İsim\] Hocam/g, first ? first + ' Hocam' : 'Hocam').replace(/\[İsim\]/g, first || 'Hocam');
    }
    function currentPool(pools) {
      var c = getCache(), pool = 'genel';
      var map = { lesson: 'ders', 'break': 'teneffus', ara: 'teneffus', lunch: 'ogle', free: 'bos' };
      if (c) {
        if (c.cur) pool = map[c.cur.kind] || 'ders';
        else if ((c.rows || []).length) {
          var m; try { m = now().min; } catch (e) { m = null; }
          if (m !== null) pool = m >= c.rows[c.rows.length - 1].e ? 'aksam' : 'sabah';
        }
      }
      if (pools[pool] && pools[pool].length) return pool;
      return pools.genel ? 'genel' : Object.keys(pools)[0];
    }

    function closeCard() {
      var inner = document.getElementById('ogInner'), env = document.getElementById('ogEnv');
      if (inner) inner.classList.remove('og-flip');
      if (env) env.style.display = 'inline-flex';
      isFlipped = false;
      clearTimeout(flipTimeout); clearTimeout(specialTimer);
      stopConfetti();
    }

    window.ogToggle = function (e) {
      if (e) e.stopPropagation();
      if (isFlipped) { closeCard(); return; }
      var inner = document.getElementById('ogInner'), env = document.getElementById('ogEnv');
      if (!inner) return;
      var today = todayKey(), msg, ozel = getOzelSet();
      var who = normalize(getPId()) || normalize(getName()) || 'x';
      if (ozel) {
        var firstKey = K + 'ilk_' + today + '_' + ozel.key;
        if (ozel.set.ozel && !lsGet(firstKey)) {
          msg = ozel.set.ozel;
          clearTimeout(specialTimer);   // 8 sn açık kalırsa "görüldü" say
          specialTimer = setTimeout(function () { if (isFlipped) lsSet(firstKey, '1'); }, 8000);
        } else {
          var op = currentPool(ozel.set);
          msg = pickNoRepeat(ozel.set[op], K + 'o_' + today + '_' + ozel.key + '_' + op);
        }
      } else if (ev.mesajlar) {
        var pool = currentPool(ev.mesajlar);
        msg = fillName(pickNoRepeat(ev.mesajlar[pool], K + 'g_' + today + '_' + who + '_' + pool));
      } else return;

      document.getElementById('ogMsg').textContent = msg;
      var sign = document.getElementById('ogSign');
      if (sign) sign.style.display = (!imza || !GELISTIRICI.ad || normalize(getName()) === normalize(GELISTIRICI.ad)) ? 'none' : 'block';
      inner.classList.add('og-flip');
      if (env) env.style.display = 'none';
      isFlipped = true;
      setTimeout(function () { if (isFlipped) startConfetti({ duration: 3000, rain: true, holeEl: document.getElementById('statusCard') }); }, 350);
      clearTimeout(flipTimeout);
      flipTimeout = setTimeout(closeCard, 60000);
    };

    function injectEnvelope() {
      var card = document.getElementById('statusCard');
      if (!card) return;
      if (!document.getElementById('ogInner')) {
        var cont = document.createElement('div'); cont.className = 'og-cont';
        var inner = document.createElement('div'); inner.className = 'og-inner'; inner.id = 'ogInner';
        var front = document.createElement('div'); front.className = 'og-front';
        while (card.firstChild) front.appendChild(card.firstChild);
        var back = document.createElement('div'); back.className = 'og-back'; back.onclick = window.ogToggle;
        back.innerHTML = '<i data-lucide="heart" style="width:32px;height:32px;margin-bottom:12px;color:#FCD34D"></i>' +
          '<p id="ogMsg" style="font-size:15px;font-style:italic;font-weight:600;line-height:1.6">...</p>' +
          (GELISTIRICI.ad ? '<div class="og-sign" id="ogSign"><b>— ' + GELISTIRICI.ad + '</b><span>' + GELISTIRICI.unvan + '</span></div>' : '') +
          '<span class="og-hint">kapatmak için dokun</span>';
        inner.appendChild(front); inner.appendChild(back); cont.appendChild(inner); card.appendChild(cont);
      }
      if (!document.getElementById('ogEnv')) {
        var dur = document.getElementById('statusDur');
        if (!dur) return;
        var wrap = document.createElement('div');
        wrap.className = 'flex items-center gap-2'; wrap.style.minWidth = '0';
        dur.parentNode.insertBefore(wrap, dur); wrap.appendChild(dur);
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'ogEnv'; b.className = 'og-env';
        b.setAttribute('aria-label', 'Mesajı aç');
        b.innerHTML = '<i data-lucide="mail" style="width:20px;height:20px"></i>';
        b.onclick = window.ogToggle;
        wrap.appendChild(b);
        if (window.lucide && lucide.createIcons) lucide.createIcons();
      }
      var c = getCache(), cur = c && c.cur;
      var state = (cur ? cur.kind + '_' + cur.s : 'none') + '|' + getPId();
      if (state !== lastState) { if (lastState !== null && isFlipped) closeCard(); lastState = state; }
    }

    // ---------- renderStatus'u sar ----------
    var orig = window.renderStatus;
    window.renderStatus = function () {
      if (typeof orig === 'function') orig.apply(this, arguments);
      try { applyDateBadge(); if (mesajVar) injectEnvelope(); } catch (e) { console.warn('ozelgun:', e); }
    };

    // ---------- açılış ekranı (her açılışta) ----------
    function acilis() {
      var a = ev.acilis;
      if (!a) return;
      var acKey = K + 'acilis_' + todayKey();
      if (a.siklik === 'gunde1' && lsGet(acKey)) return;
      var waited = 0;
      (function wait() {
        var sp = document.getElementById('splashScreen');
        var open = sp && sp.style.display !== 'none' && getComputedStyle(sp).display !== 'none';
        if (open && waited < 7000) { waited += 300; return setTimeout(wait, 300); }
        setTimeout(show, 400);
      })();
      function show() {
        if (a.siklik === 'gunde1') lsSet(acKey, '1');
        startConfetti({ duration: a.sure || 2800, rain: false });
        if (a.yazi === false) return;     // sadece konfeti/kar, yazı yok
        var d = document.createElement('div');
        d.id = 'ogSplash';
        d.innerHTML = '<div class="og-st">' + (a.satir1 || '') + (a.satir2 ? '<small>' + a.satir2 + '</small>' : '') + '</div>' +
          (imza && GELISTIRICI.ad ? '<div class="og-ss"><b>— ' + GELISTIRICI.ad + '</b><span>' + GELISTIRICI.unvan + '</span></div>' : '');
        document.body.appendChild(d);
        setTimeout(function () { if (d.parentNode) d.remove(); }, 5000);
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', acilis); else acilis();
  }
})();
