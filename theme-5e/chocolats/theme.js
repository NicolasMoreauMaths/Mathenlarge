/* La chocolaterie — Multiples, diviseurs, division euclidienne, nombres premiers (5e). Lien : ranger des chocolats par rangées égales, c'est diviser ; s'il n'en reste pas, on a trouvé un diviseur.
   Chaque question réussie ajoute un chocolat. L'élève choisit combien il en met par rangée ; une boîte pleine se ferme et rejoint sa collection.
   Les quantités sautent les nombres étudiés dans les fiches (36, 48, 51, 60, 67) et commencent à 31. Chapitre fini : de 2 à 100 chocolats, et des commandes. */
MEL5({
  nom: 'chocolats', titre: 'La chocolaterie', retour: 'Retourner à la chocolaterie',
  lien: 'Ranger des chocolats en rangées égales, c\'est diviser. S\'il n\'en reste aucun, tu as trouvé un diviseur.', aide: 'Chaque question réussie ajoute un chocolat.',
  fiches: {'5eme_ch5_exercice1.html': 13, '5eme_ch5_exercice2.html': 11, '5eme_ch5_exercice3.html': 16},
  images: /*PLANCHE*/{"rouleau":[2,2,87,150],"bol":[91,2,146,130],"spatule":[239,2,62,120],"fouet":[303,2,60,110],"tablette":[365,2,138,110],"mug":[505,2,96,90],"p0":[603,2,89,84],"p1":[694,2,83,84],"p2":[779,2,74,84],"p3":[855,2,83,84],"p4":[2,154,92,84],"cerises":[96,154,46,80],"fraise":[144,154,61,70]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, KM = 12, SUITE = []; for (let i = 31; SUITE.length < 41; i++) if (![36, 48, 51, 60, 67].includes(i)) SUITE.push(i);
    if (!M.b) Object.assign(M, {q: 0, k: 7, b: {}, es: {}, cmd: null, liv: 0});
    const max = () => S.fini ? 100 : SUITE[S.n], N = () => M.cmd ? M.cmd.n : M.q ? Math.min(M.q, max()) : S.fini ? 72 : max();
    const boites = n => { const r = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) r.push(i); return r; }, trouve = () => M.cmd ? M.cmd.f : M.b[N()] || [], petit = (n, k) => Math.min(k, n / k);
    let P = [], ferme = null, tenu = false, bord = [0, 0], g = null, sk = null, bf = null, mot = '', tombe = -1, derN = 0;
    const de = MEL5.dé(91), GE = Array.from({length: 100}, () => [0, 1, 4, 2, 3, 0, 1, 4][Math.floor(de() * 8)]), genre = i => GE[i];

    /* ── textes et boutons ── */
    function essaie() { const n = N(); (M.es[n] = M.es[n] || []).includes(M.k) || M.es[n].push(M.k); }
    const fouille = n => { for (let i = 1; i * i <= n; i++) if (!(M.es[n] || []).some(k => k === i || n % i === 0 && k === n / i)) return false; return true; };
    function dit() {
      const n = N(), k = M.k = Math.min(M.k, n, KM), q = Math.floor(n / k), r = n % k, F = trouve(), pl = (x, s) => x + ' ' + s + (x > 1 ? 's' : ''); essaie(); let h = `<b>${n} = ${k} × ${q}${r ? ' + ' + r : ''}</b>. `;
      h += r ? `On remplit ${pl(q, 'rangée')} de ${k} et il reste ${pl(r, 'chocolat')} : ${k} n'est pas un diviseur de ${n}.` : k === q ? `Il ne reste rien : ${k} est un diviseur de ${n}.` : `Il ne reste rien : ${k} et ${q} sont des diviseurs de ${n}.`;
      const tout = boites(n); let s = '';
      if (M.cmd) s = F.length >= M.cmd.c ? 'Commande livrée !' : `Commande : ${n} chocolats, ${M.cmd.c} boîtes de formes différentes. Déjà prêtes : ${F.length}.`;
      else if (F.length === tout.length && fouille(n)) s = tout.length === 1 ? (n === 1 ? '' : `Tu as essayé assez de rangées pour en être sûr : ${n} n'a qu'une boîte, tout en longueur. ${n} est un nombre premier.`) : `Tu as trouvé toutes les boîtes de ${n} : ${tout.map(a => `${a} × ${n / a}`).join(', ')}.`;
      else if (F.length) s = `Boîtes de ${n} trouvées : ${F.length}. Essaie d'autres rangées.`; else if (!S.n && !S.fini) s = 'Si aucun chocolat ne reste, la boîte peut se fermer. Chaque question réussie ajoute un chocolat.';
      S.dis(h + (s ? '<br>' + s : '')); S.garde(); if (bf) { bf.disabled = !!r || !!ferme || F.includes(petit(n, k)); bf.textContent = !r && F.includes(petit(n, k)) ? 'Boîte déjà trouvée' : 'Fermer la boîte'; }
    }
    function panneau(garde) {
      const bas = document.querySelector('.t5-rang'), pos = garde ? [...bas.children].indexOf(document.activeElement) : -1; bas.textContent = ''; const n = N();
      sk = S.regle(v => `${v} par rangée`, 1, Math.min(KM, n), 1, Math.min(M.k, n), v => { M.k = v; dit(); }); bf = S.bouton('Fermer la boîte', clot, 1);
      if (!M.cmd) { const a = S.fini ? 2 : 31; if (max() > a) S.regle(v => `${S.fini ? v : SUITE[v]} chocolats`, S.fini ? 2 : 0, S.fini ? 100 : S.n, 1, S.fini ? n : Math.max(0, SUITE.indexOf(n)), v => { M.q = S.fini ? v : v >= S.n ? 0 : SUITE[v]; sk.champ.max = Math.min(KM, N()); if (M.k > N()) M.k = N(); sk.champ.value = M.k; sk.redit(); dit(); }); }
      if (S.fini) S.bouton(M.cmd ? (trouve().length >= M.cmd.c ? 'Nouvelle commande' : 'Changer de commande') : 'Prendre une commande', commande); if (M.cmd) S.bouton('Travailler librement', () => { M.cmd = null; panneau(); dit(); });
      if (pos >= 0 && bas.children[pos]) { const e = bas.children[pos]; (e.querySelector('input') || e).focus({preventScroll: true}); }
    }
    function commande() { let n; do n = 12 + Math.floor(Math.random() * 89); while (boites(n).length < 3 || M.cmd && n === M.cmd.n); M.cmd = {n, c: Math.min(4, boites(n).length), f: []}; M.k = 5; panneau(1); dit(); }
    function clot() { const n = N(), k = M.k; if (n % k || ferme) return; ferme = {t: 0, k, q: n / k, n}; bf.disabled = true; }
    function range() { const {k, n} = ferme, a = petit(n, k); if (M.cmd) { if (!M.cmd.f.includes(a)) M.cmd.f.push(a); if (M.cmd.f.length === M.cmd.c) { M.liv++; } } else { M.b[n] = M.b[n] || []; if (!M.b[n].includes(a)) M.b[n].push(a); } ferme = null; S.garde(); panneau(1); dit(); }
    dit(); panneau(); dit();

    /* ── dessin ── */
    const zone = () => S.etroit ? {x: 34, y: 50, l: S.L - 46, h: 148} : {x: 154, y: 56, l: S.L - 430, h: 212};
    function plan(n, k) { const z = zone(), q = Math.floor(n / k), r = n % k, s = Math.min(z.h / k, (z.l - (r ? 26 : 0)) / (q + (r ? 1.2 : 0)), S.etroit ? 32 : 40), l = q * s, L = l + (r ? 26 + s : 0); return {s, q, r, k, x: z.x + (z.l - L) / 2, y: z.y + (z.h - k * s) / 2, l, h: k * s}; }
    const COUL = ['#b6324a', '#2f6f63', '#3b4f9c', '#a8622a', '#7a3f86'];
    function couvercle(x, y, l, h, i, a) {                     // le couvercle et son ruban
      const c = S.c, e = Math.max(1.5, Math.min(l, h) * .12), co = COUL[i % 5]; c.save(); c.globalAlpha *= a == null ? 1 : a; const g = c.createLinearGradient(x, y, x + l * .4, y + h); g.addColorStop(0, '#fff'); g.addColorStop(.02, co); g.addColorStop(1, co); c.fillStyle = co; c.beginPath(); c.roundRect(x, y, l, h, Math.min(7, h * .2)); c.fill(); const o = c.createLinearGradient(x, y, x + l, y + h); o.addColorStop(0, 'rgba(255,255,255,.28)'); o.addColorStop(.5, 'rgba(255,255,255,0)'); o.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = o; c.fill();
      const mx = x + l * .5, my = y + h / 2; c.fillStyle = '#f6d9a0'; c.fillRect(mx - e / 2, y, e, h); c.fillRect(x, my - e / 2, l, e); c.fillStyle = 'rgba(120,70,10,.25)'; c.fillRect(mx + e / 2 - 1, y, 1, h); c.fillRect(x, my + e / 2 - 1, l, 1);
      const b = borne(Math.min(l, h) * .34, 3, 26); c.strokeStyle = 'rgba(120,70,10,.45)'; c.lineWidth = Math.max(.6, b * .05); for (const d of [-1, 1]) { c.fillStyle = '#e9bf76'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + d * b * .75, my + b * .9); c.lineTo(mx + d * b * .32, my + b * .95); c.closePath(); c.fill(); c.fillStyle = '#ffe9bd'; c.beginPath(); c.moveTo(mx, my); c.bezierCurveTo(mx + d * b * .5, my - b * 1.1, mx + d * b * 1.5, my - b * .75, mx + d * b * 1.15, my - b * .05); c.bezierCurveTo(mx + d * b * .9, my + b * .35, mx + d * b * .3, my + b * .2, mx, my); c.fill(); c.stroke(); } c.fillStyle = '#f6d9a0'; c.beginPath(); c.arc(mx, my, b * .24, 0, 7); c.fill(); c.stroke(); c.restore();
    }
    function places() {                                        // où va chaque boîte de la collection ?
      const et = S.etroit, F = trouve(), n = N(), R = [], c = et ? 5 : 2, w = et ? (S.L - 24) / 5 : 104, h = et ? 76 : 62; for (let i = 0; i < Math.max(F.length, 1); i++) { const X = et ? 12 + w * i : S.L - 236 + (i % c) * w, Y = et ? 214 : 62 + Math.floor(i / c) * h; if (F[i]) { const a = F[i], b = n / a, e = Math.min((w - 20) / b, (h - (et ? 36 : 30)) / a, et ? 9 : 9); R.push({a, b, x: X + w / 2, y: Y + (h - (et ? 24 : 20)) / 2, l: Math.max(b * e, 6), h: Math.max(a * e, 7), ty: Y + h - (et ? 13 : 9)}); } } R.suiv = [et ? 12 + w * (F.length + .5) : S.L - 236 + (F.length % c + .5) * w, et ? 240 : 62 + Math.floor(F.length / c) * h + 20]; return R;
    }
    function marbre() {
      const c = S.c, L = S.L, et = S.etroit, f = c.createLinearGradient(0, 0, L, 300); f.addColorStop(0, '#f6f3f1'); f.addColorStop(.5, '#e9e4e2'); f.addColorStop(1, '#f3efed'); c.fillStyle = f; c.fillRect(0, 0, L, 300); const al = MEL5.dé(4242); c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const v = [[-30, al() * 330 - 60]]; while (v[v.length - 1][0] < L + 40) { const [x, y] = v[v.length - 1]; v.push([x + 40 + al() * 60, y + (al() - .42) * 52]); } for (const [w, a] of [[5, .05], [1.2, .17]]) { c.strokeStyle = `rgba(140,128,142,${a})`; c.lineWidth = w; c.beginPath(); c.moveTo(...v[0]); for (let j = 1; j < v.length - 1; j++) c.quadraticCurveTo(v[j][0], v[j][1], (v[j][0] + v[j + 1][0]) / 2, (v[j][1] + v[j + 1][1]) / 2); c.stroke(); } }
      const o = (n, x, y, h, r) => { c.save(); c.shadowColor = 'rgba(60,40,40,.32)'; c.shadowBlur = 10; c.shadowOffsetX = 5; c.shadowOffsetY = 7; S.img(n, x, y, {h, ay: .5, rot: r || 0}); c.restore(); };
      if (!et) { o('bol', 66, 70, 92); const q = c.createRadialGradient(60, 62, 4, 66, 66, 30); q.addColorStop(0, '#7a4526'); q.addColorStop(1, '#4a2715'); c.fillStyle = q; c.beginPath(); c.ellipse(66, 63, 29, 21, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,220,180,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(62, 60, 17, 10, .3, 3.4, 5.4); c.stroke(); o('fouet', 92, 146, 78, .5); o('tablette', 62, 226, 66); o('fraise', 112, 276, 32); o('cerises', 128, 24, 34); }
      /* le plateau de la collection */
      const [x, y, l, h] = et ? [6, 208, L - 12, 86] : [L - 246, 14, 232, 272]; c.save(); c.shadowColor = 'rgba(60,40,40,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = '#b57b48'; c.beginPath(); c.roundRect(x, y, l, h, 12); c.fill(); c.restore(); const b = c.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, '#d9a56e'); b.addColorStop(1, '#c98f57'); c.fillStyle = b; c.beginPath(); c.roundRect(x + 5, y + 5, l - 10, h - 10, 8); c.fill(); c.strokeStyle = 'rgba(120,70,30,.22)'; c.lineWidth = 1.4; for (let i = 1; i < (et ? 4 : 9); i++) { const Y = y + 5 + i * (et ? 19 : 29); c.beginPath(); c.moveTo(x + 8, Y); c.bezierCurveTo(x + l * .3, Y + 4, x + l * .6, Y - 4, x + l - 8, Y); c.stroke(); }
    }
    return {
      reussite(k, av) { if (k > av && !S.fini) { M.q = 0; tombe = N() - 1; if (k - av === 1 && N() - SUITE[av] > 1) tombe = N() - 2; } if (!M.cmd) { panneau(1); } dit(); },
      touche(q, x, y) {
        if (q === 'haut') { tenu = false; return; } if (q === 'glisse' && tenu) { const z = zone(), k = borne(Math.round((y - g.y) / g.s0), 1, Math.min(KM, N())); if (k !== M.k) { M.k = k; sk.champ.value = k; sk.redit(); dit(); g.s0 = Math.max(12, plan(N(), k).s); } return true; }
        const pres = !ferme && Math.hypot(x - bord[0], y - bord[1]) < 28; if (q === 'bas' && pres) { tenu = true; g.s0 = Math.max(12, g.s); } return pres;
      },
      dessine(t, dt) {
        const c = S.c, n = N(), k = Math.min(M.k, n), p = plan(n, k), et = S.etroit; let bouge = false; marbre(); const z = zone();
        if (!g || S.calme) g = {...p, s0: g ? g.s0 : p.s}; else for (const a of ['x', 'y', 'l', 'h', 's']) { const d = p[a] - g[a]; if (Math.abs(d) > .1) { g[a] += d * Math.min(1, dt * 11); bouge = true; } else g[a] = p[a]; }
        /* la boîte ouverte */
        const m = Math.min(9, 3 + g.s * .16), fx = ferme ? ferme.t : 0; c.save(); c.shadowColor = 'rgba(60,35,30,.42)'; c.shadowBlur = 12; c.shadowOffsetX = 4; c.shadowOffsetY = 7; c.fillStyle = '#8c5a34'; c.beginPath(); c.roundRect(g.x - m, g.y - m, g.l + 2 * m, g.h + 2 * m, 7); c.fill(); c.restore(); c.fillStyle = '#c69463'; c.beginPath(); c.roundRect(g.x - m + 1.5, g.y - m + 1.5, g.l + 2 * m - 3, g.h + 2 * m - 3, 6); c.fill(); c.fillStyle = '#fbeedd'; c.fillRect(g.x - 1, g.y - 1, g.l + 2, g.h + 2);
        for (let i = 0; i < p.q; i++) { c.fillStyle = i % 2 ? '#f6dfc4' : '#fbead6'; const X = g.x + i * g.l / p.q; c.fillRect(X, g.y, g.l / p.q + .4, g.h); } if (g.s > 11) { c.fillStyle = 'rgba(150,95,50,.17)'; for (let i = 0; i < p.q; i++) for (let j = 0; j < k; j++) { c.beginPath(); c.arc(g.x + (i + .5) * g.l / p.q, g.y + (j + .5) * g.h / k, g.s * .45, 0, 7); c.fill(); } }
        /* les chocolats vont à leur place */
        const ordre = []; if (derN && n > derN && tombe < 0 && n - derN < 3) tombe = derN; while (P.length < n) { const i = P.length; P.push({x: p.x + Math.random() * p.l, y: tombe >= 0 && i >= tombe ? -60 : p.y + Math.random() * p.h, s: p.s, v: tombe >= 0 && i >= tombe ? 4 : 9}); } P.length = n; derN = n; tombe = -1;
        P.forEach((o, i) => { const col = Math.floor(i / k), j = i % k, reste = col >= p.q, X = reste ? p.x + p.l + 26 + p.s * .5 : p.x + (col + .5) * p.s, Y = p.y + (j + .5) * p.s, d = Math.hypot(X - o.x, Y - o.y) + Math.abs(p.s - o.s); if (S.calme || d < .15) { o.x = X; o.y = Y; o.s = p.s; o.v = 9; } else { const f = Math.min(1, dt * (o.v + (i % 7) * .35)); o.x += (X - o.x) * f; o.y += (Y - o.y) * f; o.s += (p.s - o.s) * f; bouge = true; } ordre.push([o, i]); });
        ordre.sort((a, b) => a[0].y - b[0].y).forEach(([o, i]) => { if (o.s > 13) { c.fillStyle = 'rgba(70,35,20,.22)'; c.beginPath(); c.ellipse(o.x + o.s * .04, o.y + o.s * .28, o.s * .4, o.s * .2, 0, 0, 7); c.fill(); } S.img('p' + genre(i), o.x, o.y, {l: o.s * .84, ay: .54}); });
        /* mesures */
        if (!ferme) { const no = {t: 15, fond: 'rgba(255,255,255,.92)'}; S.txt(k, Math.max(S.px(13), p.x - m - S.px(16)), p.y + p.h / 2, no); if (p.r) { const serre = p.x + p.l + m + S.px(74) > (et ? S.L : S.L - 250), b = {t: 14, fond: '#ffe1b8', c: '#7a3b00'}; if (serre) S.txt('reste ' + p.r, (et ? S.L : S.L - 250) - S.px(10), Math.min(p.y + p.h + m + S.px(15), et ? 196 : 284), {...b, al: 'right'}); else S.txt('reste ' + p.r, p.x + p.l + m + S.px(13), Math.min(p.y + p.r * p.s + S.px(15), et ? 196 : 284), {...b, al: 'left'}); }
          bord = [g.x + g.l / 2, g.y + g.h + m]; const [bx, by] = bord; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5; c.fillStyle = tenu ? '#ffb300' : '#ffd23e'; c.beginPath(); c.arc(bx, by, et ? 15 : 13, 0, 7); c.fill(); c.restore(); c.strokeStyle = '#4a3600'; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx, by - 7); c.lineTo(bx, by + 7); c.moveTo(bx - 4, by - 3); c.lineTo(bx, by - 7); c.lineTo(bx + 4, by - 3); c.moveTo(bx - 4, by + 3); c.lineTo(bx, by + 7); c.lineTo(bx + 4, by + 3); c.stroke(); }
        S.txt(`${n} = ${k} × ${p.q}${p.r ? ' + ' + p.r : ''}`, z.x + z.l / 2 - (et ? 10 : 0), et ? 22 : 27, {t: et ? 17 : 25, fond: p.r ? '#fff' : '#d8f2dc', c: p.r ? '#3a2418' : '#14532d'});
        /* la collection */
        const R = places(); if (!et) S.txt(M.cmd ? `Commande de ${n}` : `Boîtes de ${n}`, S.L - 130, 38, {t: 17, c: '#4a2715'}); R.forEach((b, i) => { c.save(); c.shadowColor = 'rgba(60,30,10,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = '#5a3018'; c.fillRect(b.x - b.l / 2 + 1, b.y - b.h / 2 + 1, b.l - 2, b.h - 2); c.restore(); couvercle(b.x - b.l / 2, b.y - b.h / 2, b.l, b.h, b.a); S.txt(`${b.a} × ${b.b}`, b.x, b.ty, {t: 14, c: '#3f2212'}); });
        if (!R.length && !ferme) S.txt(et ? 'Tes boîtes fermées arrivent ici.' : 'Tes boîtes fermées', et ? S.L / 2 : S.L - 130, et ? 251 : 142, {t: 14, c: '#5a3018', gras: 0}), et || S.txt('arrivent ici.', S.L - 130, 162, {t: 14, c: '#5a3018', gras: 0});
        /* on ferme : le couvercle descend, le ruban brille, la boîte file dans la collection */
        if (ferme) { const T = ferme.t += dt * (S.calme ? 4 : 1), d = doux(borne(T / .6, 0, 1)), v = doux(borne((T - 1.1) / .6, 0, 1)), [sx, sy] = R.suiv, l = mel(g.l + 2 * m, 46, v), h = mel(g.h + 2 * m, 20, v), X = mel(g.x + g.l / 2, sx, v), Y = mel(g.y + g.h / 2, sy, v); couvercle(X - l / 2, Y - h / 2 - (1 - d) * 90, l, h, petit(n, k), borne(T / .2, 0, 1)); if (T > .6 && T < 1.1 && !S.calme) { const q = (T - .6) / .5; c.save(); c.beginPath(); c.roundRect(X - l / 2, Y - h / 2, l, h, 7); c.clip(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); const w = X - l / 2 - 60 + q * (l + 120); c.moveTo(w, Y - h / 2); c.lineTo(w + 26, Y - h / 2); c.lineTo(w - 4, Y + h / 2); c.lineTo(w - 30, Y + h / 2); c.fill(); c.restore(); } if (T > 1.75) range(); bouge = true; }
        return bouge;
      }
    };
  }
});
