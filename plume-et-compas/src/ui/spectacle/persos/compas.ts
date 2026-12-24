// Le Compas : tout est construit. Rosaces, figures nettes, bouclier gradué qui
// renvoie les coups, monstre coupé en parts égales ; et le Dragon.

import { Graphics } from "pixi.js";
import { hote } from "../hote.ts";
import { couleurs } from "../perso.ts";
import type { Perso } from "../perso.ts";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Couche, Nom, Point } from "../scene.ts";
import { BLANC, FLAMME, OR, css } from "../teintes.ts";
import type { Spectacle, Zone } from "../spectacle.ts";

const c = couleurs("compas"), PI = Math.PI;
const FLAMMES: Nom[] = ["flamme0", "flamme1", "flamme2", "flamme3"];

/** Un arc isolé : sans ce déplacement, le crayon relie l'arc précédent. */
const arc = (g: Graphics, x: number, y: number, r: number, a: number, b: number): Graphics => g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r).arc(x, y, r, a, b);

/** La rosace à six pétales, tracée au compas : même écartement du début à la fin. */
async function rosace(s: Spectacle, z: Point, r: number, o: { ms: number; tenue: number; trait?: number; fond?: number; couche?: Couche; tourne?: number }): Promise<void> {
  const g = new Graphics(), e = o.trait ?? Math.max(4, r * 0.055);
  g.position.set(z.x, z.y);
  s.s.ajouter(g, o.couche ?? "haut");
  const lignes = (u: number): void => {
    for (let k = 0; k < 6; k++) { const a = (k * PI) / 3 + PI, w = (PI / 3) * u; arc(g, r * Math.cos(a - PI), r * Math.sin(a - PI), r, a - w, a + w); }
    arc(g, 0, 0, r, -PI / 2, -PI / 2 + 2 * PI * u);
  };
  const petales = (u: number): void => {
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3, b = a - PI / 3, d = a + PI / 3; // le pétale va du centre au sommet d'angle a
      g.moveTo(0, 0).arc(r * Math.cos(b), r * Math.sin(b), r, b + PI, b + (2 * PI) / 3, true).arc(r * Math.cos(d), r * Math.sin(d), r, d - (2 * PI) / 3, d - PI, true).fill({ color: k % 2 ? c.feu : c.vif, alpha: 0.85 * u });
    }
  };
  await s.s.anim(o.ms, (t) => { const u = douce(t); g.clear(); lignes(u); g.stroke({ width: e * 2.1, color: o.fond ?? BLANC, cap: "round" }); lignes(u); g.stroke({ width: e, color: c.encre, cap: "round" }); g.rotation = (o.tourne ?? 0.5) * u; });
  await s.s.anim(o.tenue, (t) => {
    g.clear(); petales(t < 0.25 ? t * 4 : 1); lignes(1); g.stroke({ width: e, color: c.encre, cap: "round" });
    g.scale.set(1 + 0.12 * Math.sin(Math.min(1, t * 3) * PI)); g.alpha = Math.min(1, (1 - t) * 2.4);
  });
  g.destroy();
}
/** Des figures partent en étoile, à angles réguliers. */
function figures(s: Spectacle, z: Zone, n: number, v: number): void {
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; s.s.grain(c.grains[i % 4]!, { x: z.x, y: z.y, taille: hasard(18, 30), teinte: c.teintes[i % 4], vx: Math.cos(a) * v, vy: Math.sin(a) * v, frein: 2.4, vrille: 5, vie: 0.8, vers: 0.3 }); }
}
function ondes(s: Spectacle, z: Point, r: number): void {
  const o = s.s.poser("anneau", { ...z, taille: r * 2.2, teinte: c.vif, couche: "bas" }), k = o.scale.x;
  void s.s.anim(380, (u) => { o.scale.set(k * (0.8 + 0.7 * douce(u))); o.alpha = 0.7 * (1 - u); }).then(() => o.destroy());
}
function souffle(s: Spectacle, x: number, y: number, n: number, vx: number, vy: number, t: number): void {
  for (let i = s.s.nombre(n); i--;) s.s.grain(parmi(FLAMMES), { x, y, taille: hasard(0.5, 1.1) * t, teinte: parmi([FLAMME, OR, 0xff7a2e]), couche: "lumiere", tour: hasard(0, 6), vx: vx * hasard(0.7, 1.2) + hasard(-40, 40), vy: vy + hasard(-90, 90), vrille: hasard(-4, 4), frein: 0.8, vie: hasard(0.4, 0.75), vers: 2.1, alpha: 0.9 });
}

export const compas: Perso = {
  c,
  trace(s, _c, x, y, cap) {
    // une ligne de construction, en pointillés
    s.s.grain("goutte2", { x, y, taille: 24, hauteur: 0.45, tour: cap, teinte: c.encre, couche: "bas", vx: 0, vy: 0, vie: 0.5 });
    if (Math.random() < 0.6 * s.s.qualite) s.s.grain(parmi(c.grains), { x, y, taille: hasard(9, 18), teinte: parmi(c.teintes), couche: "bas", vx: hasard(-70, 70), vy: hasard(-70, 70), vrille: 6, vie: 0.5, vers: 0.2 });
  },
  coup(s, carte, z, _el, f) {
    if (carte.geste === "eclair" || carte.geste === "coupe") return false;
    const r = z.l * 0.6 * Math.min(1.25, f);
    if (carte.geste === "compas") { s.cercle(z, f); void s.s.pause(280).then(() => rosace(s, z, r * 0.95, { ms: 160, tenue: 420 })); return true; }
    void rosace(s, z, r, { ms: 230, tenue: 460 });
    void s.s.pause(230).then(() => { figures(s, z, 12, 420 * f); ondes(s, z, r); s.secouer(5 * f); });
    s.s.tacher("anneau", z.x, z.bas, z.l * 1.3, css(c.lavis), 0.6);
    return true;
  },
  garde(s, z, t) {
    // le bouclier est gradué comme un rapporteur
    const g = new Graphics(), r = t * 0.62;
    for (let i = 0; i < 36; i++) { const a = (i * PI) / 18, l = i % 9 ? (i % 3 ? 0.07 : 0.12) : 0.2; g.moveTo(Math.cos(a) * r, Math.sin(a) * r).lineTo(Math.cos(a) * r * (1 - l), Math.sin(a) * r * (1 - l)); }
    g.stroke({ width: 3, color: c.encre, cap: "round" });
    const h = new Graphics();
    for (let i = 0; i < 3; i++) arc(h, 0, 0, r * 1.1, (i * 2 * PI) / 3, (i * 2 * PI) / 3 + 1.3);
    h.stroke({ width: 7, color: c.vif, cap: "round" });
    for (const x of [g, h]) { x.position.set(z.x, z.y); s.s.ajouter(x, "haut"); }
    void s.s.anim(680, (u) => { const k = rebond(Math.min(1, u * 2.4)); g.scale.set(0.5 + 0.5 * k); h.scale.set(1.5 - 0.5 * k); g.rotation = u * 0.9; h.rotation = -u * 2.6; g.alpha = h.alpha = Math.min(1, (1 - u) * 2.2); }).then(() => { g.destroy(); h.destroy(); });
  },
  async riposte(s, z) {
    // le coup repart d'où il vient
    const h = s.heros(), de = { x: h.x + Math.sign(z.x - h.x) * h.l * 0.45, y: h.y }, cap = Math.atan2(z.y - de.y, z.x - de.x), g = new Graphics();
    const l = s.s.poser("lune", { ...de, taille: Math.max(90, h.l), tour: cap, teinte: c.vif }), fond = s.s.poser("lune", { ...de, taille: Math.max(100, h.l * 1.12), tour: cap, teinte: c.encre, couche: "bas" });
    s.s.ajouter(g, "haut");
    await s.s.anim(240, (u) => {
      const e = lance(u), x = de.x + (z.x - de.x) * e, y = de.y + (z.y - de.y) * e;
      l.position.set(x, y); fond.position.set(x - Math.cos(cap) * 6, y - Math.sin(cap) * 6);
      g.clear().moveTo(de.x, de.y).lineTo(x, y).stroke({ width: 13, color: c.encre, cap: "round" }).moveTo(de.x, de.y).lineTo(x, y).stroke({ width: 7, color: c.vif, cap: "round" }).moveTo(de.x, de.y).lineTo(x, y).stroke({ width: 2.5, color: c.clair, cap: "round" });
    });
    l.destroy(); fond.destroy();
    void s.s.anim(260, (u) => { g.alpha = 1 - u; }).then(() => g.destroy());
    void rosace(s, z, z.l * 0.36, { ms: 120, tenue: 340 });
    s.gouttes(z, 9, 0.8);
    s.secouer(5);
  },
  async mort(s, el, z) {
    await s.s.pause(170);
    // coupé en huit parts égales, comme un disque
    const o = { x: 0.5, y: 0.5 }, bord = [[1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5], [0, 0], [0.5, 0], [1, 0]].map(([x, y]) => ({ x: x!, y: y! })), mi = bord.map((p) => ({ x: (p.x + 0.5) / 2, y: (p.y + 0.5) / 2 }));
    const parts = await s.morceaux(el, z, bord.flatMap((p, i) => { const j = (i + 1) % 8; return [[o, mi[i]!, mi[j]!], [mi[i]!, p, bord[j]!], [mi[i]!, bord[j]!, mi[j]!]]; }));
    const g = new Graphics(), y = z.y - z.l * 0.02, r = z.l * 0.62;
    s.s.ajouter(g, "haut");
    await s.s.anim(230, (u) => {
      g.clear();
      for (let i = 0; i < 4; i++) { const a = (i * PI) / 4, k = r * douce(u); g.moveTo(z.x - Math.cos(a) * k, y - Math.sin(a) * k).lineTo(z.x + Math.cos(a) * k, y + Math.sin(a) * k); }
      arc(g, z.x, y, r, -PI / 2, -PI / 2 + 2 * PI * douce(u)).stroke({ width: 5, color: c.encre, cap: "round" });
    });
    s.secouer(8);
    ondes(s, z, r);
    // chaque part glisse le long de sa bissectrice
    const cap = (m: { dx: number; dy: number }): number => (Math.floor(Math.atan2(m.dy + 0.05, m.dx) / (PI / 4)) + 0.5) * (PI / 4);
    await s.s.anim(330, (u) => { for (const m of parts) { const a = cap(m), k = z.l * 0.17 * rebond(u); m.m.position.set(m.x + Math.cos(a) * k, m.y + Math.sin(a) * k); } g.alpha = 1 - u; });
    g.destroy();
    for (const m of parts) { const a = cap(m); s.s.lancer(m.m, { x: 0, y: 0, taille: 0, vx: Math.cos(a) * hasard(180, 300), vy: Math.sin(a) * 160 - hasard(160, 260), poids: 1200, vrille: Math.cos(a) * 4, vie: 1.1, vers: 0.8, sol: z.bas }); }
    figures(s, z, 16, 560);
    s.s.tacher("anneau", z.x, z.bas, z.l * 1.7, css(c.lavis), 0.8);
  },
  async legende(s, art) {
    const o = { x: innerWidth / 2, y: innerHeight * 0.5 }, t = Math.min(innerWidth * 0.92, innerHeight * 0.66), tx = await s.texture(hote.svgs[art] ?? "", 640);
    void s.s.assombrir(0.8, 220, 0x052420);
    void rosace(s, o, t * 0.56, { ms: 420, tenue: 1350, trait: 5, fond: c.vif, couche: "bas", tourne: 1.2 });
    const halo = s.s.poser("halo", { ...o, taille: t * 1.9, teinte: 0x1f8f7e, alpha: 0, couche: "bas" }), clair = s.s.poser("tache4", { ...o, taille: t * 1.02, teinte: 0xd9fff5, alpha: 0 });
    await s.s.pause(260);
    const b = s.s.poser(tx, { ...o, taille: t }), k = b.scale.x, kc = clair.scale.x;
    s.secouer(9);
    let feu = 0;
    await s.s.anim(1400, (u) => {
      const e = Math.min(1, u * 3), fin = Math.min(1, (1 - u) * 6), crache = u > 0.38 && u < 0.84;
      b.position.set(o.x + Math.sin(u * 9) * t * 0.03 - (crache ? t * 0.04 : 0), o.y + t * 0.6 * (1 - rebond(e)));
      b.scale.set(k * (0.5 + 0.5 * rebond(e))); b.rotation = (1 - e) * -0.9 + Math.sin(u * 11) * 0.05 + (crache ? 0.06 : 0); b.alpha = fin;
      clair.scale.set(kc * rebond(e)); clair.rotation = u * 0.8; clair.alpha = 0.9 * fin; halo.alpha = 0.7 * e * fin;
      if (crache && (feu += 1) % 2) souffle(s, b.x + t * 0.36, b.y - t * 0.16, 3, innerWidth * 0.75, 60, t * 0.26);
    });
    [b, halo, clair].forEach((x) => x.destroy());
    void s.s.assombrir(0, 350);
  },
};
