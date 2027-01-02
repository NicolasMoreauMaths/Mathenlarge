/* La traversée en van — Proportionnalité, partie 2 (5e). Lien : échelle de la carte, durée du trajet, pourcentage du réservoir, trois situations de proportionnalité.
   Chaque question réussie paie un plein, donc une étape : l'élève mesure la distance sur la carte, choisit sa vitesse et doit arriver à l'heure. Chapitre fini : étapes au choix, de jour ou de nuit, et route libre. */
MEL5({
  nom: 'van', titre: 'La traversée en van', retour: 'Reprendre la route',
  lien: '1 cm de carte pour 50 km ; à vitesse constante, deux fois plus de distance en deux fois plus de temps : tout est proportionnel.', aide: 'Chaque question réussie te paie un plein pour une étape.',
  fiches: {'5eme_ch14_exercice1.html': 18, '5eme_ch14_exercice2.html': 10, '5eme_ch14_exercice3.html': 12, '5eme_ch10_exercice4.html': 13, '5eme_ch10_exercice5.html': 16},
  images: /*PLANCHE*/{"nuages":[2,2,512,200],"nuages2":[2,204,512,200],"collines":[2,406,512,200],"monts":[2,608,512,200],"van":[516,608,366,190],"pin2":[884,608,56,190],"palme":[2,810,123,180],"camion":[127,810,322,170],"fut":[451,810,71,170],"pin1":[524,810,87,170],"pin3":[613,810,55,170],"neige1":[670,810,93,160],"neige2":[765,810,95,160],"chene":[862,810,87,150],"gros":[2,992,95,150],"palme2":[99,992,108,150],"roc1":[209,992,131,150],"roc3":[342,992,148,150],"m1":[492,992,214,150],"m2":[708,992,267,150],"m3":[2,1144,109,150],"suv":[113,1144,201,110],"voile":[316,1144,87,110],"soleil":[405,1144,90,90],"roc2":[497,1144,181,80],"tente":[680,1144,123,80],"chalet":[805,1144,62,80],"lune":[869,1144,78,80],"buis":[2,1296,85,60],"ble":[89,1296,56,60],"bois":[147,1296,103,60],"champi":[252,1296,51,50],"a3":[305,1296,21,50],"p1":[328,1296,42,50],"ch":[372,1296,64,50],"a4":[438,1296,21,50],"tas":[461,1296,134,40],"h1":[597,1296,54,36],"h2":[653,1296,39,36],"canoe":[694,1296,179,34],"a1":[875,1296,16,34],"a2":[893,1296,12,34]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel, n} = MEL5, T5 = document.querySelector('.t5');
    /* les villes, en cm sur la carte ; l'étape i va de la ville i à la suivante : longueur (cm), vitesse qui convient (km/h), heure de départ (min), paysage */
    const V = [['Vertpré', 1.741, .079], ['Grandbois', 2.149, 2.037], ['Rocmont', 5.028, 1.195], ['Hauteville', 6.126, .173], ['Port-Clair', 10.124, .313], ['Belledune', 8.603, 2.899], ['Lacroix', 6.343, 1.831], ['Montblanc', 4.972, 3.288], ['Givrac', .997, 3.728], ['Neigeval', .149, 3.196]];
    const ET = [[2, 50, 480, 0], [3, 60, 570, 1], [1.5, 50, 840, 2], [4, 80, 420, 0], [3, 100, 990, 3], [2.5, 50, 600, 3], [2, 80, 1080, 1], [4, 60, 1230, 2], [1, 100, 780, 4], [3.5, 70, 990, 4]];
    const PAYS = [{sol: '#7cc36a', bas: '#62a955', l: ['chene', 'm1', 'buis', 'ble', 'gros', 'ble', 'm2', 'fut']}, {sol: '#4f9a5a', bas: '#3f834b', l: ['pin1', 'pin2', 'pin3', 'bois', 'pin2', 'champi', 'pin1', 'tente']}, {sol: '#a3ad8c', bas: '#8b9676', l: ['roc1', 'pin3', 'roc2', 'roc3', 'pin1', 'm3', 'roc2', 'pin2']}, {sol: '#ecd9a0', bas: '#dcc383', l: ['palme', 'palme2', 'canoe', 'palme', 'm3', 'buis', 'palme2', 'palme']}, {sol: '#f3f8fd', bas: '#dfeaf4', l: ['neige1', 'neige2', 'tas', 'neige1', 'm2', 'chalet', 'neige2', 'tas']}];
    if (M.e == null) Object.assign(M, {e: 0, v: 60, arr: 0, km: 0, nuit: 0, route: 0});
    const k = () => M.e % 10, et = () => ET[k()], D = () => et()[0] * 50, prevu = () => D() / et()[1] * 60, dep = () => M.nuit ? 1320 : et()[2], reste = () => S.n - M.e;
    const h2 = m => { m = Math.round(m) % 1440; return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); }, dur = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + String(r).padStart(2, '0') : '') : r + ' min'; };
    let mode = M.arr ? 'arrive' : 'pret', km = M.arr ? D() : 0, route = 300, regle = null, tient = null, elan = 0, arret = 0, croise = 2, bRoule, bRegle, bRefait, bNuit, bLibre, bChoix, rV, tab;
    const peut = () => S.fini || reste() > 0;

    /* ── la carte : U unités pour 1 cm ── */
    const U = () => S.etroit ? 37 : 34, CX = () => S.etroit ? (S.L - 11.7 * 37) / 2 : 14, CY = 12, P = i => { const q = V[(i + 10) % 10]; return [CX() + (q[1] + .75) * U(), CY + (q[2] + .62) * U()]; };
    const pose = () => { const a = P(k()), b = P(k() + 1), [g, d] = a[0] < b[0] ? [a, b] : [b, a]; regle = {x: g[0], y: g[1], a: Math.atan2(d[1] - g[1], d[0] - g[0]), ok: 1}; };
    const range = () => { regle = {x: CX() + U() * 2.9, y: CY + U() * 4.3, a: 0}; }; range();

    const st = document.createElement('style'); st.textContent = '.t5-rou{justify-self:start;border-collapse:collapse;font-size:1rem;font-weight:600}.t5-rou th,.t5-rou td{border:2px solid #c9cfe6;padding:.35rem .8rem;text-align:center;min-width:3.6em}.t5-rou th{background:#eef1fb;font-weight:700;color:#2a2f55}.t5-rou .moi{background:#fff8e4}.t5-rou .bon{background:#dff5e3}@media(max-width:700px){.t5-rou{width:100%}.t5-rou th,.t5-rou td{padding:.3rem .2rem;min-width:0}.t5-rou td{width:19%}}'; document.head.append(st);
    tab = document.createElement('table'); tab.className = 't5-rou'; T5.querySelector('.t5-rang').before(tab);
    function tableau() {
      const v = M.v, su = mode === 'arrive' || mode === 'libre', d = Math.round(km), m = su ? (mode === 'libre' ? d / v * 60 : D() / v * 60) : 0, c = mode === 'arrive' && juste() ? 'moi bon' : 'moi', tit = mode === 'libre' ? 'parcouru' : 'étape';
      const h = `<tr><th>Durée</th><td>1 h</td><td>30 min</td><td class="${c}">${su ? dur(m) : '?'}</td></tr><tr><th>Distance (km)</th><td>${v}</td><td>${n(v / 2, 1)}</td><td class="${c}">${su ? d : '?'}</td></tr><tr><th>Essence (%)</th><td>${n(v / 5, 1)}</td><td>${n(v / 10, 1)}</td><td class="${c}">${su ? n(d / 5, 0) : '?'}</td></tr>`;
      if (tab.innerHTML !== h && tab._h !== h) { tab.innerHTML = h; tab._h = h; tab.setAttribute('aria-label', 'Tableau de proportionnalité, colonne ' + tit); }
    }
    const juste = () => Math.abs(D() / M.v * 60 - prevu()) < 1;
    function consigne() {
      const a = V[k()][0], b = V[(k() + 1) % 10][0];
      if (mode === 'libre') S.dis(km >= 500 ? '<b>Panne sèche !</b> 500 km, c\'est 100 % du réservoir. Refais le plein pour repartir.' : 'Route libre : change de vitesse quand tu veux. À vitesse constante, la distance est proportionnelle à la durée.');
      else if (mode === 'arrive') {
        const m = D() / M.v * 60, e = Math.round(m - prevu()), h = Math.floor(m / 60), r = Math.round(m - h * 60), km1 = h * M.v;
        const det = h && r ? `${km1} km en ${h} h, puis ${n(D() - km1, 0)} km en ${r} min` : h ? `${M.v} km en 1 h, donc ${D()} km en ${h} h` : `${M.v} km en 1 h, donc ${D()} km en ${r} min`;
        S.dis((juste() ? `<b>Arrivée à l'heure !</b> ` : `<b>Arrivée à ${h2(dep() + m)}, avec ${dur(Math.abs(e))} ${e > 0 ? 'de retard' : 'd\'avance'}.</b> `) + `${det}. ${et()[0].toString().replace('.', ',')} cm sur la carte, c'est ${D()} km, soit ${D() / 5} % du réservoir.`);
      }
      else if (!peut()) S.dis(M.e ? 'Le réservoir est vide. Réussis une question pour payer le prochain plein.' : '1 cm de carte pour 50 km ; à vitesse constante, deux fois plus de distance en deux fois plus de temps : tout est proportionnel. Chaque question réussie te paie un plein pour une étape.');
      else S.dis(`De <b>${a}</b> à <b>${b}</b>. Tu pars à ${h2(dep())} et on t'attend à <b>${h2(dep() + prevu())}</b>. Mesure l'étape avec la règle, puis choisis ta vitesse.`);
    }
    function suite() { mode = 'pret'; km = 0; M.arr = 0; range(); }
    function action() {
      if (mode === 'arrive') { M.e++; suite(); } else if (mode === 'pret' && peut()) { mode = 'roule'; km = 0; } else if (mode === 'libre') { if (km >= 500) { M.route = km = 0; } else { suite(); } }
      S.garde(); maj();
    }
    function arrive() { mode = 'arrive'; km = D(); M.arr = 1; M.km += D(); S.garde(); maj(); }
    function maj() {
      if (!bRoule) {
        bRoule = S.bouton('', action, 1); bRegle = S.bouton('', () => { regle.ok ? range() : pose(); maj(); }); bRefait = S.bouton('Refaire l\'étape', () => { suite(); S.garde(); maj(); });
        rV = S.regle(v => `Vitesse : ${v} km/h`, 30, 130, 10, M.v, v => { M.v = v; if (mode === 'libre') { M.dur = 0; km = 0; } S.garde(); maj(); });
      }
      if (S.fini && !bNuit) {
        bChoix = S.bouton('Changer d\'étape', () => { M.e++; suite(); S.garde(); maj(); });
        bNuit = S.bouton('Rouler de nuit', () => { M.nuit = M.nuit ? 0 : 1; S.garde(); maj(); }); bLibre = S.bouton('Route libre', () => { mode = 'libre'; km = 0; range(); maj(); });
      }
      const r = reste(); bRoule.textContent = mode === 'arrive' ? 'Étape suivante' : mode === 'libre' ? (km >= 500 ? 'Faire le plein' : 'Revenir aux étapes') : peut() ? 'Rouler' + (S.fini ? '' : ` (${r} plein${r > 1 ? 's' : ''})`) : 'Rouler (réussis une question)';
      bRoule.disabled = mode === 'roule' || mode === 'pret' && !peut(); bRegle.textContent = regle.ok ? 'Ranger la règle' : 'Poser la règle'; bRegle.disabled = mode === 'roule' || mode === 'libre'; bRefait.style.display = mode === 'arrive' && !juste() ? '' : 'none'; rV.champ.disabled = mode === 'roule' || mode === 'arrive';
      if (bNuit) { bNuit.textContent = M.nuit ? 'Rouler de jour' : 'Rouler de nuit'; bChoix.disabled = bLibre.disabled = mode === 'roule' || mode === 'libre'; }
      tableau(); consigne();
    }

    /* ── le dessin ── */
    const heure = () => mode === 'libre' ? (M.nuit ? 1320 : 600) + km / M.v * 60 : dep() + km / M.v * 60;
    const couche = (nom, y, h, d, a) => { const l = h * S.taille(nom)[0] / S.taille(nom)[1]; for (let x = -((d % l) + l) % l; x < S.L; x += l - .7) S.img(nom, x, y, {ax: 0, ay: 0, h, a}); };
    const has = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
    const paysage = () => mode === 'libre' ? Math.floor(route / 2600) % 5 : et()[3];
    function decor(t, p) {
      const c = S.c, L = S.L, Y = S.etroit ? 236 : 226, q = PAYS[p], hm = S.etroit ? .62 : 1, H0 = heure() / 60 % 24, noir = borne(H0 < 12 ? (7.2 - H0) / 1.6 : (H0 - 18.6) / 2.2, 0, 1), rose = borne(1 - Math.abs(H0 - 19) / 1.6, 0, 1);
      const g = c.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, '#79c3f2'); g.addColorStop(1, '#dff3fd'); c.fillStyle = g; c.fillRect(0, 0, L, Y); if (rose) { const r = c.createLinearGradient(0, 40, 0, Y); r.addColorStop(0, 'rgba(255,150,90,0)'); r.addColorStop(1, 'rgba(255,140,80,.75)'); c.globalAlpha = rose; c.fillStyle = r; c.fillRect(0, 0, L, Y); c.globalAlpha = 1; }
      if (noir < .5) S.img('soleil', L * .55, S.etroit ? -99 : 78 + 50 * rose, {h: 62, a: 1 - noir * 2}); couche('nuages2', Y - 150, 150, route * .03 + t * 2, .9); couche('nuages', Y - 105, 120, route * .05 + 300 + t * 3, .95);
      couche(p === 2 || p === 4 ? 'monts' : 'collines', Y - (p === 2 || p === 4 ? 118 : 70), 150, route * .1, p === 3 ? 0 : .95);
      if (p === 3) { const m = c.createLinearGradient(0, Y - 46, 0, Y); m.addColorStop(0, '#3f9fd8'); m.addColorStop(1, '#7fd3e8'); c.fillStyle = m; c.fillRect(0, Y - 46, L, 50); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < L / 46; i++) c.fillRect((i * 97 - route * .12 + t * 5) % (L + 60) + (i * 97 - route * .12 + t * 5 < 0 ? L + 60 : 0) - 30, Y - 40 + has(i) * 34, 18 + has(i + 9) * 16, 1.6); for (let i = 0; i < 3; i++) S.img('voile', ((i * L / 2.4 - route * .16) % (L + 120) + L + 120) % (L + 120) - 60, Y - 20 + 2 * Math.sin(t * 1.4 + i), {h: 40 * hm + 6}); }
      c.fillStyle = q.sol; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= L + 20; x += 20) c.lineTo(x, Y - 4 - 7 * Math.sin((x + route * .35) / 90) - 4 * Math.sin((x + route * .35) / 37)); c.lineTo(L + 20, 300); c.fill();
      for (const [pas, v, y, e, dec] of [[120, .42, Y + 2, .52, 50], [150, .72, Y + 16, .78, 0]]) { const pp = pas * (S.etroit ? .72 : 1), i0 = Math.floor((route * v - 120) / pp); for (let i = i0; i * pp - route * v < L + 140; i++) { const nm = q.l[Math.floor(has(i + dec) * q.l.length)], x = i * pp + has(i + 3 + dec) * 50 - route * v; S.img(nm, x, y + has(i + 7) * 4, {h: S.taille(nm)[1] * e * hm}); } }
      /* la route */
      const r0 = Y + 20; c.fillStyle = q.bas; c.fillRect(0, r0 - 3, L, 90); c.fillStyle = '#4b5068'; c.fillRect(0, r0 + 2, L, 44); c.fillStyle = '#686e8a'; c.fillRect(0, r0 + 2, L, 2); c.fillStyle = '#3b4056'; c.fillRect(0, r0 + 44, L, 3); c.fillStyle = '#f4f1e4'; for (let x = -(route % 84); x < L; x += 84) c.fillRect(x, r0 + 20, 42, 3);
      return {noir, r0, hm};
    }
    function carte() {
      const c = S.c, u = U(), x = CX(), y = CY, l = 11.7 * u, h = 4.78 * u; c.save(); c.shadowColor = 'rgba(20,30,60,.35)'; c.shadowBlur = 12 * 1.5; c.shadowOffsetY = 4; c.fillStyle = '#8fd0ea'; c.beginPath(); c.roundRect(x, y, l, h, 10); c.fill(); c.restore();
      c.save(); c.beginPath(); c.roundRect(x, y, l, h, 10); c.clip();
      const Q = (a, b) => [x + (a + .75) * u, y + (b + .62) * u], tache = (a, b, r, co, ry) => { c.fillStyle = co; c.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30 * 6.2832, k2 = 1 + .1 * Math.sin(3 * t + a) + .07 * Math.sin(5 * t + b); c[i ? 'lineTo' : 'moveTo'](...Q(a + Math.cos(t) * r * k2, b + Math.sin(t) * (ry || r) * k2)); } c.fill(); };
      const cote = d => { c.beginPath(); [[-.6, -.9], [4, -.85], [8, -.9], [10.75, -.35], [10.7, 1], [9.9, 2], [9.35, 3.35], [7.9, 3.55], [6.6, 2.9], [5.9, 3.95], [3, 4.4], [-.9, 4.5], [-.95, 2]].forEach((p, i, A) => { const q = A[(i + 1) % A.length], m = Q((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); i ? c.quadraticCurveTo(...Q(...p), ...m) : c.moveTo(...m); if (i === A.length - 1) c.quadraticCurveTo(...Q(...A[0]), ...Q((A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2)); }); c.closePath(); };
      cote(); c.strokeStyle = '#b9e4f4'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#dbe8b4'; c.fill(); c.strokeStyle = '#f0e2b0'; c.lineWidth = 2.5; c.stroke(); c.save(); cote(); c.clip();
      tache(3.5, 1.5, 1.5, '#b5d48c', .9); tache(5.7, 2.6, 1.2, '#b5d48c', .75); tache(5.7, .5, 1.1, '#d5cdb5', .8); tache(3.4, 3.4, 1.6, '#d5cdb5', .7); tache(.3, 3, 1.7, '#fbfdff', 1.5); tache(9.7, 1.8, .9, '#f4e6b4', 1.7); c.restore();
      const o = [['a1', 3.2, 2], ['a2', 4, 1.15], ['a4', 2.9, 1.15], ['ch', 7.2, .9], ['h1', 8.9, .95], ['h2', .5, 1], ['a3', .5, 2.5], ['a3', 1.2, 2.9], ['a4', 3.7, 2.9], ['a1', 7.5, 1.9], ['p1', 9.5, 2.3], ['p1', 10.1, 1.3], ['a2', 5.2, 2.5], ['a1', 8.1, .9], ['h1', 2.3, 3]]; for (const i of o) S.img(i[0], ...Q(i[1], i[2]), {h: u * (i[0] === 'ch' ? .75 : .62), a: .9});
      c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = P(i), b = P(i + 1), fait = i < k() || S.fini && i !== k(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = i === k() ? '#d8433f' : fait ? '#5b6fb5' : '#a9a487'; c.lineWidth = i === k() ? 3 : 2; c.setLineDash(i === k() || fait ? [] : [2, 5]); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]); }
      for (let i = 0; i < 10; i++) { const a = P(i), m = i === k() || i === (k() + 1) % 10; c.fillStyle = m ? '#d8433f' : '#5d5a49'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(...a, m ? 5 : 3.4, 0, 7); c.fill(); c.stroke(); }
      /* l'échelle */
      const ex = x + l - 14, ey = y + h - 11; c.strokeStyle = '#2a2f55'; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - u, ey - 4); c.lineTo(ex - u, ey); c.lineTo(ex, ey); c.lineTo(ex, ey - 4); c.stroke(); c.restore();
      S.txt('1 cm pour 50 km', ex + 4, ey - 15, {t: 13, al: 'right'});
      { const a = P(k()), b = P(k() + 1), [g, d] = a[0] < b[0] ? [a, b] : [b, a], an = Math.atan2(d[1] - g[1], d[0] - g[0]), nx = Math.sin(an), ny = -Math.cos(an), pres = Math.abs(nx) <= .6 && d[0] - g[0] < u * 2;
        for (const [q, i] of [[a, k()], [b, (k() + 1) % 10]]) { const o = {t: 13, fond: 'rgba(255,255,255,.93)'}; if (nx < -.6 && q[0] < x + 90 && q[1] > y + 60) S.txt(V[i][0], q[0] + 4, q[1] + 20, o); else if (Math.abs(nx) > .6) S.txt(V[i][0], q[0] + Math.sign(nx) * 16, q[1], {...o, al: nx > 0 ? 'left' : 'right'}); else S.txt(V[i][0], q[0] + (pres && q === d ? u : 0), q[1] + ny * 19, o); } }
      if (mode !== 'libre') { const a = P(k()), b = P(k() + 1), f = borne(km / D(), 0, 1), vx = mel(a[0], b[0], f), vy = mel(a[1], b[1], f); if (mode === 'roule' || f) S.img('van', vx, vy + 5, {h: 15, miroir: b[0] < a[0]}); }
      /* la règle */
      if (mode !== 'libre' && mode !== 'roule') { c.save(); c.translate(regle.x, regle.y); c.rotate(regle.a); c.shadowColor = 'rgba(20,30,60,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = 'rgba(255,214,92,.88)'; c.beginPath(); c.roundRect(-8, 0, u * 5 + 16, 25, 4); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#7a5a10'; for (let i = 0; i <= 50; i++) { c.lineWidth = i % 5 ? .7 : 1.3; c.beginPath(); c.moveTo(i * u / 10, 0); c.lineTo(i * u / 10, i % 10 ? i % 5 ? 4 : 7 : 9); c.stroke(); } for (let i = 0; i <= 5; i++) S.txt(i + (i === 5 ? '' : ''), i * u, 17, {t: 13, c: '#4d3806'}); c.restore(); }
    }
    function bord(noir) {                                              // l'heure et le réservoir
      const c = S.c, ess = 100 - (mode === 'libre' ? km : mode === 'arrive' ? D() : km) / 5, co = ess > 40 ? '#3fae63' : ess > 15 ? '#f0a92e' : '#d8433f', v = peut() || mode !== 'pret' ? ess : 0;
      if (S.etroit) { const y = 208; S.txt(h2(heure()), 20, y, {t: 17, al: 'left', fond: '#fff'}); const w = 92, x = S.L - w - 14; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 84, y - 14, w + 92, 28, 8); c.fill(); S.txt('Essence', x - 8, y, {t: 13, al: 'right'}); c.fillStyle = '#e3e7f3'; c.beginPath(); c.roundRect(x, y - 9, w, 18, 6); c.fill(); if (v > 1) { c.fillStyle = co; c.beginPath(); c.roundRect(x, y - 9, w * v / 100, 18, 6); c.fill(); } S.txt(n(v, 0) + ' %', x + w / 2, y + 1, {t: 13}); return; }
      const w = 236, x = S.L - w - 14, y = 14; c.save(); c.shadowColor = 'rgba(20,30,60,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, 118, 12); c.fill(); c.restore();
      S.txt(h2(heure()), x + 14, y + 27, {t: 30, al: 'left'}); if (mode !== 'libre' && peut()) { S.txt('On t\'attend à', x + w - 12, y + 18, {t: 13, al: 'right', gras: 0}); S.txt(h2(dep() + prevu()), x + w - 12, y + 37, {t: 17, al: 'right'}); }
      c.fillStyle = '#e3e7f3'; c.beginPath(); c.roundRect(x + 14, y + 58, w - 28, 20, 7); c.fill(); if (v > 1) { c.fillStyle = co; c.beginPath(); c.roundRect(x + 14, y + 58, (w - 28) * v / 100, 20, 7); c.fill(); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(x + 14 + (w - 28) * i / 10, y + 58); c.lineTo(x + 14 + (w - 28) * i / 10, y + 78); c.stroke(); }
      S.txt('Réservoir : ' + n(v, 0) + ' %', x + 14, y + 97, {t: 14, al: 'left'}); S.txt('sur 500 km', x + w - 14, y + 97, {t: 13, al: 'right', gras: 0});
    }
    maj();

    return {
      taille() { regle && regle.ok ? pose() : range(); },
      reussite(q, av) { if (q > av) elan = S.calme ? 0 : 3.2; maj(); },
      touche(q, x, y) {
        if (mode === 'roule' || mode === 'libre') return false;
        const ca = Math.cos(-regle.a), sa = Math.sin(-regle.a), dx = x - regle.x, dy = y - regle.y, lx = dx * ca - dy * sa, ly = dx * sa + dy * ca, dedans = lx > -12 && lx < U() * 5 + 14 && ly > -6 && ly < 34;
        if (q === 'bas' && dedans) { tient = [dx, dy]; return true; }
        if (q === 'glisse' && tient) { const nx = x - tient[0], ny = y - tient[1], a = P(k()), b = P(k() + 1), g = a[0] < b[0] ? a : b; if (Math.hypot(nx - g[0], ny - g[1]) < U() * .55) pose(); else { const u = U(); regle = {x: borne(nx, CX() + 8, CX() + u * 6.5), y: borne(ny, CY + 4, CY + u * 4.3), a: 0}; } bRegle.textContent = regle.ok ? 'Ranger la règle' : 'Poser la règle'; return true; }
        if (q === 'haut') tient = null; return dedans;
      },
      dessine(t, dt) {
        const L = S.L, c = S.c; let vit = 0;
        if (mode === 'roule') { const d = D() / M.v * 2.2, f = S.calme ? 99 : Math.max(1, d / 7); vit = M.v; km += M.v / 2.2 * f * dt; if (km >= D()) { arret = 1; arrive(); } }
        else if (mode === 'libre' && km < 500) { vit = M.v; km = Math.min(500, km + M.v / 12 * dt); M.km += M.v / 12 * dt; tableau(); if (km >= 500) { arret = 1; S.garde(); maj(); } }
        else if (elan > 0) { elan -= dt; vit = 70 * Math.min(1, elan); }
        else if (arret > 0) { arret -= dt * 1.6; vit = M.v * Math.max(0, arret); }
        route += S.calme && mode !== 'libre' ? 0 : vit * 4.2 * dt; const p = paysage(), {noir, r0, hm} = decor(S.calme ? 0 : t, p);
        /* les autres voitures, le van */
        const vh = S.etroit ? 50 : 66, vx = S.etroit ? L * .42 : L * .62, saut = vit && !S.calme ? Math.sin(t * 17) * .7 : 0; croise += dt * (vit ? 1 : .6); const cy = (croise * .16) % 1; if (!S.calme) S.img(Math.floor(croise * .16) % 2 ? 'suv' : 'camion', L + 90 - cy * 3 * (L + 180), r0 + 21, {h: (Math.floor(croise * .16) % 2 ? 34 : 50) * (S.etroit ? .8 : 1), miroir: 1});
        c.fillStyle = 'rgba(20,22,40,.3)'; c.beginPath(); c.ellipse(vx, r0 + 40, vh * .95, 4, 0, 0, 7); c.fill(); S.img('van', vx, r0 + 41 + saut, {h: vh});
        for (let i = Math.floor(route * 1.25 / 130); i * 130 - route * 1.25 < L + 40; i++) S.img(p === 4 ? 'tas' : 'buis', i * 130 - route * 1.25 + has(i) * 60, 309, {h: 24});
        if (noir) {
          c.fillStyle = `rgba(16,20,62,${.62 * noir})`; c.fillRect(0, 0, L, 300); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = noir * (.4 + .5 * has(i + 50)); c.fillRect(has(i) * L, has(i + 200) * 120, 1.8, 1.8); } c.globalAlpha = 1; S.img('lune', L * .56, S.etroit ? -99 : 74, {h: 50, a: noir});
          S.img('van', vx, r0 + 41 + saut, {h: vh, a: .5 * noir}); const x = vx + vh * .93, y = r0 + 12, g = c.createLinearGradient(x, 0, x + 210, 0); g.addColorStop(0, `rgba(255,240,170,${.75 * noir})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 210, y - 14); c.lineTo(x + 210, r0 + 46); c.lineTo(x, y + 12); c.fill();
        }
        if (S.etroit || mode !== 'libre') carte(); bord(noir);
        if (elan > 0 || !peut() && mode === 'pret') S.txt(elan > 0 ? '+ 1 plein' : S.etroit ? 'À sec' : 'Réservoir vide : réussis une question', vx, S.etroit ? 208 : r0 + 41 - vh - 14, {t: 16, fond: '#fff'});
        else if (mode === 'arrive') S.txt(juste() ? 'À l\'heure !' : D() / M.v * 60 > prevu() ? 'En retard' : 'En avance', vx, S.etroit ? 208 : r0 + 41 - vh - 14, {t: 16, fond: juste() ? '#c9f2d3' : '#fff'});
        return !S.calme || mode === 'roule' || mode === 'libre' && km < 500;
      }
    };
  }
});
