/* Le chantier de fouilles — Relatifs, partie 1 (5e). Lien : le carroyage des archéologues est un repère ; le sol est à l'ordonnée 0, tout ce qui est enterré a une ordonnée négative.
   Chaque question réussie donne un coup de pelle. Un trou vide donne un indice : le nombre de carreaux jusqu'à l'objet caché le plus proche.
   Fiche finie : terrains sans limite, et un radar qui donne des coordonnées (l'élève doit trouver l'endroit, ses coordonnées ne s'affichent plus sous le doigt). */
MEL5({
  nom: 'fouilles', titre: 'Le chantier de fouilles', retour: 'Retourner au chantier de fouilles',
  lien: 'Les archéologues tendent des fils au-dessus du terrain pour faire un repère : le sol est à l\'ordonnée 0, et un objet enterré a une ordonnée négative.', aide: 'Chaque question réussie te donne un coup de pelle.',
  fiches: {'5eme_ch6_exercice1.html': 12, '5eme_ch6_exercice2.html': 14},
  images: /*PLANCHE*/{"arbre":[2,2,138,210],"arbre2":[142,2,87,210],"pin":[231,2,78,210],"pin2":[311,2,64,210],"collines":[377,2,512,200],"nuages":[2,214,512,200],"tente":[516,214,218,170],"pelle":[736,214,53,170],"terre":[791,214,107,120],"etabli":[900,214,118,110],"squelette":[2,416,114,110],"statue":[118,416,69,110],"colonne":[189,416,31,110],"urne":[222,416,62,100],"vase":[286,416,74,100],"calice":[362,416,57,100],"lanterne":[421,416,64,100],"bouteille":[487,416,55,100],"tonneau":[544,416,90,100],"marteau":[636,416,26,100],"coffre":[664,416,121,95],"nuage":[787,416,113,90],"nuage2":[2,528,151,90],"roche":[155,528,105,90],"canon":[262,528,142,90],"caisse":[406,528,82,80],"bol":[490,528,91,80],"barriere":[583,528,183,70],"roche2":[768,528,161,70],"assiette":[2,620,106,70],"boulet":[110,620,64,70],"herbe":[176,620,108,60]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, n} = MEL5, U = 42, Y0 = 109, FOND = 4;
    const NOMS = {urne: 'Urne', vase: 'Vase', calice: 'Coupe', assiette: 'Assiette', bol: 'Bol', lanterne: 'Lanterne', squelette: 'Squelette', bouteille: 'Bouteille', coffre: 'Coffre', boulet: 'Boulet', canon: 'Canon', tonneau: 'Tonneau', statue: 'Statue', colonne: 'Colonne', marteau: 'Marteau'};
    if (!M.t) Object.assign(M, {t: 1, pel: 0, trous: [], radar: null});
    let sel = [2, -1], vise = null, anim = null, arrive = 0, objets = {}, sol = null, grains = [], dit0 = '', rX, rY, bCreuse, bNeuf, bRadar;
    const X = () => Math.min(11, Math.floor((S.L / 2 - 10) / U)), px = x => S.L / 2 + x * U, py = y => Y0 - y * U, cle = (x, y) => x + ',' + y, co = (x, y) => `(${n(x)}\u00a0; ${n(y)})`;
    const creuse = k => M.trous.includes(k), reste = () => S.n - M.pel, libre = () => S.fini || reste() > 0;
    /* Les objets du terrain : toujours les mêmes pour un même numéro de terrain. Six au milieu (téléphone), six sur les côtés (PC). */
    function place() {
      const h = MEL5.dé(M.t * 7919 + 13), L = Object.keys(NOMS).map(k => [h(), k]).sort((a, b) => a[0] - b[0]).map(v => v[1]); objets = {};
      const met = (k, a, b) => { for (let i = 0; i < 200; i++) { const x = (a + Math.floor(h() * (b - a + 1))) * (a > 0 && h() < .5 ? -1 : 1), y = -1 - Math.floor(h() * FOND); if (x && !Object.keys(objets).some(c => { const p = c.split(','); return Math.abs(p[0] - x) + Math.abs(p[1] - y) < 3; })) { objets[cle(x, y)] = k; return; } } };
      for (let i = 0; i < 6; i++) met(L[i], -5, 5); for (let i = 6; i < 12; i++) met(L[i], 6, 11);
    }
    const ici = () => Object.keys(objets).filter(k => Math.abs(+k.split(',')[0]) <= X()), caches = () => ici().filter(k => !creuse(k));
    const pres = (x, y) => Math.min(...caches().map(k => { const p = k.split(','); return Math.abs(p[0] - x) + Math.abs(p[1] - y); }));
    place();

    function coup(x, y) {
      const k = cle(x, y); if (anim || !x || y > -1 || y < -FOND || Math.abs(x) > X() || creuse(k) || !libre()) return;
      if (!S.fini || reste() > 0) M.pel++; M.trous.push(k); sel = [x, y]; anim = {x, y, t: 0, k}; S.garde(); boutons();
      const o = objets[k], R = M.radar && M.radar.split(',').map(Number);
      if (o) { dit0 = `<b>${NOMS[o]}</b> en <b>${co(x, y)}</b>. `; if (M.radar === k) dit0 += 'Le radar avait raison. '; }
      else if (caches().length) { const d = pres(x, y); dit0 = `Rien en <b>${co(x, y)}</b>. L'objet le plus proche est à <b>${d}</b> carreau${d > 1 ? 'x' : ''}, en suivant les fils. `; }
      if (R && M.radar !== k) dit0 = `Tu as creusé en ${co(x, y)}. Le radar signale un objet en <b>${co(...R)}</b>. `;
      if (M.radar === k) { M.radar = null; S.garde(); }
      for (let i = 0; i < 16; i++) grains.push({x: px(x) + (Math.random() - .5) * 26, y: py(y) + 6, vx: (Math.random() - .5) * 130, vy: -60 - Math.random() * 130, r: 2 + Math.random() * 3.5, t: -.25 - Math.random() * .2});
      dit();
    }
    function dit() {
      const T = ici().filter(creuse), total = ici().length;
      if (!S.n && !M.trous.length) return;
      let h = dit0 || (reste() > 0 && !M.trous.length ? 'Choisis une case sous le sol, puis creuse. ' : '');
      if (T.length) h += `Carnet (${T.length} sur ${total}) : ` + T.map(k => `${NOMS[objets[k]].toLowerCase()} ${co(...k.split(',').map(Number))}`).join(', ') + '.';
      if (T.length === total) h += ' <b>Tout est trouvé !</b>';
      S.dis(h || 'Choisis une case sous le sol, puis creuse.');
    }
    function radar() { const c = caches(); if (!c.length) return; M.radar = c[Math.floor(Math.random() * c.length)]; S.garde(); dit0 = `Le radar signale un objet en <b>${co(...M.radar.split(',').map(Number))}</b>. Trouve l'endroit et creuse. `; dit(); boutons(); }
    function neuf() { M.t++; M.trous = []; M.radar = null; dit0 = 'Nouveau terrain. '; sol = null; place(); S.garde(); dit(); boutons(); }
    function boutons() {
      if (!bCreuse) {
        bCreuse = S.bouton('', () => coup(...sel), 1); const t = nom => v => M.radar ? nom : `${nom} : ${n(v)}`;
        rX = S.regle(t('Abscisse'), -X(), X(), 1, sel[0], v => { sel[0] = v; vise = null; boutons(); }); rY = S.regle(t('Ordonnée'), -FOND, -1, 1, sel[1], v => { sel[1] = v; vise = null; boutons(); });
      }
      if (S.fini && !bRadar) bRadar = S.bouton('Allumer le radar', radar);
      const vide = !caches().length; if ((S.fini || vide) && !bNeuf) bNeuf = S.bouton('Nouveau terrain', neuf);
      if (bRadar) bRadar.disabled = !!M.radar || vide; if (bNeuf) bNeuf.disabled = !S.fini && !vide;
      const r = reste(), q = S.fini || r > 0 ? '' : ' (réussis une question)';
      bCreuse.textContent = (!sel[0] ? 'Le mur de l\'axe reste en place' : M.radar || !libre() ? 'Creuser' : 'Creuser en ' + co(...sel)) + q; bCreuse.disabled = !libre() || !sel[0] || creuse(cle(...sel)) || !!anim;
      rX.champ.min = -X(); rX.champ.max = X(); rX.champ.value = sel[0]; rY.champ.value = sel[1]; rX.redit(); rY.redit();
    }
    boutons(); dit();

    /* La terre : couches ondulées, petits cailloux ; dessinée une fois. */
    function terre() {
      const e = 2, a = document.createElement('canvas'); a.width = S.L * e; a.height = (S.H - Y0 + 8) * e; const c = a.getContext('2d'), h = MEL5.dé(M.t * 31 + 5); c.scale(e, e);
      [['#a9714a', 0], ['#96603e', 44], ['#865336', 92], ['#74462f', 138], ['#643b2a', 176]].forEach(([k, y], i) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= S.L + 10; x += 10) c.lineTo(x, 8 + (i ? y + 6 * Math.sin(x / 83 + i * 2 + M.t) + 3 * Math.sin(x / 31 + i) : 0)); c.lineTo(S.L + 10, 300); c.fill(); });
      for (let i = 0; i < S.L * .55; i++) { const y = 14 + h() * 190, r = .8 + h() * 2; c.fillStyle = h() < .5 ? 'rgba(255,225,185,.16)' : 'rgba(45,20,8,.17)'; c.beginPath(); c.ellipse(h() * S.L, y, r * 1.7, r, h() * 3, 0, 7); c.fill(); }
      const c0 = S.c; S.c = c; for (let i = 0; i < S.L / 62; i++) S.img(h() < .5 ? 'roche' : 'roche2', h() * S.L, 30 + h() * 175, {h: 7 + h() * 8, a: .5, rot: h() - .5}); S.c = c0;
      c.fillStyle = '#4a9f6b'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= S.L + 6; x += 6) c.lineTo(x, 13 + 2.5 * Math.sin(x / 9) + 1.5 * Math.sin(x / 23)); c.lineTo(S.L + 6, 0); c.fill(); c.fillStyle = '#66bd83'; c.fillRect(0, 3, S.L, 5);
      sol = a; sol.L = S.L; sol.t = M.t;
    }
    /* Un trou : un carré aux bords irréguliers, centré sur le point. */
    function trou(c, k, f, m) { const [x, y] = k.split(',').map(Number), h = MEL5.dé(Math.abs(x * 97 + y * 389) + 41), X0 = px(x), Y = py(y), r = (U / 2 + .6) * f + m; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, q = Math.min(1 / Math.abs(Math.cos(a)), 1 / Math.abs(Math.sin(a)), 1.27), d = r * q * (.95 + .09 * h()); i ? c.lineTo(X0 + d * Math.cos(a), Y + d * Math.sin(a)) : c.moveTo(X0 + r, Y); } c.closePath(); }
    return {
      taille() { sel[0] = borne(sel[0], -X(), X()); if (bCreuse) boutons(); dit(); },
      reussite(k, av) { if (k > av) arrive = 1.9; boutons(); dit(); },
      touche(q, x, y) {
        const cx = Math.round((x - S.L / 2) / U), cy = Math.round((Y0 - y) / U), dans = Math.abs(cx) <= X() && cy >= -FOND;
        if (q === 'haut') { vise = null; return; }
        if (!dans) { vise = null; return false; }
        if (q === 'bas') { const pret = vise && vise[0] === cx && vise[1] === cy || sel[0] === cx && sel[1] === cy; if (cy < 0) { sel = [cx, cy]; boutons(); if (pret) coup(cx, cy); } vise = [cx, cy]; return false; }
        vise = [cx, cy]; return cy < 0 && cx && !creuse(cle(cx, cy)) && libre();
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, v = S.calme ? 0 : t; if (!sol || Math.abs(sol.L - L) > 1 || sol.t !== M.t) terre();
        /* le ciel et le campement */
        const g = c.createLinearGradient(0, 0, 0, Y0); g.addColorStop(0, '#9fd8f4'); g.addColorStop(1, '#eaf8fd'); c.fillStyle = g; c.fillRect(0, 0, L, Y0 + 4);
        for (let x = -60; x < L; x += 358) S.img('nuages', x, 20, {ax: 0, ay: 0, h: 140, a: .75});
        for (let x = -130; x < L; x += 306) S.img('collines', x, 46, {ax: 0, ay: 0, h: 120});
        S.img('nuage', (L * .3 + v * 4) % (L + 160) - 80, 46, {h: 26}); S.img('nuage2', (L * .78 + v * 3) % (L + 160) - 80, 34, {h: 22});
        const P = S.etroit ? [['pin', -4.9, 88], ['arbre', -3.6, 92], ['tente', 2.2, 52], ['pin2', 4.9, 92], ['caisse', 3.75, 22]] : [['pin', -11.3, 92], ['arbre', -10, 100], ['pin2', -8.9, 82], ['tente', -6.4, 62], ['caisse', -5, 26], ['etabli', 4.4, 36], ['tonneau', 5.6, 26], ['arbre2', 8.6, 100], ['pin', 9.7, 84], ['arbre', 10.9, 98]];
        for (const [k, x, h] of P) S.img(k, px(x), Y0 + 2, {h}); for (let i = -11; i < 12; i += 1.7) S.img('herbe', px(i + .35 * Math.sin(i * 9)), Y0 + 3, {h: 8 + 3 * Math.sin(i * 5)});
        /* les pelles qui restent, plantées dans le sol */
        const r = borne(reste(), 0, S.etroit ? 3 : 6), xp = S.etroit ? -2.5 : -4.2, pp = S.etroit ? 14 : 17; for (let i = 0; i < r; i++) { const d = arrive > 1.3 && i === r - 1 ? (arrive - 1.3) / .6 : 0; S.img('pelle', px(xp) + i * pp, Y0 + 6 - 110 * d * d, {h: 46, rot: .1 * Math.sin(i * 3) + d * .4}); }
        if (reste() > 0) S.txt('× ' + reste(), px(xp) + r * pp + 2, Y0 - 20, {t: 16, al: 'left', fond: 'rgba(255,255,255,.85)'});
        c.drawImage(sol, 0, Y0 - 8, L, S.H - Y0 + 8);
        /* les trous */
        const f = k => anim && anim.k === k ? borne((anim.t - .25) / .3, 0, 1) : 1, T = M.trous.filter(k => Math.abs(+k.split(',')[0]) <= X());
        c.beginPath(); T.forEach(k => f(k) && trou(c, k, f(k), 2.5)); c.fillStyle = 'rgba(35,14,6,.4)'; c.fill(); c.beginPath(); T.forEach(k => f(k) && trou(c, k, f(k), 0)); c.fillStyle = '#4b2c20'; c.fill();
        c.save(); c.clip(); c.fillStyle = 'rgba(20,6,2,.3)'; T.forEach(k => { const [x, y] = k.split(',').map(Number); if (!creuse(cle(x, y + 1))) c.fillRect(px(x) - 24, py(y) - 24, 48, 10); }); c.restore();
        c.fillStyle = 'rgba(255,236,200,.16)'; c.fillRect(px(0) - 19, Y0 + 6, 38, S.H); // la colonne 0 ne se creuse pas : elle porte l'axe, comme le mur témoin des archéologues
        /* les fils du carroyage et les axes */
        c.lineWidth = 1; c.strokeStyle = 'rgba(255,246,225,.3)'; c.beginPath(); for (let x = -X(); x <= X(); x++) { c.moveTo(px(x), Y0); c.lineTo(px(x), S.H); } for (let y = -1; y >= -FOND; y--) { c.moveTo(0, py(y)); c.lineTo(L, py(y)); } c.stroke();
        c.strokeStyle = '#fff3d6'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, Y0); c.lineTo(L, Y0); c.moveTo(px(0), 4); c.lineTo(px(0), S.H); c.stroke();
        c.fillStyle = '#fff3d6'; c.beginPath(); c.moveTo(px(0) - 6, 11); c.lineTo(px(0), 0); c.lineTo(px(0) + 6, 11); c.moveTo(L - 11, Y0 - 6); c.lineTo(L, Y0); c.lineTo(L - 11, Y0 + 6); c.fill();
        /* objets trouvés et indices */
        for (const k of T) {
          const [x, y] = k.split(',').map(Number), o = objets[k], a = anim && anim.k === k ? borne((anim.t - .5) / .35, 0, 1) : 1; if (!a) continue;
          if (o) { const [l, h] = S.taille(o), e = Math.min(34 / h, 35 / l) * h; S.img(o, px(x), py(y), {h: e * (.5 + .5 * a), ay: .5, a}); if (a < 1 || anim && anim.k === k) { c.strokeStyle = `rgba(255,226,140,${1 - borne((anim ? anim.t - .6 : 1) / .8, 0, 1)})`; c.lineWidth = 3; c.beginPath(); c.arc(px(x), py(y), 22 + 20 * borne((anim ? anim.t - .5 : 1) / .9, 0, 1), 0, 7); c.stroke(); } }
          else { const d = pres(x, y); if (isFinite(d)) S.txt(d, px(x), py(y) + 1, {t: 15, c: '#f4d9b4'}); else { c.fillStyle = 'rgba(244,217,180,.35)'; c.beginPath(); c.arc(px(x), py(y), 3, 0, 7); c.fill(); } }
        }
        /* les nombres des axes */
        const V = vise || (libre() && !anim ? sel : null);
        const ch = (s, x, y) => S.txt(s, x, y, {t: 13, c: '#3a2115', fond: 'rgba(255,243,214,.92)'}); for (let x = -X(); x <= X(); x++) if (x) ch(n(x), px(x), Y0 + 13); for (let y = -FOND; y <= 2; y++) if (y) ch(n(y), px(0), py(y)); ch('0', px(0), Y0 + 13);
        /* la case choisie */
        if (V && !anim) {
          const [x, y] = V, k = cle(x, y), au = y >= 0; c.strokeStyle = '#ffd34d'; c.lineWidth = 3; if (!au) { c.setLineDash(creuse(k) ? [4, 5] : []); c.beginPath(); c.roundRect(px(x) - U / 2 + 1, py(y) - U / 2 + 1, U - 2, U - 2, 7); c.stroke(); c.setLineDash([]); }
          if (x && !creuse(k)) { c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(px(x), py(y), 4.5, 0, 7); c.fill(); }
          if (!M.radar || creuse(k)) { c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,211,77,.9)'; c.beginPath(); c.moveTo(px(0) + (x < 0 ? -14 : 14), py(y)); c.lineTo(px(x) + (creuse(k) ? (x < 0 ? 21 : -21) : 0), py(y)); c.moveTo(px(x), py(y) - (creuse(k) ? 21 : 0)); c.lineTo(px(x), Y0 + (y < 0 ? 24 : 0)); if (x) c.stroke(); c.setLineDash([]); const cote = Math.abs(x) < 2; S.txt(co(x, y), px(x) + (cote ? (x < 0 ? -62 : 62) : 0), py(y) - (cote ? 0 : y === 2 ? -24 : y === -1 ? -35 : 34), {t: 15, fond: '#ffd34d', c: '#3a2115'}); }
        }
        /* le coup de pelle */
        if (anim) { const q = anim.t += dt * (S.calme ? 3 : 1), b = borne(q / .3, 0, 1), l = borne((q - .3) / .35, 0, 1); if (q < .75) S.img('pelle', px(anim.x) + 8 + 26 * l, py(anim.y) + 10 - 46 * (1 - b) - 22 * l, {h: 62, rot: .25 + .9 * l, a: 1 - borne((q - .55) / .2, 0, 1)}); if (q > 1.5) { anim = null; boutons(); } }
        grains = grains.filter(p => { p.t += dt; if (p.t < 0) return true; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = '#b57c52'; c.globalAlpha = borne(1.1 - p.t, 0, 1); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.globalAlpha = 1; return p.t < 1.1 && !S.calme; });
        if (M.radar) S.txt('Radar : objet en ' + co(...M.radar.split(',').map(Number)), L / 2, 20, {t: 17, fond: '#1f3a4d', c: '#9ff5cf'});
        if (arrive > 0) { arrive -= dt; S.txt('+1 coup de pelle', px(xp) + 60, 20, {t: 18, fond: '#ffd34d', c: '#3a2115'}); }
        return !S.calme || anim || arrive > 0;
      }
    };
  }
});
