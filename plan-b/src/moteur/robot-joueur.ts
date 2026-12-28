/** Un joueur automatique : il sert à vérifier que chaque mission est gagnable et à fabriquer les casse-tête. */
import { type Action, type Etat, type Robot, agir, atteignables, casesRobot, ciblables, copie, deplacer, donnerElan, estTrou, finirTour, kPossibles, machines, pasDe, phaseAttaques, possible, robots, sauts, trouverRobot, unite } from "./regles.ts";
import { type P, carre, droite, manhattan } from "./geo.ts";

export interface Coup { robot: Robot; vers: P | null; action: Action | null }
export function actionsDe(e: Etat, r: Robot): Action[] {
  const u = trouverRobot(e, r)!, l: Action[] = [], c = ciblables(e, r);
  if (r === "vecto") { const s = sauts(e); for (const m of c) for (const vers of s) l.push({ robot: r, cible: m.id, vers }); }
  if (r === "miro") for (const m of c) for (const axe of ["v", "h", "d", "a"] as const) l.push({ robot: r, cible: m.id, axe });
  if (r === "pivo") for (const m of c) for (const angle of [90, -90, 180] as const) l.push({ robot: r, cible: m.id, angle });
  if (r === "zoom") for (const m of c) for (const k of kPossibles(e)) l.push({ robot: r, cible: m.id, k });
  if (r === "compa") for (const r2 of new Set(c.map((m) => carre(m, u)))) l.push({ robot: r, r2 });
  if (r === "rayo") { const vu = new Set<string>(); for (const m of c) { const d = droite(u, m); if (d && !vu.has(`${d.a.n}/${d.a.d}`)) { vu.add(`${d.a.n}/${d.a.d}`); l.push({ robot: r, a: d.a, b: d.b }); } } }
  return l.filter((a) => !possible(e, a));
}
export function coupsDe(e: Etat, r: Robot, sansPas = false): Coup[] {
  const u = trouverRobot(e, r); if (!u || u.agi) return []; const l: Coup[] = [{ robot: r, vers: null, action: null }];
  const places: (P | null)[] = [null]; if (!sansPas && !u.bouge) for (const k of (e.calme && !e.fige ? atteignables(e, u, 20) : casesRobot(e, u)).keys()) { const [x, y] = k.split(",").map(Number) as [number, number]; if (x !== u.x || y !== u.y) places.push({ x, y }); }
  for (const v of places) { const f = v ? copie(e) : e; if (v) aller(f, u.id, v); if (v) l.push({ robot: r, vers: v, action: null }); for (const a of actionsDe(f, r)) l.push({ robot: r, vers: v, action: a }); }
  return l;
}
/** En mission calme, on marche en plusieurs fois : seule la case d'arrivée compte. */
const aller = (e: Etat, id: number, v: P): void => { if (e.calme) { const u = unite(e, id)!; u.x = v.x; u.y = v.y; } else deplacer(e, id, v); };
export function jouerCoup(e: Etat, c: Coup, juste = true): void { if (c.vers) aller(e, trouverRobot(e, c.robot)!.id, c.vers); if (c.action && !e.fini) agir(e, c.action, juste); }
export function noter(e: Etat): number {
  if (e.fini === "perdu") return -1000; const f = copie(e); if (!f.fini) phaseAttaques(f); if (f.fini === "perdu") return -1000;
  let s = f.fini === "gagne" ? 300 : 0; s += f.reseau * 24 + f.pris * 22;
  for (const m of machines(f)) { s -= m.type === "colosse" ? m.pv * 6 : 7 + m.pv * 1.5; if (f.cages.length) s -= Math.min(...f.cages.map((c) => manhattan(c, m))) * .4; }
  for (const r of robots(f)) { s += 4 + r.pv * 2.5; if (e.emergences.some((x) => x.x === r.x && x.y === r.y)) s += r.pv > 1 ? 2.5 : -6; if (estTrou(e, r) || (e.effondre[0] ?? []).some((x) => x.x === r.x && x.y === r.y)) s -= 40; if (e.voie.some((x) => x.x === r.x && x.y === r.y)) s -= 9; }
  for (const x of e.emergences) if (machines(f).some((m) => m.x === x.x && m.y === x.y)) s += 6;
  return s;
}
const ordres = (l: Robot[]): Robot[][] => (l.length < 2 ? [l] : l.flatMap((a, i) => ordres([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [a, ...r])));
/** Les meilleurs coups d'un tour, robot par robot (glouton sur tous les ordres). */
export function chercherTour(e: Etat, toutsOrdres = true): Coup[] {
  const noms = robots(e).map((r) => r.type as Robot); let mieux: { s: number; coups: Coup[] } = { s: -1e9, coups: [] };
  for (const o of toutsOrdres ? ordres(noms) : [noms]) {
    let f = copie(e); const coups: Coup[] = [];
    for (const r of o) { if (f.fini) break; let best = -1e9, g: Etat | null = null, bc: Coup | null = null; for (const c of coupsDe(f, r)) { const h = copie(f); jouerCoup(h, c); const s = noter(h) - (c.vers ? .1 : 0); if (s > best) { best = s; g = h; bc = c; } } if (g && bc) { f = g; coups.push(bc); } }
    const s = noter(f); if (s > mieux.s) mieux = { s, coups };
  }
  return mieux.coups;
}
/** Missions calmes : le plus petit nombre de coups qui gagne (0 : aucune solution trouvée). */
export function coupsMinimum(e: Etat, max = 4): number {
  const cle = (f: Etat): string => f.unites.map((u) => `${u.id}:${u.x},${u.y},${u.pv}`).join("|"); let bord = [copie(e)]; const vus = new Set([cle(e)]);
  for (let n = 1; n <= max; n++) { const suite: Etat[] = []; for (const f of bord) for (const u of robots(f)) for (const c of coupsDe(f, u.type as Robot)) { if (!c.action) continue; const h = copie(f); jouerCoup(h, c); if (h.fini === "gagne") return n; if (h.fini) continue; finirTour(h); if (h.fini) continue; const k = cle(h); if (!vus.has(k)) { vus.add(k); suite.push(h); } } bord = suite; }
  return 0;
}
/** Joue un tour entier. « adresse » : part de prévisions justes. */
export function jouerTour(e: Etat, adresse = 1, alea: () => number = Math.random, toutsOrdres = true): Etat {
  const f = copie(e);
  for (const c of chercherTour(e, toutsOrdres)) {
    if (f.fini) break; const u = trouverRobot(f, c.robot); if (!u) continue; if (c.vers) deplacer(f, u.id, c.vers); if (!c.action || possible(f, c.action)) continue;
    // Un élève se trompe : il rate Compa ou Rayo, ou envoie la machine ailleurs que prévu (autre action prise au hasard)
    if (alea() < adresse) agir(f, c.action, true);
    else if (c.action.robot === "compa") agir(f, { robot: "compa", r2: c.action.r2 + 1 }, false);
    else if (c.action.robot === "rayo") agir(f, { robot: "rayo", a: c.action.a, b: { n: c.action.b.n + c.action.b.d, d: c.action.b.d } }, false);
    else { const l = actionsDe(f, c.robot); agir(f, l[Math.floor(alea() * l.length)] ?? c.action, false); }
    while (f.elan > 0 && !f.fini) { const v = robots(f).find((r) => r.agi); if (!v) break; donnerElan(f, v.id); let b = noter(f), bc: Coup | null = null; for (const k of coupsDe(f, v.type as Robot)) { const h = copie(f); jouerCoup(h, k); const s = noter(h); if (s > b) { b = s; bc = k; } } if (bc) jouerCoup(f, bc); else break; }
  }
  finirTour(f); return f;
}
export function jouerMission(e: Etat, adresse = 1, alea: () => number = Math.random, toutsOrdres = true): Etat { let f = copie(e); for (let i = 0; i < 20 && !f.fini; i++) f = jouerTour(f, adresse, alea, toutsOrdres); return f; }

/** Toutes les fins de tour possibles d'un casse-tête en un tour ; renvoie les suites gagnantes. */
export function resoudre(e: Etat, gagne: (f: Etat) => boolean, max = 1e9): { gagnants: Coup[][]; essais: number } {
  const noms = robots(e).map((r) => r.type as Robot), gagnants: Coup[][] = []; let essais = 0;
  for (const o of ordres(noms)) {
    const suivre = (f: Etat, i: number, suite: Coup[]): void => {
      if (gagnants.length >= max) return;
      if (i === o.length || f.fini) { essais++; const g = copie(f); if (!g.fini) phaseAttaques(g); if (gagne(g)) gagnants.push(suite); return; }
      for (const c of coupsDe(f, o[i]!, e.fige)) { const h = copie(f); jouerCoup(h, c); suivre(h, i + 1, [...suite, c]); }
    };
    suivre(e, 0, []);
  }
  return { gagnants, essais };
}
export { atteignables, pasDe };
