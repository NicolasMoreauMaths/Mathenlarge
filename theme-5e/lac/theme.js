/* Le lac miroir — Symétrie axiale (5e). Lien : la surface de l'eau est l'axe de symétrie ; chaque point et son reflet sont à la même distance de l'axe, sur une même perpendiculaire à l'axe.
   Chaque question réussie apporte trois éléments à poser sur la rive ou dans le ciel (six questions seulement dans le chapitre).
   Le reflet n'est pas une image à part : c'est la moitié haute, retournée autour de l'axe, avec de légères ondulations horizontales (arrêtées dès qu'on tient un objet, pour que la mesure soit exacte).
   Fiche finie : jour ou nuit, objets à volonté, et le défi « le reflet est donné, place l'objet ». */
MEL5({
  nom: 'lac', titre: 'Le lac miroir', retour: 'Retourner au lac miroir',
  lien: 'Quand l\'eau est calme, le reflet est le symétrique du paysage : la ligne de l\'eau est l\'axe de symétrie.', aide: 'Chaque question réussie apporte trois éléments à installer.',
  fiches: {'5eme_ch4_exercice1.html': 4, '5eme_ch7_exercice2.html': 2},
  images: /*PLANCHE*/{"collines":[2,2,512,200],"monts":[2,204,512,200],"nuages":[2,406,512,200],"arbre":[516,406,93,140],"arbre2":[611,406,58,140],"pin":[671,406,51,140],"pin2":[724,406,80,140],"automne":[806,406,51,140],"lampe":[859,406,21,130],"lune":[882,406,110,110],"soleil":[2,608,110,110],"croissant":[114,608,107,110],"tente":[223,608,126,90],"nuage":[351,608,101,80],"nuage2":[454,608,134,80],"roche":[590,608,125,70],"dog":[717,608,64,70],"bunny":[783,608,49,70],"cow":[834,608,66,70],"giraffe":[902,608,61,70],"parrot":[2,720,78,70],"chick":[82,720,64,70],"lion":[148,720,62,70],"pig":[212,720,63,70],"barque":[277,720,134,50],"feu":[413,720,102,50],"banc":[517,720,72,50],"fleurs":[591,720,102,36],"herbe":[695,720,65,36]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, mel, n} = MEL5, AX = 150, U = 15, RIVE = 4;       // l'axe, un carreau, la hauteur de la rive (en carreaux)
    /* nom, mot, hauteur du dessin, dans le ciel ?, place de départ (de −1 à 1), distance à l'axe en carreaux */
    const K = {arbre: ['arbre', 74], tente: ['tente', 40], astre: ['astre', 40, 1], pin: ['sapin', 70], dog: ['chien', 29], nuage: ['nuage', 27, 1], roche: ['rocher', 26], barque: ['barque', 19], parrot: ['perroquet', 23, 1], arbre2: ['arbre', 76], bunny: ['lapin', 27], lampe: ['réverbère', 62], pin2: ['sapin', 68], banc: ['banc', 21], nuage2: ['nuage', 24, 1], cow: ['vache', 30], fleurs: ['bouquet', 11], chick: ['oiseau', 20, 1], automne: ['sapin', 70], giraffe: ['girafe', 30], feu: ['foyer', 15], lion: ['lion', 29], pig: ['cochon', 28], herbe: ['buisson', 13]};
    const LOTS = [['arbre', -.72, 3], ['tente', .3, 2], ['astre', .62, 8], ['pin', .84, 3], ['dog', .06, 1], ['nuage', -.3, 8], ['roche', -.38, 1], ['barque', .58, 0], ['parrot', .1, 7], ['arbre2', .7, 4], ['bunny', -.16, 2], ['lampe', -.52, 2], ['pin2', -.9, 2], ['banc', -.64, 1], ['nuage2', .36, 9], ['cow', .44, 3], ['fleurs', -.04, 3], ['chick', -.56, 6], ['automne', -.26, 4], ['giraffe', .2, 4], ['feu', .18, 1]];
    if (!M.o) Object.assign(M, {o: [], nuit: 0, defi: null, reussis: 0});       // o : [nom, x de −1 à 1, distance à l'axe]
    let haut = null, chute = {}, pris = null, sel = null, b = {}, rX, rY, annonce = 0, verif = null, lum = M.nuit ? 1 : 0, mesureA = 0;
    const la = () => S.fini ? 21 : Math.min(18, S.n * 3), DEMI = () => Math.floor((S.L / 2 - 20) / U), px = x => S.L / 2 + Math.round(x * DEMI()) * U, ciel = k => !!K[k][2], lim = k => ciel(k) ? [RIVE + 1, 9] : [0, RIVE], fig = k => k === 'astre' ? (M.nuit ? 'lune' : 'soleil') : k, mot = k => k === 'astre' ? (M.nuit ? 'lune' : 'soleil') : K[k][0];
    const un = k => (/^(tente|barque|vache|girafe|lune)$/.test(mot(k)) ? 'La ' : /^[aeiouéo]/.test(mot(k)) ? 'L\'' : 'Le ') + mot(k), car = d => `${d} carreau${d > 1 ? 'x' : ''}`;
    const objets = () => M.defi ? [M.defi.a] : M.o;
    function arrive(av) { for (let i = M.o.filter(o => !o[3]).length + (M.ote || 0); i < la(); i++) { M.o.push([LOTS[i][0], LOTS[i][1], LOTS[i][2]]); if (av) chute[M.o.length - 1] = -.18 * (i % 3); } S.garde(); }
    arrive(0);

    function dit() {
      const d = M.defi; if (!la()) return;
      if (d) {
        const X = Math.round(d.a[1] * DEMI()), T = Math.round(d.x * DEMI()); let h = '<b>Défi\u00a0: voici seulement le reflet. Place l\'objet au bon endroit</b>, puis vérifie. ';
        if (verif) h = verif.ok ? `<b>Exact\u00a0!</b> A et A′ sont tous les deux à ${car(d.y)} de l'axe, sur la même perpendiculaire.` : X !== T ? 'Pas encore\u00a0: A et le reflet A′ ne sont pas sur une même perpendiculaire à l\'axe.' : `Pas encore\u00a0: le reflet A′ est à ${car(d.y)} de l'axe, mais ton objet est à ${car(d.a[2])}.`;
        return S.dis(h);
      }
      const o = sel != null && M.o[sel]; if (!o) return S.dis('Attrape un objet et déplace-le\u00a0: regarde son reflet.');
      S.dis(o[2] ? `${un(o[0])} est à <b>${car(o[2])}</b> de l'axe, son reflet aussi. Le segment [AA′] est perpendiculaire à l'axe, et l'axe le coupe en son milieu.` : `${un(o[0])} est posé${/^La/.test(un(o[0])) ? 'e' : ''} sur l'axe\u00a0: le point A est son propre symétrique.`);
    }
    function choisit(i) { sel = i; verif = null; dit(); boutons(); }
    function defi() {
      const C = [...new Set(M.o.map(o => o[0]))].filter(k => !ciel(k) && K[k][1] > 24), k = C[Math.floor(Math.random() * C.length)], [a, z] = lim(k), D = S.etroit ? .85 : .7, x = (Math.random() * 2 - 1) * D, y = Math.max(1, a + Math.floor(Math.random() * (z - a + 1)));
      M.defi = {k, x, y, a: [k, x > 0 ? -.5 : .5, ciel(k) ? 6 : 0]}; verif = null; sel = 0; S.garde(); dit(); boutons();
    }
    function verifie() { const d = M.defi, ok = Math.round(d.a[1] * DEMI()) === Math.round(d.x * DEMI()) && d.a[2] === d.y; verif = {ok, t: 0}; if (ok && !d.ok) { d.ok = 1; M.reussis++; } S.garde(); dit(); boutons(); }
    function boutons() {
      if (!la()) return; const d = M.defi, o = d ? d.a : sel != null && M.o[sel];
      if (!b.suiv) {
        b.suiv = S.bouton('Objet suivant', () => choisit(sel == null ? 0 : (sel + 1) % M.o.length));
        rX = S.regle('De gauche à droite', -32, 32, 1, 0, v => { const o = M.defi ? M.defi.a : M.o[sel]; if (o) { o[1] = v / DEMI(); bouge(); } }); rY = S.regle('Distance à l\'axe', 0, 9, 1, 0, v => { const o = M.defi ? M.defi.a : M.o[sel]; if (o) { o[2] = v; bouge(); } });
      }
      if (S.fini && !b.nuit) {
        b.verif = S.bouton('Vérifier', verifie, 1); b.defi = S.bouton('', () => { if (M.defi && !M.defi.ok) { M.defi = null; sel = null; verif = null; S.garde(); dit(); boutons(); } else defi(); }); b.fin = S.bouton('Retour au paysage', () => { M.defi = null; sel = null; verif = null; S.garde(); dit(); boutons(); });
        b.nuit = S.bouton('', () => { M.nuit = M.nuit ? 0 : 1; S.garde(); dit(); boutons(); });
        b.plus = S.bouton('Ajouter un objet', () => { const C = Object.keys(K).filter(k => k !== 'astre'), k = C[Math.floor(Math.random() * C.length)], [a, z] = lim(k); M.o.push([k, Math.random() * 1.6 - .8, a + Math.floor(Math.random() * (z - a + 1)), 1]); chute[M.o.length - 1] = 0; S.garde(); choisit(M.o.length - 1); });
        b.ote = S.bouton('Retirer l\'objet', () => { if (sel == null || !M.o[sel]) return; if (!M.o[sel][3]) M.ote = (M.ote || 0) + 1; M.o.splice(sel, 1); chute = {}; sel = null; S.garde(); dit(); boutons(); });
      }
      const voir = (e, v) => { if (e) e.style.display = v ? '' : 'none'; }; voir(b.suiv, !d); voir(rX, !!o); voir(rY, !!o); voir(b.verif, d && !d.ok); voir(b.nuit, !d); voir(b.plus, !d && M.o.length < 34); voir(b.ote, !d && sel != null); voir(b.fin, d && d.ok);
      if (b.nuit) { b.nuit.textContent = M.nuit ? 'Passer au jour' : 'Passer à la nuit'; b.defi.textContent = d ? (d.ok ? 'Un autre défi' : 'Arrêter le défi') : 'Défi du reflet'; }
      if (o) { const [a, z] = lim(o[0]); Object.assign(rX.champ, {min: -DEMI(), max: DEMI()}); rX.champ.value = Math.round(o[1] * DEMI()); Object.assign(rY.champ, {min: a, max: z}); rY.champ.value = o[2]; }
    }
    function bouge() { verif = null; if (M.defi) M.defi.ok = 0; mesureA = 1; S.garde(); dit(); boutons(); }
    boutons(); if (la()) dit();

    const cadre = o => { const k = o[0], [l, h] = S.taille(fig(k)), H = K[k][1] * (S.etroit ? .84 : 1), W = H * l / h, x = px(o[1]), y = AX - o[2] * U; return [x - W / 2, ciel(k) ? y - H / 2 : y - H, W, H, x, y]; };
    const pose = (o, dy, a) => { const k = o[0], r = cadre(o); S.img(fig(k), r[4], r[5] - (dy || 0), {h: r[3], ay: ciel(k) ? .5 : 1, a: a == null ? 1 : a, miroir: k === 'chick'}); };
    /* La moitié haute du paysage : c'est elle que l'eau retourne. */
    function paysage(c, v) {
      const L = S.L, f = lum, m = (p, q) => 'rgb(' + p.map((z, i) => Math.round(mel(z, q[i], f))).join() + ')', g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, m([126, 200, 240], [17, 24, 66])); g.addColorStop(1, m([240, 249, 250], [74, 82, 140])); c.fillStyle = g; c.fillRect(0, 0, L, AX);
      if (f > .02) { const h = MEL5.dé(77); for (let i = 0; i < L / 9; i++) { const x = h() * L, y = h() * 82, r = .5 + h() * 1.1; c.fillStyle = `rgba(255,255,235,${f * (.45 + .5 * Math.abs(Math.sin(v * .8 + i)))})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
      const astres = M.defi ? [] : M.o.map((o, i) => [o, i]).filter(p => p[0][0] === 'astre'); astres.forEach(([o, i]) => pose(o, saut(i)));
      c.globalAlpha = 1 - .75 * f; for (let x = -70; x < L; x += 307) S.img('nuages', x, 38, {ax: 0, ay: 0, h: 120, a: .8}); c.globalAlpha = 1;
      for (let x = -30; x < L; x += 358) S.img('monts', x, 30, {ax: 0, ay: 0, h: 140}); for (let x = -200; x < L; x += 306) S.img('collines', x, 62, {ax: 0, ay: 0, h: 120});
      const r = c.createLinearGradient(0, AX - RIVE * U - 8, 0, AX); r.addColorStop(0, '#7ccb93'); r.addColorStop(1, '#4b9f6b'); c.fillStyle = r; c.beginPath(); c.moveTo(0, AX); for (let x = 0; x <= L + 12; x += 12) c.lineTo(x, AX - RIVE * U - 6 + 3 * Math.sin(x / 70) + 2 * Math.sin(x / 29)); c.lineTo(L, AX); c.fill(); c.fillStyle = '#d9b98a'; c.fillRect(0, AX - 4, L, 4); c.fillStyle = 'rgba(70,45,20,.25)'; c.fillRect(0, AX - 5, L, 1);
      const q = MEL5.dé(9); for (let i = 0; i < L / 46; i++) S.img('herbe', q() * L, AX - 8 - q() * 50, {h: 4 + q() * 3, a: .7});
      objets().map((o, i) => [o, i]).filter(p => p[0][0] !== 'astre').sort((a, z) => z[0][2] - a[0][2]).forEach(([o, i]) => { if (!ciel(o[0])) { const r = cadre(o), d = saut(i); c.fillStyle = `rgba(20,55,35,${.2 * (1 - borne(d / 60, 0, 1))})`; c.beginPath(); c.ellipse(r[4], r[5], r[2] * .42, 3.2, 0, 0, 7); c.fill(); } pose(o, saut(i)); });
      if (f > .02) { c.fillStyle = `rgba(16,20,66,${.5 * f})`; c.fillRect(0, 0, L, AX); astres.forEach(([o, i]) => pose(o, saut(i), f)); objets().forEach(o => { if (o[0] !== 'lampe' && o[0] !== 'tente' && o[0] !== 'feu' && o[0] !== 'astre') return; const z = cadre(o), y = o[0] === 'lampe' ? z[1] + 12 : o[0] === 'astre' ? z[5] : z[5] - 10, R = o[0] === 'tente' ? 30 : 44, l = c.createRadialGradient(z[4], y, 1, z[4], y, R), K2 = o[0] === 'astre' ? '235,240,255' : '255,206,110'; l.addColorStop(0, `rgba(${K2},${.62 * f})`); l.addColorStop(1, `rgba(${K2},0)`); c.fillStyle = l; c.fillRect(z[4] - R, y - R, 2 * R, 2 * R); }); }
    }
    const saut = i => { const t = chute[i]; if (t == null) return 0; const u = borne(t / .75, 0, 1), r = borne((t - .75) / .35, 0, 1); return t < 0 ? 400 : (1 - u * u) * 170 + (r > 0 && r < 1 ? 12 * Math.sin(r * Math.PI) : 0); };
    return {
      taille() { haut = null; if (b.suiv) boutons(); },
      reussite(k, av) { if (k > av) { arrive(1); annonce = 2.6; } boutons(); dit(); },
      touche(q, x, y) {
        if (q === 'bas' || q === 'survol') {
          const L = objets(); let t = null, db = 99; L.forEach((o, i) => { const r = cadre(o), e = 7; if (x > r[0] - e && x < r[0] + r[2] + e && y > r[1] - e && y < r[1] + r[3] + e && y < AX + 12) { const d = Math.abs(x - r[4]) + Math.abs(y - r[1] - r[3] / 2) * .6 + r[3] * .25 - (i === sel ? 12 : 0); if (d < db) { db = d; t = i; } } });
          if (q === 'survol') return t != null; if (t == null) { if (sel != null && !M.defi && y > 0) choisit(null); return false; }
          const r = cadre(L[t]); pris = {i: t, dx: x - r[4], dy: y - r[5]}; if (M.defi) { verif = null; dit(); } else choisit(t); return true;
        }
        if (q === 'glisse' && pris) { const o = objets()[pris.i], [a, z] = lim(o[0]), D = DEMI(), X = borne(Math.round((x - pris.dx - S.L / 2) / U), -D, D), Y = borne(Math.round((AX - (y - pris.dy)) / U), a, z); if (X !== Math.round(o[1] * D) || Y !== o[2]) { o[1] = X / D; o[2] = Y; bouge(); } return true; }
        if (q === 'haut') pris = null;
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, v = S.calme ? 0 : t, e = 2; const noir = M.nuit && !M.defi ? 1 : 0;   /* le défi se fait de jour : la nuit, on verrait mal l'objet */
        lum += borne(noir - lum, S.calme ? -1 : -dt * 1.2, S.calme ? 1 : dt * 1.2); let tombe = false; for (const i in chute) { chute[i] += S.calme ? 9 : dt; if (chute[i] > 1.2) delete chute[i]; else tombe = true; }
        if (!haut || haut.width !== Math.round(L * e)) { haut = document.createElement('canvas'); haut.width = Math.round(L * e); haut.height = AX * e; }
        const h = haut.getContext('2d'); h.setTransform(e, 0, 0, e, 0, 0); h.clearRect(0, 0, L, AX); S.c = h; paysage(h, v); S.c = c; c.drawImage(haut, 0, 0, L, AX);
        /* l'eau : la même image, retournée autour de l'axe ; bandes de 2, décalées de très peu, sans jamais changer la distance à l'axe */
        const tenu = !!pris || M.defi || sel != null, amp = S.calme || tenu ? 0 : 1, d = M.defi;
        if (d) { h.clearRect(0, 0, L, AX); S.c = h; const a = d.a; d.a = [d.k, d.x, d.y]; paysage(h, v); d.a = a; S.c = c; }
        c.save(); c.beginPath(); c.rect(0, AX, L, AX); c.clip(); c.save(); c.translate(0, 2 * AX); c.scale(1, -1); c.drawImage(haut, 0, 0, L, AX); c.restore();
        if (amp) for (let y = 0; y < AX; y += 2) { const o = (.35 + y * .011) * Math.sin(y * .32 - v * 2.1) + .5 * Math.sin(y * .11 + v * 1.3); c.save(); c.translate(0, 2 * AX); c.scale(1, -1); c.drawImage(haut, 0, (AX - y - 2) * e, L * e, 2 * e, o, AX - y - 2, L, 2.4); c.restore(); }
        const g = c.createLinearGradient(0, AX, 0, S.H); g.addColorStop(0, `rgba(${lum > .5 ? '20,34,90' : '30,120,186'},.4)`); g.addColorStop(1, `rgba(${lum > .5 ? '12,20,66' : '16,84,152'},.62)`); c.fillStyle = g; c.fillRect(0, AX, L, AX);
        const q = MEL5.dé(21); c.lineCap = 'round'; for (let i = 0; i < L / 26; i++) { const x = q() * L, y = AX + 10 + q() * 130, w = 10 + q() * 26, k = .5 + .5 * Math.sin(v * 1.1 + i * 2.3); c.strokeStyle = `rgba(255,255,255,${.07 + .2 * k})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - w * k, y); c.lineTo(x + w * k, y); c.stroke(); } c.restore();
        /* l'axe */
        if (tenu) { c.strokeStyle = `rgba(255,255,255,${d ? .34 : .2})`; c.lineWidth = 1; c.beginPath(); for (let x = L / 2 % U; x < L; x += U) { c.moveTo(x, 0); c.lineTo(x, S.H); } for (let y = 0; y <= S.H; y += U) { c.moveTo(0, y); c.lineTo(L, y); } c.stroke(); }
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.setLineDash([12, 5]); c.beginPath(); c.moveTo(0, AX); c.lineTo(L, AX); c.stroke(); c.setLineDash([]);
        /* la mesure : A, A′, la perpendiculaire à l'axe et les deux distances */
        const ob = d ? d.a : sel != null && M.o[sel], point = (x, y, s, co) => { c.fillStyle = co; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.stroke(); S.txt(s, x - S.px(19), y, {t: 16, fond: '#fff', c: co}); };
        const trait = (x, y, D, co, bas) => { if (!D) return; c.strokeStyle = co; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x, AX); c.lineTo(x, y); c.stroke(); c.setLineDash([]); const w = 9; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + w, AX); c.lineTo(x + w, AX + (bas ? w : -w)); c.lineTo(x, AX + (bas ? w : -w)); c.stroke(); S.txt(n(D), x + S.px(22), D < 3 ? y + (bas ? 9 : -9) : (AX + y) / 2, {t: 16, fond: '#ffd34d'}); };
        if (!d && ob && chute[sel] == null) { const x = px(ob[1]), D = ob[2]; trait(x, AX - D * U, D, '#c2263a', 0); trait(x, AX + D * U, D, '#c2263a', 1); if (D) point(x, AX + D * U, 'A′', '#1d5fb4'); point(x, AX - D * U, 'A', '#c2263a'); }
        if (d) {
          const xa = px(d.x), ya = AX + d.y * U, x = px(d.a[1]), y = AX - d.a[2] * U; if (verif) { verif.t += dt; trait(x, y, d.a[2], verif.ok ? '#16804a' : '#c2263a', 0); trait(xa, ya, d.y, verif.ok ? '#16804a' : '#1d5fb4', 1); }
          point(xa, ya, 'A′', '#1d5fb4'); point(x, y, 'A', '#c2263a'); S.txt(verif && verif.ok ? 'Exact : c\'est bien son symétrique !' : S.etroit ? 'Place l\'objet qui a ce reflet' : 'Place l\'objet qui a ce reflet : compte les carreaux jusqu\'à l\'axe', L / 2, 18, {t: S.etroit ? 15 : 17, fond: verif && verif.ok ? '#9be8b4' : '#ffd34d'});
        }
        if (annonce > 0) { annonce -= dt; S.txt(S.fini ? 'Le lac est complet' : 'Trois éléments de plus', L / 2, 18, {t: 17, fond: '#ffd34d'}); } else if (!la()) S.txt(S.etroit ? 'La ligne de l\'eau est l\'axe' : 'La ligne de l\'eau est l\'axe de symétrie', L / 2, AX + 26, {t: S.etroit ? 15 : 17, fond: '#fff'});
        return !S.calme || tombe || annonce > 0 || lum !== noir;
      }
    };
  }
});
