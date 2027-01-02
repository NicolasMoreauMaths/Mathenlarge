/* Le vitrail — Angles et parallélisme (5e). Lien : des barres de plomb parallèles coupées par des sécantes ; les angles égaux prennent la même couleur, en cascade, avec la raison.
   Chaque question réussie donne une couleur de verre ou une barre. Chapitre fini : le soleil se déplace, le fond se colore aussi, chaque rosace s'enrichit.
   Textures : castle_wall_slates et marble_01 (polyhaven.com, CC0). */
MEL5({
  nom: 'vitrail', titre: 'Le vitrail', retour: 'Retourner au vitrail',
  lien: 'Les barres de plomb horizontales sont parallèles et une sécante les coupe : colorie un angle, tous les angles égaux prennent la même couleur.', aide: 'Chaque question réussie te donne une couleur de verre ou une barre.',
  fiches: {'5eme_ch17_exercice1.html': 10},
  images: /*PLANCHE*/{"mur":[2,2,400,400],"sol":[404,2,400,400]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, RAD = Math.PI / 180;
    const COUL = [['Bleu', '#2f6fe0', 0], ['Rouge', '#dc3a34', 1], ['Jaune', '#f4bb1c', 3], ['Vert', '#2aa35f', 5], ['Violet', '#9150d6', 6], ['Orange', '#f07c22', 8], ['Turquoise', '#16b3b6', 9]];
    const GAIN = {1: 'le verre rouge', 2: 'une barre qui pivote', 3: 'le verre jaune', 4: 'une deuxième sécante', 5: 'le verre vert', 6: 'le verre violet', 7: 'une troisième barre', 8: 'le verre orange', 9: 'le verre turquoise', 10: 'le soleil qui se déplace et le fond à colorier'};
    if (!M.t) Object.assign(M, {t: [62, 118], d: 0, c: 0, g: {}, p: {}, f: {}, h: 10, act: [0, 0], n: 0});      // t : sécantes, d : pivot de la dernière barre, g : couleurs, p : couleurs de la barre qui a pivoté, f : fond
    let P1 = null, P2 = null, clair0 = null, file = [], etape = null, pousse = {}, tient = null, B = {}, tourN = 0, tilt = M.d, V = null, mur = null, sol = null, avis = '';
    const nb = () => S.n >= 7 ? 3 : 2, ns = () => S.n >= 4 ? 2 : 1, der = () => nb() - 1, cle = (s, b, j) => s + '' + b + j, para = () => M.d === 0, table = b => !para() && b === der() ? M.p : M.g;
    const coul = (s, b, j) => table(b)[cle(s, b, j)], mes = (s, b, j) => { const a = M.t[s] - (b === der() ? M.d : 0); return j % 2 ? 180 - a : a; };

    /* ── La géométrie, autour du centre de la vitre ── */
    const R = () => nb() === 3 ? 24 : 33, yb = b => nb() === 3 ? [-50, 2, 54][b] : [-36, 46][b], YM = 3, x0 = s => ns() === 2 ? (s ? 80 : -80) : 0, A = () => S.etroit ? 196 : 205;
    const dirS = s => [Math.cos(M.t[s] * RAD), -Math.sin(M.t[s] * RAD)], dirB = b => { const d = b === der() ? tilt : 0; return [Math.cos(d * RAD), -Math.sin(d * RAD)]; };
    function inter(s, b) { const u = dirS(s), v = dirB(b), dx = -x0(s), dy = yb(b) - YM, q = u[0] * v[1] - u[1] * v[0], k = (dx * v[1] - dy * v[0]) / q; return [x0(s) + k * u[0], YM + k * u[1]]; }
    const debut = (s, b, j) => { const f = b === der() ? tilt : 0; return [f, M.t[s], f + 180, M.t[s] + 180, f + 360].slice(j, j + 2); };
    const contour = c => { const a = A(); c.beginPath(); c.moveTo(-a, 94); c.lineTo(-a, -34); c.bezierCurveTo(-a, -76, -a * .55, -97, 0, -97); c.bezierCurveTo(a * .55, -97, a, -76, a, -34); c.lineTo(a, 94); c.closePath(); };
    const centre = () => [S.L / 2, 108];

    /* ── La cascade : chaque angle transmet sa couleur, avec la raison ── */
    function colorie(s, b, j, k) {
      const op = (j + 2) % 4, suite = []; M.act = [s, j % 2]; etape = null; avis = ''; file = [];
      const met = (b2, j2, de, r) => suite.push({s, b: b2, j: j2, de, r, k});
      met(b, j, null, ''); met(b, op, [b, j], 'opposés par le sommet');
      if (para()) for (const w of [...Array(nb()).keys()].filter(w => w !== b).sort((p, q) => Math.abs(p - b) - Math.abs(q - b))) { const bas = w > b, i = (j >= 2) === bas ? j : op; met(w, (i + 2) % 4, [b, i], 'alternes-internes'); met(w, i, [b, i], 'correspondants'); }
      else if (b !== der()) for (let w = 0; w < der(); w++) if (w !== b) { const i = (j >= 2) === (w > b) ? j : op; met(w, (i + 2) % 4, [b, i], 'alternes-internes'); met(w, i, [b, i], 'correspondants'); }
      if (S.calme) { suite.forEach(e => { table(e.b)[cle(s, e.b, e.j)] = k; }); fin(s, b, j); } else { file = suite; file.fin = [s, b, j]; } M.n++; S.garde(); if (file.length) dit(); S.reveille();
    }
    function fin(s, b, j) {
      const m = mes(s, b, j); avis = para() ? `Ces ${nb() * 2} angles mesurent tous <b>${m}°</b> : ils sont égaux deux à deux, opposés par le sommet, alternes-internes ou correspondants entre barres parallèles.` : b === der() ? `Cette barre n'est plus parallèle aux autres : la couleur passe seulement à l'angle opposé par le sommet. Les deux mesurent <b>${m}°</b>.`
        : `La couleur ne passe pas à la barre qui a pivoté : elle n'est plus parallèle, et ses angles mesurent ${mes(s, der(), j)}° au lieu de ${m}°.`; S.garde(); dit();
    }
    function dit() {
      if (!S.n && !M.n) return; if (avis) return S.dis(avis);
      const [s, p] = M.act; S.dis(para() ? `Les barres sont parallèles. Autour de ${ns() === 2 ? (s ? 'la sécante de droite' : 'la sécante de gauche') : 'la sécante'}, ${mes(s, 0, 0) === 90 ? 'tous les angles mesurent 90°' : `on lit partout les deux mêmes mesures : ${mes(s, 0, 0)}° et ${mes(s, 0, 1)}°`}.` + (S.n < 10 && GAIN[S.n + 1] ? ` Prochaine réussite : ${GAIN[S.n + 1]}.` : '')
        : `La barre du bas n'est plus parallèle aux autres : deux angles alternes-internes mesurent maintenant <b>${mes(s, 0, 2 + p)}°</b> et <b>${mes(s, der(), p)}°</b>. Les couleurs se séparent.`);
    }
    function prochain() { const s = Math.floor(tourN / 2) % ns(), p = tourN % 2; tourN++; colorie(s, 0, p, M.c); }
    const penche = (s, v) => { M.t[s] = v; M.act[0] = s; avis = ''; S.garde(); dit(); }, pivote = v => { const av = para(); M.d = v; if (av && v) M.p = {}; avis = ''; S.garde(); dit(); };
    function boutons() {
      if (!B.c) {
        B.c = COUL.map((k, i) => { const b = S.bouton(k[0], () => { M.c = i; S.garde(); boutons(); }); const p = document.createElement('span'); p.style.cssText = `display:inline-block;width:1.05em;height:1.05em;border-radius:50%;background:${k[1]};vertical-align:-.17em;margin-right:.4em;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)`; b.prepend(p); return b; });
        B.suiv = S.bouton('Colorier un angle', prochain, 1);
        B.s0 = S.regle(v => (ns() === 2 ? 'Sécante de gauche : ' : 'Sécante : ') + v + '°', 50, 130, 1, M.t[0], v => penche(0, v)); B.s1 = S.regle(v => `Sécante de droite : ${v}°`, 50, 130, 1, M.t[1], v => penche(1, v)); B.d = S.regle(v => `Barre du bas : ${v ? (v > 0 ? '+' : '−') + Math.abs(v) + '°' : 'parallèle'}`, -7, 7, 1, M.d, pivote);
      }
      if (S.fini && !B.h) { B.h = S.regle(v => `Soleil : ${v} h`, 8, 18, .5, M.h, v => { M.h = v; S.garde(); }); B.h.redit = null; B.h.champ.addEventListener('input', () => hh()); const hh = () => { B.h.firstChild.textContent = `Soleil : ${Math.floor(M.h)} h${M.h % 1 ? ' 30' : ''}`; }; hh(); B.fond = S.bouton('Colorier un morceau du fond', () => { const L = morceaux(); M.k = ((M.k == null ? -1 : M.k) + 1) % L.length; M.f[L[M.k].cle] = M.c; pousse['f' + L[M.k].cle] = 0; S.garde(); }); B.eff = S.bouton('Tout effacer', () => { M.g = {}; M.p = {}; M.f = {}; avis = ''; file = []; etape = null; S.garde(); dit(); }); }
      B.c.forEach((b, i) => { b.hidden = S.n < COUL[i][2]; b.setAttribute('aria-pressed', M.c === i); }); B.s1.style.display = ns() === 2 ? '' : 'none'; B.d.style.display = S.n >= 2 ? '' : 'none'; B.s0.redit(); [B.s0, B.s1].forEach((b, i) => b.champ.value = M.t[i]); B.s0.redit(); B.s1.redit(); B.d.champ.value = M.d; B.d.redit();
    }

    /* les morceaux de verre du fond : la vitre découpée par toutes les barres */
    function morceaux() {
      const a = A(), P = [[-a, 94], [-a, -34]]; for (let i = 1; i < 24; i++) { const u = i / 24, q = u < .5 ? [[-a, -34], [-a, -76], [-a * .55, -97], [0, -97]] : [[0, -97], [a * .55, -97], [a, -76], [a, -34]], v = (u * 2) % 1, w = 1 - v; P.push([0, 1].map(k => w * w * w * q[0][k] + 3 * w * w * v * q[1][k] + 3 * w * v * v * q[2][k] + v * v * v * q[3][k])); } P.push([a, -34], [a, 94]);
      let L = [{p: P, cle: ''}]; const D = []; for (let b = 0; b < nb(); b++) D.push([0, yb(b), ...dirB(b)]); for (let s = 0; s < ns(); s++) D.push([x0(s), YM, ...dirS(s)]);
      for (const [x, y, u, v] of D) { const N = []; for (const m of L) for (const e of [1, -1]) { const o = [], f = p => e * ((p[0] - x) * v - (p[1] - y) * u); m.p.forEach((p, i) => { const q = m.p[(i + 1) % m.p.length], a1 = f(p), a2 = f(q); if (a1 >= 0) o.push(p); if (a1 * a2 < 0) { const k = a1 / (a1 - a2); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); if (o.length > 2) N.push({p: o, cle: m.cle + (e > 0 ? 'a' : 'b')}); } L = N; } return L;
    }
    const dans = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
    const poignees = () => { const L = []; for (let s = 0; s < ns(); s++) { const u = dirS(s); L.push({sec: s, x: x0(s) + (YM - 89) * u[0] / u[1] * -1, y: 89}); } if (S.n >= 2) { const v = dirB(der()), x = A() - 13; L.push({barre: 1, x: x * v[0], y: yb(der()) + x * v[1]}); } return L; };
    function sous(px, py) {                                    // ce que touche l'élève
      const [cx, cy] = centre(), x = px - cx, y = py - cy; if (Math.abs(x) > A() + 12 || y > 104 || y < -99) return null; const g = poignees().find(p => Math.hypot(x - p.x, y - p.y) < 14); if (g) return g;
      for (let s = 0; s < ns(); s++) for (let b = 0; b < nb(); b++) { const p = inter(s, b), r = Math.hypot(x - p[0], y - p[1]); if (r < R() + 2 && r > 3) { let a = Math.atan2(-(y - p[1]), x - p[0]) / RAD; for (let j = 0; j < 4; j++) { const [u, v] = debut(s, b, j), w = ((a - u) % 360 + 360) % 360; if (w < v - u) return {s, b, j}; } } }
      for (let s = 0; s < ns(); s++) { const u = dirS(s), d = Math.abs((x - x0(s)) * u[1] - (y - YM) * u[0]); if (d < 13 && Math.abs(y - YM) > 20) return {sec: s}; }
      if (S.n >= 2) { const v = dirB(der()), d = Math.abs(x * v[1] - (y - yb(der())) * v[0]); if (d < 13 && Math.abs(x) > 40) return {barre: 1}; }
      if (S.fini) { const m = morceaux().find(m => dans(m.p, x, y)); if (m) return {fond: m.cle}; } return null;
    }

    /* ── Le verre et le plomb, dessinés à part : la vitre sert aussi à la lumière au sol ── */
    const toile = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t; }, melC = (a, b, f) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * f)).join()})`; };
    const PALE = ['#dbe8f2', '#ece8d6', '#e2ecdd', '#eadfe6', '#d9e6e6', '#f2ead9'];
    function verre(c, dt) {
      let b = false; const a = A(); c.save(); contour(c); c.clip();
      morceaux().forEach(m => { let h = 0; for (const l of m.cle) h = h * 3 + (l === 'a' ? 1 : 2); const k = M.f[m.cle], q = 'f' + m.cle; c.beginPath(); m.p.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); let f = 1; if (pousse[q] != null) { f = pousse[q] = Math.min(1, pousse[q] + dt / .5); b = true; if (f >= 1) delete pousse[q]; } c.fillStyle = k != null ? melC(PALE[h % 6], COUL[k][1], .78 * f) : PALE[h % 6]; c.fill(); });
      c.strokeStyle = 'rgba(60,62,80,.4)'; c.lineWidth = 1.1; for (let x = -a - 200; x < a + 200; x += 34) { c.beginPath(); c.moveTo(x, 100); c.lineTo(x + 130, -100); c.moveTo(x, -100); c.lineTo(x + 130, 100); c.stroke(); }
      const g = c.createRadialGradient(0, -20, 20, 0, 0, a * 1.05); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,20,50,.28)'); c.fillStyle = g; c.fillRect(-a, -98, 2 * a, 196);
      const plomb = (x1, y1, x2, y2, l) => { c.lineCap = 'round'; c.strokeStyle = '#1d1f29'; c.lineWidth = l; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(190,196,220,.5)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x1 - 1, y1 - 1); c.lineTo(x2 - 1, y2 - 1); c.stroke(); }, r = R();
      for (let s = 0; s < ns(); s++) for (let k = 0; k < nb(); k++) {      // les rosaces, autour de chaque point d'intersection
        const p = inter(s, k); c.save(); c.translate(...p); for (let j = 0; j < 4; j++) {
          const [u, v] = debut(s, k, j), C = coul(s, k, j), q = cle(s, k, j); let f = 1; if (pousse[q] != null) { f = pousse[q] = Math.min(1, pousse[q] + dt / .45); b = true; if (f >= 1) delete pousse[q]; }
          const part = (r0, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r0, -v * RAD, -u * RAD); c.closePath(); c.fill(); }; part(r, '#f3f0e4'); if (C != null) { const g = c.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, melC(COUL[C][1], '#ffffff', .42)); g.addColorStop(.75, COUL[C][1]); g.addColorStop(1, melC(COUL[C][1], '#101020', .22)); part(Math.max(.1, r * doux(f)), g); }
          if (S.fini) { const m = (u + v) / 2 * RAD; c.fillStyle = C != null ? melC(COUL[C][1], '#ffffff', .55) : '#ffffff'; c.strokeStyle = '#2a2c3a'; c.lineWidth = 1; c.beginPath(); c.ellipse(Math.cos(m) * r * .6, -Math.sin(m) * r * .6, r * .27, Math.min(r * .16, r * .5 * Math.sin((v - u) / 2 * RAD) * .6), -m, 0, 7); c.fill(); c.stroke(); } }
        c.restore();
      }
      for (let k = 0; k < nb(); k++) { const v = dirB(k), y = yb(k); plomb(-a * 1.1 * v[0], y - a * 1.1 * v[1], a * 1.1 * v[0], y + a * 1.1 * v[1], 6.5); } for (let s = 0; s < ns(); s++) { const u = dirS(s); plomb(x0(s) - 220 * u[0], YM - 220 * u[1], x0(s) + 220 * u[0], YM + 220 * u[1], 6.5); }
      for (let s = 0; s < ns(); s++) for (let k = 0; k < nb(); k++) { const p = inter(s, k); c.strokeStyle = '#1d1f29'; c.lineWidth = 4; c.beginPath(); c.arc(...p, r, 0, 7); c.stroke(); c.strokeStyle = 'rgba(190,196,220,.45)'; c.lineWidth = 1; c.beginPath(); c.arc(...p, r + .8, 3.3, 5.2); c.stroke(); }
      c.restore(); return b;
    }
    function lancette(c, x, y, l, h, n) {                      // les petites fenêtres de côté, aux couleurs de l'élève
      const U = [...Object.values(M.g), ...Object.values(M.f)], f = () => { c.beginPath(); c.moveTo(x - l / 2, y); c.lineTo(x - l / 2, y - h * .62); c.quadraticCurveTo(x - l / 2, y - h * .9, x, y - h); c.quadraticCurveTo(x + l / 2, y - h * .9, x + l / 2, y - h * .62); c.lineTo(x + l / 2, y); c.closePath(); };
      f(); c.lineWidth = 17; c.strokeStyle = '#b9a67f'; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#8b7a5b'; c.stroke(); c.save(); f(); c.clip(); const t = l / 3; for (let j = 0; j * t / 2 < h + t; j++) for (let i = 0; i < 5; i++) { const X = x - l / 2 + i * t + (j % 2 ? t / 2 : 0) - t / 2, Y = y - j * t * .75, q = (i * 7 + j * 5 + n) % 4; c.fillStyle = U.length && q < 2 ? melC(PALE[(i + j) % 6], COUL[U[(i * 3 + j * 2 + n) % U.length]][1], .72) : PALE[(i * 2 + j) % 6]; c.beginPath(); c.moveTo(X, Y - t * .75); c.lineTo(X + t / 2, Y); c.lineTo(X, Y + t * .75); c.lineTo(X - t / 2, Y); c.closePath(); c.fill(); c.strokeStyle = '#22242f'; c.lineWidth = 2; c.stroke(); } c.restore(); f(); c.lineWidth = 3; c.strokeStyle = '#1d1f29'; c.stroke();
    }
    const SOL = 214;
    function pierre() {                                       // le mur et le dallage en perspective, calculés une fois
      const k = 1.4, L = S.L, a = S.c; mur = toile(L * k, SOL * k); S.c = mur.getContext('2d'); S.c.scale(k, k); for (let x = 0; x < L; x += 219) S.img('mur', x, 0, {ax: 0, ay: 0, h: 220}); let g = S.c.createRadialGradient(L / 2, 100, 120, L / 2, 100, Math.max(330, L * .62)); g.addColorStop(0, 'rgba(38,30,52,.2)'); g.addColorStop(1, 'rgba(22,18,40,.72)'); S.c.fillStyle = g; S.c.fillRect(0, 0, L, SOL);
      const d = toile(400, 400); S.c = d.getContext('2d'); S.img('sol', 0, 0, {ax: 0, ay: 0, h: 400}); S.c = a; sol = toile(L * k, (300 - SOL) * k); const c = sol.getContext('2d'); c.scale(k, k); for (let y = 0; y < 300 - SOL; y++) { const z = 1 / (1 + y / 46), v = (1 - z) * 900 % 400, t = 150 / z; for (let x = L / 2 - Math.ceil(L / 2 / t) * t; x < L; x += t) c.drawImage(d, 0, Math.min(398, v), 400, 1.5, x, y, t + .6, 1.3); } clair0 = toile(sol.width, sol.height); const cc = clair0.getContext('2d'); cc.drawImage(sol, 0, 0); cc.globalCompositeOperation = 'color-dodge'; cc.fillStyle = '#3c3c4a'; cc.fillRect(0, 0, sol.width, sol.height); g = c.createLinearGradient(0, 0, 0, 86); g.addColorStop(0, 'rgba(24,18,42,.66)'); g.addColorStop(1, 'rgba(24,18,42,.46)'); c.fillStyle = g; c.fillRect(0, 0, L, 90);
    }
    boutons(); dit();
    return {
      taille() { mur = V = P1 = P2 = null; },
      reussite(k, av) { boutons(); avis = ''; dit(); if (k > av) { if (k === 7 || av < 7 && k > 7) { M.p = {}; } if (GAIN[k]) avis = `Tu gagnes ${GAIN[k]}.`; const i = COUL.findIndex(q => q[2] === k); if (i >= 0) { M.c = i; boutons(); } if (S.loin || k === 7) { const L = []; for (let s = 0; s < ns(); s++) for (const p of [0, 1]) if (M.g[cle(s, 0, p)] == null || M.g[cle(s, der(), p)] == null) L.push([s, p]); const [s, p] = L[0] || [k % ns(), k % 2], dj = M.g[cle(s, 0, p)], a = avis; colorie(s, 0, p, dj != null ? dj : M.c); avis = a; } dit(); } },
      touche(q, x, y) {
        const [cx, cy] = centre();
        if (q === 'bas') { const o = sous(x, y); if (!o) return; if (o.j != null) { colorie(o.s, o.b, o.j, M.c); return; } if (o.fond != null) { if (M.f[o.fond] === M.c) delete M.f[o.fond]; else { M.f[o.fond] = M.c; pousse['f' + o.fond] = 0; } S.garde(); return; } tient = o; return true; }
        if (q === 'glisse' && tient) { if (tient.sec != null) { let a = Math.atan2(-(y - cy - YM), x - cx - x0(tient.sec)) / RAD; a = (a + 360) % 180; penche(tient.sec, Math.round(borne(a, 50, 130))); } else { const b = yb(der()), e = x < cx ? -1 : 1, a = Math.atan2(-(y - cy - b) * e, Math.max(20, (x - cx) * e)) / RAD; pivote(Math.abs(a) < 1.2 ? 0 : Math.round(borne(a, -7, 7))); } boutons(); return true; }
        if (q === 'haut') tient = null; if (q === 'survol') return !!sous(x, y);
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, [cx, cy] = centre(), a = A(); let bouge = false; if (!mur) pierre(); if (Math.abs(tilt - M.d) > .03) { tilt = S.calme || !dt ? M.d : tilt + (M.d - tilt) * Math.min(1, dt * 12); bouge = true; } else tilt = M.d;
        if (file.length || etape) { bouge = true; if (!etape || (etape.t += dt) > (etape.de ? .95 : .3)) { if (file.length) { etape = Object.assign(file.shift(), {t: 0}); const q = cle(etape.s, etape.b, etape.j); table(etape.b)[q] = etape.k; pousse[q] = 0; } else { etape = null; const a = avis; fin(...file.fin); if (a) { avis = a; dit(); } } } }
        const E = 1.6; if (!V) V = toile(Math.ceil((2 * a + 8) * E), 200 * E); const v = V.getContext('2d'); v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, V.width, V.height); v.setTransform(E, 0, 0, E, (a + 4) * E, 100 * E); if (verre(v, dt)) bouge = true;
        c.drawImage(mur, 0, 0, L, SOL); c.drawImage(sol, 0, SOL, L, 300 - SOL);
        const H = M.h, dev = (13 - H) / 5, doré = Math.abs(dev), clair = S.fini ? 1 - .35 * doré * doré : .9;
        /* la lumière au sol : la vitre retournée, allongée, et décalée selon le soleil */
        const pr = 300 - SOL, long = mel(.72, 1.25, doré), K = 1.1; if (!P1) { P1 = toile(L * K, pr * K); P2 = toile(L * K, pr * K); } const p1 = P1.getContext('2d'), p2 = P2.getContext('2d'); p1.setTransform(1, 0, 0, 1, 0, 0); p1.globalCompositeOperation = 'copy'; p1.fillStyle = 'rgba(0,0,0,0)'; p1.fillRect(0, 0, P1.width, P1.height); p1.globalCompositeOperation = 'source-over';
        for (let y = 0; y < P1.height; y++) { const q = y / K, u = Math.pow(q / pr, .8) / long; if (u > .985) break; const e = 1 + q / pr * .42, dx = dev * (26 + q * 1.9); p1.globalAlpha = Math.min(1, (1 - u) * 7) * (1 - .3 * q / pr); p1.drawImage(V, 0, Math.min(V.height - 3, (194 * (1 - u) + 1) * E), V.width, 2, (cx - (a + 4) * e + dx) * K, y, (2 * a + 8) * e * K, 1); } p1.globalAlpha = 1;
        p2.globalCompositeOperation = 'copy'; p2.drawImage(P1, 0, 0); p2.globalCompositeOperation = 'multiply'; p2.drawImage(clair0, 0, 0, P2.width, P2.height); p2.globalCompositeOperation = 'destination-in'; p2.drawImage(P1, 0, 0); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .95 * clair; c.drawImage(P2, 0, SOL, L, pr); c.restore();
        /* les fenêtres */
        if (!S.etroit) { const p = (L / 2 - a) / 2; lancette(c, p - 8, 196, 104, 168, 0); lancette(c, L - p + 8, 196, 104, 168, 3); }
        c.save(); c.translate(cx, cy); contour(c); c.lineJoin = 'round'; c.lineWidth = 25; c.strokeStyle = 'rgba(15,10,30,.45)'; c.stroke(); c.lineWidth = 20; c.strokeStyle = '#c8b68f'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#a08d69'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#6d5e48'; c.stroke(); c.restore(); c.drawImage(V, cx - a - 4, cy - 100, 2 * a + 8, 200); if (S.fini && doré > .4) { c.save(); c.translate(cx, cy); contour(c); c.clip(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,190,120,${(doré - .4) * .55})`; c.fillRect(-a, -100, 2 * a, 200); c.restore(); }
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 60, 0, 290); g.addColorStop(0, 'rgba(255,240,205,0)'); g.addColorStop(.45, `rgba(255,236,200,${.1 * clair})`); g.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - a, 60); c.lineTo(cx + a, 60); c.lineTo(cx + a * 1.42 + dev * 190, 300); c.lineTo(cx - a * 1.42 + dev * 190, 300); c.fill(); c.restore();
        poignees().forEach(p => { c.save(); c.translate(cx + p.x, cy + p.y); c.fillStyle = '#fff'; c.strokeStyle = '#1d1f29'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill(); c.stroke(); if (p.barre) c.rotate(Math.PI / 2); c.fillStyle = '#1d1f29'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-2, -3.5); c.lineTo(-2, 3.5); c.moveTo(6, 0); c.lineTo(2, -3.5); c.lineTo(2, 3.5); c.fill(); c.restore(); });
        /* la transmission en cours : les deux angles, et la raison */
        const mil = (s, b, j, r) => { const p = inter(s, b), [u, w] = debut(s, b, j), m = (u + w) / 2 * RAD; return [cx + p[0] + Math.cos(m) * r, cy + p[1] - Math.sin(m) * r]; };
        const [as, ap] = M.act; if (Object.keys(M.g).length || Object.keys(M.p).length) for (let b = 0; b < nb(); b++) for (const j of [ap, ap + 2]) if ((coul(as, b, j) != null || !para()) && !(pousse[cle(as, b, j)] != null)) { const q = inter(as, b), [u, w] = debut(as, b, j), e = (u + w) / 2 * RAD, p = [cx + q[0] + Math.sign(Math.cos(e) || 1) * (R() + 21), cy + q[1] - Math.sign(Math.sin(e)) * 13.5]; S.txt(mes(as, b, j) + '°', borne(p[0], cx - a + 18, cx + a - 18), p[1], {t: 13, fond: 'rgba(255,255,255,.93)'}); }
        if (etape && etape.de) { const f = doux(borne(etape.t / .4, 0, 1)), P = mil(etape.s, ...etape.de, R() * .62), Q = mil(etape.s, etape.b, etape.j, R() * .62), K = [(P[0] + Q[0]) / 2 + (Q[1] - P[1]) * .22, (P[1] + Q[1]) / 2 - (Q[0] - P[0]) * .22]; c.lineCap = 'round'; for (const [l, k] of [[7, '#1d1f29'], [3.5, '#ffe9a8']]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(...P); for (let i = 1; i <= 16; i++) { const u = f * i / 16, w = 1 - u; c.lineTo(w * w * P[0] + 2 * w * u * K[0] + u * u * Q[0], w * w * P[1] + 2 * w * u * K[1] + u * u * Q[1]); } c.stroke(); } for (const p of [P, f > .95 ? Q : P]) { c.fillStyle = '#ffe9a8'; c.strokeStyle = '#1d1f29'; c.lineWidth = 2; c.beginPath(); c.arc(...p, 5, 0, 7); c.fill(); c.stroke(); } S.txt(etape.r, cx, 226, {t: S.etroit ? 17 : 19, fond: '#ffe9a8'}); }
        else if (!Object.keys(M.g).length && !file.length) S.txt('Touche un angle pour le colorier', cx, 226, {t: S.etroit ? 15 : 17, fond: '#ffe9a8'});
        return bouge || !!tient || Object.keys(pousse).length > 0;
      }
    };
  }
});
