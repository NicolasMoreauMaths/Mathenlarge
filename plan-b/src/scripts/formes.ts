/** Donne une forme au plateau de chaque mission, puis vérifie qu'elle se gagne toujours aussi bien.
 *   node src/scripts/formes.ts [part i/n]  → écrit une ligne JSON par plan : { id, manche, plan }
 *  « ~ » : case hors du plateau. « T » : obstacle. Les cases déjà utilisées ne bougent pas. */
import { MISSIONS, type Mission, equipeFixe, mancheDe, monterPlan, nbManches } from "../moteur/missions.ts";
import { type Etat, type Robot, agir, finirTour, hasard, machines, proposer, robots } from "../moteur/regles.ts";
import { type Grille, FORMES, connexe } from "../moteur/formes.ts";
import { coupsMinimum, jouerMission, resoudre } from "../moteur/robot-joueur.ts";
const h = { graine: 4242 }; const al = (n: number): number => Math.floor(hasard(h) * n);
const note = (m: Mission, plan: string[]): number[] | null => {
  const k: Mission = { ...m, plan }, eq = equipeFixe(m) ?? [...new Set([...(m.force ?? []), ...(["vecto", "miro", "pivo", "compa"] as Robot[])])].slice(0, 3); const etat = (): Etat => monterPlan(k, eq);
  if (m.calme && m.objectif!.sorte === "prevoir") { const e = etat(), vus: string[] = [], types = new Set<string>(); for (let i = 0; i < 40; i++) { const q = proposer(e, vus); if (!q) return null; types.add(vus.at(-1)!); agir(e, q.a, false); if (machines(e).length !== 1 || e.fini) return null; finirTour(e); } return [types.size]; }
  if (m.calme) { const e = etat(); return [-coupsMinimum(e, 4) || -99]; }
  if (m.objectif!.tours === 1) { const l = resoudre(etat(), (f) => f.fini === "gagne" && f.reseau === f.reseauMax && robots(f).length === eq.length, 40).gagnants.length; return l ? [0] : null; }
  // Deux équipes possibles quand l'élève choisit : le plateau doit convenir aux deux
  const dispo = (["vecto", "miro", "pivo", "compa", "zoom", "rayo"] as Robot[]).slice(0, m.q <= 4 ? 4 : m.q), autres = dispo.filter((r) => !m.force?.includes(r)); const equipes = equipeFixe(m) ? [eq] : [[...(m.force ?? []), ...autres].slice(0, 3), [...(m.force ?? []), ...autres.reverse()].slice(0, 3)];
  return equipes.flatMap((q) => { const g = { graine: 7 }; let parfait = 0, ok = 0; const N = 8; for (const a of [1, .75, .5]) for (let i = 0; i < (a === 1 ? 1 : N); i++) { const f = jouerMission(monterPlan(k, q), a, () => hasard(g), q.length < 3); if (f.fini === "gagne") { if (a === 1) parfait++; else ok++; } } return [ok, parfait]; });
};
const [i0, n0] = (process.argv[2] ?? "0/1").split("/").map(Number) as [number, number]; let k = 0; const usage: Record<string, number> = {};
for (const m of MISSIONS) { if (m.casse || !m.plan || process.argv[3] && !new RegExp(process.argv[3]).test(m.id)) continue; for (let i = 0; i < nbManches(m); i++) {
  if (k++ % n0 !== i0) continue; h.graine = k * 977; const q = mancheDe(m, i), base = q.plan!, r = (base.length - 1) / 2, ref = note(q, base); if (!ref) { console.log(JSON.stringify({ id: m.id, manche: i, plan: base, forme: "inchangé" })); continue; }
  const pris = new Set((q.effondre ?? []).flat().map(([x, y]) => `${x},${y}`)); const t0 = Date.now(); let mieux: { plan: string[]; forme: string } | null = null;
  // Un ordre différent à chaque plan : les voisins ne se ressemblent pas
  const ordre = FORMES.map((f, j) => ({ f, n: (j * 7 + k * 4) % FORMES.length + 20 * (usage[f[0]] ?? 0) }));
  ordre.sort((a, b) => a.n - b.n); if (r <= 2) ordre.sort((a, b) => Number(["coins", "ile", "quai", "couloir", "escalier"].includes(b.f[0])) - Number(["coins", "ile", "quai", "couloir", "escalier"].includes(a.f[0])));
  boucle: for (const obstacles of m.calme && m.decouverte || m.id === "m2" || q.objectif!.sorte === "prevoir" ? [0] : [[2, 1, 0], [1, 2, 0], [0, 1, 2]][k % 3]!) for (const { f: [nom, dehors] } of ordre) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    if (Date.now() - t0 > 45000) break boucle; const g: Grille = base.map((l) => [...l]); let vides = 0, gene = 0;
    g.forEach((l, j) => l.forEach((c, x) => { if (!dehors((x - r) / r, (r - j) / r, a, b)) return; if (c !== "." || pris.has(`${x - r},${r - j}`)) { gene++; return; } l[x] = "~"; vides++; }));
    if (gene > 3 || vides < (r <= 2 ? 1 : 4) || vides > base.length ** 2 * .42 || !connexe(g)) continue;
    for (let o = 0, t = 0; o < obstacles && t < 60; t++) { const x = al(base.length), y = al(base.length); if (g[y]![x] !== "." || pris.has(`${x - r},${r - y}`)) continue; let seul = true; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (/[1-3TKO=]/.test(g[y + v]?.[x + u] ?? ".")) seul = false; if (!seul) continue; g[y]![x] = "T"; o++; }
    const plan = g.map((l) => l.join("")), n = note(q, plan); if (!n) continue; if (n.some((v, j) => v < ref[j]! - (m.calme || q.objectif!.tours === 1 || j % 2 ? 0 : 1))) continue; mieux = { plan, forme: nom + (obstacles ? ` +${obstacles}` : "") }; usage[nom] = (usage[nom] ?? 0) + 1; break boucle;
  }
  console.log(JSON.stringify({ id: m.id, manche: i, plan: mieux?.plan ?? base, forme: mieux?.forme ?? "inchangé", ref }));
} }
