/* La régate — Triangles, partie 2 : aires (5e). Lien : une voile est un triangle, le vent pousse sur toute son aire : base × hauteur ÷ 2.
   Chaque question réussie donne 1 m² de toile et une course : l'élève règle la base, la hauteur et le sommet de sa voile. Chapitre fini : régate contre trois bateaux, avec un vent qui change. */
MEL5({
  nom: 'regate', titre: 'La régate', retour: 'Retourner à la régate',
  lien: 'Une voile est un triangle : plus son aire est grande, plus le vent pousse le bateau.', aide: 'Chaque question réussie te donne 1 m² de toile pour aller plus vite.',
  fiches: {'5eme_ch8_exercice2.html': 14},
  images: /*PLANCHE*/{"coque":[2,2,430,200],"nuages":[434,2,512,200],"nuages2":[2,204,512,200],"bateau":[516,204,135,170],"bateau2":[653,204,153,170],"phare":[808,204,45,150],"balise":[855,204,41,130],"palme":[898,204,89,130],"palme2":[2,406,79,110],"peche":[83,406,129,90],"soleil":[214,406,90,90],"roc":[306,406,140,60]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel, n} = MEL5, U = 20, YB = 192, MER = 222;      // U : 1 m ; YB : la bôme (base de la voile)
    if (M.b == null) Object.assign(M, {b: 4, h: 3, x: 1.5, g: 0});
    const VENTS = [['faible', 20, 1], ['moyen', 15, 4 / 3], ['fort', 10, 2]];
    let mode = 'regle', pos = 0, temps = 0, riv = [], ordre = [1, 0, 2], defil = 0, elan = 0, gite = 0, tient = null, dit = '', res = '', vit = 0, bCourse, bGrande, rB, rH, rX, K = 1, flotte = 0;
    const toile = () => S.fini ? 20 : 6 + S.n, aire = () => M.b * M.h / 2, peut = () => S.n > 0, grande = () => mode === 'grande', vent = () => VENTS[ordre[Math.min(2, Math.floor(pos / 200))]];
    /* la règle de la course : rien, mât limité, ou base limitée, toujours avec une solution qui utilise toute la toile */
    const regle = () => { const T = toile(), c = S.n % 3; if (!S.n || c === 1 || S.fini) return null; const A = c === 2 ? [4, 5, 3, 6, 7, 8] : [4, 5, 3, 6, 4.5, 5.5, 6.5, 7, 8, 9, 9.5], m = c === 2 ? 10 : 8, v = A.find(a => 2 * T / a <= m && Number.isInteger(4 * T / a)); return v ? [c === 2 ? 'h' : 'b', v] : null; };
    const gene = () => { const r = regle(); return aire() > toile() + .001 ? 'toile' : r && M[r[0]] > r[1] ? 'regle' : ''; };
    const m = v => n(v, 1), m2 = v => n(v, 2), duree = s => { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; };
    const X0 = () => (S.etroit ? S.L / 2 : S.L * .36) - 5 * U, P = (x, y) => [X0() + (5 - M.b / 2 + x) * U, YB - y * U];

    function phrase() {
      const r = regle(), cal = `Aire de la voile : ${m(M.b)} × ${m(M.h)} ÷ 2 = <b>${m2(aire())} m²</b>. `;
      if (!peut()) return S.dis(cal + 'Chaque question réussie te donne 1 m² de toile et ouvre une course.');
      if (mode === 'fin') return S.dis(res);
      if (grande()) { const v = vent(); return S.dis(cal + (aire() > v[1] ? `<b>Trop de toile, le bateau se couche !</b> Vent ${v[0]} : ${v[1]} m² au plus.` : `Vent ${v[0]} : ${v[1]} m² au plus. Ajuste ta voile.`)); }
      let s = cal + `Tu as <b>${toile()} m²</b> de toile. `;
      if (gene() === 'toile') s += `Il te manque ${m2(aire() - toile())} m².`; else if (gene() === 'regle') s += r[0] === 'h' ? `Le mât est trop haut : ${m(r[1])} m au plus.` : `La base est trop longue : ${m(r[1])} m au plus.`;
      else if (dit === 'x') s += 'Le sommet glisse parallèlement à la base : la hauteur ne change pas, l\'aire non plus.'; else if (r) s += r[0] === 'h' ? `Règle de la course : mât de ${m(r[1])} m au plus.` : `Règle de la course : base de ${m(r[1])} m au plus.`; else s += 'Règle ta voile, puis cours.';
      S.dis(s);
    }
    function change(k, v) { M[k] = v; M.x = borne(M.x, -1, M.b + 1); dit = k; flotte = .6; if (mode === 'fin') mode = 'regle'; S.garde(); maj(); }
    function maj() {
      if (!rB) {
        bCourse = S.bouton('', () => part('course'), 1);
        rB = S.regle(v => `Base : ${m(v)} m`, 1, 10, .5, M.b, v => change('b', v)); rH = S.regle(v => `Hauteur : ${m(v)} m`, 1, 8, .5, M.h, v => change('h', v)); rX = S.regle('Sommet', -1, 11, .5, M.x, v => change('x', borne(v, -1, M.b + 1)));
      }
      if (S.fini && !bGrande) { bGrande = S.bouton('Grande régate', () => part('grande'), 1); bCourse.after(bGrande); }
      for (const [r, k] of [[rB, 'b'], [rH, 'h'], [rX, 'x']]) { if (k === 'x') r.champ.max = M.b + 1; if (+r.champ.value !== M[k]) r.champ.value = M[k]; r.redit(); r.champ.disabled = mode === 'course'; }
      bCourse.textContent = !peut() ? 'Courir (réussis une question)' : S.fini ? 'Courir contre le fantôme' : 'Courir'; bCourse.disabled = !peut() || !!gene() || mode === 'course' || grande(); if (bGrande) bGrande.disabled = mode === 'course' || grande();
      phrase();
    }
    function part(q) {
      mode = q; pos = temps = 0; gite = 0;
      if (q === 'grande') { K = 30 / (600 / (20 / 3.6)); K = 1 / K; ordre = [0, 1, 2].sort(() => Math.random() - .5); riv = [{v: 15.3, i: 'bateau2', p: 0}, {v: 16.4, i: 'bateau', p: 0}, {v: 17.3, i: 'bateau2', p: 0}]; }
      else { const T = toile(); K = 300 / (T / 3.6) / 8; riv = [{v: T - .75, i: 'bateau2', p: 0, f: 1}]; if (S.calme) { temps = 300 / (aire() / 3.6); riv[0].p = temps * riv[0].v / 3.6; pos = 300; fin(); } }
      maj();
    }
    const LONG = () => grande() ? 600 : 300;
    function fin() {
      const g = grande(), av = riv.filter(r => r.p >= LONG()).length, a = aire();
      if (!av) M.g++; defil = defil || 1;
      if (g) res = `<b>${av ? (av + 1) + 'e' : 'Premier'} sur 4 !</b> ${av ? 'Chaque fois que le vent change, cherche vite une base et une hauteur qui donnent la plus grande aire permise.' : 'Ta voile avait la bonne aire à chaque changement de vent.'}`;
      else res = `${av ? '<b>Le fantôme gagne.</b>' : '<b>Gagné !</b>'} ${m2(a)} m² de voile, ${m2(a)} km/h : ${duree(300 / (a / 3.6))} pour 300 m. Le fantôme, avec ${m2(riv[0].v)} m² : ${duree(300 / (riv[0].v / 3.6))}. ${av ? `Utilise mieux tes ${toile()} m² de toile.` : ''}`;
      mode = 'fin'; S.garde(); maj();
    }

    /* ── le dessin ── */
    const couche = (nom, y, h, d, a) => { const l = h * S.taille(nom)[0] / S.taille(nom)[1]; for (let x = -((d % l) + l) % l; x < S.L; x += l - .7) S.img(nom, x, y, {ax: 0, ay: 0, h, a}); };
    function onde(y, c1, amp, lg, d, ecume) { const c = S.c; c.beginPath(); c.moveTo(0, 300); const f = x => y + amp * Math.sin((x + d) / lg) + amp * .4 * Math.sin((x + d) / lg * 2.3 + 1); for (let x = 0; x <= S.L + 12; x += 12) c.lineTo(x, f(x)); c.lineTo(S.L + 12, 300); c.fillStyle = c1; c.fill(); if (ecume) { c.strokeStyle = ecume; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= S.L + 12; x += 12) c[x ? 'lineTo' : 'moveTo'](x, f(x)); c.stroke(); } }
    const fleche = (a, b, co) => { const c = S.c, an = Math.atan2(b[1] - a[1], b[0] - a[0]); c.strokeStyle = c.fillStyle = co; c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); for (const [p, s] of [[a, 1], [b, -1]]) { c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + s * 8 * Math.cos(an - .45), p[1] + s * 8 * Math.sin(an - .45)); c.lineTo(p[0] + s * 8 * Math.cos(an + .45), p[1] + s * 8 * Math.sin(an + .45)); c.fill(); } };
    function grille() {
      const c = S.c, x = X0() + ((5 - M.b / 2) % 1 - 1) * U, l = 12 * U, r = regle(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, YB - 8 * U, l, 8 * U); c.strokeStyle = 'rgba(70,110,160,.28)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 8; i++) { c.moveTo(x, YB - i * U); c.lineTo(x + l, YB - i * U); } for (let i = 0; i < 13; i++) { const X = X0() + (((5 - M.b / 2) % 1) + i - 1) * U; if (X >= x && X <= x + l + .5) { c.moveTo(X, YB - 8 * U); c.lineTo(X, YB); } } c.stroke();
      if (r && mode !== 'fin') { c.strokeStyle = '#d8433f'; c.lineWidth = 2; c.setLineDash([7, 5]); c.beginPath(); if (r[0] === 'h') { c.moveTo(x, YB - r[1] * U); c.lineTo(x + l, YB - r[1] * U); } else for (const s of [-1, 1]) { const X = X0() + (5 + s * r[1] / 2) * U; c.moveTo(X, YB - 8 * U); c.lineTo(X, YB); } c.stroke(); c.setLineDash([]); S.txt((r[0] === 'h' ? 'mât : ' : 'base : ') + m(r[1]) + ' m au plus', x + l - 4, r[0] === 'h' ? YB - r[1] * U - 12 : YB - 8 * U + 12, {t: 13, c: '#b02c28', al: 'right', fond: 'rgba(255,255,255,.85)'}); }
    }
    function voilier(t, y, roul) {
      const c = S.c, cx = X0() + 5 * U, regl = mode !== 'course' && !grande(); c.save(); c.translate(cx, y); c.rotate(roul); c.translate(-cx, -YB - 62);
      const A = P(0, 0), B = P(M.b, 0), F = P(M.x, 0), H = P(M.x, M.h), g0 = Math.min(A[0], F[0]), d0 = Math.max(B[0], F[0]);
      c.fillStyle = '#6b6f86'; c.fillRect(cx - 42, YB, 6, 24); c.fillRect(cx + 20, YB, 6, 24); S.img('coque', cx + 4, YB + 88, {h: 80});
      c.strokeStyle = '#7b4a26'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(F[0], YB); c.lineTo(H[0], H[1] - 5); c.stroke();
      const e = Math.min(1, vit / 20 + .25) * (S.calme ? 0 : 1) * Math.sin(t * 5) * 3 + (flotte > 0 ? Math.sin(flotte * 30) * flotte * 6 : 0), gr = c.createLinearGradient(A[0], 0, B[0] + 1, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#fdf3ea'); gr.addColorStop(1, '#f7d3bd');
      const chemin = () => { c.beginPath(); c.moveTo(...A); c.lineTo(...B); if (regl) c.lineTo(...H); else { c.quadraticCurveTo((B[0] + H[0]) / 2 + 3 + e, (B[1] + H[1]) / 2, ...H); } if (regl) c.closePath(); else c.quadraticCurveTo((A[0] + H[0]) / 2 + 3 + e, (A[1] + H[1]) / 2, ...A); };
      c.save(); c.globalAlpha = regl ? .93 : 1; chemin(); c.fillStyle = gr; c.fill(); c.clip(); c.fillStyle = '#ef6a4c'; c.fillRect(g0 - 9, YB - Math.min(M.h * .16, .9) * U, d0 - g0 + 20, 20); c.strokeStyle = 'rgba(120,90,80,.3)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0, YB - i * U); c.lineTo(S.L, YB - i * U); c.stroke(); } if (regl) for (let i = -2; i < 13; i++) { c.beginPath(); c.moveTo(A[0] + i * U, 0); c.lineTo(A[0] + i * U, YB); c.stroke(); } c.restore();
      c.lineJoin = 'round'; c.strokeStyle = regl ? '#2a2f55' : '#8b6a5c'; c.lineWidth = regl ? 2.2 : 1.3; chemin(); c.stroke();
      c.strokeStyle = '#7b4a26'; c.lineWidth = 5; c.beginPath(); c.moveTo(g0 - 4, YB + 2); c.lineTo(d0 + 4, YB + 2); c.stroke();
      if (regl) {
        /* la hauteur et son angle droit, le chemin du sommet */
        c.strokeStyle = '#d8433f'; c.lineWidth = 2.4; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(F[0], YB); c.lineTo(...H); c.stroke(); c.setLineDash([]); const s = M.x > M.b / 2 ? -1 : 1; c.lineWidth = 2; c.beginPath(); c.moveTo(F[0] + s * 9, YB); c.lineTo(F[0] + s * 9, YB - 9); c.lineTo(F[0], YB - 9); c.stroke();
        c.strokeStyle = 'rgba(42,47,85,.55)'; c.lineWidth = 1.5; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(P(-1, 0)[0], H[1]); c.lineTo(P(M.b + 1, 0)[0], H[1]); c.stroke(); c.setLineDash([]);
        fleche([A[0], YB + 13], [B[0], YB + 13], '#2a2f55'); S.txt(m(M.b) + ' m', (A[0] + B[0]) / 2, YB + 14, {t: 15, fond: '#fff'});
        const cote = M.x > M.b / 2 ? 1 : -1; S.txt(m(M.h) + ' m', H[0] + cote * 12, YB - M.h * U * (M.h < 3 ? .5 : .62), {t: 15, c: '#b02c28', al: cote > 0 ? 'left' : 'right', fond: 'rgba(255,255,255,.92)'});
        for (const q of [H, B]) { c.fillStyle = '#fff'; c.strokeStyle = '#2a2f55'; c.lineWidth = 2.5; c.beginPath(); c.arc(...q, 8, 0, 7); c.fill(); c.stroke(); }
      }
      c.restore();
    }
    function bord() {
      const c = S.c, a = aire(), T = grande() ? vent()[1] : toile(), co = a > T ? '#d8433f' : '#3fae63', tit = grande() ? `Vent ${vent()[0]} : ${T} m² au plus` : `Toile : ${m2(a)} sur ${T} m²`;
      if (S.etroit) { S.txt(tit, 16, 20, {t: 14, al: 'left', fond: '#fff', c: a > T ? '#b02c28' : '#2a2f55'}); if (M.g && !grande() && mode !== 'course') S.txt(`${M.g} victoire${M.g > 1 ? 's' : ''}`, S.L - 16, 20, {t: 14, al: 'right', fond: '#fff6dc'}); }
      else {
        const w = 250, x = S.L - w - 16, y = 16; c.save(); c.shadowColor = 'rgba(20,30,60,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, 100, 12); c.fill(); c.restore();
        S.txt(tit, x + 14, y + 22, {t: 16, al: 'left', c: a > T ? '#b02c28' : '#2a2f55'}); c.fillStyle = '#e3e7f3'; c.beginPath(); c.roundRect(x + 14, y + 38, w - 28, 18, 6); c.fill(); c.fillStyle = co; c.beginPath(); c.roundRect(x + 14, y + 38, Math.max(6, (w - 28) * Math.min(1, a / T)), 18, 6); c.fill();
        S.txt(mode === 'course' || grande() ? `Vitesse : ${n(vit, 1)} km/h` : `1 m² de toile : 1 km/h`, x + 14, y + 78, {t: 14, al: 'left', gras: 0}); if (M.g) S.txt(`${M.g} victoire${M.g > 1 ? 's' : ''}`, x + w - 14, y + 78, {t: 14, al: 'right'});
      }
      if (mode === 'course' || grande()) {                            // le parcours
        const x = S.etroit ? 26 : S.L * .36 - 170, w = S.etroit ? S.L - 52 : 340, y = S.etroit ? 54 : 30; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(x - 14, y - 13, w + 28, 26, 13); c.fill(); c.strokeStyle = '#9aa6cc'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); if (grande()) for (const i of [1, 2]) { c.fillStyle = '#9aa6cc'; c.fillRect(x + w * i / 3 - 1.5, y - 7, 3, 14); }
        for (const r of riv) { c.fillStyle = '#7a8099'; c.beginPath(); c.arc(x + w * Math.min(1, r.p / LONG()), y, 5, 0, 7); c.fill(); } c.fillStyle = '#ef6a4c'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + w * Math.min(1, pos / LONG()), y, 8, 0, 7); c.fill(); c.stroke();
      }
    }
    maj();

    return {
      reussite(k, av) { if (k > av) { elan = S.calme ? 0 : 3.4; flotte = .8; if (mode === 'fin') mode = 'regle'; } maj(); },
      touche(q, x, y) {
        if (mode === 'course') return false; const H = P(M.x, M.h), B = P(M.b, 0), pres = p => Math.hypot(p[0] - x, p[1] - y) < (S.etroit ? 30 : 22);
        if (q === 'bas') { if (pres(H)) tient = 'H'; else if (pres(B)) tient = 'B'; return !!tient; }
        if (q === 'glisse' && tient) {
          const a = v => Math.round(v * 2) / 2;
          if (tient === 'H') { const nx = borne(a((x - P(0, 0)[0]) / U), -1, M.b + 1), nh = borne(a((YB - y) / U), 1, 8); if (nh !== M.h) { M.x = nx; change('h', nh); } else if (nx !== M.x) change('x', nx); }
          else { const b = borne(a((x - X0()) / U * 2 - 10), 1, 10); if (b !== M.b) change('b', b); }
          return true;
        }
        if (q === 'haut') tient = null; return pres(H) || pres(B);
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, T = S.calme ? 0 : t; flotte = Math.max(0, flotte - dt); let cible = 0;
        if (mode === 'course' || grande()) {
          const w = grande() ? vent() : null, a = aire(), couche2 = w && a > w[1]; cible = w ? (couche2 ? 6 : a * w[2]) : a; vit = mel(vit, cible, Math.min(1, dt * 4)); const w0 = w; if (!grande()) vit = a;
          pos += vit / 3.6 * K * dt; temps += K * dt; for (const r of riv) r.p += r.v / 3.6 * K * dt; gite = mel(gite, couche2 ? .3 : .035, Math.min(1, dt * 3)); defil += vit * 9 * dt;
          if (pos >= LONG()) fin(); else if (grande() && vent() !== w0) maj(); else if (grande()) phrase();
        } else { gite = mel(gite, 0, Math.min(1, dt * 3)); if (elan > 0) { elan -= dt; defil += 110 * Math.min(1, elan) * dt; vit = 8; } else { vit = mel(vit, 0, Math.min(1, dt)); defil += vit * 6 * dt; } }
        const g = c.createLinearGradient(0, 0, 0, MER); g.addColorStop(0, '#6fbdf0'); g.addColorStop(1, '#e3f6ff'); c.fillStyle = g; c.fillRect(0, 0, L, MER); if (!S.etroit) S.img('soleil', L * .63, 84, {h: 66}); couche('nuages2', 70, 160, defil * .04 + T * 3, .9); couche('nuages', 118, 130, defil * .07 + 200 + T * 4, .9);
        /* une île au loin */
        for (const [d, k] of [[L * .78, 1], [L * .78 + L * .95, .8]]) { const x = ((d - defil * .16) % (L * 1.9) + L * 1.9) % (L * 1.9) - 110; c.fillStyle = '#e9d6a0'; c.beginPath(); c.ellipse(x, MER + 4, 105 * k, 15 * k, 0, 0, 7); c.fill(); c.fillStyle = '#79b866'; c.beginPath(); c.ellipse(x + 4, MER - 5 * k, 76 * k, 14 * k, 0, 0, 7); c.fill(); S.img('roc', x + 50 * k, MER + 2, {h: 24 * k}); S.img(k === 1 ? 'phare' : 'palme', x + 22 * k, MER - 10, {h: 92 * k}); S.img('palme', x - 36 * k, MER - 6, {h: 66 * k}); S.img('palme2', x - 10 * k, MER - 2, {h: 50 * k}); }
        onde(MER, '#4fb3e3', 2, 60, defil * .25 + T * 12, 'rgba(255,255,255,.65)'); onde(MER + 14, '#3aa0d8', 2.6, 48, defil * .45 - T * 14);
        if (mode === 'regle' || mode === 'fin') { const x = ((L * 1.05 - defil * .5 + T * 7) % (L + 220) + L + 220) % (L + 220) - 110; S.img('peche', x, MER + 20 + 1.6 * Math.sin(T * 1.7), {h: 44}); grille(); }
        /* les autres bateaux, derrière le nôtre */
        if (mode !== 'regle') riv.forEach((r, i) => { const x = X0() + 5 * U + (r.p - pos) * (grande() ? 5 : 11), y = MER + 22 + i * 6; if (x > -90 && x < L + 90) S.img(r.i, x, y + 2 * Math.sin(T * 2 + i * 2), {h: 104 + i * 8, a: r.f ? .62 : 1, rot: .03 * Math.sin(T * 1.7 + i)}); });
        onde(MER + 30, '#2b8fcb', 3, 56, defil * .8 + T * 16, 'rgba(255,255,255,.35)');
        if (mode === 'course' || grande() || mode === 'fin') for (const q of [0, LONG()]) { const x = X0() + 5 * U + 70 + (q - pos) * (grande() ? 12 : 20); if (x > -60 && x < L + 60) S.img('balise', x, MER + 42 + 2 * Math.sin(T * 2), {h: 62}); }
        if (mode !== 'regle' || elan > 0) for (let i = 0; i < 9 && !S.calme; i++) { const f = (t * .8 + i / 9) % 1, r = Math.sin(i * 77) * 30, x = (1 - f) * (L + 160) - 60; c.strokeStyle = `rgba(255,255,255,${.7 * Math.sin(f * Math.PI)})`; c.lineWidth = 2; const X = L - x; c.beginPath(); c.moveTo(X, 84 + i * 13 + r); c.lineTo(X + 46, 84 + i * 13 + r); c.stroke(); }
        { const q = mode === 'regle' || mode === 'fin' ? 0 : 1; voilier(t, 254 + q * 2.2 * Math.sin(T * 1.6), q * (gite + .012 * Math.sin(T * 1.3))); }
        if (vit > 1.5) { const cx = X0() + 5 * U; c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 12; i++) { const f = S.calme ? i / 12 : (t * 1.3 + i / 12) % 1; c.globalAlpha = (1 - f) * .8; c.beginPath(); c.ellipse(cx - 66 - f * 120, 268 - Math.sin(f * 3) * 9 * (i % 2), 5 + f * 9, 2 + f * 2.4, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
        onde(272, 'rgba(28,116,176,.9)', 3.4, 64, defil * 1.15 - T * 18, 'rgba(255,255,255,.5)');
        bord(); if (elan > .2) S.txt('+ 1 m² de toile', X0() + 5 * U, S.etroit ? 46 : 20, {t: 17, fond: '#c9f2d3'}); else if (mode === 'fin' && !S.etroit) S.txt(res.replace(/<\/b>.*/s, '').replace('<b>', ''), X0() + 5 * U, 16, {t: 18, fond: '#fff'});
        return !S.calme || mode === 'course' || grande() || flotte > 0 || vit > .05;
      }
    };
  }
});
