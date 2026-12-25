import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { estJuste } from "../src/moteur/correction.ts";
import { forme, Remplissage } from "../src/moteur/forme.ts";
import { Hasard } from "../src/moteur/hasard.ts";
import { preparer } from "../src/moteur/questions.ts";
import { touches } from "../src/ui/ecriture.ts";
const S = NIVEAUX["3e"]!.starters.flatMap((s) => s.questions);
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const toutes = N.starters.flatMap((s) => s.questions).flatMap((b) => Array.from({ length: 10 }, (_, g) => preparer(b, 1, N, new Hasard(g + 1), g > 0)));
test(`${niveau} · chaque forme de réponse, bien remplie, est juste, et chaque question a la sienne`, () => {
  const vus: Record<string, number> = {}; for (const q of toutes) { const f = forme(q); if (!f) continue; const r = new Remplissage(f); assert.ok(!r.complet, q.id); r.remplir(f.juste); assert.ok(r.complet, q.id); assert.ok(r.bon(q), `${q.id} ${r.texte()} ${JSON.stringify(q.rep)}`); vus[f.t] = (vus[f.t] ?? 0) + 1; }
  assert.ok(toutes.filter((q) => /3e-(15-q3|20-q2|16-q10|27-q6|28-q5)/.test(q.id)).every((q) => q.qcm || forme(q)?.t === "coche")); assert.ok(vus.cases! > 100 && vus.coche! >= 20 && (niveau === "5e" || vus.facteurs! > 30), JSON.stringify(vus));
});
test(`${niveau} · plus aucun mot, crochet ni formule à taper : il ne reste que des nombres, des fractions et des calculs avec des lettres`, () => {
  for (const q of toutes) { if (q.qcm || forme(q)) continue; const t = touches(q); assert.ok(t, q.id); for (const s of t.signes) assert.ok(/^([a-z]|[a-z]²|\/|\+|\(|\)|\( \)²)$/.test(s), `${q.id} : ${s} ${JSON.stringify(q.rep)}`); }
});
test(`${niveau} · QCM : une seule bonne réponse, des propositions toutes différentes, et tous servent`, () => {
  for (const id of Object.keys(N.choix!)) { const l = toutes.filter((q) => q.id === id); assert.ok(l.length, id); for (const q of l) { assert.ok(q.qcm, id); assert.equal(q.qcm.filter((c) => c.correct).length, 1, id); assert.equal(new Set(q.qcm.map((c) => c.text)).size, q.qcm.length); assert.ok(q.qcm.length >= 2 && q.qcm.length <= 4); } }
  for (const [id, bon] of niveau === "5e" ? [["5e-07-q7", "$<$"], ["5e-08-q6", "$=$"], ["5e-05-q9", "Le disque de centre $O$"]] as const : [[`${niveau}-04-q4`, "$<$"], [`${niveau}-11-q3`, "$D$"], [`${niveau}-22-q6`, "Vrai"], [`${niveau}-22-q7`, "Faux"], ...(niveau === "4e" ? [["4e-10-q3", "positif"], ["4e-08-q7", "$<$"]] : [["3e-24-q5", "$\\cos$"], ["3e-26-q4", "$\\sin$"], ["3e-31-q5", "$\\tan$"], ["3e-03-q2", "Non"]])] as const) assert.equal(toutes.find((q) => q.id === id)!.qcm!.find((c) => c.correct)!.text, bon, id);
});
}
test("cases : se corriger, changer de case, négatifs et virgules", () => {
  const q = S.find((x) => x.id === "3e-11-q9")!, r = new Remplissage(forme(q)!); for (const c of "-0,5;-1,5") r.taper(c); assert.equal(r.texte(), "(-0,5;-1,5)"); r.effacer(); r.effacer(); r.effacer(); r.effacer(); r.effacer(); assert.equal(r.ici, 0); r.taper("-"); assert.deepEqual(r.v, ["0,5", ""]); assert.ok(!r.complet);
  const h = new Remplissage(forme(S.find((x) => x.id === "3e-03-q6")!)!); for (const c of "2h22") h.taper(c); assert.equal(h.texte(), "2h22"); assert.equal(h.suivant(), false);
  const p = new Remplissage(forme(S.find((x) => x.id === "3e-13-q4")!)!); for (const c of "-3-") p.taper(c); assert.equal(p.texte(), "10^3");
});
test("étiquettes : on les pose, on les reprend, on les tape aussi au clavier", () => {
  const q = S.find((x) => x.id === "3e-12-q7")!, r = new Remplissage(forme(q)!); r.poser("AB"); r.poser("BC"); r.poser("AC"); assert.ok(r.complet); assert.ok(!estJuste(q, r.texte())); r.poser("AB"); r.poser("BC"); assert.deepEqual(r.v, ["", "", "AC"]); r.viser(0); for (const c of "cbab") r.taper(c); assert.ok(estJuste(q, r.texte()), r.texte()); r.effacer(); assert.ok(!r.complet);
});
test("équation x² = 25 : il faut les deux solutions, et elles seules", () => {
  const q = S.find((x) => x.id === "3e-15-q3")!, r = new Remplissage(forme(q)!); r.cocher("5"); assert.ok(!r.bon(q)); r.cocher("-5"); assert.ok(r.bon(q)); r.cocher("25"); assert.ok(!r.bon(q));
});
