/* Le studio de musique — Fractions, partie 2 (5e). Lien : une mesure dure 1, chaque note en dure une fraction ; remplir la mesure, c'est additionner jusqu'à 1.
   Chaque question réussie donne un bloc de durée, puis viennent de nouvelles durées et de nouveaux instruments. Chapitre fini : blocs sans limite, deuxième mesure, tempo.
   Le son est fabriqué par le navigateur (Web Audio), seulement quand l'élève appuie sur « Écouter ». */
MEL5({
  nom: 'studio', titre: 'Le studio de musique', retour: 'Retourner au studio',
  lien: 'En musique, une mesure dure 1 et chaque note en dure une fraction : remplir une mesure, c\'est additionner des fractions jusqu\'à 1.', aide: 'Chaque question réussie te donne un bloc à placer.',
  fiches: {'5eme_ch13_exercice2.html': 13, '5eme_ch13_exercice4.html': 29, '5eme_ch13_exercice5.html': 15},
  images: /*PLANCHE*/{"batterie":[2,2,222,170],"basse":[226,2,170,170],"piano":[398,2,131,170],"violon":[531,2,170,170],"enceinte":[703,2,49,170],"enceinte2":[754,2,49,170],"plante2":[805,2,48,150],"danse1":[855,2,127,130],"danse2":[2,174,136,130],"danse3":[140,174,121,130],"danse4":[263,174,139,130],"ecran":[404,174,155,110],"radio":[561,174,102,80],"plante":[665,174,53,80]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux} = MEL5, pgcd = (a, b) => b ? pgcd(b, a % b) : a;
    const P = [{n: 'batterie', la: 'la batterie', des: 0, c: '#e8743b', k: 3}, {n: 'basse', la: 'la basse', des: 8, c: '#3f9be0', k: 5}, {n: 'piano', la: 'le piano', des: 18, c: '#2fae7d', k: 6}, {n: 'violon', la: 'le violon', des: 30, c: '#a66be0', k: 6}];
    const D = [{d: [1, 4], n: 'noire', des: 0}, {d: [1, 2], n: 'blanche', des: 0}, {d: [1, 8], n: 'croche', des: 4}, {d: [1, 3], n: '', des: 12}, {d: [1, 6], n: '', des: 14}, {d: [1, 1], n: 'ronde', des: 24}];
    if (!M.p) Object.assign(M, {p: P.map(() => [[], []]), piste: 0, mes: 0, deux: 0, tempo: 92});
    let choisi = -1, joue = false, B = {}, chute = [], coup = [0, 0, 0, 0], prise = null, glisse = 0;
    const libre = () => S.fini, pose = () => M.p.flat(2).length, stock = () => S.n - pose(), ouverte = i => S.n >= P[i].des || libre(), nb = () => libre() && M.deux ? 2 : 1;
    const plein = b => b.reduce((s, x) => s + 24 * x.d[0] / x.d[1], 0), reste = () => 24 - plein(M.p[M.piste][M.mes]), fr = v => { const g = pgcd(v, 24); return [v / g, 24 / g]; };   // on compte en vingt-quatrièmes, tout y est entier
    const fh = (a, b) => b === 1 ? `<b>${a}</b>` : `<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.12;font-weight:700;margin:0 .15em"><span style="border-bottom:2px solid;padding:0 .2em">${a}</span><span>${b}</span></span>`;
    const melange = b => b.some(x => x.d[1] % 3 === 0) && b.some(x => x.d[1] % 4 === 0);     // quarts et tiers ensemble : la somme est un vrai exercice, on ne la donne pas
    const garde = () => { S.garde(); dit(); boutons(); };

    function ajoute(k) {
      const d = D[k].d, v = 24 / d[1], b = M.p[M.piste][M.mes], s = plein(b); if (v > 24 - s || (!libre() && stock() <= 0)) return;
      const h = M.piste === 0 ? (s % 12 === 0 && s % 24 === 0 ? 0 : s % 12 === 0 ? 1 : 2) : M.piste === 1 ? [0, 0, 2, 3, 0, 1, 3, 2][b.length] : [2, 3, 5, 4, 1, 2, 0, 3][(b.length + M.mes * 3 + M.piste) % 8];
      b.push({d, h, v: 0}); S['n' + M.piste + M.mes + (b.length - 1)] = performance.now(); garde();
    }
    function dit() {
      const b = M.p[M.piste][M.mes], r = reste(), l = P[M.piste].la; if (!S.n && !b.length) return; let h = '';
      if (choisi >= 0 && b[choisi]) { const x = b[choisi]; return S.dis(`Bloc choisi : ${fh(...x.d)} de mesure. ` + (x.v ? 'C\'est un silence : il dure, mais on n\'entend rien.' : M.piste ? `Hauteur de la note : <b>${x.h + 1}</b> sur ${P[M.piste].k}.` : `Son : <b>${['grosse caisse', 'caisse claire', 'cymbale'][x.h]}</b>.`)); }
      if (!b.length) h = `La mesure est vide pour ${l}. Choisis un bloc.`; else if (!r) h = `La mesure est pleine pour ${l} : la somme est égale à 1.`;
      else h = `Pour ${l}, ` + (melange(b) ? 'la mesure n\'est pas encore pleine. Quelle durée manque-t-il pour arriver à 1 ?' : `la somme est égale à ${fh(...fr(24 - r))}. Il manque ${fh(...fr(r))} pour remplir la mesure.`);
      if (!libre()) { const s = stock(), q = P.find(p => p.des > S.n); h += s > 0 ? ` <b>${s}</b> bloc${s > 1 ? 's' : ''} à placer.` : ' Réussis une question pour avoir un autre bloc.'; if (q && q.des - S.n < 6) h += ` Encore ${q.des - S.n} question${q.des - S.n > 1 ? 's' : ''} pour ${q.la}.`; }
      S.dis(h);
    }
    function boutons() {
      if (!B.ecoute) {
        B.ecoute = S.bouton('Écouter', () => joue ? arret() : depart(), 1);
        B.d = D.map((d, k) => { const b = S.bouton('', () => ajoute(k)); b.innerHTML = fh(...d.d) + (d.n ? ' ' + d.n : ''); b.setAttribute('aria-label', d.d.join(' sur ') + ' de mesure ' + d.n); b.style.paddingTop = b.style.paddingBottom = '.15rem'; return b; });
        B.haut = S.bouton('Plus haut', () => ton(1)); B.bas = S.bouton('Plus bas', () => ton(-1)); B.sil = S.bouton('Silence', () => { const x = M.p[M.piste][M.mes][choisi]; x.v = x.v ? 0 : 1; garde(); });
        B.ote = S.bouton('Enlever', () => { M.p[M.piste][M.mes].splice(choisi, 1); choisi = -1; garde(); }); B.ok = S.bouton('Terminé', () => { choisi = -1; garde(); });
        B.suiv = S.bouton('Instrument suivant', () => { do M.piste = (M.piste + 1) % 4; while (!ouverte(M.piste)); choisi = -1; garde(); }); B.bloc = S.bouton('Modifier un bloc', () => { choisi = 0; garde(); });
      }
      if (libre() && !B.deux) {
        B.deux = S.bouton('', () => { M.deux = M.deux ? 0 : 1; M.mes = M.deux; choisi = -1; cale(); garde(); });
        B.tempo = S.regle(v => `Tempo : ${v}`, 60, 140, 4, M.tempo, v => { cale(() => M.tempo = v); S.garde(); });
      }
      const ed = choisi >= 0, b = M.p[M.piste][M.mes], r = reste(), x = b[choisi];
      B.ecoute.textContent = joue ? 'Arrêter' : 'Écouter'; B.ecoute.disabled = !joue && !pose();
      B.d.forEach((e, k) => { e.hidden = ed || (!libre() && S.n < D[k].des); e.disabled = 24 / D[k].d[1] > r || (!libre() && stock() <= 0); });
      [B.haut, B.bas, B.sil, B.ote, B.ok].forEach(e => e.hidden = !ed); B.suiv.hidden = ed || !ouverte(1); B.bloc.hidden = ed || !b.length;
      if (x) { B.haut.disabled = x.v || x.h >= P[M.piste].k - 1; B.bas.disabled = x.v || x.h <= 0; B.haut.textContent = M.piste ? 'Plus haut' : 'Son suivant'; B.bas.textContent = M.piste ? 'Plus bas' : 'Son d\'avant'; B.sil.setAttribute('aria-pressed', !!x.v); }
      if (B.deux) { B.deux.hidden = ed; B.deux.textContent = M.deux ? 'Une seule mesure' : 'Ajouter une deuxième mesure'; B.tempo.hidden = ed; B.tempo.style.display = ed ? 'none' : ''; }
    }
    const ton = s => { const x = M.p[M.piste][M.mes][choisi]; x.h = borne(x.h + s, 0, P[M.piste].k - 1); garde(); };

    /* ── Le son ── */
    let A = null, sortie, bruit, minuteur, debut = 0, fait = 0; const duree = () => 240 / M.tempo;       // une mesure = 4 noires
    const NOTES = [null, [45, 48, 50, 52, 55], [69, 72, 74, 76, 79, 81], [57, 60, 62, 64, 67, 69]], hz = m => 440 * Math.pow(2, (m - 69) / 12);   // gamme pentatonique de la mineur
    function prepare(X) {
      const g = X.createGain(), k = X.createDynamicsCompressor(), e = X.createConvolver(), eg = X.createGain(), n = X.sampleRate, r = X.createBuffer(2, n * 1.4, n); g.gain.value = .95; eg.gain.value = .2;
      for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); } e.buffer = r;
      const b = X.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; g.connect(k); g.connect(e); e.connect(eg); eg.connect(k); k.connect(X.destination); return {g, b};
    }
    function son(X, o, br, i, h, t, l) {
      const env = (v, a, d, r) => { const g = X.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(o); return g; };
      const osc = (type, f, g, fin) => { const q = X.createOscillator(); q.type = type; q.frequency.setValueAtTime(f, t); q.connect(g); q.start(t); q.stop(t + fin); return q; };
      const filtre = (type, f, q, g) => { const k = X.createBiquadFilter(); k.type = type; k.frequency.setValueAtTime(f, t); k.Q.value = q; k.connect(g); return k; }, souffle = (g, fin) => { const s = X.createBufferSource(); s.buffer = br; s.connect(g); s.start(t); s.stop(t + fin); };
      if (i === 0) {
        if (h === 0) { const q = osc('sine', 130, env(.95, .003, .32), .34); q.frequency.exponentialRampToValueAtTime(46, t + .11); osc('triangle', 190, env(.16, .001, .04), .05); }
        if (h === 1) { souffle(filtre('bandpass', 2100, .6, env(1, .002, .2)), .2); osc('triangle', 196, env(.5, .002, .11), .12); }
        if (h === 2) souffle(filtre('highpass', 7500, .7, env(.5, .002, .09)), .1);
      } else if (i === 1) { const f = hz(NOTES[1][h]), d = Math.max(.25, l * .96), g = env(.42, .008, d + .05), k = filtre('lowpass', 900, 2, g); k.frequency.exponentialRampToValueAtTime(260, t + d * .7); osc('sawtooth', f, k, d + .06); osc('sine', f, env(.3, .008, d + .05), d + .06); }
      else if (i === 2) { const f = hz(NOTES[2][h]), d = Math.max(.5, l * 1.25); [[1, .36, 1], [2, .14, .6], [3, .06, .4], [4.01, .03, .25]].forEach(([m, v, e]) => osc('sine', f * m, env(v, .004, d * e + .05), d * e + .06)); osc('triangle', f, env(.07, .004, d * .7), d * .7 + .02); }
      else { const f = hz(NOTES[3][h]), g = X.createGain(), k = X.createBiquadFilter(), d = l, a = Math.min(.09, d * .3); k.type = 'lowpass'; k.frequency.value = 1700; k.connect(g); g.connect(o); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + a); g.gain.setValueAtTime(.09, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d + .08);
        const v = X.createOscillator(), vg = X.createGain(); v.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .006, t + Math.min(.4, d)); v.connect(vg); v.start(t); v.stop(t + d + .1); [-4, 5].forEach(c => { const q = osc('sawtooth', f, k, d + .1); q.detune.value = c; vg.connect(q.frequency); }); }
    }
    window.__studio = {prepare, son};
    function evenements() { const L = []; M.p.forEach((p, i) => { if (ouverte(i)) for (let m = 0; m < nb(); m++) { let s = m * 24; p[m].forEach(x => { const v = 24 * x.d[0] / x.d[1]; if (!x.v) L.push({i, h: x.h, s: s / 24, l: v / 24}); s += v; }); } }); return L; }
    function depart() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; if (!A) { A = new AC(); const o = prepare(A); sortie = o.g; bruit = o.b; } A.resume(); sortie.gain.cancelScheduledValues(0); sortie.gain.setValueAtTime(.95, A.currentTime); joue = true; debut = A.currentTime + .12; fait = debut; clearInterval(minuteur); minuteur = setInterval(avance, 50); avance(); boutons(); S.reveille(); }
    function arret() { if (!joue) return; joue = false; clearInterval(minuteur); sortie.gain.setTargetAtTime(0, A.currentTime, .03); setTimeout(() => { if (!joue) A.suspend(); }, 250); boutons(); S.reveille(); }
    function avance() {
      const fin = A.currentTime + .2, m = duree(), T = m * nb(); if (fin <= fait) return; if (fait < A.currentTime - .3) fait = A.currentTime;
      for (const e of evenements()) { let k = Math.ceil((fait - debut - e.s * m) / T - 1e-6); if (k < 0) k = 0; for (let t; (t = debut + k * T + e.s * m) < fin; k++) if (t >= fait - 1e-4) son(A, sortie, bruit, e.i, e.h, Math.max(t, A.currentTime), e.l * m); } fait = fin;
    }
    const tete = () => joue ? Math.max(0, (A.currentTime - debut) / duree()) % nb() : -1;
    function cale(f) { if (joue) { const p = Math.max(0, (A.currentTime - debut) / duree()) % 1; if (f) f(); debut = A.currentTime - p * duree(); } else if (f) f(); }    // change le tempo ou le nombre de mesures sans perdre la pulsation
    document.addEventListener('visibilitychange', () => document.hidden && arret()); addEventListener('pagehide', arret);
    new MutationObserver(() => document.body.classList.contains('sans-visuels') && arret()).observe(document.body, {attributes: true, attributeFilter: ['class']});
    new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting) arret(); }).observe(S.c.canvas);

    /* ── Le dessin ── */
    const Y0 = 84, HL = 39, geo = () => { const g = S.etroit ? 64 : 92, w = S.L - g - (S.etroit ? 10 : 22); return {g, w, m: w / nb()}; };
    function barre(a, b, x, y, t, coul) { const c = S.c; if (b === 1) return S.txt(a, x, y, {t: t * 1.15 / S.px(1), c: coul}); c.save(); c.font = `700 ${t}px "DM Sans",sans-serif`; const l = Math.max(c.measureText(a).width, c.measureText(b).width) + t * .3; c.restore(); S.txt(a, x, y - t * .58, {t: t / S.px(1), c: coul}); S.txt(b, x, y + t * .66, {t: t / S.px(1), c: coul}); c.fillStyle = coul; c.fillRect(x - l / 2, y - t * .06, l, Math.max(1.5, t * .1)); }
    const bloc = (x, y, l, h, coul, niv, clair, sil) => { const c = S.c; c.save(); c.beginPath(); c.roundRect(x + 1.5, y + 1.5, l - 3, h - 3, 7); c.clip(); c.fillStyle = sil ? '#3a3f66' : coul; c.fillRect(x, y, l, h); if (sil) { c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; for (let i = -h; i < l; i += 11) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.stroke(); } } else { c.fillStyle = 'rgba(10,12,40,.3)'; c.fillRect(x, y, l, h * (1 - niv)); c.fillStyle = 'rgba(255,255,255,.75)'; const w = (l - 30) / 2, yl = y + h * (1 - niv) - 1; if (niv < 1 && w > 3) { c.fillRect(x, yl, w, 2); c.fillRect(x + l - w, yl, w, 2); } } if (clair) { c.fillStyle = `rgba(255,255,255,${.38 * clair})`; c.fillRect(x, y, l, h); } c.restore(); };
    function ou(x, y) { const G = geo(), i = Math.floor((y - Y0) / HL); if (i < 0 || i > 3 || !ouverte(i)) return null; const u = (x - G.g) / G.m, m = borne(Math.floor(u), 0, nb() - 1); let s = 0, k = -1; if (x > G.g) M.p[i][m].forEach((b, j) => { const v = b.d[0] / b.d[1]; if (u - m >= s && u - m < s + v) k = j; s += v; }); return {i, m, k, y}; }
    boutons(); dit();
    return {
      reussite(k, av) { if (M.mes && !libre()) M.mes = 0; boutons(); dit(); if (k > av && !S.calme) for (let i = 0; i < Math.min(5, k - av); i++) chute.push({t: -i * .18, k: (k + i) % 3}); },
      touche(q, x, y) {
        if (q === 'bas') { const o = ou(x, y); if (!o) return; if (M.piste !== o.i || M.mes !== o.m) { M.piste = o.i; M.mes = o.m; } choisi = o.k; garde(); if (o.k >= 0) { prise = {y, h: M.p[o.i][o.m][o.k].h, x}; return true; } return; }
        if (q === 'glisse' && prise) { const b = M.p[M.piste][M.mes], e = b[choisi], K = P[M.piste].k; if (!e) return; if (!e.v) { const h = borne(prise.h + Math.round((prise.y - y) / (70 / K)), 0, K - 1); if (h !== e.h) { e.h = h; garde(); } }
          const o = ou(x, Y0 + HL * (M.piste + .5)); if (o && o.m === M.mes && o.k >= 0 && o.k !== choisi && Math.abs(x - prise.x) > 14) { b.splice(choisi, 1); b.splice(o.k, 0, e); choisi = o.k; prise.x = x; garde(); } return true; }
        if (q === 'haut') prise = null; if (q === 'survol') return !!ou(x, y);
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, G = geo(), T = tete(); let g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#454b86'); g.addColorStop(.27, '#353a6c'); g.addColorStop(.28, '#232748'); g.addColorStop(1, '#1b1e3a'); c.fillStyle = g; c.fillRect(0, 0, L, 300);
        c.fillStyle = 'rgba(255,255,255,.045)'; for (let x = 0, i = 0; x < L; x += 26, i++) for (let y = 0, j = 0; y < 70; y += 26, j++) if ((i + j) % 2) c.fillRect(x + 1, y + 1, 24, 24);      // la mousse sur le mur
        const halo = (x, r, a) => { const q = c.createRadialGradient(x, 20, 4, x, 20, r); q.addColorStop(0, `rgba(255,214,140,${a})`); q.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = q; c.fillRect(0, 0, L, 74); }; halo(L * .5, L * .36, .3);
        c.fillStyle = '#b9794a'; c.fillRect(0, 72, L, 5); c.fillStyle = '#8a5633'; c.fillRect(0, 77, L, 4);
        /* l'étagère, les enceintes et les musiciens */
        const jeu = [0, 0, 0, 0]; if (T >= 0) for (const e of evenements()) if (T >= e.s && T < e.s + e.l) jeu[e.i] = Math.max(jeu[e.i], 1 - (T - e.s) * duree() / .35);
        const boum = S.calme ? 0 : Math.max(0, jeu[0]), x1 = S.etroit ? 24 : 60; S.img('enceinte', x1, 73, {h: 66 + 3 * boum}); S.img('enceinte2', L - x1, 73, {h: 66 + 3 * boum});
        if (!S.etroit) { S.img('plante2', 122, 73, {h: 44}); S.img('ecran', L - 142, 73, {h: 42}); S.img('radio', 196, 73, {h: 26}); S.img('plante', L - 206, 73, {h: 26}); }
        const ouv = P.filter((_, i) => ouverte(i)).length, pas = S.etroit ? 66 : 92; for (let i = 0; i < ouv; i++) { const j = S.calme ? 0 : Math.max(0, jeu[i]), x = L / 2 + (i - (ouv - 1) / 2) * pas; S.img('danse' + (i + 1), x, 73 - 7 * j, {h: 56, rot: T >= 0 && !S.calme ? .09 * Math.sin(T * 8 * Math.PI + i) * (pose() ? 1 : 0) : 0}); }
        /* les pistes */
        for (let i = 0; i < 4; i++) {
          const y = Y0 + i * HL, o = ouverte(i), moi = M.piste === i; if (moi) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, y, L, HL); c.fillStyle = P[i].c; c.fillRect(0, y, 4, HL); }
          c.save(); if (!o) c.globalAlpha = .35; const [iw, ih] = S.taille(P[i].n), hi = Math.min(34, (G.g - 14) * ih / iw); S.img(P[i].n, 4 + (G.g - 4) / 2, y + HL / 2, {h: hi * (1 + .1 * Math.max(0, S.calme ? 0 : jeu[i])), ay: .5}); c.restore();
          for (let m = 0; m < nb(); m++) {
            const x0 = G.g + m * G.m; c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.roundRect(x0 + 1, y + 2, G.m - 2, HL - 4, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; if (o) for (let q = 1; q < 4; q++) c.fillRect(x0 + G.m * q / 4 - .6, y + 5, 1.2, HL - 10);
            if (!o) { if (!m) S.txt(`Encore ${P[i].des - S.n} question${P[i].des - S.n > 1 ? 's' : ''} pour ${P[i].la}`, x0 + G.m / 2, y + HL / 2, {t: 14, c: '#b9bfe6'}); continue; }
            let s = 0; M.p[i][m].forEach((b, k) => { const v = b.d[0] / b.d[1], x = x0 + s * G.m, l = v * G.m, on = T >= 0 && T - m >= s && T - m < s + v && !b.v, j = S['n' + i + m + k], e = j ? borne((performance.now() - j) / 260, 0, 1) : 1, yy = y + 2 - (1 - doux(e)) * 26 * (S.calme ? 0 : 1); if (e < 1) glisse = 1;
              bloc(x, yy, l, HL - 4, P[i].c, .25 + .75 * b.h / (P[i].k - 1) - (b.h === P[i].k - 1 ? 0 : .05), on ? .5 + .5 * Math.max(0, 1 - (T - m - s) * duree() / .3) : 0, b.v); barre(...b.d, x + l / 2, yy + (HL - 4) / 2, 13.5 * Math.max(1, Math.min(1.19, S.px(1))), '#fff');
              if (moi && m === M.mes && k === choisi) { c.strokeStyle = '#ffe08a'; c.lineWidth = 3; c.beginPath(); c.roundRect(x + 1.5, yy + 1.5, l - 3, HL - 7, 7); c.stroke(); } s += v; });
            if (moi && m === M.mes && s < .999) { c.save(); c.setLineDash([6, 5]); c.strokeStyle = '#ffe08a'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(x0 + s * G.m + 2.5, y + 4, (1 - s) * G.m - 5, HL - 8, 6); c.stroke(); c.restore(); }
          }
        }
        if (T >= 0) { const x = G.g + T * G.m; c.fillStyle = '#ffe08a'; c.fillRect(x - 1.2, Y0 - 2, 2.4, HL * 4 + 2); c.beginPath(); c.moveTo(x - 6, Y0 - 5); c.lineTo(x + 6, Y0 - 5); c.lineTo(x, Y0 + 4); c.fill(); }
        /* la somme écrite sous la mesure */
        const b = M.p[M.piste][M.mes], y = 270, r = reste(), tt = S.etroit ? 17 : 19, e = S.etroit ? Math.min(46, (L - 110) / Math.max(1, b.length)) : 54;
        if (!b.length) S.txt(S.n || libre() ? 'La somme des durées s\'écrira ici' : 'Une mesure dure 1. Réussis une question !', L / 2, y, {t: S.etroit ? 13 : 15, c: '#c6cbee', gras: 0});
        else if (b.length === 1 && r) { c.fillStyle = P[M.piste].c; c.globalAlpha = .5; c.beginPath(); c.roundRect(L / 2 - 14, y - 24, 28, 48, 7); c.fill(); c.globalAlpha = 1; barre(...b[0].d, L / 2, y, tt, '#fff'); }
        else {
          const fin = r && !melange(b) ? fr(24 - r) : null, tot = b.length * e + (r ? 34 : 24), x0 = L / 2 - tot / 2; b.forEach((k, i) => { const x = x0 + i * e + e * .32; c.fillStyle = P[M.piste].c; c.globalAlpha = .5; c.beginPath(); c.roundRect(x - 14, y - 24, 28, 48, 7); c.fill(); c.globalAlpha = 1; barre(...k.d, x, y, tt, '#fff'); S.txt(i < b.length - 1 ? '+' : '=', x0 + i * e + e * .82, y, {t: 18, c: '#fff'}); });
          const xf = x0 + b.length * e + 16; if (!r) S.txt('1', xf, y, {t: 26, c: '#ffe08a'}); else if (fin) barre(...fin, xf, y, tt, '#ffe08a'); else S.txt('?', xf, y, {t: 26, c: '#ffe08a'});
        }
        /* les blocs gagnés tombent dans le studio */
        chute.forEach(k => { k.t += dt; if (k.t < 0) return; const u = borne(k.t / .7, 0, 1), y = u < 1 ? -20 + 135 * u * u : 115, a = borne((2.4 - k.t) / .4, 0, 1); c.globalAlpha = a; bloc(L / 2 - 62, y, 124, 40, '#ffb938', 1, 0); S.txt('+ 1 bloc', L / 2, y + 20, {t: 17, c: '#2a2448'}); c.globalAlpha = 1; }); chute = chute.filter(k => k.t < 2.4);
        const suite = glisse; glisse = 0; return joue || chute.length > 0 || suite;
      }
    };
  }
});
