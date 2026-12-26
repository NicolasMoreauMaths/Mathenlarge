import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { estJuste } from "../src/moteur/correction.ts";
import { Hasard } from "../src/moteur/hasard.ts";
import { disperser, morceler } from "../src/moteur/pince.ts";
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const S = N.starters.flatMap((s) => s.questions), Q = (i: string) => S.find((q) => q.id === i)!;
test(`${niveau} · pince : les bons morceaux font la réponse, avec les nombres d'origine comme avec les variantes`, () => {
  let n = 0; for (const b of S) { const l = [b, ...(N.variantes[b.id] ? Array.from({ length: 25 }, (_, g) => ({ ...b, ...N.variantes[b.id]!(new Hasard(g + 1)) })) : [])]; if (!morceler(b)) continue; n++;
    for (const q of l) { const k = morceler(q); if (!k) continue; assert.ok(estJuste(q, k.bons.join("")), `${b.id} ${k.bons.join(" ")}`); assert.ok(k.pieges.length >= 2 && k.bons.length + k.pieges.length <= 12, b.id); assert.equal(disperser(q, new Hasard(2)).length, k.bons.length + k.pieges.length); } } assert.ok(n >= ({ "3e": 35, "4e": 30, "6e": 14 }[niveau] ?? 15), `${n} questions à la pince`);
});
test(`${niveau} · pince : un piège à la place d'un bon morceau, ou un morceau oublié, donne une réponse fausse`, () => {
  for (const q of S) { const k = morceler(q); if (!k) continue; k.bons.forEach((bon, i) => { for (const p of [...k.pieges, ""]) if (p !== bon) { const s = [...k.bons.slice(0, i), p, ...k.bons.slice(i + 1)].join(""); assert.ok(!estJuste(q, s), `${q.id} accepte ${s}`); } }); }
});
test(`${niveau} · facteurs premiers : on recalcule le produit`, () => {
  if (!/[56]e|2nde|1ere/.test(niveau)) for (const s of ["2²×3", "2^2x3", "2×2×3", "3×2²", "12=2²×3"]) assert.ok(estJuste(Q(`${niveau}-30-q1`), s), s); if (!/[56]e|2nde|1ere/.test(niveau)) for (const s of ["4×3", "2×3", "2²×3²", "12"]) assert.ok(!estJuste(Q(`${niveau}-30-q1`), s), s);
  if (niveau === "2nde") for (const s of ["2²×3×5", "5×3×2×2"]) assert.ok(estJuste(Q("2de-02-q9"), s) && !estJuste(Q("2de-02-q9"), "4×3×5"), s);
  if (/[56]e|2nde|1ere/.test(niveau)) return;
  assert.ok(!estJuste(Q(`${niveau}-20-q4`), "2×3")); assert.ok(!estJuste(Q(`${niveau}-20-q4`), "2²×3")); assert.ok(estJuste(Q(`${niveau}-20-q4`), "3²×2²"));
  for (const q of S) if (/facteurs premiers/i.test(q.e)) for (const r of q.rep ?? []) assert.ok(estJuste(q, r) || /^\d+$/.test(r), `${q.id} ${r}`);
});
}
