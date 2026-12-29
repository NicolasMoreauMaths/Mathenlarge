/* ═══════════════════════════════════════════════════════════════
   camera.js : la caméra, la lecture en continu et le tri de ce qui est lu.
   CameraCartes({ boite, surLecture(n, lettre), surVue(liste), attendu(n) }) → { demarrer, arreter, vider, lire(oui), lampe }
   Une réponse compte quand la même carte est lue deux fois de suite dans le même sens ; elle change
   seulement si le nouveau sens est vu trois fois de suite. Une carte trop penchée attend d'être redressée.
   Les images ne quittent jamais l'appareil et ne sont pas gardées.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  window.CameraCartes = function (o) {
    var video = document.createElement('video'), voile = document.createElement('canvas'), C = document.createElement('canvas'), g = C.getContext('2d', { willReadFrequently: true });
    video.playsInline = true; video.muted = true; video.setAttribute('playsinline', '');
    o.boite.append(video, voile);
    var W = null, flux = null, marche = false, lit = true, suivi = {}, retenu = {}, tour = 0, occupe = false, envoi = 0, veille = null, ici = {};

    function demander(d) { return navigator.mediaDevices.getUserMedia(d); }
    async function demarrer() {
      if (marche) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('pas-de-camera');
      try { flux = await demander({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } }); }
      catch (e) { if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') throw e; flux = await demander({ audio: false, video: true }); }
      video.srcObject = flux; await video.play();
      W = new Worker('cartes-reponses/lecteur-worker.js'); W.onmessage = recu; W.onerror = function () { occupe = false; };
      marche = true; occupe = false; boucle();
      try { veille = await navigator.wakeLock.request('screen'); } catch (e) {}
    }
    function arreter() {
      marche = false; if (flux) flux.getTracks().forEach(function (t) { t.stop(); }); flux = null; video.srcObject = null;
      if (W) W.terminate(); W = null; if (veille) veille.release().catch(function () {}); veille = null; dessiner([]);
    }
    function boucle() {
      if (!marche) return;
      if (occupe && performance.now() - envoi > 6000) occupe = false;
      if (!occupe && lit && video.videoWidth && !document.hidden) {
        var L = video.videoWidth, H = video.videoHeight, k = Math.min(1, 1920 / Math.max(L, H));
        L = Math.round(L * k); H = Math.round(H * k);
        if (C.width !== L || C.height !== H) { C.width = L; C.height = H; }
        g.drawImage(video, 0, 0, L, H);
        var D = g.getImageData(0, 0, L, H).data; occupe = true; envoi = performance.now();
        W.postMessage({ rgba: D.buffer, l: L, h: H, tour: tour++ }, [D.buffer]);
      }
      requestAnimationFrame(boucle);
    }
    function recu(e) {
      occupe = false; if (!lit || !marche) return;
      var t = performance.now(), D = Math.max(2500, 5 * (t - envoi)); api.ms = e.data.ms;   // D : délai entre deux lectures, plus long sur un appareil lent
      e.data.cartes.forEach(function (c) {
        ici[c.n] = { c: c, t: t }; if (Math.abs(c.t) > 34) return;
        var s = suivi[c.n]; if (!s || s.r !== c.r || t - s.t > D) s = suivi[c.n] = { r: c.r, k: 0, t: t }; s.k++; s.t = t;
        var deja = retenu[c.n];
        if (deja === c.r) return;
        if (s.k >= (deja == null ? 2 : 3)) { retenu[c.n] = c.r; o.surLecture(c.n, c.r); if (deja == null && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(12); } catch (x) {} }
      });
      Object.keys(ici).forEach(function (n) { if (t - ici[n].t > Math.max(900, 1.5 * (t - envoi))) delete ici[n]; });
      dessiner(Object.keys(ici).map(function (n) { return ici[n].c; }));
    }
    // Repères sur l'image : vert = lue, orange = à redresser. La lettre n'est pas montrée : la classe peut voir l'écran.
    function dessiner(L) {
      var l = C.width || 1, h = C.height || 1; if (voile.width !== l || voile.height !== h) { voile.width = l; voile.height = h; }
      var x = voile.getContext('2d'); x.clearRect(0, 0, l, h); var u = 1 / Math.max((voile.clientWidth || l) / l, (voile.clientHeight || h) / h);   // l'image remplit la boîte (object-fit: cover)
      L.forEach(function (c) {
        var ok = retenu[c.n] != null, pen = Math.abs(c.t) > 34; x.strokeStyle = pen ? '#ffb020' : ok ? '#34d399' : '#fff'; x.lineWidth = 3 * u; x.lineJoin = 'round';
        x.beginPath(); c.c.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.stroke();
        var cx = (c.c[0][0] + c.c[2][0]) / 2, y = Math.min(c.c[0][1], c.c[1][1], c.c[2][1], c.c[3][1]), t = pen ? c.n + ' penchée' : String(c.n);
        x.font = '800 ' + 15 * u + 'px "Plus Jakarta Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        var w = x.measureText(t).width + 14 * u, H = 22 * u; y = Math.max(H, y - 6 * u);
        x.fillStyle = pen ? '#ffb020' : ok ? '#047857' : '#1b2a4a'; x.beginPath(); if (x.roundRect) x.roundRect(cx - w / 2, y - H, w, H, 7 * u); else x.rect(cx - w / 2, y - H, w, H); x.fill();
        x.fillStyle = pen ? '#1b2a4a' : '#fff'; x.fillText(t, cx, y - H / 2 + u);
      });
      if (o.surVue) o.surVue(L);
    }
    var api = {
      demarrer: demarrer, arreter: arreter, ms: 0,
      vider: function () { suivi = {}; retenu = {}; ici = {}; dessiner([]); },
      reprendre: function (r) { retenu = Object.assign({}, r); suivi = {}; },
      lire: function (b) { lit = b; if (!b) { ici = {}; dessiner([]); } },
      active: function () { return marche; },
      lampe: async function (b) { var p = flux && flux.getVideoTracks()[0]; if (!p || !p.getCapabilities || !p.getCapabilities().torch) return false; await p.applyConstraints({ advanced: [{ torch: b }] }); return true; },
      aLampe: function () { var p = flux && flux.getVideoTracks()[0]; try { return !!(p && p.getCapabilities && p.getCapabilities().torch); } catch (e) { return false; } }
    };
    return api;
  };
})();
