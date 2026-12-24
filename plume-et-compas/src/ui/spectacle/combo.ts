// Le Combo Précision se voit monter : une couronne à 3 bonnes réponses de suite,
// puis à 6 la page s'embrase et chaque coup part en flammes.

import { hasard, douce, parmi, rebond } from "./scene.ts";
import type { Nom, Point } from "./scene.ts";
import { fumer, onde } from "./boss/commun.ts";
import { PI, fondre, mot } from "./outils.ts";
import type { Spectacle } from "./spectacle.ts";

const PALIERS = [3, 6], FLAMMES: Nom[] = ["flamme0", "flamme1", "flamme2", "flamme3"];
/** 0 : pas de combo ; 1 : à partir de 3 ; 2 : à partir de 6. */
export const rang = (serie: number): number => PALIERS.filter((p) => serie >= p).length;

/** Des langues de feu autour d'un point, aux couleurs du personnage. */
export function flammes(s: Spectacle, p: Point, n: number, t: number, monte = 160): void {
  const c = s.perso.c;
  for (let i = s.s.nombre(n); i--;) { const a = hasard(0, 2 * PI); s.s.grain(parmi(FLAMMES), { x: p.x + Math.cos(a) * t * 0.36, y: p.y + Math.sin(a) * t * 0.3 + t * 0.1, taille: t * hasard(0.35, 0.65), teinte: parmi([c.feu, c.vif]), couche: "bas", vx: hasard(-20, 20), vy: -monte * hasard(0.5, 1.2), vrille: hasard(-1, 1), vie: hasard(0.35, 0.65), vers: 0.3, attente: hasard(0, 0.12) }); }
}
/** Une couronne d'étoiles qui tourne autour de la carte levée. */
export function couronne(s: Spectacle, suit: () => Point | null, r: number, n: number, ms: number): void {
  const c = s.perso.c, l = Array.from({ length: n }, (_, i) => s.s.poser("etoile5", { x: 0, y: 0, taille: r * 0.42, teinte: i % 2 ? c.feu : c.vif, alpha: 0 })), k = l.map((x) => x.scale.x);
  void s.s.anim(ms, (u) => {
    const p = suit();
    l.forEach((x, i) => { const a = u * 7 + (i * 2 * PI) / n; if (!p) { x.alpha = 0; return; } x.position.set(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.42); x.scale.set(k[i]! * (0.8 + 0.35 * Math.sin(a)) * rebond(Math.min(1, u * 5))); x.rotation = u * 9; x.alpha = Math.min(1, (1 - u) * 4); });
  }).then(() => l.forEach((x) => x.destroy()));
}
/** On vient d'atteindre un palier : la carte est levée en `p`, de taille `t`. */
export async function palier(s: Spectacle, p: Point, t: number, haut: boolean): Promise<void> {
  const c = s.perso.c, h = s.heros(), r = s.s.poser("rayons", { ...p, taille: t * (haut ? 5.4 : 3.6), teinte: c.vif, alpha: 0, couche: "bas" });
  void s.s.anim(haut ? 900 : 620, (u) => { r.rotation = u * 1.8; r.alpha = (haut ? 0.9 : 0.6) * Math.sin(u * PI); }).then(() => r.destroy());
  onde(s, p, t * (haut ? 2.6 : 1.7), c.feu, 520);
  if (haut) {
    void s.s.assombrir(0.5, 120, 0x1a1030).then(() => s.s.pause(330)).then(() => s.s.assombrir(0, 380));
    flammes(s, p, 26, t * 1.5, 260); flammes(s, { x: h.x, y: h.bas - h.l * 0.3 }, 20, h.l * 1.2, 320);
    void s.s.pause(110).then(() => onde(s, p, Math.max(innerWidth, innerHeight) * 0.6, c.vif, 620));
    fumer(s, { x: h.x, y: h.bas }, 6, h.l * 0.5, 0xc9b98f, 150, "bas");
    s.secouer(11);
  } else flammes(s, { x: h.x, y: h.bas - h.l * 0.25 }, 10, h.l, 220);
  const m = s.s.poser(mot(haut ? "Combo ×2 !" : "Combo !", haut ? c.feu : c.vif), { x: p.x, y: p.y - t * 0.72, taille: t * (haut ? 1.9 : 1.35) }), k = m.scale.x;
  m.y = Math.max(m.height / 2 + 10, m.y);
  m.x = Math.max(m.width / 2 + 6, Math.min(innerWidth - m.width / 2 - 6, p.x));
  await s.s.anim(haut ? 330 : 210, (u) => { m.scale.set(k * Math.max(0.01, rebond(Math.min(1, u * 1.6)))); m.rotation = 0.16 * (1 - douce(u)) - 0.08; });
  void s.s.pause(260).then(() => fondre(s, m, 200));
}
/** Le coup d'un combo : une ou deux ondes de plus, et du feu à l'arrivée. */
export function impact(s: Spectacle, z: Point & { l: number }, n: number): void {
  if (!n) return;
  onde(s, z, z.l * (0.8 + 0.35 * n), s.perso.c.feu, 420);
  flammes(s, z, n > 1 ? 16 : 6, z.l * 0.9, 240);
}
