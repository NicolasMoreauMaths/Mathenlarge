/* La montgolfière — Relatifs, partie 3 : soustraire (5e). Lien : l'altitude est la somme de ce qui est accroché à la nacelle (ballons d'air chaud, positifs ; sacs de lest, négatifs). Retirer un sac de (−4), c'est monter de 4.
   Chaque question réussie donne un ballon ou un sac. Chaque geste s'écrit : une addition quand on accroche, une soustraction quand on retire.
   Fiche finie : des voyages sans fin, en passant dans des anneaux dont on connaît l'altitude.
   Images de la montgolfière, des sacs et des petits ballons : celles de terres-d-aube-5e (voir son CREDITS.md ; Quaternius, CC0). */
MEL5({
  nom: 'montgolfiere', titre: 'La montgolfière', retour: 'Retourner à la montgolfière',
  lien: 'L\'altitude est la somme de ce que porte la montgolfière : ballons positifs, sacs de sable négatifs. Retirer un sac négatif la fait monter !', aide: 'Chaque question réussie te donne un ballon ou un sac.',
  fiches: {'5eme_ch9_exercice2.html': 8},
  images: /*PLANCHE*/{"montgolf":[2,2,309,460],"collines":[313,2,512,200],"nuages":[2,464,512,200],"arbre":[516,464,99,150],"arbre2":[617,464,62,150],"pin":[681,464,55,150],"bleu":[738,464,90,150],"rouge":[830,464,90,150],"roche":[2,666,140,120],"roche2":[144,666,196,120],"tente":[342,666,154,120],"n1":[498,666,185,110],"n2":[685,666,138,110],"n3":[825,666,185,110],"n4":[2,788,188,110],"sac":[192,788,85,110],"parrot":[279,788,99,90],"chick":[380,788,82,90],"caisse":[464,788,62,70],"barque":[528,788,151,60],"herbe":[681,788,90,50]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, mel, n} = MEL5, F = [5, -2, -4, 3, -3, 4, -5, 10, 1], U = 24, YF = 236, HM = 212, NA = 6;
    if (!M.bord) Object.assign(M, {bord: [], v: null, main: 0, voyages: 0});
    let alt = null, cam = null, av = 0, P = [], B = [], bVoy, geste = null, suite = '', fete = 0, attend = 0;
    const r = v => v === 0 ? '0' : `(${v > 0 ? '+' : '−'}${Math.abs(v)})`, s = v => v > 0 ? '+' + v : n(v), la = () => S.fini ? 9 : Math.min(8, S.n), somme = L => (L || M.bord).reduce((a, i) => a + F[i], 0), nb = v => `<b>${v}</b>`;
    const XB = () => S.etroit ? 196 : Math.min(470, S.L * .46), PAS = () => S.etroit ? 138 : 250, cible = () => M.v && M.v.i < NA ? M.v.c[M.v.i] : null;

    function bascule(i, auto) {
      if (i >= la() || attend > 0) return; const a = somme(), v = F[i], k = M.bord.indexOf(i), retire = k >= 0; if (!auto) M.main = 1; if (M.v && M.v.i >= NA) M.v = null;      // le voyage est fini : retour au départ
      if (retire) M.bord.splice(k, 1); else M.bord.push(i);
      const b = somme(), d = b - a, quoi = v > 0 ? 'un ballon' : 'un sac'; if (M.v && M.v.i < NA) M.v.g++;
      geste = {t: 2.6, d, x: `${retire ? 'On retire' : 'On accroche'} ${r(v)}\u00a0: ${d > 0 ? 'on monte' : 'on descend'} de ${Math.abs(d)}`};
      suite = retire ? `Tu retires ${quoi} de ${r(v)}\u00a0: ${r(a)} − ${r(v)} = ${r(a)} + ${r(-v)} = ${nb(s(b))}. Retirer ${r(v)}, c'est ajouter ${r(-v)}. ` : `Tu accroches ${quoi} de ${r(v)}\u00a0: ${r(a)} + ${r(v)} = ${nb(s(b))}. `;
      S.garde(); dit(); boutons();
    }
    function dit() {
      if (!la()) return; let h = suite; const c = cible();
      if (c != null) h += `<b>Anneau ${M.v.i + 1} sur ${NA}\u00a0: va à l'altitude ${s(c)}.</b>` + (suite ? '' : ` Tu es à ${s(somme())}. Accroche ou retire ce que tu veux.`);
      else if (M.v) h += `<b>Voyage terminé\u00a0: ${NA} anneaux en ${M.v.g} gestes.</b> ` + (M.v.g > NA ? `C'était possible en ${NA} gestes.` : 'Un seul geste par anneau, on ne peut pas faire mieux\u00a0!');
      else if (!h) h = M.bord.length ? `La montgolfière est à l'altitude ${nb(s(somme()))}. Accroche un objet, ou retires-en un.` : 'Touche un ballon ou un sac pour l\'accrocher. Touche-le encore pour le retirer.';
      else if (!M.bord.some(i => F[i] < 0) && la() > 1 && M.bord.length < 3) h += 'Accroche un sac, puis retire-le pour voir.';
      S.dis(h);
    }
    /* Un voyage : chaque anneau est à un seul geste du précédent. */
    function voyage() {
      const L = M.bord.slice(), c = []; let der = -1;
      for (let e = 0; c.length < NA && e < 900; e++) { const ret = Math.random() < .68, I = [...Array(la()).keys()].filter(i => i !== der && L.includes(i) === ret); if (!I.length) continue; const neg = I.filter(i => F[i] < 0), J = ret && neg.length && Math.random() < .7 ? neg : I, i = J[Math.floor(Math.random() * J.length)], k = L.indexOf(i), a = somme(L) + (k >= 0 ? -F[i] : F[i]); if (a < -12 || a > 20) continue; if (k >= 0) L.splice(k, 1); else L.push(i); c.push(a); der = i; }
      M.v = {c, i: 0, g: 0}; M.main = 1; av = 0; suite = ''; S.garde(); dit(); boutons();
    }
    function boutons() {
      for (let i = B.length; i < la(); i++) B.push(S.bouton('', () => bascule(i)));
      B.forEach((b, i) => { const d = M.bord.includes(i); b.textContent = r(F[i]); b.setAttribute('aria-pressed', d); b.setAttribute('aria-label', `${d ? 'Retirer' : 'Accrocher'} ${F[i] > 0 ? 'le ballon' : 'le sac'} ${r(F[i])}`); });
      if (S.fini && !bVoy) bVoy = S.bouton('', () => { if (cible() != null) { M.v = null; suite = ''; S.garde(); dit(); boutons(); } else voyage(); }, 1);
      if (bVoy) { bVoy.textContent = cible() != null ? 'Arrêter le voyage' : M.v ? 'Nouveau voyage' : 'Partir en voyage'; bVoy.parentNode.append(bVoy); }
    }
    M.bord = M.bord.filter(i => i < la()); if (M.v) av = M.v.i; if (la()) dit(); boutons();

    /* La place de chaque objet : sur le quai (à droite), ou accroché à la nacelle. */
    const COL = () => S.etroit ? 2 : 3, LQ = () => S.etroit ? 104 : 186;
    function but(i, y) {
      if (!M.bord.includes(i)) { const c = COL(), w = (LQ() - 8) / c, l = Math.ceil(9 / c), hh = Math.min(78, 284 / l), k = i; return {x: S.L - 8 - LQ() + 4 + w * (k % c + .5), y: 10 + hh * (Math.floor(k / c) + .5) + (284 - hh * l) / 2, h: F[i] > 0 ? 52 : 44, q: 1}; }
      const L = M.bord.filter(j => F[j] * F[i] > 0), k = L.indexOf(i), g = k % 2 ? 1 : -1, e = Math.floor(k / 2), x = XB();
      return F[i] > 0 ? {x: x + g * (58 + e * 30), y: y - 74 + e * 20 - (k === 4 ? 2 : 0), h: 56, q: 0} : {x: x + g * (36 + e * 33), y: y - 14 + e * 2, h: 42, q: 0};
    }
    function objet(i, p) {
      const pos = F[i] > 0; if (pos) { S.img(i % 2 ? 'bleu' : 'rouge', p.x, p.y, {h: p.h, ay: .36}); S.txt(s(F[i]), p.x, p.y - p.h * .03, {t: S.etroit ? 14 : 16, c: '#fff'}); }
      else { S.img('sac', p.x, p.y, {h: p.h, ay: .5}); S.txt(s(F[i]), p.x, p.y + p.h * .16, {t: S.etroit ? 14 : 16, c: '#3d230b'}); }
    }
    return {
      taille() { P = []; },
      reussite(k, av0) { M.bord = M.bord.filter(i => i < la()); boutons(); if (k > av0) { const i = la() - 1; P[i] = null; if (S.loin && !M.main) bascule(i, 1); else geste = {t: 2.6, d: 0, x: `${F[i] > 0 ? 'Un ballon' : 'Un sac'} de ${r(F[i])} en plus`}; } dit(); },
      touche(q, x, y) {
        if (q !== 'bas' && q !== 'survol') return;
        for (let i = la() - 1; i >= 0; i--) { const p = P[i]; if (p && Math.abs(p.x - x) < (p.q ? 26 : 18) && Math.abs(p.y - y) < 27) { if (q === 'bas') bascule(i); return q === 'survol'; } }
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, v = S.calme ? 0 : t, a = somme(), XX = XB(); if (alt == null) alt = cam = a;
        const ec = a - alt; alt = S.calme || Math.abs(ec) < .01 ? a : alt + borne(ec * dt * 2.6, -dt * 7, dt * 7); cam = S.calme ? alt : cam + (alt - cam) * Math.min(1, dt * 2.2); const monte = alt !== a;
        const Y = h => YF + (cam - h) * U, av1 = M.v ? M.v.i : 0; av = S.calme ? av1 : av + borne((av1 - av) * dt * 3, -dt * 4, dt * 1.1); if (Math.abs(av - av1) < .004) av = av1; const dx = av * PAS();
        if (cible() != null && a === cible() && !monte && Math.abs(av - av1) < .05 && M.v.i < NA) { M.v.i++; fete = 1.2; S.garde(); dit(); boutons(); }
        /* le ciel, plus profond quand on monte */
        const f = borne((cam + 6) / 26, 0, 1), teinte = (p, q) => 'rgb(' + p.map((z, i) => Math.round(mel(z, q[i], f))).join() + ')', g = c.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, teinte([133, 203, 240], [66, 137, 208])); g.addColorStop(1, teinte([236, 249, 253], [176, 221, 246])); c.fillStyle = g; c.fillRect(0, 0, L, S.H);
        const y1 = 128 + cam * 5; for (let x = -(dx * .1 % 462) - 80; x < L; x += 461) S.img('nuages', x, y1, {ax: 0, ay: 0, h: 180, a: .7}); for (let x = -(dx * .18 % 410) - 40; x < L; x += 409) S.img('collines', x, y1 + 52, {ax: 0, ay: 0, h: 160}); c.fillStyle = '#b5e7fb'; c.fillRect(0, y1 + 206, L, S.H);
        /* la plaine, au loin en bas */
        const y2 = YF + (cam + 9.5) * U * .62; if (y2 < S.H) { c.fillStyle = '#86cf9c'; c.beginPath(); c.moveTo(0, S.H); for (let x = 0; x <= L + 20; x += 20) c.lineTo(x, y2 + 7 * Math.sin((x + dx * .5) / 90)); c.lineTo(L, S.H); c.fill(); for (let k = Math.floor(dx * .5 / 74) - 1; k * 74 - dx * .5 < L + 60; k++) S.img(k % 3 ? 'pin' : 'arbre', k * 74 - dx * .5 + 22 * Math.sin(k * 5), y2 + 16 + 5 * Math.sin(k * 3), {h: 40 + 10 * Math.sin(k * 7), a: .8}); }
        /* les nuages et les oiseaux, chacun à son altitude */
        for (let k = 0; k < 26; k++) { const h = 3.6 + k * 1.15, y = Y(h); if (y < -50 || y > S.H + 60) continue; const W = L + 260, x = (((k * 271 + v * (3 + k % 3) - dx * .8) % W) + W) % W - 130; S.img('n' + (k % 4 + 1), x, y, {h: 30 + (k * 7) % 22, a: .9}); }
        for (const [h, q, o] of [[8.5, 26, 0], [16, -20, 340]]) { const y = Y(h) + 5 * Math.sin(v * 3 + o); if (y > -40 && y < S.H + 40) { const W = L + 120, x = (((o + v * q - dx) % W) + W) % W - 60; S.img('parrot', x, y, {h: 24, miroir: q < 0, rot: .1 * Math.sin(v * 9 + o)}); } }
        /* le fond de la vallée et la falaise du départ */
        const y3 = Y(-15.2); if (y3 < S.H + 40) { const g3 = c.createLinearGradient(0, y3, 0, S.H); g3.addColorStop(0, '#58b67c'); g3.addColorStop(1, '#3f9566'); c.fillStyle = g3; c.fillRect(0, y3, L, S.H); for (let k = Math.floor(dx / 88) - 1; k * 88 - dx < L + 80; k++) S.img(['arbre', 'pin', 'roche2', 'arbre2', 'tente'][((k % 5) + 5) % 5], k * 88 - dx + 20 * Math.sin(k * 4), y3 + 14, {h: [66, 74, 24, 70, 38][((k % 5) + 5) % 5]}); }
        const xf = XX - (S.etroit ? 92 : 104) - dx, y0 = Y(0); if (xf > -60 && y0 < S.H + 120) {
          const face = (k) => xf + 9 * Math.sin(k * 1.9) + 5 * Math.sin(k * 4.1) + k * 1.2; c.save(); c.beginPath(); c.moveTo(-5, y0); c.lineTo(xf, y0); for (let k = 0; k < 17; k++) c.lineTo(face(k), y0 + 10 + k * U); c.lineTo(-5, y0 + 17 * U); c.clip();
          ['#b07a52', '#9a6645', '#87563a', '#764933', '#67402e', '#593628'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.moveTo(-5, 999); for (let x = -5; x <= xf + 50; x += 12) c.lineTo(x, y0 + i * 66 + (i ? 7 * Math.sin(x / 40 + i * 2) : 0)); c.lineTo(xf + 50, 999); c.fill(); });
          for (let k = 0; k < 9; k++) S.img('roche', xf - 18 - (k * 67) % Math.max(60, xf), y0 + 46 + k * 43, {h: 15 + k % 3 * 5, a: .55}); const gf = c.createLinearGradient(xf - 46, 0, xf + 20, 0); gf.addColorStop(0, 'rgba(40,18,8,0)'); gf.addColorStop(1, 'rgba(40,18,8,.28)'); c.fillStyle = gf; c.fillRect(xf - 46, y0, 90, 999); c.restore();
          c.fillStyle = '#4a9f6b'; c.beginPath(); c.roundRect(-20, y0 - 1, xf + 26, 12, 6); c.fill(); c.fillStyle = '#69c088'; c.fillRect(-20, y0 - 1, xf + 23, 4);
          const D = S.etroit ? [['arbre', 78, 84], ['tente', 24, 34]] : [['arbre', 46, 104], ['pin', 92, 86], ['tente', 168, 54], ['caisse', 220, 24], ['arbre2', 262, 92], ['arbre', 318, 96]]; for (const [k, x, h] of D) S.img(k, xf - x + 20, y0 + 2, {h}); for (let k = 0; k < 9; k++) S.img('herbe', xf - 6 - k * 41, y0 + 2, {h: 9});
        }
        /* les anneaux du voyage */
        const yb = Y(alt) + (monte || S.calme ? 0 : 1.5 * Math.sin(v * 1.6)), ang = monte ? 0 : .012 * Math.sin(v * 1.1), anneaux = avant => { if (!M.v) return; for (let i = Math.max(0, M.v.i - 2); i < NA; i++) { const x = XX + (i + 1 - av) * PAS(), y = Y(M.v.c[i]) - 17; if (x < -40 || x > L - LQ() - 30 || y < -90 || y > S.H + 90) continue; const ok = i < M.v.i; for (const [cl, w] of [[ok ? '#2f8f5b' : '#a8740f', 11], [ok ? '#7be0a3' : '#ffcf4a', 7], ['rgba(255,255,255,.55)', 2]]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, 20, 54, 0, avant ? -Math.PI / 2 : Math.PI / 2, avant ? Math.PI / 2 : Math.PI * 1.5); c.stroke(); } if (!avant) S.txt(s(M.v.c[i]), x, y - 72, {t: S.etroit ? 15 : 17, fond: ok ? '#b9f3cf' : '#ffd34d'}); } };
        anneaux(0);
        /* la montgolfière et ce qu'elle porte */
        for (let i = 0; i < la(); i++) { const b = but(i, yb); let p = P[i]; if (!p) { p = P[i] = {...b}; if (!S.calme && geste && i === la() - 1) p.x = L + 50; } const d = Math.hypot(b.x - p.x, b.y - p.y), e = S.calme || (!b.q && p.pose) ? 1 : Math.min(1, dt * 6); p.x = mel(p.x, b.x, e); p.y = mel(p.y, b.y, e); p.h = mel(p.h, b.h, e); p.q = b.q; p.pose = !b.q && (p.pose || d < 2); }
        c.save(); c.translate(XX, yb); c.rotate(ang); c.translate(-XX, -yb);
        const bord = M.bord.filter(i => P[i] && (P[i].pose || S.calme)); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; bord.filter(i => F[i] > 0).forEach(i => { c.beginPath(); c.moveTo(P[i].x, P[i].y + 24); c.quadraticCurveTo(P[i].x, yb - 24, XX + Math.sign(P[i].x - XX) * 15, yb - 20); c.stroke(); });
        const sacs = M.bord.filter(i => F[i] < 0).length; if (sacs) { const w = sacs > 2 ? 76 : 44; c.strokeStyle = '#6e4322'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(XX - w, yb - 31); c.lineTo(XX + w, yb - 31); c.stroke(); c.strokeStyle = '#a8703f'; c.lineWidth = 2; c.stroke(); }
        S.img('montgolf', XX, yb, {h: HM}); bord.forEach(i => objet(i, P[i])); c.restore();
        anneaux(1);
        /* la règle des altitudes */
        c.fillStyle = 'rgba(255,255,255,.93)'; c.fillRect(0, 0, 46, S.H); c.strokeStyle = '#2a2f55'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, 0); c.lineTo(46, S.H); c.stroke(); c.lineWidth = 2; for (let k = Math.ceil(cam - 3.2); Y(k) > -10; k++) { c.beginPath(); c.moveTo(46, Y(k)); c.lineTo(k % 2 ? 40 : 36, Y(k)); c.stroke(); if (k % 2 === 0 && Math.abs(k - alt) > .9 && Y(k) > 12 && Y(k) < S.H - 8) S.txt(s(k), 20, Y(k), {t: 14, gras: k === 0 ? 1 : 0}); }
        const ya = borne(Y(alt), 12, S.H - 12); c.setLineDash([6, 5]); c.strokeStyle = '#d62e3c'; c.beginPath(); c.moveTo(50, ya); c.lineTo(XX - 18, ya); c.stroke(); c.setLineDash([]); c.fillStyle = '#d62e3c'; c.beginPath(); c.roundRect(1, ya - 14, 42, 28, 6); c.moveTo(41, ya - 8); c.lineTo(53, ya); c.lineTo(41, ya + 8); c.fill(); S.txt(s(Math.round(alt)), 21, ya + 1, {t: 15, c: '#fff'});
        /* le quai : ce qui n'est pas à bord */
        if (la()) { c.fillStyle = 'rgba(255,255,255,.62)'; c.beginPath(); c.roundRect(L - LQ() - 8, 6, LQ(), 288, 14); c.fill(); for (let i = 0; i < la(); i++) if (M.bord.includes(i)) { const k = M.bord; M.bord = []; const b = but(i, 0); M.bord = k; c.fillStyle = 'rgba(42,47,85,.14)'; c.beginPath(); c.arc(b.x, b.y, 7, 0, 7); c.fill(); } for (let i = 0; i < la(); i++) if (!bord.includes(i)) objet(i, P[i]); }
        else S.txt(S.etroit ? 'Ballons et sacs arrivent bientôt' : 'Un ballon ou un sac arrive à chaque question réussie', XX + (S.etroit ? 84 : 250), S.etroit ? 282 : 60, {t: S.etroit ? 14 : 17, fond: '#fff'});
        /* ce qui vient de se passer */
        const xm = S.etroit ? 212 : XX; if (geste) { geste.t -= dt; S.txt(geste.x, xm, 20, {t: S.etroit ? 14 : 18, fond: geste.d > 0 ? '#ffd9a0' : geste.d < 0 ? '#bfe0ff' : '#ffd34d'}); if (geste.t < 0) geste = null; }
        else if (fete > 0) S.txt('Anneau traversé !', xm, 20, {t: S.etroit ? 15 : 18, fond: '#9be8b4'}); else if (cible() != null) S.txt(`Anneau ${M.v.i + 1}\u00a0: altitude ${s(cible())}`, xm, 20, {t: S.etroit ? 15 : 18, fond: '#ffd34d'});
        if (fete > 0) fete -= dt;
        return !S.calme || monte || geste || fete > 0 || av !== av1;
      }
    };
  }
});
