// Petits gestes communs aux objets, aux attaques et aux lieux : faire surgir un
// dessin du jeu, le lancer, écrire un mot à l'encre, plier une boule de papier.

import { Graphics, Texture } from "pixi.js";
import type { Sprite } from "pixi.js";
import barre from "../../assets/effets/objets/barre.svg";
import boule from "../../assets/effets/objets/boule.svg";
import bulles from "../../assets/effets/objets/bulles.svg";
import cerises from "../../assets/effets/objets/cerises.svg";
import cle from "../../assets/effets/objets/cle.svg";
import corbeille from "../../assets/effets/objets/corbeille.svg";
import coupe from "../../assets/effets/objets/coupe.svg";
import crepes from "../../assets/effets/objets/crepes.svg";
import enveloppe from "../../assets/effets/objets/enveloppe.svg";
import feuille from "../../assets/effets/objets/feuille.svg";
import flocon from "../../assets/effets/objets/flocon.svg";
import glacon from "../../assets/effets/objets/glacon.svg";
import graine from "../../assets/effets/objets/graine.svg";
import note from "../../assets/effets/objets/note.svg";
import livre1 from "../../assets/effets/objets/livre-1.svg";
import livre2 from "../../assets/effets/objets/livre-2.svg";
import livre3 from "../../assets/effets/objets/livre-3.svg";
import pizza from "../../assets/effets/objets/pizza.svg";
import { PI, mix } from "./boss/commun.ts";
import { hote } from "./hote.ts";
import { hasard, rebond } from "./scene.ts";
import type { Couche, Nom, Point } from "./scene.ts";
import type { Spectacle } from "./spectacle.ts";
import { BLANC, GRIS, NUIT, css } from "./teintes.ts";

const DESSINS: Record<string, string> = { barre, crepes, graine, bulles, cerises, cle, corbeille, coupe, feuille, flocon, glacon, pizza, boule, enveloppe, livre1, livre2, livre3, note };
/** Un dessin du jeu ou des effets, par son nom. */
export const dessin = (nom: string): string => DESSINS[nom] ?? hote.svgs[nom] ?? "";

/** Un dessin sur la toile, en autocollant (cerné de blanc et d'encre) sauf si `nu`. */
export async function objet(s: Spectacle, nom: string, p: Point, taille: number, o: { couche?: Couche; nu?: boolean; tour?: number } = {}): Promise<{ b: Sprite; k: number }> {
  const b = s.s.poser(await s.texture(dessin(nom), 300, !o.nu), { ...p, taille, couche: o.couche ?? "haut", tour: o.tour ?? 0 });
  return { b, k: b.scale.x };
}
/** Il surgit : il grossit d'un coup, en rebondissant. */
export const eclore = (s: Spectacle, b: Sprite, k: number, ms = 220): Promise<void> => s.s.anim(ms, (u) => { b.scale.set(k * Math.max(0.01, rebond(u))); });
/** D'un point à un autre, en cloche si on veut. */
export function vol(s: Spectacle, b: Sprite, de: Point, a: Point, ms: number, o: { cloche?: number; tour?: number; depart?: number; pas?: (x: number, y: number, u: number) => void } = {}): Promise<void> {
  const r = o.depart ?? b.rotation;
  return s.s.anim(ms, (u) => {
    const e = mix(u, u * u, 0.5);
    b.position.set(mix(de.x, a.x, e), mix(de.y, a.y, e) - Math.sin(e * PI) * (o.cloche ?? 0));
    b.rotation = r + (o.tour ?? 0) * u;
    o.pas?.(b.x, b.y, u);
  });
}
/** Il s'efface, puis disparaît. */
export const fondre = (s: Spectacle, b: Sprite | Graphics, ms = 220): Promise<void> => { const a = b.alpha; return s.s.anim(ms, (u) => { if (!b.destroyed) b.alpha = a * (1 - u); }).then(() => { if (!b.destroyed) b.destroy(); }); };

const mots = new Map<string, Texture>();
/** Un mot ou un signe écrit à la main, cerné d'encre, comme un projectile. */
export function mot(texte: string, couleur: number): Texture {
  const cle = `${couleur}${texte}`;
  let t = mots.get(cle);
  if (!t) {
    const c = document.createElement("canvas"), x = c.getContext("2d")!, h = 150, police = `700 ${h}px ${getComputedStyle(document.documentElement).getPropertyValue("--hand") || "cursive"}`;
    x.font = police;
    c.width = Math.ceil(x.measureText(texte).width) + 60; c.height = h * 1.35;
    x.font = police; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    for (const [e, k] of [[44, css(NUIT)], [26, css(BLANC)]] as const) { x.lineWidth = e; x.strokeStyle = k; x.strokeText(texte, c.width / 2, c.height * 0.52); }
    x.fillStyle = css(couleur); x.fillText(texte, c.width / 2, c.height * 0.52);
    t = Texture.from(c);
    mots.set(cle, t);
  }
  return t;
}
/** Un dessin pour un grain ou un projectile : `=mot`, un nom de la planche précédé de `:`, sinon un dessin du jeu. */
export async function matiere(s: Spectacle, quoi: string, couleur: number): Promise<{ t: Texture | Nom; teinte: number }> {
  if (quoi.startsWith("=")) return { t: mot(quoi.slice(1), couleur), teinte: 0xffffff };
  if (quoi.startsWith(":")) return { t: quoi.slice(1) as Nom, teinte: couleur };
  return { t: await s.texture(dessin(quoi), 240, true), teinte: 0xffffff };
}

/** Une feuille roulée en boule, de rayon `r`, dessinée autour de (0, 0). */
export function boulette(r: number): Graphics {
  const g = new Graphics(), n = 11, l = Array.from({ length: n }, (_, i) => { const a = (i * 2 * PI) / n, q = r * hasard(0.86, 1.1); return { x: Math.cos(a) * q, y: Math.sin(a) * q }; });
  const dans = (): Point => { const a = hasard(0, 2 * PI), q = r * hasard(0.15, 0.75); return { x: Math.cos(a) * q, y: Math.sin(a) * q }; };
  g.poly(l).fill(0xf4efe2);
  for (const i of [1, 4, 8]) g.poly([l[i]!, l[i + 1]!, dans(), dans()]).fill(0xd9d0ba);
  for (let i = 0; i < 9; i++) { const a = i % 2 ? dans() : l[(i * 3) % n]!, b = dans(); g.moveTo(a.x * 0.92, a.y * 0.92).lineTo(b.x, b.y).stroke({ width: Math.max(1.5, r * 0.05), color: GRIS, cap: "round" }); }
  g.poly(l).stroke({ width: Math.max(3, r * 0.09), color: NUIT, join: "round" });
  return g;
}
/** Le milieu d'un élément de la page, et sa largeur. */
export function lieu(el: Element | null | undefined): (Point & { l: number; h: number }) | null {
  const r = el?.getBoundingClientRect();
  return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.width, h: r.height } : null;
}
export { PI, mix };
