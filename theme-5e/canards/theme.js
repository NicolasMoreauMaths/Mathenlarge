/* La pêche aux canards — Probabilités (5e). Lien : on tire au hasard un grand nombre de fois, et la fréquence se rapproche de la probabilité.
   Chaque question réussie donne un coup de canne. Fiche finie : l'élève choisit le nombre de canards gagnants et pêche par 50. */
MEL5({
  nom: 'canards', titre: 'La pêche aux canards', retour: 'Retourner à la pêche aux canards',
  lien: 'Au stand, on tire un canard au hasard : une expérience aléatoire que l\'on peut répéter.', aide: 'Chaque question réussie te donne un coup de canne.',
  fiches: {'5eme_ch18_exercice1.html': 20},
  images: /*PLANCHE*/{"pan":[2,2,123,400],"bois":[127,2,256,256],"vague1":[385,2,132,224],"vague2":[519,2,132,223],"canard":[653,2,157,150],"cible":[812,2,157,150],"p0":[2,404,83,120],"p1":[87,404,85,120],"p2":[174,404,103,120],"p3":[279,404,105,120],"p4":[386,404,119,120],"p5":[507,404,137,120],"p6":[646,404,145,120],"p7":[793,404,91,120],"rideau":[2,526,256,80]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, n} = MEL5, N = 12, EAU = 205;
    if (!M.f) Object.assign(M, {f: 0, g: 0, lots: [], bons: 3, libre: 0, lf: 0, lg: 0});
    let prise = null, tour = 0, ordre = [], file = 0, bPeche, b50, bVide, rBons;
    const melange = () => { ordre = Array.from({length: N}, (_, i) => i < (M.libre ? M.bons : 3)); for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; } };
    melange();
    const reste = () => S.n - M.f, compte = ok => { if (M.libre) { M.lf++; M.lg += ok; } else { M.f++; if (ok) { M.g++; M.lots.push(M.lots.length % 8); } } S.garde(); };
    const place = i => { const pas = Math.max(84, (S.L + 160) / N); return [((i * pas + tour * 26) % (pas * N)) - 80, EAU + 4 * Math.sin(tour * 2 + i * 1.7)]; };
    function peche(i) {
      if (prise || (!M.libre && reste() <= 0)) return;
      if (i == null) { const v = [...Array(N).keys()].filter(k => { const x = place(k)[0]; return x > 60 && x < S.L - 60; }); i = v[Math.floor(Math.random() * v.length)]; }
      prise = {i, t: 0, x: place(i)[0], ok: ordre[i]}; boutons();
    }
    function fin() { compte(prise.ok ? 1 : 0); prise = null; melange(); dit(); boutons(); }
    function dit() {
      const f = M.libre ? M.lf : M.f, g = M.libre ? M.lg : M.g, b = M.libre ? M.bons : 3;
      let h = f ? `Canards pêchés : <b>${f}</b>. Gagnants : <b>${g}</b>. Fréquence des gagnants : ${g} ÷ ${f} ≈ <b>${n(g / f, 2)}</b>. ` : '';
      if (S.n || M.libre) h += `<b>${b}</b> canard${b > 1 ? 's' : ''} sur 12 ${b > 1 ? 'ont' : 'a'} une cible : ${b} ÷ 12 ${12 % b === 0 && b !== 3 && b !== 12 && b !== 6 && b !== 2 && b !== 1 ? '≈' : b % 3 ? '≈' : '='} ${n(b / 12, 2)}.`;
      if (h) S.dis(h);
    }
    function boutons() {
      if (!bPeche) { bPeche = S.bouton('Pêcher un canard', () => peche(), 1); }
      if (S.fini && !b50) {
        b50 = S.bouton('En pêcher 50 d\'un coup', () => { if (!M.libre) { M.libre = 1; melange(); } file = 50; boutons(); });
        rBons = S.regle(v => `Canards gagnants : ${v} sur 12`, 1, 12, 1, M.bons, v => { Object.assign(M, {bons: v, libre: 1, lf: 0, lg: 0}); S.garde(); melange(); dit(); boutons(); });
      }
      const r = reste(); bPeche.textContent = M.libre || S.fini && r <= 0 ? 'Pêcher un canard' : r > 0 ? `Pêcher un canard (${r} coup${r > 1 ? 's' : ''})` : 'Pêcher un canard (réussis une question)';
      bPeche.disabled = !!prise || file > 0 || (!M.libre && r <= 0 && !S.fini); if (b50) b50.disabled = file > 0 || !!prise;
    }
    const peche0 = peche; peche = function (i) { if (S.fini && !M.libre && reste() <= 0) { M.libre = 1; S.garde(); } peche0(i); };
    boutons(); dit();

    function vague(nom, y, d) { const [l] = S.taille(nom); for (let x = -((d % l) + l) % l - l; x < S.L + l; x += l - 1) S.img(nom, x, y, {ax: 0, ay: 0}); }
    function canard(x, y, h, cible, rot) { S.img(cible ? 'cible' : 'canard', x, y, {h, ay: .93, rot}); }
    return {
      reussite(k, av) { boutons(); dit(); if (S.loin && k > av) peche(); },
      touche(q, x, y) {
        for (let i = 0; i < N; i++) { const p = place(i); if (Math.abs(p[0] - x) < 40 && y > p[1] - 75 && y < p[1] + 30) { if (q === 'bas') peche(i); return !bPeche.disabled; } }
      },
      dessine(t, dt) {
        const c = S.c, L = S.L; if (!S.calme) tour += dt;
        for (let x = 0; x < L; x += 200) S.img('bois', x, 0, {ax: 0, ay: 0, h: 200, l: 201}), S.img('bois', x, 199, {ax: 0, ay: 0, h: 200, l: 201});
        c.fillStyle = 'rgba(60,25,10,.2)'; c.fillRect(0, 0, L, S.H);
        /* l'étagère des lots */
        const ax = S.etroit ? 24 : 60, al = L - 2 * ax, pl = Math.floor(al / 74), lots = M.lots.slice(-pl); c.fillStyle = '#7d4421'; c.fillRect(ax - 12, 118, al + 24, 11); c.fillStyle = '#a7622f'; c.fillRect(ax - 12, 114, al + 24, 6);
        lots.forEach((k, i) => S.img('p' + k, ax + 37 + i * 74, 117, {h: 58}));
        if (!lots.length && !prise) S.txt('Un canard à cible = une peluche sur l\'étagère', L / 2, 84, {t: S.etroit ? 13 : 16, c: '#fff'});
        for (let x = 0; x < L; x += 128) S.img('rideau', x, 0, {ax: 0, ay: 0, h: 40});
        /* l'eau et les canards */
        vague('vague1', EAU - 22, tour * 14);
        for (let i = 0; i < N; i++) if (!prise || prise.i !== i) { const p = place(i); canard(p[0], p[1] + 14, 66, false, .05 * Math.sin(tour * 2 + i)); }
        if (prise) {
          const d = S.calme ? 1.6 : 1, T = prise.t += dt * d, f = borne((T - .35) / .6, 0, 1), y = EAU + 14 - 92 * doux(f), x = prise.x, montre = T > .95, h = 66 + 20 * doux(f);
          c.strokeStyle = '#3b2a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - h * .9 + (T < .35 ? -(1 - T / .35) * 120 : 0)); c.stroke();
          if (!montre) canard(x, y, h, false, .12 * Math.sin(T * 9) * f); else { const e = Math.abs(Math.cos(borne((T - .95) / .3, 0, 1) * Math.PI)); c.save(); c.translate(x, 0); c.scale(Math.max(.05, e), 1); canard(0, y, h, T > 1.1 && prise.ok); c.restore(); if (T > 1.3) S.txt(prise.ok ? 'Gagné !' : 'Perdu', x, y + 22, {t: 17, fond: prise.ok ? '#ffe08a' : '#fff'}); }
          if (T > 2.5) fin();
        }
        vague('vague2', EAU + 12, -tour * 20);
        if (file > 0) { const k = S.calme ? file : Math.min(file, 1); for (let j = 0; j < k; j++) compte(Math.random() < M.bons / 12 ? 1 : 0); file -= k; dit(); if (!file) { boutons(); } }
        return !S.calme || prise || file > 0;
      }
    };
  }
});
