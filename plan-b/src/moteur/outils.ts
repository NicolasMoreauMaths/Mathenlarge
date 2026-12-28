/** Les instruments de géométrie : ce que l'élève trace, ce qui se croise, et la méthode pas à pas. Aucun affichage. */
import { type P, moins, p } from "./geo.ts";
import { hasard } from "./regles.ts";
import { type Defi, type Transfo, RAD, dir, dist, ecart, imageT, juger, piedT, rayonDe, reglageInitial, surPlaque } from "./libre.ts";

export type Outil = "regle" | "equerre" | "parallele" | "compas" | "rapporteur";
/** Une droite passe par a et b. « demi » : elle part de a. « angle » : ce qu'on a lu au rapporteur. */
export type Trait = { g: "droite"; a: P; b: P; demi?: boolean; angle?: number } | { g: "cercle"; c: P; r: number };
export interface Etabli { traits: Trait[]; /** L'ouverture gardée par le compas. */ ouverture: number; rap: { c: P; zero: P } | null; pieges: P[]; reglage: Transfo }
export interface Etape { /** La machine dont on parle, quand il y en a plusieurs. */ z?: number; outil: Outil | "main"; de: P; a: P; dit: string; /** Les deux bouts dont « de » et « a » sont à égale distance : on montre les élastiques. */ egaux?: [P, P] }

export const ORDRE: Outil[] = ["regle", "equerre", "parallele", "compas", "rapporteur"];
export const NOMS: Record<Outil, string> = { regle: "Règle", equerre: "Équerre", parallele: "Parallèle", compas: "Compas", rapporteur: "Rapporteur" };
/** La méthode qu'un défi demande : c'est elle qu'on apprend une fois. */
export const methode = (d: Defi): string => `${d.t.s}-${d.geste}`;
const BESOIN: Record<string, Outil[]> = {
  "axe-poser": ["equerre", "compas"], "axe-regler": ["regle", "compas"], "centre-poser": ["regle", "compas"], "centre-regler": ["regle", "compas"], "tourne-poser": ["compas", "rapporteur"], "tourne-regler": ["rapporteur"],
  "fleche-poser": ["parallele", "compas"], "fleche-regler": ["regle", "parallele", "compas"], "rapport-poser": ["regle", "compas"], "rapport-regler": ["regle", "compas"],
};
/** La trousse : les outils nécessaires et, pour qu'il faille choisir, un ou deux déjà connus. */
export function trousse(d: Defi, connues: string[]): Outil[] {
  const l = new Set(BESOIN[methode(d)]!); for (const o of ORDRE) if (l.size < 4 && connues.some((k) => BESOIN[k]?.includes(o))) l.add(o); return ORDRE.filter((o) => l.has(o));
}

/* ─────────── Géométrie ─────────── */
const unit = (a: P, b: P): P => { const l = dist(a, b) || 1; return p((b.x - a.x) / l, (b.y - a.y) / l); };
export const vers = (a: P, b: P, l: number): P => { const u = unit(a, b); return p(a.x + u.x * l, a.y + u.y * l); };
export const projete = (d: { a: P; b: P }, q: P): P => { const u = unit(d.a, d.b), k = (q.x - d.a.x) * u.x + (q.y - d.a.y) * u.y; return p(d.a.x + u.x * k, d.a.y + u.y * k); };
type Droite = Extract<Trait, { g: "droite" }>;
const devant = (d: Droite, q: P): boolean => !d.demi || (q.x - d.a.x) * (d.b.x - d.a.x) + (q.y - d.a.y) * (d.b.y - d.a.y) >= -1e-6;
function croiser(s: Trait, t: Trait): P[] {
  if (s.g === "droite" && t.g === "droite") { const u = moins(s.b, s.a), v = moins(t.b, t.a), n = u.x * v.y - u.y * v.x; if (Math.abs(n) < 1e-3 * Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y)) return []; const w = moins(t.a, s.a), k = (w.x * v.y - w.y * v.x) / n, q = p(s.a.x + u.x * k, s.a.y + u.y * k); return devant(s, q) && devant(t, q) ? [q] : []; }
  if (s.g === "cercle" && t.g === "droite") return croiser(t, s);
  if (s.g === "droite" && t.g === "cercle") { const f = projete(s, t.c), h = dist(f, t.c); if (h > t.r - 1e-6) return Math.abs(h - t.r) < .02 ? [f].filter((q) => devant(s, q)) : []; const u = unit(s.a, s.b), k = Math.sqrt(t.r ** 2 - h ** 2); return [p(f.x + u.x * k, f.y + u.y * k), p(f.x - u.x * k, f.y - u.y * k)].filter((q) => devant(s, q)); }
  if (s.g === "cercle" && t.g === "cercle") { const l = dist(s.c, t.c); if (l < .01 || l > s.r + t.r || l < Math.abs(s.r - t.r)) return []; const a = (s.r ** 2 - t.r ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, s.r ** 2 - a * a)), u = unit(s.c, t.c), m = p(s.c.x + u.x * a, s.c.y + u.y * a); return h < .01 ? [m] : [p(m.x - u.y * h, m.y + u.x * h), p(m.x + u.y * h, m.y - u.x * h)]; }
  return [];
}
/** Ce qui est déjà sur le plan : l'axe donné, ou la flèche donnée. */
export function donnees(d: Defi): Trait[] {
  const t = d.t; if (d.geste === "regler") return []; if (t.s === "axe") { const u = dir(t.angle); return [{ g: "droite", a: t.c, b: p(t.c.x + u.x, t.c.y + u.y) }]; }
  if (t.s === "fleche") return [{ g: "droite", a: t.c, b: p(t.c.x + t.v.x, t.c.y + t.v.y) }]; return [];
}
export const cibles = (d: Defi): P[] => (d.geste === "regler" ? d.m.map((m) => imageT(d.t, m)) : []);
export interface Repere { c: P; quoi: "machine" | "centre" | "cible" | "croix" }
/** Tous les points sur lesquels un outil peut s'appuyer. */
export function points(d: Defi, traits: Trait[]): Repere[] {
  const l: Repere[] = d.m.map((c) => ({ c, quoi: "machine" as const })), t = d.t; for (const c of cibles(d)) l.push({ c, quoi: "cible" });
  if (d.geste === "poser" && t.s !== "axe" || d.regle === "angle" || t.s === "fleche") l.push({ c: t.c, quoi: "centre" }); if (d.geste === "poser" && t.s === "fleche") l.push({ c: imageT(t, t.c), quoi: "centre" });
  const g = t.s === "fleche" ? traits : [...donnees(d), ...traits]; for (let i = 0; i < g.length; i++) for (let j = 0; j < i; j++) for (const c of croiser(g[i]!, g[j]!)) if (surPlaque(d.forme, rayonDe(d), c, .05) && !l.some((k) => dist(k.c, c) < .03)) l.push({ c, quoi: "croix" });
  return l;
}
export const proche = (l: Repere[], q: P, r: number): Repere | null => { let k: Repere | null = null, m = r; for (const x of l) { const n = dist(x.c, q); if (n < m) { m = n; k = x; } } return k; };
export const passe = (d: { a: P; b: P }, q: P): boolean => dist(projete(d, q), q) < .06;
export const aDroite = (l: Trait[], a: P, b: P): boolean => l.some((t) => t.g === "droite" && passe(t, a) && passe(t, b) && devant(t, a) && devant(t, b));
export const aCercle = (l: Trait[], c: P, r: number): boolean => l.some((t) => t.g === "cercle" && dist(t.c, c) < .06 && Math.abs(t.r - r) < .06);
export const angleDe = (c: P, zero: P, q: P): number => { let w = (Math.atan2(q.y - c.y, q.x - c.x) - Math.atan2(zero.y - c.y, zero.x - c.x)) / RAD; while (w > 180) w -= 360; while (w <= -180) w += 360; return w; };
export const tourne = (c: P, zero: P, w: number, r: number): P => { const a = Math.atan2(zero.y - c.y, zero.x - c.x) + w * RAD; return p(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r); };

/* ─────────── La méthode ─────────── */
export const DISQUE = 2;
/** La médiatrice de [ab] : deux arcs de même ouverture, puis une droite. */
function mediatrice(d: Defi, e: Etabli, a: P, b: P, mots: { a: string; b: string; pourquoi: string }): Etape | null {
  const L = dist(a, b), dans = (r: number): P[] => croiser({ g: "cercle", c: a, r }, { g: "cercle", c: b, r }).filter((q) => surPlaque(d.forme, rayonDe(d), q, .05)); if (e.traits.some((t) => t.g === "droite" && !passe(t, a) && Math.abs(dist(projete(t, a), a) - L / 2) < .06 && Math.abs(dist(projete(t, b), b) - L / 2) < .06 && Math.abs(ecart(moins(t.b, t.a), moins(b, a)) - 90) < 2)) return null;
  const bons = e.traits.filter((t): t is Extract<Trait, { g: "cercle" }> => t.g === "cercle" && (dist(t.c, a) < .06 || dist(t.c, b) < .06) && dans(t.r).length === 2), c1 = bons.at(-1);
  if (!c1) { let r = L * .7; for (const k of [.7, .64, .8, .58, .95]) if (dans(L * k).length === 2) { r = L * k; break; } return { outil: "compas", de: a, a: vers(a, b, r), dit: `Le **compas** trouve ces points d'un coup. Pique-le sur ${mots.a} et ouvre-le **largement**, plus loin que le milieu.` }; }
  const autre = dist(c1.c, a) < .06 ? b : a; if (!aCercle(e.traits, autre, c1.r)) return Math.abs(e.ouverture - c1.r) < .06 ? { outil: "compas", de: autre, a: autre, dit: `Garde le **même écart** et touche ${autre === b ? mots.b : mots.a}. Là où les cercles se croisent, les deux distances seront **égales**.` } : { outil: "compas", de: autre, a: vers(autre, autre === b ? a : b, c1.r), dit: "Même ouverture des deux côtés : c'est ce qui rend les distances **égales**." };
  const [u, v] = dans(c1.r) as [P, P]; return { outil: "regle", de: u, a: v, egaux: [a, b], dit: `Regarde les élastiques verts : ils sont **égaux**. Avec la **règle**, relie les deux croisements. ${mots.pourquoi}` };
}
/** Les défis où il faut une médiatrice : entre quels points ? */
export function boutsMediatrice(d: Defi): { a: P; b: P; noms: [string, string] } | null {
  const t = d.t; if (t.s === "axe" && d.geste === "regler") { const z = meilleur(d); return { a: d.m[z]!, b: imageT(t, d.m[z]!), noms: d.m.length > 1 ? [`la machine ${LETTRES[z]}`, `le trou ${LETTRES[z]}′`] : ["la machine", d.boss ? "le mini-boss" : "le trou"] }; }
  if (t.s === "centre" && d.geste === "regler" && d.m.length === 1) return { a: d.m[0]!, b: imageT(t, d.m[0]!), noms: ["la machine", d.boss ? "le mini-boss" : "le trou"] };
  return t.s === "rapport" && d.geste === "poser" && t.k < 1 ? { a: t.c, b: d.m[0]!, noms: ["Zoom", "la machine"] } : null;
}
/** Où se croisent deux cercles de même rayon, tracés autour de a et de b. */
export const croisements = (a: P, b: P, r: number): P[] => croiser({ g: "cercle", c: a, r }, { g: "cercle", c: b, r });
/** La plus grande ouverture dont les deux croisements restent sur la plaque. */
export function ouvertureMax(d: Defi, a: P, b: P): number { const L = dist(a, b); let m = L * .55; for (let k = .51; k <= .96; k += .01) if (croisements(a, b, L * k).every((q) => surPlaque(d.forme, rayonDe(d), q, .25))) m = L * k; return m; }
/** Deux points d'essai pour recopier la flèche, à l'écart de tout. Du second, on voit aussi l'arrivée du mauvais côté. */
export function essais(d: Defi): [P, P] {
  const v = d.t.s === "fleche" ? d.t.v : p(0, 0), R = rayonDe(d), pris = [d.t.c, imageT(d.t, d.t.c), ...d.m, ...d.m.map((m) => imageT(d.t, m)), ...d.b, ...(d.boss ? [d.boss as P].filter((b) => typeof b === "object") : [])];
  const chercher = (bouts: number[], plus: P[]): P => { let k = p(0, 0), n = -1; for (let x = -R; x <= R; x += .2) for (let y = -R; y <= R; y += .2) { const l = bouts.map((s) => p(x + v.x * s, y + v.y * s)); if (!l.every((q) => surPlaque(d.forme, R, q, .4))) continue; const m = Math.min(...l.flatMap((q) => [...pris, ...plus].map((z) => dist(q, z)))); if (m > n) { n = m; k = p(x, y); } } return k; };
  const a = chercher([0, 1], []); return [a, chercher([0, 1, -1], [a])];
}
/** La machine dont les deux arcs se croisent bien sur la plaque. */
function meilleur(d: Defi): number { return Math.max(0, d.m.findIndex((q) => { const i = imageT(d.t, q), L = dist(q, i); return L > .6 && [.7, .64, .8, .58, .95].some((c) => croiser({ g: "cercle", c: q, r: L * c }, { g: "cercle", c: i, r: L * c }).filter((x) => surPlaque(d.forme, rayonDe(d), x, .05)).length === 2); })); }
/** La prochaine étape d'une construction qui marche, à partir de ce que l'élève a déjà tracé. null : tout est prêt. */
export function prochaine(d: Defi, e: Etabli): Etape | null {
  const k = etapeSuivante(d, e); if (!k || d.m.length < 2) return k; const n = LETTRES[k.z ?? 0]!;
  return { ...k, dit: k.dit.replace("Cette machine", `La machine **${n}**`).replace("l'autre machine et **l'autre trou**", "la machine et le trou").replace("l'autre machine et **son arrivée**", "la machine et son arrivée").replace(/la (\*\*)?machine(\*\*)?(?! \*\*[A-Z])/g, `la machine **${n}**`).replace(/(le|son) trou\b/g, `le trou **${n}′**`) };
}
/** Plusieurs machines sur la plaque : A, B, C. Leurs arrivées : A′, B′, C′. */
export const LETTRES = "ABCDEF";
function etapeSuivante(d: Defi, e: Etabli): Etape | null {
  const t = d.t, T = e.traits, ligne = (a: P, b: P, dit: string): Etape | null => (aDroite(T, a, b) ? null : { outil: "regle", de: a, a: b, dit }), cercle = (c: P, q: P, dit: string): Etape | null => (aCercle(T, c, dist(c, q)) ? null : { outil: "compas", de: c, a: q, dit });
  /** Le même écart, reporté ailleurs. */
  const reporter = (c: P, de: P, a: P, ouvrir: string, poser: string): Etape | null => { const r = dist(de, a); return aCercle(T, c, r) ? null : Math.abs(e.ouverture - r) < .06 ? { outil: "compas", de: c, a: c, dit: poser } : { outil: "compas", de, a, dit: ouvrir }; };
  if (d.geste === "poser") {
    for (const m of d.m) {
      const i = imageT(t, m), piege = (dit: string): Etape | null => (e.pieges.some((q) => dist(q, i) < .1) ? null : { outil: "main", de: i, a: i, dit }), fin = d.boss ? "le ressort" : "le piège"; if (e.pieges.some((q) => dist(q, i) < .1)) continue; let k: Etape | null = null;
      switch (t.s) {
        case "axe": { const f = piedT(t, m), L = dist(f, m); if (L < .15) { k = piege(`Cette machine est **sur l'axe** : elle ne bougera pas. Pose ${fin} dessus.`); break; }
          if (!aDroite(T, m, f)) { const u = dir(t.angle), s = (f.x - t.c.x) * u.x + (f.y - t.c.y) * u.y > 0 ? -1.3 : 1.3; k = { outil: "equerre", de: p(f.x + u.x * s, f.y + u.y * s), a: f, dit: "Prends l'**équerre**. Fais-la glisser **le long du miroir** jusqu'à la machine : le trajet est **à angle droit**." }; break; }
          k = cercle(f, m, "Prends le **compas**. Pique-le sur le **croisement** avec le miroir et ouvre-le jusqu'à la machine : c'est la **même distance** de l'autre côté.") ?? piege(`Pose ${fin} de l'autre côté, là où le **cercle** coupe la droite.`); break; }
        case "centre": k = ligne(m, t.c, "Prends la **règle**. Relie la machine et le **centre** : l'arrivée est sur cette droite.") ?? cercle(t.c, m, "Prends le **compas**. Pique-le sur le **centre** et ouvre-le jusqu'à la machine : le centre est **au milieu**.") ?? piege(`Pose ${fin} de l'autre côté du centre, là où le **cercle** coupe la droite.`); break;
        case "tourne": { k = cercle(t.c, m, "Prends le **compas**. Pique-le sur le **centre** et ouvre-le jusqu'à la machine : elle va suivre ce **cercle**."); if (k) break;
          if (!aDroite(T, t.c, i)) { const r = e.rap; k = !r || dist(r.c, t.c) > .06 || Math.abs(angleDe(t.c, m, r.zero)) > 1 ? { outil: "rapporteur", de: t.c, a: m, dit: "Prends le **rapporteur**. Pose son milieu sur le **centre**, et tourne le **zéro** vers la machine." } : { outil: "rapporteur", de: tourne(t.c, m, 0, DISQUE), a: tourne(t.c, m, t.angle, DISQUE), dit: `Fais glisser le **repère rouge** jusqu'à **${Math.abs(t.angle)}°**, dans le sens **${t.angle > 0 ? "antihoraire" : "horaire"}**${t.angle > 0 ? "" : " (celui des aiguilles d'une montre)"}.` }; break; }
          k = piege(`Pose ${fin} là où cette ligne coupe le **cercle**.`); break; }
        case "fleche": { const q = p(t.c.x + t.v.x, t.c.y + t.v.y), b = p(m.x + t.v.x, m.y + t.v.y); if (!aDroite(T, m, b) && !passe({ a: t.c, b: q }, m)) { const s = projete({ a: t.c, b: q }, m); k = { outil: "parallele", de: s, a: m, dit: "Prends l'outil **parallèle**. Pars de la flèche et fais glisser l'équerre jusqu'à la machine : même **direction**." }; break; }
          k = reporter(m, t.c, q, "Prends le **compas**. Mesure la flèche : pique-le au départ et ouvre-le jusqu'à la **pointe**.", "Garde le **même écart** : touche seulement la machine. Même **longueur** !") ?? piege(`Pose ${fin} au croisement, dans le même **sens** que la flèche.`); break; }
        case "rapport": k = ligne(t.c, m, "Prends la **règle**. Relie le **centre** et la machine : l'arrivée est sur cette droite."); if (k) break;
          if (t.k < 1) k = mediatrice(d, e, t.c, m, { a: "le centre", b: "la machine", pourquoi: "Elle coupe le trajet en son **milieu**." });
          else for (let j = 1; j < t.k && !k; j++) k = reporter(vers(t.c, m, j * dist(t.c, m)), m, t.c, `Rapport **${t.k}** : il faut **${t.k} écarts** égaux depuis le centre. Mesure le premier au **compas** : pique sur la machine, ouvre jusqu'au **centre**.`, "Garde le **même écart** et touche le nouveau croisement : **un écart de plus**.");
          k ??= piege(`Pose ${fin} : ${t.k < 1 ? "au **milieu**, la distance est divisée par 2" : `à **${t.k} écarts** du centre`}.`); break;
      }
      if (k) return { ...k, z: d.m.indexOf(m) };
    }
    return null;
  }
  const im = cibles(d), [m, n] = d.m as [P, P | undefined], [i, j] = im as [P, P | undefined], r = e.reglage, prise = t.s === "fleche" && r.s === "fleche" ? p(r.c.x + r.v.x, r.c.y + r.v.y) : r.c, bon = juger(d, r, []).every(Boolean); let k: Etape | null = null, qui = 0;
  switch (t.s) {
    case "axe": { const z = qui = meilleur(d);
      k = mediatrice(d, e, d.m[z]!, im[z]!, { a: "la machine", b: d.boss ? "le mini-boss" : "son trou", pourquoi: "Voilà la **médiatrice**." }) ?? (bon && r.s === "axe" && Math.abs(Math.sin((r.angle - t.angle) * RAD)) < .02 ? null : { outil: "main", de: prise, a: piedT(t, prise), dit: "Fais glisser **Miro** sur la **médiatrice** : son miroir s'y accroche." }); break; }
    case "centre": k = ligne(m, i, d.boss ? "Prends la **règle**. Relie la machine et le mini-boss : le centre est sur cette droite." : "Prends la **règle**. Relie la machine et le trou : le centre est sur cette droite.");
      if (!k) qui = 1; if (!k) k = n && j ? ligne(n, j, "Fais pareil avec l'autre machine et **l'autre trou**.") : mediatrice(d, e, m, i, { a: "la machine", b: d.boss ? "le mini-boss" : "le trou", pourquoi: "Elle coupe le trajet en son **milieu**." }); k ??= bon ? null : { outil: "main", de: prise, a: t.c, dit: "Fais glisser **Pivo** jusqu'au **croisement**." }; break;
    case "tourne": if (!aDroite(T, t.c, i)) { const q = e.rap; k = !q || dist(q.c, t.c) > .06 || Math.abs(angleDe(t.c, m, q.zero)) > 1 ? { outil: "rapporteur", de: t.c, a: m, dit: "Prends le **rapporteur**. Pose son milieu sur **Pivo**, et tourne le **zéro** vers la machine." } : { outil: "rapporteur", de: tourne(t.c, m, 0, DISQUE), a: tourne(t.c, m, t.angle, DISQUE), dit: `Fais glisser le **repère rouge** face ${d.boss ? "au mini-boss" : "au trou"}, puis lis l'angle.` }; }
      else if (!bon) k = { outil: "main", de: r.s === "tourne" ? tourne(t.c, m, r.angle, 1.4) : t.c, a: tourne(t.c, m, t.angle, 1.4), dit: "Règle **Pivo** sur l'angle que tu as lu, dans le même **sens**." }; break;
    case "fleche": { const f = imageT(t, t.c); k = ligne(m, i, "Prends la **règle**. Relie la machine et son arrivée : c'est la **direction** du saut."); if (!k && !aDroite(T, t.c, f)) k = { outil: "parallele", de: projete({ a: m, b: i }, t.c), a: t.c, dit: "Prends l'outil **parallèle**. Pars de ta droite et fais glisser l'équerre jusqu'à **Vecto**." };
      k ??= reporter(t.c, m, i, "Prends le **compas**. Pique-le sur la machine et ouvre-le jusqu'à l'arrivée : c'est la **longueur**.", "Garde le **même écart** : touche seulement **Vecto**.") ?? (bon ? null : { outil: "main", de: prise, a: f, dit: "Fais glisser la **pointe** de la flèche jusqu'au croisement, dans le bon **sens**." }); break; }
    case "rapport": { k = ligne(m, i, "Prends la **règle**. Relie la machine et son arrivée : le centre est sur cette droite."); if (!k) qui = 1; if (!k && n && j) k = ligne(n, j, "Fais pareil avec l'autre machine et **son arrivée**."); if (!k && !n) { const [a, b] = t.k > 1 ? [m, i] : [i, m]; k = cercle(a, b, t.k > 1 ? "Prends le **compas**. Pique-le sur la machine et ouvre-le jusqu'à l'arrivée : le centre est à la **même distance**, de l'autre côté." : "Prends le **compas**. Pique-le sur l'arrivée et ouvre-le jusqu'à la machine : le centre est à la **même distance**, de l'autre côté."); }
      k ??= bon ? null : { outil: "main", de: prise, a: t.c, dit: "Fais glisser **Zoom** jusqu'au **croisement**." }; break; }
  }
  return k && { ...k, z: qui };
}
/** Ce tracé ne mène à aucune construction qui marche : pourquoi ? null : il est utile, ou il peut l'être. */
export function reproche(d: Defi, deja: Trait[], t: Trait): string | null {
  const T = d.t, R = rayonDe(d), im = d.m.map((m) => imageT(T, m)), sur = (q: P): boolean => (t.g === "cercle" ? Math.abs(dist(t.c, q) - t.r) < .06 : passe(t, q) && devant(t, q)), en = (q: P): boolean => t.g === "cercle" && dist(t.c, q) < .06, r = t.g === "cercle" ? t.r : 0, vaut = (l: number): boolean => Math.abs(r - l) < .06, joint = (a: P, b: P): boolean => t.g === "droite" && passe(t, a) && passe(t, b) || (en(a) || en(b)) && vaut(dist(a, b)), pente = (v: P): number => (t.g === "droite" ? Math.abs(ecart(moins(t.b, t.a), v)) : 0), paral = (v: P): boolean => { const g = pente(v); return g < 2 || g > 178; };
  const trou = d.boss ? "le mini-boss" : "son trou", machine = d.m.some(sur);
  /** Deux arcs pour une médiatrice : ouverts pareil, et assez. */
  const arcs = (l: [P, P][]): string | null | undefined => { if (t.g !== "cercle") return undefined; const k = l.find(([a, b]) => en(a) || en(b)); if (!k) return undefined; const [a, b] = k, L = dist(a, b), autre = en(a) ? b : a, x = croisements(a, b, r).filter((q) => surPlaque(d.forme, R, q, .05)); if (r < L / 2 + .02) return "Ton compas n'est **pas assez ouvert** : l'autre cercle, ouvert pareil, ne croiserait pas celui-ci."; if (x.length < 2) return "Ton compas est **trop ouvert** : les deux croisements tomberaient hors du plan."; const c = deja.filter((q): q is Extract<Trait, { g: "cercle" }> => q.g === "cercle" && dist(q.c, autre) < .06); return c.length && !c.some((q) => vaut(q.r)) ? "Ce compas n'est **pas ouvert comme l'autre** : les croisements ne seraient plus à égale distance des deux points." : null; };
  if (d.geste === "poser") {
    if (im.some(sur)) return null; switch (T.s) {
      case "axe": { if (d.m.some((m) => joint(m, piedT(T, m)))) return null; if (t.g === "droite") return Math.abs(pente(dir(T.angle)) - 90) > 2 ? "Cette droite n'est pas **à angle droit** avec le miroir. Une machine le traverse toujours tout droit, jamais en biais." : "Bon angle droit, mais cette droite ne passe par **aucune machine**."; return Math.abs(dist(piedT(T, t.c), t.c)) > .06 ? "Le compas n'est pas piqué **sur le miroir**. C'est de là que la distance doit être la même des deux côtés." : "Ce cercle ne passe par **aucune machine** : il ne reporte pas sa distance au miroir."; }
      case "centre": if (d.m.some((m) => joint(m, T.c))) return null; if (t.g === "droite") return passe(t, T.c) ? "Cette droite passe par le centre, mais par **aucune machine**." : "Cette droite ne passe pas par le **centre** du demi-tour. La machine et son arrivée sont toujours alignées avec lui."; return en(T.c) ? "Ce cercle ne passe par **aucune machine** : il ne reporte pas sa distance au centre." : "Le compas n'est pas piqué sur le **centre**. C'est lui le milieu du trajet.";
      case "tourne": if (d.m.some((m) => joint(m, T.c))) return null; if (t.g === "droite") { const a = t.angle; if (a === undefined) return "Une droite toute seule ne donne pas l'**angle** : il se mesure au rapporteur."; if (Math.abs(a + T.angle) < 1.5) return "Le bon angle, mais dans le **mauvais sens**."; return Math.abs(a - T.angle) < 1.5 ? "Le bon angle, mais ton **zéro** ne partait pas d'une machine." : `Tu as tourné de **${Math.abs(a)}°**. La machine tourne de **${Math.abs(T.angle)}°**.`; } return en(T.c) ? "Ce cercle ne passe par **aucune machine** : ce n'est pas son chemin." : "Le compas n'est pas piqué sur le **centre**. Une machine qui tourne garde toujours la même distance à lui.";
      case "fleche": { const q = imageT(T, T.c), L = dist(T.c, q); if (joint(T.c, q) || d.m.some((m) => joint(T.c, m) || en(q) && vaut(dist(T.c, m)))) return null; if (t.g === "droite") return paral(T.v) ? "Bien **parallèle** à la flèche, mais cette droite ne passe par **aucune machine**." : "Cette droite n'est pas **parallèle** à la flèche : le saut changerait de direction."; return vaut(L) ? "Bonne longueur, mais le compas n'est pas piqué sur une **machine** : c'est d'elle que le saut part." : "Ce cercle n'a pas la **longueur de la flèche** : le saut serait trop long ou trop court."; }
      case "rapport": { for (const m of d.m) { const L = dist(T.c, m); if (T.k > 1 && t.g === "cercle" && vaut(L)) for (let j = 0; j < T.k; j++) if (en(vers(T.c, m, j * L))) return null; } if (T.k < 1) { const a = arcs(d.m.map((m) => [m, T.c])); if (a !== undefined) return a; } if (t.g === "droite") return passe(t, T.c) ? "Cette droite passe par le centre, mais par **aucune machine**." : "Cette droite ne passe pas par le **centre**. La machine et son arrivée sont toujours alignées avec lui."; return T.k < 1 ? "Ce cercle n'aide pas à trouver le **milieu** entre le centre et une machine." : "Ce cercle ne reporte pas l'**écart** entre le centre et la machine."; }
    }
  }
  const paires = d.m.map((m, i): [P, P] => [m, im[i]!]), relie = paires.some(([a, b]) => joint(a, b));
  switch (T.s) {
    case "axe": { if (t.g === "droite") return relie || passe(t, T.c) && paral(dir(T.angle)) ? null : "Tous les points de cette droite ne sont pas **aussi loin** de la machine que de son arrivée. Ce n'est pas la médiatrice."; const a = arcs(paires); return a === undefined ? "Le compas doit partir de la **machine** ou de **son arrivée** : ce sont elles qu'il faut mettre à égale distance." : a; }
    case "centre": { if (relie || sur(T.c)) return null; if (t.g === "droite") return machine ? `Cette droite ne va pas de la machine jusqu'à **${trou}**.` : "Cette droite ne relie pas une machine à **son arrivée**."; const a = arcs(paires); return a === undefined ? "Ce cercle n'aide pas à trouver le **milieu** du trajet." : a; }
    case "tourne": return im.some(sur) || relie ? null : t.g === "droite" ? `Le repère rouge n'est pas **face ${d.boss ? "au mini-boss" : "au trou"}** : l'angle lu ne serait pas le bon.` : "Ce cercle n'aide pas à mesurer l'**angle**.";
    case "fleche": { const f = imageT(T, T.c); if (relie || sur(f) || d.m.some((m) => joint(m, T.c) || im.some((i) => en(i) && vaut(dist(m, T.c))))) return null; return t.g === "droite" ? paral(T.v) ? "Bien **parallèle** au trajet, mais cette droite ne passe pas par **Vecto**." : "Cette droite n'est pas **parallèle** au trajet de la machine." : paires.some(([a, b]) => vaut(dist(a, b))) ? "Bonne longueur, mais le compas n'est pas piqué sur **Vecto** : la flèche part de lui." : "Ce cercle n'a pas la **longueur du trajet**."; }
    case "rapport": return relie || sur(T.c) ? null : t.g === "droite" ? "Cette droite ne relie pas une machine à **son arrivée**." : "Ce cercle ne reporte pas l'**écart** entre la machine et son arrivée.";
  }
}
/** De la place pour essayer une homothétie autour du centre : un point à doubler, et un triangle à réduire. */
export function essaiZoom(d: Defi): { e: P; tri: P[] } {
  const c = d.t.c, F = d.forme, R = rayonDe(d), gene = [...d.b, ...(typeof d.boss === "object" ? [d.boss] : [])], libre = (l: P[]): number => Math.min(.95, ...l.flatMap((q) => gene.map((z) => dist(q, z)))); let e = c, tri: P[] = [], n = -9, o = -9;
  for (let g = 0; g < 360; g += 10) {
    const u = dir(g), w = p(-u.y, u.x), en = (x: number, y: number): P => p(c.x + u.x * x + w.x * y, c.y + u.y * x + w.y * y);
    for (const L of [1.7, 1.5, 1.3, 1.1, .95]) if (surPlaque(F, R, en(2 * L, 0), .35)) { const s = libre([en(L, 0), en(2 * L, 0), en(1.5 * L, 0)]) + L; if (s > n) { n = s; e = en(L, 0); } break; }
    for (let x = 4; x > 1.9; x -= .2) { const l = [en(x + .8, .2), en(x - .9, 1.05), en(x - .5, -1.1)]; if (l.every((q) => surPlaque(F, R, q, .35))) { const s = libre([...l, en(x, 0)]) + Math.min(x, 3.4) * .5; if (s > o) { o = s; tri = l; } break; } }
  }
  return { e, tri };
}
/** Fait l'étape, comme l'élève. */
export function executer(d: Defi, e: Etabli, k: Etape): void {
  switch (k.outil) {
    case "regle": e.traits.push({ g: "droite", a: k.de, b: k.a }); break;
    case "equerre": case "parallele": { const l = [...donnees(d), ...e.traits].filter((t): t is Droite => t.g === "droite").sort((a, b) => dist(projete(a, k.de), k.de) - dist(projete(b, k.de), k.de))[0]!, u = unit(l.a, l.b), v = k.outil === "equerre" ? p(-u.y, u.x) : u; e.traits.push({ g: "droite", a: k.a, b: p(k.a.x + v.x, k.a.y + v.y) }); break; }
    case "compas": { const r = dist(k.de, k.a) < .3 ? e.ouverture : dist(k.de, k.a); e.ouverture = r; e.traits.push({ g: "cercle", c: k.de, r }); break; }
    case "rapporteur": if (dist(k.de, d.t.c) < .1) e.rap = { c: k.de, zero: k.a }; else e.traits.push({ g: "droite", a: e.rap!.c, b: k.a, demi: true, angle: Math.round(angleDe(e.rap!.c, e.rap!.zero, k.a)) }); break;
    case "main": if (d.geste === "poser") e.pieges.push(k.a); else if (e.reglage.s === "fleche") e.reglage = { ...e.reglage, v: moins(k.a, e.reglage.c) }; else if (e.reglage.s === "tourne" && d.t.s === "tourne") e.reglage = { ...e.reglage, angle: d.t.angle }; else if (e.reglage.s === "axe" && d.t.s === "axe") e.reglage = { ...e.reglage, c: k.a, angle: d.t.angle }; else e.reglage = { ...e.reglage, c: k.a };
  }
}
/** Suit la méthode jusqu'au bout. null : ce défi ne se construit pas sur ce plan. */
export function resoudre(d: Defi): Etape[] | null {
  const e: Etabli = { traits: [], ouverture: 0, rap: null, pieges: [], reglage: d.geste === "regler" ? reglageInitial(d) : d.t }, l: Etape[] = [];
  for (let n = 0; n < 40; n++) { const k = prochaine(d, e); if (!k) return juger(d, e.reglage, e.pieges).every(Boolean) ? l : null; const pts = points(d, e.traits), sur = (q: P): boolean => pts.some((x) => dist(x.c, q) < .035); if (k.outil === "regle" && !(sur(k.de) && sur(k.a)) || k.outil === "compas" && !sur(k.de) || k.outil === "main" && !(sur(k.a) || d.t.s === "axe" || d.t.s === "tourne" && d.geste === "regler")) return null; l.push(k); executer(d, e, k); }
  return null;
}
/** Un défi tiré au hasard, toujours le même pour une graine donnée, et toujours constructible. */
export function defiAuHasard(graine: number, s: "axe" | "centre"): Defi {
  const h = { graine }, al = (a: number, b: number): number => Math.round((a + hasard(h) * (b - a)) * 10) / 10, formes = ["carre", "rond", "octo", "ovale"] as const;
  for (;;) {
    const forme = formes[Math.floor(hasard(h) * 4)]!, geste = hasard(h) < .5 ? "poser" : "regler", c = p(al(-.7, .7), al(-.7, .7)), t: Transfo = s === "axe" ? { s, c, angle: Math.round(al(10, 170)) } : { s, c }, nb = 1 + Math.floor(hasard(h) * (geste === "poser" ? 3 : 2)), m = Array.from({ length: nb }, () => p(al(-2.6, 2.6), al(-2.6, 2.6)));
    const d: Defi = { geste, t, m, b: [p(al(-2.7, 2.7), al(-2.7, 2.7))], forme, figure: nb === 3, depart: { x: al(-2, 2), y: al(-2, 2), angle: 90 } }, im = m.map((k) => imageT(t, k)), l = [...m, ...im, ...d.b, ...(geste === "poser" ? [c] : [])];
    if (l.every((k) => surPlaque(forme, 3.4, k, .5)) && l.every((k, i) => l.every((q, j) => j <= i || dist(k, q) > 1)) && (geste === "poser" || !juger(d, reglageInitial(d), []).some(Boolean) && l.every((k) => dist(k, d.depart!) > .9)) && resoudre(d)) return d;
  }
}
