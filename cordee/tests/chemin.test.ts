import assert from "node:assert/strict";
import { test } from "node:test";
import { chargerContenu } from "../src/content/load-node.ts";
import { tracer } from "../src/ui/chemin.ts";

const { decors, reglages } = chargerContenu(), nb = reglages.parcours.etapes.length;

for (const scene of decors.scenes) test(`sentier « ${scene.id} » : on part de la vallée, on finit au sommet, on ne s'arrête jamais en l'air`, () => {
  const s = tracer(scene), pres = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
  const depart = s.lieu(0), cime = s.lieu(s.longueur), fin = scene.chemin[scene.chemin.length - 1]!;
  pres(depart.x, scene.chemin[0]!.x); pres(depart.y, scene.chemin[0]!.y); pres(cime.x, fin.x); pres(cime.y, fin.y);
  // les arrêts entre deux étapes tombent sur les camps, dans l'ordre
  scene.chemin.filter((p) => p.camp).forEach((camp, i) => { const l = s.lieu(s.distance((i + 1) / nb)); pres(l.x, camp.x); pres(l.y, camp.y); });
  for (let d = -s.avant; d <= s.longueur; d += 3) {
    const a = s.arret(d), l = s.lieu(a);
    assert.ok(a <= d && (l.allure !== "saut" || l.part === 1), `arrêt en l'air à ${d}`);
  }
});
