/* La course — Fractions, partie 1 (5e). Lien : une fraction de la piste est une position ; comparer deux fractions, c'est voir qui est devant.
   La première réussite place l'animal au départ, chacune des 40 autres le fait avancer de 1/40 et donne un duel à arbitrer (deux coureurs cachés par les nuages).
   Chapitre fini : la grande course, quatre coureurs à classer, sans limite. */
MEL5({
  nom: 'course', titre: 'La course', retour: 'Retourner à la course',
  lien: 'Un animal qui a parcouru une fraction de la piste est placé sur une ligne graduée de 0 à 1.', aide: 'Chaque question réussie le fait avancer et te donne un duel à arbitrer.',
  fiches: {'5eme_ch13_exercice1.html': 22, '5eme_ch13_exercice3.html': 19},
  images: /*PLANCHE*/{"decor":[2,2,1024,1024],"gate":[2,1028,98,220],"bunny":[102,1028,107,150],"cat":[211,1028,139,150],"dog":[352,1028,137,150],"pig":[491,1028,139,150],"lion":[632,1028,141,150],"elephant":[775,1028,155,150],"cow":[2,1250,133,150],"tiger":[137,1250,141,150],"giraffe":[280,1250,123,150],"monkey":[405,1250,145,150],"n1":[552,1250,218,130],"n2":[772,1250,218,130],"n3":[2,1402,205,120],"trophee":[209,1402,110,110],"buisson":[321,1402,120,60],"cloture":[443,1402,81,60]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, PAS = 40;
    const NOMS = {bunny: 'le lapin', cat: 'le chat', dog: 'le chien', pig: 'le cochon', lion: 'le lion', elephant: 'l\'éléphant', cow: 'la vache', tiger: 'le tigre', giraffe: 'la girafe', monkey: 'le singe'}, TOUS = Object.keys(NOMS);
    if (!M.moi) Object.assign(M, {moi: 'bunny', faits: 0, justes: 0, public: [], pos: 0, clas: 0});
    const maj = s => s[0].toUpperCase() + s.slice(1), pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b), hasard = n => Math.floor(Math.random() * n);
    const fh = (a, b) => `<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.15;font-weight:700;margin:0 .15em"><span style="border-bottom:2px solid;padding:0 .2em">${a}</span><span>${b}</span></span>`;
    /* mode : repos (la piste de l'élève), cours (les coureurs partent), choix (les nuages les cachent), vu (on les voit) */
    let mode = 'repos', C = [], ordre = [], t0 = 0, voile = 0, saut = 1, de = 0, vers = 0, photo = null, grand = false, B = {}, noms = [];
    const but = () => borne(S.n - 1, 0, PAS); M.pos = Math.min(M.pos, but()); de = vers = but(); M.pos = but();
    const restent = () => S.fini ? Infinity : S.n - M.faits;

    /* ── Les fractions des duels : jamais une paire de la fiche ── */
    const INTERDIT = ['3/4 5/8', '2/3 7/9', '3/5 7/10', '5/6 10/12', '3/5 6/10', '4/6 6/9', '5/8 15/25', '3/4 7/12', '3/8 9/24', '5/6 7/8', '5/6 11/12', '7/8 11/12', '2/3 3/5'];
    const permis = (p, q) => { const s = [p, q].map(f => f.join('/')); return !INTERDIT.includes(s.join(' ')) && !INTERDIT.includes(s.reverse().join(' ')); };
    const val = f => f[0] / f[1], frac = (m, n) => { let b = m + hasard(n - m + 1), a; do a = 1 + hasard(b - 1); while (a / b < .2); return [a, b]; };
    function paire(k) {
      for (let i = 0; i < 4000; i++) {
        let p = frac(3, 9), q = frac(3, 12); const g = k % 6;
        if (g === 0) q = [1 + hasard(p[1] - 1), p[1]];
        if (g === 1) q = [p[0], p[0] + 1 + hasard(9)];
        if (g === 2) { const m = 2 + hasard(2), b = p[1] * m; q = [1 + hasard(b - 1), b]; if (q[1] > 16 || pgcd(...q) > 1) continue; }
        if (g === 4) { const m = 2 + hasard(3); q = [p[0] * m, p[1] * m]; if (q[1] > 20 || pgcd(...p) > 1) continue; }
        const d = Math.abs(val(p) - val(q));
        if (q[1] < 2 || q[0] >= q[1] || val(q) < .2 || !permis(p, q) || (g !== 4 && d < .001) || (g === 5 && (d > .05 || p[1] === q[1])) || (g < 4 && d < .07)) continue;
        return Math.random() < .5 ? [p, q] : [q, p];
      }
      return [[3, 7], [2, 7]];
    }
    function quatre() { const r = []; for (let i = 0; i < 3000 && r.length < 4; i++) { const f = frac(2, 12); if (r.every(g => Math.abs(val(f) - val(g)) > .012 && permis(f, g)) && pgcd(...f) === 1) r.push(f); } return r; }

    function lance(g) {
      grand = g; photo = null; ordre = []; const autres = TOUS.filter(a => a !== M.moi).sort(() => Math.random() - .5);
      const fr = g ? quatre() : (M.duel || (M.duel = paire(M.faits))), qui = g ? [M.moi, ...autres].slice(0, 4).sort(() => Math.random() - .5) : autres.slice(0, 2); S.garde();
      C = fr.map((f, i) => ({a: qui[i], f, x: 0})); mode = 'cours'; t0 = 0; voile = 0; S.dis(g ? 'La grande course : quatre coureurs partent ensemble. Ils s\'arrêteront cachés par les nuages.' : 'Deux coureurs partent. Ils s\'arrêteront cachés par les nuages.'); boutons();
    }
    function pose() { mode = 'choix'; voile = 1; C.forEach(k => k.x = val(k.f)); S.dis(grand ? 'Chacun a parcouru la fraction écrite devant son couloir. Touche-les dans l\'ordre, <b>du premier au dernier</b>.' : `${maj(NOMS[C[0].a])} a parcouru ${fh(...C[0].f)} de la piste, ${NOMS[C[1].a]} ${fh(...C[1].f)}. <b>Qui est devant ?</b>`); boutons(); }
    function choisit(i) {
      if (mode !== 'choix') return; if (grand) { if (ordre.includes(i)) ordre.splice(ordre.indexOf(i)); else ordre.push(i); if (ordre.length < 4) return boutons(); } else ordre = [i];
      mode = 'vu'; const v = C.map(k => val(k.f)); let ok, h;
      if (grand) {
        const bon = [0, 1, 2, 3].sort((i, j) => v[j] - v[i]); ok = bon.every((k, i) => k === ordre[i]); if (ok) M.clas++;
        h = (ok ? '<b>Classement exact !</b> ' : '<b>Ce n\'est pas le bon ordre.</b> ') + 'Du premier au dernier : ' + bon.map(i => fh(...C[i].f)).join(' &gt; ') + '.' + (M.clas ? ` Classements exacts : <b>${M.clas}</b>.` : '');
        let m = 0; for (let i = 1; i < 3; i++) if (v[bon[i]] - v[bon[i + 1]] < v[bon[m]] - v[bon[m + 1]]) m = i; if (v[bon[m]] - v[bon[m + 1]] < .06) photo = [bon[m], bon[m + 1]]; ordre = bon;
      } else {
        const d = v[0] - v[1], e = Math.abs(d) < 1e-9, [p, q] = C.map(k => k.f), s = e ? '=' : d > 0 ? '&gt;' : '&lt;'; ok = e ? i === 2 : i === (d > 0 ? 0 : 1); M.faits++; M.duel = null; if (ok) { M.justes++; M.public.push(C[d >= 0 ? 0 : 1].a); M.public = M.public.slice(-14); }
        h = (ok ? '<b>Bien vu !</b> ' : '<b>Non, regarde.</b> ') + (e ? `Ils sont à la même hauteur : ${fh(...p)} = ${fh(...q)}.` : p[1] === q[1] ? `Mêmes parts de piste, donc celui qui en a parcouru le plus est devant : ${fh(...p)} ${s} ${fh(...q)}.`
          : p[0] === q[0] ? `Même nombre de parts, mais les parts de ${fh(1, Math.min(p[1], q[1]))} sont plus longues : ${fh(...p)} ${s} ${fh(...q)}.`
          : (() => { const m = ppcm(p[1], q[1]), r = f => f[1] === m ? fh(...f) : `${fh(...f)} = ${fh(f[0] * m / f[1], m)}`; return `${r(p)} et ${r(q)}, donc ${fh(...p)} ${s} ${fh(...q)}.`; })()) + (ok ? ` ${maj(NOMS[C[d >= 0 ? 0 : 1].a])} rejoint ton public.` : '');
        if (!e && Math.abs(d) < .06) photo = d > 0 ? [0, 1] : [1, 0];
      }
      S.garde(); S.dis(h); boutons();
    }
    function repos() { mode = 'repos'; C = []; photo = null; voile = 0; dit(); boutons(); }
    function dit() {
      if (!S.n) return; const p = but(), g = pgcd(p, PAS) || 1, moi = maj(NOMS[M.moi]);
      S.dis(!p ? `${moi} est sur la ligne de départ. Chaque question réussie le fera avancer de ${fh(1, PAS)} de la piste.`.replace('le fera', /^La /.test(moi) ? 'la fera' : 'le fera') : p === PAS ? `${moi} a parcouru toute la piste : ${fh(PAS, PAS)} = 1.` : `${moi} a parcouru ${fh(p, PAS)} de la piste${g > 1 ? `, c'est-à-dire ${fh(p / g, PAS / g)}` : ''}.`);
    }
    function boutons() {
      if (!B.duel) {
        B.grand = S.bouton('Lancer la grande course', () => lance(true), 1); B.duel = S.bouton('', () => lance(false), 1);
        for (let i = 0; i < 4; i++) noms.push(S.bouton('', () => choisit(i))); B.egal = S.bouton('À la même hauteur', () => choisit(2));
        B.piste = S.bouton('Retour à ma piste', repos); B.animal = S.bouton('Changer d\'animal', () => { M.moi = TOUS[(TOUS.indexOf(M.moi) + 1) % TOUS.length]; S.garde(); dit(); });
      }
      const r = restent(), ch = mode === 'choix', libre = mode === 'repos' || mode === 'vu'; B.grand.hidden = !S.fini || !libre; B.duel.hidden = !libre; B.duel.disabled = r <= 0; B.duel.className = S.fini ? '' : 't5-fort';
      B.duel.textContent = S.fini ? 'Arbitrer un duel' : r > 0 ? `Arbitrer un duel (${r})` : S.n ? 'Arbitrer un duel (réussis une autre question)' : 'Arbitrer un duel (réussis une question)';
      noms.forEach((b, i) => { b.hidden = !ch || i >= C.length; if (C[i]) { const k = ordre.indexOf(i); b.textContent = (k >= 0 ? k + 1 + '. ' : '') + maj(NOMS[C[i].a]); b.setAttribute('aria-pressed', k >= 0); } });
      B.egal.hidden = !ch || grand; B.piste.hidden = mode === 'repos'; B.animal.hidden = mode !== 'repos';
    }
    boutons(); dit();

    /* ── Le dessin ── */
    function barre(a, b, x, y, t, coul) { const c = S.c; c.save(); c.font = `700 ${t}px "DM Sans",sans-serif`; const l = Math.max(c.measureText(a).width, c.measureText(b).width) + t * .35; c.restore(); S.txt(a, x, y - t * .6, {t: t / S.px(1), c: coul}); S.txt(b, x, y + t * .68, {t: t / S.px(1), c: coul}); c.fillStyle = coul || '#2a2f55'; c.fillRect(x - l / 2, y - t * .05, l, Math.max(1.6, t * .1)); return l; }
    const plaque = (x, y, l, h, r) => { const c = S.c; c.save(); c.shadowColor = 'rgba(20,40,60,.28)'; c.shadowBlur = 7; c.shadowOffsetY = 2; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, l, h, r); c.fill(); c.restore(); };
    const geo = () => { const g = mode === 'repos' ? 46 : S.etroit ? 62 : 84, d = S.etroit ? 34 : 54; return {g, w: S.L - g - d}; };
    function couloir(y, h, G, b, a, op) {                       // un couloir, et ses b parts (les a premières éclairées)
      const c = S.c, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d9714f'); g.addColorStop(1, '#c75f40'); c.fillStyle = g; c.fillRect(0, y, S.L, h);
      if (b) { c.save(); c.globalAlpha = op; c.fillStyle = 'rgba(255,214,120,.55)'; c.fillRect(G.g, y, G.w * a / b, h); c.fillStyle = '#fff'; for (let i = 1; i < b; i++) { const k = b === PAS ? (i % 10 ? .7 : .45) : .1; c.fillRect(G.g + G.w * i / b - .8, y + h * k, 1.6, h * (1 - k)); } c.restore(); }
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, y - 1.5, S.L, 3); c.fillRect(0, y + h - 1.5, S.L, 3);
    }
    function damier(x, y, h) { const c = S.c, k = 5; for (let i = 0; i < 2; i++) for (let j = 0; j * k < h; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#23284a'; c.fillRect(x + i * k, y + j * k, k, Math.min(k, h - j * k)); } }
    function animal(a, x, y, h, bond, o) { const c = S.c, [l, t] = S.taille(a), w = h * l / t; c.save(); c.fillStyle = 'rgba(60,20,10,.25)'; c.beginPath(); c.ellipse(x - w * .52, y - 1, w * .42 * (1 - bond / 60), h * .07, 0, 0, 7); c.fill(); c.restore(); S.img(a, x, y - bond, Object.assign({h, ax: .97, ay: .99}, o)); }
    function decor() {
      const h = 400, n = Math.ceil(S.L / h); S.c.fillStyle = '#25c076'; S.c.fillRect(0, 200, S.L, 100); for (let i = 0; i < n; i++) S.img('decor', i * (h - 1) + h / 2, mode === 'repos' ? -96 : grand ? -140 : -120, {ay: 0, h, miroir: i % 2});
      S.img('n1', S.L * .3, 52, {h: 38, a: .95}); S.img('n3', S.L * .8, 40, {h: 30, a: .9});
    }
    function public_(y) {                                       // le public, derrière la clôture
      const pas = S.etroit ? 36 : 54, n = Math.min(M.public.length, Math.floor((S.L - 60) / pas)), p = M.public.slice(-n), x0 = S.L / 2 - (n - 1) * pas / 2; if (n) p.forEach((a, i) => S.img(a, x0 + i * pas, y - 4 - (i % 2) * 3, {h: S.etroit ? 30 : 38, miroir: i % 2}));
      for (let x = -4; x < S.L; x += 33) S.img('cloture', x, y + 4, {ax: 0, h: 25});
    }
    function nuages(y0, y1, G, a) {
      const c = S.c, N = ['n1', 'n2', 'n3'], l = G.w + 10, dx = (1 - a) * 90; if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a * 1.3); const H = y1 - y0, r = Math.round(H / 38);
      c.fillStyle = '#eef8fb'; c.beginPath(); c.roundRect(G.g + 26, y0 + 3, l - 26, H - 6, 26); c.fill();
      for (let j = 0; j <= r; j++) for (let i = 0, n = Math.ceil(l / 84); i <= n; i++) { const s = (i + j) % 2 ? 1 : -1; S.img(N[(i * 2 + j) % 3], G.g + 34 + (l - 30) * (i + (j % 2) * .4) / n + s * dx, y0 + 26 + (H - 24) * j / r, {h: 54, miroir: (i * 7 + j) % 3 === 0}); }
      c.restore();
    }
    function zoom() {                                           // la photo d'arrivée : la piste, huit fois plus grande
      const c = S.c, [i, j] = photo, l = S.etroit ? 250 : 330, h = 104, x = S.L / 2 - l / 2, y = 6, v = [i, j].map(k => val(C[k].f)), m = (v[0] + v[1]) / 2, e = Math.max(.07, (v[0] - v[1]) * 2.2), X = f => x + l * .62 + (f - m) / e * l * .5;
      plaque(x - 4, y - 4, l + 8, h + 8, 12); c.save(); c.beginPath(); c.roundRect(x, y, l, h, 9); c.clip(); c.fillStyle = '#cfeefa'; c.fillRect(x, y, l, h); c.fillStyle = '#d06846'; c.fillRect(x, y + 20, l, h); c.fillStyle = '#fff'; c.fillRect(x, y + 60, l, 2.5);
      [i, j].sort((a, b) => a - b).forEach((k, r) => { const f = val(C[k].f), yy = y + 57 + r * 42; animal(C[k].a, X(f), yy, 48, 0); });
      [i, j].forEach((k, r) => { c.fillStyle = r ? '#2a2f55' : '#ffe08a'; c.fillRect(X(val(C[k].f)) - 1, y, 2.2, h); }); c.restore();
      S.txt('Photo d\'arrivée', x + 8, y + 10, {al: 'left', t: 13, c: '#2a2f55'});
    }
    const rang = k => mode === 'choix' ? (grand ? ordre.indexOf(k) : -1) : mode === 'vu' ? (grand ? ordre.indexOf(k) : -1) : -1;
    const lignes = () => { const n = C.length, h = n > 2 ? 37 : 47, y0 = 264 - n * h; return {h, y0}; };
    return {
      reussite(k, av) {
        if (S.loin && mode !== 'repos') repos(); else { boutons(); if (mode === 'repos') dit(); }
        const v = but(); if (v !== M.pos || k > av) { de = M.pos; vers = v; M.pos = v; S.garde(); saut = S.calme ? 1 : 0; }
      },
      touche(q, x, y) {
        if (mode === 'choix') { const {h, y0} = lignes(), i = Math.floor((y - y0) / h); if (i >= 0 && i < C.length) { if (q === 'bas') choisit(i); return q !== 'bas'; } }
        if (mode === 'repos' && y > 185 && Math.abs(x - geo().g - geo().w * vers / PAS + 25) < 32) { if (q === 'bas') B.animal.click(); return q !== 'bas'; }
      },
      dessine(t, dt) {
        const c = S.c, G = geo(), X = f => G.g + G.w * f; let bouge = false; decor();
        if (mode === 'repos') {
          public_(184); const y = 204, h = 58; couloir(y, h, G, PAS, 0, 1); damier(X(1) - 2, y + 1, h - 2); c.fillStyle = '#fff'; c.fillRect(X(0) - 2, y, 4, h);
          if (saut < 1) { saut = Math.min(1, saut + dt / .9); bouge = true; } const n = de === vers ? 2 : Math.min(3, Math.abs(vers - de)), p = mel(de, vers, doux(saut)), bond = saut < 1 ? Math.abs(Math.sin(saut * Math.PI * n)) * 30 : 0;
          c.fillStyle = '#ffd25e'; c.fillRect(X(0), y + h - 8, X(p / PAS) - X(0), 5); S.img('gate', X(1) + 6, y + h - 4, {h: 104, a: 1});
          S.txt('0', X(0), 280, {t: 17, c: '#fff'}); S.txt('1', X(1), 280, {t: 17, c: '#fff'}); S.txt('départ', X(0) + 12, 280, {t: 14, al: 'left', c: '#fff'}); S.txt('arrivée', X(1) - 10, 280, {t: 14, al: 'right', c: '#fff'});
          animal(M.moi, X(p / PAS), y + 40, 62, bond);
          const v = saut < 1 ? Math.round(p) : vers, g = pgcd(v, PAS), x = X(p / PAS);
          if (S.n && v > 0) { const s = g > 1, l = s ? (v === PAS ? 92 : 112) : 50, x0 = borne(x - 22 - l / 2, 6, S.L - l - 6), yy = 84; c.fillStyle = '#fff'; c.beginPath(); const xp = borne(x - 22, x0 + 12, x0 + l - 12); c.moveTo(xp - 7, yy + 50); c.lineTo(xp + 7, yy + 50); c.lineTo(xp, yy + 60); c.fill(); plaque(x0, yy, l, 52, 11); barre(v, PAS, x0 + 25, yy + 25, 19); if (s) { S.txt('=', x0 + 55, yy + 25, {t: 19}); v === PAS ? S.txt('1', x0 + 76, yy + 25, {t: 22}) : barre(v / g, PAS / g, x0 + 86, yy + 25, 19, '#a33f1f'); } }
        } else {
          const {h, y0} = lignes(), vu = mode === 'vu'; public_(y0 - 12);
          if (mode === 'cours') { t0 += dt / (S.calme ? .3 : 1.7); voile = borne((t0 - .45) * 2.2, 0, 1); C.forEach((k, i) => k.x = val(k.f) * doux(borne(t0 * (1 + i * .07), 0, 1))); bouge = true; }
          if (vu && voile > 0) { voile = Math.max(0, voile - dt / (S.calme ? .01 : .9)); bouge = true; }
          C.forEach((k, i) => couloir(y0 + i * h, h, G, vu ? k.f[1] : 0, k.f[0], 1 - voile)); damier(X(1) - 2, y0 + 1, h * C.length - 2); c.fillStyle = '#fff'; c.fillRect(X(0) - 2, y0, 4, h * C.length);
          S.txt('0', X(0), 281, {t: 17, c: '#fff'}); S.txt('1', X(1), 281, {t: 17, c: '#fff'});
          if (mode === 'cours' || voile < 1) C.forEach((k, i) => { const y = y0 + i * h + h - 7, court = mode === 'cours' && t0 < 1; animal(k.a, X(k.x), y, h * .98, court ? Math.abs(Math.sin(t0 * 16 + i)) * 7 : 0); if (vu && !court) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X(k.x) - 5, y0 + i * h + h); c.lineTo(X(k.x) + 5, y0 + i * h + h); c.lineTo(X(k.x), y0 + i * h + h - 8); c.fill(); } });
          nuages(y0, y0 + h * C.length, G, voile);
          if (mode !== 'cours') C.forEach((k, i) => {
            const y = y0 + i * h + h / 2, lt = S.etroit ? 40 : 46; plaque(5, y - h / 2 + 2.5, lt, h - 5, 7); barre(k.f[0], k.f[1], 5 + lt / 2, y - .5, Math.min(18, (h - 7) / 2.35));
            if (mode === 'choix') S.img(k.a, X(0) + 26, y + h * .44, {h: h * .84, ax: .5}); const r = rang(i); if (r >= 0) { const xr = mode === 'choix' ? X(0) + 66 : X(1) + (S.etroit ? 20 : 32); S.txt(r + 1, xr, y, {t: 17, fond: '#ffe08a'}); }
          });
          if (mode === 'cours' && t0 >= 1.05) pose(); if (photo && vu && voile <= 0) zoom();
        }
        return bouge;
      }
    };
  }
});
