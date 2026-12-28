/** Les constructions dessinées sur le plan : ce que la règle dit, tracé en couleur (indices et corrections). */
import { type Frac, type P, AXES, appliquer, carre, fracTexte, moins, nb, p, plus } from "../moteur/geo.ts";
import { type Action, type Etat, imageDe, trouverRobot, unite } from "../moteur/regles.ts";
import type { Monde } from "./monde.ts";
import { COULEURS } from "./palettes.ts";
const ENCRE = "#12151f", BLEU = "#185cff", ROUGE = "#c4260d", VERT = "#0b8f63", MONTE = "#2aa5ff";
const milieu = (a: P, b: P, t = .5): P => p(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export function fleche(m: Monde, a: P, b: P, c: string, large = .08, dessus = false): void { const L = Math.hypot(b.x - a.x, b.y - a.y); if (!L) return; const u = p((b.x - a.x) / L, (b.y - a.y) / L), n = p(-u.y, u.x), q = p(b.x - u.x * .3, b.y - u.y * .3); m.trace(a, b, c, large, 1, dessus); m.trace(b, p(q.x + n.x * .18, q.y + n.y * .18), c, large, 1, dessus); m.trace(b, p(q.x - n.x * .18, q.y - n.y * .18), c, large, 1, dessus); }
/** L'axe de Miro, prolongé jusqu'aux bords du plan. */
export function axe(m: Monde, e: Etat, c: P, a: keyof typeof AXES, couleur = COULEURS.miro): void {
  const R = e.r + .5; if (a === "v") m.trace(p(c.x, -R), p(c.x, R), couleur, .09); else if (a === "h") m.trace(p(-R, c.y), p(R, c.y), couleur, .09); else { const s = a === "d" ? 1 : -1, l = m.bornes(s, c.y - s * c.x); if (l) m.trace(l[0], l[1], couleur, .09); } }
/** Pied de la perpendiculaire à l'axe. */
const pied = (c: P, a: keyof typeof AXES, x: P): P => milieu(x, plus(c, appliquer(AXES[a], moins(x, c))));
const pas = (d: number, diag: boolean): string => { const n = Math.abs(d); return diag ? `${nb(n)} diag.` : nb(n); };

/** Indice : la construction commencée, sans l'arrivée. */
export function commencer(m: Monde, e: Etat, a: Partial<Action> & { robot: Action["robot"] }, cible: P): void {
  const u = trouverRobot(e, a.robot)!, k = COULEURS[a.robot], v = moins(cible, u);
  if (a.robot === "vecto" && "vers" in a && a.vers) { const t = moins(a.vers, u), coin = p(u.x + t.x, u.y); m.tirets(u, coin, ENCRE); m.tirets(coin, a.vers, ENCRE); if (t.x) m.etiquette(nb(Math.abs(t.x)), milieu(u, coin), ENCRE); if (t.y) m.etiquette(nb(Math.abs(t.y)), milieu(coin, a.vers), ENCRE); }
  if (a.robot === "miro" && "axe" in a && a.axe) { const q = pied(u, a.axe, cible); m.tirets(cible, q, ENCRE); }
  if (a.robot === "pivo") { const coin = p(cible.x, u.y); m.tirets(u, coin, k); m.tirets(coin, cible, k); if (v.x) m.etiquette(nb(Math.abs(v.x)), milieu(u, coin), ENCRE); if (v.y) m.etiquette(nb(Math.abs(v.y)), milieu(coin, cible), ENCRE); }
  if (a.robot === "zoom") { const kk = "k" in a ? a.k : undefined, s = kk !== undefined && kk < 0 ? -1 : 1, L = Math.max(Math.abs(v.x), Math.abs(v.y)) || 1, f = (e.r + .5) / L; let g = 6; for (let i = 0; i < 60; i++) { const q = p(u.x + s * v.x * g, u.y + s * v.y * g); if (Math.abs(q.x) <= e.r + .5 && Math.abs(q.y) <= e.r + .5) break; g *= .93; } void f; m.tirets(u, p(u.x + s * v.x * g, u.y + s * v.y * g), k); if (s < 0) m.tirets(u, cible, k); }
  if (a.robot === "rayo") { const s = v.y / v.x, b = u.y - s * u.x; m.cercle(p(0, b), .14, VERT, .1); m.tirets(p(0, b), p(1, b), ENCRE); m.etiquette("1", p(.5, b), ENCRE); if (s) m.trace(p(1, b), p(1, b + s), s > 0 ? MONTE : ROUGE, .1); return; }
  if (a.robot === "compa") { const coin = p(cible.x, u.y); m.tirets(u, coin, k); m.tirets(coin, cible, k); m.trace(u, cible, k, .06); }
}
/** Correction : la construction entière, tracée pendant que la machine se déplace. « e » : l'état d'avant l'action. */
export function achever(m: Monde, e: Etat, a: Action, cible: P | null): void {
  const u = trouverRobot(e, a.robot)!, k = COULEURS[a.robot], c = p(u.x, u.y);
  if ("cible" in a) {
    const x = unite(e, a.cible)!, i = imageDe(e, a)!;
    if (a.robot === "vecto") { fleche(m, c, a.vers, k); fleche(m, x, i, k); }
    if (a.robot === "miro") { axe(m, e, c, a.axe); const q = pied(c, a.axe, x), diag = a.axe === "d" || a.axe === "a", d = diag ? Math.abs(x.x - q.x) : Math.abs(x.x - q.x) + Math.abs(x.y - q.y); if (d) { m.tirets(x, q, ENCRE); m.tirets(q, i, ENCRE); m.etiquette(pas(d, diag), milieu(x, q), ENCRE); m.etiquette(pas(d, diag), milieu(q, i), ENCRE); } }
    if (a.robot === "pivo") { m.trace(c, x, k, .06); m.trace(c, i, k, .06); const r = Math.sqrt(carre(c, x)), t = Math.atan2(x.y - c.y, x.x - c.x); m.cercle(c, r, k, .05, Math.min(t, t + a.angle * Math.PI / 180), Math.abs(a.angle) * Math.PI / 180); const mi = t + a.angle * Math.PI / 360; m.etiquette(`${Math.abs(a.angle)}°`, p(c.x + Math.cos(mi) * Math.min(1, r * .6), c.y + Math.sin(mi) * Math.min(1, r * .6)), k); }
    if (a.robot === "zoom") { m.trace(c, Math.abs(a.k) > 1 ? i : x, k, .06); if (a.k < 0) m.trace(c, Math.abs(a.k) > 1 ? x : i, k, .06); m.etiquette(`× ${a.k === .5 ? "1/2" : a.k === -.5 ? "(−1/2)" : a.k < 0 ? `(${nb(a.k)})` : nb(a.k)}`, milieu(c, i, .5), k); }
  }
  if (a.robot === "compa" && cible) { const coin = p(cible.x, c.y), dx = Math.abs(cible.x - c.x), dy = Math.abs(cible.y - c.y); m.trace(c, cible, k, .07); if (dx && dy) { m.trace(c, coin, ENCRE, .05); m.trace(coin, cible, ENCRE, .05); m.etiquette(nb(dx), milieu(c, coin), ENCRE); m.etiquette(nb(dy), milieu(coin, cible), ENCRE); } m.etiquette(`√${dx * dx + dy * dy}`, milieu(c, cible), k); }
  if (a.robot === "rayo") { if (cible && cible.x !== c.x) visee(m, c, cible); droiteTracee(m, a.a, a.b); }
}
/** La droite de la leçon : b sur l'axe vertical, puis avancer de 1 et monter de a. */
export function droiteTracee(m: Monde, a: Frac, b: Frac): void {
  const l = m.bornes(a.n / a.d, b.n / b.d), k = COULEURS.rayo; if (!l) return; m.trace(l[0], l[1], k, .07); reperer(m, b); const y = b.n / b.d, v = a.n / a.d; if (Math.abs(y) > m.demi || Math.abs(y + v) > m.demi) return; m.tirets(p(0, y), p(1, y), ENCRE); if (v) m.trace(p(1, y), p(1, y + v), v > 0 ? MONTE : ROUGE, .1); m.etiquette(`a = ${fracTexte(a)}`, p(1.62, y + v / 2), v > 0 ? BLEU : v ? ROUGE : ENCRE);
}
/** Le point de l'axe vertical, à la hauteur b. */
export function reperer(m: Monde, b: Frac): void { const o = p(0, b.n / b.d); if (Math.abs(o.y) > m.demi) return; m.cercle(o, .14, VERT, .1); m.etiquette(`b = ${fracTexte(b)}`, p(-.75, o.y), VERT); }
/** La droite que Rayo doit suivre, en pointillé, d'un bord à l'autre. */
export function visee(m: Monde, u: P, t: P): void { const a = (t.y - u.y) / (t.x - u.x), l = m.bornes(a, u.y - a * u.x); if (l) m.tirets(l[0], l[1], COULEURS.rayo); }
