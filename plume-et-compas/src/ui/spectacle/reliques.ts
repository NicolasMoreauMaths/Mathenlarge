// Les objets gardés (reliques) : quand l'un d'eux agit, il quitte sa place dans
// le bandeau, fait son geste près du personnage, et y retourne. Tout est court :
// le jeu n'attend presque pas.

import { Graphics } from "pixi.js";
import type { Sprite } from "pixi.js";
import { gicler, onde, tracer } from "./boss/commun.ts";
import { hote } from "./hote.ts";
import { PI, dessin, lieu, mix, mot, objet, vol } from "./outils.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import type { Spectacle, Zone } from "./spectacle.ts";
import { BLANC, NUIT, OR, ROUGE, VERT } from "./teintes.ts";

type Geste = (s: Spectacle, b: Sprite, k: number, m: Point, h: Zone, t: number) => Promise<void>;
/** De petits dessins volent vers un compteur de la page. */
const versCompteur = async (s: Spectacle, quoi: Parameters<Spectacle["s"]["poser"]>[0], de: Point, sel: string, n: number, taille: number, teinte: number): Promise<void> => {
  const a = lieu(document.querySelector(sel)); if (!a) return;
  for (let i = 0; i < n; i++) { const p = s.s.poser(quoi, { ...de, taille, teinte }); void s.s.pause(1 + i * 60).then(() => vol(s, p, de, a, 300, { cloche: 40, tour: 3 })).then(() => { p.destroy(); onde(s, a, 40, OR, 240); }); }
};
const ennemis = (s: Spectacle): Zone[] => [...document.querySelectorAll<HTMLElement>(".combat .enemy:not(.dead)")].map((el) => s.zone(el));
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
  // on boit une gorgée
  "gourde": async (s, b, _k, m, h) => { const a = { x: h.x + h.l * 0.18, y: h.y - h.l * 0.12 }; await vol(s, b, m, a, 130); await s.s.anim(300, (u) => { b.rotation = -0.9 * Math.sin(u * PI); }); for (let i = s.s.nombre(6); i--;) s.s.grain("goutte1", { ...a, taille: hasard(10, 18), teinte: 0x8fb8de, vx: hasard(-90, 90), vy: hasard(-150, -20), poids: 700, vie: 0.6 }); },
  // elle se plante au pied de chaque monstre
  "punaise": async (s, b, k, m) => { const l = ennemis(s); await Promise.all(l.map(async (z, i) => { const c = i ? s.s.poser(b.texture, { ...m, taille: 60 }) : b; await s.s.pause(1 + i * 60); await vol(s, c, m, { x: z.x, y: z.bas - 14 }, 230, { cloche: 70 }); onde(s, { x: z.x, y: z.bas }, z.l * 0.5, ROUGE, 260); if (i) c.destroy(); })); b.scale.set(k); },
  "trombone": async (s, b, _k, m) => { const f = await s.texture(dessin("feuille"), 200); for (const d of [-1, 1]) s.s.grain(f, { ...m, taille: 46, couche: "bas", vx: d * 60, vy: -70, vrille: d * 1.5, vie: 0.6 }); await s.s.anim(300, (u) => { b.y = m.y - 14 * Math.sin(u * PI); b.rotation = 0.5 * Math.sin(u * 2 * PI); }); },
  "reveil": async (s, b, _k, m) => { for (let i = 0; i < 2; i++) void s.s.pause(1 + i * 120).then(() => onde(s, m, 70, OR, 280)); await s.s.anim(380, (u) => { b.x = m.x + Math.sin(u * 60) * 6; b.rotation = Math.sin(u * 52) * 0.22; }); void versCompteur(s, "goutte0", m, "[data-energy]", 2, 26, 0x5b9bd5); },
  "casquette": async (s, b, k, m) => { for (const z of ennemis(s)) { const c = s.s.poser(b.texture, { ...m, taille: 60 }), kc = c.scale.x, g = (z.l * 0.62) / 60; void s.s.anim(280, (u) => { const e = douce(u); c.position.set(mix(m.x, z.x, e), mix(m.y, z.y - z.l * 0.3, e) - Math.sin(u * PI) * 40); c.scale.set(kc * mix(1, g, e)); c.rotation = e * 2 * PI; }).then(() => s.s.anim(420, (u) => { c.y = z.y - z.l * 0.3 + z.l * 0.12 * u; c.alpha = Math.min(1, (1 - u) * 3); })).then(() => c.destroy()); } b.alpha = 0.3; await s.s.anim(320, () => {}); b.alpha = 1; b.scale.set(k); },
  "lunettes": async (s, b, k, m, h, t) => { const g = (h.l * 0.6) / t, a = { x: h.x, y: h.y - h.l * 0.16 }; await s.s.anim(280, (u) => { const e = rebond(u); b.position.set(mix(m.x, a.x, e), mix(m.y, a.y, e)); b.scale.set(k * mix(1, g, e)); }); for (const d of [-1, 1]) s.s.grain("etoile", { x: a.x + d * h.l * 0.14, y: a.y, taille: 34, teinte: BLANC, vx: 0, vy: 0, vie: 0.35, vers: 0.2 }); },
  // trois foulées sur la ligne du cahier
  "baskets": async (s, b, _k, m, h) => { await s.s.anim(420, (u) => { const v = u * 3; b.position.set(mix(m.x, h.x + h.l * 0.6, u), h.bas - 12 - Math.abs(Math.sin(v * PI)) * 34); b.rotation = Math.sin(v * PI * 2) * 0.35; }); s.poussiere({ ...h, x: h.x + h.l * 0.5 }); },
  "aimant": async (s, b, _k, m, h) => { for (let i = s.s.nombre(14); i--;) { const a = hasard(0, 2 * PI), r = h.l * hasard(0.8, 1.3), d = 0.36; s.s.grain("etoile5", { x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, taille: hasard(12, 22), teinte: parmi([OR, ROUGE, VERT]), vx: (-Math.cos(a) * r) / d, vy: (-Math.sin(a) * r) / d, vie: d, attente: hasard(0, 0.1) }); } await s.s.anim(340, (u) => { b.rotation = Math.sin(u * 34) * 0.14; }); },
  "boussole": async (s, b, k) => { await s.s.anim(360, (u) => { b.rotation = 4 * PI * douce(u); b.scale.set(k * (1 + 0.2 * Math.sin(u * PI))); }); },
  "tirelire": async (s, b, k, m) => { void versCompteur(s, await s.texture(dessin("ui-piece"), 120), m, ".hud-stat.gold", 6, 34, 0xffffff); await s.s.anim(340, (u) => { b.rotation = Math.sin(u * 30) * 0.2; b.scale.set(k * (1 + 0.1 * Math.sin(u * PI))); }); },
  "casque": async (s, b, k, m, h, t) => { const g = (h.l * 0.8) / t; await s.s.anim(240, (u) => { const e = rebond(u); b.position.set(mix(m.x, h.x, e), mix(m.y, h.y - h.l * 0.36, e)); b.scale.set(k * mix(1, g, e)); }); onde(s, { x: h.x, y: h.y - h.l * 0.3 }, h.l * 0.6, OR, 260); },
  "boite-a-souvenirs": async (s, b, k, m) => { const f = await s.texture(dessin("feuille"), 200); for (let i = 0; i < 3; i++) { const p = s.s.poser(f, { x: m.x, y: m.y - 90, taille: 38 }); void s.s.pause(1 + i * 60).then(() => vol(s, p, { x: m.x + (i - 1) * 60, y: m.y - 80 }, m, 190, { tour: 2 })).then(() => p.destroy()); } await s.s.anim(360, (u) => { b.scale.set(k * (1 + 0.1 * Math.sin(u * 18)), k * (1 - 0.1 * Math.sin(u * 18))); }); },
  "couronne": async (s, b, k, m, h, t) => { const g = (h.l * 0.7) / t; await s.s.anim(330, (u) => { const e = douce(u); b.position.set(mix(m.x, h.x, e), mix(m.y, h.y - h.l * 0.5, e) - Math.sin(u * PI) * 30); b.scale.set(k * mix(1, g, e)); }); for (let i = s.s.nombre(10); i--;) s.s.grain("etoile5", { x: h.x, y: h.y - h.l * 0.5, taille: hasard(12, 26), teinte: OR, vx: hasard(-200, 200), vy: hasard(-230, -20), frein: 2, vie: 0.7, vers: 0.2 }); },
  "montre": async (s, b, k, m) => { const g = new Graphics(); s.s.ajouter(g, "haut"); await s.s.anim(340, (u) => { g.clear().arc(m.x, m.y, 58, -PI / 2, -PI / 2 + 2 * PI * douce(u)).stroke({ width: 7, color: OR, cap: "round" }); b.scale.set(k * (1 + 0.1 * Math.sin(u * 20))); }); g.destroy(); void versCompteur(s, "goutte0", m, "[data-energy]", 2, 26, 0x5b9bd5); },
  // il plonge sur les monstres et remonte
  "cerf-volant": async (s, b, _k, m) => { const l = ennemis(s), a = l[0] ?? s.heros(), z = l.at(-1) ?? a; await s.s.anim(460, (u) => { b.position.set(mix(m.x, z.x + z.l * 0.4, u), mix(m.y, a.y, Math.sin(u * PI)) - Math.sin(u * 2 * PI) * 30); b.rotation = Math.sin(u * 9) * 0.5; if (Math.random() < s.s.qualite) s.s.grain("etoile5", { x: b.x, y: b.y, taille: 16, teinte: parmi([ROUGE, OR]), vx: hasard(-60, 60), vy: hasard(0, 120), vie: 0.5 }); }); },
  "fusee": async (s, b, _k, m) => { await s.s.anim(420, (u) => { const v = u < 0.3 ? Math.sin(u * 90) * 4 : 0; b.position.set(m.x + v, m.y - Math.max(0, u - 0.3) ** 2 * innerHeight * 1.2); b.rotation = -PI / 4 * Math.min(1, u * 4); s.s.grain(parmi(["fumee0", "fumee1"]), { x: b.x, y: b.y + 34, taille: hasard(24, 46), teinte: parmi([0xf08a2c, 0xcfc3a6]), alpha: 0.8, couche: "bas", vx: hasard(-50, 50), vy: hasard(80, 200), vie: 0.5, vers: 1.6 }); }); void versCompteur(s, "goutte0", m, "[data-energy]", 2, 26, 0x5b9bd5); },
  "toque": async (s, b, _k, m) => { await s.s.anim(420, (u) => { b.y = m.y - Math.sin(u * PI) * 110; b.rotation = 2 * PI * u; }); for (let i = s.s.nombre(12); i--;) s.s.grain("etoile5", { ...m, taille: hasard(12, 24), teinte: parmi([OR, ROUGE, VERT, 0x5b9bd5]), vx: hasard(-190, 190), vy: hasard(-260, -40), poids: 500, vrille: 6, vie: 0.8 }); },
  // --- d'autres objets gardés
  // elle s'enroule autour du personnage
  "echarpe": async (s, b, k, m, h, t) => { const g = (h.l * 0.9) / t, a = { x: h.x, y: h.y + h.l * 0.06 }; await s.s.anim(360, (u) => { const e = douce(u), w = (1 - e) * 2 * PI; b.position.set(mix(m.x, a.x, e) + Math.sin(w) * h.l * 0.5 * (1 - e), mix(m.y, a.y, e)); b.scale.set(k * mix(1, g, e) * Math.cos(w), k * mix(1, g, e)); b.alpha = 1 - 0.25 * e; }); b.scale.set(k * g); onde(s, h, h.l * 0.95, ROUGE, 300); },
  // les mains devant, en garde
  "gants": async (s, b, k, m, h, t) => { const g = (h.l * 0.7) / t, a = { x: h.x + h.l * 0.3, y: h.y }; await s.s.anim(260, (u) => { const e = rebond(u); b.position.set(mix(m.x, a.x, e), mix(m.y, a.y, e)); b.scale.set(k * mix(1, g, e)); }); onde(s, a, h.l * 0.7, 0x5b9bd5, 280); await s.s.pause(90); },
  // un gros câlin
  "peluche": async (s, b, k, m, h) => { const a = { x: h.x + h.l * 0.22, y: h.y + h.l * 0.06 }; await vol(s, b, m, a, 170); const c = mot("♥", ROUGE); for (let i = s.s.nombre(5); i--;) s.s.grain(c, { x: a.x + hasard(-26, 26), y: a.y - 14, taille: hasard(26, 42), vx: hasard(-40, 40), vy: hasard(-150, -80), vie: 0.8, attente: hasard(0, 0.2), vrille: hasard(-1, 1) }); await s.s.anim(280, (u) => { const v = Math.sin(u * 2 * PI) * 0.12; b.scale.set(k * (1 - v), k * (1 + v)); }); },
  // la carte se retourne, et l'idée jaillit
  "joker": async (s, b, k, m) => { await s.s.anim(330, (u) => { b.scale.set(k * Math.cos(u * 4 * PI), k); b.y = m.y - Math.sin(u * PI) * 34; }); for (let i = s.s.nombre(12); i--;) s.s.grain("etoile5", { ...m, taille: hasard(12, 26), teinte: parmi([OR, 0x7a4fb5, ROUGE]), vx: hasard(-200, 200), vy: hasard(-240, -20), frein: 2, vrille: 6, vie: 0.7, vers: 0.2 }); },
  // une mélodie un peu fausse s'enroule vers les monstres
  "flute": async (s, b, _k, m, h) => { await vol(s, b, m, { x: h.x + h.l * 0.3, y: h.y - h.l * 0.05 }, 140); const l = ennemis(s), z = l[0] ?? h, n = await s.texture(dessin("note"), 200, true), de = { x: b.x, y: b.y }; for (let i = 0; i < 5; i++) { const p = s.s.poser(n, { ...de, taille: 44, alpha: 0 }), a = l[i % (l.length || 1)] ?? z; void s.s.pause(1 + i * 70).then(() => s.s.anim(430, (u) => { p.alpha = Math.min(1, u * 6, (1 - u) * 5); p.position.set(mix(de.x, a.x, u), mix(de.y, a.y, u) + Math.sin(u * 13 + i) * 26); p.rotation = Math.sin(u * 13) * 0.4; })).then(() => p.destroy()); } await s.s.anim(380, (u) => { b.rotation = Math.sin(u * 16) * 0.14; }); },
  // une figure sous les pieds du personnage
  "skateboard": async (s, b, _k, m, h) => { const y = h.bas - 8; await s.s.anim(480, (u) => { const v = Math.min(1, u * 2.6), w = Math.max(0, u - 0.38) / 0.62; b.position.set(mix(m.x, h.x - h.l * 0.4, v) + w * h.l * 1.2, mix(m.y, y, douce(v)) - Math.sin(w * PI) * h.l * 0.4); b.rotation = w * 2 * PI; }); s.poussiere({ ...h, x: h.x + h.l * 0.7 }); },
  // la cible se colle sur un monstre, et trois fléchettes s'y plantent
  "flechettes": async (s, b, k, m, _h, t) => { const l = ennemis(s), z = parmi(l.length ? l : [s.heros()]), g = (z.l * 0.62) / t; await s.s.anim(210, (u) => { const e = douce(u); b.position.set(mix(m.x, z.x, e), mix(m.y, z.y, e) - Math.sin(u * PI) * 40); b.scale.set(k * mix(1, g, e)); b.rotation = e * 2 * PI; }); b.rotation = 0; for (let i = 0; i < 3; i++) { const a = { x: z.x + (i - 1) * z.l * 0.11, y: z.y + (i % 2 ? -1 : 1) * z.l * 0.07 }, w = Math.atan2(a.y - m.y, a.x - m.x), f = new Graphics(); f.moveTo(-34, 0).lineTo(0, 0).stroke({ width: 6, color: NUIT, cap: "round" }).poly([-34, 0, -48, -10, -40, 0, -48, 10]).fill(i % 2 ? OR : VERT).stroke({ width: 3, color: NUIT, join: "round" }); f.rotation = w; s.s.ajouter(f, "haut"); void s.s.pause(1 + i * 75).then(() => s.s.anim(110, (u) => f.position.set(mix(m.x, a.x, u), mix(m.y, a.y, u)))).then(() => { onde(s, a, z.l * 0.32, ROUGE, 220); return s.s.pause(260); }).then(() => f.destroy()); } await s.s.pause(480); b.scale.set(k); },
  // on règle la molette, et le défaut apparaît
  "microscope": async (s, b, k) => { await s.s.anim(300, (u) => { b.scale.set(k * (1 + 0.12 * Math.sin(u * 2 * PI))); b.rotation = -0.16 * Math.sin(u * PI); }); for (const z of ennemis(s)) { const g = new Graphics(); s.s.ajouter(g, "haut"); void s.s.anim(420, (u) => { const r = z.l * mix(0.75, 0.3, douce(u)); g.clear().circle(z.x, z.y, r).stroke({ width: 9, color: NUIT }).circle(z.x, z.y, r).stroke({ width: 5, color: 0x8fb8de }).moveTo(z.x - r, z.y).lineTo(z.x - r * 0.6, z.y).moveTo(z.x + r, z.y).lineTo(z.x + r * 0.6, z.y).moveTo(z.x, z.y - r).lineTo(z.x, z.y - r * 0.6).moveTo(z.x, z.y + r).lineTo(z.x, z.y + r * 0.6).stroke({ width: 5, color: ROUGE }); g.alpha = Math.min(1, (1 - u) * 4); }).then(() => g.destroy()); } },
  // gauche, droite, gauche
  "gant-de-boxe": async (s, b, k, m) => { for (let i = 0; i < 3; i++) { await s.s.anim(105, (u) => { const v = Math.sin(u * PI); b.position.set(m.x + v * 56, m.y - (i % 2 ? 1 : -1) * v * 14); b.scale.set(k * (1 + 0.3 * v), k * (1 + 0.12 * v)); }); onde(s, { x: m.x + 60, y: m.y }, 46, i % 2 ? OR : ROUGE, 220); } },
  // un coup dans le mégaphone, et tous les monstres reculent
  "megaphone": async (s, b, k, m) => { const l = ennemis(s), z = l[0] ?? s.heros(), w = Math.atan2(z.y - m.y, z.x - m.x), d = Math.max(120, z.x - m.x + z.l); for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 100).then(async () => { const g = new Graphics(); s.s.ajouter(g, "haut"); await s.s.anim(360, (u) => { g.clear(); for (const [large, c] of [[13, NUIT], [7, OR]] as const) g.moveTo(m.x + Math.cos(w - 0.5) * (40 + d * u), m.y + Math.sin(w - 0.5) * (40 + d * u)).arc(m.x, m.y, 40 + d * u, w - 0.5, w + 0.5).stroke({ width: large, color: c, cap: "round" }); g.alpha = Math.min(1, (1 - u) * 3); }); g.destroy(); }); await s.s.anim(420, (u) => { b.scale.set(k * (1 + 0.16 * Math.abs(Math.sin(u * 3 * PI)))); b.rotation = Math.sin(u * 40) * 0.05; }); s.secouer(8); },
  // un moulinet, une traînée d'étoiles
  "baguette-magique": async (s, b, _k, m, h, t) => { await s.s.anim(460, (u) => { const w = -PI / 2 + u * 2 * PI, r = h.l * 0.6; b.position.set(mix(m.x, h.x + Math.cos(w) * r, Math.min(1, u * 5)), mix(m.y, h.y + Math.sin(w) * r * 0.8, Math.min(1, u * 5))); b.rotation = Math.sin(u * 12) * 0.3; for (let i = s.s.nombre(2); i--;) s.s.grain(parmi(["etoile", "etoile5"]), { x: b.x + t * 0.3, y: b.y - t * 0.3, taille: hasard(14, 34), teinte: parmi([OR, BLANC, 0x7a4fb5]), vx: hasard(-40, 40), vy: hasard(-20, 70), vie: 0.7, vers: 0.2, vrille: 4 }); }); },
  // il se dresse devant le personnage, un bout de carton après l'autre
  "bouclier-en-carton": async (s, b, k, m, h, t) => { const g = (h.l * 0.95) / t, a = { x: h.x + h.l * 0.2, y: h.y }; await s.s.anim(240, (u) => { const e = lance(u); b.position.set(mix(m.x, a.x, e), mix(m.y, a.y, e)); b.scale.set(k * mix(1, g, e)); }); s.secouer(7); onde(s, a, h.l, 0xc9882f, 320); for (let i = s.s.nombre(8); i--;) s.s.grain("carre", { ...a, taille: hasard(10, 20), teinte: parmi([0xc9882f, 0xe3b36a]), vx: hasard(-240, 240), vy: hasard(-300, -60), poids: 900, vrille: hasard(-8, 8), vie: 0.8, sol: h.bas }); await s.s.anim(180, (u) => { b.rotation = Math.sin(u * 20) * 0.08 * (1 - u); }); },
  // elle file dans le ciel et retombe sur chaque monstre
  "etoile-filante": async (s, b, _k, m) => { const l = ennemis(s); await Promise.all(l.map(async (z, i) => { const c = i ? s.s.poser(b.texture, { ...m, taille: 60 }) : b, de = { x: z.x - z.l * 1.6, y: -40 }; c.visible = false; await s.s.pause(1 + i * 80); c.visible = true; await s.s.anim(250, (u) => { c.position.set(mix(de.x, z.x, u), mix(de.y, z.y, u)); s.s.grain("etoile", { x: c.x, y: c.y, taille: hasard(18, 34), teinte: parmi([OR, BLANC]), couche: "bas", vx: hasard(-40, 40), vy: hasard(-40, 40), vie: 0.45, vers: 0.2 }); }); onde(s, z, z.l * 0.8, OR, 320); gicler(s, z, 8, 360, [OR, BLANC], { t: 16 }); s.secouer(6); if (i) c.destroy(); })); },
  "carnet-d-or": tourne, "boite-a-gouter": tourne, "photo-de-classe": tourne,
  "cahier-neuf": tourne, "medaille": tourne, "carte-de-fidelite": tourne,
  "tickets-de-cantine": tourne, "bougie": tourne, "disquette": tourne, "paire-de-ciseaux": tourne,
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

