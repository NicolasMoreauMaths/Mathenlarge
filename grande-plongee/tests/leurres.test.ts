import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { estJuste } from "../src/moteur/correction.ts";
import { Hasard } from "../src/moteur/hasard.ts";
import { chiffres, emportes, valeurs } from "../src/moteur/leurres.ts";
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const S = N.starters.flatMap((s) => s.questions), toutes = S.flatMap((b) => [b, ...(N.variantes[b.id] ? Array.from({ length: 8 }, (_, g) => ({ ...b, ...N.variantes[b.id]!(new Hasard(g + 1)) })) : [])]);
test(`${niveau} · courant : les chiffres attrapés dans l'ordre donnent la réponse, et il y en a d'autres`, () => { let n = 0; for (const q of toutes) { const c = chiffres(q); if (!c) continue; n++; assert.ok(estJuste(q, c.join("")), q.id); const e = emportes(q, new Hasard(n)); assert.ok(e.length >= 7 && new Set(e).size === e.length, q.id); for (const x of c) assert.ok(e.includes(x)); } assert.ok(n > 80, String(n)); });
test(`${niveau} · poissons : huit valeurs différentes, une seule juste`, () => { let n = 0; for (const q of toutes) for (let g = 1; g < 6; g++) { const v = valeurs(q, new Hasard(g)); if (!v) continue; n++; assert.equal(v.length, 8); assert.equal(new Set(v).size, 8); assert.equal(v.filter((x) => estJuste(q, x)).length, 1, `${q.id} ${v.join(" ")}`); } assert.ok(n > 500, String(n)); });
}
