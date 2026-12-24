// Les objets gardés (reliques) : quand l'un d'eux agit, il quitte sa place dans
// le bandeau, fait son geste près du personnage, et y retourne. Tout est court :
// le jeu n'attend presque pas.

import { Graphics } from "pixi.js";
import type { Sprite } from "pixi.js";
import { gicler, onde, tracer } from "./boss/commun.ts";
import { hote } from "./hote.ts";
import { PI, dessin, lieu, mix, mot, objet, vol } from "./outils.ts";
import { douce, hasard, parmi, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import type { Spectacle, Zone } from "./spectacle.ts";
import { NUIT, OR, ROUGE, VERT } from "./teintes.ts";

type Geste = (s: Spectacle, b: Sprite, k: number, m: Point, h: Zone, t: number) => Promise<void>;
/** De petits dessins volent vers un compteur de la page. */
const versCompteur = async (s: Spectacle, quoi: Parameters<Spectacle["s"]["poser"]>[0], de: Point, sel: string, n: number, taille: number, teinte: number): Promise<void> => {
  const a = lieu(document.querySelector(sel)); if (!a) return;
  for (let i = 0; i < n; i++) { const p = s.s.poser(quoi, { ...de, taille, teinte }); void s.s.pause(1 + i * 60).then(() => vol(s, p, de, a, 300, { cloche: 40, tour: 3 })).then(() => { p.destroy(); onde(s, a, 40, OR, 240); }); }
};
const tourne: Geste = (s, b, k) => s.s.anim(260, (u) => { b.scale.set(k * Math.cos(u * 2 * PI), k); });
const GESTES: Record<string, Geste> = {
  // il tamponne, et l'encre remonte dedans
  "buvard": async (s, b, k, m, h) => { for (let i = s.s.nombre(12); i--;) { const p = { x: h.x + hasard(-0.4, 0.4) * h.l, y: h.bas }; s.s.grain("goutte0", { ...p, taille: 14, teinte: s.perso.c.lavis, vx: (m.x - p.x) * 3, vy: (m.y - p.y) * 3, vie: 0.33 }); } await s.s.anim(340, (u) => { b.rotation = Math.sin(u * 12) * 0.35; b.scale.set(k * (1 + 0.15 * u)); }); },
  // des copeaux, et la mine est neuve
  "taille-crayon": async (s, b, _k, m) => { for (let i = s.s.nombre(12); i--;) s.s.grain("croissant", { ...m, taille: hasard(14, 26), teinte: parmi([OR, 0xc9882f, ROUGE]), vx: hasard(-190, 190), vy: hasard(-260, -60), poids: 800, vrille: hasard(-9, 9), vie: 0.8, attente: hasard(0, 0.2) }); await s.s.anim(340, (u) => { b.rotation = u * 4 * PI; }); },
  // il se referme sur le personnage
  "protege-cahier": async (s, b, k, m, h, t) => { const g = (h.l * 1.2) / t; await s.s.anim(320, (u) => { const e = douce(u); b.position.set(mix(m.x, h.x, e), mix(m.y, h.y, e)); b.scale.set(k * mix(1, g, e)); b.alpha = 1 - 0.45 * e; }); onde(s, h, h.l, VERT, 320); },
  "porte-monnaie": async (s, b, k, m) => { void versCompteur(s, await s.texture(dessin("ui-piece"), 120), m, ".hud-stat.gold", 4, 34, 0xffffff); await s.s.anim(260, (u) => { b.scale.set(k * (1 + 0.15 * Math.sin(u * PI)), k * (1 - 0.15 * Math.sin(u * PI))); }); },
  "marque-page": (s, b, _k, m) => s.s.anim(300, (u) => { b.y = m.y - 40 + 40 * rebond(u); b.rotation = Math.sin(u * 9) * 0.15 * (1 - u); }),
  "gomme": async (s, b, _k, m) => { for (let i = s.s.nombre(10); i--;) s.s.grain("miette", { x: m.x + hasard(-30, 30), y: m.y + 20, taille: hasard(8, 16), teinte: 0xf09a86, vx: hasard(-120, 120), vy: hasard(-150, -20), poids: 700, vie: 0.7, attente: hasard(0, 0.2) }); await s.s.anim(320, (u) => { b.x = m.x + Math.sin(u * 26) * 20; b.rotation = 0.2; }); },
  // un grand trait jaune, sous le personnage
  "surligneur": async (s, b, _k, m, h) => { const t = s.s.poser("trait1", { x: h.x, y: h.bas - 8, taille: h.l * 1.5, teinte: 0xffe066, couche: "bas", hauteur: 1.2 }), k = t.scale.x; await s.s.anim(230, (u) => { const e = douce(u); t.scale.x = k * Math.max(0.02, e); t.x = h.x - h.l * 0.75 * (1 - e); b.position.set(mix(h.x - h.l * 0.7, h.x + h.l * 0.8, e), h.bas - h.l * 0.3); b.rotation = 0.3; }); void s.s.anim(380, (u) => { t.alpha = 1 - u; }).then(() => t.destroy()); void m; },
  "calculatrice": async (s, b, k, m) => { await s.s.anim(240, (u) => { const v = Math.abs(Math.sin(u * 3 * PI)); b.scale.set(k * (1 - 0.06 * v), k * (1 - 0.1 * v)); }); void versCompteur(s, mot("+1", 0x3f7fb8), m, "[data-energy]", 1, 70, 0xffffff); },
  // un cercle d'or autour du personnage
  "compas-d-or": async (s, b, _k, _m, h, t) => { const g = new Graphics(), r = h.l * 0.72; s.s.ajouter(g, "haut"); await s.s.anim(330, (u) => { const a = -PI / 2 + 2 * PI * douce(u), l = Array.from({ length: 40 }, (_, i) => { const w = -PI / 2 + ((a + PI / 2) * i) / 39; return { x: h.x + Math.cos(w) * r, y: h.y + Math.sin(w) * r }; }); g.clear(); tracer(g, l, 1, 11, NUIT); tracer(g, l, 1, 6, OR); b.position.set(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r - t * 0.4); }); void s.s.anim(320, (u) => { g.alpha = 1 - u; }).then(() => g.destroy()); },
  "plume-d-oie": async (s, b, _k, m, _h, t) => { const g = new Graphics(), l = Array.from({ length: 40 }, (_, i) => { const v = i / 39; return { x: m.x - t * 0.8 + v * t * 1.3, y: m.y + t * 0.4 + Math.sin(v * 16) * t * 0.14 }; }); s.s.ajouter(g, "haut"); await s.s.anim(330, (u) => { g.clear(); tracer(g, l, u, 5, s.perso.c.encre); const p = l[Math.floor(u * 39)]!; b.position.set(p.x + t * 0.3, p.y - t * 0.4); }); void s.s.anim(320, (u) => { g.alpha = 1 - u; }).then(() => g.destroy()); },
  "etui-rigide": async (s, b, k, _m, h, t) => { const g = (h.l * 1.15) / t, x = b.x, y = b.y; await s.s.anim(300, (u) => { const e = rebond(u); b.position.set(mix(x, h.x, e), mix(y, h.y, e)); b.scale.set(k * mix(1, g, e)); b.alpha = 1 - 0.4 * u; }); onde(s, h, h.l * 0.95, 0x8fb8de, 300); },
  "flacon-d-encre": async (s, b, _k, m) => { for (const el of document.querySelectorAll<HTMLElement>(".combat .enemy:not(.dead)")) { const z = s.zone(el); for (let i = s.s.nombre(6); i--;) { const d = 0.42; s.s.grain("goutte0", { ...m, taille: hasard(12, 24), teinte: s.perso.c.encre, vx: (z.x - m.x) / d + hasard(-50, 50), vy: (z.y - m.y) / d - 0.5 * 900 * d, poids: 900, vie: d, attente: hasard(0.08, 0.2) }); } } await s.s.anim(340, (u) => { b.rotation = 1.9 * douce(Math.min(1, u * 2)); }); },
  "balle-rebondissante": async (s, b, _k, m, h) => { await s.s.anim(460, (u) => { const v = u * 3; b.position.set(m.x + (h.x - m.x) * 0.8 * u, mix(m.y, h.bas - 20, Math.min(1, u * 3)) - Math.abs(Math.sin(v * PI)) * h.l * 0.5 * (u > 0.33 ? 1 - u * 0.5 : 0)); b.rotation = u * 8; }); },
  // ceux qui agissent sans prévenir : le jeu les montre quand leur effet compte
  "encre-rouge": async (s, b, _k, m) => { gicler(s, m, 10, 330, [ROUGE, 0xa8301f], { t: 16 }); await s.s.anim(240, (u) => { b.rotation = 1.4 * Math.sin(u * PI); }); },
  "trefle": async (s, b, _k, m) => { for (let i = s.s.nombre(8); i--;) s.s.grain("etoile5", { ...m, taille: hasard(12, 22), teinte: parmi([VERT, 0x7cb342]), vx: hasard(-150, 150), vy: hasard(-190, 0), frein: 2, vie: 0.6, vers: 0.2 }); await s.s.anim(320, (u) => { b.rotation = 2 * PI * douce(u); }); },
  "stylo-quatre-couleurs": async (s, b, _k, m) => { [0x3f7fb8, ROUGE, VERT, NUIT].forEach((c) => void versCompteur(s, "goutte0", { x: m.x + hasard(-14, 14), y: m.y }, "[data-energy]", 1, 24, c)); await s.s.anim(240, (u) => { b.rotation = Math.sin(u * 20) * 0.2; }); },
  "cahier-neuf": tourne, "medaille": tourne, "carte-de-fidelite": tourne,
};

/** La relique `id` agit. Rend la main dès que son geste est lisible. */
export async function relique(s: Spectacle, id: string, ou?: Point & { l: number }): Promise<void> {
  const def = hote.app.content.relics[id]; if (!def) return;
  const h = ou ? { ...ou, bas: ou.y + ou.l * 0.5 } : s.heros(), t = Math.max(58, Math.min(92, innerWidth * 0.13)), place = lieu([...document.querySelectorAll(`.hud [data-relic="${id}"]`)].find((e) => (e as HTMLElement).offsetParent)) ?? lieu(document.querySelector(".hud-relics")) ?? h;
  // plusieurs reliques à la fois : elles se rangent côte à côte
  const n = rangs++ % 3, m = { x: Math.max(t * 0.6, h.x - h.l * 0.62 + n * t * 0.75), y: Math.max((lieu(document.querySelector(".hud"))?.h ?? 0) + t * 0.6, h.y - h.l * 0.62) };
  setTimeout(() => { rangs = Math.max(0, rangs - 1); }, 700);
  const { b, k } = await objet(s, def.art, place, t);
  await vol(s, b, place, m, 190, { pas: (_x, _y, u) => b.scale.set(k * (0.5 + 0.5 * rebond(u))) });
  onde(s, m, t * 0.8, OR, 280);
  void (async () => {
    await (GESTES[id] ?? tourne)(s, b, k, m, h, t);
    const de = { x: b.x, y: b.y }, r = b.scale.y;
    await vol(s, b, de, place, 200, { pas: (_x, _y, u) => { b.scale.set(r * (1 - 0.6 * u)); b.alpha = 1 - 0.6 * u; } });
    b.destroy();
  })().catch(() => { if (!b.destroyed) b.destroy(); });
}
let rangs = 0;

