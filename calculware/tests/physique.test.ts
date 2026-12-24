// Les objets qui ont un vrai poids : même chute partout, quelle que soit la fluidité de l'appareil.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Flat, angleOf, freeze, wake } from "../src/ui/physics/flat.ts";
import { FALL_GRAVITY, LINE, PATHS, REACH, SIZE, furnish, launch } from "../src/ui/physics/falls.ts";
import { Heap } from "../src/ui/physics/heap.ts";
import { forthTilt, sideTilt } from "../src/ui/tilt.ts";

/** Une caisse lancée de travers qui tombe, cogne et roule pendant deux secondes, à tant d'images par seconde. */
const fall = (fps: number) => {
  const flat = new Flat(22), el = null as unknown as HTMLElement;
  flat.solid({ x: 0, y: -2, w: 80, h: 4, mass: 0 });
  const a = flat.add({ x: 0, y: 5, w: 2, h: 1.5, mass: 1, angle: 0.4, el }), b = flat.add({ x: 1, y: 0.75, w: 2, h: 1.5, mass: 1, el });
  wake(a.body, 1, 3, 0, -2);
  for (let i = 0; i < 2 * fps; i++) flat.run(1 / fps, () => {});
  return { a: a.body, b: b.body, trace: [a, b].flatMap((t) => [t.was.x, t.was.y, t.was.a]) };
};

test("la même chute à 30, 60 ou 144 images par seconde", () => {
  const ref = fall(120);
  for (const fps of [30, 60, 144]) fall(fps).trace.forEach((v, i) => assert.ok(Math.abs(v - ref.trace[i]!) < 0.02, `${fps} images par seconde : ${v} au lieu de ${ref.trace[i]}`));
});

test("rien ne sort du plan de l'écran, rien ne traverse le sol, rien ne s'envole", () => {
  const { a, b } = fall(60);
  for (const x of [a, b]) {
    assert.ok(Math.abs(x.position.z) < 1e-6 && Math.abs(x.quaternion.x) < 1e-6 && Math.abs(x.quaternion.y) < 1e-6);
    assert.ok(x.position.y > 0.6 && x.position.y < 4 && Math.abs(x.position.x) < 12);
  }
  freeze(a);
  assert.ok(a.velocity.length() === 0 && Number.isFinite(angleOf(a)));
});

test("incliner l'appareil : de côté et d'avant en arrière, quel que soit le sens de l'écran", () => {
  // Tenu droit devant soi à 45°, puis le haut plonge vers le fond.
  assert.ok(forthTilt(30, 0, 0) > forthTilt(45, 0, 0));
  assert.ok(Math.abs(sideTilt(45, 0, 0)) < 1e-9);
  // Couché sur le côté, c'est l'autre axe du capteur qui sert.
  for (const [gamma, turned] of [[-45, 90], [45, 270]] as const) assert.ok(Math.abs(forthTilt(0, gamma, turned) - forthTilt(45, 0, 0)) < 1e-6);
  assert.ok(Math.abs(sideTilt(0, -45, 90)) < 1e-6);
});

test("chaque chute arrive à l'heure et à l'endroit prévus, quelle que soit la fluidité", () => {
  for (const [i, p] of PATHS.entries()) for (const fps of [30, 60, 144]) {
    const flat = new Flat(FALL_GRAVITY);
    furnish(flat);
    const b = flat.solid({ x: p.x, y: p.y, w: SIZE, h: SIZE, round: true, mass: 1, bounce: 0.95 });
    launch(b, p);
    let t = 0;
    while (b.position.y > LINE && t < 6) { flat.run(1 / fps, () => {}); t += 1 / fps; }
    assert.ok(Math.abs(t - p.sec) < 0.05, `chemin ${i} à ${fps} images par seconde : ${t.toFixed(2)} s au lieu de ${p.sec}`);
    assert.ok(Math.abs(b.position.x - p.at) < 0.25, `chemin ${i} : arrive en ${b.position.x.toFixed(2)} au lieu de ${p.at}`);
  }
});

test("deux chutes qui se suivent n'arrivent jamais sous le même panier : on peut prendre l'une et laisser l'autre", () => {
  PATHS.forEach((p, i) => assert.ok(Math.abs(p.at - PATHS[(i + 1) % PATHS.length]!.at) > REACH, `chemins ${i} et ${i + 1}`));
});

test("un tas pour le décor se pose, et un onglet resté en veille ne le fait pas exploser", () => {
  const seen = new Map<HTMLElement, { x: number; y: number }>(), heap = new Heap(24, (t, at) => seen.set(t.el, at));
  heap.flat.solid({ x: 0, y: -1, w: 20, h: 2, mass: 0 });
  for (const x of [-11, 11]) heap.flat.solid({ x, y: 5, w: 2, h: 40, mass: 0 });
  for (let i = 0; i < 6; i++) heap.add({ x: (i % 3) * 0.4, y: 2 + i * 1.6, w: 1.5, h: 1.5, round: true, mass: 1, bounce: 0.5, el: { i } as unknown as HTMLElement });
  heap.settle(3);
  heap.tick(500);
  assert.equal(seen.size, 6);
  for (const { x, y } of seen.values()) assert.ok(y > 0.6 && y < 9 && Math.abs(x) < 12, `${x} ; ${y}`);
});
