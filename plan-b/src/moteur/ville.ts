/** La ville que l'élève rebâtit entre les missions : bâtiments, habitants et leurs demandes. Aucun affichage. */
import { type Axe, type Angle, type Frac, type P, AXES, ROTS, appliquer, carre, cle, egal, entier, frac, homothetie, image, manhattan, moins, p, plus, surDroite } from "./geo.ts";
import { hasard } from "./regles.ts";

export const COTE = 4;
/** « h » : la maison d'un habitant, qu'on ne peut pas démolir. */
export interface Batiment { t: string; x: number; y: number; h?: string }
/** Où l'habitant veut vivre : une case, ou toutes celles qui conviennent. */
export type Voeu =
  | { s: "vecto"; a: string; b: string; c: string; n: P }
  | { s: "miro"; c: string; axe: Axe; n: P }
  | { s: "pivo"; o: string; c: string; angle: Angle; n: P }
  | { s: "compa"; c: string; r2: number }
  | { s: "zoom"; o: string; c: string; k: number; n: P }
  | { s: "rayo"; a: Frac; b: Frac };
export interface Ville { b: Batiment[]; hab: Record<string, 1 | 2>; voeux: Record<string, Voeu>; rate: string[]; vus: string[]; rang: number }
export const nouvelleVille = (): Ville => ({ b: [], hab: {}, voeux: {}, rate: [], vus: [], rang: 0 });

/** Les lieux qui ont tenu bon. « un » : nom avec article, « de » : « du garage ». */
export interface Lieu { id: string; nom: string; de: string; t: string; x: number; y: number }
export const LIEUX: Lieu[] = [
  { id: "garage", nom: "le garage", de: "du garage", t: "garage", x: 0, y: 0 }, { id: "ecole", nom: "l'école", de: "de l'école", t: "ecole", x: 2, y: 1 },
  { id: "fontaine", nom: "la fontaine", de: "de la fontaine", t: "fontaine", x: -1, y: 2 }, { id: "moulin", nom: "l'éolienne", de: "de l'éolienne", t: "windmill", x: -2, y: -1 },
];
export interface Modele { id: string; nom: string; prix: number; gens: number; q: number }
export const CATALOGUE: Modele[] = [
  { id: "tree-large", nom: "Grand arbre", prix: 2, gens: 0, q: 1 }, { id: "tree-small", nom: "Petit arbre", prix: 1, gens: 0, q: 1 }, { id: "maison-a", nom: "Maison du coin", prix: 5, gens: 3, q: 1 }, { id: "maison-g", nom: "Petite maison", prix: 4, gens: 2, q: 1 },
  { id: "light-curved", nom: "Lampadaire", prix: 1, gens: 0, q: 1 }, { id: "maison-k", nom: "Maison longue", prix: 6, gens: 4, q: 2 }, { id: "detail-parasol-a", nom: "Terrasse", prix: 3, gens: 1, q: 2 }, { id: "maison-c", nom: "Villa", prix: 7, gens: 4, q: 2 },
  { id: "immeuble-a", nom: "Petit immeuble", prix: 10, gens: 8, q: 3 }, { id: "planter", nom: "Jardinière", prix: 1, gens: 0, q: 3 }, { id: "immeuble-d", nom: "Immeuble à balcons", prix: 12, gens: 10, q: 3 }, { id: "shipping-container-b", nom: "Atelier-conteneur", prix: 5, gens: 2, q: 4 },
  { id: "water-tower", nom: "Château d'eau", prix: 8, gens: 0, q: 4 }, { id: "immeuble-g", nom: "Grand immeuble", prix: 15, gens: 14, q: 4 }, { id: "solar-panel-landscape-group", nom: "Panneaux solaires", prix: 6, gens: 0, q: 5 }, { id: "tour-a", nom: "Tour vitrée", prix: 25, gens: 30, q: 5 }, { id: "tour-d", nom: "Gratte-ciel", prix: 32, gens: 40, q: 6 },
];
/** Les habitants : quatre par quartier libéré. Chacun demande une place, avec la transformation du quartier. */
export interface Habitant { id: string; q: number; nom: string; metier: string; de: string; t: string; gens: number; couleur: string; dit: string; merci: string }
const H = (id: string, q: number, nom: string, metier: string, de: string, t: string, gens: number, couleur: string, dit: string, merci: string): Habitant => ({ id, q, nom, metier, de, t, gens, couleur, dit, merci });
export const HABITANTS: Habitant[] = [
  H("lise", 1, "Lise", "coiffeuse", "du salon de Lise", "immeuble-b", 3, "#a14bff", "Mes clients se voient toujours dans un miroir. Alors moi aussi, j'en veux un.", "Symétrique ! Comme ma dernière coupe. Presque."),
  H("tito", 1, "Tito", "batelier", "de la maison de Tito", "maison-e", 1, "#1693c9", "Je vis sur un bateau, mais ma mère veut une adresse. Une vraie.", "Maman dit que c'est droit. C'est son plus beau compliment."),
  H("jumelles", 1, "Ana et Ina", "jumelles", "de la maison des jumelles", "maison-m", 1, "#ffb400", "On veut habiter pile en face. Pile, pile. — Pile.", "On se fait coucou par la fenêtre. — Coucou."),
  H("bruno", 1, "Bruno", "photographe", "du studio de Bruno", "immeuble-e", 1, "#444c60", "Tout ce que je photographie dans l'eau est à l'envers. J'aime bien.", "Ne bougez plus ! … Trop tard. Miro a bougé."),
  H("odette", 2, "Odette", "boulangère", "de la boulangerie d'Odette", "immeuble-c", 3, "#ff8a3d", "Je rouvre ma boulangerie. Le pain, c'est comme les plans : raté, il est encore meilleur.", "Croissants gratuits pour le garage B. Vecto en a déjà pris onze."),
  H("marcel", 2, "Marcel", "facteur", "de la maison de Marcel", "maison-b", 2, "#2f6df6", "Je fais toujours le même trajet. Toujours. Même quand la rue n'est plus là.", "Parfait. À une marche près, c'est mon ancienne maison."),
  H("suzanne", 2, "Suzanne", "chauffeuse du tram", "de la maison de Suzanne", "maison-h", 3, "#e0338a", "Il me faut un toit avant 8 h 12. Après, je conduis.", "Je klaxonnerai en passant. Une fois. Deux si je suis contente."),
  H("igor", 2, "Igor", "gardien de but", "de la maison d'Igor", "maison-q", 2, "#12a06a", "Je cherche une maison près d'une rue bien large. Pour les ballons.", "La rue d'à côté a un centimètre de trop. Elle est idéale."),
  H("rosa", 3, "Rosa", "fleuriste", "de la boutique de Rosa", "maison-d", 2, "#ff5a86", "Mes tournesols tournent toute la journée. Trouve-moi une place qui tourne aussi.", "Ils te regardent. Ne t'inquiète pas, c'est normal."),
  H("armand", 3, "Armand", "horloger", "de l'horlogerie d'Armand", "immeuble-f", 2, "#8b5a2b", "Je ne tourne que dans un sens. Sauf quand je recule d'une heure.", "Il est exactement l'heure qu'il est. Merveilleux."),
  H("nour", 3, "Nour", "DJ", "du studio de Nour", "immeuble-h", 3, "#6b3df5", "Mes disques tournent mieux que moi. Installe-moi sans me donner le tournis.", "Fête samedi. Tout le quartier. Même les machines endormies."),
  H("paul", 3, "Paul", "jardinier", "du chalet de Paul", "maison-i", 2, "#3d9b35", "Mes salades sont plantées en rond. Mes tomates aussi. J'ai un style.", "J'ai planté un arbre. Il pousse de travers. Il est très bien."),
  H("ines", 4, "Inès", "géomètre", "du bureau d'Inès", "immeuble-g", 3, "#00a3a3", "J'ai mesuré toute la ville. Il me reste à trouver une place… à la bonne distance.", "Mesuré, vérifié. Compa est déjà passé contrôler. Deux fois."),
  H("gaspard", 4, "Gaspard", "docker", "du conteneur de Gaspard", "shipping-container-c", 1, "#d2562b", "Un conteneur me suffit. Mais pas n'importe où.", "Vue sur le port. Enfin, vue sur l'endroit où il y aura le port."),
  H("mina", 4, "Mina", "gardienne du phare", "de la maison de Mina", "maison-s", 2, "#ffd23d", "Ma lampe éclaire un cercle parfait. Je veux vivre pile sur le bord.", "Je laisse allumé. Pour ceux qui rentrent tard."),
  H("yanis", 4, "Yanis", "coureur", "de la maison de Yanis", "maison-o", 2, "#2aa8ff", "Je ne contourne jamais. En ligne droite, c'est toujours plus court.", "Couru, chronométré, approuvé."),
  H("greta", 5, "Greta", "architecte", "de l'agence de Greta", "tour-b", 6, "#ff7a1a", "Moi, je dessine petit. Après, on agrandit.", "On voit encore mes traits de crayon. Je les laisse."),
  H("leon", 5, "Léon", "grutier", "de l'immeuble de Léon", "immeuble-e", 5, "#f0a800", "Vu d'en haut, tout est deux fois plus petit. Même Plan A.", "Je t'ai vu travailler, de là-haut. Beau chantier."),
  H("sacha", 5, "Sacha", "fabricant de maquettes", "de l'atelier de Sacha", "maison-t", 3, "#c13df0", "J'ai refait la ville en miniature. Il manque juste ma maison, dans la grande.", "Je t'ai mis dans la maquette. Tu mesures deux millimètres."),
  H("olga", 5, "Olga", "opticienne", "de la boutique d'Olga", "immeuble-a", 4, "#e6455a", "Plus loin, plus près… On me demande de choisir toute la journée. Aujourd'hui, c'est ton tour.", "Net. Parfaitement net."),
  H("max", 6, "Max", "funambule", "de la maison de Max", "maison-f", 2, "#3557ff", "Je marche sur une corde bien droite. Ma maison doit être dessous.", "Pas de filet. Mais une boulangerie en dessous."),
  H("vera", 6, "Véra", "skieuse", "du chalet de Véra", "maison-i", 2, "#22b8cf", "Il me faut une belle pente. Pas trop raide, j'ai cours à 8 h.", "Pente homologuée. On descend en chaussettes."),
  H("hugo", 6, "Hugo", "éclairagiste", "de l'immeuble d'Hugo", "tour-c", 12, "#ffcf33", "Mon projecteur trace un rayon. Rayo dit que c'est du bon travail. Il a dit « bon ».", "Que la lumière soit. Et elle est droite."),
  H("a", 6, "Plan A", "ancien plan parfait", "de la tour de Plan A", "tour-e", 1, "#ff3b1f", "Je… cherche un logement. Une place dans la ville. Même de travers.", "C'est de guingois. Je crois que j'aime bien."),
];
export const habitant = (id: string): Habitant => HABITANTS.find((h) => h.id === id)!;
/** Une maison posée ou un lieu du début : son nom et sa place. */
export function repere(v: Ville, id: string): { nom: string; de: string; x: number; y: number } | null {
  const l = LIEUX.find((k) => k.id === id); if (l) return l; const b = v.b.find((k) => k.h === id), h = b && habitant(id); return b && h ? { nom: h.de.replace(/^de la /, "la ").replace(/^du /, "le ").replace(/^de l'/, "l'"), de: h.de, x: b.x, y: b.y } : null;
}
export const occupe = (v: Ville, a: P): boolean => LIEUX.some((l) => egal(l, a)) || v.b.some((b) => egal(b, a));
export const libre = (v: Ville, a: P): boolean => Math.abs(a.x) <= COTE && Math.abs(a.y) <= COTE && !occupe(v, a);
export const population = (v: Ville): number => v.b.reduce((n, b) => n + (b.h ? habitant(b.h).gens : CATALOGUE.find((m) => m.id === b.t)?.gens ?? 0), 0);
export const RANGS: [number, string][] = [[0, "Terrain vague"], [5, "Hameau"], [20, "Village"], [45, "Bourg"], [90, "Ville"], [170, "Grande ville"], [300, "Métropole"]];
export const rang = (n: number): number => RANGS.filter(([s]) => n >= s).length - 1;

/** Fabrique la demande d'un habitant avec ce qui existe dans la ville. Null si la ville est trop pleine. */
export function fabriquerVoeu(v: Ville, id: string): Voeu | null {
  const h = habitant(id), g = { graine: [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) + v.b.length * 101 }, l: { v: Voeu; n: number }[] = [];
  const noms = [...LIEUX.map((k) => k.id), ...v.b.filter((b) => b.h).map((b) => b.h!)], lieu = (k: string): P => repere(v, k)!; const mettre = (w: Voeu, n = 0): void => { l.push({ v: w, n: n + hasard(g) * 2 }); };
  const bon = (n: P): boolean => entier(n) && libre(v, n); const deja = Object.values(v.voeux).map((w) => JSON.stringify(w)); const nieme = HABITANTS.filter((x) => x.q === h.q).indexOf(h);
  if (h.q === 1) for (const c of noms) for (const axe of ["v", "h", "d", "a"] as Axe[]) { const n = image(AXES[axe], p(0, 0), lieu(c)); if (bon(n)) mettre({ s: "miro", c, axe, n }, axe === "d" || axe === "a" ? (nieme > 1 ? -1 : 6) : 0); }
  // Ville pleine : plus aucun symétrique libre, on demande une translation à la place.
  if (h.q === 2 || h.q === 1 && !l.length) for (const a of noms) for (const b of noms) for (const c of noms) { if (a === b || c === a || c === b) continue; const t = moins(lieu(b), lieu(a)), n = plus(lieu(c), t), d = manhattan(t, p(0, 0)); if (bon(n) && d <= 5) mettre({ s: "vecto", a, b, c, n }, Math.abs(d - 2 - nieme) * .8 + (a === "garage" ? -.5 : 0)); }
  if (h.q === 3) for (const o of noms) for (const c of noms) for (const angle of [90, -90, 180] as Angle[]) { if (o === c) continue; const n = image(ROTS[String(angle)]!, lieu(o), lieu(c)); if (bon(n)) mettre({ s: "pivo", o, c, angle, n }, (o === "garage" ? -1 : nieme < 2 ? 2 : 0) + (angle === 180 ? .7 : 0) + manhattan(lieu(o), lieu(c)) * .2); }
  if (h.q === 4) for (const c of noms) for (const r2 of [5, 10, 8, 13, 9, 25, 2]) { let n = 0; for (let x = -COTE; x <= COTE; x++) for (let y = -COTE; y <= COTE; y++) if (carre(p(x, y), lieu(c)) === r2 && libre(v, p(x, y))) n++; if (n) mettre({ s: "compa", c, r2 }, [5, 10, 8, 13, 9, 25, 2].indexOf(r2) * .3 + (n < 3 ? 1 : 0) + (Object.values(v.voeux).some((w) => w.s === "compa" && w.r2 === r2) ? 3 : 0)); }
  if (h.q === 5) for (const o of noms) for (const c of noms) for (const k of [2, .5]) { if (o === c) continue; const n = plus(lieu(o), appliquer(homothetie(k), moins(lieu(c), lieu(o)))); if (bon(n)) mettre({ s: "zoom", o, c, k, n }, o === "garage" ? -1 : 0); }
  if (h.q === 6) for (const [a, b] of [[1, 1], [-1, 1], [2, -1], [-2, 1], [1, -2], [2, 1], [-1, -2]] as const) { let n = 0; for (let x = -COTE; x <= COTE; x++) if (libre(v, p(x, a * x + b))) n++; if (n) mettre({ s: "rayo", a: frac(a, 1), b: frac(b, 1) }, n < 3 ? 1 : 0); }
  if (h.q === 6) for (const b of [1, -1, 2, 0]) { let n = 0; for (let x = -COTE; x <= COTE; x += 2) if (libre(v, p(x, x / 2 + b))) n++; if (n) mettre({ s: "rayo", a: frac(1, 2), b: frac(b, 1) }, 1 + (n < 3 ? 1 : 0)); }
  return l.filter((x) => !deja.includes(JSON.stringify(x.v))).sort((a, b) => a.n - b.n)[0]?.v ?? null;
}
/** Le vœu gardé, tant qu'il reste possible ; sinon un nouveau. */
export function voeuDe(v: Ville, id: string): Voeu | null { const w = v.voeux[id]; if (w && solutions(v, w).some((n) => libre(v, n))) return w; delete v.voeux[id]; const n = fabriquerVoeu(v, id); if (n) v.voeux[id] = n; return n; }
export function solutions(v: Ville, w: Voeu): P[] {
  if ("n" in w) return [w.n]; const l: P[] = []; for (let x = -COTE; x <= COTE; x++) for (let y = -COTE; y <= COTE; y++) { const a = p(x, y); if (w.s === "compa" ? carre(a, repere(v, w.c)!) === w.r2 : surDroite(w.a, w.b, a)) l.push(a); } return l;
}
export const convient = (v: Ville, w: Voeu, a: P): boolean => solutions(v, w).some((n) => egal(n, a));
const nb = (n: number): string => String(n).replace("-", "−");
/** L'énoncé, en mots d'élève. */
export function enonce(v: Ville, w: Voeu): string {
  const r = (id: string): { nom: string; de: string } => repere(v, id)!;
  switch (w.s) {
    case "vecto": return `Regarde le trajet qui va ${r(w.a).de} à ${r(w.b).nom.replace(/^le /, "@")}. Refais **le même** en partant ${r(w.c).de} : ma maison est au bout.`.replace("à @", "au ");
    case "miro": return `Ma maison est le **symétrique** ${r(w.c).de} par rapport à **l'axe rouge**.`;
    case "pivo": return `Fais tourner ${r(w.c).nom} de **${Math.abs(w.angle)}°** autour ${r(w.o).de}${w.angle === 180 ? "" : w.angle > 0 ? ", dans le sens **antihoraire**" : ", dans le sens **horaire**"} : c'est là que je veux vivre.`;
    case "compa": { const q = Math.sqrt(w.r2); return `Je veux vivre à exactement **${Number.isInteger(q) ? `${q} cases` : `√${w.r2}`}** ${r(w.c).de}, en ligne droite.`; }
    case "zoom": return w.k > 1 ? `Pars ${r(w.o).de} et va vers ${r(w.c).nom}. Ma maison est dans cette direction, mais **2 fois plus loin**.` : `Pars ${r(w.o).de} et va vers ${r(w.c).nom}. Ma maison est **2 fois plus près** : pile à mi-chemin.`;
    case "rayo": { const a = w.a.d === 1 ? (w.a.n === 1 ? "" : w.a.n === -1 ? "−" : nb(w.a.n)) : `${nb(w.a.n)}/${w.a.d}`, b = w.b.n; return `Ma maison doit être sur la droite **y = ${a}${w.a.d === 1 ? "" : " "}x${b ? ` ${b > 0 ? "+" : "−"} ${Math.abs(b)}` : ""}**.`; }
  }
}
/** Pourquoi cette case ne convient pas. */
export function corriger(v: Ville, w: Voeu, a: P): string {
  const r = (id: string): P & { nom: string; de: string } => repere(v, id)!; const cases = (n: number, x: string): string => (n ? `${Math.abs(n)} case${Math.abs(n) > 1 ? "s" : ""} ${x}` : ""), dire = (t: P): string => [cases(t.x, t.x > 0 ? "à droite" : "à gauche"), cases(t.y, t.y > 0 ? "en haut" : "en bas")].filter(Boolean).join(" et ") || "aucune case";
  switch (w.s) {
    case "vecto": { const t = moins(r(w.b), r(w.a)), f = moins(a, r(w.c)); if (egal(f, p(-t.x, -t.y))) return `C'est le même trajet, mais dans l'autre sens. On va ${r(w.a).de} VERS ${r(w.b).nom}.`; return `Compte la première flèche : ${dire(t)}. Toi, depuis ${r(w.c).nom}, tu as fait ${dire(f)}.`; }
    case "miro": return "Traverse l'axe rouge à angle droit. Autant de cases de l'autre côté qu'au départ.";
    case "pivo": { const o = r(w.o); if (carre(a, o) !== carre(r(w.c), o)) return `En tournant, on reste toujours à la même distance ${o.de}. Là, on s'en est éloigné ou rapproché.`; return w.angle === 180 ? "180°, c'est un demi-tour : l'arrivée est juste en face." : egal(a, image(ROTS[String(-w.angle)]!, o, r(w.c))) ? "Bon angle, mauvais sens. Pense aux aiguilles d'une montre." : "Bonne distance, mais il faut un quart de tour : un angle droit."; }
    case "compa": { const t = moins(a, r(w.c)); return `Ici, on est à ${dire(t)} : ${Math.abs(t.x)}² + ${Math.abs(t.y)}² = ${t.x ** 2 + t.y ** 2}. Il faudrait ${w.r2}.`; }
    case "zoom": { const o = r(w.o), t = moins(r(w.c), o); return `${o.nom.charAt(0).toUpperCase()}${o.nom.slice(1)} est le centre : on compte depuis lui. Il y a ${dire(t)}. ${w.k > 1 ? "Double les deux." : "Prends la moitié des deux."}`; }
    case "rayo": { const y = (w.a.n * a.x) / w.a.d + w.b.n; return `Ici, x = ${nb(a.x)}. Avec la formule, y devrait valoir ${String(y).replace("-", "−").replace(".", ",")}, et pas ${nb(a.y)}.`; }
  }
}
export { cle };
