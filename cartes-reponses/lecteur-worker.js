/* Lecture des cartes hors du fil principal : la caméra reste fluide pendant le calcul. */
importScripts('motifs.js', 'lecteur.js');
onmessage = function (e) {
  var d = e.data, P = d.gris;
  if (!P) { var Q = new Uint8Array(d.rgba), n = Q.length >> 2; P = new Uint8Array(n); for (var i = 0, j = 0; i < n; i++, j += 4) P[i] = Q[j] * 77 + Q[j + 1] * 150 + Q[j + 2] * 29 >> 8; }
  var t = performance.now(), R = LecteurCartes(P, d.l, d.h, d.tour == null ? null : ECHELLES_DIRECT[d.tour % 3]);
  postMessage({ id: d.id, cartes: R, ms: performance.now() - t });
};
