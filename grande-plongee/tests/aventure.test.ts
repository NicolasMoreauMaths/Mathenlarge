import { test } from "node:test";
import assert from "node:assert/strict";
import { GARDIENS } from "../src/contenu/gardiens.ts";
import { JOURNAL, pageTrouvee } from "../src/contenu/journal.ts";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { Hasard } from "../src/moteur/hasard.ts";
import { tirer, type Possibles } from "../src/moteur/missions.ts";
import { Plongee, type Reglage } from "../src/moteur/plongee.ts";
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const regl = (p: Partial<Reglage> = {}): Reglage => ({ niveau: N, starters: [1, 2, 3, 4], air: 5, aides: 3, graine: 7, connus: {}, creatures: [], ...p }), dans = (p: Plongee): boolean => p.phase === "rencontre";
test(`${niveau} · un gardien au bout de chaque zone, seul sur le chemin, quelle que soit la taille de la plongée`, () => {
  assert.equal(GARDIENS.length, 4); for (const n of [1, 2, 3, 5, 32]) for (let g = 1; g < 40; g++) { const p = new Plongee(regl({ graine: g, starters: Array.from({ length: n }, (_, i) => (g + i) % 32 + 1) })), z: number[] = [];
    while (p.phase === "choix") { const fin = p.estGardien(p.fait); assert.equal(p.choix.length, fin || p.surprise() ? 1 : 2, `${n} ${g} ${p.fait}`); assert.equal(p.choix[0]!.genre === "gardien", fin); if (fin) { assert.ok(p.choix[0]!.questions.length >= 1); z.push(p.choix[0]!.zone); } p.choisir(0); while (dans(p)) p.repondre(true); } assert.deepEqual(z, [0, 1, 2, 3]); assert.deepEqual(p.vaincus, [0, 1, 2, 3]); }
});
test(`${niveau} · un gardien ne recule que si l'on réussit plus de la moitié de ses questions`, () => { const p = new Plongee(regl({ air: 40 })); while (!p.estGardien(p.fait)) { p.choisir(0); while (p.phase === "rencontre") p.repondre(true); } p.choisir(0); while (p.phase === "rencontre") p.repondre(false); assert.deepEqual(p.vaincus, []); assert.equal(p.zone, 1); });
test(`${niveau} · journal : une page à la fois, et la dernière seulement au fond quand on a lu les autres`, () => {
  const d = JOURNAL.length - 1; assert.equal(pageTrouvee(0, false), 0); assert.equal(pageTrouvee(3, true), 3); assert.equal(pageTrouvee(d, false), undefined); assert.equal(pageTrouvee(d, true), d); assert.equal(pageTrouvee(d + 1, true), undefined);
  for (const p of JOURNAL) for (const t of p.texte) assert.ok(t.length < 290, t);
});
test(`${niveau} · missions : faisables, variées, payées une seule fois`, () => {
  const vues = new Set<string>(); let finies = 0, total = 0;
  for (let g = 1; g < 400; g++) { const p = new Plongee(regl({ graine: g, starters: [g % 32 + 1, (g + 5) % 32 + 1, (g + 11) % 32 + 1] })); let payees = 0;
    while (p.phase === "choix") { const m = p.donnerMission(); if (m) { total++; vues.add(m.sorte); assert.ok(m.prime > 0 && m.texte && m.court.length < 46, m.court); } const s = p.mission?.sorte, i = Math.max(0, p.choix.findIndex((c) => c.genre === s)); p.choisir(i); for (let k = 0; k < 9; k++) p.ramasser(); while (dans(p)) p.repondre(true); while (p.annonce()) payees++; }
    while (p.annonce()) payees++; assert.equal(payees, p.missionsReussies.length); finies += payees; }
  assert.ok(vues.size >= 8, [...vues].join(" ")); assert.ok(finies / total > .75, `${finies}/${total}`);
});
test(`${niveau} · mission « remonte avec » : comptée à la surface, jamais après une remontée d'urgence`, () => {
  const P: Possibles = { zone: 0, valeur: 10, restantes: 2, parZone: 5, pinces: 0, epaves: false, record: 0, butin: 0, deja: ["perles", "gardien"] }, m = tirer(P, new Hasard(1))!; assert.equal(m.sorte, "butin");
  const p = new Plongee(regl()); p.mission = { ...m, but: 20 }; p.butin = 30; p.remonter(); assert.equal(p.phase, "fin"); assert.equal(p.butin, 30 + m.prime); assert.equal(p.annonce()?.sorte, "butin");
  const q = new Plongee(regl({ air: 1 })); q.mission = { ...m, but: 20 }; q.butin = 100; q.choisir(0); q.repondre(false); while (q.phase === "remontee") q.repondre(true); assert.equal(q.missionsReussies.length, 0);
});
}
