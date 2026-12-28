/** Ce que l'élève a raté revient quelques jours plus tard, sous la forme d'un service rendu à un habitant.
 *  Rien ne le lui dit, et rien n'en est rapporté ailleurs : c'est une quête comme une autre. Aucun affichage. */
import { type Axe, type Angle, type Frac, type P, AXES, ROTS, appliquer, egal, frac, homothetie, image, manhattan, moins, p, plus, surDroite } from "./geo.ts";
import { type Defi, type Transfo, dir, dist, imageT, juger, piedT } from "./libre.ts";
import { type Trait } from "./outils.ts";
import { type Partie, cleJour, reculer } from "./progres.ts";
import { type Action, type Etat, type Unite, hasard, trouverRobot } from "./regles.ts";
import { COTE, HABITANTS, type Habitant, type Ville, type Voeu, enonce, libre, lieuxDe, repere, solutions } from "./ville.ts";

export const FAUTES = ["axe-droit", "axe-distance", "centre-miroir", "centre-distance", "tour-sens", "tour-angle", "tour-distance", "fleche-depart", "fleche-sens", "fleche-trajet", "rapport-depuis", "rapport-inverse", "rapport-aligne", "pythagore", "droite-signe", "droite-echange", "droite-pas", "droite-b"] as const;
export type Faute = typeof FAUTES[number];
/** Une transformation posée sur le quadrillage : « m » est ce qu'on déplace. */
type Geo = { s: "vecto"; m: P; t: P; bout: P } | { s: "miro"; o: P; axe: Axe; m: P } | { s: "pivo"; o: P; angle: Angle; m: P } | { s: "zoom"; o: P; k: number; m: P };
const paral = (a: P, b: P): boolean => a.x * b.y === a.y * b.x && a.x * b.x + a.y * b.y > 0;

/** L'erreur qui mène à cette case, ou null si elle ne ressemble à rien de connu : un doigt qui glisse n'est pas une erreur de maths. */
export function classer(g: Geo, q: P): Faute | null {
  const { m } = g, w = moins(q, m); if (g.s === "vecto") return egal(w, g.t) ? null : egal(q, g.bout) ? "fleche-depart" : egal(w, p(-g.t.x, -g.t.y)) ? "fleche-sens" : !egal(q, m) && (paral(w, g.t) || w.x === g.t.x || w.y === g.t.y) ? "fleche-trajet" : null;
  const o = g.o, v = moins(m, o), k = moins(q, o); if (g.s === "miro") { const i = image(AXES[g.axe], o, m); if (egal(q, i) || egal(i, m)) return null; if (egal(q, image(ROTS["180"]!, o, m)) || (["v", "h", "d", "a"] as Axe[]).some((a) => a !== g.axe && !egal(q, m) && egal(q, image(AXES[a], o, m)))) return "axe-droit"; return !egal(q, m) && paral(w, moins(i, m)) ? "axe-distance" : null; }
  if (g.s === "pivo") {
    const i = image(ROTS[String(g.angle)]!, o, m), t = (a: Angle): boolean => egal(q, image(ROTS[String(a)]!, o, m)); if (egal(q, i)) return null; if (g.angle !== 180) return t(-g.angle as Angle) ? "tour-sens" : t(180) ? "tour-angle" : paral(k, moins(i, o)) ? "tour-distance" : null;
    return t(90) || t(-90) ? "tour-angle" : !egal(q, m) && (["v", "h", "d", "a"] as Axe[]).some((a) => egal(q, image(AXES[a], o, m))) ? "centre-miroir" : paral(k, p(-v.x, -v.y)) ? "centre-distance" : null;
  }
  const i = plus(o, appliquer(homothetie(g.k), v)); if (egal(q, i) || egal(q, m)) return null; if (egal(q, plus(o, appliquer(homothetie(1 / g.k), v)))) return "rapport-inverse"; if (k.x * v.y === k.y * v.x) return "rapport-depuis"; return q.x === i.x || q.y === i.y ? "rapport-aligne" : null;
}
/** Sur le quadrillage : ce que l'élève avait prévu, ou les nombres qu'il a écrits. */
export function fauteGrille(e: Etat, a: Action, m: Unite, prevu: P | null): Faute | null {
  const r = trouverRobot(e, a.robot); if (!r) return null; const o = p(r.x, r.y), M = p(m.x, m.y);
  switch (a.robot) {
    case "compa": return fautePythagore(m.x - r.x, m.y - r.y, a.r2);
    case "rayo": { if (m.x === r.x) return null; const v = frac(m.y - r.y, m.x - r.x), b = frac(r.y * v.d - v.n * r.x, v.d), eg = (x: Frac, y: Frac): boolean => x.n * y.d === y.n * x.d; return eg(a.a, v) ? eg(a.b, b) ? null : "droite-b" : v.n && eg(a.a, frac(-v.n, v.d)) ? "droite-signe" : eg(a.a, b) && eg(a.b, v) ? "droite-echange" : eg(a.b, b) ? "droite-pas" : null; }
    default: if (!prevu) return null; return classer(a.robot === "vecto" ? { s: "vecto", m: M, t: moins(a.vers, o), bout: a.vers } : a.robot === "miro" ? { s: "miro", o, axe: a.axe, m: M } : a.robot === "pivo" ? { s: "pivo", o, angle: a.angle, m: M } : { s: "zoom", o, k: a.k, m: M }, prevu);
  }
}
function fautePythagore(dx: number, dy: number, r2: number): Faute | null { const x = Math.abs(dx), y = Math.abs(dy); if (x * x + y * y === r2) return null; return [(x + y) ** 2, x + y, 2 * x + 2 * y, Math.abs(x * x - y * y), x * x, y * y].includes(r2) ? "pythagore" : null; }
const ecart = (a: P, b: P): number => Math.abs(Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y)) * 180 / Math.PI;
/** Sans quadrillage : le piège ou le réglage. À quelques millimètres près, ce n'est que de l'imprécision. */
export function fauteLibre(d: Defi, r: Transfo, pieges: P[]): Faute | null {
  const k = juger(d, r, pieges).indexOf(false); if (k < 0 || d.oeil) return null; const t = d.t, m = d.m[k]!, i = imageT(t, m), q = d.geste === "poser" ? [...pieges].sort((a, b) => dist(a, i) - dist(b, i))[0] : imageT(r, m); if (!q || dist(q, i) < .5) return null;
  const v = moins(m, t.c), w = moins(q, t.c), dq = moins(q, m); switch (t.s) {
    case "axe": return d.geste === "regler" && r.s === "axe" ? Math.abs(ecart(dir(r.angle), moins(i, m)) - 90) > 8 ? "axe-droit" : "axe-distance" : dist(m, piedT(t, m)) < .3 ? null : ecart(dq, moins(i, m)) > 9 ? "axe-droit" : "axe-distance";
    case "centre": return ecart(dq, moins(i, m)) > 9 ? "centre-miroir" : "centre-distance";
    case "tourne": return dist(q, imageT({ ...t, angle: -t.angle }, m)) < .7 ? "tour-sens" : Math.abs(Math.hypot(v.x, v.y) - Math.hypot(w.x, w.y)) > .5 ? "tour-distance" : "tour-angle";
    case "fleche": return ecart(dq, t.v) > 150 ? "fleche-sens" : dist(q, imageT(t, t.c)) < .5 ? "fleche-depart" : "fleche-trajet";
    case "rapport": return ecart(v, w) > 8 ? "rapport-aligne" : "rapport-depuis";
  }
}
/** Un tracé qui vient d'être effacé : l'idée qui manquait. */
export function fauteTrace(d: Defi, t: Trait): Faute | null {
  const droite = t.g === "droite", T = d.t; if (d.geste === "regler") return T.s === "axe" ? "axe-distance" : null;
  switch (T.s) { case "axe": return droite ? "axe-droit" : "axe-distance"; case "centre": return droite ? "centre-miroir" : "centre-distance"; case "tourne": return !droite ? "tour-distance" : t.g === "droite" && t.angle !== undefined && Math.abs(t.angle + T.angle) < 1.5 ? "tour-sens" : "tour-angle"; case "fleche": return !droite && t.g === "cercle" && Math.abs(t.r - Math.hypot(T.v.x, T.v.y)) < .06 ? "fleche-depart" : "fleche-trajet"; case "rapport": return droite ? "rapport-aligne" : "rapport-depuis"; }
}

/* ── Quand ça revient ── */
/** n : combien de fois. e : combien de services déjà réussis. le : pas avant ce jour-là. */
export interface Trace { n: number; e: number; le: string }
const dans = (d: Date, n: number): string => cleJour(reculer(d, -n));
/** Deux fois la même erreur, et elle est retenue. Un trait raté compte pour moitié. */
export function noter(x: Partie, k: Faute | null, d: Date, poids = 1): void { if (!k) return; const f = x.fautes[k] ??= { n: 0, e: 0, le: "" }; f.n += poids; if (f.n >= 2) { f.e = 0; f.le = dans(d, 2); } }
/** Le service du jour : un seul, et seulement si quelqu'un habite en ville. */
export function service(x: Partie, d: Date): Faute | null { const j = cleJour(d); if (x.service === j) return null; return FAUTES.filter((k) => { const f = x.fautes[k]; return !!f && f.n >= 2 && !!f.le && f.le <= j; }).sort((a, b) => (x.fautes[a]!.le < x.fautes[b]!.le ? -1 : 1))[0] ?? null; }
/** Sans une erreur, il revient dans cinq jours, puis plus jamais. Sinon, dès le lendemain. Rend les briques gagnées. */
export function rendu(x: Partie, k: Faute, net: boolean, d: Date): number { const f = x.fautes[k], b = net ? 3 : 2; x.service = cleJour(d); x.compte["services"] = (x.compte["services"] ?? 0) + b; if (f) { if (!net) { f.e = 0; f.le = dans(d, 1); } else if (++f.e > 1) delete x.fautes[k]; else f.le = dans(d, 5); } return b; }
/** Ce que vaut un quartier pour cette erreur : sur trois rendez-vous, combien la mettent à l'épreuve. −1 s'il n'y en a pas trois. */
export function valeur(v: Ville, k: Faute): number { const f: string[] = []; let n = 0; for (let i = 0; i < 3; i++) { const w = rendezVous(v, k, i * 31 + 7, f); if (!w) return -1; f.push(JSON.stringify(w)); if (cases.some((q) => fauteVille(v, w, q) === k)) n++; } return n; }
/** Qui demande : quelqu'un qui a déjà sa maison, du quartier où l'on est si possible, là où l'erreur peut se rejouer. */
export function demandeur(x: Partie, q: number, d: Date, k: Faute): Habitant | null { const tous = HABITANTS.filter((h) => h.id !== "jumelles" && h.id !== "a" && x.cite.v[h.q - 1]?.hab[h.id]), prix = new Map([...new Set(tous.map((h) => h.q))].map((n) => [n, valeur(x.cite.v[n - 1]!, k)])), sur = tous.filter((h) => prix.get(h.q)! > 0), l = sur.length ? sur : tous.filter((h) => prix.get(h.q)! >= 0), ici = l.filter((h) => h.q === q), c = ici.length ? ici : l; return c[d.getDate() % (c.length || 1)] ?? null; }

/* ── Le rendez-vous : une case à trouver, là où l'ancienne erreur mènerait ailleurs ── */
const cases = Array.from({ length: (2 * COTE + 1) ** 2 }, (_, i) => p(i % (2 * COTE + 1) - COTE, Math.floor(i / (2 * COTE + 1)) - COTE));
/** L'erreur qui mène à cette case de la ville. */
export function fauteVille(v: Ville, w: Voeu, q: P): Faute | null {
  const l = (id: string): P => { const r = repere(v, id)!; return p(r.x, r.y); }; if (solutions(v, w).some((n) => egal(n, q))) return null; switch (w.s) {
    case "vecto": return classer({ s: "vecto", m: l(w.c), t: moins(l(w.b), l(w.a)), bout: l(w.b) }, q); case "miro": return classer({ s: "miro", o: p(0, 0), axe: w.axe, m: l(w.c) }, q); case "pivo": return classer({ s: "pivo", o: l(w.o), angle: w.angle, m: l(w.c) }, q); case "zoom": return classer({ s: "zoom", o: l(w.o), k: w.k, m: l(w.c) }, q);
    case "compa": { const t = moins(q, l(w.c)); return fautePythagore(t.x, t.y, w.r2); }
    case "rayo": return surDroite(frac(-w.a.n, w.a.d), w.b, q) ? "droite-signe" : surDroite(w.b, w.a, q) ? "droite-echange" : w.a.n && surDroite(frac(w.a.d, w.a.n), w.b, q) ? "droite-pas" : surDroite(w.a, frac(-w.b.n, w.b.d), q) || surDroite(w.a, frac(0, 1), q) ? "droite-b" : null;
  }
}
/** Fabrique un rendez-vous qui met cette erreur-là à l'épreuve. « deja » : ceux qu'on vient de faire. */
export function rendezVous(v: Ville, k: Faute, graine: number, deja: string[] = []): Voeu | null {
  const g = { graine }, noms = [...lieuxDe(v).map((l) => l.id), ...v.b.filter((b) => b.h).map((b) => b.h!)], lieu = (id: string): P => { const r = repere(v, id)!; return p(r.x, r.y); }, l: Voeu[] = [], s = k.split("-")[0]!, ok = (n: P): boolean => Number.isInteger(n.x) && Number.isInteger(n.y) && libre(v, n);
  for (const c of noms) {
    if (s === "axe") for (const axe of (k === "axe-droit" ? ["d", "a"] : ["v", "h", "d", "a"]) as Axe[]) { const n = image(AXES[axe], p(0, 0), lieu(c)); if (ok(n)) l.push({ s: "miro", c, axe, n }); }
    if (s === "pythagore") for (const r2 of [5, 10, 13, 25, 8, 20]) if (!solutions(v, { s: "compa", c, r2 }).some((n) => libre(v, n) && (n.x === lieu(c).x || n.y === lieu(c).y))) l.push({ s: "compa", c, r2 });
    for (const o of noms) { if (o === c) continue; const O = lieu(o), C = lieu(c);
      if (s === "centre" || s === "tour") for (const angle of (s === "centre" ? [180] : [90, -90]) as Angle[]) { const n = image(ROTS[String(angle)]!, O, C); if (ok(n)) l.push({ s: "pivo", o, c, angle, n }); }
      if (s === "rapport") for (const z of [2, .5]) { const n = plus(O, appliquer(homothetie(z), moins(C, O))); if (ok(n)) l.push({ s: "zoom", o, c, k: z, n }); }
      if (s === "fleche") for (const b of noms) { if (b === o || b === c) continue; const n = plus(C, moins(lieu(b), O)); if (ok(n) && manhattan(lieu(b), O) <= 6) l.push({ s: "vecto", a: o, b, c, n }); } }
  }
  if (s === "droite") for (const [a, z] of (k === "droite-signe" ? [[-1, 1], [-2, 1], [1, 1], [2, 1]] : k === "droite-pas" ? [[2, 1], [-2, 1]] : [[1, 1], [-1, 1], [2, 1], [-2, 1]])) for (const b of [1, -1, 2, -2]) l.push({ s: "rayo", a: frac(a!, z!), b: frac(b, 1) });
  const bons = l.filter((w) => !deja.includes(JSON.stringify(w)) && solutions(v, w).some((n) => libre(v, n))).map((w) => { const t = cases.filter((q) => fauteVille(v, w, q) === k); return { w, n: (t.some((q) => libre(v, q)) ? 0 : t.length ? 4 : 9) + hasard(g) * 3 }; }).sort((a, b) => a.n - b.n); return bons[0]?.w ?? null;
}
export const enonceRdv = (v: Ville, w: Voeu): string => enonce(v, w).replace("ma maison est au bout", "le rendez-vous est au bout").replace("Ma maison est dans", "Le rendez-vous est dans").replace("Ma maison est le", "Le rendez-vous est au").replace("Ma maison est **2", "Le rendez-vous est **2").replace("c'est là que je veux vivre", "c'est là qu'on m'attend").replace("Je veux vivre à", "On m'attend à").replace("Ma maison doit être sur", "On m'attend sur");
/** Ce que dit celui qui demande, au début, puis à la fin. */
export const SERVICES: { dit: string; merci: string }[] = [
  { dit: "Trois rendez-vous aujourd'hui, et je me perds à chaque coin de rue. Tu me guides ?", merci: "Trois rendez-vous, zéro détour. Je n'en reviens pas." }, { dit: "On m'a donné trois adresses. Enfin… des adresses de matheux. Tu sais lire ça, toi ?", merci: "Tout le monde m'attendait. Grâce à toi, j'étais là." }, { dit: "J'ai trois amis à retrouver, et ils adorent les devinettes. Moi, moins.", merci: "Ils me croient imbattable, maintenant. Je n'ai rien dit pour toi. Chut." }, { dit: "Trois livraisons, et le plan a pris l'eau. Il ne reste que ces phrases.", merci: "Livré, livré, livré. Tu veux un travail ?" },
];
