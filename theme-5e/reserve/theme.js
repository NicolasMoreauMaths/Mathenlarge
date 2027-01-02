/* La réserve — Statistiques (5e). Lien : les photos de l'élève sont les données ; effectifs, fréquences, diagrammes et moyenne se calculent dessus.
   Chaque question réussie donne 2 photos. L'élève touche un animal qui passe (ou se sert du bouton). Chapitre fini : photos sans limite, sortie du soir, comparaison des deux sorties. */
MEL5({
  nom: 'reserve', titre: 'La réserve', retour: 'Retourner à la réserve',
  lien: 'Tes photos sont des données : on les compte et on les compare.', aide: 'Touche un animal pour le photographier. Chaque question réussie te donne 2 photos.',
  fiches: {'5eme_ch19_exercice1.html': 22, '5eme_ch19_exercice2.html': 15},
  images: /*PLANCHE*/{"acacia":[2,2,166,300],"acaciab":[170,2,115,260],"a0":[287,2,182,170],"a1":[471,2,140,170],"a2":[613,2,146,150],"soleil":[761,2,150,150],"a3":[2,304,143,140],"a4":[147,304,155,140],"rocher":[304,304,210,90],"nuage":[516,304,140,90],"nuageb":[658,304,137,80],"herbe":[797,304,112,70],"herbeb":[2,446,119,50]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel, n} = MEL5, DEB = 4;
    const AN = [['Éléphant', 'éléphant', 92], ['Girafe', 'girafe', 98], ['Lion', 'lion', 78], ['Singe', 'singe', 70], ['Perroquet', 'perroquet', 64]], CO = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'], CP = ['#84b9f3', '#519ced', '#2370cd', '#0f4a96'], CS = ['#257de0', '#f47230'];
    const POIDS = [[18, 30, 10, 27, 15], [27, 14, 36, 8, 15]], PET = [[30, 34, 24, 12], [42, 34, 18, 6]];
    if (!M.m) Object.assign(M, {m: [], s: [], soir: 0, car: 0, rep: 0, comp: 0, frq: 0});
    let film = null, flash = 0, file = 0, betes = [], souris = null, fx = {}, tab = null, neuf = 0;
    const serie = () => M.soir ? M.s : M.m, reste = () => DEB + 2 * S.n - M.m.length, peut = () => S.fini || reste() > 0;
    const tire = p => { let r = Math.random() * p.reduce((a, b) => a + b), i = 0; while ((r -= p[i]) > 0 && i < p.length - 1) i++; return i; };
    const eff = s => { const e = (M.car ? [0, 1, 2, 3] : AN).map(() => 0); s.forEach(v => e[M.car ? v % 10 : Math.floor(v / 10)]++); return e; }, noms = () => M.car ? ['0 petit', '1 petit', '2 petits', '3 petits'] : AN.map(a => a[0]);
    const pc = (a, b) => b ? Math.round(a / b * 100) : 0, signe = (x, d) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9 ? '=' : '≈';
    const zone = () => S.etroit ? [0, S.L] : [0, S.L - 416], carte = () => S.etroit ? [8, 8, S.L - 16, 150] : [S.L - 408, 14, 392, 272];

    /* ── les animaux ── */
    function nait(x) { const [a, b] = zone(), e = tire(POIDS[M.soir]), p = tire(PET[M.soir]), d = Math.random() < .5 ? 1 : -1; return {e, p, d, x: x == null ? (d > 0 ? a - 110 : b + 110) : x, y: (S.etroit ? 238 : 208) + Math.random() * (S.etroit ? 48 : 76), v: 20 + Math.random() * 16, t: Math.random() * 9, pris: 0}; }
    const taille = b => AN[b.e][2] * (S.etroit ? .8 : .78 + (b.y - 208) / 76 * .27), large = b => { const t = S.taille('a' + b.e); return t[0] / t[1] * taille(b); };
    const libres = () => { const [a, b] = zone(); return betes.filter(o => !o.pris && o.x > a + 20 && o.x < b - 20); };
    function cible() { const l = libres(), [a, b] = zone(), c = souris && souris[0] < b ? souris : [(a + b) / 2, 240]; return l.sort((p, q) => Math.hypot(p.x - c[0], (p.y - 35 - c[1]) * .6) - Math.hypot(q.x - c[0], (q.y - 35 - c[1]) * .6))[0]; }
    function photo(b) {
      b = b || cible(); if (!peut() || film && film.t < .3 || !b) return; if (film) film = null;
      serie().push(b.e * 10 + b.p); S.garde(); b.pris = 1; b.v *= 3; film = {e: b.e, p: b.p, t: 0, x: b.x, y: b.y - 40}; flash = S.calme ? 0 : 1; neuf = 1; dit(); panneau(1);
    }
    /* ── textes et tableau ── */
    function dit() {
      const s = serie(), N = s.length; let h;
      if (M.comp) { const a = M.m.length, b = M.s.length; h = `Matin : <b>${a}</b> photos. Soir : <b>${b}</b> photos. ` + (a !== b ? (M.frq || M.rep ? 'Les effectifs totaux sont différents : ce sont les fréquences qui se comparent.' : 'Les effectifs totaux sont différents : compare plutôt les fréquences.') : 'Les effectifs totaux sont égaux : effectifs et fréquences se comparent aussi bien.'); }
      else if (!N) h = S.n || S.fini ? 'Touche un animal pour le photographier : ce sera ta première donnée.' : 'Tes photos sont des données : on les compte et on les compare. Touche un animal pour le photographier. Chaque question réussie te donne 2 photos.';
      else if (M.car) { const e = eff(s), t = e.reduce((a, v, i) => a + v * i, 0); h = `Nombre moyen de petits par photo : (${e.map((v, i) => `${v} × ${i}`).join(' + ')}) ÷ ${N} = ${t} ÷ ${N} ${signe(t / N, 2)} <b>${n(t / N, 2)}</b>${M.rep ? '' : ' (repère rouge)'}.`; }
      else { const d = Math.floor(s[N - 1] / 10), k = eff(s)[d]; h = `Effectif total : <b>${N}</b> photo${N > 1 ? 's' : ''}. Fréquence de la valeur « ${AN[d][1]} » : ${k} ÷ ${N} ${signe(k / N, 2)} <b>${n(k / N, 2)}</b>, soit ${signe(k / N, 2) === '=' ? '' : 'environ '}${pc(k, N)} %.`; }
      S.dis(h); table();
    }
    function table() {
      if (!tab) { tab = document.createElement('div'); document.querySelector('.t5-rang').after(tab); document.head.append(Object.assign(document.createElement('style'), {textContent: '.t5-tab{border-collapse:collapse;font-size:.95rem;width:100%}.t5-tab th,.t5-tab td{border:1px solid #c9cfe6;padding:.28rem .5rem;text-align:center}.t5-tab th{background:#eef1fb;font-weight:700}@media(max-width:700px){.t5-bas button{padding:.45rem .6rem}}'})); }
      if (M.tab === undefined) M.tab = innerWidth < 700 ? 0 : 1; tab.style.display = M.tab ? '' : 'none';
      const l = M.comp ? [['Matin', M.m], ['Soir', M.s]] : [['', serie()]], col = [[M.car ? 'Petits' : 'Animal', ...(M.car ? [0, 1, 2, 3] : noms()), 'Total']];
      l.forEach(([t, s]) => { const e = eff(s), N = s.length; if (t && innerWidth < 700) { col.push([t, ...e.map(v => `${v} (${pc(v, N)} %)`), N + ' (100 %)']); return; } col.push([t ? t + ' : effectif' : 'Effectif', ...e, N], [t ? t + ' : fréquence' : 'Fréquence', ...e.map(v => pc(v, N) + ' %'), N ? '100 %' : '0 %']); });
      const lig = innerWidth < 700 ? col[0].map((_, i) => col.map(c => c[i])) : col;
      tab.innerHTML = '<table class="t5-tab">' + lig.map((r, i) => '<tr>' + r.map((v, j) => i && j ? `<td>${v}</td>` : `<th>${v}</th>`).join('') + '</tr>').join('') + '</table>';
    }
    /* ── boutons ── */
    const bas = document.querySelector('.t5-rang');
    function panneau(garde) {
      const pos = garde ? [...bas.children].indexOf(document.activeElement) : -1, r = reste(); bas.textContent = '';
      const bas1 = (t, on, f) => S.bouton(t, () => { f(); S.garde(); panneau(1); dit(); }).setAttribute('aria-pressed', !!on);
      if (!M.comp) S.bouton(S.fini ? 'Photographier' : r > 0 ? `Photographier (${r} photo${r > 1 ? 's' : ''})` : 'Photographier (réussis une question)', () => photo(), 1).disabled = !peut() || file > 0;
      if (S.fini && !M.comp) S.bouton('20 photos d\'un coup', () => { file = 20; panneau(1); }).disabled = file > 0;
      bas1('Animaux', !M.car, () => { M.car = 0; fx = {}; }); bas1('Petits', M.car, () => { M.car = 1; fx = {}; });
      bas1('Barres', !M.rep, () => { M.rep = 0; fx = {}; }); bas1('Circulaire', M.rep, () => { M.rep = 1; });
      if (S.fini) {
        bas1('Matin', !M.soir && !M.comp, () => { M.soir = M.comp = 0; betes = []; fx = {}; }); bas1('Soir', M.soir && !M.comp, () => { M.soir = 1; M.comp = 0; betes = []; fx = {}; });
        bas1('Comparer', M.comp, () => { M.comp = 1; fx = {}; }); if (!M.m.length || !M.s.length) bas.lastChild.disabled = true;
        if (M.comp && !M.rep) { bas1('Effectifs', !M.frq, () => { M.frq = 0; fx = {}; }); bas1('Fréquences', M.frq, () => { M.frq = 1; fx = {}; }); }
        if (!M.comp && serie().length) S.bouton('Recommencer', () => { serie().length = 0; fx = {}; S.garde(); panneau(); dit(); });
      }
      bas1('Tableau', M.tab, () => { M.tab = +!M.tab; });
      if (pos >= 0 && bas.children[pos]) bas.children[pos].focus({preventScroll: true});
    }
    dit(); panneau();

    /* ── les diagrammes ── */
    const glisse = (k, v, dt) => { const a = fx[k] === undefined ? 0 : fx[k]; return fx[k] = S.calme || Math.abs(a - v) < .005 * (Math.abs(v) + .1) ? v : a + (v - a) * Math.min(1, dt * 7); };
    function diagramme(dt) {
      const c = S.c, [x, y, l, h] = carte(), L = M.comp ? [M.m, M.s] : [serie()], E = L.map(eff), K = E[0].length, T = L.map(s => s.length), frq = M.comp && M.frq, et = S.etroit;
      c.fillStyle = 'rgba(70,40,10,.25)'; c.beginPath(); c.roundRect(x + 3, y + 5, l, h, 12); c.fill(); c.fillStyle = '#fffdf7'; c.beginPath(); c.roundRect(x, y, l, h, 12); c.fill();
      const ic = (i, px, py, t) => M.car ? S.txt(noms()[i], px, py - t * (S.etroit ? .3 : .45), {t: 13, c: '#4c5170'}) : S.img('a' + i, px, py, {h: t});
      if (!M.rep) {
        const ti = M.comp ? (frq ? 'Fréquence (en %)' : 'Effectif') : 'Effectif', ht = S.px(17), x0 = x + S.px(et ? 30 : 36), x1 = x + l - 12, yb = y + h - (et ? 34 : 44), yh = y + ht + S.px(et ? 11 : 20), pas = (x1 - x0) / K;
        const V = E.map((e, s) => e.map(v => frq ? (T[s] ? v / T[s] * 100 : 0) : v)), mx = Math.max(frq ? 20 : 5, ...V.flat()), gr = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(g => mx / g <= (et ? 2.5 : 5)) || 1000, ht2 = glisse('max', Math.ceil(mx * 1.06 / gr) * gr, dt) || 1;
        S.txt(ti, x + 12, y + ht * .5 + 5, {t: 13, al: 'left', c: '#4c5170'});
        if (M.comp) ['Matin', 'Soir'].forEach((t, s) => { const lx = x + l - S.px(62) - (1 - s) * S.px(74); c.fillStyle = CS[s]; c.beginPath(); c.roundRect(lx, y + ht * .5, 11, 11, 3); c.fill(); S.txt(t, lx + 16, y + ht * .5 + 6, {t: 13, al: 'left', c: '#2a2f55'}); });
        c.lineWidth = 1; for (let g = 0; g <= Math.ceil(mx * 1.06 / gr) * gr + .1; g += gr) { const gy = yb - g / ht2 * (yb - yh); if (gy < yh - 3) continue; c.strokeStyle = g ? '#e6e5de' : '#9aa0b8'; c.beginPath(); c.moveTo(x0, gy); c.lineTo(x1, gy); c.stroke(); S.txt(g, x0 - 6, gy, {t: 13, al: 'right', c: '#6a6f8c', gras: 0}); }
        const lb = Math.min(M.comp ? 22 : 30, pas * (M.comp ? .36 : .5));
        for (let i = 0; i < K; i++) { const m = x0 + pas * (i + .5); L.forEach((_, s) => { const v = glisse('b' + s + i, V[s][i], dt), bx = M.comp ? m - lb - 1 + s * (lb + 2) : m - lb / 2, bh = v / ht2 * (yb - yh); if (bh > .5) { c.fillStyle = M.comp ? CS[s] : M.car ? CO[0] : CO[i]; c.beginPath(); c.roundRect(bx, yb - bh, lb, bh, [Math.min(4, bh), Math.min(4, bh), 0, 0]); c.fill(); } if (V[s][i] && !(M.comp && et)) S.txt(Math.round(V[s][i]), bx + lb / 2, yb - bh - S.px(9), {t: 13}); }); ic(i, m, y + h - (et ? 5 : 8), et ? 24 : 30); }
        if (M.car && !M.comp && T[0]) { const mo = glisse('mo', E[0].reduce((a, v, i) => a + v * i, 0) / T[0], dt), mX = x0 + pas * (mo + .5); c.fillStyle = '#c22b3a'; c.beginPath(); c.moveTo(mX, yb + 1); c.lineTo(mX - (et ? 5 : 7), yb + (et ? 9 : 12)); c.lineTo(mX + (et ? 5 : 7), yb + (et ? 9 : 12)); c.fill(); }
      } else {
        const R = et ? (M.comp ? 43 : 56) : M.comp ? 74 : 92, cy = et ? y + h / 2 + (M.comp ? 8 : 0) : M.comp ? y + 112 : y + h / 2 - 2, P = L.map((_, s) => et ? (M.comp ? x + 54 + s * 106 : x + 76) : M.comp ? x + 104 + s * 184 : x + 112);
        L.forEach((_, s) => { let a = -Math.PI / 2; if (!T[s]) { c.fillStyle = '#e9e8e1'; c.beginPath(); c.arc(P[s], cy, R, 0, 7); c.fill(); return; } E[s].forEach((v, i) => { const f = glisse('p' + s + i, v / T[s], dt) * Math.PI * 2; if (f < .001) return; c.fillStyle = (M.car ? CP : CO)[i]; c.beginPath(); c.moveTo(P[s], cy); c.arc(P[s], cy, R, a, a + f); c.closePath(); c.fill(); c.strokeStyle = '#fffdf7'; c.lineWidth = 2; c.stroke(); a += f; }); if (M.comp) S.txt(['Matin', 'Soir'][s], P[s], cy - R - S.px(10), {t: 14}); });
        /* légende : image, nom et fréquence */
        for (let i = 0; i < K; i++) { let lx, ly; if (et) { lx = x + (M.comp ? 228 : 158) + (M.comp ? 0 : Math.floor(i / 3) * 158); ly = M.comp ? y + 16 + i * 26 : y + 30 + (i % 3) * 40; } else if (M.comp) { lx = x + 16 + (i % 3) * 126; ly = y + 220 + Math.floor(i / 3) * 30; } else { lx = x + (S.L < 1000 ? 213 : 224); ly = y + 44 + i * 46; }
          c.fillStyle = (M.car ? CP : CO)[i]; c.beginPath(); c.roundRect(lx, ly - 7, 14, 14, 4); c.fill(); if (!M.car && !M.comp) S.img('a' + i, lx + 34, ly + 13, {h: 27}); const tx = lx + (M.car || M.comp ? 22 : 54); S.txt(M.comp ? noms()[i] + (et ? ' : ' + E.map((e, s) => pc(e[i], T[s]) + ' %').join(' et ') : '') : et ? pc(E[0][i], T[0]) + ' %' + (M.car ? ' : ' + noms()[i] : '') : noms()[i] + ' : ' + pc(E[0][i], T[0]) + ' %', tx, ly, {t: et || S.L < 1000 ? 13 : 14, al: 'left'}); }
      }
    }
    return {
      reussite(k, av) { panneau(1); dit(); if (S.loin && k > av) { if (!betes.length) betes = [nait(S.L * .4)]; photo(libres()[0] || (betes[0] = nait((zone()[1]) * .5))); } },
      taille() { betes = []; fx = {}; if (tab) table(); },
      touche(q, x, y) {
        if (q === 'survol') souris = [x, y]; if (q === 'haut' || q === 'glisse' || M.comp) return; const d = libres().sort((a, b) => b.y - a.y).find(b => Math.abs(x - b.x) < Math.max(26, large(b) * .55) && y < b.y + 10 && y > b.y - Math.max(52, taille(b)) - 6);
        if (d && q === 'bas' && !file) photo(d); return !!d && peut();
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, soir = M.soir && !M.comp, et = S.etroit, [za, zb] = zone(), ho = et ? 200 : 176;
        /* la savane */
        const g = c.createLinearGradient(0, 0, 0, ho); (soir ? ['#5b4a8a', '#e8757a', '#ffc27a'] : ['#8fd0ee', '#c9ebf5', '#fff3d2']).forEach((k, i) => g.addColorStop(i / 2, k)); c.fillStyle = g; c.fillRect(0, 0, L, ho + 20);
        S.img('soleil', zb * (soir ? .62 : .2), soir ? ho - 8 : et ? 200 : 92, {h: soir ? 92 : 70, a: soir ? .95 : et ? 0 : .9});
        if (!et) { const d = S.calme ? 0 : t * 3; [[60, 74, 'nuage', 40], [330, 50, 'nuageb', 34], [560, 96, 'nuage', 28]].forEach(([x, y, k, h]) => S.img(k, (x + d) % (zb + 160) - 80, y, {h, a: soir ? .45 : .9})); }
        const col = (y, a, k, f, p) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= L + 10; x += 10) c.lineTo(x, y + Math.sin(x / k + p) * a + Math.sin(x / k * .43 + p) * a * .6); c.lineTo(L + 10, 300); c.fill(); };
        col(ho - 18, 8, 92, soir ? '#c8745f' : '#dfc07c', 1); col(ho - 4, 5, 130, soir ? '#b9694a' : '#e6bb62', 3);
        const ar = et ? [[34, ho + 4, 46, 'acaciab'], [458, ho + 6, 48, 'acacia']] : [[64, ho + 8, 122, 'acacia'], [zb * .47, ho - 4, 78, 'acaciab'], [zb - 34, ho + 4, 104, 'acaciab']]; ar.forEach(([x, y, h, k]) => S.img(k, x, y, {h}));
        const s = c.createLinearGradient(0, ho, 0, 300); s.addColorStop(0, soir ? '#c07a45' : '#efc768'); s.addColorStop(1, soir ? '#8c4f38' : '#dba446'); c.fillStyle = s; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= L + 10; x += 10) c.lineTo(x, ho + 10 + Math.sin(x / 110) * 4); c.lineTo(L + 10, 300); c.fill();
        c.fillStyle = 'rgba(255,240,190,.28)'; [[.2, 226, 90], [.62, 250, 130], [.85, 218, 70], [.35, 282, 110]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(zb * x, y, r, r * .07, 0, 0, 7); c.fill(); });
        S.img('rocher', zb * .76, ho + 30, {h: et ? 26 : 36}); [[.06, 40], [.3, 24], [.55, 32], [.9, 44]].forEach(([x, y], i) => S.img(i % 2 ? 'herbe' : 'herbeb', zb * x, ho + y, {h: 20 + i * 2}));
        /* les animaux */
        const nb = et ? 3 : 4; if (!betes.length) for (let i = 0; i < nb; i++) betes.push(nait(za + (zb - za) * (i + .5) / nb + Math.random() * 30 - 15));
        if (!S.calme) betes.forEach(b => { b.x += b.d * b.v * dt; b.t += dt * (b.pris ? 2.4 : 1); }); else if (betes.some(b => b.pris) && !film) betes = betes.map(b => b.pris ? nait(b.x) : b);
        betes = betes.filter(b => b.x > za - 190 && b.x < zb + 190); while (libres().length + betes.filter(b => !b.pris && (b.x <= za + 20 || b.x >= zb - 20)).length < nb) betes.push(nait());
        const vise = !M.comp && peut() && !file ? cible() : null;
        c.save(); c.beginPath(); c.rect(za, 0, et ? L : zb + 30, 300); c.clip();
        betes.sort((a, b) => a.y - b.y).forEach(b => {
          const H = taille(b), w = large(b), pas = Math.sin(b.t * 7), un = (x, h, l, k) => { const q = Math.sin(b.t * 7 + k); c.fillStyle = 'rgba(90,50,10,.22)'; c.beginPath(); c.ellipse(x, b.y - 1, l * .46, h * .09, 0, 0, 7); c.fill(); S.img('a' + b.e, x, b.y - Math.abs(q) * h * .045, {h, miroir: b.d < 0, rot: q * .035}); };
          for (let i = b.p; i > 0; i--) un(b.x - b.d * (w * .46 + i * w * .46 - w * .1), H * .5, w * .5, i * 1.7); un(b.x, H, w, 0);
          if (b === vise) { const a = b.x - w * .62, e = b.x + w * .62, h = b.y - H - 8, d = b.y + 7, k = 12; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.shadowColor = 'rgba(60,30,0,.5)'; c.shadowBlur = 4; [[a, h, 1, 1], [e, h, -1, 1], [a, d, 1, -1], [e, d, -1, -1]].forEach(([x, y, i, j]) => { c.beginPath(); c.moveTo(x + k * i, y); c.lineTo(x, y); c.lineTo(x, y + k * j); c.stroke(); }); c.shadowBlur = 0; }
        });
        S.img('herbe', zb * .14, 304, {h: 34}); S.img('herbeb', zb * .5, 306, {h: 24}); S.img('herbe', zb * .93, 306, {h: 38}); c.restore();
        diagramme(dt);
        /* la photo qui vient d'être prise */
        if (film) { const f = film, T = f.t += dt * (S.calme ? 3 : 1), v = doux(borne((T - 1.1) / .55, 0, 1)), a = doux(borne(T / .25, 0, 1)), [cx, cy, cl, ch] = carte(), x0 = borne(f.x, 70, zb - 70), y0 = et ? 216 : 150, x = mel(x0, cx + cl * (f.e + .5) / 5, v), y = mel(y0, cy + ch * .6, v), k = mel(.6, et ? .9 : 1.15, a) * (1 - v * .75);
          c.save(); c.translate(x, y); c.rotate(-.05 + v * .3); c.scale(k, k); c.globalAlpha = a * (1 - borne((v - .8) / .2, 0, 1)); c.shadowColor = 'rgba(40,20,0,.4)'; c.shadowBlur = 12; c.fillStyle = '#fff'; c.fillRect(-58, -58, 116, 122); c.shadowBlur = 0; const q = c.createLinearGradient(0, -50, 0, 32); q.addColorStop(0, soir ? '#e8757a' : '#a9dcf0'); q.addColorStop(.62, soir ? '#ffc27a' : '#fff3d2'); q.addColorStop(.63, '#e8bd5e'); q.addColorStop(1, '#dba446'); c.fillStyle = q; c.fillRect(-50, -50, 100, 82); S.img('a' + f.e, f.p ? 14 : 0, 26, {h: 62}); for (let i = 0; i < f.p; i++) S.img('a' + f.e, -36 + i * 13, 29 + i, {h: 25}); S.txt(f.p ? f.p + ' petit' + (f.p > 1 ? 's' : '') : 'aucun petit', 0, 48, {t: 13}); c.restore(); if (T > 1.7) film = null; }
        if (file > 0) { const k = S.calme ? file : 1; for (let i = 0; i < k; i++) serie().push(tire(POIDS[M.soir]) * 10 + tire(PET[M.soir])); file -= k; if (!S.calme && file % 5 === 0) flash = .5; S.garde(); dit(); if (!file) panneau(1); }
        if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash * .75})`; c.fillRect(0, 0, L, 300); flash -= dt * 4; }
        return !S.calme || !!film || file > 0;
      }
    };
  }
});
