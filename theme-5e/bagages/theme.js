/* Le tapis à bagages — Calcul littéral, partie 1 (5e). Lien : des valises identiques de masse inconnue x et des colis de masse connue arrivent mélangés ; les ranger, c'est réduire l'écriture.
   Chaque question réussie fait arriver un chargement. Chapitre fini : des vols à remplir avec deux sortes de valises (x et y), sans dépasser la masse maximale. */
MEL5({
  nom: 'bagages', titre: 'Le tapis à bagages', retour: 'Retourner au tapis à bagages',
  lien: 'Les valises orange sont identiques. Soit <i>x</i> la masse, en kg, d\'une valise orange : ranger les bagages, c\'est réduire l\'écriture de la masse totale.', aide: 'Chaque question réussie fait arriver un chargement.',
  fiches: {'5eme_ch11_exercice1.html': 9},
  images: /*PLANCHE*/{"agent":[2,2,133,150],"plante":[137,2,45,140],"y":[184,2,105,130],"avion":[291,2,374,110],"x":[667,2,130,110],"colis":[799,2,84,100],"traineau":[2,154,190,90],"tapisb":[194,154,139,90],"n1":[335,154,117,70]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, X = 'x', it = v => v === 'x' || v === 'y' ? `<i style="font-family:serif">${v}</i>` : v, ital = s => s.replace(/[xy]/g, it);
    const LOTS = [[X, 4, X], [X, 5, X, X, 3], [6, X, 2, X], [X, X, 7, X, X, 5], [9, X, 4, X, X], [X, 10, X, X, 1, X], [8, X, X, 6, X, X, X], [X, 12, X, 7, X, X], [X, X, 3, X, X, X, X, 11]];   // jamais une expression de la fiche
    if (!M.r) Object.assign(M, {lot: 0, r: [], v: 12, vol: 0, V: null, libre: 0});
    let choix = 0, tenu = null, arrive = S.calme ? 1 : 0, part = -1, avion = -1, refus = 0, B = {}, avis = '', anim = {};
    const lot = () => M.libre || M.lot >= Math.min(S.n, LOTS.length) ? null : LOTS[M.lot], tout = () => lot() && lot().every((_, i) => M.r[i]), terme = (n, l) => n === 0 ? '' : n === 1 ? l : n + l;
    const ecr = l => l.join(' + '), red = l => { const n = l.filter(v => v === X).length, k = l.reduce((s, v) => s + (v === X ? 0 : v), 0); return [n, k, [terme(n, 'x'), k || ''].filter(s => s !== '').join(' + ')]; };
    const volE = () => [terme(M.V.q[0], 'x'), terme(M.V.q[1], 'y'), M.V.q[2] * 5 || ''].filter(s => s !== '').join(' + ') || '0', volM = () => M.V.q[0] * M.V.x + M.V.q[1] * M.V.y + M.V.q[2] * 5;
    function nouveau() { const h = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), x = h(8, 16); let y; do y = h(11, 23); while (Math.abs(x - y) < 3); M.V = {x, y, max: x * h(2, 5) + y * h(1, 4) + 5 * h(1, 3), q: [0, 0, 0], ordre: []}; avis = ''; }

    function range(i, c) {                                      // c : 0 le chariot des valises, 1 celui des colis
      const L = lot(); if (!L || part >= 0 || i == null || M.r[i]) return; const v = L[i];
      if ((v === X) !== (c === 0)) { refus = 1; avis = v === X ? 'Une valise pèse <i>x</i> kg et cette masse n\'est pas connue : on ne peut pas l\'ajouter aux kilogrammes des colis. Elle va avec les valises.' : `On connaît la masse de ce colis, ${v} kg : il va avec les autres colis, pas avec les valises de masse <i>x</i>.`; anim[i] = Object.assign(anim[i] || {}, {t: 0}); return fini(); }
      M.r[i] = 1; avis = ''; anim[i] = Object.assign(anim[i] || {}, {t: 0}); choix = L.findIndex((_, j) => !M.r[j]); fini();
    }
    const fini = () => { S.garde(); dit(); boutons(); S.reveille(); };
    function embarque() { part = 0; avion = -1; boutons(); }
    function decolle() {
      const m = volM(), r = M.V.max - m; if (r < 0) { avis = `${ital(volE())} = ${m}. C'est trop lourd : il faut enlever au moins ${-r} kg.`; refus = 1; return fini(); }
      avis = `${ital(volE())} = ${m}. ` + (r ? `Le vol part avec ${r} kg de libre. Tu peux essayer de mieux remplir le prochain.` : '<b>Chargement parfait</b>, la masse maximale est atteinte !'); M.vol++; part = 0; fini();
    }
    function dit() {
      const L = lot(); if (M.libre) return S.dis(avis || `Pour ce vol, une valise orange pèse <i>x</i> = ${M.V.x} kg et une valise bleue <i>y</i> = ${M.V.y} kg. Remplis l'avion sans dépasser <b>${M.V.max} kg</b>.` + (M.vol ? ` Vols partis : ${M.vol}.` : ''));
      if (!L) { if (S.n) S.dis(S.fini ? 'Tous les chargements sont partis. Il reste à remplir les avions de la journée.' : `Chargements partis : <b>${M.lot}</b>. Réussis une autre question pour en faire arriver un nouveau.`); return; }
      const [n, k, e] = red(L), v = M.v, att = S.n - M.lot - 1;
      if (avis) return S.dis(avis);
      S.dis(tout() ? `${ital(ecr(L))} = <b>${ital(e)}</b>. Si une valise pèse ${v} kg, la première écriture donne ${ecr(L.map(u => u === X ? v : u))} = <b>${n * v + k}</b> et la seconde ${n === 1 ? v : n + ' × ' + v} + ${k} = <b>${n * v + k}</b>.`
        : `Soit <i>x</i> la masse, en kg, d'une valise orange. Range chaque bagage sur son chariot.` + (att > 0 ? ` Encore ${att} chargement${att > 1 ? 's' : ''} après celui-ci.` : ''));
    }
    function boutons() {
      if (!B.v) {
        B.v = S.bouton('Chariot des valises', () => range(choix, 0), 1); B.c = S.bouton('Chariot des colis', () => range(choix, 1), 1); B.emb = S.bouton('Charger l\'avion', embarque, 1);
        B.regle = S.regle(v => `Masse d'une valise : ${v} kg`, 3, 25, 1, M.v, v => { M.v = v; avis = ''; S.garde(); dit(); });
        B.ajx = S.bouton('', () => plus(0)); B.ajx.innerHTML = 'Valise orange (' + it('x') + ')'; B.ajy = S.bouton('', () => plus(1)); B.ajy.innerHTML = 'Valise bleue (' + it('y') + ')'; B.ajc = S.bouton('Colis de 5 kg', () => plus(2)); B.ote = S.bouton('Enlever le dernier', () => { const k = M.V.ordre.pop(); M.V.q[k]--; avis = ''; fini(); });
        B.dec = S.bouton('Peser et décoller', decolle, 1); B.vols = S.bouton('Remplir les avions de la journée', () => { M.libre = 1; if (!M.V) nouveau(); avis = ''; anim = {}; fini(); });
        B.tap = S.bouton('Revenir au tapis', () => { M.libre = 0; avis = ''; anim = {}; fini(); });
        B.regle.style.maxWidth = '420px';
      }
      const L = lot(), t = tout(), vol = M.libre, oc = part >= 0; [B.v, B.c].forEach(b => { b.hidden = vol || !L || t; }); B.emb.hidden = !t; B.emb.disabled = oc; B.regle.style.display = t && !vol ? '' : 'none'; B.vols.hidden = vol || !S.fini; B.vols.className = L ? '' : 't5-fort'; B.tap.hidden = !vol || M.lot >= LOTS.length;
      [B.ajx, B.ajy, B.ajc, B.ote, B.dec].forEach(b => b.hidden = !vol); if (vol) { [B.ajx, B.ajy, B.ajc].forEach((b, k) => b.disabled = oc || M.V.q[k] >= 8); B.ote.disabled = oc || !M.V.ordre.length; B.dec.disabled = oc || !M.V.ordre.length; }
    }
    function plus(k) { if (M.V.q[k] >= 8) return; M.V.q[k]++; M.V.ordre.push(k); avis = ''; anim['v' + k + (M.V.q[k] - 1)] = {t: 0, x: S.L * .5, y: 150}; fini(); }
    if (M.libre && !M.V) nouveau();

    /* ── Les places ── */
    const SOL = 286, TAP = 156, h0 = () => S.etroit ? 42 : 46, chariots = () => M.libre ? 3 : 2;
    const cx = k => S.L * (chariots() === 3 ? [.18, .5, .82][k] : S.etroit ? [.27, .75][k] : [.32, .68][k]), larg = () => Math.min(S.L / chariots() - 22, S.etroit ? 200 : 250);
    const surTapis = i => { const n = lot().length, p = Math.min((S.L - 40) / n, 82); return [S.L / 2 + (i - (n - 1) / 2) * p - (1 - doux(arrive)) * (S.L * .5 + n * p), TAP + 2]; };
    const surChariot = (k, j, n) => { const par = 4, w = (larg() - 26) / par, r = Math.floor(j / par), m = Math.min(par, n - r * par); return [cx(k) + (j % par - (m - 1) / 2) * w, SOL - 20 - r * (h0() * .84)]; };
    const rang = i => { const L = lot(); let j = 0, n = 0; L.forEach((v, q) => { if ((v === X) === (L[i] === X) && M.r[q]) { n++; if (q < i) j++; } }); return [L[i] === X ? 0 : 1, j, n]; };
    const attrape = (x, y) => { const L = lot(); if (!L || part >= 0 || arrive < 1) return -1; return L.findIndex((v, i) => { if (M.r[i]) return false; const p = surTapis(i); return Math.abs(x - p[0]) < 30 && y > p[1] - 56 && y < p[1] + 14; }); };

    /* ── Le dessin ── */
    function formule(s, x, y, t, o) {                          // écriture avec x et y en italique ; o.de : rang des termes déjà rangés
      const c = S.c; o = o || {}; const T = s.split(/([xy])/).filter(Boolean), f = l => (l === 'x' || l === 'y' ? `italic 700 ${t * 1.14}px "Crimson Pro",Georgia,serif` : `700 ${t}px "DM Sans",sans-serif`); c.save(); c.textBaseline = 'middle'; c.textAlign = 'left';
      let w = 0; T.forEach(u => { c.font = f(u); w += c.measureText(u).width; }); let p = o.al === 'left' ? x : x - w / 2; c.fillStyle = o.c || '#fff'; T.forEach(u => { c.font = f(u); c.fillText(u, p, y - (u === 'x' || u === 'y' ? t * .04 : 0)); p += c.measureText(u).width; }); c.restore(); return w;
    }
    function bagage(v, x, y, h, o) {
      if (x > S.L + 30 || x < -30) return;
      if (v === 'x' || v === 'y') { S.img(v, x, y, Object.assign({h}, o)); S.c.save(); S.c.translate(x, y); if (o && o.rot) S.c.rotate(o.rot); S.c.fillStyle = '#fff'; S.c.beginPath(); S.c.roundRect(-10 + (v === 'y' ? 3 : -1), -h * .55, 20, h * .4, 5); S.c.fill(); formule(v, v === 'y' ? 3 : -1, -h * .35, 18, {c: '#2a2f55'}); S.c.restore(); return; }
      const hh = h * .88; S.img('colis', x, y, Object.assign({h: hh}, o)); S.txt(v + (S.etroit && o && o.pose ? '' : ' kg'), x, y - hh * .36, {t: 13, fond: '#fff'});
    }
    function decor(t, dt) {
      const c = S.c, L = S.L, W = S.etroit ? 2 : 4; let g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#6fb9ea'); g.addColorStop(1, '#d8f0fb'); c.fillStyle = g; c.fillRect(0, 0, L, 126);
      S.img('n1', L * .08, 62, {h: 30}); S.img('n1', L * .93, 78, {h: 26}); S.img('n1', L * .72, 50, {h: 22, a: .8});
      c.fillStyle = '#8fb884'; c.fillRect(0, 96, L, 10); c.fillStyle = '#8b93a5'; c.fillRect(0, 103, L, 24); c.fillStyle = 'rgba(255,255,255,.75)'; for (let x = 14; x < L; x += 62) c.fillRect(x, 113, 30, 2.5);
      const u = avion, x0 = S.etroit ? L * .22 : L * .15; if (u < 0) S.img('avion', x0, 121, {h: S.etroit ? 46 : 60}); else { const f = borne(u / 2.6, 0, 1), x = mel(x0, L + 220, f * f), m = Math.max(0, f - .45); S.img('avion', x, 121 - m * m * 260, {h: S.etroit ? 46 : 60, rot: -Math.min(.24, m * .9)}); if (u > 3.1) { const e = doux(borne((u - 3.1) / 1.3, 0, 1)); S.img('avion', mel(-200, x0, e), 121, {h: S.etroit ? 46 : 60}); } }
      c.fillStyle = '#e9ecf5'; for (let i = 0; i <= W; i++) c.fillRect(L * i / W - 5, 0, 10, 126); c.fillRect(0, 0, L, 7); g = c.createLinearGradient(0, 124, 0, 300); g.addColorStop(0, '#dfe3f0'); g.addColorStop(.42, '#cfd5e6'); g.addColorStop(.425, '#aeb6ce'); g.addColorStop(1, '#8f99b8'); c.fillStyle = g; c.fillRect(0, 124, L, 176); c.fillStyle = '#f7f8fc'; c.fillRect(0, 124, L, 4);
      c.fillStyle = 'rgba(255,255,255,.13)'; for (let x = -60; x < L; x += 120) { c.beginPath(); c.moveTo(x + 40, 199); c.lineTo(x + 90, 199); c.lineTo(x + 66, 300); c.lineTo(x - 14, 300); c.fill(); }
      const h = 46, [iw, ih] = S.taille('tapisb'), w = h * iw / ih - .6; for (let x = 0; x < L; x += w) S.img('tapisb', x, TAP - 7, {ax: 0, ay: 0, h});
    }
    function tableau(s, e, droite) {                           // le panneau d'affichage suspendu
      const c = S.c, L = S.L, w = S.etroit ? L - 24 : Math.min(620, L - 60), t = (c.font = '700 23px "DM Sans",sans-serif', Math.min(23, 23 * (w - (droite ? 160 : 34)) / c.measureText(s).width)), x = L / 2 - w / 2, h = 46; c.fillStyle = '#59628a'; c.fillRect(x + 30, 0, 4, 10); c.fillRect(x + w - 34, 0, 4, 10);
      c.save(); c.shadowColor = 'rgba(20,25,60,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#1d2344'; c.beginPath(); c.roundRect(x, 8, w, h, 9); c.fill(); c.restore(); if (droite) { S.txt(droite, x + w - 12, 31, {t: S.etroit ? 15 : 18, al: 'right', c: e || '#ffd25e'}); formule(s, x + 14, 31, t, {al: 'left'}); } else formule(s, L / 2, 31, t);
    }
    if (lot()) choix = Math.max(0, lot().findIndex((_, i) => !M.r[i]));
    boutons(); dit();
    return {
      reussite(k, av) { if (k > av) { if (M.lot === k - 1 && !S.calme) arrive = 0; if (avion < 0 && !S.calme) avion = 0; } dit(); boutons(); },
      touche(q, x, y) {
        if (M.libre) { const k = [0, 1, 2].findIndex(k => Math.abs(x - cx(k)) < larg() / 2 && y > 195); if (k < 0) return; if (q === 'bas' && !B.ajx.disabled) plus(k); return q === 'survol'; }
        if (q === 'bas') { const i = attrape(x, y); if (i >= 0) { choix = i; tenu = {i, x, y, x0: x, y0: y}; return true; } if (lot() && y > 195 && !tout()) range(choix, Math.abs(x - cx(0)) < Math.abs(x - cx(1)) ? 0 : 1); return; }
        if (q === 'glisse' && tenu) { tenu.x = x; tenu.y = y; return true; }
        if (q === 'haut' && tenu) { const {i, x0, y0} = tenu; tenu = null; if (Math.hypot(x - x0, y - y0) > 12) anim[i] = {t: 0, x, y: y + 20}; if (y > 188) range(i, Math.abs(x - cx(0)) < Math.abs(x - cx(1)) ? 0 : 1); }
        if (q === 'survol') return attrape(x, y) >= 0;
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, K = chariots(), l = lot(); let bouge = false; if (avion >= 0) { avion += dt; bouge = true; if (avion > 4.5) avion = -1; } if (l && arrive < 1) { arrive = Math.min(1, arrive + dt / 1.6); bouge = true; } if (refus > 0) { refus = Math.max(0, refus - dt * 2.2); bouge = true; }
        let sort = 0; if (part >= 0) { part += dt / (S.calme ? .05 : 1.5); bouge = true; sort = doux(borne(part, 0, 1)) * (L + 260); if (part >= 1) { part = -1; sort = 0; if (!S.calme) avion = 0; if (M.libre) { const a = avis; nouveau(); avis = a + ` Au suivant : <i>x</i> = ${M.V.x} kg, <i>y</i> = ${M.V.y} kg, maximum <b>${M.V.max} kg</b>.`; } else { M.lot++; M.r = []; choix = 0; arrive = S.calme ? 1 : 0; } anim = {}; fini(); return true; } }
        decor(t, dt); if (!S.etroit) { S.img('plante', 34, 262, {h: 74}); if (!M.libre) S.img('agent', L - 52, 280, {h: 74, rot: refus && !S.calme ? .1 * Math.sin(refus * 25) : 0}); }
        const L2 = lot();
        /* les chariots, puis les bagages */
        for (let k = 0; k < K; k++) { c.fillStyle = 'rgba(40,48,90,.22)'; c.beginPath(); c.ellipse(cx(k) + sort, SOL + 1, larg() * .5, 6, 0, 0, 7); c.fill(); S.img('traineau', cx(k) + sort, SOL + 2, {h: 54, l: larg()}); }
        const pose = (cle0, v, but, h, o) => { const cle = String(cle0); let a = anim[cle], x = but[0], y = but[1]; if (a) { if (a.x == null) { a.x = a.px == null ? x : a.px; a.y = a.py == null ? y : a.py; } a.t = Math.min(1, a.t + dt / (S.calme ? .01 : .45)); const f = doux(a.t); x = mel(a.x, x, f); y = mel(a.y, y, f) - Math.sin(f * Math.PI) * 22 * (a.y === but[1] ? 0 : 1); if (a.t < 1) bouge = true; else anim[cle] = {px: but[0], py: but[1], t: 1, x: but[0], y: but[1]}; } bagage(v, x, y, h, {pose: cle[0] !== 'v' && M.r[cle]}); };
        if (L2) {
          const H = h0(), dx = refus && !S.calme ? 5 * Math.sin(refus * 30) * refus : 0;
          L2.forEach((v, i) => { if (!M.r[i] || (tenu && tenu.i === i)) return; const [k, j, n] = rang(i), p = surChariot(k, j, n); const a = anim[i]; if (a && a.x == null) { const q = surTapis(i); a.x = q[0]; a.y = q[1]; } pose(i, v, [p[0] + sort, p[1]], H * .9); });
          L2.forEach((v, i) => { if (M.r[i]) return; if (tenu && tenu.i === i) return; const p = surTapis(i); if (i === choix && arrive >= 1) { c.fillStyle = '#ffd25e'; c.strokeStyle = '#2a2f55'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p[0] - 8, p[1] - H - 17); c.lineTo(p[0] + 8, p[1] - H - 17); c.lineTo(p[0], p[1] - H - 5); c.closePath(); c.fill(); c.stroke(); } const a = anim[i]; if (a && a.x != null && a.t < 1) pose(i, v, p, H); else bagage(v, p[0] + (i === choix ? dx : 0), p[1], H); });
          const r = [0, 1].map(k => L2.filter((v, i) => M.r[i] && (v === X) === (k === 0))), e0 = terme(r[0].length, 'x'), e1 = r[1].reduce((s, v) => s + v, 0), et = (s, k) => { c.save(); c.font = '700 20px "DM Sans"'; const w = Math.max(40, c.measureText(s).width + 24); c.fillStyle = '#1d2344'; c.beginPath(); c.roundRect(cx(k) + sort - w / 2, 270, w, 26, 7); c.fill(); c.restore(); formule(s, cx(k) + sort, 284, 20, {c: '#ffd25e'}); };
          if (r[0].length) et(e0, 0); else if (!tout()) S.txt('valises', cx(0), 250, {t: 15, c: '#f4f6ff'}); if (r[1].length) et(String(e1), 1); else if (!tout()) S.txt('colis', cx(1), 250, {t: 15, c: '#f4f6ff'}); if (r[0].length && r[1].length) S.txt('+', (cx(0) + cx(1)) / 2 + sort, 283, {t: 24, c: '#fff'});
          tableau(ecr(L2) + (tout() ? ' = ' + red(L2)[2] : ''), 0, 0);
          if (tenu) bagage(L2[tenu.i], tenu.x, tenu.y + 22, H * 1.1);
        } else if (M.libre) {
          const H = h0() * .92; [0, 1, 2].forEach(k => { const n = M.V.q[k]; for (let j = 0; j < n; j++) { const p = surChariot(k, j, n); pose('v' + k + j, ['x', 'y', 5][k], [p[0] + sort, p[1]], K === 3 && S.etroit ? H * .74 : H * .86); } const s = [terme(n, 'x'), terme(n, 'y'), String(5 * n)][k]; if (n) { c.fillStyle = '#1d2344'; c.beginPath(); c.roundRect(cx(k) + sort - 24, 270, 48, 26, 7); c.fill(); formule(s, cx(k) + sort, 284, 20, {c: '#ffd25e'}); } else if (part < 0) { S.txt(['valise orange', 'valise bleue', 'colis'][k], cx(k), 236, {t: 13, c: '#f4f6ff'}); } });
          bagage('x', L / 2 - 90, TAP + 2, 44); bagage('y', L / 2, TAP + 2, 46); bagage(5, L / 2 + 90, TAP + 2, 46); S.txt(`${M.V.x} kg`, L / 2 - 90, TAP + 18, {t: 13, fond: '#ffe08a'}); S.txt(`${M.V.y} kg`, L / 2, TAP + 18, {t: 13, fond: '#ffe08a'});
          tableau(volE(), 0, `max. ${M.V.max} kg`);
        } else { tableau(S.fini ? 'Tous les chargements sont partis' : S.n ? 'Chargements partis : ' + M.lot : 'En attente de bagages', 0, 0); if (!S.n) { bagage('x', L / 2 - 60, TAP + 2, h0()); } }
        return bouge || !!tenu;
      }
    };
  }
});
