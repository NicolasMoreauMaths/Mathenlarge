import { rempli } from "../src/ui/cases.ts";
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
  assert.ok(toutes.filter((q) => /3e-(15-q3|20-q2|16-q10|27-q6|28-q5)/.test(q.id)).every((q) => q.qcm || forme(q)?.t === "coche")); assert.ok(vus.cases! > 100 && vus.coche! >= 20 && (/[56]e|1ere/.test(niveau) || vus.facteurs! >= (niveau === "2nde" ? 20 : 31)), JSON.stringify(vus));
});
test(`${niveau} · plus aucun mot, crochet ni formule à taper : il ne reste que des nombres, des fractions et des calculs avec des lettres`, () => {
  for (const q of toutes) { if (q.qcm || forme(q)) continue; const t = touches(q); assert.ok(t, q.id); for (const s of t.signes) assert.ok(/^([a-z]|[a-z]²|\/|\+|\(|\)|\( \)²)$/.test(s), `${q.id} : ${s} ${JSON.stringify(q.rep)}`); }
});
test(`${niveau} · QCM : une seule bonne réponse, des propositions toutes différentes, et tous servent`, () => {
  for (const id of Object.keys(N.choix!)) { const l = toutes.filter((q) => q.id === id); assert.ok(l.length, id); for (const q of l) { assert.ok(q.qcm, id); assert.equal(q.qcm.filter((c) => c.correct).length, 1, id); assert.equal(new Set(q.qcm.map((c) => c.text)).size, q.qcm.length); assert.ok(q.qcm.length >= 2 && q.qcm.length <= 4); } }
  for (const [id, bon] of niveau === "6e" ? [["6e-07-q4", "$>$"], ["6e-12-q7", "$=$"], ["6e-05-q8", "Des droites sécantes"]] as const : niveau === "2nde" ? [["2de-11-q8", "$\\{2\\}$"], ["2de-19-q3", "$x = 5$"], ["2de-28-q5", "$f(3) < f(-5)$"]] as const : niveau === "1ere" ? [["1ere-02-q1", "$>$"], ["1ere-23-q10", "$>$"], ["1ere-11-q2", "$x^3 - x$"], ["1ere-06-q10", "$x < 1$"]] as const : niveau === "5e" ? [["5e-07-q7", "$<$"], ["5e-08-q6", "$=$"], ["5e-05-q9", "Le disque de centre $O$"]] as const : niveau === "1erespe" ? [["1erespe-07-q2", "Aucune"], ["1erespe-18-q5", "Négatif"], ["1erespe-21-q2", "Décroissante"], ["1erespe-27-q4", "Obtus"]] as const : [[`${niveau}-04-q4`, "$<$"], [`${niveau}-11-q3`, "$D$"], [`${niveau}-22-q6`, "Vrai"], [`${niveau}-22-q7`, "Faux"], ...(niveau === "4e" ? [["4e-10-q3", "positif"], ["4e-08-q7", "$<$"]] : [["3e-24-q5", "$\\cos$"], ["3e-26-q4", "$\\sin$"], ["3e-31-q5", "$\\tan$"], ["3e-03-q2", "Non"]])] as const) assert.equal(toutes.find((q) => q.id === id)!.qcm!.find((c) => c.correct)!.text, bon, id);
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

test("6e · étiquettes de toutes sortes : crochets, angles, nombres rangés, au doigt et au clavier", () => {
  const S6 = NIVEAUX["6e"]!.starters.flatMap((s) => s.questions), Q = (i: string) => S6.find((x) => x.id === `6e-${i}`)!, ecrit = (i: string, t: string) => { const r = new Remplissage(forme(Q(i))!); for (const c of t) r.taper(c); return [r.texte(), r.complet && r.bon(Q(i))]; };
  assert.deepEqual(ecrit("06-q4", "[kl)"), ["[KL)", true]); assert.deepEqual(ecrit("06-q4", "[lk)"), ["[LK)", false]); assert.deepEqual(ecrit("08-q8", "[sr]"), ["[SR]", true]); assert.deepEqual(ecrit("04-q5", "(ef)"), ["(EF)", true]); assert.deepEqual(ecrit("04-q5", "[ef]"), ["[EF]", false]);
  assert.deepEqual(ecrit("15-q1", "boa"), ["BOA", true]); assert.deepEqual(ecrit("15-q1", "abo"), ["ABO", false]); assert.deepEqual(ecrit("02-q8", "75507570"), ["75<507<570", true]); assert.deepEqual(ecrit("17-q3", "2,032,132,3"), ["2,03<2,13<2,3", true]); assert.deepEqual(ecrit("17-q3", "2,32,032,13"), ["2,3<2,03<2,13", false]);
  assert.deepEqual(ecrit("13-q2", "4;5"), ["4;5", true]); assert.deepEqual(ecrit("32-q10", "50;30"), ["50;30", true]); assert.deepEqual(ecrit("32-q10", "30;50"), ["30;50", false]); assert.deepEqual(ecrit("06-q3", "2;3"), ["2;3", true]); assert.deepEqual(ecrit("17-q9", "4+1/2"), ["4+1/2", true]); assert.deepEqual(ecrit("07-q9", "2 3/4"), ["2+3/4", true]);
  const d = (t: string[]) => { const r = new Remplissage(forme(Q("07-q9"))!); r.remplir(t); return r.bon(Q("07-q9")); }; assert.ok(d(["2", "3", "4"])); assert.ok(d(["2", "6", "8"])); assert.ok(!d(["1", "7", "4"])); assert.ok(!d(["2", "4", "3"]));
  assert.ok(estJuste(Q("17-q5"), "5,21")); assert.ok(estJuste(Q("17-q5"), "5,299")); for (const x of ["5,2", "5,3", "5,20", "21/4", "6"]) assert.ok(!estJuste(Q("17-q5"), x), x); assert.ok(estJuste(Q("11-q5"), "630/100")); assert.ok(!estJuste(Q("11-q5"), "126/20")); assert.ok(!estJuste(Q("30-q8"), "12/30")); assert.ok(!estJuste(Q("19-q1"), "7/2")); assert.ok(estJuste(Q("02-q1"), "6/10"));
});

test("quotient et reste, aire et périmètre : les bons nombres dans les mauvaises cases, c'est faux, à tous les niveaux", () => {
  let n = 0; for (const N of Object.values(NIVEAUX)) for (const b of N.starters.flatMap((s) => s.questions)) { const q = preparer(b, 1, N, new Hasard(1), false), f = forme(q); if (f?.t !== "cases" || f.tuiles || f.n !== 2 || f.libre || q.juge || f.juste[0] === f.juste[1]) continue; const r = new Remplissage(f); r.remplir([...f.juste].reverse()); assert.ok(!r.bon(q), q.id); n++; } assert.ok(n > 25, `${n}`);
});

test("les cases à remplir : chacune se dessine une fois, et une fraction de l'énoncé n'en est pas une", () => {
  let n = 0; for (const N of Object.values(NIVEAUX)) for (const q of N.starters.flatMap((s) => s.questions)) { const f = forme(q); if (f?.t !== "cases") continue; const h = rempli(new Remplissage(f), true); for (let i = 0; i < f.n; i++) assert.equal(h.split(`data-case="${i}"`).length, 2, q.id); assert.equal(h.split("data-case=").length, f.n + 1, q.id); n++; } assert.ok(n >= 90, `${n}`);
});
for (const [niveau, min, mini] of [["2nde", 400, 200], ["1ere", 150, 50], ["1erespe", 200, 100]] as const) test(`${niveau} · cases à remplir : le bon remplissage est juste, et une seule case changée suffit à le rendre faux`, () => {
  const N = NIVEAUX[niveau]!; let n = 0, inverse = 0;
  for (const s of N.starters) for (const b of s.questions) for (let g = 0; g < 12; g++) {
    const q = g ? preparer(b, s.n, N, new Hasard(g * 97), true) : b, f = forme(q); if (!q.modele || f?.t !== "cases") continue; n++;
    const essai = (l: string[]) => { const r = new Remplissage(f); r.remplir(l); return r.complet && r.bon(q); }; assert.ok(essai(f.juste), `${q.id} ${f.juste}`);
    f.juste.forEach((x, i) => { const autre = f.tuiles ? f.tuiles.find((t) => t !== x)! : String(Number(x.replace(",", ".")) + 1).replace(".", ","); assert.ok(!essai(f.juste.map((y, j) => (j === i ? autre : y))), `${q.id} ${f.juste} case ${i} : ${autre}`); });
    if (f.juste.length === 2 && f.juste[0] !== f.juste[1]) { inverse++; assert.equal(essai([...f.juste].reverse()), !!f.libre, `${q.id} à l'envers`); }
  }
  assert.ok(n > min && inverse > mini, `${n} ${inverse}`);
});
