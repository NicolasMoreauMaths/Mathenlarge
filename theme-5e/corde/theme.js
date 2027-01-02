/* Le tir à la corde — Relatifs, partie 2 : additionner (5e). Lien : chaque animal tire avec une force positive (vers la droite) ou négative (vers la gauche) ; le nœud de la corde est à la position de la somme.
   Chaque question réussie fait venir un animal. L'élève choisit qui tire, la somme s'écrit, la corde glisse.
   Fiche finie : des défis (amener le nœud exactement sur un nombre, la somme ne s'affiche qu'après avoir tiré) et de nouvelles forces à volonté. */
MEL5({
  nom: 'corde', titre: 'Le tir à la corde', retour: 'Retourner au tir à la corde',
  lien: 'Vers la droite, les forces sont positives ; vers la gauche, elles sont négatives. Le nœud de la corde se place sur la somme des forces.', aide: 'Chaque question réussie fait venir un animal.',
  fiches: {'5eme_ch9_exercice1.html': 7},
  images: /*PLANCHE*/{"arbre":[2,2,138,210],"arbre2":[142,2,87,210],"pin":[231,2,78,210],"collines":[311,2,512,200],"nuages":[2,214,512,200],"drapeau":[516,214,86,150],"giraffe":[604,214,107,130],"hog":[713,214,133,130],"parrot":[848,214,144,130],"lion":[2,416,127,130],"bunny":[131,416,94,130],"cat":[227,416,127,130],"elephant":[356,416,139,130],"dog":[497,416,120,130],"chick":[619,416,118,130],"pig":[739,416,123,130],"cow":[864,416,118,130],"monkey":[2,548,132,130],"tiger":[136,548,128,130],"nuage":[266,548,113,90],"nuage2":[381,548,151,90],"barriere":[534,548,211,80],"herbe":[747,548,108,60],"fleurs":[857,548,142,50]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, mel, n} = MEL5, MAX = 4, YP = 231, YB = 126;
    const A = [['pig', 'Cochon', 5], ['cat', 'Chat', -3], ['hog', 'Sanglier', -6], ['elephant', 'Éléphant', 7], ['chick', 'Poussin', 1], ['bunny', 'Lapin', -2], ['dog', 'Chien', -5], ['parrot', 'Perroquet', 3]];
    if (!M.f || M.f.length !== 8) Object.assign(M, {f: A.map(a => a[2]), tire: [], defi: null, tente: 0, gagnes: 0, main: 0});
    let P = [], noeud = null, cam = 0, B = [], bTirer, bDefi, bForces, bVide, annonce = null, fete = 0, pas = 0;
    const r = v => `(${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)})`, s = v => v > 0 ? '+' + v : n(v), la = () => S.fini ? 8 : Math.min(7, S.n), somme = () => M.tire.reduce((a, i) => a + M.f[i], 0);
    const cible = () => M.defi != null && !M.tente ? 0 : somme(), cote = (v, L) => (L || M.tire).filter(i => M.f[i] * v > 0);
    const U = () => S.etroit ? 25 : 38, HA = () => S.etroit ? 44 : 60, E = () => S.etroit ? 46 : 68;

    function bascule(i, auto) {
      if (i >= la()) return; const k = M.tire.indexOf(i); if (!auto) M.main = 1; annonce = null;
      if (k >= 0) M.tire.splice(k, 1); else if (cote(M.f[i]).length >= MAX) return S.dis(`Déjà ${MAX} animaux de ce côté : fais-en sortir un d'abord.`); else M.tire.push(i);
      M.tente = 0; S.garde(); dit(); boutons();
    }
    const nul = () => { for (let k = 1; k < 1 << la(); k++) { const I = [...Array(la()).keys()].filter(i => k >> i & 1); if (cote(1, I).length <= MAX && cote(-1, I).length <= MAX && !I.reduce((a, i) => a + M.f[i], 0)) return true; } };      // peut-on ramener le nœud sur 0 ?
    const ecrit = () => M.tire.map(i => r(M.f[i])).join(' + ');
    function dit() {
      if (!la()) return; const d = M.defi, T = M.tire.length, v = somme(); let h;
      if (d != null) h = `<b>Défi : amène le nœud exactement sur ${s(d)}.</b> ` + (!T ? 'Choisis les animaux qui tirent.' : !M.tente ? `${ecrit()} = ? Calcule, puis tire.` : `${ecrit()} = <b>${s(v)}</b>. ` + (v === d ? '<b>Défi réussi !</b>' : `Le nœud est sur ${s(v)}, pas sur ${s(d)}. Change les animaux.`));
      else h = T ? `${ecrit()} = <b>${s(v)}</b>. ` + (T === 1 ? 'Un seul animal tire : le nœud est sur sa force.' : v > 0 ? 'La somme est positive : le nœud est à droite de 0.' : v < 0 ? 'La somme est négative : le nœud est à gauche de 0.' : 'La somme est nulle : les deux équipes se valent.') : 'Choisis les animaux qui tirent : touche-les, ou touche leur force ici.';
      if (d == null && v && T > 1 && nul()) h += ' Peux-tu ramener le nœud sur 0 ?';
      S.dis(h.replace(/ ([:?!;])/g, '\u00a0$1'));
    }
    function defi() {
      const I = [...Array(la()).keys()]; let d = 0, garde = 0;
      do { const k = 2 + Math.floor(Math.random() * 3), L = I.slice().sort(() => Math.random() - .5).slice(0, k); d = cote(1, L).length && cote(-1, L).length ? L.reduce((a, i) => a + M.f[i], 0) : 0; } while (++garde < 300 && (!d || Math.abs(d) > 9 || d === M.defi || M.f.includes(d)));
      if (!d) d = M.f[0] + M.f[1]; Object.assign(M, {defi: d, tire: [], tente: 0, main: 1}); S.garde(); dit(); boutons();
    }
    function tirer() { M.tente = 1; if (somme() === M.defi) { M.gagnes++; fete = 1.6; } S.garde(); dit(); boutons(); }
    function forces() { const pos = [1, 2, 3, 4, 5, 6, 7, 8, 9], m = () => pos.slice().sort(() => Math.random() - .5), a = m(), b = m(); M.f = A.map((x, i) => x[2] > 0 ? a.pop() : -b.pop()); Object.assign(M, {tire: [], defi: null, tente: 0}); S.garde(); dit(); boutons(); S.dis('Les animaux ont de nouvelles forces. ' + 'Choisis ceux qui tirent.'); }
    function boutons() {
      for (let i = B.length; i < la(); i++) B.push(S.bouton('', () => bascule(i)));
      B.forEach((b, i) => { b.textContent = r(M.f[i]); b.setAttribute('aria-label', A[i][1] + ' ' + r(M.f[i])); b.setAttribute('aria-pressed', M.tire.includes(i)); });
      if (!bVide && la()) bVide = S.bouton('Lâcher la corde', () => { Object.assign(M, {tire: [], tente: 0}); S.garde(); dit(); boutons(); });
      if (S.fini && !bDefi) { bTirer = S.bouton('Tirer !', tirer, 1); bDefi = S.bouton('', () => M.defi != null && !(M.tente && somme() === M.defi) ? (M.defi = null, M.tente = 0, S.garde(), dit(), boutons()) : defi()); bForces = S.bouton('Nouvelles forces', forces); }
      if (bVide) { bVide.disabled = !M.tire.length; bVide.parentNode.append(bVide); }
      if (bDefi) { const g = M.tente && somme() === M.defi; bTirer.hidden = M.defi == null; bTirer.style.display = M.defi == null ? 'none' : ''; bTirer.disabled = !M.tire.length || !!M.tente; bDefi.textContent = M.defi == null ? 'Un défi' : g ? 'Un autre défi' : 'Arrêter le défi'; bDefi.parentNode.append(bTirer, bDefi, bForces); }
    }
    M.tire = M.tire.filter(i => i < la()); if (la()) dit(); boutons();

    /* Où va chaque animal : sur le banc (derrière), ou à la corde. */
    function but(i) {
      const k = cote(M.f[i]).indexOf(i);
      if (M.tire.includes(i)) { const g = Math.sign(M.f[i]); return {x: S.L / 2 + noeud * U() - cam + g * ((S.etroit ? 34 : 46) + k * E()), y: YP - (k % 2) * 3, h: HA(), g}; }
      const N = 8, w = Math.min(104, (S.L - 16) / N); return {x: S.L / 2 + (i - (N - 1) / 2) * w, y: YB, h: S.etroit ? 34 : 44, g: 0};
    }
    return {
      taille() { P = []; },
      reussite(k, av) {
        M.tire = M.tire.filter(i => i < la()); if (k > av) { const i = la() - 1; annonce = {i, t: 2.6}; P[i] = null; if (S.loin && !M.main && M.defi == null && cote(M.f[i]).length < MAX) { bascule(i, 1); annonce = {i, t: 2.6}; } } boutons(); dit();
      },
      touche(q, x, y) {
        if (q !== 'bas' && q !== 'survol') return;
        for (let i = la() - 1; i >= 0; i--) { const p = P[i]; if (p && Math.abs(p.x - x) < p.h * .55 && y < p.y + 6 && y > p.y - p.h - (M.tire.includes(i) ? 4 : 26)) { if (q === 'bas') bascule(i); return q === 'survol'; } }
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, v = S.calme ? 0 : t, vif = S.calme ? 1 : 1 - Math.exp(-dt * 3.2), u = U(), but0 = cible();
        if (noeud == null) noeud = but0; const ecart = but0 - noeud; noeud = Math.abs(ecart) < .01 ? but0 : noeud + borne(ecart * vif, -dt * 7 - (S.calme ? 99 : 0), dt * 7 + (S.calme ? 99 : 0)); const bouge = noeud !== but0; if (bouge) pas += dt;
        /* la vue suit la corde quand une équipe sortirait de l'écran */
        const lg = (S.etroit ? 34 : 46) + Math.max(1, cote(-1).length) * E(), ld = (S.etroit ? 34 : 46) + Math.max(1, cote(1).length) * E(), lo = noeud * u + ld - L / 2, hi = noeud * u - lg + L / 2, cb = lo > hi ? (lo + hi) / 2 : borne(0, lo, hi); cam += (cb - cam) * (S.calme ? 1 : 1 - Math.exp(-dt * 5)); const X = k => L / 2 + k * u - cam;
        /* le décor */
        const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#8fd0f2'); g.addColorStop(1, '#eef9fd'); c.fillStyle = g; c.fillRect(0, 0, L, 140);
        for (let x = -40; x < L; x += 410) S.img('nuages', x, 26, {ax: 0, ay: 0, h: 160, a: .8}); for (let x = -90 - cam * .08; x < L; x += 358) S.img('collines', x, 58, {ax: 0, ay: 0, h: 140});
        S.img('nuage', (L * .24 + v * 5) % (L + 160) - 80, 44, {h: 26}); S.img('nuage2', (L * .7 + v * 4) % (L + 160) - 80, 34, {h: 22});
        for (const [k, x, h] of S.etroit ? [['arbre', 14, 84], ['pin', 476, 80]] : [['pin', 26, 84], ['arbre', 74, 96], ['arbre2', 926, 96], ['pin', 972, 86]]) S.img(k, x < 250 ? x : L - ((S.etroit ? 490 : 1000) - x), 118, {h});
        const p1 = c.createLinearGradient(0, 108, 0, 180); p1.addColorStop(0, '#6cc48a'); p1.addColorStop(1, '#55ad76'); c.fillStyle = p1; c.beginPath(); c.moveTo(0, 190); for (let x = 0; x <= L + 20; x += 20) c.lineTo(x, 113 + 4 * Math.sin(x / 120 + 1)); c.lineTo(L, 190); c.fill();
        for (let x = S.etroit ? -30 : 20; x < L; x += 118) S.img('barriere', x, 158, {ax: 0, h: 34, a: .95});
        const p2 = c.createLinearGradient(0, 160, 0, 300); p2.addColorStop(0, '#4fa672'); p2.addColorStop(1, '#3a8a5e'); c.fillStyle = p2; c.fillRect(0, 158, L, 142); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(0, 158, L, 3);
        for (let k = -40; k < 40; k++) { const x = X(k * 2.3 + .8 * Math.sin(k * 7)); if (x > -30 && x < L + 30) S.img(k % 4 ? 'herbe' : 'fleurs', x, 172 + 8 * Math.abs(Math.sin(k * 5)), {h: 8}); }
        /* la droite graduée */
        const YL = 247; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, YL); c.lineTo(L, YL); c.stroke(); c.lineWidth = 2; const sautE = S.etroit ? 2 : 1;
        for (let k = Math.ceil((cam - L / 2) / u); X(k) <= L; k++) {
          const x = X(k), gros = k % sautE === 0; c.beginPath(); c.moveTo(x, YL - (gros ? 7 : 4)); c.lineTo(x, YL + (gros ? 7 : 4)); c.stroke();
          const vise = M.defi === k; if ((gros || vise) && x > 14 && x < L - 14 && !(M.defi != null && S.etroit && Math.abs(k - M.defi) === 1)) S.txt(s(k), x, YL + 24, {t: S.etroit ? 13 : 16, c: vise ? '#2a2f55' : '#fff', fond: vise ? '#ffd34d' : k === 0 ? 'rgba(20,60,40,.55)' : 0});
        }
        if (M.defi != null) S.img('drapeau', X(M.defi) + 4, YL + 2, {h: 78, ax: .12, rot: .02 * Math.sin(v * 2)});
        /* les animaux : vont à leur place */
        for (let i = 0; i < la(); i++) { const b = but(i); let p = P[i]; if (!p) { p = P[i] = S.calme || !annonce || annonce.i !== i ? {...b} : {...b, x: M.f[i] > 0 ? L + 50 : -50}; p.m = M.f[i] > 0 ? 1 : -1; } const d = Math.hypot(b.x - p.x, b.y - p.y), f = S.calme || d < .6 ? 1 : Math.min(1, dt * (bouge && M.tire.includes(i) && d < 60 ? 14 : 5)); p.x = mel(p.x, b.x, f); p.y = mel(p.y, b.y, f); p.h = mel(p.h, b.h, f); p.d = d; p.g = b.g; }
        const ordre = [...Array(la()).keys()].sort((a, b) => P[a].y - P[b].y), anim = i => { const p = P[i], saut = p.d > 14 ? Math.abs(Math.sin(t * 11)) * 7 : 0, e = p.g ? p.g * (.09 + (bouge ? .05 * Math.sin(pas * 16 + i) : 0)) : 0; c.fillStyle = 'rgba(15,50,30,.22)'; c.beginPath(); c.ellipse(p.x, p.y, p.h * .5, p.h * .1, 0, 0, 7); c.fill(); S.img(A[i][0], p.x, p.y - saut + (fete > 0 && p.g ? -9 * Math.abs(Math.sin(t * 9 + i)) : 0), {h: p.h, miroir: M.f[i] > 0, rot: e}); };
        ordre.filter(i => !P[i].g).forEach(i => { anim(i); S.txt(s(M.f[i]), P[i].x, P[i].y - P[i].h - 14, {t: S.etroit ? 14 : 16, fond: '#fff', c: M.f[i] > 0 ? '#1d5fb4' : '#b4381d'}); });
        /* la corde : du dernier animal de gauche au dernier animal de droite */
        const xn = X(noeud), ids = M.tire, yr = ids.length ? YP - HA() * .36 : YP + 2, xg = Math.min(xn - 90, ...ids.map(i => P[i].x - E() * .35)), xd = Math.max(xn + 90, ...ids.map(i => P[i].x + E() * .35)), ond = bouge ? 2 * Math.sin(pas * 20) : 0;
        const corde = () => { c.beginPath(); c.moveTo(xg, yr + 3); c.quadraticCurveTo((xg + xn) / 2, yr + 2 + ond, xn, yr); c.quadraticCurveTo((xd + xn) / 2, yr + 2 - ond, xd, yr + 3); c.stroke(); }; c.lineCap = 'round';
        ordre.filter(i => P[i].g).forEach(anim);
        c.strokeStyle = '#7b5228'; c.lineWidth = 8; corde(); c.strokeStyle = '#d9ab6c'; c.lineWidth = 5; corde(); c.strokeStyle = '#a97b41'; c.lineWidth = 5; c.lineCap = 'butt'; c.setLineDash([2, 6]); c.lineDashOffset = -noeud * u; corde(); c.setLineDash([]);
        /* le nœud et son ruban, qui montre la graduation */
        c.strokeStyle = 'rgba(214,46,60,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(xn, yr); c.lineTo(xn, YL - 9); c.stroke(); c.fillStyle = '#d62e3c'; c.beginPath(); c.moveTo(xn - 7, YL - 13); c.lineTo(xn + 7, YL - 13); c.lineTo(xn, YL - 1); c.fill(); c.beginPath(); c.roundRect(xn - 8, yr - 9, 16, 18, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(xn - 4, yr - 6, 3, 12);
        ids.forEach(i => S.txt(s(M.f[i]), P[i].x, P[i].y - P[i].h - (S.etroit ? 13 : 15), {t: S.etroit ? 14 : 17, fond: '#fff', c: M.f[i] > 0 ? '#1d5fb4' : '#b4381d'}));
        /* les annonces */
        if (annonce) { annonce.t -= dt; S.txt(`${A[annonce.i][1]} : force de ${r(M.f[annonce.i])}`, L / 2, 22, {t: S.etroit ? 15 : 18, fond: '#ffd34d'}); if (annonce.t < 0) annonce = null; }
        else if (M.defi != null) S.txt(`Défi : le nœud sur ${s(M.defi)}`, L / 2, 22, {t: S.etroit ? 15 : 18, fond: fete > 0 || M.tente && somme() === M.defi ? '#9be8b4' : '#ffd34d'});
        else if (!la()) S.txt('Les animaux arrivent à chaque question réussie', L / 2, 92, {t: S.etroit ? 14 : 17, fond: '#fff'});
        if (fete > 0) fete -= dt;
        return !S.calme || bouge || annonce || fete > 0;
      }
    };
  }
});
