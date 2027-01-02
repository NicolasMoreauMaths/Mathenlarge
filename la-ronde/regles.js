// Les règles, sans affichage. Une courbe est une liste de points [temps en s, distance en m].
export const T = 12, L = 10, VMAX = 4, LAMPE = 4;
export const nb = x => String(Math.round(x * 100) / 100).replace('.', ',');

export function ou(C, t) {   // la distance lue sur la courbe ; après le dernier point, on ne bouge plus
  if (t <= C[0][0]) return C[0][1];
  for (let i = 1; i < C.length; i++) if (t <= C[i][0]) { const [a, b] = C[i - 1], [c, d] = C[i]; return b + (d - b) * (t - a) / (c - a); }
  return C[C.length - 1][1];
}
export function pente(C, t) { for (let i = 1; i < C.length; i++) if (t < C[i][0]) return t < C[i - 1][0] ? 0 : (C[i][1] - C[i - 1][1]) / (C[i][0] - C[i - 1][0]); return 0; }
export function sens(C, t) {   // le côté vers lequel il regarde, même à l'arrêt
  let s = 0; for (let i = 1; i < C.length; i++) { const v = Math.sign(C[i][1] - C[i - 1][1]); if (v && (C[i - 1][0] <= t || !s)) s = v; if (C[i][0] > t && s) break; } return s || 1;
}

// Un tracé à main levée devient quelques segments, calés sur le demi-carreau.
export function simplifier(P, tol = .22) {
  const garde = new Set([0, P.length - 1]);
  (function couper(a, b) {
    let m = 0, k = -1; const [x, y] = P[a], dx = P[b][0] - x, dy = P[b][1] - y, n = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const e = Math.abs((P[i][0] - x) * dy - (P[i][1] - y) * dx) / n; if (e > m) { m = e; k = i; } }
    if (m > tol) { garde.add(k); couper(a, k); couper(k, b); }
  })(0, P.length - 1);
  const Q = []; for (const i of [...garde].sort((a, b) => a - b)) { const q = P[i].map(v => Math.round(v * 2) / 2), d = Q[Q.length - 1]; if (d && q[0] <= d[0]) { if (Q.length > 1) d[1] = q[1]; } else Q.push(q); }
  for (let i = Q.length - 2; i > 0; i--) { const [a, b, c] = [Q[i - 1], Q[i], Q[i + 1]]; if (Math.abs((b[1] - a[1]) * (c[0] - a[0]) - (c[1] - a[1]) * (b[0] - a[0])) < 1e-6) Q.splice(i, 1); }
  return Q;
}
export function tropVite(C) { for (let i = 1; i < C.length; i++) if (Math.abs(C[i][1] - C[i - 1][1]) / (C[i][0] - C[i - 1][0]) > VMAX + 1e-6) return i; return 0; }

export const parti = (g, t) => (!!g.sort && t >= g.C.at(-1)[0]) || t < g.C[0][0];   // sorti, ou pas encore entré
export const auRdv = (a, t) => !parti(a, t) && Math.abs(ou(a.C, t) - a.d) < .03;
const finRdv = a => { let f = -1; for (let k = 0; k <= T * 20; k++) if (auRdv(a, k / 20)) f = k / 20; else if (f >= 0) break; return f; };
export const cache = (N, C, t) => pente(C, t) === 0 && (N.caches || []).includes(ou(C, t));
export const ouverte = (p, t) => p.ouvert.some(([a, b]) => t >= a - 1e-9 && t <= b + 1e-9);
export const quand = (C, d) => { for (let k = 0; k <= T * 20; k++) if (Math.abs(ou(C, k / 20) - d) < .03) return k / 20; return -1; };
export function voit(g, d, t) { if (parti(g, t)) return false; const e = (d - ou(g.C, t)) * sens(g.C, t); return e > -.05 && e <= LAMPE; }

// Le chemin : d mètres depuis l'entrée donnent un endroit [x, z] et une direction. Sans plan, c'est un couloir droit.
export function place(N, d) {
  const P = N.plan; if (!P) return [0, -d, 0, -1]; let r = d;
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], l = Math.hypot(c - a, e - b); if (r <= l + 1e-9 || i === P.length - 1) return [a + (c - a) * r / l, b + (e - b) * r / l, (c - a) / l, (e - b) / l]; r -= l; }
}
// Une valeur qui change avec le temps : P = [[t, a, b…], …] ; boucle : on recommence au bout.
export function suit(P, t, boucle) { if (boucle) t %= P.at(-1)[0]; if (t <= P[0][0]) return P[0].slice(1); for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const k = (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i].slice(1).map((v, j) => P[i - 1][j + 1] + (v - P[i - 1][j + 1]) * k); } return P.at(-1).slice(1); }
// Ce qui surveille, en dehors des gardiens.
// drone : P = [[t, x, z]], rayon r, vu de dessus ; camera : en (x, z), tourne, A = [[t, angle]] en degrés, ouv, portee ;
// robot et projecteur : C = leur courbe le long du chemin, r = ce qu'ils prennent de chaque côté.
export function touche(N, m, d, t) {
  if (m.type === 'robot' || m.type === 'projecteur') return Math.abs(d - suit(m.C, t, m.boucle)[0]) < m.r - .01;
  const [x, z] = place(N, d); if (m.type === 'drone') { const [a, b] = suit(m.P, t, m.boucle); return Math.hypot(x - a, z - b) < m.r - .01; }
  const u = x - m.x, v = z - m.z, a = Math.atan2(u, -v) * 180 / Math.PI, e = ((a - suit(m.A, t, m.boucle)[0]) % 360 + 540) % 360 - 180; return Math.hypot(u, v) <= m.portee && Math.abs(e) < m.ouv - .2;
}
export const abrite = (N, d) => (N.abris || []).some(([a, b]) => d >= a - .01 && d <= b + .01);
export const pris = (N, d, t) => (N.menaces || []).findIndex(m => touche(N, m, d, t) && !(m.type === 'drone' && abrite(N, d)));
export const regarde = (q, t) => (q.regard || []).some(([a, b]) => t >= a && t <= b);
// Suivre quelqu'un, ou être poursuivi : rend 'pres', 'loin', 'vu', 'pris' ou ''.
export function ecart(N, d, t, cachee) {
  const s = N.suivre, c = N.chasse, k = Math.sign(N.but - N.depart); if (s && t <= s.C.at(-1)[0]) { const e = (ou(s.C, t) - d) * k; if (regarde(s, t) && !cachee) return 'vu'; if (e < s.min - .01 && !cachee) return 'pres'; if (e > s.max + .01) return 'loin'; }
  if (c && t >= c.C[0][0] && (d - ou(c.C, t)) * k < .5 - .01) return 'pris'; return '';
}

// Le chariot : on attend, puis on roule à la même vitesse jusqu'au bout.
export function chariot(N, t0, t1, d1) {
  const v = (d1 - N.depart) / (t1 - t0), s = Math.sign(N.but - N.depart); if (!(v * s > .3)) return [[0, N.depart]];
  const a = Math.round(t0 * 2) / 2, fin = Math.round((t0 + (N.but - N.depart) / v) * 2) / 2, P = a > 0 ? [[0, N.depart], [a, N.depart]] : [[0, N.depart]];
  return [...P, fin <= T ? [fin, N.but] : [T, N.depart + (N.but - N.depart) * (T - a) / (fin - a)]];
}

// La course d'un robot, dépliée sur les 12 secondes.
export const deplier = m => { const L = m.C.at(-1)[0], R = []; for (let k = 0; k * L < T; k++) for (const [t, d] of m.C.slice(k ? 1 : 0)) if (t + k * L <= T) R.push([t + k * L, d]); if (R.at(-1)[0] < T) R.push([T, suit(m.C, T, m.boucle)[0]]); return R; };

// Relever la ronde d'un gardien : la courbe tracée doit le suivre à moins de 0,8 m.
export function relever(vraie, C) {
  if (C.length < 2) return { ok: false, t: 0, vide: true, dit: ['Trace sa courbe.', 'Pars du point rouge.'] };
  for (let k = 0; k <= T * 10; k++) { const t = k / 10; if (Math.abs(ou(C, t) - ou(vraie, t)) > .8) { const s = Math.floor(t) === t ? t : Math.ceil(t - .5);
    return { ok: false, t, dit: ['Ce n’est pas encore ça.', C.at(-1)[0] < t - .4 ? `Ta courbe s’arrête à ${nb(C.at(-1)[0])} s, mais lui continue.` : `${s > 1.5 ? `Jusqu’à ${nb(s - 1)} s environ, c’est bon. ` : ''}Vers ${nb(s)} s, ta courbe le place à ${nb(Math.round(ou(C, s) * 2) / 2)} m. Regarde-le encore à ce moment-là.`] }; } }
  return { ok: true, t: T };
}

// Trop raide : il s'emballe et tombe au début de ce morceau.
export function tomber(C) {
  const i = tropVite(C); if (!i) return null; const [a, b] = C[i - 1], [c, d] = C[i], dt = c - a, m = Math.abs(d - b), t = Math.round((a + Math.min(.35, dt / 2)) * 20) / 20;
  return { ok: false, t, d: ou(C, t), seg: i, chute: 1, dit: ['Tu tombes !', `Entre ${nb(a)} s et ${nb(c)} s, ton trait demande ${nb(m)} m en ${nb(dt)} s. Tu cours au plus 4 m en 1 s${dt === 1 ? '' : `, donc ${nb(4 * dt)} m en ${nb(dt)} s`} : tes jambes n’ont pas suivi.`] };
}

// Le palier tracé à la bonne distance pour la clé (ou la pause), s'il y en a un.
const palier = (N, C) => { const i = C.findIndex((p, k) => k && p[1] === N.cle && C[k - 1][1] === N.cle); return i > 0 ? { i, dur: C[i][0] - C[i - 1][0] } : null; };
// Toutes les règles que la courbe ne respecte pas, pour les montrer ensemble sur le papier : [{ a, b, mot }], de a à b.
export function fautes(N, C) {
  const F = []; for (let i = 1; i < C.length; i++) {
    const [a, b] = [C[i - 1], C[i]], dt = b[0] - a[0], v = Math.abs(b[1] - a[1]) / dt, h = d => a[0] + (d - a[1]) / (b[1] - a[1]) * dt;
    if (v > VMAX + 1e-6) { F.push({ a, b, mot: `${nb(v * dt)} m en ${nb(dt)} s : trop raide` }); continue; }
    for (const [x, y] of N.grince || []) { const m = Math.max(x, Math.min(a[1], b[1])), M = Math.min(y, Math.max(a[1], b[1])); if (M - m > .01 && v > 1.001) { const P = [[h(m), m], [h(M), M]].sort((p, q) => p[0] - q[0]); F.push({ a: P[0], b: P[1], mot: 'plus de 1 m par seconde' }); } }
    if (N.corniches && !v && a[1] > 0 && a[1] < 10 && !N.corniches.includes(a[1])) F.push({ a, b, mot: 'pas de rebord ici' });
  }
  if (N.cle) { const p = palier(N, C); if (p && p.dur < 2) F.push({ a: C[p.i - 1], b: C[p.i], mot: `${nb(p.dur)} s : trop court` }); else if (!p) { const t = quand(C, N.cle); if (t >= 0) F.push({ a: [t, N.cle], b: [t, N.cle], mot: 'pas d’arrêt de 2 s' }); } }
  return F;
}

// Ce qui arrive si on suit la courbe : { ok, t, d, dit: [titre, explication] }
export function juger(N, C) {
  const fin = C.at(-1), lim = N.limite || T, n1 = x => nb(Math.round(x * 10) / 10), caches = N.caches || [];
  if (C.length < 2) return { ok: false, t: 0, vide: true, dit: ['Trace d’abord ta courbe.', 'Pars du point vert et va vers la droite.'] };
  const chute = tomber(C);
  const QUI = { drone: 'Le drone', camera: 'La caméra', robot: 'Le robot', projecteur: 'Le projecteur' };
  const pz = palier(N, C), sansCle = N.repos ? [pz ? 'Ta pause est trop courte.' : 'Et ta pause ?', pz ? `Tu souffles ${nb(pz.dur)} s sur le rebord des ${nb(N.cle)} m. Il faut 2 s.` : `Il faut souffler 2 s sur le rebord, à ${nb(N.cle)} m. Sur ta courbe, c’est un trait plat de 2 s.`] : null, ou2 = N.ou || 'casier';
  let cle = !N.cle, plat = 0, vu = !N.ami, av = C[0][1]; const perdu = (t, dit, plus) => ({ ok: false, t, d: ou(C, t), dit, ...plus }), tr = N.ami && N.ami.d !== undefined ? finRdv(N.ami) : -1;
  for (let k = 0; k <= lim * 20; k++) {
    const t = k / 20, d = ou(C, t), v = pente(C, t); if (chute && t >= chute.t) return chute;
    for (const p of N.portes || []) if (!ouverte(p, t) && ((av - p.d) * (d - p.d) < 0 || Math.abs(d - p.d) < 1e-6)) return { ...perdu(t, [N.laser ? 'Alarme !' : 'Boum !', `À ${n1(t)} s, ${N.laser ? `tu traverses le laser des ${nb(p.d)} m, et il est allumé` : `tu arrives à la grille des ${nb(p.d)} m, et elle est fermée`}.`], N.laser ? { laser: 1 } : { chute: -1 }) };
    for (const [a, b] of N.grince || []) if (d > a + .01 && d < b - .01 && Math.abs(v) > 1.001) { const j = C.findIndex(p => p[0] > t), [x, y] = C[j - 1], [x2, y2] = C[j]; const q = N.lent || ['Crac !', 'Le plancher grince']; return perdu(t, [q[0], `${q[1]} entre ${nb(a)} m et ${nb(b)} m. Là, ton trait fait ${nb(Math.abs(y2 - y))} m en ${nb(x2 - x)} s : c’est plus de 1 m par seconde.`], N.lent ? { chute: 1 } : { bruit: true }); }
    const ca = cache(N, C, t), q0 = ca ? -1 : pris(N, d, t);
    if (q0 >= 0) { const m = N.menaces[q0]; let a = d, b = d; while (a > .05 && touche(N, m, a - .1, t)) a -= .1; while (b < 9.95 && touche(N, m, b + .1, t)) b += .1; const rob = m.type === 'robot', pa = caches.find(c => Math.abs(c - d) < .75);
      const suite = pa !== undefined ? (v ? ` La cachette est à ${nb(pa)} m, mais ton trait n’y est pas plat à ce moment-là.` : ` La cachette est à ${nb(pa)} m, tu t’es arrêté à ${nb(d)} m.`) : N.corniches || !N.plan ? '' : ' Passe à un autre moment, ou plus vite.';
      return perdu(t, [rob ? 'Le robot t’a percuté !' : QUI[m.type] + ' t’a vu !', `À ${n1(t)} s, tu es à ${n1(d)} m. À ce moment-là, ${rob ? 'il prend tout le chemin' : m.type === 'camera' ? 'elle éclaire' : 'il éclaire'} de ${n1(a)} m à ${n1(b)} m.` + suite], rob ? { menace: q0, chute: -1 } : { menace: q0 }); }
    const ec = ecart(N, d, t, ca); if (ec) { const s = N.suivre, e = ec === 'pris' ? 0 : Math.abs(ou(s.C, t) - d); return perdu(t, { pres: ['Il t’a entendu !', `À ${n1(t)} s, il est à ${n1(s && ou(s.C, t))} m et toi à ${n1(d)} m : ${n1(e)} m d’écart. Il faut rester à ${nb(s?.min)} m au moins.`], loin: ['Tu l’as perdu de vue.', `À ${n1(t)} s, il est à ${n1(s && ou(s.C, t))} m et toi à ${n1(d)} m : ${n1(e)} m d’écart. Il ne faut pas dépasser ${nb(s?.max)} m.`], vu: ['Il s’est retourné !', `À ${n1(t)} s, il regarde derrière lui. Tu es à ${n1(d)} m, et tu n’es pas caché.`], pris: ['Il t’a rattrapé !', `À ${n1(t)} s, vous êtes presque au même endroit, à ${n1(d)} m. Sa courbe a rejoint la tienne.`] }[ec], { ecart: ec }); }
    if (N.corniches && v === 0 && t > .1 && t < fin[0] && d > 0 && d < 10 && !N.corniches.includes(d)) return { ...perdu(t, ['Tu lâches prise !', `Tu t’arrêtes à ${n1(d)} m, mais il n’y a rien pour poser les pieds. Les rebords sont à ${N.corniches.map(c => nb(c) + ' m').join(', ').replace(/, (?=[^,]*m$)/, ' et ')}.`], { chute: 1 }) };
    if (!ca) for (let q = 0; q < (N.gardes || []).length; q++) { const G = N.gardes[q]; if (!voit(G, d, t)) continue;
      const g = ou(G.C, t), il = G.elle ? 'Elle' : 'Il', lui = G.elle ? 'elle' : 'lui', pres = caches.find(c => Math.abs(c - d) < .75), W = { garde: q };
      if (Math.abs(d - g) < .1) return perdu(t, ['Vous vous croisez !', `À ${n1(t)} s, les deux courbes se coupent : même endroit, même moment. Et tu n’étais pas caché.`], W);
      const j = C.findIndex(p => p[0] > t - .1), tot = j > 1 && C[j - 1][0] >= t - .4 && C[j - 2][1] === C[j - 1][1] && caches.includes(C[j - 1][1]), l = g + LAMPE * sens(G.C, t);
      const suite = tot ? ' Tu as quitté ta cachette trop tôt.' : pres === undefined ? '' : v ? ` La cachette est à ${nb(pres)} m, mais ton trait ${v > 0 ? 'monte' : 'descend'} encore : tu ne t’es pas arrêté.` : ` La cachette est à ${nb(pres)} m, tu t’es arrêté à ${nb(d)} m.`;
      return perdu(t, [`${il} t’a vu !`, `À ${n1(t)} s, tu es à ${n1(d)} m et ${lui} à ${n1(g)} m. ${il} regarde vers toi et éclaire jusqu’${l < 0 ? 'à l’entrée' : l > 10 ? 'au fond' : `à ${n1(l)} m`}.` + suite], W); }
    if (!cle) {
      plat = v === 0 && Math.abs(d - N.cle) < .01 ? plat + 1 : plat; if (plat >= 40) cle = true;
      else if ((d - N.cle) * Math.sign(N.but - N.depart) > .4) {
        const j = C.findIndex((p, q) => q && p[1] === C[q - 1][1]), dur = j > 0 ? C[j][0] - C[j - 1][0] : 0;
        return perdu(t, sansCle || ['Et la clé ?', j < 1 || C[j - 1][0] > t ? `À ${nb(N.cle)} m, ton trait monte encore : tu passes devant le ${ou2} sans t’arrêter. Comment dessiner quelqu’un qui ne bouge plus ?` : C[j][1] === N.cle ? `Tu t’arrêtes bien au ${ou2}, mais seulement ${nb(dur)} s. Il faut 2 s.` : `Tu t’es arrêté à ${nb(C[j][1])} m. Le ${ou2} est à ${nb(N.cle)} m.`]);
      }
    }
    if (!vu && !parti(N.ami, t)) { const a = ou(N.ami.C, t) - d, b = ou(N.ami.C, Math.max(0, t - .05)) - av;
      if (tr >= 0) { if (auRdv(N.ami, t) && Math.abs(a) < .26) vu = true; else if (t >= tr) { return perdu(t, ['Rendez-vous raté.', `Lina quitte la table des ${nb(N.ami.d)} m, et tu n’y es pas : tu es à ${n1(d)} m. Lis sur sa courbe à quel moment elle y est.`]); } }
      else if (t > .1 && (Math.abs(a) < .05 || a * b < 0)) vu = true; }
    if (d === N.but && t > 0 && cle) { if (vu) return { ok: true, t, d }; if (pente(C, t) === 0) return perdu(t, ['Et Lina ?', 'Tu es arrivé, mais vos deux courbes ne se sont pas encore coupées : elle ne t’a rien donné.']); }
    av = d;
  }
  if (!cle) return perdu(lim, sansCle || ['Et la clé ?', Math.abs(fin[1] - N.cle) < .6 && fin[1] !== N.cle ? `Tu t’arrêtes à ${nb(fin[1])} m. Le ${ou2} est à ${nb(N.cle)} m.` : `Il faut t’arrêter 2 s au ${ou2}, à ${nb(N.cle)} m, puis aller à la porte.`]);
  const la = ou(C, lim); return perdu(Math.min(lim, fin[0] + .6), ['Tu n’es pas arrivé.', fin[0] < lim ? `Ta courbe finit à ${nb(fin[1])} m. ${N.but ? 'L’arrivée est à 10 m.' : 'L’entrée est à 0 m.'}` : `Au bout de ${nb(lim)} s, tu n’es qu’à ${n1(la)} m. ${N.but ? 'L’arrivée est à 10 m.' : 'L’entrée est à 0 m.'}`]);
}

// Cherche la plus simple des solutions (le moins de morceaux). Sert aux essais et aux nuits au hasard.
export function resoudre(N) {
  if (N.droite) { const R = []; for (let a = 0; a < 20; a++) for (let b = a + 5; b <= 24; b++) { const C = [...(a ? [[0, N.depart], [a / 2, N.depart]] : [[0, N.depart]]), [b / 2, N.but]]; if (juger(N, C).ok) R.push(C); } return { n: R.length, C: R[0], min: R[0]?.length - 1 }; }
  const lim = (N.limite || T) * 2, s0 = Math.sign(N.but - N.depart), tr = N.ami && N.ami.d !== undefined ? finRdv(N.ami) : -1, memo = new Map();
  const pas = (k, a, b, f) => {   // de la demi-seconde k à k+1, de a à b demi-mètres ; rend le nouvel état ou null
    let [cle, vu] = f; const v = b - a;
    for (let q = 0; q <= 10; q++) { const t = (k + q / 10) / 2, d = (a + v * q / 10) / 2, pr = (a + v * Math.max(0, q - 1) / 10) / 2;
      for (const p of N.portes || []) if (!ouverte(p, t) && ((pr - p.d) * (d - p.d) < 0 || Math.abs(d - p.d) < 1e-6)) return null;
      for (const [x, y] of N.grince || []) if (d > x + .01 && d < y - .01 && Math.abs(v) > 1) return null;
      const ch = v === 0 && (N.caches || []).includes(d); if (!ch && pris(N, d, t) >= 0) return null; if (ecart(N, d, t, ch)) return null; if (N.corniches && v === 0 && d > 0 && d < 10 && !N.corniches.includes(d)) return null;
      if (!ch && (N.gardes || []).some(g => voit(g, d, t))) return null;
      if (!vu && !parti(N.ami, t)) { const m = ou(N.ami.C, t) - d, n = ou(N.ami.C, Math.max(0, t - .05)) - pr; if (tr >= 0) { if (auRdv(N.ami, t) && Math.abs(m) < .26) vu = 1; else if (t >= tr) return null; } else if (t > .1 && (Math.abs(m) < .05 || (q && m * n < 0))) vu = 1; } }
    if (cle < 4) { if (v === 0 && a / 2 === N.cle) cle++; else if (cle || (b / 2 - N.cle) * s0 > .4) { if ((b / 2 - N.cle) * s0 > 0 || cle) return null; } } return [cle, vu]; };
  let F = new Map([[`${N.depart * 2},9,${N.cle ? 0 : 4},${N.ami ? 0 : 1}`, { c: 0, n: 1, C: [] }]]), best = null, total = 0;
  for (let k = 0; k < lim; k++) { const G = new Map(); for (const [cleF, e] of F) { const [a, pv, c, m] = cleF.split(',').map(Number);
      for (let v = -4; v <= 4; v++) { const b = a + v; if (b < 0 || b > 20) continue; const id = `${k},${a},${b},${c},${m}`; if (!memo.has(id)) memo.set(id, pas(k, a, b, [c, m])); const f = memo.get(id); if (!f) continue;
        const o = { c: e.c + (v !== pv), n: e.n, C: v !== pv ? [...e.C, [k / 2, a / 2]] : e.C };
        if (b === N.but * 2 && f[0] >= 4 && f[1]) { total += o.n * 9 ** -(k + 1); if (!best || o.c < best.c) best = { c: o.c, C: [...o.C, [(k + 1) / 2, N.but]] }; continue; }
        const h = `${b},${v},${f}`, g = G.get(h); if (!g) G.set(h, o); else { if (o.c < g.c) { g.c = o.c; g.C = o.C; } g.n += o.n; } } } F = G; }
  return { min: best?.c || 0, C: best?.C, part: total };
}
