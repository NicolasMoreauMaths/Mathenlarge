/* L'aquarium — Volumes et conversions (5e). Lien : hauteur d'eau = volume ÷ aire de la base.
   Chaque question réussie verse 2 L. L'élève choisit la forme et les dimensions du bac, l'unité du calcul, ses poissons (chacun demande un volume d'eau) et son décor.
   Chapitre fini : volume libre, bac géant (jusqu'à 1 000 L et plus), lumières de nuit. Objets dessinés avec la même vue que les images : tournés de 20°, vus de 17° au-dessus. */
MEL5({
  nom: 'aquarium', titre: 'L\'aquarium', retour: 'Retourner à l\'aquarium',
  lien: 'Hauteur d\'eau = volume ÷ aire de la base.', aide: 'Chaque question réussie verse 2 L. Choisis le bac, puis ses habitants.',
  fiches: {'5eme_ch8_exercice3.html': 12, '5eme_ch15_exercice1.html': 39},
  images: /*PLANCHE*/{"pot":[2,2,79,260],"enfant":[83,2,227,260],"lampe":[312,2,102,200],"fauteuil":[416,2,192,190],"seau":[610,2,115,150],"plante":[727,2,80,130],"planteb":[809,2,89,130],"alga":[900,2,97,124],"algb":[2,264,97,124],"radio":[101,264,143,120],"herbe":[246,264,90,110],"livres":[338,264,143,110],"globe":[483,264,103,100],"falg":[588,264,78,100],"rouge":[668,264,117,92],"vert":[787,264,119,84],"rocb":[2,390,134,84],"corail":[138,390,92,80],"roca":[232,390,141,80],"bleu":[375,390,132,74],"froc":[509,390,124,70],"orange":[635,390,123,66],"rose":[760,390,102,60],"bulleb":[864,390,40,40],"bulle":[906,390,24,24]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, s20 = .342, c20 = .94, s17 = .292, c17 = .956;
    const POI = [['rose', 'Poisson rose', 3, 8], ['orange', 'Poisson orange', 5, 10], ['bleu', 'Poisson bleu', 8, 11], ['vert', 'Poisson vert', 10, 12], ['rouge', 'Poisson rouge', 12, 13], ['globe', 'Poisson-globe', 20, 14]];
    const DEC = [['alga', 'Algue verte', 17], ['algb', 'Algue rose', 16], ['herbe', 'Herbe', 13], ['corail', 'Corail', 9], ['roca', 'Rocher plat', 8], ['rocb', 'Rocher haut', 10]];
    if (!M.p) Object.assign(M, {forme: 0, L: 30, l: 20, r: 15, auto: 1, u: 0, p: [1], d: [{k: 0, x: -.6, z: .6}, {k: 4, x: .55, z: .5}], geant: 0, nuit: 0, lib: 0, G: {L: 100, l: 100, r: 60, v: 1000}});
    const nf = (x, d) => { const [a, b] = MEL5.n(x, d).split(','); return a.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (b ? ',' + b : ''); };
    const egal = (x, d) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6 ? '=' : '≈';
    const litres = () => M.geant ? M.G.v : S.fini && M.lib ? M.lib : 9 + 2 * S.n, D = () => M.geant ? M.G : M, HM = () => M.geant ? 120 : 60;
    const aire = () => { const d = D(); return M.forme === 1 ? Math.PI * d.r * d.r : d.L * d.l / (M.forme === 2 ? 2 : 1); }, pris = () => M.p.reduce((a, k) => a + POI[k][2], 0);
    let vu = litres(), verse = null, aff = null, onglet = 0, choisi = M.d.length - 1, tient = -1, mot = '', bulles = [], gouttes = 0;

    function auto() { if (M.auto && !M.geant) for (const [L, l] of [[30, 20], [40, 20], [40, 30], [50, 30], [60, 30], [60, 40], [80, 40]]) { M.L = L; M.l = l; M.r = L / 2; if (M.r % 5) M.r = Math.round(M.r / 5) * 5; if (litres() * 1000 / aire() < 42) break; } }
    /* ── textes ── */
    function dit() {
      const d = D(), V = litres(), A = aire(), h = V * 1000 / A, e = [10, 10, 1, 100][M.u], ul = ['dm', 'dm', 'cm', 'm'][M.u], da = [2, 2, 0, 4][M.u], dh = [2, 2, 1, 3][M.u], v = V * [1, 1, 1000, .001][M.u], a = A / e / e, ron = M.forme === 1;
      const ba = ron ? `π × ${nf(d.r / e, 2)}²` : `${nf(d.L / e, 1)} × ${nf(d.l / e, 1)}${M.forme === 2 ? ' ÷ 2' : ''}`, vt = M.u ? nf(v, 3) + ' ' + ['', 'dm³', 'cm³', 'm³'][M.u] : `${nf(V)} L (soit ${nf(V)} dm³)`;
      let t = `Volume d'eau : <b>${vt}</b>. Aire de la base : ${ba} ${ron ? '≈' : egal(a, 4)} ${nf(a, da)} ${ul}². Hauteur : ${nf(v, 3)} ÷ ${nf(a, da)} ${ron ? '≈' : egal(h / e, dh)} <b>${nf(h / e, dh)}\u00a0${ul}</b>.`;
      if (h > HM() + .01) t += ` Le bac déborde : il contient ${nf(Math.floor(A * HM() / 1000))} L au plus.`;
      S.dis((mot ? mot + '<br>' : '') + t);
    }
    /* ── boutons ── */
    const bas = document.querySelector('.t5-rang'), barre = document.createElement('div'); barre.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem'; bas.before(barre); document.head.append(Object.assign(document.createElement('style'), {textContent: '@media(max-width:700px){.t5-bas button{padding:.45rem .6rem}}'}));
    const change = f => { const av = litres() / aire(); f(); M.auto = 0; const ap = litres() / aire(); mot = Math.abs(av - ap) < 1e-9 ? '' : ap > av ? 'Base plus petite, même volume : l\'eau monte.' : 'Base plus grande, même volume : l\'eau descend.'; S.garde(); dit(); };
    function appuie(t, on, f) { const b = S.bouton(t, f); b.setAttribute('aria-pressed', on); return b; }
    function panneau(garde) {
      const pos = garde ? [...bas.children].indexOf(document.activeElement) : -1; bas.textContent = '';
      if (!barre.firstChild || barre.children.length !== 4) ['Bac', 'Poissons', 'Décor', 'Unité'].forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { onglet = i; mot = ''; panneau(); dit(); }; barre.append(b); });
      [...barre.children].forEach((b, i) => { b.className = i === onglet ? 't5-fort' : ''; b.setAttribute('aria-current', i === onglet); });
      const d = D(), g = M.geant ? 2 : 1;
      if (onglet === 0) {
        ['Pavé droit', 'Cylindre', 'Prisme droit'].forEach((t, i) => appuie(t, M.forme === i, () => { change(() => { M.forme = i; }); panneau(1); }));
        if (M.forme === 1) S.regle(v => `Rayon : ${v} cm`, 10 * g, 40 * g, 5, d.r, v => change(() => { d.r = v; }));
        else { S.regle(v => `Longueur : ${v} cm`, 20 * g, 100 * g, 10, d.L, v => change(() => { d.L = v; })); S.regle(v => `Largeur : ${v} cm`, 20 * g, 50 * g, 10, d.l, v => change(() => { d.l = v; })); }
        if (S.fini) {
          S.regle(v => `Volume : ${nf(v)} L`, M.geant ? 50 : 1, M.geant ? 1500 : 300, M.geant ? 50 : 1, litres(), v => { mot = ''; if (M.geant) M.G.v = v; else M.lib = v; if (M.geant && v === 1000) mot = '1 000 L, c\'est exactement 1 m³.'; S.garde(); dit(); });
          appuie('Bac géant', !!M.geant, () => { M.geant = +!M.geant; vu = 0; aff = null; mot = M.geant && M.G.v === 1000 ? '1 000 L, c\'est exactement 1 m³.' : ''; S.garde(); panneau(1); dit(); });
          appuie('Lumières de nuit', !!M.nuit, b => { M.nuit = +!M.nuit; b.setAttribute('aria-pressed', !!M.nuit); S.garde(); });
        }
      } else if (onglet === 1) {
        POI.forEach(([, t, v], i) => { const b = S.bouton(`${t} : ${v} L`, () => { M.p.push(i); S.garde(); reste(); panneau(1); dit(); }); b.disabled = pris() + v > litres() || M.p.length > 39; });
        const b = S.bouton('Rendre le dernier', () => { M.p.pop(); S.garde(); reste(); panneau(1); dit(); }); b.disabled = !M.p.length; reste(); dit();
      } else if (onglet === 2) {
        DEC.forEach(([, t], i) => { S.bouton(t, () => { M.d.push({k: i, x: Math.random() * 1.6 - .8, z: .3 + Math.random() * .5}); choisi = M.d.length - 1; S.garde(); panneau(1); }).disabled = M.d.length > 15; });
        if (M.d[choisi]) { S.regle('Place du décor choisi', -1, 1, .05, M.d[choisi].x, v => { M.d[choisi].x = v; S.garde(); }); S.bouton('Retirer', () => { M.d.splice(choisi, 1); choisi = M.d.length - 1; S.garde(); panneau(1); }); }
      } else ['L', 'dm³', 'cm³', 'm³'].forEach((t, i) => appuie('Calculer en ' + t, M.u === i, () => { M.u = i; S.garde(); panneau(1); dit(); }));
      if (pos >= 0 && bas.children[pos]) { const e = bas.children[pos]; (e.querySelector('input') || e).focus({preventScroll: true}); }
    }
    function reste() { const r = litres() - pris(); mot = `Tes poissons demandent ${pris()} L. ` + (r < 0 ? 'Il n\'y a plus assez d\'eau pour tous.' : `Il reste ${nf(r)} L pour d'autres.`); }

    /* ── la vue : x vers la droite, y vers le haut, z vers le fond, en centimètres, centrés sur le fond du bac ── */
    let k = 2.9, cx = 0, cy = 236; const P = (x, y, z) => [cx + k * (x * c20 + z * s20), cy - k * (y * c17 + (z * c20 - x * s20) * s17)];
    const base = d => M.forme === 1 ? Array.from({length: 48}, (_, i) => [d.r * Math.cos(i * Math.PI / 24), d.r * Math.sin(i * Math.PI / 24)]) : M.forme === 2 ? [[-d.L / 2, -d.l / 2], [d.L / 2, -d.l / 2], [d.L / 2, d.l / 2]] : [[-d.L / 2, -d.l / 2], [d.L / 2, -d.l / 2], [d.L / 2, d.l / 2], [-d.L / 2, d.l / 2]];
    const bord = (d, z) => M.forme === 1 ? [-Math.sqrt(Math.max(0, d.r ** 2 - z ** 2)), Math.sqrt(Math.max(0, d.r ** 2 - z ** 2))] : M.forme === 2 ? [-d.L / 2 + d.L * (z + d.l / 2) / d.l, d.L / 2] : [-d.L / 2, d.L / 2];
    const zmax = d => M.forme === 1 ? d.r : d.l / 2;
    function enveloppe(p) { p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = q => { const h = []; for (const a of q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (a[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (a[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(a); } h.pop(); return h; }; return f(p).concat(f(p.reverse())); }
    const trace = (p, ouvert) => { const c = S.c; c.beginPath(); p.forEach((a, i) => i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); if (!ouvert) c.closePath(); };
    const ou = o => { const d = D(), zm = zmax(d), z = mel(-zm, M.forme === 2 ? zm * .3 : zm, o.z) * .8, b = bord(d, z), m = 3; return [mel(b[0] + m, b[1] - m, (o.x + 1) / 2), z]; };

    /* ── les poissons ── */
    let banc = [];
    function nage(dt, h) {
      const d = D(), zm = zmax(d), g = M.geant ? 1.7 : 1; while (banc.length < M.p.length) banc.push({x: Math.random() - .5, y: .3 + Math.random() * .5, z: Math.random(), s: Math.random() < .5 ? -1 : 1, v: .7 + Math.random() * .7, f: Math.random() * 9}); banc.length = M.p.length;
      banc.forEach((b, i) => {
        const t = POI[M.p[i]][3] * g, e = Math.min(1, h * .8 / (t * .75)), z = mel(-zm * .75, M.forme === 2 ? -zm * .1 : zm * .6, b.z), q = bord(d, z), m = t * e * .55 + 1, a = q[0] + m, c = q[1] - m;
        b.pz = z; b.e = e; b.t = t; b.x = b.px === undefined ? mel(a, c, b.x + .5) : b.x; b.px = 1; b.x += b.s * b.v * 9 * dt * g; if (b.x > c) { b.x = Math.max(a, c); b.s = -1; } if (b.x < a) { b.x = Math.min(a, c); b.s = 1; } b.sx = borne((b.sx || b.s) + b.s * dt * 5, -1, 1); b.f += dt;
        b.h = borne(h * b.y + Math.sin(b.f * 1.3) * 1.2, t * e * .42, h - t * e * .42);
      });
    }
    function dehors(t) {
      const c = S.c, L = S.L, g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#f6d9b8'); g.addColorStop(1, '#fbeedb'); c.fillStyle = g; c.fillRect(0, 0, L, 200);
      c.fillStyle = 'rgba(205,150,100,.13)'; for (let x = (L / 2) % 56; x < L; x += 56) c.fillRect(x, 0, 28, 180);
      const cadre = (x, y, l, h, a) => { c.fillStyle = 'rgba(90,50,20,.18)'; c.fillRect(x + 4, y + 5, l, h); c.fillStyle = '#a9743f'; c.fillRect(x, y, l, h); c.fillStyle = '#c98f55'; c.fillRect(x, y, l, 4); c.fillStyle = '#5cb6cf'; c.fillRect(x + 8, y + 8, l - 16, h - 16); c.save(); c.beginPath(); c.rect(x + 8, y + 8, l - 16, h - 16); c.clip(); a(x + l / 2, y + h - 8); c.restore(); };
      const geant = M.geant;
      if (!S.etroit) { cadre(176, 30, 120, 92, (x, y) => { S.img('falg', x - 28, y, {h: 62}); S.img('froc', x + 26, y, {h: 34}); S.img('bleu', x + 8, y - 34, {h: 26}); }); cadre(L - 176, 26, 112, 84, (x, y) => { S.img('froc', x - 22, y, {h: 40}); S.img('falg', x + 34, y, {h: 52}); S.img('orange', x - 8, y - 42, {h: 22, miroir: 1}); }); }
      const b = c.createLinearGradient(0, 178, 0, 284); if (geant) { b.addColorStop(0, '#b98a5c'); b.addColorStop(1, '#d6a976'); } else { b.addColorStop(0, '#c99764'); b.addColorStop(1, '#e3b680'); }
      c.fillStyle = b; c.fillRect(0, 180, L, 120); c.fillStyle = '#fff6e8'; c.fillRect(0, geant ? 166 : 176, L, geant ? 14 : 4); c.fillStyle = 'rgba(90,50,20,.16)'; c.fillRect(0, 180, L, 5);
      c.strokeStyle = 'rgba(120,70,30,.22)'; c.lineWidth = 1.5; [206, 238, 276].forEach((y, i) => { trace([[0, y], [L, y]], 1); c.stroke(); for (let x = 60 + i * 97; x < L; x += 290) { trace([[x, y], [x + (x - L / 2) * .03, y + [32, 38, 30][i]]], 1); c.stroke(); } });
      if (!geant) { c.fillStyle = '#b07a45'; c.fillRect(0, 288, L, 12); c.fillStyle = '#f0cb9b'; c.fillRect(0, 286, L, 3); }
      const pose = (n, x, y, h) => { const w = S.taille(n)[0] / S.taille(n)[1] * h; c.fillStyle = 'rgba(70,35,10,.2)'; c.beginPath(); c.ellipse(x + 3, y - h * .04, w * .52, h * .07 + 3, 0, 0, 7); c.fill(); S.img(n, x, y, {h}); };
      if (!S.etroit) { if (geant) { pose('pot', 120, 246, 190); pose('fauteuil', L - 84, 262, 132); pose('enfant', L - 232, 266, 172); } else { pose('lampe', 90, 234, 160); pose('livres', 190, 246, 52); pose('plante', L - 212, 240, 76); pose('radio', L - 118, 256, 74); } }
      else if (!geant) { if (aff && aff.g < 300 && D().L < 90) pose('planteb', L - 36, 214, 58); }
      if (M.nuit) { c.fillStyle = 'rgba(14,18,58,.72)'; c.fillRect(0, 0, L, 300); const q = c.createRadialGradient(cx, 170, 20, cx, 170, 330); q.addColorStop(0, 'rgba(90,210,255,.5)'); q.addColorStop(1, 'rgba(90,210,255,0)'); c.fillStyle = q; c.fillRect(0, 0, L, 300); }
    }
    auto(); panneau(); dit();

    return {
      reussite(n, av) { const a = vu; auto(); aff = aff && M.auto ? null : aff; if (n > av && !M.geant && !(S.fini && M.lib)) verse = {t: 0, a, b: litres()}; else vu = litres(); mot = ''; panneau(1); dit(); },
      touche(q, x, y) {
        if (q === 'haut') { if (tient >= 0) S.garde(); tient = -1; return; }
        if (q === 'glisse' && tient >= 0) { const o = M.d[tient], [px, pz] = ou(o), d = D(), b = bord(d, pz), a = P(b[0] + 3, 0, pz)[0], e = P(b[1] - 3, 0, pz)[0]; o.x = borne((x - a) / Math.max(1, e - a) * 2 - 1, -1, 1); o.z = borne(o.z - (y - o.y0) / (k * zmax(d) * 2 * c20 * s17 * .8), 0, 1); o.y0 = y; return true; }
        for (let i = M.d.length - 1; i >= 0; i--) { const [px, pz] = ou(M.d[i]), p = P(px, 0, pz), h = DEC[M.d[i].k][2] * k * (M.geant ? 1.7 : 1); if (Math.abs(x - p[0]) < Math.max(18, h * .45) && y < p[1] + 8 && y > p[1] - Math.max(30, h)) { if (q === 'bas') { tient = choisi = i; M.d[i].y0 = y; if (onglet === 2) panneau(1); } return true; } }
      },
      dessine(t, dt) {
        const c = S.c, d = D(), hm = HM(), A = aire();
        k = M.geant ? 1.45 : 2.9; cx = S.L / 2 + (S.etroit ? 24 : 0);
        if (verse) { verse.t += dt; const f = borne((verse.t - .7) / 1.2, 0, 1); vu = mel(verse.a, verse.b, S.calme ? 1 : f); if (verse.t > 2.5 || S.calme) { vu = litres(); verse = null; } } else vu = S.calme || Math.abs(vu - litres()) < .05 ? litres() : vu + (litres() - vu) * Math.min(1, dt * 6);
        const hv = Math.min(hm, vu * 1000 / A); if (!aff) aff = {h: M.geant ? 0 : hv}; aff.h = S.calme || Math.abs(aff.h - hv) < .03 ? hv : aff.h + (hv - aff.h) * Math.min(1, dt * 5);
        const h = aff.h, B = base(d), bas3 = B.map(p => P(p[0], 0, p[1])), eau = B.map(p => P(p[0], h, p[1])), haut = B.map(p => P(p[0], hm, p[1])), xs = bas3.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs); aff.g = x1;
        dehors(t);
        /* ombre, fond de sable, arêtes cachées */
        c.fillStyle = 'rgba(70,35,10,.22)'; trace(bas3.map(p => [p[0] + 7, p[1] + 5])); c.fill(); c.fillStyle = M.nuit ? '#b9b08c' : '#efe2b4'; trace(bas3); c.fill();
        c.fillStyle = 'rgba(235,250,255,.22)'; trace(enveloppe(bas3.concat(haut))); c.fill();
        c.strokeStyle = 'rgba(60,105,130,.5)'; c.lineWidth = 1.3; c.setLineDash([5, 4]); if (M.forme === 0) { trace([haut[3], bas3[3], bas3[2]], 1); c.stroke(); trace([bas3[3], bas3[0]], 1); c.stroke(); } else if (M.forme === 2) { trace([bas3[0], bas3[2]], 1); c.stroke(); } else { trace(bas3.slice(0, 25), 1); c.stroke(); } c.setLineDash([]);
        /* l'eau */
        const vol = enveloppe(bas3.concat(eau)), g = c.createLinearGradient(0, Math.min(...eau.map(p => p[1])), 0, cy + 30); g.addColorStop(0, M.nuit ? 'rgba(80,220,255,.62)' : 'rgba(96,200,236,.58)'); g.addColorStop(1, M.nuit ? 'rgba(20,90,200,.6)' : 'rgba(34,128,200,.5)'); c.fillStyle = g; trace(vol); c.fill();
        if (!S.calme || !banc.length || banc.length !== M.p.length) nage(S.calme ? 0 : dt, Math.max(1, h)); else nage(0, Math.max(1, h));
        const f = M.geant ? 1.7 : 1, objets = M.d.map((o, i) => { const [x, z] = ou(o); return {z, f() { const p = P(x, 0, z), H = DEC[o.k][2] * k * f; if (onglet === 2 && i === choisi) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(p[0], p[1], H * .5, H * .16, 0, 0, 7); c.stroke(); } const on = o.k < 3 && !S.calme ? Math.sin(t * 1.2 + i) * .05 : 0; S.img(DEC[o.k][0], p[0], p[1] + 2, {h: H, rot: on}); }}; }).concat(banc.map((b, i) => ({z: b.pz, f() { const p = P(b.x, b.h, b.pz), l = b.t * b.e * k; c.save(); c.translate(p[0], p[1]); c.scale((b.sx < 0 ? -1 : 1) * Math.max(.25, Math.abs(b.sx)), 1); S.img(POI[M.p[i]][0], 0, 0, {l, ay: .5, rot: Math.sin(b.f * 5) * .04}); c.restore(); }})));
        if (!S.calme && Math.random() < dt * 1.6) { const z = (Math.random() - .7) * zmax(d), b = bord(d, z); bulles.push({x: mel(b[0] + 2, b[1] - 2, Math.random()), z, y: 1, r: .7 + Math.random()}); }
        bulles = bulles.filter(b => (b.y += dt * 11 * f) < h - 1 && b.x > bord(d, b.z)[0] && b.x < bord(d, b.z)[1]); bulles.forEach(b => objets.push({z: b.z, f() { const p = P(b.x + Math.sin(b.y * .4) * .6, b.y, b.z); S.img('bulle', p[0], p[1], {h: b.r * 6, ay: .5, a: .75}); }}));
        objets.sort((a, b) => b.z - a.z).forEach(o => o.f());
        c.fillStyle = M.nuit ? 'rgba(20,110,210,.16)' : 'rgba(60,160,215,.16)'; trace(vol); c.fill();
        c.fillStyle = 'rgba(205,244,255,.42)'; trace(eau); c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.8; c.stroke();
        /* le seau */
        if (verse) { const T = verse.t, e = P(0, h, 0), a = borne(T / .5, 0, 1), s = borne((T - 1.9) / .5, 0, 1), y = mel(-70, 44, doux(a)) - 130 * doux(s), co = borne((T - .6) / .2, 0, 1) * (1 - borne((T - 1.75) / .15, 0, 1)), bx = e[0] + 46; if (co) { c.fillStyle = 'rgba(130,215,245,.85)'; c.beginPath(); c.moveTo(bx - 34, y - 2); c.quadraticCurveTo(e[0] - 6, y + 6, e[0] - 5, e[1]); c.lineTo(e[0] + 7, e[1]); c.quadraticCurveTo(e[0] + 8, y + 22, bx - 25, y + 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const q = (T * 1.5 + i * .5) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(e[0] + 1, e[1], 8 + q * 26, (8 + q * 26) * .3, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; } S.img('seau', bx, y, {h: 62, ay: .5, rot: -1.25 * doux(borne((T - .35) / .3, 0, 1)) }); }
        /* débordement */
        if (litres() * 1000 / A > hm + .01) { c.strokeStyle = 'rgba(90,190,235,.8)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const q = P(mel(-.4, .42, i / 3) * (M.forme === 1 ? d.r * 1.2 : d.L), hm, M.forme === 1 ? -d.r * .8 : -d.l / 2), r = S.calme ? .6 : (t * .5 + i * .37) % 1; trace([[q[0], q[1] + r * hm * k * .6], [q[0], q[1] + Math.min(1, r + .3) * hm * k * .8]], 1); c.stroke(); } }
        /* le verre */
        c.save(); trace(enveloppe(bas3.concat(haut))); c.clip(); const w = x1 - x0; c.fillStyle = 'rgba(255,255,255,.15)'; [[.1, .07], [.2, .03]].forEach(([a, l]) => { trace([[x0 + w * a + 34, 0], [x0 + w * (a + l) + 34, 0], [x0 + w * (a + l) - 30, 300], [x0 + w * a - 30, 300]]); c.fill(); });
        if (M.forme === 1) { const q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgba(20,70,110,.25)'); q.addColorStop(.16, 'rgba(255,255,255,.1)'); q.addColorStop(.8, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(20,70,110,.28)'); c.fillStyle = q; c.fillRect(x0, 0, w, 300); } else { c.fillStyle = 'rgba(20,70,110,.1)'; trace([bas3[1], bas3[2], haut[2], haut[1]]); c.fill(); } c.restore();
        c.strokeStyle = M.nuit ? 'rgba(190,240,255,.95)' : 'rgba(70,120,145,.85)'; c.lineWidth = 2.2; c.lineJoin = 'round'; if (M.forme === 1) { trace(bas3.slice(24).concat([bas3[0]]), 1); c.stroke(); const a = B.map((p, i) => i).sort((a, b) => xs[a] - xs[b]); [a[0], a[47]].forEach(i => { trace([bas3[i], haut[i]], 1); c.stroke(); }); } else { trace([bas3[0], bas3[1], bas3[2]], 1); c.stroke(); [0, 1, 2].forEach(i => { trace([bas3[i], haut[i]], 1); c.stroke(); }); } c.lineWidth = 3; trace(haut); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.stroke();
        /* la règle graduée */
        const i0 = xs.indexOf(x0), ry = bas3[i0][1], lr = S.etroit ? 36 : 28, rx = x0 - lr - 8, pas = k * c17; c.fillStyle = 'rgba(70,35,10,.2)'; c.fillRect(rx + 3, ry - hm * pas - 7, lr, hm * pas + 12); c.fillStyle = '#ffe9a8'; c.beginPath(); c.roundRect(rx, ry - hm * pas - 9, lr, hm * pas + 12, 4); c.fill(); c.strokeStyle = '#a87a2c'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = '#5d4214';
        for (let v = 0; v <= hm; v += M.geant ? 5 : 2) { const g = v % (M.geant ? 20 : 10) === 0, y = ry - v * pas; c.lineWidth = g ? 1.6 : 1; trace([[rx + lr, y], [rx + lr - (g ? 9 : 5), y]], 1); c.stroke(); if (g && v) S.txt(v, rx + 2, y, {t: 13, c: '#5d4214', al: 'left'}); }
        const yh = ry - h * pas; c.strokeStyle = '#d3303f'; c.lineWidth = 2; trace([[rx - 3, yh], [x0 + 5, yh]], 1); c.stroke(); const ser = rx < S.px(82); S.txt(nf(h, 1) + ' cm', ser ? x0 + 16 : rx - 12, yh, {t: 15, al: ser ? 'left' : 'right', c: '#b3202f', fond: '#fff'});
        /* dimensions de la base */
        const no = {t: 14, fond: 'rgba(255,255,255,.86)'}; if (M.forme === 1) { const o = P(0, 0, 0), e = P(d.r * .94, 0, -d.r * .34); c.strokeStyle = '#d3303f'; c.lineWidth = 2; trace([o, e], 1); c.stroke(); c.fillStyle = '#d3303f'; c.beginPath(); c.arc(o[0], o[1], 3, 0, 7); c.fill(); S.txt('rayon ' + d.r + ' cm', x1 + 54, cy + 12, no); } else { const a = P(0, 0, -d.l / 2), b = P(d.L / 2, 0, 0); S.txt(d.L + ' cm', a[0], Math.min(287, a[1] + 15), no); S.txt(d.l + ' cm', b[0] + 34, b[1] + 3, no); }
        return !S.calme || Math.abs(aff.h - hv) > .03 || vu !== litres();
      }
    };
  }
});
