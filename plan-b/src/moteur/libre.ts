/** Sans quadrillage : les mêmes transformations, à des places quelconques et sous des angles quelconques. Aucun affichage. */
import { type P, appliquer, moins, p, plus, type Lin } from "./geo.ts";
import { type Etat, type Robot, creerMachine, creerUnite, hasard } from "./regles.ts";

export type Transfo =
  /** « angle » : la direction de l'axe, en degrés, comptée depuis l'horizontale. */
  | { s: "axe"; c: P; angle: number }
  | { s: "centre"; c: P }
  | { s: "tourne"; c: P; angle: number }
  | { s: "fleche"; c: P; v: P }
  | { s: "rapport"; c: P; k: number };
/** poser : la transformation est donnée, on place un piège à l'arrivée. regler : le trou est donné, on place la transformation. */
export interface Defi {
  geste: "poser" | "regler"; t: Transfo; m: P[]; b: P[]; r?: number; forme?: "carre" | "rond" | "octo" | "ovale";
  /** Les machines sont les sommets d'une figure. */ figure?: boolean;
  /** La place de la transformation avant qu'on la règle. */ depart?: P & { angle?: number };
  /** Ce qui se règle : l'angle seulement, ou la place. */ regle?: "angle";
  /** La machine doit s'écraser sur le mini-boss au lieu de tomber dans un trou. */ boss?: P | true;
}
export const TOL = .55, RAD = Math.PI / 180;
export const ROBOT_DE: Record<Transfo["s"], Robot> = { axe: "miro", centre: "pivo", tourne: "pivo", fleche: "vecto", rapport: "zoom" };
export const dist = (a: P, b: P): number => Math.hypot(a.x - b.x, a.y - b.y);
export const dir = (deg: number): P => p(Math.cos(deg * RAD), Math.sin(deg * RAD));
const scal = (a: P, b: P): number => a.x * b.x + a.y * b.y;
/** La partie linéaire : ce que devient l'orientation d'une machine. */
export function lineaire(t: Transfo): Lin {
  switch (t.s) {
    case "axe": { const c = Math.cos(2 * t.angle * RAD), s = Math.sin(2 * t.angle * RAD); return [c, s, s, -c]; }
    case "centre": return [-1, 0, 0, -1];
    case "tourne": { const c = Math.cos(t.angle * RAD), s = Math.sin(t.angle * RAD); return [c, -s, s, c]; }
    case "fleche": return [1, 0, 0, 1];
    case "rapport": return [t.k, 0, 0, t.k];
  }
}
export const imageT = (t: Transfo, m: P): P => (t.s === "fleche" ? plus(m, t.v) : plus(t.c, appliquer(lineaire(t), moins(m, t.c))));
/** Le pied de la perpendiculaire à l'axe. */
export const piedT = (t: Extract<Transfo, { s: "axe" }>, m: P): P => { const u = dir(t.angle), k = scal(moins(m, t.c), u); return p(t.c.x + u.x * k, t.c.y + u.y * k); };
/** L'écart entre deux directions, de 0 à 180 degrés. */
export const ecart = (a: P, b: P): number => { const n = Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y); return n ? Math.acos(Math.max(-1, Math.min(1, scal(a, b) / n))) / RAD : 0; };
export const rayonDe = (d: Defi): number => d.r ?? 3.4;
/** Le point est-il sur la plaque, à « marge » du bord ? */
export function surPlaque(forme: Defi["forme"], r: number, a: P, marge = 0): boolean {
  const x = Math.abs(a.x), y = Math.abs(a.y), q = r + .45 - marge; if (x > q || y > q) return false;
  if (forme === "rond") return Math.hypot(x, y) <= q; if (forme === "ovale") return (x / q) ** 2 + (y / (q * .86)) ** 2 <= 1; if (forme === "octo") return x + y <= q * 1.45; return true;
}
/** Le réglage de départ de l'élève. */
export function reglageInitial(d: Defi): Transfo {
  const t = d.t, q = d.depart; if (!q) return t.s === "fleche" ? { ...t, v: p(.9, .9) } : { ...t, c: p(0, 0) };
  if (t.s === "fleche") return { ...t, v: moins(q, t.c) }; if (t.s === "axe") return { ...t, c: p(q.x, q.y), angle: q.angle ?? 90 }; if (t.s === "tourne" && d.regle === "angle") return { ...t, angle: q.angle ?? 0 }; return { ...t, c: p(q.x, q.y) };
}
/** L'état affiché : le robot, les machines, les immeubles et, s'il y en a, le mini-boss. */
export function monterLibre(d: Defi, type?: string): Etat {
  const r = rayonDe(d), e: Etat = { r, tour: 1, graine: 7, prochain: 1, fini: "", trous: [], cages: [], voie: [], effondre: [], unites: [], emergences: [], vagues: [], reseau: 1, reseauMax: 1, objectif: { sorte: "vider", tours: 99 }, pris: 0, justes: 0, essais: 0, elan: 0, jauge: 0, brouillard: false, modules: {}, fige: false, calme: true, lisse: { forme: d.forme ?? "carre", rayon: r } };
  const t = d.geste === "regler" ? reglageInitial(d) : d.t; e.unites.push(creerUnite(e, "robot", ROBOT_DE[t.s], t.c, 3)); for (const m of d.m) e.unites.push(creerMachine(e, "rampant", m)); for (const b of d.b) e.unites.push(creerUnite(e, "bat", "immeuble", b, 1));
  if (d.geste === "regler" && !d.boss) e.trous = d.m.map((m) => imageT(d.t, m)); if (d.boss) e.unites.push(creerUnite(e, "tour", type ?? "gomme", d.boss === true ? imageT(d.t, d.m[0]!) : d.boss, 99));
  return e;
}
/** Pour chaque machine : le piège (ou le trou) est-il au bon endroit ? L'ordre des pièges ne compte pas. */
export function juger(d: Defi, reglage: Transfo, pieges: P[]): boolean[] {
  if (d.geste === "regler") return d.m.map((m, i) => { const a = imageT(reglage, m), l = d.boss || d.figure ? [imageT(d.t, m)] : d.m.map((k) => imageT(d.t, k)); void i; return l.some((c) => dist(a, c) <= (d.boss ? .7 : TOL)); });
  return d.m.map((m) => { const i = imageT(d.t, m); return pieges.some((q) => dist(q, i) <= TOL); });
}
/** Le piège le plus proche de l'image : c'est de lui qu'on parle quand c'est raté. */
const proche = (l: P[], i: P): P | undefined => l.slice().sort((a, b) => dist(a, i) - dist(b, i))[0];

/** Pourquoi c'est raté, en une phrase d'élève. */
export function expliquerLibre(d: Defi, reglage: Transfo, pieges: P[]): string {
  const bons = juger(d, reglage, pieges), k = bons.indexOf(false); if (k < 0) return ""; const m = d.m[k]!, t = d.t, i = imageT(t, m);
  if (d.geste === "regler") {
    const j = imageT(reglage, m); switch (reglage.s) {
      case "axe": { const mil = p((m.x + i.x) / 2, (m.y + i.y) / 2), vers = moins(i, m), ang = Math.abs(ecart(dir(reglage.angle), vers) - 90), loin = dist(mil, piedT(reglage, mil)); return ang > 8 ? "Regarde le trajet, de la machine jusqu'à l'arrivée : mon miroir doit le couper **à angle droit**." : loin > .25 ? "Ton miroir a la bonne direction. Mais il doit passer **au milieu** du trajet : même distance des deux côtés." : "Tu y es presque. Le miroir coupe le trajet en son **milieu**, à **angle droit**."; }
      case "centre": return Math.abs(ecart(moins(j, m), moins(i, m))) > 9 ? "Le centre doit être **sur la ligne droite** entre la machine et son arrivée." : "Tu es bien sur la ligne. Mais le centre est **au milieu** : même distance des deux côtés.";
      case "fleche": { const v = reglage.v, w = (t as typeof reglage).v; if (ecart(v, w) > 150) return "Bonne direction, mais dans l'autre **sens**. On va de la machine VERS l'arrivée."; return ecart(v, w) > 9 ? "Les deux flèches doivent avoir la même **direction** : des droites parallèles." : "Bonne direction, bon sens. C'est la **longueur** de la flèche qui ne va pas."; }
      case "tourne": return d.regle === "angle" ? reglage.angle * (t as typeof reglage).angle < 0 ? "Elle a tourné dans l'autre **sens**. Pense aux aiguilles d'une montre." : "Le sens est bon, mais pas l'**angle**. Il se mesure au centre, entre la machine et l'arrivée." : "Le centre est à la **même distance** du départ et de l'arrivée.";
      case "rapport": return Math.abs(ecart(moins(i, reglage.c), moins(m, reglage.c))) > 8 ? "Le centre, la machine et l'arrivée doivent être **alignés**." : "C'est bien aligné. Compare les distances depuis le centre : c'est le **rapport** qui les relie.";
    }
  }
  const q = proche(pieges, i); if (!q) return "Il manque un piège."; const dq = moins(q, m);
  switch (t.s) {
    case "axe": { if (dist(m, i) < .3) return "Cette machine est **sur l'axe** : elle ne bouge pas. Le piège va sous elle."; const n = moins(i, m), u = dir(t.angle); if (scal(moins(q, t.c), p(-u.y, u.x)) * scal(moins(m, t.c), p(-u.y, u.x)) > 0 && dist(m, piedT(t, m)) > .3) return "Ton piège est du même côté du miroir que la machine. Elle doit le **traverser**."; const penche = Math.abs(Math.sin(2 * t.angle * RAD)) > .2; if (penche && (Math.abs(dq.y) < .3 || Math.abs(dq.x) < .3) && ecart(dq, n) > 9) return "Le miroir penche. La machine ne part ni à l'horizontale ni à la verticale : elle traverse **à angle droit**."; return ecart(dq, n) > 9 ? "La machine traverse le miroir **à angle droit**. Le chemin que tu as choisi est de travers." : "Bonne direction ! Mais il faut la **même distance** de chaque côté du miroir."; }
    case "centre": { const n = moins(i, m); if (dist(q, p(2 * t.c.x - m.x, m.y)) < .6 || dist(q, p(m.x, 2 * t.c.y - m.y)) < .6) return "Là, tu as fait comme avec un **miroir**. Un demi-tour passe par le **centre**."; return ecart(dq, n) > 8 ? "La machine, le centre et l'arrivée sont **alignés**. Ton piège n'est pas sur cette ligne." : "Bien aligné ! Mais le centre est **au milieu** : même distance des deux côtés."; }
    case "tourne": { const a = moins(m, t.c), b = moins(q, t.c); if (Math.abs(Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)) > .5) return "En tournant, la machine reste à la **même distance** du centre. Ton piège n'est pas sur le cercle."; if (dist(q, imageT({ ...t, angle: -t.angle }, m)) < .7) return `Bon angle, mauvais **sens**. ${t.angle > 0 ? "Antihoraire : le contraire" : "Horaire : comme les aiguilles"} d'une montre.`; return `Bonne distance. Mais l'angle n'est pas de **${Math.abs(t.angle)}°**.`; }
    case "fleche": { if (ecart(dq, t.v) > 150) return "Le trajet est dans l'autre **sens**. Suis la pointe de la flèche."; return ecart(dq, t.v) > 9 ? "Même **direction** que la flèche de Vecto : les deux trajets sont parallèles." : "Bonne direction ! Mais le trajet n'a pas la même **longueur** que la flèche."; }
    case "rapport": { const a = moins(m, t.c), b = moins(q, t.c); if (ecart(a, b) > 8) return "Zoom, la machine et l'arrivée sont **alignés**. Ton piège n'est pas sur cette ligne."; if (t.k > 1 && dist(q, plus(m, p(a.x * t.k, a.y * t.k))) < .7) return "Tu as compté depuis la machine. On compte depuis **Zoom**, le centre."; return `Bien aligné. Mais la distance à Zoom doit être ${t.k > 1 ? `**${t.k} fois plus grande**` : `**${Math.round(1 / t.k)} fois plus petite**`}.`; }
  }
}
/** La méthode, en deux temps. Elle ne donne jamais l'arrivée. */
export function indiceLibre(d: Defi, n: number): string {
  const poser: Record<Transfo["s"], [string, string]> = {
    axe: ["Je trace la **perpendiculaire** au miroir qui passe par la machine. L'arrivée est quelque part dessus.", "Le **compas** : sa pointe est là où la ligne coupe le miroir. Même distance des deux côtés."],
    centre: ["Je trace la droite qui part de la machine et passe par le **centre**. L'arrivée est dessus.", "Le **compas**, avec la pointe sur le centre : même distance de l'autre côté."],
    tourne: ["Le **compas** : en tournant, elle reste sur ce cercle.", "Le **rapporteur** : une graduation tous les 30°, en partant de la machine."],
    fleche: ["Je trace la **parallèle** à la flèche de Vecto qui passe par la machine.", "Le **compas** : il garde la longueur de la flèche."],
    rapport: ["Je trace la demi-droite qui part de **Zoom** et passe par la machine.", (d.t.s === "rapport" && d.t.k < 1 ? "Le **compas** : deux cercles de même rayon, et on trouve le **milieu**." : "Le **compas** reporte la distance entre Zoom et la machine, une fois après l'autre.")],
  }, regler: Record<Transfo["s"], [string, string]> = {
    axe: ["Je trace le **trajet**, de la machine à l'arrivée. Le miroir doit le couper à angle droit.", "Le **compas** : deux cercles de même rayon. Le miroir passe par les deux points où ils se coupent. C'est la **médiatrice**."],
    centre: [d.m.length > 1 ? "Je relie chaque machine à son arrivée. Le centre est sur **toutes** ces lignes." : "Je relie la machine à son arrivée. Le centre est sur cette ligne.", "Le **compas** : deux cercles de même rayon, et on trouve le **milieu**."],
    tourne: ["Le **compas** : le départ et l'arrivée sont sur un même cercle, autour de Pivo.", "Le **rapporteur** : une graduation tous les 30°, en partant de la machine."],
    fleche: ["Je trace le **trajet** de la machine. La flèche de Vecto doit être parallèle.", "Le **compas** : il garde la longueur du trajet, et la reporte depuis Vecto."],
    rapport: ["Je trace la droite qui passe par la machine et par son arrivée. **Zoom** est dessus.", "Compare les distances : de Zoom à la machine, et de Zoom à l'arrivée."],
  }; return (d.geste === "poser" ? poser : regler)[d.t.s][n - 1]!;
}
/** Un défi tiré au hasard, toujours le même pour une graine donnée. */
export function defiAuHasard(graine: number, s: "axe" | "centre"): Defi {
  const h = { graine }, al = (a: number, b: number): number => Math.round((a + hasard(h) * (b - a)) * 10) / 10, formes = ["carre", "rond", "octo", "ovale"] as const;
  for (;;) {
    const forme = formes[Math.floor(hasard(h) * 4)]!, geste = hasard(h) < .5 ? "poser" : "regler", c = p(al(-.7, .7), al(-.7, .7)), t: Transfo = s === "axe" ? { s, c, angle: Math.round(al(10, 170)) } : { s, c }, nb = 1 + Math.floor(hasard(h) * (geste === "poser" ? 3 : 2)), m = Array.from({ length: nb }, () => p(al(-2.6, 2.6), al(-2.6, 2.6)));
    const d: Defi = { geste, t, m, b: [p(al(-2.7, 2.7), al(-2.7, 2.7))], forme, figure: nb === 3, depart: { x: al(-2, 2), y: al(-2, 2), angle: 90 } }, im = m.map((k) => imageT(t, k)), l = [...m, ...im, ...d.b, ...(geste === "poser" ? [c] : [])];
    if (l.every((k) => surPlaque(forme, 3.4, k, .5)) && l.every((k, i) => l.every((q, j) => j <= i || dist(k, q) > 1)) && (geste === "poser" || !juger(d, reglageInitial(d), []).some(Boolean) && l.every((k) => dist(k, d.depart!) > .9))) return d;
  }
}
/** Le même défi, retourné : après une erreur, on ne peut pas recopier la réponse. */
export function retourner(d: Defi, n: number): Defi {
  const sx = n % 2 ? -1 : 1, sy = n % 4 > 1 ? -1 : 1, f = (a: P): P => p(sx * a.x || 0, sy * a.y || 0), g = (a: number): number => { const u = dir(a), v = f(u); return Math.round(((Math.atan2(v.y, v.x) / RAD) % 180 + 180) % 180); }, s = sx * sy, t = d.t; if (n % 4 === 0) return d;
  const T: Transfo = t.s === "axe" ? { ...t, c: f(t.c), angle: g(t.angle) } : t.s === "tourne" ? { ...t, c: f(t.c), angle: s * t.angle } : t.s === "fleche" ? { ...t, c: f(t.c), v: f(t.v) } : { ...t, c: f(t.c) };
  return { ...d, t: T, m: d.m.map(f), b: d.b.map(f), ...(d.boss && d.boss !== true ? { boss: f(d.boss) } : {}) };
}
