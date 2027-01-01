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

// Le chariot : on attend, puis on roule à la même vitesse jusqu'au bout.
export function chariot(N, t0, t1, d1) {
  const v = (d1 - N.depart) / (t1 - t0), s = Math.sign(N.but - N.depart); if (!(v * s > .3)) return [[0, N.depart]];
  const a = Math.round(t0 * 2) / 2, fin = Math.round((t0 + (N.but - N.depart) / v) * 2) / 2, P = a > 0 ? [[0, N.depart], [a, N.depart]] : [[0, N.depart]];
  return [...P, fin <= T ? [fin, N.but] : [T, N.depart + (N.but - N.depart) * (T - a) / (fin - a)]];
}

// Relever la ronde d'un gardien : la courbe tracée doit le suivre à moins de 0,8 m.
export function relever(vraie, C) {
  if (C.length < 2) return { ok: false, t: 0, vide: true, dit: ['Trace sa courbe.', 'Pars du point rouge.'] };
  for (let k = 0; k <= T * 10; k++) { const t = k / 10; if (Math.abs(ou(C, t) - ou(vraie, t)) > .8) { const s = Math.floor(t) === t ? t : Math.ceil(t - .5);
    return { ok: false, t, dit: ['Ce n’est pas encore sa ronde.', C.at(-1)[0] < t - .4 ? `Ta courbe s’arrête à ${nb(C.at(-1)[0])} s, mais lui continue de marcher.` : `${s > 1.5 ? `Jusqu’à ${nb(s - 1)} s environ, c’est bon. ` : ''}Vers ${nb(s)} s, ta courbe le place à ${nb(Math.round(ou(C, s) * 2) / 2)} m. Regarde-le encore à ce moment-là.`] }; } }
  return { ok: true, t: T };
}

// Trop raide : il s'emballe et tombe au début de ce morceau.
export function tomber(C) {
  const i = tropVite(C); if (!i) return null; const [a, b] = C[i - 1], [c, d] = C[i], dt = c - a, m = Math.abs(d - b), t = Math.round((a + Math.min(.35, dt / 2)) * 20) / 20;
  return { ok: false, t, d: ou(C, t), seg: i, chute: 1, dit: ['Tu tombes !', `Entre ${nb(a)} s et ${nb(c)} s, ton trait demande ${nb(m)} m en ${nb(dt)} s. Tu cours au plus 4 m en 1 s${dt === 1 ? '' : `, donc ${nb(4 * dt)} m en ${nb(dt)} s`} : tes jambes n’ont pas suivi.`] };
}

// Ce qui arrive si on suit la courbe : { ok, t, d, dit: [titre, explication] }
export function juger(N, C) {
  const fin = C.at(-1), lim = N.limite || T, n1 = x => nb(Math.round(x * 10) / 10), caches = N.caches || [];
  if (C.length < 2) return { ok: false, t: 0, vide: true, dit: ['Trace d’abord ta courbe.', 'Pars du point vert et va vers la droite.'] };
  const chute = tomber(C);
  let cle = !N.cle, plat = 0, vu = !N.ami, av = C[0][1]; const perdu = (t, dit, plus) => ({ ok: false, t, d: ou(C, t), dit, ...plus }), tr = N.ami && N.ami.d !== undefined ? finRdv(N.ami) : -1;
  for (let k = 0; k <= lim * 20; k++) {
    const t = k / 20, d = ou(C, t), v = pente(C, t); if (chute && t >= chute.t) return chute;
    for (const p of N.portes || []) if (!ouverte(p, t) && ((av - p.d) * (d - p.d) < 0 || Math.abs(d - p.d) < 1e-6)) return { ...perdu(t, ['Boum !', `À ${n1(t)} s, tu arrives à la grille des ${nb(p.d)} m, et elle est fermée.`], { chute: -1 }) };
    for (const [a, b] of N.grince || []) if (d > a + .01 && d < b - .01 && Math.abs(v) > 1.001) { const j = C.findIndex(p => p[0] > t), [x, y] = C[j - 1], [x2, y2] = C[j]; return perdu(t, ['Crac !', `Le plancher grince entre ${a} m et ${b} m. Là, ton trait fait ${nb(Math.abs(y2 - y))} m en ${nb(x2 - x)} s : c’est plus de 1 m par seconde.`], { bruit: true }); }
    if (!cache(N, C, t)) for (let q = 0; q < (N.gardes || []).length; q++) { const G = N.gardes[q]; if (!voit(G, d, t)) continue;
      const g = ou(G.C, t), il = G.elle ? 'Elle' : 'Il', lui = G.elle ? 'elle' : 'lui', pres = caches.find(c => Math.abs(c - d) < .75), W = { garde: q };
      if (Math.abs(d - g) < .1) return perdu(t, ['Vous vous croisez !', `À ${n1(t)} s, les deux courbes se coupent : même endroit, même moment. Et tu n’étais pas caché.`], W);
      const j = C.findIndex(p => p[0] > t - .1), tot = j > 1 && C[j - 1][0] >= t - .4 && C[j - 2][1] === C[j - 1][1] && caches.includes(C[j - 1][1]), l = g + LAMPE * sens(G.C, t);
      const suite = tot ? ' Tu as quitté ta cachette trop tôt.' : pres === undefined ? '' : v ? ` La cachette est à ${nb(pres)} m, mais ton trait ${v > 0 ? 'monte' : 'descend'} encore : tu ne t’es pas arrêté.` : ` La cachette est à ${nb(pres)} m, tu t’es arrêté à ${nb(d)} m.`;
      return perdu(t, [`${il} t’a vu !`, `À ${n1(t)} s, tu es à ${n1(d)} m et ${lui} à ${n1(g)} m. ${il} regarde vers toi et éclaire jusqu’${l < 0 ? 'à l’entrée' : l > 10 ? 'au fond' : `à ${n1(l)} m`}.` + suite], W); }
    if (!cle) {
      plat = v === 0 && Math.abs(d - N.cle) < .01 ? plat + 1 : plat; if (plat >= 40) cle = true;
      else if ((d - N.cle) * Math.sign(N.but - N.depart) > .4) {
        const j = C.findIndex((p, q) => q && p[1] === C[q - 1][1]), dur = j > 0 ? C[j][0] - C[j - 1][0] : 0;
        return perdu(t, ['Et la clé ?', j < 1 || C[j - 1][0] > t ? `À ${nb(N.cle)} m, ton trait monte encore : tu passes devant le casier sans t’arrêter. Comment dessiner quelqu’un qui ne bouge plus ?` : C[j][1] === N.cle ? `Tu t’arrêtes bien au casier, mais seulement ${nb(dur)} s. Il faut 2 s.` : `Tu t’es arrêté à ${nb(C[j][1])} m. Le casier est à ${nb(N.cle)} m.`]);
      }
    }
    if (!vu && !parti(N.ami, t)) { const a = ou(N.ami.C, t) - d, b = ou(N.ami.C, Math.max(0, t - .05)) - av;
      if (tr >= 0) { if (auRdv(N.ami, t) && Math.abs(a) < .26) vu = true; else if (t >= tr) { return perdu(t, ['Rendez-vous raté.', `Lina quitte la table des ${nb(N.ami.d)} m, et tu n’y es pas : tu es à ${n1(d)} m. Lis sur sa courbe à quel moment elle y est.`]); } }
      else if (t > .1 && (Math.abs(a) < .05 || a * b < 0)) vu = true; }
    if (d === N.but && t > 0 && cle) { if (vu) return { ok: true, t, d }; if (pente(C, t) === 0) return perdu(t, ['Et Lina ?', 'Tu es arrivé, mais vos deux courbes ne se sont pas encore coupées : elle ne t’a rien donné.']); }
    av = d;
  }
  if (!cle) return perdu(lim, ['Et la clé ?', Math.abs(fin[1] - N.cle) < .6 && fin[1] !== N.cle ? `Tu t’arrêtes à ${nb(fin[1])} m. Le casier est à ${nb(N.cle)} m.` : `Il faut t’arrêter 2 s au casier, à ${nb(N.cle)} m, puis aller à la porte.`]);
  const la = ou(C, lim); return perdu(Math.min(lim, fin[0] + .6), ['Tu n’es pas arrivé.', fin[0] < lim ? `Ta courbe finit à ${nb(fin[1])} m. ${N.but ? 'La porte du fond est à 10 m.' : 'L’entrée est à 0 m.'}` : `Au bout de ${nb(lim)} s, tu n’es qu’à ${n1(la)} m. ${N.but ? 'La porte du fond est à 10 m.' : 'L’entrée est à 0 m.'}`]);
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
      if (!(v === 0 && (N.caches || []).includes(d)) && (N.gardes || []).some(g => voit(g, d, t))) return null;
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
