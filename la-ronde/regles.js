// Les règles, sans affichage. Une courbe est une liste de points [temps en s, distance en m].
export const T = 12, L = 10, VMAX = 4, LAMPE = 4;
export const NIVEAUX = [
  { nom: 'Couloir 1', depart: 0, but: 10, cle: 4, caches: [], garde: null },
  { nom: 'Couloir 2', depart: 0, but: 10, caches: [3, 7], garde: [[0, 10], [1, 10], [11, 0], [12, 0]], ronde: true },
  { nom: 'Le retour', depart: 10, but: 0, caches: [3, 7], garde: [[0, 0], [4, 6], [8, 2], [12, 10]], noir: true },
];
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
export function simplifier(P, tol = .3) {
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
export const cache = (N, C, t) => pente(C, t) === 0 && N.caches.includes(ou(C, t));
export function vu(N, C, t) {
  if (!N.garde) return false; const e = (ou(C, t) - ou(N.garde, t)) * sens(N.garde, t);
  return e > -.05 && e <= LAMPE && !cache(N, C, t);
}

// Ce qui arrive si on suit la courbe : { ok, t, d, dit: [titre, explication] }
export function juger(N, C) {
  const i = tropVite(C), fin = C[C.length - 1];
  if (C.length < 2) return { ok: false, t: 0, vide: true, dit: ['Trace d’abord ta courbe.', 'Pars du point vert et va vers la droite.'] };
  if (i) { const [a, b] = C[i - 1], [c, d] = C[i], dt = c - a, m = Math.abs(d - b);
    return { ok: false, t: a, seg: i, dit: ['Trop raide !', `Entre ${nb(a)} s et ${nb(c)} s, il faudrait faire ${nb(m)} m en ${nb(dt)} s. Tu cours au plus 4 m en 1 s${dt === 1 ? '' : `, donc ${nb(4 * dt)} m en ${nb(dt)} s`}.`] }; }
  let cle = N.cle === undefined, plat = 0;
  const n1 = x => nb(Math.round(x * 10) / 10), perdu = (t, dit) => ({ ok: false, t, d: ou(C, t), dit });
  for (let k = 0; k <= T * 20; k++) {
    const t = k / 20, d = ou(C, t), v = pente(C, t);
    if (vu(N, C, t)) {
      const g = ou(N.garde, t), e = Math.abs(d - g), pres = N.caches.find(c => Math.abs(c - d) < .75);
      if (e < .1) return perdu(t, ['Vous vous croisez !', `À ${n1(t)} s, les deux courbes se coupent : même endroit, même moment. Et tu n’étais pas caché.`]);
      const k0 = C.findIndex(p => p[0] > t - .1), avant = k0 > 0 && C[k0 - 1][0] >= t - .4 && k0 > 1 && C[k0 - 2][1] === C[k0 - 1][1] && N.caches.includes(C[k0 - 1][1]);
      const suite = avant ? ' Tu as quitté ta cachette trop tôt.' : pres === undefined ? '' : v ? ` Le meuble est à ${pres} m, mais ton trait ${v > 0 ? 'monte' : 'descend'} encore : tu ne t’es pas arrêté.` : ` Le meuble est à ${pres} m, tu t’es arrêté à ${n1(d)} m.`;
      return perdu(t, ['Il t’a vu !', `À ${n1(t)} s, tu es à ${n1(d)} m et lui à ${n1(g)} m. Il regarde vers toi et il éclaire jusqu’à ${n1(g + LAMPE * sens(N.garde, t))} m.`.replace(/jusqu’à -[\d,]+ m/, 'jusqu’à l’entrée') + suite]);
    }
    if (!cle) {
      plat = v === 0 && Math.abs(d - N.cle) < .01 ? plat + 1 : plat; if (plat >= 40) cle = true;
      else if (d > N.cle + .4) {
        const j = C.findIndex((p, q) => q && p[1] === C[q - 1][1]), dur = j > 0 ? C[j][0] - C[j - 1][0] : 0;
        return perdu(t, ['Et la clé ?', j < 1 || C[j - 1][0] > t ? 'À 4 m, ton trait monte encore : tu passes devant le casier sans t’arrêter. Comment dessiner quelqu’un qui ne bouge plus ?' : C[j][1] === N.cle ? `Tu t’arrêtes bien au casier, mais seulement ${nb(dur)} s. Il faut 2 s.` : `Tu t’es arrêté à ${nb(C[j][1])} m. Le casier est à 4 m.`]);
      }
    }
    if (d === N.but && cle && (t > 0) && (N.but || t)) return { ok: true, t, d };
  }
  if (!cle) return perdu(T, ['Et la clé ?', Math.abs(fin[1] - N.cle) < .6 && fin[1] !== N.cle ? `Tu t’arrêtes à ${nb(fin[1])} m. Le casier est à 4 m.` : 'Il faut t’arrêter 2 s au casier, à 4 m, puis aller à la porte.']);
  return perdu(Math.min(T, fin[0] + .6), ['Tu n’es pas arrivé.', `Ta courbe finit à ${nb(fin[1])} m. ${N.but ? 'La porte est à 10 m' : 'L’entrée est à 0 m'}${fin[0] >= T ? ', et les 12 s sont passées' : ''}.`]);
}
