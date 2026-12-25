// Chapitre 1 : le Gribouillis se dévide, le Cartable se vide, le Nuage gronde.

import { Graphics } from "pixi.js";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Point } from "../scene.ts";
import { BLANC, FUMEES, NUIT, OR, css } from "../teintes.ts";
import { PI, double, fumer, gicler, jeter, mix, onde, tracer } from "./commun.ts";
import type { Boss } from "./commun.ts";
import { dessin, mot } from "../outils.ts";

const TRAIT = 0x3d4680, CLAIR = 0x6d7ac0;
/** Un gribouillis en boule : des boucles de travers autour d'un centre. */
const pelote = (o: Point, r: number, n: number): Point[] => {
  const a = hasard(0, 6), b = hasard(2.1, 2.9);
  return Array.from({ length: n }, (_, i) => { const w = i * 0.21, q = r * (0.35 + 0.65 * Math.abs(Math.sin(w * 0.37 + a))); return { x: o.x + Math.cos(w * b * 0.5 + a) * q, y: o.y + Math.sin(w * 1.13 + a) * q }; });
};
const gribouillis: Boss = {
  nuit: 0x12152f, lueur: 0x5a68b8,
  async entree(s, { b, k, o, t }) {
    // des traits de crayon s'emmêlent jusqu'à former un monstre
    const g = new Graphics(), l = [0, 1, 2, 3].map(() => pelote(o, t * 0.42, 220));
    s.s.ajouter(g, "haut"); b.alpha = 0;
    await s.s.anim(1150, (u) => { g.clear(); l.forEach((p, i) => { const v = Math.min(1, Math.max(0, u * 1.9 - i * 0.28)); if (v > 0) tracer(g, p, v, 9 - i, [CLAIR, TRAIT, BLANC, TRAIT][i]!); }); });
    s.secouer(8);
    await s.s.anim(300, (u) => { b.alpha = Math.min(1, u * 3); b.scale.set(k * (0.8 + 0.2 * rebond(u))); g.alpha = 1 - u; });
    g.destroy();
  },
  async special(s, z, sur, el) {
    // une tornade de gribouillis traverse la page
    const d = await double(s, el, z), g = new Graphics();
    s.s.ajouter(g, "haut");
    await s.s.anim(1000, (u) => {
      const e = u < 0.25 ? 0 : lance((u - 0.25) / 0.75), x = mix(z.x, sur.x, e), y = mix(z.y, sur.y, e), h = z.l * (0.5 + 0.9 * Math.min(1, u * 3)) * (1 - 0.2 * e);
      d.b.rotation = Math.sin(u * 60) * 0.14; d.b.scale.set(d.k * (1 + 0.08 * Math.sin(u * 45)));
      g.clear();
      for (let j = 0; j < 3; j++) { const l: Point[] = []; for (let i = 0; i <= 70; i++) { const v = i / 70, w = v * 26 + u * 40 + j * 2.1, r = h * 0.12 + h * 0.42 * v; l.push({ x: x + Math.cos(w) * r + Math.sin(u * 14 + v * 4) * h * 0.08, y: y + h * 0.5 - h * v + Math.sin(w) * r * 0.24 }); } tracer(g, l, 1, 6 - j, [NUIT, TRAIT, CLAIR][j]!); }
      if (Math.random() < s.s.qualite) gicler(s, { x, y: y + h * 0.4 }, 2, 260, [NUIT, TRAIT], { de: -PI, a: 0 });
    });
    s.secouer(12); d.rendre();
    const l = pelote(sur, sur.l * 0.6, 160);
    void s.s.anim(620, (u) => { g.clear(); tracer(g, l, Math.min(1, u * 3), 5, NUIT); g.alpha = Math.min(1, (1 - u) * 2); }).then(() => g.destroy());
  },
  async mort(s, el, z) {
    // on tire sur le fil : la boule se dévide et disparaît
    const d = await double(s, el, z), g = new Graphics(), fil: Point[] = [];
    s.s.ajouter(g, "haut");
    for (let i = 0; i < 160; i++) { const v = i / 159; fil.push({ x: z.x + v * innerWidth * 0.75 * (z.x > innerWidth / 2 ? -1 : 1) + Math.sin(v * 34) * z.l * 0.24 * (1 - v * 0.5), y: z.y - Math.sin(v * 9) * z.l * 0.35 + Math.cos(v * 34) * z.l * 0.2 }); }
    await s.s.anim(1150, (u) => {
      const v = lance(u); d.b.rotation = v * 26; d.b.scale.set(d.k * Math.max(0.02, 1 - v));
      g.clear(); tracer(g, fil, Math.max(0.02, u), 6, NUIT);
      if (Math.random() < 0.5 * s.s.qualite) gicler(s, z, 1, 260, [NUIT, TRAIT, CLAIR]);
    });
    d.b.destroy();
    s.choc(z, 0.7, CLAIR); s.secouer(10); s.monterEnEtoiles(z);
    await s.s.anim(420, (u) => { g.y = u * u * innerHeight * 0.5; g.alpha = 1 - u; });
    g.destroy();
    s.s.tacher("ratures", z.x, z.bas, z.l * 1.5, css(NUIT), 0.4);
  },
};

const FOURBI = ["card-regle", "card-equerre", "card-compas", "card-gomme", "card-ciseaux", "card-carnet", "card-copie", "card-ballon", "card-stylo-plume", "supply-gouter", "card-calendrier", "supply-antiseche"];
const vider = (s: Parameters<Boss["mort"]>[0], p: Point, n: number, v: number, t: number, sol: number): void => {
  for (let i = 0; i < Math.max(4, s.s.nombre(n)); i++) void jeter(s, FOURBI[i % FOURBI.length]!, p, { vx: hasard(-1, 1) * v, vy: -hasard(0.7, 1.3) * v, taille: t * hasard(0.7, 1.15), sol: sol + hasard(-10, 20), vie: hasard(1.1, 1.7), attente: i * 0.045 });
};
const cartable: Boss = {
  nuit: 0x2a0d12, lueur: 0xd7442f,
  async entree(s, { b, k, o, t }) {
    // il tombe du ciel, trop plein : tout saute au choc
    await s.s.anim(420, (u) => { b.position.set(o.x, mix(-t, o.y, lance(u))); b.scale.set(k * 0.94, k * 1.08); });
    s.secouer(20); fumer(s, { x: o.x, y: o.y + t * 0.45 }, 9, t * 0.4, 0xb98f6a, 260);
    vider(s, { x: o.x, y: o.y - t * 0.3 }, 12, 620, t * 0.24, innerHeight + 200);
    await s.s.anim(560, (u) => { const e = Math.sin(u * 13) * (1 - u); b.position.set(o.x, o.y + e * t * 0.03); b.scale.set(k * (1 + 0.2 * e), k * (1 - 0.24 * e)); });
  },
  async special(s, z, sur, el) {
    // il se secoue et vide tout sur la page
    const d = await double(s, el, z);
    await s.s.anim(380, (u) => { d.b.rotation = Math.sin(u * 40) * 0.16; d.b.scale.set(d.k * (1 + 0.14 * u), d.k * (1 - 0.1 * u)); });
    for (let i = 0; i < Math.max(5, s.s.nombre(16)); i++) {
      const T = hasard(0.55, 0.85), dx = mix(z.x, sur.x, hasard(0.1, 1.15)) - z.x, dy = sur.bas - z.y;
      void jeter(s, FOURBI[i % FOURBI.length]!, { x: z.x, y: z.y - z.l * 0.2 }, { vx: dx / T, vy: (dy - 650 * T * T) / T, taille: z.l * hasard(0.24, 0.4), sol: sur.bas + hasard(-10, 30), vie: 1.7, attente: i * 0.03 });
    }
    await s.s.anim(620, (u) => { const e = 1 - u; d.b.rotation = -0.5 * Math.sin(Math.min(1, u * 1.6) * PI) + Math.sin(u * 60) * 0.06 * e; d.b.y = z.y - Math.abs(Math.sin(u * 9)) * z.l * 0.12 * e; });
    s.secouer(8); d.rendre();
  },
  async mort(s, el, z) {
    // il gonfle, crache tout ce qu'il avait avalé, et retombe à plat
    const d = await double(s, el, z), bas = z.y + z.l * 0.42;
    d.b.anchor.set(0.5, 0.92); d.b.y = bas;
    await s.s.anim(520, (u) => { const e = 1 + 0.28 * u + 0.05 * Math.sin(u * 50); d.b.scale.set(d.k * e); });
    s.secouer(16); s.choc(z, 1.2, OR); vider(s, z, 22, 880, z.l * 0.34, z.bas);
    await s.s.anim(650, (u) => { const e = rebond(Math.min(1, u * 1.4)); d.b.scale.set(d.k * mix(1.28, 1.35, e), d.k * mix(1.28, 0.09, e)); d.b.alpha = Math.min(1, (1 - u) * 4); });
    d.b.destroy(); s.poussiere(z);
  },
};

const PLUIE = 0x8fb8de;
const pleuvoir = (s: Parameters<Boss["mort"]>[0], z: { x: number; y: number; l: number }, n: number, sol: number, tache = true): void => {
  for (let i = s.s.nombre(n); i--;) s.s.grain("goutte2", { x: z.x + hasard(-0.42, 0.42) * z.l, y: z.y + z.l * 0.1, taille: hasard(10, 22), hauteur: 0.5, tour: PI / 2, teinte: parmi([PLUIE, TRAIT]), vx: hasard(-15, 15), vy: hasard(200, 420), poids: 900, vie: 1.4, attente: hasard(0, 0.7), sol: sol + hasard(-6, 18), auSol: (x, y) => { if (tache) s.s.tacher("goutte1", x, y, hasard(16, 34), css(PLUIE), 0.35); } });
};
const nuage: Boss = {
  nuit: 0x11162a, lueur: 0x8fb8de,
  async entree(s, { b, k, o, t }) {
    // des nuées s'amassent ; trois éclairs, et il est là
    b.alpha = 0;
    for (let i = s.s.nombre(26); i--;) { const a = hasard(0, 2 * PI), r = t * hasard(0.9, 1.5); s.s.grain(parmi(FUMEES), { x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r * 0.6, taille: t * hasard(0.4, 0.8), teinte: parmi([0xb9b6c9, 0x8d90a8]), alpha: 0.85, vx: -Math.cos(a) * r * 1.5, vy: -Math.sin(a) * r * 0.9, frein: 0.6, vie: hasard(0.9, 1.3), vers: 1.2 }); }
    await s.s.pause(620);
    for (const ms of [130, 110, 200]) {
      const e = s.s.poser(parmi(["eclair0", "eclair1"] as const), { x: o.x + hasard(-0.4, 0.4) * t, y: o.y + t * 0.2, taille: innerHeight * 0.95, teinte: 0xfff0b0, couche: "lumiere" });
      b.alpha = 1; b.tint = 0x222846; s.secouer(7);
      await s.s.anim(ms, (u) => { e.alpha = 1 - u * 0.6; }); e.destroy(); b.alpha = ms === 200 ? 1 : 0.25;
    }
    b.tint = 0xffffff;
    await s.s.anim(260, (u) => { b.scale.set(k * (0.86 + 0.14 * rebond(u))); });
  },
  async special(s, z, sur, el) {
    const d = await double(s, el, z), haut = Math.max(z.l * 0.5, sur.y - sur.l * 1.7);
    void s.s.assombrir(0.7, 260, 0x11162a);
    pleuvoir(s, z, 14, z.bas);
    await s.s.anim(620, (u) => { const e = douce(u); d.b.position.set(mix(z.x, sur.x, e), mix(z.y, haut, e)); d.b.scale.set(d.k * (1 + 0.25 * e)); d.b.tint = u > 0.5 ? 0x9aa0c4 : 0xffffff; });
    await s.s.anim(160, (u) => { d.b.y = haut - Math.sin(u * PI) * 24; d.b.scale.set(d.k * 1.25 * (1 + 0.1 * u), d.k * 1.25 * (1 - 0.12 * u)); });
    s.foudre(sur, 1.3, haut); s.secouer(20);
    pleuvoir(s, { x: sur.x, y: haut, l: z.l }, 18, sur.bas);
    await s.s.pause(330);
    await s.s.anim(420, (u) => { const e = douce(u); d.b.position.set(mix(sur.x, z.x, e), mix(haut, z.y, e)); d.b.scale.set(d.k * mix(1.25, 1, e)); d.b.tint = 0xffffff; });
    d.rendre();
  },
  async mort(s, el, z) {
    // il pleure tout ce qu'il a, et le soleil revient
    const d = await double(s, el, z);
    pleuvoir(s, z, 60, z.bas);
    await s.s.anim(1050, (u) => { d.b.scale.set(d.k * mix(1, 0.3, lance(u)) * (1 + 0.05 * Math.sin(u * 50)), d.k * mix(1, 0.3, lance(u))); d.b.y = z.y - z.l * 0.1 * u; d.b.alpha = Math.min(1, (1 - u) * 4); });
    d.b.destroy(); fumer(s, z, 6, z.l * 0.3, 0xe8dfca, 120);
    const g = new Graphics(), r = z.l * 0.3, bandes = [0xd7442f, OR, 0x4c9a4a, 0x3d7fc4, 0x7a4fb5];
    s.s.ajouter(g, "haut");
    const soleil = s.s.poser("halo", { ...z, taille: z.l * 1.6, teinte: 0xffd76a });
    onde(s, z, z.l, OR);
    void s.s.anim(1500, (u) => {
      const e = rebond(Math.min(1, u * 3)), w = Math.min(1, u * 2.4); g.clear();
      bandes.forEach((c, i) => { const q = z.l * (0.78 - i * 0.055); g.moveTo(z.x - q, z.bas).arc(z.x, z.bas, q, PI, PI + PI * w).stroke({ width: z.l * 0.058, color: c }); });
      for (let i = 0; i < 12; i++) { const a = (i * PI) / 6 + u, q = r * e; g.moveTo(z.x + Math.cos(a) * q * 1.2, z.y + Math.sin(a) * q * 1.2).lineTo(z.x + Math.cos(a) * q * 1.55, z.y + Math.sin(a) * q * 1.55).stroke({ width: 7, color: NUIT, cap: "round" }); }
      g.circle(z.x, z.y, r * e).fill(OR).stroke({ width: 7, color: NUIT });
      g.alpha = Math.min(1, (1 - u) * 3.5); soleil.alpha = 0.7 * g.alpha;
    }).then(() => { g.destroy(); soleil.destroy(); });
    s.monterEnEtoiles(z);
    await s.s.pause(420);
  },
};
const LIVRES = ["livre1", "livre3", "livre2"];
/** Des livres posés à plat les uns sur les autres : `u` dit où en est chacun. */
const devoirs: Boss = {
  nuit: 0x141a33, lueur: 0x6d7ac0,
  async entree(s, { b, k, o, t }) {
    // les cahiers tombent un par un, la pile monte, puis elle ouvre les yeux
    b.alpha = 0;
    const tx = await Promise.all(LIVRES.map((n) => s.texture(dessin(n), 300))), l = Array.from({ length: 6 }, (_, i) => ({ s: s.s.poser(tx[i % 3]!, { x: o.x, y: -t, taille: t * 0.62, hauteur: 0.42 }), y: o.y + t * (0.34 - i * 0.14), dx: (i % 2 ? 1 : -1) * t * 0.03, r: hasard(-0.08, 0.08), v: false }));
    await s.s.anim(1050, (u) => l.forEach((c, i) => {
      const v = Math.min(1, Math.max(0, u * 3.6 - i * 0.52));
      c.s.position.set(o.x + c.dx, mix(-t * 0.6, c.y, lance(v))); c.s.rotation = c.r * v + (1 - v) * 0.5 * (i % 2 ? 1 : -1);
      if (v >= 1 && !c.v) { c.v = true; s.secouer(6 + i); fumer(s, { x: o.x, y: c.y + t * 0.05 }, 4, t * 0.22, 0xc9b98f, 240); }
    }));
    await s.s.anim(160, (u) => l.forEach((c) => { c.s.x = o.x + c.dx + Math.sin(u * 40) * t * 0.02; }));
    s.secouer(18); onde(s, o, t * 0.75, CLAIR); b.alpha = 1;
    void s.s.anim(160, (u) => l.forEach((c) => { c.s.alpha = 1 - u; })).then(() => l.forEach((c) => c.s.destroy()));
    await s.s.anim(300, (u) => { const e = rebond(u); b.scale.set(k * (1.2 - 0.2 * e), k * (0.72 + 0.28 * e)); });
  },
  async special(s, z, sur, el) {
    // elle penche, penche… et toute la pile s'écroule sur le personnage
    const d = await double(s, el, z), sens = Math.sign(sur.x - z.x) || -1, tx = await Promise.all(LIVRES.map((n) => s.texture(dessin(n), 300)));
    d.b.anchor.set(0.5, 0.94); const pied = z.y + z.l * 0.44; d.b.y = pied;
    await s.s.anim(420, (u) => { d.b.rotation = sens * (0.1 + 0.34 * douce(u)) * Math.min(1, u * 4) + Math.sin(u * 44) * 0.03; });
    const c = Math.min(sur.l * 0.95, innerWidth * 0.3), n = 7, l = Array.from({ length: n }, (_, i) => ({ b: s.s.poser(tx[i % 3]!, { x: z.x, y: z.y - z.l * 0.3, taille: c, hauteur: 0.42 }), y: sur.bas - c * 0.14 - i * c * 0.2, x: Math.max(c * 0.55, Math.min(innerWidth - c * 0.55, sur.x)) + (i % 2 ? 1 : -1) * c * 0.06, r: hasard(-0.12, 0.12), v: false }));
    for (const x of l) x.b.visible = false;
    await s.s.anim(900, (u) => {
      d.b.rotation = sens * 0.44 * (1 - douce(Math.max(0, u * 1.4 - 0.4))); d.b.scale.set(d.k * (1 - 0.16 * Math.sin(Math.min(1, u * 1.2) * PI)));
      l.forEach((x, i) => {
        const v = Math.min(1, Math.max(0, u * 2.4 - i * 0.22)); x.b.visible = v > 0;
        x.b.position.set(mix(z.x + sens * z.l * 0.2, x.x, v), mix(z.y - z.l * 0.35, x.y, lance(v)) - Math.sin(v * PI) * innerHeight * 0.2); x.b.rotation = x.r * v + (1 - v) * sens * 3;
        if (v >= 1 && !x.v) { x.v = true; s.secouer(7 + i * 2); fumer(s, { x: x.x, y: x.y }, 3, c * 0.3, 0xc9b98f, 200); }
      });
    });
    s.s.arret(60); s.secouer(20); onde(s, sur, sur.l * 1.4, NUIT); d.rendre();
    void s.s.pause(260).then(() => { for (const [i, x] of l.entries()) s.s.lancer(x.b, { x: 0, y: 0, taille: 1, vx: hasard(-520, 520), vy: hasard(-620, -200) - i * 30, poids: 1500, vrille: hasard(-7, 7), vie: hasard(0.7, 1), sol: sur.bas + 10 }); });
  },
  async mort(s, el, z) {
    // tout est rendu : la pile se défait, un livre après l'autre, coché de vert
    const d = await double(s, el, z), tx = await Promise.all(LIVRES.map((n) => s.texture(dessin(n), 300))), ok = mot("✓", 0x2f9c8f);
    await s.s.anim(380, (u) => { d.b.x = z.x + Math.sin(u * 50) * 7 * u; d.b.scale.set(d.k * (1 + 0.1 * u), d.k * (1 - 0.18 * u)); });
    s.choc(z, 0.8, OR); s.secouer(14); d.b.destroy(); fumer(s, z, 9, z.l * 0.5, 0xc9b98f, 260);
    for (let i = 0; i < 9; i++) {
      const p = { x: z.x + hasard(-0.2, 0.2) * z.l, y: z.bas - (i / 9) * z.l * 0.8 }, t = z.l * 0.42, a = 0.05 * i, vx = hasard(-1, 1) * 420, vy = -hasard(420, 900);
      s.s.grain(tx[i % 3]!, { ...p, taille: t, vx, vy, poids: 1100, vrille: hasard(-5, 5), vie: 1.6, attente: a, sol: z.bas + hasard(-6, 20) });
      if (i % 2) s.s.grain(ok, { x: p.x + vx * 0.25, y: p.y + vy * 0.3, taille: t * 0.8, vx: vx * 0.2, vy: -90, vie: 0.9, attente: a + 0.22, vers: 1.3 });
    }
    s.monterEnEtoiles(z); await s.s.pause(1000);
  },
};
export const BROUILLON: Record<string, Boss> = { gribouillis, "cartable-sans-fond": cartable, "nuage-d-excuses": nuage, "pile-de-devoirs": devoirs };
