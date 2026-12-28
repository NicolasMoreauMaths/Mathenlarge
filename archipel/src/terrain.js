// La forme de l'île : qui est haut, qui est bas, où l'on peut marcher. Aucune image ici, seulement des nombres.
// Unités : 1 = 1 mètre. y = 0 : la mer. x vers l'est, z vers le sud (le village est au sud, le phare au nord).
const val = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function bruit(x, y, s = 1) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (val(i, j, s) * (1 - a) + val(i + 1, j, s) * a) * (1 - b) + (val(i, j + 1, s) * (1 - a) + val(i + 1, j + 1, s) * a) * b; }
export const doux = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const pince = (x, a, b) => Math.min(b, Math.max(a, x)), melange = (a, b, t) => a + (b - a) * t;

// Distance signée à un polygone : positive à l'intérieur
// (calculée des dizaines de milliers de fois au démarrage : côtés préparés une fois, tableaux plats)
const PREP = new WeakMap(); function prepare(P) { const n = P.length, S = new Float64Array(n * 5); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[j], b = P[i], ex = b[0] - a[0], ez = b[1] - a[1]; S.set([a[0], a[1], ex, ez, 1 / (ex * ex + ez * ez || 1)], i * 5); x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[0]); z0 = Math.min(z0, b[1]); z1 = Math.max(z1, b[1]); } const q = { S, x0, x1, z0, z1 }; PREP.set(P, q); return q; }
// loin : au-delà de cette distance de la boîte qui entoure le polygone, on répond « -loin » sans calculer
export function dedans(P, x, z, loin = 1e9) {
  const q = PREP.get(P) || prepare(P), S = q.S; if (x < q.x0 - loin || x > q.x1 + loin || z < q.z0 - loin || z > q.z1 + loin) return -loin;
  let d = 1e18, c = false;
  for (let i = 0; i < S.length; i += 5) {
    const ax = S[i], az = S[i + 1], ex = S[i + 2], ez = S[i + 3], px = x - ax, pz = z - az; let t = (px * ex + pz * ez) * S[i + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const u = px - ex * t, v = pz - ez * t, k = u * u + v * v; if (k < d) d = k;
    if ((az > z) != (az + ez > z) && px < ex * pz / ez) c = !c;
  }
  return Math.sqrt(d) * (c ? 1 : -1);
}
// Une ligne brisée rendue moins droite : des points intermédiaires un peu décalés (sauf les côtés marqués « droit »)
function accidente(P, droits = [], pas = 3.2, ampl = 1.1, graine = 1) {
  const R = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = droits.includes(i) ? 1 : Math.max(1, Math.round(L / pas)); for (let k = 0; k < n; k++) { const t = k / n, d = k ? (bruit(i * 7 + k * 1.7, 3, graine) - .5) * 2 * ampl : 0; R.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * d]); } }); return R;
}

export const Y0 = 1.6;                                    // le village
export const MUR = -8, XE = 0, XR = 32, ZP = 16;          // la paroi de l'échelle (z), l'axe de l'échelle (x), le milieu de la rivière (x), le pont (z)
export const BASSIN = { x: -24, z: -34 };                 // le bassin est collé à la corniche : milieu du mur du fond
export const PHARE = { x: 3, z: -45 }, GEANT = { x: 45, z: 9 }, LIFT = { x: -11.6, z: -45 };

export function faireTerrain(T) {   // T : { h, W, r } hauteur de la falaise, largeur de la rivière, montée du bassin
  const Y1 = Y0 + T.h, YC = Y1 + .2 + T.r, Y2 = YC + 7.5, g = XR - T.W / 2, d = XR + T.W / 2;
  const ile = accidente([[-60, 2], [-57, 22], [-42, 41], [-18, 50], [8, 51], [30, 48], [52, 43], [68, 26], [73, 2], [66, -20], [50, -33], [30, -34], [0, -40], [-40, -30]], [], 6, 1.6, 4);
  const plateau = accidente([[-59, -3], [-34, -9], [-9, MUR], [9, MUR], [19, -13], [25, -20], [27, -38], [18, -54], [0, -60], [-26, -58], [-46, -48], [-58, -28]], [2], 3.2, 1, 2);
  const corniche = accidente([[-42, BASSIN.z], [-9, BASSIN.z], [-6, -40], [-6, -56], [-26, -55], [-43, -46]], [0], 3.2, .7, 3);
  const cime = accidente([[-9.6, -49.5], [-9.6, -40.5], [-4, -35], [6, -33.5], [13, -38], [15, -46], [10, -54], [0, -57], [-7, -55]], [0], 3, .6, 5);
  const riviere = [...accidente([[30, -46], [29, -21], [g - .5, -8], [g, 4]], [3], 3, .8, 6).filter(p => p[1] < 4), [g, 4], [g, 36], ...accidente([[g, 36], [g - 3, 60]], [1], 4, .8, 7), [d + 4, 60], ...accidente([[d + 4, 60], [d, 36]], [1], 4, .8, 8).slice(1), [d, 36], [d, 4], ...accidente([[d, 4], [d + .6, -8], [36, -24], [39, -46]], [3], 3, .8, 9).slice(1)];
  // Les sites où l'on mesure sont parfaitement plats
  const plats = [[XE, MUR + 7, 13], [XR, 20, 22], [GEANT.x + 5, GEANT.z - 3, 19], [BASSIN.x, BASSIN.z + 7, 13], [LIFT.x - 6, LIFT.z, 12], [PHARE.x, PHARE.z, 9]];
  const bosses = (x, z) => { let k = 1; for (const [a, b, r] of plats) k = Math.min(k, doux(r, r + 9, Math.hypot(x - a, z - b))); return k * ((bruit(x * .09, z * .09, 11) - .42) * 1.7); };
  function base(x, z, m = 0) {   // m : marge (la peau du terrain est un peu en retrait des parois, qui sont dessinées à part)
    if (dedans(cime, x, z, .01) > m) return Y2; if (dedans(corniche, x, z, .01) > m) return YC;
    const p = dedans(plateau, x, z, .01); if (p > m) return Y1 + bosses(x, z) * doux(1.5, 7, p);
    const e = dedans(ile, x, z); if (e < -14) return -7; const v = dedans(riviere, x, z, 8); if (v > -m) return melange(-6, -1.3, doux(-10, 2, e)); const bord = doux(-9, 7, e + (bruit(x * .16, z * .16, 21) - .5) * 1.6);
    return e > 7 ? Y0 + bosses(x, z) * doux(7, 13, e) * doux(1.5, 6, -v) : melange(-6, Y0, bord ** .82);
  }
  return { Y1, YC, Y2, ile, plateau, corniche, cime, riviere, base: (x, z) => base(x, z), peau: (x, z) => base(x, z, 1.45), rive: { g, d } };
}
