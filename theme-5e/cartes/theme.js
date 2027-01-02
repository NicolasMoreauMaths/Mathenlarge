/* Le tour de cartes — Symétrie centrale (5e). Lien : un demi-tour autour de son centre, c'est une symétrie centrale ; une carte ne change pas si son centre est un centre de symétrie.
   Une carte fait un demi-tour pendant que les cartes sont cachées : l'élève la retrouve, ou répond que rien n'a changé (la carte tournée avait un centre de symétrie).
   Deux questions seulement : la première ouvre la manche à 4 cartes, la seconde celle à 6 cartes et le rôle du magicien (composer son paquet, puis faire le tour à quelqu'un).
   Cartes : Boardgame Pack de Kenney (CC0, opengameart.org/content/boardgame-pack).
   FIXE : cartes superposables à leur demi-tour. Vérifié par calcul (chaque image comparée à sa version tournée de 180°, avec 3 pixels de jeu) : au plus 80 pixels d'écart pour celles-ci, au moins 148 pour les autres.
   Comme les dessins du kit sont décalés d'un pixel, cartes() recompose chaque carte pour que le centre soit exact. */
MEL5({
  nom: 'cartes', titre: 'Le tour de cartes', retour: 'Retourner au tour de cartes',
  lien: 'Faire faire un demi-tour à une carte autour de son centre, c\'est une symétrie centrale. Certaines cartes changent, d\'autres non : c\'est le secret du tour.', aide: 'Chaque question réussie ouvre une manche.',
  fiches: {'5eme_ch7_exercice1.html': 2},
  images: /*PLANCHE*/{"pan":[2,2,92,300],"bois":[96,2,256,256],"SpadesA":[354,2,140,190],"Spades2":[496,2,140,190],"Spades4":[638,2,140,190],"Spades5":[780,2,140,190],"Spades7":[2,304,140,190],"Spades8":[144,304,140,190],"Spades10":[286,304,140,190],"SpadesQ":[428,304,140,190],"Hearts2":[570,304,140,190],"Hearts3":[712,304,140,190],"Hearts4":[854,304,140,190],"Hearts6":[2,496,140,190],"Hearts7":[144,496,140,190],"Hearts9":[286,496,140,190],"Hearts10":[428,496,140,190],"HeartsK":[570,496,140,190],"DiamondsA":[712,496,140,190],"Diamonds3":[854,496,140,190],"Diamonds5":[2,688,140,190],"Diamonds6":[144,688,140,190],"Diamonds7":[286,688,140,190],"Diamonds8":[428,688,140,190],"Diamonds9":[570,688,140,190],"DiamondsJ":[712,688,140,190],"ClubsA":[854,688,140,190],"Clubs2":[2,880,140,190],"Clubs4":[144,880,140,190],"Clubs5":[286,880,140,190],"Clubs6":[428,880,140,190],"Clubs10":[570,880,140,190],"dos":[712,880,140,190],"lapin":[854,880,77,110],"plante":[933,880,63,100],"rideau":[2,1072,256,80]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, e = 2, CL = 140, CH = 190;
    const FIXE = ['Spades2', 'Spades4', 'Spades10', 'Hearts2', 'Hearts4', 'Hearts10', 'DiamondsA', 'Diamonds3', 'Diamonds5', 'Diamonds6', 'Diamonds8', 'Diamonds9', 'Clubs2', 'Clubs4', 'Clubs10'];
    const CHANGE = ['Spades7', 'Hearts7', 'Diamonds7', 'SpadesA', 'SpadesQ', 'HeartsK', 'DiamondsJ', 'ClubsA', 'Hearts3', 'Spades5', 'Hearts6', 'Hearts9', 'Clubs5', 'Clubs6', 'Spades8'];
    const TOUT = []; FIXE.forEach((k, i) => TOUT.push(CHANGE[i], k));
    const nomme = k => { const m = k.match(/(Spades|Hearts|Diamonds|Clubs)(.+)/); return ({A: 'as', J: 'valet', Q: 'dame', K: 'roi'}[m[2]] || m[2]) + ' de ' + {Spades: 'pique', Hearts: 'cœur', Diamonds: 'carreau', Clubs: 'trèfle'}[m[1]]; }, le = k => (/^as/.test(nomme(k)) ? 'l\'' : /^dame/.test(nomme(k)) ? 'la ' : 'le ') + nomme(k), Le = k => { const s = le(k); return s[0].toUpperCase() + s.slice(1); }, fixe = k => FIXE.includes(k);
    if (!M.paquet) Object.assign(M, {paquet: [], gagnes: 0, tours: 0, vue: 0});
    /* mode : 'attente', 'jeu' (4 ou 6 cartes), 'mage' (choisir ses cartes), 'ami' (faire le tour à quelqu'un) ; ph : la phase du tour */
    let mode = 'attente', ph = '', N = 4, jeu = [], T = -1, t0 = 0, choix = null, flou = {}, im = null, b = {}, num = [], copie = null, demo = 0, annonce = 0, fete = 0;
    const la = () => S.fini ? 2 : S.n > 0 ? 1 : 0, mele = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

    function cartes() {
      im = {}; const c0 = S.c; for (const k of TOUT) {
        const a = document.createElement('canvas'); a.width = CL * e; a.height = CH * e; const c = a.getContext('2d'), demi = () => { c.save(); c.translate(CL / 2, CH / 2); c.rotate(Math.PI); c.translate(-CL / 2, -CH / 2); S.img(k, 0, 0, {ax: 0, ay: 0, h: CH}); c.restore(); }; c.scale(e, e); S.c = c; S.img(k, 0, 0, {ax: 0, ay: 0, h: CH});
        for (const r of fixe(k) ? [[0, CH / 2, CL, CH / 2]] : [[0, CH - 9, CL, 9], [CL - 9, 0, 9, CH], [CL - 34, CH - 68, 34, 68]]) { c.save(); c.beginPath(); c.rect(...r); c.clip(); c.clearRect(...r); demi(); c.restore(); } im[k] = a;
      }
      for (const [k, n] of [['rideau', 'rid'], ['pan', 'pn']]) { const [l, h] = S.taille(k), a = document.createElement('canvas'); a.width = l; a.height = h; const c = a.getContext('2d'); S.c = c; S.img(k, 0, 0, {ax: 0, ay: 0}); c.globalCompositeOperation = 'color'; c.fillStyle = '#8c2f6b'; c.fillRect(0, 0, l, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#c79bd0'; c.fillRect(0, 0, l, h); c.globalCompositeOperation = 'destination-in'; S.img(k, 0, 0, {ax: 0, ay: 0}); im[n] = a; } S.c = c0;
    }
    const place = i => { const L = S.L, n = jeu.length || N; if (S.etroit && n > 4) { const l = Math.ceil(n / 2), r = Math.floor(i / l), q = r ? n - l : l; return [L / 2 + (i % l - (q - 1) / 2) * 118, 100 + r * 128, 104]; } const w = S.etroit ? 114 : n > 5 ? 136 : 158; return [L / 2 + (i - (n - 1) / 2) * w, S.etroit ? 158 : 160, S.etroit ? 142 : n > 5 ? 164 : 182]; };
    /* Un tour : autant de cartes qui changent que de cartes qui ne changent pas ; une fois sur trois, celle qui tourne ne change pas. */
    function donne(n) { N = n; mode = 'jeu'; ph = 'regarde'; choix = null; flou = {}; t0 = 0; demo = 0; const C = mele(n === 4 ? CHANGE.slice(0, 8) : CHANGE).slice(0, n / 2), F = mele(FIXE).slice(0, n / 2); jeu = mele([...C, ...F]).map(k => ({k, r: 0})); dit(); boutons(); }
    function ferme() { if (mode === 'jeu' || mode === 'ami') { const n = jeu.length, R = [...Array(n).keys()], C = R.filter(i => !fixe(jeu[i].k)), F = R.filter(i => fixe(jeu[i].k)), L = F.length && (!C.length || Math.random() < .33) ? F : C; T = L[Math.floor(Math.random() * L.length)]; ph = 'ferme'; t0 = 0; dit(); boutons(); } }
    function repond(i) {
      if (ph !== 'devine') return; choix = i; const k = jeu[T].k, ok = fixe(k) ? i === -1 : i === T; M.tours++; if (ok) { M.gagnes++; fete = 1.4; } S.garde(); ph = 'fin'; t0 = 0; dit(); boutons();
    }
    const ok = () => fixe(jeu[T].k) ? choix === -1 : choix === T;
    function dit() {
      let h = ''; const O = 'O, le centre de la carte,';
      if (mode === 'attente') { if (la()) h = 'Choisis une manche.'; else return; }
      else if (ph === 'regarde') h = mode === 'ami' ? 'Demande à quelqu\'un de faire le tour avec toi. <b>Retiens bien tes cartes</b>, ferme les yeux, et laisse-le toucher une carte\u00a0: elle fera un demi-tour.' : '<b>Regarde bien les cartes.</b> Ensuite, ferme les yeux\u00a0: une seule carte fera un demi-tour autour de son centre.';
      else if (ph === 'ferme') h = 'Les cartes sont cachées. L\'une d\'elles fait un demi-tour…';
      else if (ph === 'devine') h = '<b>Quelle carte a fait un demi-tour\u00a0?</b> Touche‑la. Si tu ne vois aucune différence, dis-le\u00a0: c\'est peut-être une carte que le demi-tour ne change pas.';
      else if (ph === 'fin') {
        const k = jeu[T].k; const chance = fixe(k) && choix === T; h = chance ? '<b>C\'était bien elle, mais par chance\u00a0!</b> ' : ok() ? '<b>Bien vu\u00a0!</b> ' : choix === -1 ? '<b>Une carte a pourtant changé.</b> ' : '<b>Ce n\'est pas celle-là.</b> ';
        h += chance ? `Le demi-tour redonne la même carte\u00a0: ${O} est un centre de symétrie, donc personne ne peut voir la différence.` : fixe(k) ? `C'était ${le(k)}, mais son demi-tour redonne la même carte\u00a0: ${O} est un centre de symétrie.` : `C'était ${le(k)}. Son demi-tour donne une image différente\u00a0: ${O} n'est pas un centre de symétrie.`;
        if (!ok() && choix >= 0 && choix !== T && fixe(jeu[choix].k)) h += ` ${Le(jeu[choix].k)}, lui, ne peut pas changer.`.replace(', lui,', /^La/.test(Le(jeu[choix].k)) ? ', elle,' : ', lui,');
      } else if (mode === 'mage') { const k = TOUT[M.vue]; h = copie && copie.t >= 1.9 ? (fixe(k) ? `<b>La copie retombe exactement sur la carte.</b> Le centre O est un centre de symétrie\u00a0: avec ${le(k)}, personne ne verra rien.` : `<b>La copie ne retombe pas sur la carte.</b> Le centre O n'est pas un centre de symétrie\u00a0: avec ${le(k)}, le demi-tour se verra.`) : `À toi d'être le magicien\u00a0: choisis de 3 à 6 cartes pour ton tour. ${Le(k)} va-t-${/^la/.test(le(k)) ? 'elle' : 'il'} changer\u00a0? Tourne la copie pour vérifier.`; }
      S.dis(h);
    }
    function versMage() { mode = 'mage'; ph = ''; copie = null; jeu = []; dit(); boutons(); }
    function faireTour() { mode = 'ami'; ph = 'regarde'; choix = null; t0 = 0; flou = {}; jeu = M.paquet.map(k => ({k, r: 0})); dit(); boutons(); }
    const voir = (x, v) => { if (x) x.style.display = v ? '' : 'none'; };
    function boutons() {
      if (!la()) return; const P = M.paquet, k = TOUT[M.vue];
      if (!b.ferme) {
        b.ferme = S.bouton('Fermer les yeux', ferme, 1); b.encore = S.bouton('Encore un tour', () => mode === 'ami' ? faireTour() : donne(N), 1);
        for (let i = 0; i < 6; i++) num.push(S.bouton(String(i + 1), () => { if (ph === 'ami') tourneAmi(i); else repond(i); })); b.rien = S.bouton('Je ne vois aucune différence', () => repond(-1));
        b.ami = S.bouton('Mon ami touche une carte', () => { ph = 'ami'; dit(); S.dis('<b>Magicien, ferme les yeux\u00a0!</b> Toi, son ami, touche une carte\u00a0: elle fera un demi-tour.'); boutons(); }); b.m4 = S.bouton('Manche 1\u00a0: 4 cartes', () => donne(4));
      }
      if (la() > 1 && !b.m6) {
        b.m6 = S.bouton('Manche 2\u00a0: 6 cartes', () => donne(6)); b.mage = S.bouton('Devenir magicien', versMage);
        b.copie = S.bouton('Tourner la copie', () => { copie = {t: S.calme ? 1.9 : 0}; dit(); }, 1); b.suiv = S.bouton('Carte suivante', () => { M.vue = (M.vue + 1) % TOUT.length; copie = null; S.garde(); dit(); boutons(); }); b.prend = S.bouton('', () => { const k = TOUT[M.vue], i = P.indexOf(k); if (i >= 0) P.splice(i, 1); else if (P.length < 6) P.push(k); S.garde(); boutons(); }); b.tour = S.bouton('', faireTour);
      }
      const g = mode === 'mage', repos = ph !== 'ferme' && ph !== 'devine' && ph !== 'amiT' && ph !== 'demo', seul = mode === 'jeu'; voir(b.ferme, ph === 'regarde'); b.ferme.textContent = mode === 'ami' ? 'Jouer seul\u00a0: la scène tourne une carte' : 'Fermer les yeux'; voir(b.ami, mode === 'ami' && ph === 'regarde'); voir(b.encore, ph === 'fin'); num.forEach((x, i) => { const v = (ph === 'devine' || ph === 'ami') && i < jeu.length; voir(x, v); if (v) x.setAttribute('aria-label', 'Carte ' + (i + 1) + ' : ' + nomme(jeu[i].k)); }); voir(b.rien, ph === 'devine');
      voir(b.m4, repos && seul && N !== 4); voir(b.m6, repos && (!seul || N !== 6)); voir(b.mage, repos && !g); for (const q of ['copie', 'suiv', 'prend', 'tour']) voir(b[q], g);
      if (b.mage) { b.m6.textContent = seul ? 'Manche 2\u00a0: 6 cartes' : 'Retour aux manches'; b.m6.parentNode.append(b.m4, b.mage, b.m6); b.mage.textContent = mode === 'ami' ? 'Changer mes cartes' : 'Devenir magicien'; const d = P.includes(k); b.prend.textContent = d ? 'Retirer de mon tour' : 'Ajouter à mon tour'; b.prend.disabled = !d && P.length >= 6; b.tour.textContent = P.length < 3 ? `Faire mon tour (${P.length} carte${P.length > 1 ? 's' : ''} sur 3)` : `Faire mon tour (${P.length} cartes)`; b.tour.disabled = P.length < 3; }
    }
    function tourneAmi(i) { if (ph !== 'ami') return; T = i; ph = 'amiT'; t0 = 0; boutons(); }
    if (la()) donne(la() > 1 ? 6 : 4);

    /* Une carte posée à plat : f de 1 (face visible) à −1 (dos visible), r = angle autour de son centre. */
    function carte(x, y, h, o) {
      const c = S.c, l = h * CL / CH, f = o.f == null ? 1 : o.f; c.save(); c.translate(x, y); if (!o.nu) { c.save(); c.translate(2, 3 + (o.haut || 0)); c.rotate(o.r || 0); c.scale(Math.max(.02, Math.abs(f)), 1); c.fillStyle = 'rgba(0,25,15,.3)'; c.beginPath(); c.roundRect(-l / 2, -h / 2, l, h, 9); c.fill(); c.restore(); } c.translate(0, -(o.haut || 0)); c.rotate(o.r || 0); c.scale(Math.max(.02, Math.abs(f)), 1); c.globalAlpha = o.a == null ? 1 : o.a; c.imageSmoothingQuality = 'high';
      if (f < 0) S.img('dos', 0, 0, {h, l, ay: .5}); else c.drawImage(im[o.k], -l / 2, -h / 2, l, h); c.restore();
    }
    const centre = (x, y, nom) => { const c = S.c; c.fillStyle = '#1b6fd0'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.stroke(); if (nom) { c.font = `800 ${S.px(17)}px "DM Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText('O', x + S.px(14), y - S.px(12)); c.fillText('O', x + S.px(14), y - S.px(12)); } };
    /* Le demi-tour : le point A (en haut à gauche) va en A′, O est le milieu de [AA′]. */
    function trajet(x, y, h, a) {
      const c = S.c, l = h * CL / CH, ax = -l * .5 + 12, ay = -h * .5 + 12, R = Math.hypot(ax, ay), d = Math.atan2(ay, ax); c.save(); c.translate(x, y); c.strokeStyle = '#1b6fd0'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(0, 0, R, d, d + a); c.stroke(); c.setLineDash([]); if (a > 3.1) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(-ax, -ay); c.stroke(); } c.restore();
      for (const [q, s] of [[0, 'A'], [a, 'A′']]) if (!q && s === 'A' || a > 3.1) { const X = x + R * Math.cos(d + q), Y = y + R * Math.sin(d + q); c.fillStyle = '#d62e3c'; c.beginPath(); c.arc(X, Y, 4, 0, 7); c.fill(); S.txt(s, X + S.px(q ? 15 : -15), Y + S.px(q ? 8 : -8), {t: 14, c: '#d62e3c', fond: '#fff'}); }
    }
    return {
      reussite(k, av) { if (k > av) { annonce = 2.6; donne(la() > 1 ? 6 : 4); if (S.loin) { ph = 'demo'; demo = .01; boutons(); } } else { mode = 'attente'; ph = ''; jeu = []; if (la()) donne(4); } },
      touche(q, x, y) {
        if (q !== 'bas' && q !== 'survol' || ph !== 'devine' && ph !== 'ami') return false;
        for (let i = 0; i < jeu.length; i++) { const p = place(i); if (Math.abs(x - p[0]) < p[2] * .37 && Math.abs(y - p[1]) < p[2] / 2) { if (q === 'bas') { if (ph === 'ami') tourneAmi(i); else repond(i); } return q === 'survol'; } }
      },
      dessine(t, dt) {
        if (!im) cartes(); const c = S.c, L = S.L, PI = Math.PI; t0 += S.calme ? 9 : dt;
        /* le tapis et les rideaux */
        const g = c.createRadialGradient(L / 2, 150, 40, L / 2, 150, L * .62); g.addColorStop(0, '#2f9069'); g.addColorStop(1, '#175a43'); c.fillStyle = g; c.fillRect(0, 0, L, S.H); c.strokeStyle = 'rgba(255,255,255,.055)'; c.lineWidth = 1; for (let x = -300; x < L; x += 22) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 300, 0); c.moveTo(x, 0); c.lineTo(x + 300, 300); c.stroke(); }
        c.strokeStyle = 'rgba(255,226,150,.5)'; c.lineWidth = 2; c.beginPath(); c.roundRect(S.etroit ? 8 : 92, 33, L - (S.etroit ? 16 : 184), 258, 16); c.stroke();
        if (!S.etroit) { c.drawImage(im.pn, 0, 0, 84, 270); c.save(); c.translate(L, 0); c.scale(-1, 1); c.drawImage(im.pn, 0, 0, 84, 270); c.restore(); S.img('lapin', 58, 290, {h: 62}); S.img('plante', L - 48, 290, {h: 58}); }
        for (let x = 0; x < L; x += 92) c.drawImage(im.rid, x, -4, 93, 32);
        let bouge = false;
        if (mode === 'attente') { for (let i = 0; i < 4; i++) { const p = place(i); carte(p[0], p[1], p[2], {k: 'Spades7', f: -1}); centre(p[0], p[1]); } S.txt(S.etroit ? 'Réussis une question : premier tour' : 'Réussis une question pour ouvrir la première manche', L / 2, S.etroit ? 262 : 276, {t: S.etroit ? 14 : 16, fond: '#fff'}); }
        if (mode === 'jeu' || mode === 'ami') {
          const n = jeu.length, D = 3.4; if (ph === 'ferme' && t0 > D) { ph = 'devine'; t0 = 0; dit(); boutons(); } if (ph === 'amiT' && t0 > 1.3) { ph = 'devine'; t0 = 0; dit(); S.dis('<b>Magicien, rouvre les yeux\u00a0!</b> Quelle carte a fait un demi-tour\u00a0?'); boutons(); } if (ph === 'demo') { demo += S.calme ? 9 : dt; if (demo > 4.4) { ph = 'regarde'; t0 = 9; boutons(); } }
          const id = jeu.findIndex(o => !fixe(o.k)); let dessus = null;
          for (let i = 0; i < n; i++) {
            const o = jeu[i], p = place(i), v = {k: o.k, f: 1, r: 0, haut: 0}; let x = p[0], y = p[1];
            if (ph === 'regarde' || ph === 'demo') { const q = S.calme ? 1 : doux(borne(((ph === 'demo' ? demo : t0) - i * .09) / .5, 0, 1)); x = mel(L / 2, x, q); y = mel(-140, y, q); v.r = (1 - q) * 2; bouge = bouge || q < 1; if (ph === 'demo' && i === id) { const q = doux(borne((demo - 1.3) / 1.2, 0, 1)); v.r += q * PI; if (demo > 1) dessus = [x, y, p[2], q * PI]; } }
            else if (ph === 'ferme') { const d = i * .05; v.f = t0 < 1.7 ? Math.cos(borne((t0 - d) / .45, 0, 1) * PI) : -Math.cos(borne((t0 - 2.6 - d) / .45, 0, 1) * PI); v.haut = 6 * (1 - Math.abs(v.f)); if (t0 > 2.6 && i === T) v.r = PI; bouge = true; }
            else if (ph === 'amiT') { if (i === T) { v.r = doux(borne(t0 / 1, 0, 1)) * PI; v.haut = 8 * Math.sin(borne(t0, 0, 1) * PI); } bouge = true; }
            else if (ph === 'devine') { if (i === T) v.r = PI; }
            else if (ph === 'fin' && i === T) { const q = doux(borne((t0 - .4) / 1.3, 0, 1)); v.r = PI + q * PI; v.haut = 6 * Math.sin(q * PI); dessus = [x, y, p[2], q * PI]; bouge = bouge || t0 < 2; }
            if (ph === 'fin' && (i === choix || i === T)) { const l = p[2] * CL / CH; c.strokeStyle = i === T ? '#ffe08a' : '#ff9a8a'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - l / 2 - 5, y - p[2] / 2 - 5, l + 10, p[2] + 10, 12); c.stroke(); }
            carte(x, y, p[2], v); if (ph === 'devine' || ph === 'ami') { const q = S.etroit && n > 4; S.txt(i + 1, q ? x - p[2] * .37 - 13 : x, q ? y : y + p[2] / 2 + 15, {t: 14, c: '#fff'}); }
          }
          if (dessus) { trajet(...dessus); centre(dessus[0], dessus[1], 1); }
          if (ph === 'ferme' && t0 > .7 && t0 < 2.6) S.txt('Yeux fermés…', L / 2, S.etroit && n > 4 ? 164 : 160, {t: 20, fond: 'rgba(25,20,50,.88)', c: '#fff'});
        }
        if (mode === 'mage') {
          const k = TOUT[M.vue], x = S.etroit ? 112 : L * .33, y = 166, h = S.etroit ? 206 : 222; carte(x, y, h, {k}); let fin = false;
          if (copie) { copie.t += dt; const q = doux(borne((copie.t - .2) / 1.6, 0, 1)); carte(x, y, h, {k, r: q * PI, a: .55, nu: 1}); trajet(x, y, h, q * PI); fin = q === 1; if (fin && !copie.dit) { copie.dit = 1; copie.t = 2; dit(); } bouge = bouge || !fin; }
          centre(x, y, 1); if (fin) S.txt(fixe(k) ? 'Même image' : 'Image différente', x, 18, {t: 16, fond: fixe(k) ? '#bfe0ff' : '#ffe08a'});
          const P = M.paquet, hp = S.etroit ? 92 : 104, w = hp * .78, xg = S.etroit ? 358 : L * .7; S.txt('Mon tour', xg, 48, {t: S.etroit ? 15 : 17, c: '#ffe9ad'}); for (let i = 0; i < 6; i++) { const X = xg + (i % 3 - 1) * w, Y = (S.etroit ? 116 : 122) + Math.floor(i / 3) * (hp + 8); if (P[i]) carte(X, Y, hp, {k: P[i]}); else { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.roundRect(X - hp * .35, Y - hp / 2 + 2, hp * .7, hp - 4, 7); c.stroke(); c.setLineDash([]); } }
        }
        if (annonce > 0) { annonce -= dt; S.txt(N === 4 ? 'Manche 1 ouverte : 4 cartes' : 'Manche 2 ouverte : 6 cartes', L / 2, 18, {t: 17, fond: '#ffe08a'}); } else if (ph === 'fin' && (ok() || fete > 0)) S.txt('Bien vu !', L / 2, 18, {t: 17, fond: '#9be8b4'});
        if (fete > 0) fete -= dt; return bouge || annonce > 0 || fete > 0 || ph === 'demo' || ph === 'regarde' && t0 < 1.3;
      }
    };
  }
});
