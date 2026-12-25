// Des objets qui ont un vrai poids, dessinés à plat. cannon-es calcule en 3D : on lui interdit
// simplement de quitter le plan de l'écran. Le monde a la même taille et avance du même pas sur tous
// les appareils ; seul l'affichage s'adapte. La physique montre, elle ne juge jamais : c'est le geste
// du joueur qui décide de la réponse, un rebond malchanceux n'y change rien.

import { Body, Box, GSSolver, Material, Sphere, Vec3, World } from "cannon-es";

/** Pas de temps fixe, en secondes. */
export const STEP = 1 / 120;
/** Épaisseur des objets dans le sens que l'on ne voit pas. */
const DEPTH = 1;

export type Thing = {
  body: Body; el: HTMLElement; w: number; h: number;
  /** Place au pas d'avant : l'image se dessine entre les deux. */
  was: { x: number; y: number; a: number };
  /** Décalage et déformation purement visuels. */
  dx: number; dy: number; sx: number; sy: number;
  /** Ce qui tourne quand l'objet roule : le dessin seul, pour que son étiquette reste droite. */
  spins?: HTMLElement;
};
export type Make = { x: number; y: number; w: number; h: number; round?: boolean; mass: number; el: HTMLElement; bounce?: number; angle?: number };

/** Angle d'un corps dans le plan de l'écran. */
export const angleOf = (b: Body): number => 2 * Math.atan2(b.quaternion.z, b.quaternion.w);
export const turn = (b: Body, a: number): void => { b.quaternion.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); };

export class Flat {
  readonly world = new World();
  readonly things: Thing[] = [];
  #rest = 0;

  constructor(gravity: number) {
    this.world.gravity.set(0, -gravity, 0);
    (this.world.solver as GSSolver).iterations = 14;
    this.world.defaultContactMaterial.friction = 0.45;
    this.world.defaultContactMaterial.restitution = 0.18;
    this.world.defaultContactMaterial.contactEquationStiffness = 5e7;
  }
  add(m: Make): Thing {
    const body = this.solid(m), t = { body, el: m.el, w: m.w, h: m.h, was: { x: m.x, y: m.y, a: m.angle ?? 0 }, dx: 0, dy: 0, sx: 1, sy: 1 };
    this.things.push(t);
    return t;
  }
  /** Un corps sans dessin : sol, mur, étagère. */
  solid(m: Omit<Make, "el">): Body {
    const material = new Material(), body = new Body({ mass: m.mass, position: new Vec3(m.x, m.y, 0), shape: m.round ? new Sphere(m.w / 2) : new Box(new Vec3(m.w / 2, m.h / 2, DEPTH)), linearFactor: new Vec3(1, 1, 0), angularFactor: new Vec3(0, 0, 1), linearDamping: 0.02, angularDamping: 0.12, material });
    if (m.angle) turn(body, m.angle);
    if (m.bounce !== undefined) { material.restitution = m.bounce; material.friction = -1; }
    this.world.addBody(body);
    return body;
  }
  drop(t: Thing): void { this.world.removeBody(t.body); t.el.remove(); this.things.splice(this.things.indexOf(t), 1); }
  /** Avance d'autant de pas entiers que possible. each : ce que le geste fait à chaque pas. */
  run(dt: number, each: (dt: number) => void): void {
    this.#rest += dt;
    while (this.#rest >= STEP) {
      this.#rest -= STEP;
      for (const { body: b, was } of this.things) { was.x = b.position.x; was.y = b.position.y; was.a = angleOf(b); }
      each(STEP);
      this.world.step(STEP);
    }
  }
  /** Où dessiner un objet, entre le dernier pas et le précédent. */
  at(t: Thing): { x: number; y: number; a: number } {
    const k = this.#rest / STEP, { position: p } = t.body, a = angleOf(t.body);
    let da = a - t.was.a;
    if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
    return { x: t.was.x + (p.x - t.was.x) * k, y: t.was.y + (p.y - t.was.y) * k, a: t.was.a + da * k };
  }
}

/** Un objet immobile prend son poids, avec l'élan qu'on lui donne. */
export function wake(b: Body, mass: number, vx = 0, vy = 0, spin = 0): void {
  b.type = Body.DYNAMIC; b.mass = mass; b.updateMassProperties(); b.wakeUp();
  b.velocity.set(vx, vy, 0); b.angularVelocity.set(0, 0, spin);
}
/** Un objet se fige là où il est. */
export function freeze(b: Body): void {
  b.type = Body.STATIC; b.mass = 0; b.updateMassProperties(); b.velocity.setZero(); b.angularVelocity.setZero();
}

/** Force d'un choc, en unités par seconde. */
export const onHit = (b: Body, f: (other: Body, force: number) => void): void => {
  b.addEventListener("collide", (e: { body: Body; contact: { getImpactVelocityAlongNormal: () => number } }) => f(e.body, Math.abs(e.contact.getImpactVelocityAlongNormal())));
};
