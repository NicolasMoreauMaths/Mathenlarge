/** Les règles de Plan B : état d'une mission, actions des robots, tour des machines. Aucun affichage, aucun hasard caché. */
import { AXES, DIRS, IDENTITE, ROTS, type Angle, type Axe, type Frac, type Lin, type P, appliquer, carre, cle, droite, egal, entier, fracEgal, homothetie, image, manhattan, moins, p, plus, surDroite } from "./geo.ts";

export type Robot = "vecto" | "miro" | "pivo" | "compa" | "zoom" | "rayo";
export type Machine = "rampant" | "mortier" | "tireur" | "drone" | "blinde" | "petard" | "colosse";
export type Genre = "robot" | "machine" | "bat" | "tram" | "tour";
/** Attaque annoncée : des cases visées (vecteurs depuis la machine) ou un tir en ligne droite. Elle subit la même transformation que la machine. */
export interface Attaque { mode: "cases" | "ligne"; v: P[]; degats: number }
export interface Unite {
  id: number; genre: Genre; type: string; x: number; y: number; pv: number; max: number;
  att: Attaque | null; echelle: number; bouclier: boolean; bouge: boolean; agi: boolean; depart: P | null;
}
export interface Emergence { x: number; y: number; type: Machine }
export type Objectif =
  | { sorte: "tenir"; tours: number }
  | { sorte: "vider"; tours: number }
  | { sorte: "cages"; tours: number; nombre: number }
  | { sorte: "tram"; tours: number }
  | { sorte: "colosse"; tours: number }
  /** Mini-boss : il faut lui envoyer une machine dessus. */
  | { sorte: "frapper"; tours: number; nombre: number }
  /** Lire des images : le jeu règle l'action, l'élève dit où la machine arrive. */
  | { sorte: "prevoir"; tours: number; nombre: number };
/** Ce qu'une mission autorise : on découvre les axes, les sens et les rapports un par un. */
export interface Permis { axes?: Axe[]; angles?: Angle[]; k?: number[] }
export interface Etat {
  r: number; tour: number; graine: number; prochain: number; fini: "" | "gagne" | "perdu";
  /** Cases qui ne font pas partie du plateau : elles comptent comme le bord. */ vide?: P[]; trous: P[]; cages: P[]; voie: P[]; effondre: P[][]; unites: Unite[]; emergences: Emergence[]; vagues: Machine[][];
  reseau: number; reseauMax: number; objectif: Objectif; pris: number; justes: number; essais: number; elan: number; jauge: number;
  /** Machines qui ne craignent pas les chocs : seul un trou les arrête. */ solide?: boolean;
  brouillard: boolean; modules: Partial<Record<Robot, string[]>>; fige: boolean;
  /** Mission calme : les machines dorment. Chaque action compte pour un tour, et on marche autant qu'on veut. */
  calme?: boolean; permis?: Permis;
  /** Une seule transformation emporte toutes les machines à la fois. */
  ensemble?: boolean;
  /** Plan A a effacé les cases : une plaque lisse, des positions quelconques, des trous ronds. */
  lisse?: { forme: "carre" | "rond" | "octo" | "ovale"; rayon: number };
}
export type Action =
  | { robot: "vecto"; cible: number; vers: P }
  | { robot: "miro"; cible: number; axe: Axe }
  | { robot: "pivo"; cible: number; angle: Angle }
  | { robot: "zoom"; cible: number; k: number }
  | { robot: "compa"; r2: number }
  | { robot: "rayo"; a: Frac; b: Frac };
export type Ev =
  | { t: "pas"; id: number; chemin: P[] }
  | { t: "transfo"; action: Action; robot: number; ids: number[]; centre: P }
  | { t: "arrive"; id: number; de: P; vers: P; lin: Lin; echelle: number }
  | { t: "choc"; id: number; de: P; vers: P; contre: number }
  | { t: "chute"; id: number; de: P; vers: P }
  | { t: "cage"; id: number; de: P; vers: P }
  | { t: "onde"; id: number; r2: number }
  | { t: "rayon"; id: number; a: Frac; b: Frac; passe: boolean }
  | { t: "degats"; id: number; n: number; pv: number; bloque?: boolean }
  | { t: "mort"; id: number }
  | { t: "attaque"; id: number; cases: P[]; ligne: boolean }
  | { t: "sort"; id: number }
  | { t: "bouche"; x: number; y: number }
  | { t: "alerte" }
  | { t: "tram"; id: number; chemin: P[]; sorti: boolean; bloque: boolean }
  | { t: "effondre"; cases: P[] }
  | { t: "tour"; n: number }
  | { t: "fin"; resultat: "gagne" | "perdu" };

export const ROBOTS: Record<Robot, { nom: string; pas: number; pv: number; portee: number }> = {
  vecto: { nom: "Vecto", pas: 3, pv: 3, portee: 3 }, miro: { nom: "Miro", pas: 3, pv: 3, portee: 4 }, pivo: { nom: "Pivo", pas: 3, pv: 3, portee: 3 },
  compa: { nom: "Compa", pas: 3, pv: 3, portee: 99 }, zoom: { nom: "Zoom", pas: 3, pv: 3, portee: 4 }, rayo: { nom: "Rayo", pas: 3, pv: 3, portee: 99 } };
export const MACHINES: Record<Machine, { nom: string; pas: number; pv: number; vole?: boolean; lourd?: boolean; bouclier?: boolean }> = {
  rampant: { nom: "Rampant", pas: 3, pv: 2 }, mortier: { nom: "Mortier", pas: 2, pv: 2 }, tireur: { nom: "Tireur", pas: 2, pv: 3 },
  drone: { nom: "Drone", pas: 4, pv: 2, vole: true }, blinde: { nom: "Blindé", pas: 2, pv: 2, bouclier: true }, petard: { nom: "Pétard", pas: 3, pv: 1 }, colosse: { nom: "Colosse", pas: 0, pv: 7, lourd: true } };

/** Hasard à graine : la même mission donne toujours la même suite. */
export function hasard(e: { graine: number }): number { e.graine = (e.graine + 0x6d2b79f5) | 0; let t = Math.imul(e.graine ^ (e.graine >>> 15), 1 | e.graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

export const copie = (e: Etat): Etat => ({ ...e, trous: e.trous.slice(), unites: e.unites.map((u) => ({ ...u })), emergences: e.emergences.slice(), vagues: e.vagues.slice(), effondre: e.effondre.slice() });
const cadre = (e: { r: number }, a: P): boolean => Math.abs(a.x) <= e.r && Math.abs(a.y) <= e.r;
export const dedans = (e: { r: number; vide?: P[] }, a: P): boolean => cadre(e, a) && !e.vide?.some((v) => v.x === a.x && v.y === a.y);
export const unite = (e: Etat, id: number): Unite | undefined => e.unites.find((u) => u.id === id);
export const sur = (e: Etat, a: P): Unite | undefined => e.unites.find((u) => u.x === a.x && u.y === a.y);
export const estTrou = (e: Etat, a: P): boolean => e.trous.some((t) => egal(t, a));
export const machines = (e: Etat): Unite[] => e.unites.filter((u) => u.genre === "machine");
export const robots = (e: Etat): Unite[] => e.unites.filter((u) => u.genre === "robot");
export const trouverRobot = (e: Etat, r: Robot): Unite | undefined => e.unites.find((u) => u.genre === "robot" && u.type === r);
/** Les mini-boss : des obstacles que rien ne déplace, et qui encaissent les machines qu'on leur envoie. */
export const BOSS: Record<string, { nom: string; modele: string; teinte: string; taille: number }> = {
  gomme: { nom: "La Gomme", modele: "gomme", teinte: "#ff6f91", taille: 1.5 }, rouleau: { nom: "Le Rouleau", modele: "rouleau", teinte: "#ff8a3d", taille: 1.6 }, toupie: { nom: "La Toupie", modele: "gomme", teinte: "#ffb01f", taille: 1.5 },
  presse: { nom: "La Presse", modele: "petard", teinte: "#e0457b", taille: 1.7 }, chiffon: { nom: "Le Chiffon", modele: "petard", teinte: "#35b7c9", taille: 1.7 }, correcteur: { nom: "Le Correcteur", modele: "rouleau", teinte: "#8c6cff", taille: 1.6 },
};
export const boss = (e: Etat): Unite | undefined => e.unites.find((u) => u.genre === "tour" && u.type in BOSS);
export const lourd = (u: Unite): boolean => u.genre === "machine" && !!MACHINES[u.type as Machine].lourd;
const vole = (u: Unite): boolean => u.genre === "machine" && !!MACHINES[u.type as Machine].vole;
export const aModule = (e: Etat, r: Robot, m: string): boolean => !!e.modules[r]?.includes(m);
export const portee = (e: Etat, r: Robot): number => e.calme ? 99 : ROBOTS[r].portee + (aModule(e, r, "portee") ? 2 : 0);
export const pasDe = (e: Etat, r: Robot): number => e.calme ? 30 : ROBOTS[r].pas + (aModule(e, r, "jambes") ? 2 : 0);

export function creerUnite(e: { prochain: number }, genre: Genre, type: string, a: P, pv: number): Unite {
  return { id: e.prochain++, genre, type, x: a.x, y: a.y, pv, max: pv, att: null, echelle: 1, bouclier: genre === "machine" && !!MACHINES[type as Machine].bouclier, bouge: false, agi: false, depart: null };
}
export function creerMachine(e: { prochain: number }, type: Machine, a: P): Unite { return creerUnite(e, "machine", type, a, MACHINES[type].pv); }

/** Cases atteignables à pied, avec le chemin. On traverse ses alliés, jamais les trous ni les obstacles. */
export function atteignables(e: Etat, u: Unite, pas: number): Map<string, P[]> {
  const vus = new Map<string, P[]>([[cle(u), []]]); let bord: P[] = [{ x: u.x, y: u.y }];
  for (let i = 0; i < pas; i++) {
    const suite: P[] = [];
    for (const a of bord) for (const d of DIRS) {
      const b = plus(a, d), k = cle(b); if (vus.has(k) || !dedans(e, b)) continue;
      const o = sur(e, b); if (!vole(u) && (estTrou(e, b) || o && o.genre !== u.genre)) continue;
      vus.set(k, [...vus.get(cle(a))!, b]); suite.push(b);
    }
    bord = suite;
  }
  for (const [k] of vus) { const [x, y] = k.split(",").map(Number) as [number, number], o = sur(e, { x, y }); if (o && o.id !== u.id || estTrou(e, { x, y })) vus.delete(k); }
  return vus;
}
/** Tant qu'il n'a pas agi, un robot change de place autant qu'il veut : ce qui compte, c'est la distance depuis sa case de départ. */
export function casesRobot(e: Etat, u: Unite): Map<string, P[]> {
  if (u.agi || e.fige) return new Map(); const pas = pasDe(e, u.type as Robot); if (!u.depart || e.calme) return atteignables(e, u, pas);
  const ici = p(u.x, u.y); u.x = u.depart.x; u.y = u.depart.y; const permises = atteignables(e, u, pas); u.x = ici.x; u.y = ici.y;
  return new Map([...atteignables(e, u, 2 * pas)].filter(([k]) => permises.has(k)));
}

export function deplacer(e: Etat, id: number, vers: P): Ev[] {
  const u = unite(e, id)!; const c = casesRobot(e, u).get(cle(vers)); if (!c?.length) return [];
  if (e.calme || !u.depart) u.depart = { x: u.x, y: u.y }; u.x = vers.x; u.y = vers.y; u.bouge = !e.calme && !egal(u, u.depart); if (!e.calme && !u.bouge) u.depart = null; return [{ t: "pas", id, chemin: c }];
}
export function annulerPas(e: Etat, id: number): boolean {
  const u = unite(e, id); if (!u?.depart || u.agi || sur(e, u.depart) && !egal(u, u.depart)) return false;
  u.x = u.depart.x; u.y = u.depart.y; u.depart = null; u.bouge = false; return true;
}

/** La transformation d'une action : centre et partie linéaire (pour Vecto, la translation). */
export function transformation(e: Etat, a: Action): { f: (m: P) => P; lin: Lin; centre: P } | null {
  const u = trouverRobot(e, a.robot); if (!u) return null; const c = { x: u.x, y: u.y };
  switch (a.robot) {
    case "vecto": { const v = moins(a.vers, c); return { f: (m) => plus(m, v), lin: IDENTITE, centre: c }; }
    case "miro": return { f: (m) => image(AXES[a.axe], c, m), lin: AXES[a.axe], centre: c };
    case "pivo": { const l = ROTS[String(a.angle)]!; return { f: (m) => image(l, c, m), lin: l, centre: c }; }
    case "zoom": { const l = homothetie(a.k); return { f: (m) => image(l, c, m), lin: l, centre: c }; }
    default: return null;
  }
}
export const imageDe = (e: Etat, a: Action): P | null => { const t = transformation(e, a); if (!t || !("cible" in a)) return null; const c = unite(e, a.cible); return c ? t.f(c) : null; };
export const kPossibles = (e: Etat): number[] => e.permis?.k ?? (aModule(e, "zoom", "negatif") ? [2, 0.5, -1, -2, -0.5] : [2, 0.5]);

/** La droite de Rayo se lit comme en 3e : b sur l'axe vertical, puis on avance de 1 et on monte de a. Il faut donc un nombre entier, et que ces deux points soient sur le plan. */
export function illisible(r: number, u: P, m: P): "" | "verticale" | "pente" | "dehors" {
  if (m.x === u.x) return "verticale"; const a = (m.y - u.y) / (m.x - u.x), b = u.y - a * u.x; return !Number.isInteger(a) ? "pente" : Math.abs(b) > r || Math.abs(a + b) > r ? "dehors" : "";
}
/** Machines qu'un robot peut viser depuis sa case. */
export function ciblables(e: Etat, r: Robot): Unite[] {
  const u = trouverRobot(e, r); if (!u) return []; const q = portee(e, r);
  return machines(e).filter((m) => (r === "compa" || r === "rayo" || !lourd(m)) && manhattan(u, m) <= q && (r !== "rayo" || !illisible(e.r, u, m)));
}
/** Cases où Vecto peut sauter. */
export function sauts(e: Etat): P[] {
  const u = trouverRobot(e, "vecto"); if (!u) return []; const q = aModule(e, "vecto", "saut") ? 5 : 3, l: P[] = [];
  for (let x = -e.r; x <= e.r; x++) for (let y = -e.r; y <= e.r; y++) { const a = p(x, y), d = manhattan(a, u); if (d && d <= q && dedans(e, a) && !sur(e, a) && !estTrou(e, a)) l.push(a); }
  return l;
}
export type Refus = "" | "agi" | "portee" | "lourd" | "entre" | "case";
export function possible(e: Etat, a: Action): Refus {
  const u = trouverRobot(e, a.robot); if (!u || u.agi || e.fini) return "agi";
  if (a.robot === "compa" || a.robot === "rayo") return "";
  const c = unite(e, a.cible); if (!c || c.genre !== "machine") return "portee"; if (lourd(c)) return "lourd";
  if (manhattan(u, c) > portee(e, a.robot)) return "portee";
  if (a.robot === "miro" && e.permis?.axes && !e.permis.axes.includes(a.axe) || a.robot === "pivo" && e.permis?.angles && !e.permis.angles.includes(a.angle)) return "case";
  if (a.robot === "vecto" && !sauts(e).some((s) => egal(s, a.vers))) return "case";
  if (a.robot === "zoom" && !entier(imageDe(e, a)!)) return "entre";
  return "";
}

function blesser(e: Etat, u: Unite, n: number, ev: Ev[]): void {
  if (n <= 0 || u.pv <= 0 || u.genre === "tour") return;
  if (u.bouclier) { u.bouclier = false; ev.push({ t: "degats", id: u.id, n: 0, pv: u.pv, bloque: true }); return; }
  u.pv = Math.max(0, u.pv - n); ev.push({ t: "degats", id: u.id, n, pv: u.pv });
  if (u.pv > 0) return;
  ev.push({ t: "mort", id: u.id }); e.unites = e.unites.filter((x) => x !== u);
  if (u.genre === "bat") { e.reseau--; ev.push({ t: "alerte" }); }
  if (u.genre === "tram") e.reseau = 0;
}
function finir(e: Etat, ev: Ev[]): boolean {
  if (e.fini) return true;
  const o = e.objectif; let r: "" | "gagne" | "perdu" = "";
  if (e.reseau <= 0 || !robots(e).length) r = "perdu";
  else if (o.sorte === "prevoir" && e.justes >= o.nombre) r = "gagne";
  else if ((o.sorte === "cages" || o.sorte === "frapper") && e.pris >= o.nombre) r = "gagne";
  else if (o.sorte === "colosse" && !e.unites.some((u) => u.type === "colosse")) r = "gagne";
  else if ((o.sorte === "vider" || o.sorte === "tenir") && !machines(e).length && !e.emergences.length && !e.vagues.some((v) => v.length)) r = "gagne";
  if (r) { e.fini = r; ev.push({ t: "fin", resultat: r }); }
  return !!r;
}

/** Machines entraînées avec la cible (module « groupe » : ses voisines suivent). */
export function entrainees(e: Etat, a: Action): Unite[] {
  if (!("cible" in a)) return []; const c = unite(e, a.cible); if (!c) return []; if (e.ensemble) return [c, ...machines(e).filter((m) => m !== c && !lourd(m))];
  return aModule(e, a.robot, "groupe") ? [c, ...machines(e).filter((m) => m !== c && !lourd(m) && Math.max(Math.abs(m.x - c.x), Math.abs(m.y - c.y)) <= 1)] : [c];
}

/** Joue l'action d'un robot. « juste » : l'élève a bien prévu (null : pas de prévision demandée). */
export function agir(e: Etat, a: Action, juste: boolean | null = null): Ev[] {
  const u = trouverRobot(e, a.robot); if (!u || possible(e, a)) return []; const ev: Ev[] = [];
  if (juste !== null) { e.essais++; if (juste) { e.justes++; if (e.elan < 2 && ++e.jauge >= 4) { e.jauge = 0; e.elan++; } } else e.jauge = 0; }
  u.agi = true; u.depart = null;
  if (a.robot === "compa") {
    ev.push({ t: "onde", id: u.id, r2: a.r2 }); const n = aModule(e, "compa", "force") ? 2 : 1, doux = aModule(e, "compa", "doux");
    for (const c of e.unites.filter((x) => x !== u && carre(x, u) === a.r2)) if (c.genre === "machine" || !doux) blesser(e, c, n, ev);
  } else if (a.robot === "rayo") {
    const passe = surDroite(a.a, a.b, u); ev.push({ t: "rayon", id: u.id, a: a.a, b: a.b, passe }); const n = aModule(e, "rayo", "force") ? 3 : 2, doux = aModule(e, "rayo", "doux");
    if (passe) for (const c of e.unites.filter((x) => x !== u && surDroite(a.a, a.b, x))) if (c.genre === "machine" || !doux) blesser(e, c, n, ev);
  } else {
    const t = transformation(e, a)!, cibles = entrainees(e, a), vises = cibles.map((c) => t.f(c));
    ev.push({ t: "transfo", action: a, robot: u.id, ids: cibles.map((c) => c.id), centre: t.centre });
    if (a.robot === "vecto") { u.x = a.vers.x; u.y = a.vers.y; }
    // Tout le groupe quitte le sol en même temps : une machine qui part ne gêne pas celle qui arrive.
    const places = new Set(e.unites.filter((x) => !cibles.includes(x)).map(cle)); const force = aModule(e, a.robot, "choc") ? 2 : 1;
    cibles.forEach((c, i) => {
      const de = { x: c.x, y: c.y }, vers = vises[i]!;
      if (!entier(vers)) return;
      if (c.att) c.att = { ...c.att, v: c.att.v.map((v) => appliquer(t.lin, v)) };
      if (a.robot === "zoom") c.echelle = Math.abs(a.k);
      if (egal(de, vers)) { ev.push({ t: "arrive", id: c.id, de, vers, lin: t.lin, echelle: c.echelle }); return; }
      if (!dedans(e, vers)) { ev.push({ t: "choc", id: c.id, de, vers, contre: -1 }); places.add(cle(de)); if (!e.calme && !e.solide) blesser(e, c, force, ev); return; }
      if (places.has(cle(vers))) {
        const o = e.unites.find((x) => x !== c && egal(x, vers)); ev.push({ t: "choc", id: c.id, de, vers, contre: o?.id ?? -1 }); places.add(cle(de));
        if (!e.solide) blesser(e, c, force, ev); if (o && o.type in BOSS && e.objectif.sorte === "frapper") e.pris++; if (o && !(e.solide && o.genre === "machine")) blesser(e, o, o.genre === "machine" ? force : 1, ev); return;
      }
      c.x = vers.x; c.y = vers.y; places.add(cle(vers));
      if (e.cages.some((g) => egal(g, vers)) && e.objectif.sorte === "cages") { e.pris++; e.cages = e.cages.filter((g) => !egal(g, vers)); ev.push({ t: "cage", id: c.id, de, vers }); e.unites = e.unites.filter((x) => x !== c); return; }
      if (estTrou(e, vers) && !vole(c)) { ev.push({ t: "chute", id: c.id, de, vers }, { t: "mort", id: c.id }); e.unites = e.unites.filter((x) => x !== c); return; }
      ev.push({ t: "arrive", id: c.id, de, vers, lin: t.lin, echelle: c.echelle });
      if (aModule(e, a.robot, "eclat")) blesser(e, c, 1, ev);
    });
  }
  finir(e, ev); return ev;
}
/** Un Élan : un robot qui a déjà agi peut rejouer (bouger et agir). */
export function donnerElan(e: Etat, id: number): boolean { const u = unite(e, id); if (!u || !u.agi || e.elan < 1 || e.fini) return false; e.elan--; u.agi = false; u.bouge = false; u.depart = null; return true; }

/** Cases réellement touchées par l'attaque annoncée d'une machine, dans la position actuelle. */
export function casesVisees(e: Etat, m: Unite): P[] {
  if (!m.att) return [];
  if (m.att.mode === "cases") return m.att.v.map((v) => plus(m, v)).filter((c) => entier(c) && dedans(e, c));
  const l: P[] = [];
  for (const v of m.att.v) { const d = p(Math.sign(v.x), Math.sign(v.y)); for (let c = plus(m, d); cadre(e, c); c = plus(c, d)) { if (!dedans(e, c)) continue; l.push(c); if (sur(e, c)) break; } }
  return l;
}
export const force = (m: Unite): number => (m.att ? Math.floor(m.att.degats * m.echelle) : 0);

/** Toutes les machines attaquent, dans l'ordre. Vrai si la mission s'arrête là. */
export function phaseAttaques(e: Etat, ev: Ev[] = []): boolean {
  for (const { id } of machines(e)) {
    const m = unite(e, id); if (!m?.att) continue; const cases = casesVisees(e, m), n = force(m);
    ev.push({ t: "attaque", id, cases, ligne: m.att.mode === "ligne" });
    for (const c of cases) { const o = sur(e, c); if (o && o !== m) blesser(e, o, n, ev); }
    // Un Pétard n'explose qu'une fois.
    if (m.type === "petard" && m.pv > 0) { m.pv = 0; e.unites = e.unites.filter((x) => x !== m); ev.push({ t: "mort", id }); }
    if (finir(e, ev)) return true;
  }
  return false;
}
/** Fin du tour du joueur : attaques, émergences, terrain, puis nouvelles intentions. */
export function finirTour(e: Etat): Ev[] {
  const ev: Ev[] = []; if (e.fini) return ev;
  if (e.calme) {
    for (const u of e.unites) { u.bouge = false; u.agi = false; u.depart = null; u.echelle = 1; if (u.type === "blinde") u.bouclier = true; }
    if (e.tour >= e.objectif.tours) { e.fini = "perdu"; ev.push({ t: "fin", resultat: "perdu" }); } else e.tour++;
    return ev;
  }
  if (phaseAttaques(e, ev)) return ev;
  for (const m of machines(e)) { m.att = null; m.echelle = 1; }
  const tram = e.unites.find((u) => u.genre === "tram");
  if (tram) {
    const chemin: P[] = []; let bloque = false, sorti = false;
    for (let i = 0; i < 2; i++) {
      const k = e.voie.findIndex((v) => egal(v, tram)), suite = e.voie[k + 1]; if (!suite) { sorti = true; break; }
      const o = sur(e, suite); if (o && o.genre !== "machine") { bloque = true; break; }
      tram.x = suite.x; tram.y = suite.y; chemin.push(suite); if (o) { o.bouclier = false; o.pv = 0; e.unites = e.unites.filter((x) => x !== o); }
      if (o) ev.push({ t: "tram", id: tram.id, chemin: chemin.splice(0), sorti: false, bloque: false }, { t: "mort", id: o.id });
    }
    ev.push({ t: "tram", id: tram.id, chemin, sorti, bloque });
    if (sorti) { e.unites = e.unites.filter((u) => u !== tram); e.fini = "gagne"; ev.push({ t: "fin", resultat: "gagne" }); return ev; }
  }
  for (const s of e.emergences) {
    const o = sur(e, s);
    if (o) { ev.push({ t: "bouche", x: s.x, y: s.y }); blesser(e, o, 1, ev); }
    else { const m = creerMachine(e, s.type, s); e.unites.push(m); ev.push({ t: "sort", id: m.id }); }
  }
  e.emergences = []; if (finir(e, ev)) return ev;
  const chute = e.effondre.shift();
  if (chute?.length) {
    ev.push({ t: "effondre", cases: chute }); e.trous.push(...chute);
    for (const c of chute) { const o = sur(e, c); if (!o || vole(o)) continue; ev.push({ t: "chute", id: o.id, de: c, vers: c }); o.bouclier = false; if (o.genre === "machine") { ev.push({ t: "mort", id: o.id }); e.unites = e.unites.filter((x) => x !== o); } else blesser(e, o, 99, ev); }
    if (finir(e, ev)) return ev;
  }
  if (e.tour >= e.objectif.tours) { e.fini = e.objectif.sorte === "tenir" ? "gagne" : "perdu"; ev.push({ t: "fin", resultat: e.fini }); return ev; }
  e.tour++; ev.push({ t: "tour", n: e.tour });
  for (const u of e.unites) { u.bouge = false; u.agi = false; u.depart = null; if (u.type === "blinde") u.bouclier = true; }
  planifier(e, ev); return ev;
}

/** Les formes d'attaque de chaque machine (toutes les orientations). */
function formes(type: Machine): Attaque[] {
  const tours = (v: P[], mode: Attaque["mode"], degats: number, miroir = false): Attaque[] => { const l: Attaque[] = []; for (const g of miroir ? [IDENTITE, AXES.v] : [IDENTITE]) for (const t of [IDENTITE, ROTS["90"]!, ROTS["180"]!, ROTS["-90"]!]) l.push({ mode, degats, v: v.map((x) => appliquer(t, appliquer(g, x))) }); return l; };
  switch (type) {
    case "rampant": return tours([p(1, 0)], "cases", 1);
    case "blinde": return tours([p(1, 0)], "cases", 2);
    case "mortier": return [...tours([p(2, 1)], "cases", 1, true), ...tours([p(3, 1)], "cases", 1, true), ...tours([p(2, 2)], "cases", 1), ...tours([p(3, 0)], "cases", 1)];
    case "tireur": return tours([p(1, 0)], "ligne", 2);
    case "petard": return [{ mode: "cases", degats: 1, v: DIRS.map((d) => ({ ...d })) }];
    case "drone": return tours([p(1, 0), p(1, 1)], "cases", 1, true);
    case "colosse": return [];
  }
}
/** Le Colosse tire dans deux directions à la fois (y compris en diagonale). Tout ce qui se trouve sur le trajet arrête son tir. */
function attaqueColosse(e: Etat, m: Unite): Attaque {
  const l = [...DIRS, p(1, 1), p(-1, 1), p(-1, -1), p(1, -1)].map((d) => { m.att = { mode: "ligne", degats: 1, v: [d] }; const c = casesVisees(e, m).at(-1), o = c && sur(e, c); return { d, n: hasard(e) + (o?.genre === "bat" ? 2 : o?.genre === "robot" ? 1 : o?.genre === "machine" ? -2 : 0) }; }).sort((x, y) => y.n - x.n);
  return { mode: "ligne", degats: 1, v: [l[0]!.d, l[1]!.d] };
}
/** Les machines se placent et annoncent leur attaque, puis la vague suivante marque ses points de sortie. */
export function planifier(e: Etat, ev: Ev[] = []): void {
  const vises = new Set<string>();
  for (const m of machines(e)) {
    const type = m.type as Machine; if (type === "colosse") { m.att = attaqueColosse(e, m); casesVisees(e, m).forEach((c) => vises.add(cle(c))); continue; }
    let mieux = -1e9, choix: { c: P[]; ou: P; att: Attaque | null } | null = null; const but = e.unites.filter((u) => u.genre === "bat" || u.genre === "tram"); const x0 = m.x, y0 = m.y;
    for (const [k, chemin] of atteignables(e, m, MACHINES[type].pas)) {
      const [x, y] = k.split(",").map(Number) as [number, number]; m.x = x; m.y = y;
      const pres = but.length ? Math.min(...but.map((b) => manhattan(b, m))) : 0; const coin = e.voie.some((v) => egal(v, m)) ? -1.5 : 0;
      const base = -pres * .35 + coin + hasard(e) * 1.2 - (e.emergences.some((s) => egal(s, m)) ? 1 : 0);
      if (base - 2 > mieux) { mieux = base - 2; choix = { c: chemin, ou: p(x, y), att: null }; }
      for (const att of formes(type)) {
        m.att = att; let s = base, touche = false;
        for (const c of casesVisees(e, m)) { const o = sur(e, c); if (!o || o === m) continue; const deja = vises.has(cle(c)) ? -2.5 : 0; if (o.genre === "bat") { s += 5 + deja; touche = true; } else if (o.genre === "tram") { s += 6 + deja; touche = true; } else if (o.genre === "robot") { s += 3.2 + deja; touche = true; } else if (o.genre === "machine") s -= 5; }
        if (touche && s > mieux) { mieux = s; choix = { c: chemin, ou: p(x, y), att }; }
      }
    }
    m.x = x0; m.y = y0; m.att = null; if (!choix) continue;
    m.x = choix.ou.x; m.y = choix.ou.y; m.att = choix.att && { ...choix.att, v: choix.att.v.map((v) => ({ ...v })) };
    if (choix.c.length) ev.push({ t: "pas", id: m.id, chemin: choix.c });
    for (const c of casesVisees(e, m)) if (sur(e, c)) vises.add(cle(c));
  }
  const vague = e.vagues.shift() ?? []; const libres: { a: P; n: number }[] = [];
  for (let x = -e.r; x <= e.r; x++) for (let y = -e.r; y <= e.r; y++) { const a = p(x, y); if (dedans(e, a) && !sur(e, a) && !estTrou(e, a) && !e.voie.some((v) => egal(v, a)) && !e.cages.some((v) => egal(v, a)) && !(e.effondre[0] ?? []).some((v) => egal(v, a))) libres.push({ a, n: hasard(e) + Math.max(Math.abs(x), Math.abs(y)) / e.r * .8 }); }
  libres.sort((a, b) => b.n - a.n);
  for (const type of vague) { const l = libres.shift(); if (l) e.emergences.push({ ...l.a, type }); }
}
export { droite, fracEgal };
/** Une action à lire (missions « prévoir ») : son image tombe sur une case libre, et n'est jamais la même que la dernière fois.
 *  La machine change de place toute seule quand il faut une situation neuve (« ou »). `avant` retient les réglages et, avec « @ », les cases déjà vues :
 *  avec un seul réglage permis (le demi-tour), c'est la place de la machine qui doit changer. */
export function proposer(e: Etat, avant: string[] = []): { a: Action; ou: P | null } | null {
  const u = robots(e)[0], m = machines(e)[0]; if (!u || !m) return null; const r = u.type as Robot; const chercher = (): { a: Action; c: string; n: number }[] => {
    const l: { a: Action; c: string; n: number }[] = []; const essayer = (a: Action, c: string): void => { if (possible(e, a)) return; const i = imageDe(e, a)!; if (!entier(i) || !dedans(e, i) || egal(i, m) || estTrou(e, i)) return; const o = sur(e, i); if (o && !(o === u && r === "vecto")) return; if (r === "vecto" && "vers" in a && egal(i, a.vers)) return; l.push({ a, c, n: hasard(e) + (avant.includes(c) ? 1 : 0) + (avant.at(-1) === c ? 2 : 0) }); };
    if (r === "vecto") for (const vers of sauts(e)) { const v = moins(vers, u); if (manhattan(vers, u) > 1) essayer({ robot: r, cible: m.id, vers }, cle(v)); }
    if (r === "miro") for (const axe of e.permis?.axes ?? (["v", "h", "d", "a"] as const)) essayer({ robot: r, cible: m.id, axe }, axe);
    if (r === "pivo") for (const angle of e.permis?.angles ?? ([90, -90, 180] as const)) essayer({ robot: r, cible: m.id, angle }, String(angle));
    if (r === "zoom") for (const k of kPossibles(e)) essayer({ robot: r, cible: m.id, k }, String(k));
    return l.sort((a, b) => a.n - b.n);
  };
  const choisir = (x: { a: Action; c: string }, ou: P | null): { a: Action; ou: P | null } => { const i = imageDe(e, x.a)!; avant.unshift(`@${cle(m)}`, `@${cle(i)}`); avant.push(x.c); return { a: x.a, ou }; };
  if (r === "vecto" || !avant.length) { const l = chercher(); if (l[0]) return choisir(l[0], null); }
  const de = p(m.x, m.y), seul = r === "miro" ? e.permis?.axes?.length === 1 : r === "pivo" ? e.permis?.angles?.length === 1 : r === "zoom" && kPossibles(e).length === 1; for (let i = 0; i < 240; i++) { m.x = Math.floor(hasard(e) * (2 * e.r + 1)) - e.r; m.y = Math.floor(hasard(e) * (2 * e.r + 1)) - e.r; if (!dedans(e, m) || estTrou(e, m) || e.unites.some((x) => x !== m && egal(x, m)) || egal(m, de) || r !== "zoom" && manhattan(m, u) < 2 || i < 160 && avant.includes(`@${cle(m)}`)) continue; const l = chercher(); if (l[0] && (seul || l[0].n < 2.2)) return choisir(l[0], p(m.x, m.y)); }
  m.x = de.x; m.y = de.y; const l = chercher(); return l[0] ? choisir(l[0], null) : null;
}
