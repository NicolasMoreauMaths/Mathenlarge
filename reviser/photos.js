/* ═══════════════════════════════════════════════════════════════
   reviser/photos.js — Mathenlarge, les fiches papier prises en photo (« Ma fiche »)
   Les photos restent dans le navigateur de l'élève (IndexedDB « mel-photos-fiches ») : rien n'est envoyé.
     MelPhotos.toutes()          → promesse [{ id, url, chap, niv, le, type, image, mini }], de la plus ancienne à la plus récente
     MelPhotos.pour(url)         → les pages d'une fiche
     MelPhotos.ajouter(l, file)  → réduit la photo (1800 px au plus) et la garde ; l : une leçon de MelFiche
     MelPhotos.retirer(id)
     MelPhotos.adresse(octets, type) → adresse à mettre dans un <img>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var base = null;
  function ouvrir() {
    return base = base || new Promise(function (ok, non) {
      var r = indexedDB.open('mel-photos-fiches', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { base = null; non(r.error); };
    });
  }
  function agir(mode, f) {
    return ouvrir().then(function (b) {
      return new Promise(function (ok, non) {
        var t = b.transaction('photos', mode), r = f(t.objectStore('photos'));
        t.oncomplete = function () { ok(r.result); }; t.onerror = t.onabort = function () { non(t.error); };
      });
    });
  }
  function toutes() { return agir('readonly', function (s) { return s.getAll(); }); }
  function pour(url) { return toutes().then(function (l) { return l.filter(function (p) { return p.url === url; }); }); }
  function retirer(id) { return agir('readwrite', function (s) { return s.delete(id); }); }

  function charger(f) {
    return new Promise(function (ok, non) { var i = new Image(), u = URL.createObjectURL(f); i.onload = function () { ok(i); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }; i.onerror = function () { URL.revokeObjectURL(u); non(new Error('image')); }; i.src = u; });
  }
  function reduire(i, max, q) {
    var k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    return new Promise(function (ok, non) { c.toBlob(function (b) { if (b) b.arrayBuffer().then(ok, non); else non(new Error('image')); }, 'image/jpeg', q); });
  }
  function ajouter(l, f) {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}      // demande au navigateur de ne pas faire le ménage tout seul
    return charger(f).then(function (i) {
      return reduire(i, 1800, .82).then(function (g) { return reduire(i, 420, .75).then(function (m) {
        return agir('readwrite', function (s) { return s.add({ url: l.url, chap: l.chap, niv: l.niv, le: window.MelSuivi.jour(0), type: 'image/jpeg', image: g, mini: m }); });
      }); });
    });
  }
  function adresse(o, type) { return URL.createObjectURL(new Blob([o], { type: type })); }
  window.MelPhotos = { toutes: toutes, pour: pour, ajouter: ajouter, retirer: retirer, adresse: adresse };
})();
