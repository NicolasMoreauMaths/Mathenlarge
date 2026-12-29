import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { Plongee, ZONES, themesFaibles, type Connu, type Reglage } from "../src/moteur/plongee.ts";
import { Carnet, neuve } from "../src/moteur/sauvegarde.ts";
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const regl = (p: Partial<Reglage> = {}): Reglage => ({ niveau: N, starters: [1, 2, 3], air: 5, aides: 3, graine: 7, connus: {}, creatures: [], ...p });
const dans = (p: Plongee): boolean => p.phase === "rencontre";
function jouer(p: Plongee, juste: () => boolean, stop = 99) { const vues: string[] = []; let g = 0; while (p.phase !== "fin" && g++ < 300) { if (p.phase === "choix") { if (p.fait >= stop) { p.remonter(); continue; } p.choisir(p.h.entier(0, p.choix.length - 1)); } else { if (p.phase === "rencontre") vues.push(p.question!.id); p.repondre(juste()); } } assert.ok(g < 300); return vues; }

test(`${niveau} · toute plongée va jusqu'au bout, sans répéter une question, quel que soit le choix de Starters`, () => {
  for (let g = 1; g < 250; g++) { const starters = [...new Set([1 + (g % 32), 1 + ((g * 7) % 32), 1 + ((g * 13) % 32)])].slice(0, 1 + (g % 3)); const p = new Plongee(regl({ graine: g, starters })); const v = jouer(p, () => true);
    assert.equal(new Set(v).size, v.length); assert.ok(v.every((id) => starters.some((s) => id.startsWith(`${niveau.replace("nde", "de")}-${String(s).padStart(2, "0")}-`)))); assert.equal(p.fait, p.total, `graine ${g}`); assert.equal(p.profondeur, 6000); assert.ok(v.length >= 8); }
});
test(`${niveau} · deux passages au choix, une surprise en chemin, un gardien au bout de chaque zone`, () => { for (let g = 1; g < 80; g++) { const p = new Plongee(regl({ graine: g, starters: [g % 32 + 1] })); while (p.phase === "choix") { assert.equal(p.choix.length, p.estGardien(p.fait) || p.surprise() ? 1 : 2); if (p.estGardien(p.fait)) assert.equal(p.choix[0]!.genre, "gardien"); p.choisir(0); while (dans(p)) p.repondre(true); } } });
test(`${niveau} · plus on descend, plus les trésors valent`, () => { const p = new Plongee(regl()), v: number[] = []; while (p.phase === "choix") { const z = p.zone; v[z] = Math.max(v[z] ?? 0, p.choisir(0).valeur); while (dans(p)) p.repondre(true); } assert.deepEqual([...v].sort((a, b) => a - b), v); assert.equal(ZONES.length, 4); });
test(`${niveau} · une erreur coûte une bulle ; sans air, remontée d'urgence avec la moitié du butin`, () => {
  const p = new Plongee(regl()); p.choisir(0); while (dans(p)) p.repondre(true); const b = p.butin; assert.ok(b > 0); let n = 0; while (!p.urgence) { if (p.phase === "choix") p.choisir(0); const a = p.air, v = p.repondre(false); if (!v.urgence) assert.ok(v.air >= a - 1); n++; }
  assert.ok(n >= 5); assert.equal(p.air, 0); assert.equal(p.butin, Math.ceil(b / 2)); assert.equal(p.phase, "remontee"); assert.equal(p.perdues.length, n);
});
test(`${niveau} · à la remontée, les questions ratées reviennent et rendent leur trésor ; rien à perdre`, () => {
  const p = new Plongee(regl({ graine: 3 })); p.choisir(0); p.repondre(false); while (dans(p)) p.repondre(true); const b = p.butin, d = p.perdues[0]!; p.remonter(); assert.equal(p.phase, "remontee"); assert.equal(p.question!.id, d.question.id); const v = p.repondre(true); assert.equal(v.gagne, d.valeur); assert.equal(p.butin, b + d.valeur); assert.equal(p.phase, "fin");
  const q = new Plongee(regl({ graine: 4 })); q.choisir(0); q.repondre(false); while (dans(q)) q.repondre(true); const c = q.butin; q.remonter(); q.repondre(false); assert.equal(q.butin, c); assert.equal(q.phase, "fin");
});
test(`${niveau} · remonter sans erreur ramène tout`, () => { const p = new Plongee(regl()); jouer(p, () => true, 3); assert.equal(p.fait, 3); assert.equal(p.phase, "fin"); assert.ok(p.butin >= 30); });
test(`${niveau} · une question déjà travaillée revient avec d'autres nombres`, () => {
  const connus: Record<string, Connu> = {}; for (const s of N.starters) for (const q of s.questions) connus[q.id] = { essais: 2, reussites: 2, vu: 1 };
  const p = new Plongee(regl({ connus, starters: [6] })); let v = 0, n = 0; while (p.phase === "choix") { p.choisir(0); while (dans(p)) { const q = p.question!; if (N.variantes[q.id]) { assert.ok(q.variante); v++; } n++; p.repondre(true); } } assert.ok(v >= 3, `${v}/${n}`);
});
test(`${niveau} · les thèmes fragiles sont reconnus et paient mieux`, () => {
  const connus = Object.fromEntries(N.starters.flatMap((s) => s.questions).filter((q) => q.t === "Fractions").map((q) => [q.id, { essais: 2, reussites: 0, vu: 1 }])); assert.ok(themesFaibles(N, connus).has("Fractions"));
  let filon = 0; for (let g = 1; g < 30; g++) { const p = new Plongee(regl({ graine: g, connus, starters: [niveau === "5e" ? 7 : niveau === "1erespe" ? 1 : 4] })); for (const r of p.choix) if (r.filon) { filon++; assert.ok(r.valeur >= 15); } } assert.ok(filon > 10);
});
test(`${niveau} · les rencontres sont variées`, () => { const c: Record<string, number> = {}; for (let g = 1; g < 120; g++) { const p = new Plongee(regl({ graine: g, starters: [g % 30 + 1, g % 30 + 2, g % 30 + 3] })); while (p.phase === "choix") { const r = p.choisir(g % p.choix.length); c[r.genre] = (c[r.genre] ?? 0) + 1; while (dans(p)) p.repondre(true); } } for (const g of ["coffre", "creature", "epave", "regle", "pince", "courant", "photo", "gardien"]) assert.ok(c[g]! > 30, `${g} : ${c[g]}`); assert.ok(c.bulles! > 5); });
test(`${niveau} · jamais deux fois de suite la même façon de répondre, ou presque, et cinq ou six différentes au moins dans une grande plongée`, () => { let suite = 0, total = 0; for (let g = 1; g < 60; g++) { const p = new Plongee(regl({ graine: g, starters: [1, 2, 3, 4, 5, 6] })); let avant = ""; const vus = new Set<string>(); while (p.phase === "choix") { const r = p.choisir(0); total++; if (r.genre === avant) suite++; avant = r.genre; vus.add(r.genre); while (dans(p)) p.repondre(true); } assert.ok(vus.size >= (niveau === "5e" ? 5 : 6), `${g} : ${[...vus].join(" ")}`); } assert.ok(suite / total < .08, `${suite}/${total}`); });
test(`${niveau} · un choc en route coûte des perles, jamais plus qu'on n'en a, et pas d'air`, () => { const p = new Plongee(regl()); p.ramasser(2); assert.equal(p.heurter(3), 2); assert.equal(p.butin, 0); assert.equal(p.air, 5); });
test(`${niveau} · coup de pouce : compté, et refusé s'il n'y en a pas`, () => { const p = new Plongee(regl({ aides: 1 })); p.choisir(0); const q = p.question!; if (q.aide) { assert.ok(p.aider()); assert.ok(!p.aider()); } else assert.ok(!p.aider()); });
test(`${niveau} · carnet : même endroit que la page de révisions, sans abîmer ses données`, () => {
  const m = new Map([["starterProgress_v1", JSON.stringify({ xp: 40, dailyStreak: 2, questionStats: { "3e-01-q1": { attempts: 1, correct: 0, lastSeen: 5 } } })]]), ou = { getItem: (c: string) => m.get(c) ?? null, setItem: (c: string, v: string) => void m.set(c, v) }, c = new Carnet(ou);
  c.noter("3e-01-q1", true, 9); const s = JSON.parse(m.get("starterProgress_v1")!); assert.equal(s.xp, 40); assert.deepEqual(s.questionStats["3e-01-q1"], { attempts: 2, correct: 1, lastSeen: 9 });
  c.partie.perles = 160; assert.ok(c.acheter("air")); assert.ok(!c.acheter("air")); assert.equal(new Carnet(ou).partie.ameliorations.air, 1); assert.ok(!c.peindre("marine")); assert.ok(c.peindre("jaune"));
  assert.deepEqual(new Carnet({ getItem: () => "{abîmé", setItem: () => { throw new Error("plein"); } }).partie, neuve());
});
}
