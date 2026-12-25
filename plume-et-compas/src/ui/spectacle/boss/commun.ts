// Ce que tous les boss partagent : la forme d'une mise en scène, et l'entrée
// (noir, arrivée propre au boss, son nom, puis il saute à sa place).

import { Graphics } from "pixi.js";
import type { Sprite } from "pixi.js";
import { hote } from "../hote.ts";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Nom, Point } from "../scene.ts";
import { brut } from "../spectacle.ts";
import { FUMEES, GOUTTES, css } from "../teintes.ts";
import type { Spectacle, Zone } from "../spectacle.ts";

/** Le boss au milieu de l'écran : `k` est son échelle normale, `t` sa taille. */
export type Entree = { b: Sprite; k: number; o: Point; t: number };
export interface Boss {
  /** le noir de l'entrée, et la lumière derrière le boss */
  nuit: number; lueur: number;
  /** comment il arrive ; à la fin il est en `o`, à son échelle */
  entree(s: Spectacle, e: Entree): Promise<void>;
  /** son grand coup, de sa place vers le personnage */
  /** son nom est déjà dans la scène : on ne l'annonce pas en plus */
  muet?: boolean;
  special(s: Spectacle, z: Zone, sur: Zone, el: HTMLElement, nom: string): Promise<void>;
  mort(s: Spectacle, el: HTMLElement, z: Zone): Promise<void>;
}
export const PI = Math.PI;
export const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const dessin = (el: HTMLElement): string => { const d = el.querySelector<SVGElement>(".sprite svg"); return d ? brut(d) : ""; };
export const page = (): HTMLElement | null => document.querySelector<HTMLElement>(".combat");

/** Le dessin du monstre, posé sur la toile à la place du vrai. */
export async function double(s: Spectacle, el: HTMLElement, z: Zone): Promise<{ b: Sprite; k: number; rendre(): void }> {
  const b = s.s.poser(await s.texture(dessin(el), 640), { ...z, taille: z.l, couche: "monstres" });
  s.cacher(el, true);
  return { b, k: b.scale.x, rendre() { s.cacher(el, false); b.destroy(); } };
}
/** Un dessin du jeu lancé en cloche ; il rebondit sur le sol de la page. */
export async function jeter(s: Spectacle, art: string, de: Point, o: { vx: number; vy: number; taille: number; sol: number; vie?: number; attente?: number }): Promise<void> {
  const t = await s.texture(hote.svgs[art] ?? "", 200, true);
  s.s.grain(t, { ...de, poids: 1300, vrille: hasard(-7, 7), vie: 1.4, ...o });
}
export function fumer(s: Spectacle, p: Point, n: number, t: number, teinte: number, v = 90, couche: "bas" | "haut" = "haut"): void {
  for (let i = s.s.nombre(n); i--;) { const a = hasard(0, 2 * PI); s.s.grain(parmi(FUMEES), { x: p.x + Math.cos(a) * t * 0.3, y: p.y + Math.sin(a) * t * 0.2, taille: t * hasard(0.5, 1), teinte, alpha: 0.75, couche, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - v * 0.3, frein: 1.5, vrille: hasard(-1, 1), vie: hasard(0.6, 1.1), vers: 1.7 }); }
}
export function onde(s: Spectacle, p: Point, r: number, teinte: number, ms = 480, nom: Nom = "anneau"): void {
  const o = s.s.poser(nom, { ...p, taille: r * 2, teinte }), k = o.scale.x;
  void s.s.anim(ms, (u) => { o.scale.set(k * (0.15 + douce(u))); o.alpha = 1 - u; }).then(() => o.destroy());
}
export function gicler(s: Spectacle, p: Point, n: number, v: number, teintes: number[], o: { de?: number; a?: number; sol?: number; tache?: string; t?: number; lumiere?: boolean } = {}): void {
  for (let i = s.s.nombre(n); i--;) {
    const a = hasard(o.de ?? 0, o.a ?? 2 * PI), w = v * hasard(0.4, 1), t = (o.t ?? 18) * hasard(0.5, 1.3);
    s.s.grain(parmi(GOUTTES), { ...p, taille: t, teinte: parmi(teintes), couche: o.lumiere ? "lumiere" : "haut", vx: Math.cos(a) * w, vy: Math.sin(a) * w, poids: 1100, vie: 1.5, vrille: 4, ...(o.sol === undefined ? {} : { sol: o.sol + hasard(-8, 24), auSol: (x: number, y: number) => { if (o.tache) s.s.tacher(parmi(["tache0", "tache3", "goutte1"] as Nom[]), x, y, t * 2.2, o.tache, 0.5); } }) });
  }
}
/** Un trait à main levée, de point en point ; `u` : la part tracée. */
export function tracer(g: Graphics, l: Point[], u: number, epais: number, teinte: number): void {
  const n = Math.max(2, Math.round(l.length * u));
  g.moveTo(l[0]!.x, l[0]!.y);
  for (let i = 1; i < Math.min(n, l.length); i++) g.lineTo(l[i]!.x, l[i]!.y);
  g.stroke({ width: epais, color: teinte, cap: "round", join: "round" });
}

/** Un titre par-dessus la toile. Animé ici et pas en CSS : il suit la vitesse de la scène. */
export function annonce(texte: string, y: number, lueur: number, petit = false): HTMLElement {
  const p = document.createElement("p");
  p.className = petit ? "nom-boss coup" : "nom-boss"; p.textContent = texte; p.style.top = `${y}px`; p.style.setProperty("--lueur", css(lueur));
  return p;
}
export function surgir(p: HTMLElement, u: number): void { const v = Math.min(1, u); p.style.opacity = String(Math.min(1, v * 2)); p.style.transform = `scale(${1 + 1.1 * (1 - rebond(v))})`; }

/** L'entrée : le noir, l'arrivée du boss, son nom, et il prend sa place. `courte` : celle d'une élite, sans grand noir. */
export async function entrer(s: Spectacle, boss: Pick<Boss, "nuit" | "lueur" | "entree">, ref: string, nom: string, courte = false): Promise<void> {
  const place = (): HTMLElement | null => document.querySelector(`.combat [data-ref="${ref}"]`), el = place();
  if (!el) return;
  s.cacher(el, true);
  const o = { x: innerWidth / 2, y: innerHeight * 0.44 }, t = Math.min(innerWidth * 0.78, innerHeight * 0.58) * (courte ? 0.82 : 1);
  const tx = await s.texture(dessin(el), 640), titre = annonce(nom, o.y + t * 0.56, boss.lueur);
  await s.s.assombrir(courte ? 0.72 : 0.9, courte ? 140 : 240, boss.nuit);
  const halo = s.s.poser("rayons", { ...o, taille: t * 2.1, teinte: boss.lueur, alpha: 0, couche: "bas" });
  const b = s.s.poser(tx, { ...o, taille: t }), k = b.scale.x;
  try {
    void s.s.anim(900, (u) => { halo.alpha = 0.55 * u; halo.rotation = u; });
    await boss.entree(s, { b, k, o, t });
    b.position.set(o.x, o.y); b.scale.set(k); b.rotation = 0; b.alpha = 1;
    document.body.append(titre);
    await s.s.anim(courte ? 520 : 950, (u) => { surgir(titre, u * 2.6); b.scale.set(k * (1 + 0.02 * Math.sin(u * 14))); halo.rotation = 1 + u; });
    titre.remove();
    const z = s.zone(place());
    void s.s.assombrir(0, 420);
    await s.s.anim(340, (u) => { const e = lance(u); b.position.set(mix(o.x, z.x, e), mix(o.y, z.y - z.l * 0.02, e) - Math.sin(u * PI) * 60); b.scale.set(k * mix(1, z.l / t, e)); halo.alpha = 0.55 * (1 - u); });
    s.poussiere(z); s.poussiere(z); s.secouer(12);
    s.s.tacher("impact", z.x, z.bas, z.l * 1.6, css(0x1f2347), 0.3, 0.4);
  } finally {
    titre.remove(); halo.destroy(); b.destroy();
    s.cacher(place() ?? el, false);
  }
}
