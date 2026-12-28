/** Donne une forme aux casse-tête en un tour. On garde la forme seulement s'il reste au moins une solution, sans en ajouter.
 *   node src/scripts/formes-casses.ts i/n [clé,clé…] > fichier : une ligne { cle, vide } par casse-tête */
import donnees from "../moteur/casse-tete.json" with { type: "json" };
import { type CasseTete, monterCasseTete, reussi } from "../moteur/casse-tete.ts";
import { casesVisees, hasard, machines } from "../moteur/regles.ts";
import { resoudre } from "../moteur/robot-joueur.ts";
import { apresAttaques } from "../moteur/casse-tete.ts";
const d = donnees as unknown as Record<string, Record<string, CasseTete>>, [i0, n0] = (process.argv[2] ?? "0/1").split("/").map(Number) as [number, number]; const tous: [string, CasseTete][] = []; for (const [g, l] of Object.entries(d)) for (const [k, c] of Object.entries(l)) tous.push([`${g}/${k}`, c]);
const seuls = process.argv[3]?.split(",");
const F: ((x: number, y: number, a: number, b: number) => boolean)[] = [(x, y) => Math.abs(x) + Math.abs(y) > 1.4, (x, y, a, b) => x * a > .1 && y * b > .1, (x, y, a) => x * a > .3 && y > .3 || x * a < -.3 && y < -.3, (x, y) => Math.abs(x) > .6 && Math.abs(y) < .4, (x, y) => Math.abs(y) > .6 && Math.abs(x) < .4, (_x, y, a) => y * a > .6, (x, _y, a) => x * a > .6, (x, y, a, b) => x * a + y * b > .9, (x, y) => Math.abs(x) > .6 && Math.abs(y) > .6, (x, y, a) => y * a > .25 && Math.abs(x) < .4];
tous.forEach(([cle, c], q) => {
  if (q % n0 !== i0 || seuls && !seuls.includes(cle)) return; const h = { graine: q * 31 + 5 }, pris = new Set<string>(); const e = monterCasseTete({ ...c, vide: [], tours: [] }); for (const u of e.unites) pris.add(`${u.x},${u.y}`); for (const t of e.trous) pris.add(`${t.x},${t.y}`); for (const m of machines(e)) for (const v of casesVisees(e, m)) pris.add(`${v.x},${v.y}`);
  const compte = (k: CasseTete): number => resoudre(monterCasseTete(k), (f) => reussi(k, apresAttaques(f))).gagnants.length; const avant = compte({ ...c, vide: [], tours: [] }); const debut = Math.floor(hasard(h) * F.length); const t0 = Date.now();
  for (let i = 0; i < F.length; i++) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { if (Date.now() - t0 > 6000) { console.log(JSON.stringify({ cle, vide: [] })); return; }
    const f = F[(debut + i) % F.length]!, vide: [number, number][] = []; let gene = 0; for (let x = -c.r; x <= c.r; x++) for (let y = -c.r; y <= c.r; y++) if (f(x / c.r, y / c.r, a, b)) { if (pris.has(`${x},${y}`)) gene++; else vide.push([x, y]); }
    if (gene > 2 || vide.length < 4) continue; const reste = new Set<string>(); for (let x = -c.r; x <= c.r; x++) for (let y = -c.r; y <= c.r; y++) if (!vide.some((v) => v[0] === x && v[1] === y)) reste.add(`${x},${y}`); const pile = [[...reste][0]!]; reste.delete(pile[0]!); while (pile.length) { const [x, y] = pile.pop()!.split(",").map(Number) as [number, number]; for (const k of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]) if (reste.delete(k)) pile.push(k); } if (reste.size) continue;
    const k = { ...c, vide, tours: [] }, n = compte(k); if (n > 0 && n <= avant) { console.log(JSON.stringify({ cle, vide, avant, n })); return; } }
  console.log(JSON.stringify({ cle, vide: [] }));
});
