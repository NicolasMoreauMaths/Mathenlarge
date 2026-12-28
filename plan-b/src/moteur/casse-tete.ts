/** Casse-tête en un seul tour : leur écriture compacte et leur mise en place. */
import { type Attaque, type Etat, type Machine, type Robot, MACHINES, ROBOTS, creerUnite, machines, phaseAttaques, copie, robots } from "./regles.ts";
import { type P, p } from "./geo.ts";
export interface CasseTete { r: number; but: "vider" | "sauver"; fige?: 1; robots: [Robot, number, number][]; machines: [Machine, number, number, number[], "cases" | "ligne", number][]; bats: [number, number][]; trous: [number, number][]; vide?: [number, number][]; tours?: [number, number][]; sol?: number }
export function monterCasseTete(c: CasseTete): Etat {
  const e: Etat = { r: c.r, tour: 1, graine: 1, prochain: 1, fini: "", trous: c.trous.map(([x, y]) => p(x, y)), vide: (c.vide ?? []).map(([x, y]) => p(x, y)), cages: [], voie: [], effondre: [], unites: [], emergences: [], vagues: [], reseau: c.bats.length, reseauMax: c.bats.length,
    objectif: { sorte: c.but === "vider" ? "vider" : "tenir", tours: 1 }, pris: 0, justes: 0, essais: 0, elan: 0, jauge: 0, brouillard: false, modules: {}, fige: !!c.fige };
  for (const [t, x, y] of c.robots) e.unites.push(creerUnite(e, "robot", t, p(x, y), ROBOTS[t].pv));
  for (const [t, x, y, v, mode, degats] of c.machines) { const u = creerUnite(e, "machine", t, p(x, y), MACHINES[t].pv); const l: P[] = []; for (let i = 0; i < v.length; i += 2) l.push(p(v[i]!, v[i + 1]!)); u.att = { mode, degats, v: l } satisfies Attaque; e.unites.push(u); }
  for (const [x, y] of c.bats) e.unites.push(creerUnite(e, "bat", "immeuble", p(x, y), 1));
  for (const [x, y] of c.tours ?? []) e.unites.push(creerUnite(e, "tour", "tour", p(x, y), 99));
  return e;
}
/** Réussi ? « vider » : plus une machine ; « sauver » : aucun immeuble perdu, aucun robot perdu. Les attaques ont déjà eu lieu. */
export const reussi = (c: CasseTete, f: Etat): boolean => f.reseau === f.reseauMax && robots(f).length === c.robots.length && (c.but === "sauver" || !machines(f).length);
export function apresAttaques(e: Etat): Etat { const f = copie(e); if (!f.fini) phaseAttaques(f); return f; }
