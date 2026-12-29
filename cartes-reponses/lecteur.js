/* ═══════════════════════════════════════════════════════════════
   lecteur.js — lit toutes les cartes-réponses visibles dans une image.

   LecteurCartes(gris, largeur, hauteur) → [{ n, r, s, t, c }]
     n : numéro de la carte      r : 0…3 pour A, B, C, D (la lettre tenue en haut)
     s : ressemblance (0 à 1)    t : écart à la verticale en degrés    c : les 4 coins dans l'image

   1. seuil local (image intégrale) à plusieurs échelles, pour les petites et les grandes cartes ;
   2. contour de chaque tache sombre, réduit à 4 droites ajustées sur tous ses points ;
   3. lecture en niveaux de gris de 7 × 7 cases redressées, comparées aux 40 motifs dans les 4 sens :
      on garde le plus ressemblant s'il se détache nettement du suivant.
   Aucune dépendance. Marche dans une page, dans un Worker (lecteur-worker.js) et dans Node (essais).
   ═══════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var G = 7, CASES = G * G, modeles = null;

  // Les 40 × 4 motifs attendus : bord noir, moyenne nulle, longueur 1
  function preparer() {
    modeles = [];
    g.MOTIFS_CARTES.forEach(function (m, k) {
      var b = []; for (var i = 0; i < 25; i++) b.push(m >>> i & 1);
      for (var r = 0; r < 4; r++) {
        var v = new Float32Array(CASES), s = 0, q = 0;
        for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) { var noir = x === 0 || y === 0 || x === 6 || y === 6 || b[(y - 1) * 5 + x - 1]; v[y * G + x] = noir ? 0 : 1; s += noir ? 0 : 1; }
        for (var i2 = 0; i2 < CASES; i2++) { v[i2] -= s / CASES; q += v[i2] * v[i2]; }
        q = Math.sqrt(q); for (var i3 = 0; i3 < CASES; i3++) v[i3] /= q;
        modeles.push({ n: k + 1, r: r, v: v });
        // carte tournée pour amener la lettre suivante en haut : B est à droite de la carte droite, donc un quart de tour vers la gauche
        var t = []; for (var yy = 0; yy < 5; yy++) for (var xx = 0; xx < 5; xx++) t.push(b[xx * 5 + 4 - yy]); b = t;
      }
    });
  }

  var memo = {};
  function tampons(n, l) { if (memo.n !== n) memo = { n: n, I: new Uint32Array(n + l * 2 + 4096), B: new Uint8Array(n) }; return memo; }

  function integrale(P, L, H, I) {
    var W = L + 1, x, y; for (x = 0; x < W; x++) I[x] = 0;
    for (y = 0; y < H; y++) { var s = 0, o = y * L, i = (y + 1) * W; I[i] = 0; for (x = 0; x < L; x++) { s += P[o + x]; I[i + x + 1] = I[i + x + 1 - W] + s; } }
  }
  function seuil(P, L, H, I, B, R, f, d) {      // 1 = sombre par rapport à son voisinage
    var W = L + 1;
    for (var y = 0; y < H; y++) {
      var y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1), a = y0 * W, b = y1 * W, o = y * L;
      for (var x = 0; x < L; x++) {
        var x0 = x > R ? x - R : 0, x1 = x + R + 1 < L ? x + R + 1 : L;
        B[o + x] = (P[o + x] + d) * (y1 - y0) * (x1 - x0) < (I[b + x1] - I[b + x0] - I[a + x1] + I[a + x0]) * f ? 1 : 0;
      }
    }
    for (var x2 = 0; x2 < L; x2++) B[x2] = B[(H - 1) * L + x2] = 0;
    for (var y2 = 0; y2 < H; y2++) B[y2 * L] = B[y2 * L + L - 1] = 0;
  }

  var T8 = null;                                 // les 8 voisins d'un pixel
  var PTS = new Int16Array(40000);
  // Contour extérieur de la tache qui commence en p ; les points suivis sont marqués 2
  function contour(B, L, p, max) {
    var pas = T8, m = 0, c = p, d = 7, premier = -1;
    for (var n = 0; n < max; n++) {
      var k, q = 0, dd = (d + 6) & 7;            // on repart en arrière, puis on tourne dans le sens des aiguilles
      for (k = 0; k < 8; k++) { q = c + pas[(dd + k) & 7]; if (B[q]) break; }
      B[c] = 2; if (k === 8) return null;
      d = (dd + k) & 7;
      if (c === p) { if (premier < 0) premier = d; else if (d === premier) return PTS.subarray(0, m); }
      PTS[m++] = c % L; PTS[m++] = c / L | 0; c = q;
    }
    return null;
  }

  function quatreDroites(P, taille) {
    var n = P.length / 2, i, cx = 0, cy = 0;
    for (i = 0; i < n; i++) { cx += P[2 * i]; cy += P[2 * i + 1]; } cx /= n; cy /= n;
    function loin(x, y) { var m = -1, k = 0; for (var i = 0; i < n; i++) { var u = P[2 * i] - x, v = P[2 * i + 1] - y, e = u * u + v * v; if (e > m) { m = e; k = i; } } return k; }
    var a = loin(cx, cy), b = loin(P[2 * a], P[2 * a + 1]);
    function ecart(i0, i1) {                     // point le plus éloigné de la corde, entre i0 et i1
      var x0 = P[2 * i0], y0 = P[2 * i0 + 1], u = P[2 * i1] - x0, v = P[2 * i1 + 1] - y0, l = Math.hypot(u, v) || 1, m = -1, k = i0;
      for (var i = i0; i !== i1; i = (i + 1) % n) { var e = Math.abs((P[2 * i] - x0) * v - (P[2 * i + 1] - y0) * u) / l; if (e > m) { m = e; k = i; } }
      return [k, m];
    }
    var c = ecart(a, b), d = ecart(b, a); if (c[1] < taille * .2 || d[1] < taille * .2) return null;
    var S = [a, c[0], b, d[0]], tol = Math.max(1.6, taille * .09);
    var D = [];
    for (i = 0; i < 4; i++) {
      var i0 = S[i], i1 = S[(i + 1) % 4], nb = (i1 - i0 + n) % n; if (nb < 4) return null;
      if (ecart(i0, i1)[1] > tol) return null;
      var bord = Math.max(1, Math.round(nb * .12)), sx = 0, sy = 0, xx = 0, xy = 0, yy = 0, N = 0;
      for (var j = bord; j <= nb - bord; j++) { var q = (i0 + j) % n, X = P[2 * q], Y = P[2 * q + 1]; sx += X; sy += Y; xx += X * X; xy += X * Y; yy += Y * Y; N++; }
      if (N < 2) return null; sx /= N; sy /= N; xx = xx / N - sx * sx; xy = xy / N - sx * sy; yy = yy / N - sy * sy;
      var t = .5 * Math.atan2(2 * xy, xx - yy); D.push([sx, sy, Math.cos(t), Math.sin(t)]);
    }
    var C = [];
    for (i = 0; i < 4; i++) {
      var A = D[(i + 3) % 4], E = D[i], det = A[2] * E[3] - A[3] * E[2]; if (Math.abs(det) < .25) return null;
      var w = ((E[0] - A[0]) * E[3] - (E[1] - A[1]) * E[2]) / det, px = A[0] + w * A[2], py = A[1] + w * A[3];
      if (Math.hypot(px - P[2 * S[i]], py - P[2 * S[i] + 1]) > Math.max(3, taille * .22)) return null;
      // le contour passe par le milieu des pixels du bord : on repousse d'un demi-pixel
      var e = Math.hypot(px - cx, py - cy) || 1; C.push([px + (px - cx) / e * .6 + .5, py + (py - cy) / e * .6 + .5]);
    }
    var aire = 0; for (i = 0; i < 4; i++) { var U = C[i], V = C[(i + 1) % 4]; aire += U[0] * V[1] - V[0] * U[1]; } aire /= 2;
    if (Math.abs(aire) < 60) return null; if (aire < 0) C.reverse();
    var cot = C.map(function (p, i) { var q = C[(i + 1) % 4]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });
    if (Math.min.apply(0, cot) < 6 || Math.max.apply(0, cot) > 3.2 * Math.min.apply(0, cot)) return null;
    return C;
  }

  var V = new Float32Array(CASES), BORD = [];
  for (var bi = 0; bi < CASES; bi++) { var by = bi / G | 0, bx = bi % G; if (!bx || !by || bx === 6 || by === 6) BORD.push(bi); }
  function lire(P, L, H, C) {                    // C : coins dans le sens des aiguilles
    var x0 = C[0][0], y0 = C[0][1], x1 = C[1][0], y1 = C[1][1], x2 = C[2][0], y2 = C[2][1], x3 = C[3][0], y3 = C[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, de = dx1 * dy2 - dx2 * dy1; if (!de) return null;
    var gg = (dx3 * dy2 - dx2 * dy3) / de, h = (dx1 * dy3 - dx3 * dy1) / de, a = x1 - x0 + gg * x1, b = x3 - x0 + h * x3, d = y1 - y0 + gg * y1, e = y3 - y0 + h * y3;
    function pt(u, v) {
      var w = gg * u + h * v + 1, X = (a * u + b * v + x0) / w - .5, Y = (d * u + e * v + y0) / w - .5, i = Math.floor(X), j = Math.floor(Y);
      if (i < 0 || j < 0 || i >= L - 1 || j >= H - 1) return -1;
      var p = j * L + i, fx = X - i, fy = Y - j; return (P[p] * (1 - fx) + P[p + 1] * fx) * (1 - fy) + (P[p + L] * (1 - fx) + P[p + L + 1] * fx) * fy;
    }
    var petit = Math.hypot(x1 - x0, y1 - y0) < 40, i, s = 0, q = 0;
    for (i = 0; i < CASES; i++) {
      var u = (i % G + .5) / G, v = ((i / G | 0) + .5) / G, k = .22 / G, z = pt(u, v); if (z < 0) return null;
      if (!petit) z = (z + pt(u - k, v - k) + pt(u + k, v - k) + pt(u - k, v + k) + pt(u + k, v + k)) / 5;
      V[i] = z; s += z;
    }
    s /= CASES; for (i = 0; i < CASES; i++) { V[i] -= s; q += V[i] * V[i]; } q = Math.sqrt(q); if (q < CASES * .9) return null;   // presque uni
    var m1 = -1, m2 = -1, best = null;
    modeles.forEach(function (M) { var t = 0, w = M.v; for (var i = 0; i < CASES; i++) t += w[i] * V[i]; if (t > m1) { m2 = m1; m1 = t; best = M; } else if (t > m2) m2 = t; });
    m1 /= q; m2 /= q; if (m1 < .68 || m1 - m2 < .16) return null;
    return { n: best.n, r: best.r, s: m1, e: m1 - m2 };
  }

  /* Échelles du seuil : [rayon du voisinage pour une image de 1920, part de la moyenne, marge].
     Les petites sauvent les cartes loin devant une fenêtre claire, les grandes les cartes proches.
     En direct, la page en passe deux par image (ECHELLES_DIRECT) : la carte manquée par l'une est lue par la suivante. */
  var TOUTES = [[5, .94, 2], [9, .92, 2], [15, .9, 3], [30, .88, 3], [69, .84, 4]];
  g.ECHELLES_DIRECT = [[TOUTES[2], TOUTES[0]], [TOUTES[2], TOUTES[3]], [TOUTES[1], TOUTES[4]]];
  g.LecteurCartes = function (P, L, H, echelles) {
    if (!modeles) preparer();
    var T = tampons(L * H, L), I = T.I, B = T.B, trouve = {}, max = Math.min(19000, (L + H) * 2); T8 = [1, L + 1, L, L - 1, -1, -L - 1, -L, -L + 1];
    integrale(P, L, H, I);
    (echelles || TOUTES).forEach(function (Z) {
      seuil(P, L, H, I, B, Math.max(3, Math.round(L * Z[0] / 1920)), Z[1], Z[2]);
      for (var y = 1; y < H - 1; y++) for (var x = 1, p = y * L + 1; x < L - 1; x++, p++) {
        if (B[p] !== 1 || B[p - 1]) continue;
        var c = contour(B, L, p, max); if (!c || c.length < 52) continue;
        var a = L, b = 0, d = H, e = 0; for (var i = 0; i < c.length; i += 2) { if (c[i] < a) a = c[i]; if (c[i] > b) b = c[i]; if (c[i + 1] < d) d = c[i + 1]; if (c[i + 1] > e) e = c[i + 1]; }
        var l = b - a, h = e - d; if (l < 8 || h < 8 || c.length / 2 > 3.2 * (l + h)) continue;
        var C = quatreDroites(c, Math.max(l, h)); if (!C) continue;
        var R = lire(P, L, H, C); if (!R) continue;
        // le bord du haut de la carte : du 1er au 2e coin redressé
        var t = Math.atan2(C[1][1] - C[0][1] + C[2][1] - C[3][1], C[1][0] - C[0][0] + C[2][0] - C[3][0]) * 180 / Math.PI, q = Math.round(t / 90);
        // le motif est lu à partir du coin C[0] ; s'il n'est pas en haut à gauche à l'image, la lettre du haut change d'autant
        R.t = t - q * 90; R.r = ((R.r - q) % 4 + 4) % 4; R.c = C;
        if (!trouve[R.n] || trouve[R.n].s < R.s) trouve[R.n] = R;
      }
    });
    return Object.keys(trouve).map(function (k) { return trouve[k]; });
  };
})(typeof self !== 'undefined' ? self : globalThis);
