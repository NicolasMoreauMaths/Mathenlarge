import assert from "node:assert/strict";
import { test } from "node:test";
import { generateur } from "../src/engine/hasard.ts";
import { M, contenu } from "./aides.ts";

test("chaque question a quatre réponses différentes, dont la bonne", () => {
  const rng = generateur(11);
  for (const q of contenu.questions) for (let i = 0; i < 600; i++) {
    const x = M.questionLibre(q.id, rng, null);
    assert.equal(new Set(x.choix).size, 4, x.enonce);
    assert.ok(x.bonne >= 0 && x.bonne < 4, x.enonce);
    assert.doesNotMatch(x.enonce + x.explication + x.choix, /undefined|NaN|\{|\}/);
  }
});
test("une seule bonne réponse (vérifié en refaisant le calcul)", () => {
  const rng = generateur(12), n = (s: string) => +s.replace(/\s/g, "");
  const regles: Record<string, (e: string) => ((c: string) => boolean) | null> = {
    critere2: (e) => { const m = e.match(/divisible par (\d+)/); return m && ((c) => n(c) % +m[1]! === 0); },
    carre: (e) => (/est un carré parfait/.test(e) ? (c) => Number.isInteger(Math.sqrt(n(c))) : null),
    critere: (e) => { const m = e.match(/divisible par (\d+)/); return m && ((c) => n(c) % +m[1]! === 0); },
    premier: (e) => (/est premier/.test(e) && !/n'est pas/.test(e) ? (c) => { const x = n(c); let d = 0; for (let i = 1; i <= x; i++) if (x % i === 0) d++; return d === 2; } : null),
  };
  for (const [id, regle] of Object.entries(regles)) {
    let essais = 0;
    for (let i = 0; i < 800; i++) {
      const x = M.questionLibre(id, rng, null), juste = regle(x.enonce);
      if (!juste) continue;
      essais++;
      assert.deepEqual(x.choix.map((c, k) => (juste(c) ? k : -1)).filter((k) => k >= 0), [x.bonne], `${x.enonce} ${x.choix}`);
    }
    assert.ok(essais > 100, `${id} : l'énoncé a changé, ce test ne vérifie plus rien`);
  }
});
test("on ne pose que des notions de la classe choisie ou d'avant", () => {
  const rang = (c: string) => contenu.programme.classes.findIndex((x) => x.id === c);
  for (const c of contenu.programme.classes) for (const x of M.notionsDe(c.id)) assert.ok(rang(x.classe) <= rang(c.id), `${x.id} en ${c.id}`);
});
