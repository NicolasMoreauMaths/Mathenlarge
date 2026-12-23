import * as THREE from "three";
import { REPRISES, boite } from "./plan.ts";
import type { Boite } from "./plan.ts";
import type { Lieu } from "./monde/lieu.ts";
import type { Avatar } from "./monde/modeles.ts";
import { borne } from "./monde/outils.ts";

const LARGEUR = .5, TAILLE = 1.45, VITESSE = 4.1, COURSE = 5.8, SAUT = 5.7, PESANTEUR = 15;
const touche = (a: Boite, b: Boite) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0 && a.z0 < b.z1 && a.z1 > b.z0;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** L'avatar vu de dos, comme dans les jeux en blocs : il marche, saute, bute sur les murs, monte seul les petites marches. */
export class Joueur {
  readonly p = new THREE.Vector3(0, 0, 4.6); readonly v = new THREE.Vector3(); cap = Math.PI; auSol = true; avatar!: Avatar; reprise = 0; chutes = 0;
  /** La caméra tourne autour de l'avatar. */
  regard = { cap: 0, haut: .22, recul: 3.9, libre: 0 }; distance = 0; sauts = 0; private pas = 0; private lieu: Lieu; private recul = 3.9; quand: { pas?: () => void; saut?: () => void; chute?: () => void } = {};
  constructor(lieu: Lieu) { this.lieu = lieu; }
  placer(x: number, z: number, cap = 0, y = 0): void { this.p.set(x, y, z); this.v.set(0, 0, 0); this.regard.cap = cap; this.regard.haut = .22; this.cap = cap + Math.PI; this.auSol = true; }
  private corps = (x = this.p.x, y = this.p.y, z = this.p.z) => boite(x, y + .01, z, LARGEUR, TAILLE, LARGEUR);
  private libre(b: Boite): Boite | null { for (const s of this.lieu.solides) if (touche(b, s)) return s; return null; }
  /** Petits pas de calcul : les sauts sont les mêmes sur un appareil lent et sur un appareil rapide. */
  bouger(dt: number, ix: number, iz: number, course: boolean, saute: boolean): void { const n = Math.max(1, Math.ceil(dt / .017)); for (let i = 0; i < n; i++) this.avancer(dt / n, ix, iz, course, saute); }
  private avancer(dt: number, ix: number, iz: number, course: boolean, saute: boolean): void {
    const n = Math.hypot(ix, iz), c = this.regard.cap, vit = (course ? COURSE : VITESSE) * Math.min(1, n); let vx = 0, vz = 0;
    if (n > .08) { const a = c + Math.atan2(-ix, iz); vx = -Math.sin(a) * vit; vz = -Math.cos(a) * vit; const but = Math.atan2(vx, vz); this.cap += angle(but - this.cap) * Math.min(1, dt * 13); if (this.regard.libre <= 0 && iz > -.3) this.regard.cap += angle(but + Math.PI - c) * Math.min(1, dt * 1.5); }
    this.regard.libre -= dt; const k = Math.min(1, dt * (this.auSol ? 14 : 6)); this.v.x += (vx - this.v.x) * k; this.v.z += (vz - this.v.z) * k; this.v.y -= PESANTEUR * dt; if (saute && this.auSol) { this.v.y = SAUT; this.auSol = false; this.sauts++; this.quand.saut?.(); }
    // Un bloc qui bouge emporte l'avatar
    if (this.auSol) for (const b of this.lieu.blocs) if (b.va && Math.abs(this.p.y - b.s.y1) < .03 && this.p.x > b.s.x0 - .2 && this.p.x < b.s.x1 + .2 && this.p.z > b.s.z0 - .2 && this.p.z < b.s.z1 + .2) this.p.x += b.m.position.x - (b.m.userData.x ?? b.m.position.x);
    for (const b of this.lieu.blocs) b.m.userData.x = b.m.position.x;
    for (const axe of ["x", "z"] as const) {
      const d = this.v[axe] * dt; if (!d) continue; const q = this.p.clone(); q[axe] += d; const s = this.libre(this.corps(q.x, q.y, q.z));
      if (!s) this.p.copy(q); else if (this.auSol && s.y1 - this.p.y < .38 && !this.libre(this.corps(q.x, s.y1, q.z))) { this.p.copy(q); this.p.y = s.y1; } else this.v[axe] = 0;
    }
    const y = this.p.y + this.v.y * dt, s = this.libre(this.corps(this.p.x, y - .01, this.p.z)); this.auSol = false;
    if (s) { if (this.v.y <= 0) { if (s.y1 - this.p.y < .4) this.p.y = s.y1; this.auSol = true; } this.v.y = 0; } else this.p.y = y;
    if (this.p.y < -5) { this.chutes++; const r = REPRISES[this.reprise]!; this.placer(r.x, r.z); this.quand.chute?.(); return; }
    REPRISES.forEach((r, i) => { if (i > this.reprise && this.auSol && this.p.y < .2 && this.p.z < r.z) this.reprise = i; });
    const vite = Math.hypot(this.v.x, this.v.z); this.distance += vite * dt; if (this.auSol && vite > .6 && (this.pas += vite * dt) > 1.15) { this.pas = 0; this.quand.pas?.(); }
    this.avatar.faire(!this.auSol && Math.abs(this.v.y) > 1.2 ? (this.v.y > 0 ? "jump" : "fall") : vite > 4.9 ? "sprint" : vite > .4 ? "walk" : "idle", .14, vite > .4 ? borne(vite / 3.2, .7, 1.6) : 1);
  }
  montrer(): void { this.avatar.objet.position.copy(this.p); this.avatar.objet.rotation.y = this.cap; }
  tourner(dx: number, dy: number): void { this.regard.cap -= dx; this.regard.haut = borne(this.regard.haut + dy, -.35, 1.1); this.regard.libre = 2.2; }
  /** Direction du regard, à plat pour la torche. */
  devant(): THREE.Vector3 { const { cap, haut } = this.regard; return new THREE.Vector3(-Math.sin(cap), -Math.sin(haut - .2), -Math.cos(cap)); }
  camera(c: THREE.PerspectiveCamera, dt: number): void {
    const { cap, haut, recul } = this.regard, o = new THREE.Vector3(this.p.x + Math.cos(cap) * .35, this.p.y + 1.35, this.p.z - Math.sin(cap) * .35), d = new THREE.Vector3(Math.sin(cap) * Math.cos(haut), Math.sin(haut), Math.cos(cap) * Math.cos(haut)); let r = recul;
    for (let k = .4; k <= recul; k += .12) { const q = o.clone().addScaledVector(d, k); if (q.y < .15 || q.y > 4.4 || this.libre(boite(q.x, q.y - .14, q.z, .28, .28, .28))) { r = k - .12; break; } }
    this.recul = r < this.recul ? r : this.recul + (r - this.recul) * Math.min(1, dt * 4); c.position.copy(o).addScaledVector(d, Math.max(.5, this.recul)); c.lookAt(o.addScaledVector(d, -4)); this.avatar.objet.visible = this.recul > .75;
  }
}
