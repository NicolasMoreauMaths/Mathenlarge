/* Le décollage — Enchaînements d'opérations (5e). Lien : au lancement comme dans un calcul, l'ordre des étapes compte.
   Trois questions réussies = une fusée montée (une pièce par question). Au pas de tir, l'élève touche l'opération à faire en premier, puis la suivante : chaque bonne opération fait une étape du lancement.
   Le résultat donne l'altitude (résultat × 10 km). Chapitre fini : trois fusées, missions longues et Lune. Les calculs sont tirés au hasard et ne sont jamais ceux des fiches. */
MEL5({
  nom: 'fusee', titre: 'Le décollage', retour: 'Retourner au pas de tir',
  lien: 'Au lancement comme dans un calcul, l\'ordre des étapes compte.', aide: 'Chaque question réussie pose une pièce : 3 pièces font une fusée. La première est prête.',
  fiches: {'5eme_ch3_exercice1.html': 5, '5eme_ch3_exercice2.html': 22, '5eme_ch3_exercice3.html': 14},
  images: /*PLANCHE*/{"c1":[2,2,134,195],"b1":[138,2,156,177],"a1":[296,2,146,165],"c2":[444,2,89,162],"flamme":[535,2,80,154],"parabole":[617,2,166,150],"station":[785,2,128,150],"b3":[915,2,90,140],"fumeeb":[2,199,141,140],"c3":[145,199,68,137],"b2":[215,199,81,131],"reservoir":[298,199,176,130],"hangar":[476,199,140,130],"a3":[618,199,80,127],"a2":[700,199,81,115],"fumee":[783,199,128,112],"tour":[913,199,109,104],"e0":[2,341,60,96],"e1":[64,341,66,96],"nuage":[132,341,140,90],"nuageb":[274,341,137,80],"cratere":[413,341,276,70],"bras":[691,341,54,60],"roche":[747,341,140,60],"etoile":[889,341,42,42]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5;
    const FICHE = '3+4×5 20−12÷4 2+3×6−4 (2+3)×6−4 5×(3+2)−18÷6 4×3+2×(10−7) 2×(5+3)−4 (20−8)÷(1+2) (12−8)×(3+7) (3+5)×4 6×(9−4) 50÷(2+3) 12−7+4 4×(3+5) 20−3×4 (14+6)÷4 5×3+24÷8 (10−6)×7 3×(4+5) (15−3)÷4 2×6+10 (7+3)×(8−3) 8+3×5 (8+3)×5 30−18÷6 (30−18)÷6 7×(4+6) 20÷4+(9−3) 5×(12−4) 4×3+2×5 (4×3+2)×5 4×(3+2)×5 48÷(2+6)−3 9×4−(7+8) (3×4+12)÷6 (15−3)×(20÷4)'.split(' ');
    const MOD = {2: ['a+b×c', 'a−b×c', 'a+b÷c', 'a−b÷c', 'a×(b+c)', 'a×(b−c)', '(a+b)×c', '(a−b)×c', 'a−b+c'], 3: ['a+b×c−d', 'a×(b+c)−d', 'a×b+c÷d', 'a×b−c×d', '(a+b)×(c−d)', 'a−(b+c)×d', 'a+b×(c−d)', 'a×b−c÷d', '(a−b)×c+d', 'a−b+c×d'], 4: ['(a+b)×c−d÷e', 'a×(b+c)−d×e', 'a×b+c×(d−e)', 'a+b×c−d÷e', '(a+b)×(c−d)+e', 'a−b×(c−d)+e', 'a−b+c×(d−e)'], 5: ['a×(b+c)−d×e+f', '(a+b)×c−d÷(e−f)', 'a+b×(c−d)−e÷f', 'a×b−(c+d)÷e+f', 'a−b+c×(d−e)÷f']};
    const ETA = {2: ['plein', 'moteurs'], 3: ['plein', 'equipage', 'moteurs'], 4: ['plein', 'equipage', 'passerelle', 'moteurs'], 5: ['radio', 'plein', 'equipage', 'passerelle', 'moteurs']}, NOM = {plein: 'Plein', equipage: 'Équipage', passerelle: 'Passerelle', moteurs: 'Moteurs', radio: 'Radio'};
    const PIE = [['a1', 'a2', 'a3', 1.9, 1.3], ['b1', 'b2', 'b3', 2.08, 1.5], ['c1', 'c2', 'c3', 2.3, 1.9]];   // pièces et hauteurs (tuyère comprise)
    if (!M.v) Object.assign(M, {v: [], pris: 0, ex: null, faits: 0, ch: '', fu: 0, lg: 4, lune: 0});
    const pieces = () => S.fini ? 3 : S.n % 3, pretes = () => S.fini ? 1 : 1 + Math.floor(S.n / 3) - M.pris;
    let etape = null, vol = null, alarme = 0, dit2 = '', pose = null, boite = [], ligne = '', fumees = [], surv = -1;
    const modele = () => S.fini ? M.fu : M.v.length < 4 ? 0 : 1, longueur = () => S.fini ? M.lg : M.v.length < 3 ? 2 : M.v.length < 7 ? 3 : 4, nf = x => String(x).replace(/\B(?=(\d{3})+$)/g, '\u202f');

    /* ── les calculs ── */
    const prio = o => o === '×' || o === '÷' ? 2 : 1, estOp = x => '+−×÷'.includes(x), fait = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
    /* pourquoi l'opération n° i ne peut pas se faire maintenant ? (rien = elle est permise) */
    function refus(T, i) {
      const o = T[i], art = {'+': 'l\'addition', '−': 'la soustraction', '×': 'la multiplication', '÷': 'la division'};
      const o1 = T.indexOf('('); let prof = 0; for (let j = 0; j < i; j++) prof += T[j] === '(' ? 1 : T[j] === ')' ? -1 : 0; if (o1 >= 0 && !prof) return 'Les calculs entre parenthèses se font en premier.';
      if (!prof && prio(o) === 1) { const fort = T.find(x => x === '×' || x === '÷'); if (fort) return `${fort === '×' ? 'La multiplication' : 'La division'} est prioritaire sur ${art[o]}.`; }
      const g = typeof T[i - 1] === 'number' && estOp(T[i - 2] || ' ') ? T[i - 2] : 0, d = estOp(T[i + 2] || ' ') ? T[i + 2] : 0, maj = s => s[0].toUpperCase() + s.slice(1);
      for (const v of [g, d]) if (v && prio(v) > prio(o)) return `${maj(art[v])} est prioritaire sur ${art[o]}.`;
      if (g && prio(g) === prio(o)) return prio(o) === 1 ? 'Avec des additions et des soustractions, on calcule de gauche à droite.' : 'Avec des multiplications et des divisions, on calcule de gauche à droite.';
      return '';
    }
    function opere(T, i) { const r = T.slice(); r.splice(i - 1, 3, fait(T[i - 1], T[i], T[i + 1])); for (let j = 1; j < r.length - 1; j++) if (r[j - 1] === '(' && r[j + 1] === ')') r.splice(j - 1, 3, r[j]); return r; }
    const ecrit = T => T.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
    function tire(k) {
      for (let essai = 0; essai < 20000; essai++) {
        const m = MOD[k][Math.floor(Math.random() * MOD[k].length)], T = [...m].map(x => /[a-f]/.test(x) ? 2 + Math.floor(Math.random() * (Math.random() < .35 ? 38 : 9)) : x), s = T.join(''); if (FICHE.includes(s) || s === M.der) continue;
        let U = T, bon = true; while (U.length > 1 && bon) { const i = U.findIndex((x, j) => estOp(x) && !refus(U, j)); if (i < 0) { bon = false; break; } const a = U[i - 1], b = U[i + 1]; if (U[i] === '×' && Math.min(a, b) > 10 || (U[i] === '×' || U[i] === '÷') && (b < 2 || a < 2)) bon = false; U = opere(U, i); if (U.some(x => typeof x === 'number' && (x !== Math.floor(x) || x < 1 || x > 100))) bon = false; }
        if (bon && U[0] >= 11 && U[0] <= 60) { M.der = s; return T; }
      }
      return [3, '+', 4, '×', 6];
    }
    function nouveau() { if (M.ex || pretes() <= 0) return; M.ex = tire(longueur()); M.faits = 0; M.ch = ecrit(M.ex); M.k = M.ex.filter(estOp).length; S.garde(); }
    function touche(i) {
      if (!M.ex || etape || vol) return; const r = refus(M.ex, i); if (r) { alarme = 1; dit2 = r; dit(); return; }
      const nom = ETA[M.k][M.faits]; M.ex = opere(M.ex, i); M.ch += ' = ' + ecrit(M.ex); M.faits++; alarme = 0; dit2 = ''; etape = {nom, t: 0}; S.garde(); dit(); boutons();
    }
    function decolle() { const r = M.ex[0]; vol = {t: 0, alt: r * 10, m: modele(), lune: S.fini && M.lune}; M.v.push(M.lune && S.fini ? 384400 : r * 10); if (!S.fini) M.pris++; M.ex = null; ligne = M.ch; S.garde(); boutons(); dit(); }
    /* ── textes et boutons ── */
    const suite = s => s.split(' = ').map((x, i) => `<span style="white-space:nowrap">${i ? '= ' : ''}${x}</span>`).join(' ');
    function dit() {
      const c = M.v.length ? `Carnet de vol : ${M.v.length} vol${M.v.length > 1 ? 's' : ''}, ${nf(M.v.reduce((a, b) => a + b, 0))} km au total.` : ''; let h;
      if (vol) { const a = vol.alt; h = `${suite(ligne)}. ` + (vol.lune ? 'Cap sur la Lune, à 384\u202f400 km environ.' : `Altitude du vol : ${a / 10} × 10 = <b>${a} km</b>. ` + (a >= 400 ? 'Plus haut que la Station spatiale internationale, à environ 400 km.' : a > 100 ? 'L\'espace commence vers 100 km d\'altitude.' : '')); }
      else if (M.ex) h = (M.faits ? `<b>${suite(M.ch)}</b>` : S.n || M.v.length ? 'Touche l\'opération à faire en premier.' : 'Au lancement comme dans un calcul, l\'ordre des étapes compte. Touche l\'opération à faire en premier. Chaque question réussie pose une pièce : 3 pièces font une fusée.') + (dit2 ? `<br><span style="color:#a81f2c;font-weight:700">Alarme ! ${dit2}</span>` : M.faits && !etape ? '<br>Et maintenant, quelle opération ?' : '') + (!M.faits && c ? ' ' + c : '');
      else { const k = 3 - pieces(); h = `${c} Encore ${k} question${k > 1 ? 's' : ''} réussie${k > 1 ? 's' : ''} pour monter la prochaine fusée.`; }
      S.dis(h);
    }
    function boutons() {
      const bas = document.querySelector('.t5-rang'); bas.textContent = ''; if (innerWidth < 700) bas.style.gap = '.45rem';
      if (M.ex && !vol) M.ex.forEach((x, i) => { if (!estOp(x)) return; const a = M.ex[i - 1], b = M.ex[i + 1]; const q = S.bouton(`${a === ')' ? '( )' : a} ${x} ${b === '(' ? '( )' : b}`, () => touche(i), 1); q.disabled = !!etape; });
      if (S.fini && !vol) {
        const choix = (t, on, f) => { const b = S.bouton(t, () => { f(); M.ex = null; dit2 = ''; nouveau(); S.garde(); boutons(); dit(); }); b.setAttribute('aria-pressed', !!on); b.disabled = !!etape; };
        (innerWidth < 700 ? ['Légère', 'Lourde', 'Lunaire'] : ['Fusée légère', 'Fusée lourde', 'Fusée lunaire']).forEach((t, i) => choix(t, M.fu === i, () => { M.fu = i; if (i < 2 && M.lune) { M.lune = 0; M.lg = 4; } }));
        [[3, '3 étapes'], [4, '4 étapes']].forEach(([k, t]) => choix(t, M.lg === k && !M.lune, () => { M.lg = k; M.lune = 0; })); choix(innerWidth < 700 ? 'Mission Lune' : 'Mission Lune : 5 étapes', M.lune, () => { M.lune = 1; M.lg = 5; M.fu = 2; });
      }
    }
    if (S.fini && M.ex && !M.faits && M.k !== longueur()) M.ex = null; nouveau(); boutons(); dit();

    /* ── dessin ── */
    const geo = () => S.etroit ? {x: 176, sol: 272, u: 29, pan: [8, 8, S.L - 16, 92], n: 404} : {x: 236, sol: 264, u: 37, pan: [430, 16, S.L - 452, 132], n: S.L - 150};
    function fusee(m, x, y, u, nb, o) {                      // y = bas des tuyères
      o = o || {}; const [a, b, d, ha, hb] = PIE[m], e = u / 80, pr = .139 * (m === 2 ? 1.12 : 1) * u, ys = [y, y - ha * u, y - (ha + hb) * u]; [a, b, d].forEach((k, i) => { if (i >= nb || o.sauf && o.sauf > i) return; const de = o.chute === i ? o.de : 0; S.img(k, x, ys[i] + (i ? pr * .5 : 0) - de + (i ? 1 : 0), {h: S.taille(k)[1] * e}); });
      return y - (ha + hb) * u;
    }
    function decor(x0, sol, u, dy, t) {
      const c = S.c, L = S.L, col = (y, a, k, f, p) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 340 + dy); for (let x = 0; x <= L + 10; x += 10) c.lineTo(x, y + dy + Math.sin(x / k + p) * a + Math.sin(x / k * .41 + p) * a * .7); c.lineTo(L + 10, 340 + dy); c.fill(); };
      col(sol - 46, 10, 90, '#a9cfc0', 1); col(sol - 26, 8, 120, '#8fc39b', 2.4); const g = c.createLinearGradient(0, sol - 12 + dy, 0, 300 + dy); g.addColorStop(0, '#c9cdd6'); g.addColorStop(1, '#a5abb9'); c.fillStyle = g; c.fillRect(0, sol - 12 + dy, L, 80); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, sol - 12 + dy, L, 2);
      c.fillStyle = '#7d8496'; c.beginPath(); c.ellipse(x0, sol + 2 + dy, u * 2.3, u * .36, 0, 0, 7); c.fill(); c.fillStyle = '#f2b632'; for (let i = 0; i < 20; i++) if (i % 2) { c.beginPath(); c.ellipse(x0, sol + 2 + dy, u * 2.18, u * .31, 0, i * .3142, (i + 1) * .3142); c.lineTo(x0 + Math.cos((i + 1) * .3142) * u * 1.9, sol + 2 + dy + Math.sin((i + 1) * .3142) * u * .26); c.ellipse(x0, sol + 2 + dy, u * 1.9, u * .26, 0, (i + 1) * .3142, i * .3142, true); c.fill(); } c.fillStyle = '#666d80'; c.beginPath(); c.ellipse(x0, sol + 2 + dy, u * 1.9, u * .26, 0, 0, 7); c.fill();
      if (!S.etroit) { S.img('hangar', L - 54, sol + dy, {h: 64}); S.img('parabole', L * .5, sol - 2 + dy, {h: 66, rot: etape && etape.nom === 'radio' ? Math.sin(t * 6) * .08 : 0}); S.img('station', L * .5 + 92, sol + 6 + dy, {h: 52}); }
      else S.img('parabole', 290, sol - 2 + dy, {h: 42, rot: etape && etape.nom === 'radio' ? Math.sin(t * 6) * .08 : 0});
      /* réservoir, tour */
      S.img('reservoir', x0 - u * (S.etroit ? 4.6 : 5), sol + 2 + dy, {h: u * 1.7}); const tx = x0 - u * 2.5, n = Math.floor((sol - (S.etroit ? 108 : 52)) / (u * 1.18)); for (let i = 0; i < n; i++) S.img('tour', tx, sol + dy - i * u * 1.18, {h: u * 1.3}); S.img('parabole', tx - 4, sol + dy - n * u * 1.18 + 2, {h: u * .9}); return tx;
    }
    function bouffe(x, y, n, f) { for (let i = 0; i < n; i++) { const d = Math.random() < .5 ? -1 : 1; fumees.push({x: x + d * Math.random() * 14, y: y + Math.random() * 4, vx: d * (24 + Math.random() * 74) * (f || 1), vy: -4 - Math.random() * 12, r: 13 + Math.random() * 15, t: 0, d: 1.1 + Math.random() * .9, k: Math.random() < .5, a: Math.random() * 6}); } }
    function fumee(dt) { fumees = fumees.filter(p => (p.t += dt) < p.d); fumees.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; const f = p.t / p.d; S.img(p.k ? 'fumee' : 'fumeeb', p.x, p.y, {h: p.r * (1 + f * 2.4) * 2, ay: .5, rot: p.a + p.t * .3, a: (1 - f) * .85}); }); }
    const flamme = (x, y, u, t) => { const k = 1 + Math.sin(t * 43) * .1 + Math.sin(t * 71) * .07; S.c.globalCompositeOperation = 'lighter'; S.img('flamme', x, y - u * .5, {h: u * 3.1 * k, l: u * 2.3, ay: .78, rot: Math.PI}); S.c.globalCompositeOperation = 'source-over'; };
    const melC = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), borne(f, 0, 1))).toString(16).padStart(2, '0')).join('');
    function ciel(f) { const c = S.c, g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, melC('#6fbdea', '#070b22', f * 1.3)); g.addColorStop(1, melC('#e2f3fb', '#1c2f66', f)); c.fillStyle = g; c.fillRect(0, 0, S.L, 300); if (f > .35) for (let i = 0; i < S.L / 11; i++) { const x = i * 197.3 % S.L, y = (i * 91.7) % 300; S.img('etoile', x, y, {h: 5 + i % 4 * 3, ay: .5, a: (f - .35) * 1.2 * (.5 + .5 * Math.abs(Math.sin(i)))}); } }
    function panneau(t) {
      const c = S.c, {pan: [x, y, l, h]} = geo(), et = S.etroit; c.fillStyle = 'rgba(20,30,60,.25)'; c.beginPath(); c.roundRect(x + 3, y + 5, l, h, 14); c.fill(); c.fillStyle = alarme > 0 && Math.sin(t * 14) > 0 && !S.calme ? '#6b1420' : alarme > 0 ? '#4a1626' : '#16204a'; c.beginPath(); c.roundRect(x, y, l, h, 14); c.fill(); c.strokeStyle = alarme > 0 ? '#ff6b6b' : '#4b62b8'; c.lineWidth = 2; c.stroke(); boite = [];
      const mid = x + l / 2, cy = y + (et ? 36 : 54);
      if (M.ex) {
        /* le calcul, chaque signe dans un rond à toucher */
        let T = et ? 30 : 40, w; const mes = () => { c.font = `700 ${T}px "DM Sans",sans-serif`; return M.ex.map(z => estOp(z) ? T * 1.36 : c.measureText(z).width + (z === '(' || z === ')' ? 2 : 5)); }; do { w = mes(); T--; } while (w.reduce((a, b) => a + b) > l - 24); T++; let px = mid - w.reduce((a, b) => a + b) / 2;
        M.ex.forEach((z, i) => { const m = px + w[i] / 2; if (estOp(z)) { if (!etape) { c.fillStyle = surv === i ? '#ffd23e' : 'rgba(255,210,62,.2)'; c.beginPath(); c.arc(m, cy, T * .56, 0, 7); c.fill(); c.strokeStyle = '#ffd23e'; c.lineWidth = 1.8; c.stroke(); } boite.push([i, m, cy]); } c.font = `700 ${T}px "DM Sans",sans-serif`; c.fillStyle = estOp(z) && surv === i && !etape ? '#16204a' : estOp(z) ? '#ffe08a' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(z, m, cy + T * .05); px += w[i]; });
        const E = ETA[M.k], pa = (l - 20) / E.length; if (et && M.k > 3) { const q = Math.min(M.faits, M.k - 1), wy = y + h - 16, x0 = mid - 130; E.forEach((e, i) => { c.fillStyle = i < M.faits ? '#4fd98a' : '#3a4778'; c.beginPath(); c.arc(x0 + i * 20, wy, 6.5, 0, 7); c.fill(); }); S.txt(M.faits < M.k ? `Étape ${q + 1} : ${NOM[E[q]].toLowerCase()}` : 'Tout est prêt', x0 + M.k * 20 + 6, wy, {t: 13, c: '#bcc8f5', al: 'left'}); } else E.forEach((e, i) => { const ok = i < M.faits, a = S.px(13) , m = x + 10 + pa * (i + .5), wy = y + h - (et ? 16 : 24), nom = NOM[e]; c.font = `700 ${a}px "DM Sans",sans-serif`; const W = c.measureText(nom).width; c.fillStyle = ok ? '#4fd98a' : '#3a4778'; c.beginPath(); c.arc(m - W / 2 - 5, wy, 6, 0, 7); c.fill(); if (ok) { c.strokeStyle = '#0c3a22'; c.lineWidth = 2; c.beginPath(); c.moveTo(m - W / 2 - 8, wy); c.lineTo(m - W / 2 - 5.5, wy + 2.6); c.lineTo(m - W / 2 - 1.8, wy - 2.8); c.stroke(); } S.txt(nom, m + 6, wy, {t: 13, c: ok ? '#bff3d4' : '#a9b5e6'}); });
      } else if (!vol) { S.txt('Pas de tir en préparation', mid, y + h * .36, {t: et ? 17 : 22, c: '#fff'}); S.txt(`Pièces posées : ${pieces()} sur 3`, mid, y + h * .7, {t: et ? 14 : 17, c: '#ffe08a'}); }
    }
    return {
      reussite(k, av) { if (k > av && !vol && !S.fini || S.loin) pose = {t: 0, i: (k - 1) % 3}; nouveau(); boutons(); dit(); },
      touche(q, x, y) { if (q === 'haut' || q === 'glisse') return; surv = -1; if (!M.ex || etape || vol) return; let b = null, d = S.etroit ? 32 : 34; for (const k of boite) { const e = Math.hypot(k[1] - x, k[2] - y); if (e < d) { d = e; b = k; } } if (!b) return; if (q === 'bas') { touche(b[0]); return true; } surv = b[0]; return true; },
      dessine(t, dt) {
        const c = S.c, L = S.L, {x: x0, sol, u, n: nx} = geo(), m = vol ? vol.m : modele(), cal = S.calme; if (alarme > 0) alarme -= dt * .5; if (cal) dt = Math.max(dt, .03);
        let f = 0, dy = 0, V = null;
        if (vol) { vol.t += dt * (cal ? 3 : 1); V = vol.t; f = doux(borne((V - 1.3) / 4.6, 0, 1)); dy = Math.pow(borne((V - 1.3) / 4.6, 0, 1), 1.9) * 1500; }
        ciel(f); if (f < .8) [[.1, 70, 'nuage', 46], [.55, 176, 'nuageb', 34], [.86, 190, 'nuage', 30], [.3, -260, 'nuageb', 70], [.72, -420, 'nuage', 80], [.12, -560, 'nuage', 64]].forEach(([x, y, k, h], i) => S.img(k, (x * L + (cal ? 0 : t * 2.5)) % (L + 120) - 50, y + dy * .8, {h, a: .9}));
        /* courbure de la Terre, vue de haut */
        if (f > .55) { const a = (f - .55) / .45, R = 900, g = c.createRadialGradient(L / 2, 300 + R - 40 * a, R - 16, L / 2, 300 + R - 40 * a, R + 22); g.addColorStop(0, '#3f8fd8'); g.addColorStop(.35, '#9fdcff'); g.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = g; c.fillRect(0, 180, L, 120); }
        let tx = x0; if (dy < 420) tx = decor(x0, sol, u, dy, t);
        const faits = vol ? ETA[5] : ETA[M.k || 2].slice(0, M.faits - (etape ? 1 : 0)), E = etape ? etape.t += dt * (cal ? 4 : 1) : 0, en = n => etape && etape.nom === n, pret = !!M.ex || vol;
        /* la prochaine fusée se monte à côté */
        const nb = pieces(), P2 = pose ? doux(borne((pose.t += dt * (cal ? 9 : 1)) / .9, 0, 1)) : 1, montre = pret ? [nx, .5] : [x0, 1]; if (!S.fini && dy < 420) { const nn = pose && pose.i === 2 && !nb ? 3 : nb; if (nn) { c.fillStyle = 'rgba(40,46,66,.25)'; c.beginPath(); c.ellipse(montre[0], sol + dy + 1, u * montre[1] * 1.3, 5, 0, 0, 7); c.fill(); fusee(M.v.length + (pret ? 1 : 0) < 4 ? 0 : 1, montre[0], sol + dy, u * montre[1], nn, pose ? {chute: nn - 1, de: (1 - P2) * 210} : null); if (pret && !vol) S.txt(`${nn} sur 3`, nx, sol + 17 + dy, {t: 13, fond: 'rgba(255,255,255,.85)'}); } if (pose && pose.t > 1.4) pose = null; } else if (pose && pose.t > 1.4) pose = null;
        if (pret) {
          const [, , , ha, hb] = PIE[m], trem = vol && V < 2.6 && !cal ? Math.sin(t * 60) * 1.2 : 0, haut = vol ? doux(borne((V - 1.3) / 2.4, 0, 1)) * (S.etroit ? 26 : 14) : 0, bx = mel(x0, L / 2, vol ? doux(borne((V - 2) / 2.6, 0, 1)) : 0) + trem, by = sol - haut, yc = by - (ha + hb) * u, ouv = vol || faits.includes('passerelle') ? 1 : en('passerelle') ? doux(borne(E / .9, 0, 1)) : vol || M.k < 4 && en('moteurs') ? doux(borne(E / .9, 0, 1)) : 0;
          if (dy < 420) { const w = (x0 - tx - u * .9) * (1 - ouv * .72), ay = sol - (ha + hb + .35) * u + dy; for (let i = 0; i < 2; i++) S.img('bras', tx + u * .45 + w * i / 2, ay, {h: u * .42, l: w / 2 + 2, ax: 0}); 
            /* le plein : un tuyau et de la vapeur */
            const pl = faits.includes('plein') ? 1 : en('plein') ? borne(E / .8, 0, 1) : 0; if (pl > 0 && !(vol && V > .6)) { const a = [x0 - u * (S.etroit ? 4.1 : 4.4), sol - u * .6], b = [x0 - u * .5, sol - u * 1.05]; c.lineCap = 'round'; [['#3b4058', 6], ['#f2b632', 3]].forEach(([k, l]) => { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(...a); c.bezierCurveTo(a[0] + 40, sol + 14, b[0] - 46, sol + 10, ...b); c.setLineDash(l === 3 ? [6, 8] : []); c.lineDashOffset = cal ? 0 : -t * 40; c.stroke(); }); c.setLineDash([]); if (!cal && Math.random() < dt * 9) fumees.push({x: x0 + u * .5, y: sol - u * (1.4 + Math.random() * 2), vx: 16 + Math.random() * 14, vy: 4, r: 4, t: 0, d: 1.1, k: 1, a: Math.random() * 6}); } }
          if (vol && V > .25 || en('moteurs') && E > .35) { if (!cal && dy < 300) bouffe(bx, sol + dy - 2, vol ? 2 : Math.random() < .4 ? 1 : 0, vol ? 1.2 : .5); }
          /* la fusée, ses étages se séparent */
          const s1 = vol ? borne((V - 3.9) / 1.6, 0, 1) : 0, s2 = vol ? borne((V - 5) / 1.6, 0, 1) : 0, e = u / 80; 
          if (vol && V > .25) { const fy = s1 > 0 ? s2 > 0 ? yc + u * .1 : by - ha * u + u * .15 : by; flamme(bx, fy, u * (s2 > 0 ? .5 : s1 > 0 ? .8 : 1.15), t); } else if (en('moteurs') && E > .35) flamme(bx, by, u * .6, t);
          fusee(m, bx, by, u, 3, {sauf: s2 > 0 ? 2 : s1 > 0 ? 1 : 0});
          [[s1, 0, 0], [s2, 1, ha]].forEach(([s, i, h]) => { if (s > 0 && s < 1) { const k = PIE[m][i]; c.save(); c.translate(bx + s * 30 * (i ? 1 : -1), by - h * u - S.taille(k)[1] * e / 2 + s * s * 320); c.rotate(s * 1.3 * (i ? 1 : -1)); S.img(k, 0, 0, {h: S.taille(k)[1] * e, ay: .5}); c.restore(); } });
          /* l'équipage monte */
          if (en('equipage') && dy < 10) { const ay = sol - (ha + hb + .35) * u; for (let i = 0; i < 2; i++) { const q = borne((E - i * .3) / 1.1, 0, 1); if (q > 0 && q < 1) S.img('e' + i, mel(tx, x0 - u * .3, q), ay - u * .2 - Math.abs(Math.sin(q * 14)) * 3, {h: u * .82, a: borne((1 - q) * 6, 0, 1)}); } }
          else if ((M.k > 2 && !faits.includes('equipage')) && M.ex && ETA[M.k].includes('equipage')) for (let i = 0; i < 2; i++) S.img('e' + i, x0 + u * (2.9 + i), sol + 9, {h: u * .95, miroir: 1});
          if (en('radio')) { const o = S.etroit ? [290, sol - 30] : [L * .5, sol - 46]; c.strokeStyle = '#fff'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const q = (E * 1.3 + i / 3) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc(o[0], o[1], 12 + q * 50, -2.3, -.8); c.stroke(); } c.globalAlpha = 1; }
          fumee(dt);
          if (vol) { const km = Math.round(vol.alt * f); if (V > 1.3 && !vol.lune) S.txt(nf(km) + ' km', bx + u * 2.4, yc - 4, {t: 20, al: 'left', fond: 'rgba(255,255,255,.92)'}); if (vol.lune && V > 6.2) lune(V - 6.2, u); if (V > (vol.lune ? 11 : 8)) { vol = null; fumees = []; nouveau(); boutons(); dit(); } else if (V < 1.3) S.txt(['3', '2', '1'][Math.min(2, Math.floor(V / .44))], S.etroit ? 330 : 690, 120, {t: 62, c: '#16204a'}); }
        } else fumee(dt);
        if (!vol) panneau(t);
        if (etape && E > (etape.nom === 'equipage' ? 1.6 : 1.1)) { etape = null; if (M.ex.length === 1) decolle(); else { dit(); boutons(); } }
        return !cal || !!etape || !!vol || alarme > 0 || !!pose;
      }
    };
    function lune(T, u) {                                     // l'arrivée sur la Lune
      const c = S.c, L = S.L, a = borne(T / .5, 0, 1); c.save(); c.globalAlpha = a; ciel(1); c.globalAlpha = a; const g = c.createRadialGradient(L * .8, 70, 4, L * .8, 70, 34); g.addColorStop(0, '#9fdcff'); g.addColorStop(.7, '#3f8fd8'); g.addColorStop(.86, '#2b6fb8'); g.addColorStop(1, 'rgba(90,170,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(L * .8, 70, 34, 0, 7); c.fill();
      c.fillStyle = '#8b8f9d'; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= L + 10; x += 10) c.lineTo(x, 208 + Math.sin(x / 70) * 9 + Math.sin(x / 31) * 3); c.lineTo(L + 10, 300); c.fill(); const s = c.createLinearGradient(0, 220, 0, 300); s.addColorStop(0, '#cfd2dc'); s.addColorStop(1, '#a3a7b5'); c.fillStyle = s; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= L + 10; x += 10) c.lineTo(x, 234 + Math.sin(x / 110 + 1) * 6); c.lineTo(L + 10, 300); c.fill();
      S.img('cratere', L * .2, 272, {h: 30}); S.img('cratere', L * .82, 290, {h: 38}); S.img('roche', L * .68, 250, {h: 32}); const d = doux(borne((T - .2) / 1.8, 0, 1)), y = mel(-60, 262, d), k = u * 1.5 / 80; if (d < .99) flamme(L / 2, y, u * .7, T * 3); S.img('c3', L / 2, y, {h: S.taille('c3')[1] * k});
      if (T > 2.2) { const q = doux(borne((T - 2.2) / .8, 0, 1)); S.img('e0', L / 2 + 40 + 44 * q, 272, {h: 48, a: borne((T - 2.2) * 3, 0, 1), miroir: 0}); S.txt('Lune atteinte !', L / 2, S.etroit ? 138 : 60, {t: 24, fond: 'rgba(255,255,255,.94)'}); } c.restore();
    }
  }
});
