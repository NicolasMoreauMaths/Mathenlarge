// Les 12 élites : une entrée courte et un grand coup chacune. Plus simple que
// pour un boss, mais on reconnaît tout de suite à qui on a affaire.

import { Graphics } from "pixi.js";
import { double, fumer, gicler, onde, tracer } from "./boss/commun.ts";
import type { Boss } from "./boss/commun.ts";
import { PI, dessin, mix, mot } from "./outils.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import { brut } from "./spectacle.ts";
import type { Spectacle, Zone } from "./spectacle.ts";
import { BLANC, NUIT, OR, ROUGE, VERT } from "./teintes.ts";

export interface Elite extends Pick<Boss, "nuit" | "lueur" | "entree"> {
  /** jusqu'à l'impact ; la fin se joue pendant que le jeu continue */
  coup(s: Spectacle, z: Zone, sur: Zone, el: HTMLElement): Promise<void>;
}
/** Il tombe de haut, s'écrase et se redresse. */
const tombe = async (s: Spectacle, e: Parameters<Boss["entree"]>[1]): Promise<void> => {
  await s.s.anim(260, (u) => { e.b.position.set(e.o.x, mix(-e.t, e.o.y, lance(u))); });
  s.secouer(12); fumer(s, { x: e.o.x, y: e.o.y + e.t * 0.45 }, 10, e.t * 0.3, 0xc9b98f, 240);
  await s.s.anim(240, (u) => { const r = rebond(u); e.b.scale.set(e.k * (1.25 - 0.25 * r), e.k * (0.7 + 0.3 * r)); });
};
const parenthese = (g: Graphics, x: number, y: number, r: number, sens: number): void => {
  const l: number[] = [];
  for (let i = 0; i <= 20; i++) { const a = mix(-1.15, 1.15, i / 20); l.push(x + sens * (Math.cos(a) * 0.95 - 0.39) * r, y + Math.sin(a) * r * 1.05); }
  for (let i = 20; i >= 0; i--) { const a = mix(-1.15, 1.15, i / 20); l.push(x + sens * (Math.cos(a) * 0.56 - 0.29) * r, y + Math.sin(a) * r * 1.02); }
  g.poly(l).fill(ROUGE).stroke({ width: 6, color: NUIT, join: "round" });
};

export const ELITES: Record<string, Elite> = {
  "parenthese-vorace": {
    nuit: 0x2a0d12, lueur: 0xd7442f,
    async entree(s, { b, k, o, t }) {
      // deux parenthèses arrivent des bords et se referment sur elle
      const g = new Graphics(); s.s.ajouter(g, "haut"); b.alpha = 0;
      await s.s.anim(420, (u) => { const e = lance(u), d = mix(innerWidth * 0.6, t * 0.3, e); g.clear(); parenthese(g, o.x - d, o.y, t * 0.42, -1); parenthese(g, o.x + d, o.y, t * 0.42, 1); });
      s.secouer(10); b.alpha = 1; onde(s, o, t * 0.8, ROUGE);
      await s.s.anim(240, (u) => { g.alpha = 1 - u; b.scale.set(k * (0.75 + 0.25 * rebond(u))); }); g.destroy();
    },
    async coup(s, z, sur) {
      const g = new Graphics(), r = sur.l * 0.78, d = (u: number): number => mix(innerWidth * 0.55, sur.l * 0.22, u); s.s.ajouter(g, "haut");
      const pose = (e: number): void => { g.clear(); parenthese(g, sur.x - d(e), sur.y, r, -1); parenthese(g, sur.x + d(e), sur.y, r, 1); };
      await s.s.anim(330, (u) => pose(lance(u)));
      s.s.arret(70); gicler(s, sur, 16, 520, [ROUGE, BLANC, NUIT]); s.secouer(14);
      void s.s.anim(560, (u) => { pose(u < 0.55 ? 1 + 0.03 * Math.sin(u * 60) : 1 - 0.35 * lance((u - 0.55) / 0.45)); g.alpha = Math.min(1, (1 - u) * 2.5); }).then(() => g.destroy());
    },
  },
  "hypotenuse-tordue": {
    nuit: 0x2a1c08, lueur: 0xf3b32a,
    async entree(s, { b, k, o, t }) {
      // un triangle rectangle se trace, et prend vie
      const g = new Graphics(), a = { x: o.x - t * 0.4, y: o.y - t * 0.4 }, c = { x: o.x - t * 0.4, y: o.y + t * 0.4 }, f = { x: o.x + t * 0.42, y: o.y + t * 0.4 }; s.s.ajouter(g, "haut"); b.alpha = 0;
      const pts = [a, c, f, a].flatMap((p, i, l) => (i ? Array.from({ length: 20 }, (_, j) => ({ x: mix(l[i - 1]!.x, p.x, (j + 1) / 20), y: mix(l[i - 1]!.y, p.y, (j + 1) / 20) })) : [p]));
      await s.s.anim(430, (u) => { g.clear(); tracer(g, pts, u, 14, NUIT); tracer(g, pts, u, 8, BLANC); });
      onde(s, o, t * 0.7, OR); await s.s.anim(240, (u) => { b.alpha = Math.min(1, u * 3); b.scale.set(k * (0.8 + 0.2 * rebond(u))); g.alpha = 1 - u; }); g.destroy();
    },
    async coup(s, z, sur) {
      // les deux petits côtés se tracent sagement, puis le grand claque droit sur le personnage
      const g = new Graphics(), dx = sur.x - z.x, dy = sur.y - z.y, l2 = dx * dx + dy * dy, m = { x: (z.x + sur.x) / 2, y: (z.y + sur.y) / 2 }, r = Math.sqrt(l2) / 2;
      // l'angle droit est sur le cercle qui a le grand côté pour diamètre
      const w = Math.atan2(dy, dx) + (dx < 0 ? 1 : -1) * 1.75, c = { x: m.x + Math.cos(w) * r, y: m.y + Math.sin(w) * r }, ligne = (p: Point, q: Point): Point[] => Array.from({ length: 24 }, (_, i) => ({ x: mix(p.x, q.x, i / 23), y: mix(p.y, q.y, i / 23) }));
      const cote = [...ligne(z, c), ...ligne(c, sur)], grand = ligne(z, sur), n = Math.hypot(z.x - c.x, z.y - c.y) || 1, q = Math.hypot(sur.x - c.x, sur.y - c.y) || 1, e = 20, u1 = { x: (z.x - c.x) / n * e, y: (z.y - c.y) / n * e }, u2 = { x: (sur.x - c.x) / q * e, y: (sur.y - c.y) / q * e };
      s.s.ajouter(g, "haut");
      const base = (u: number): void => { tracer(g, cote, u, 12, NUIT); tracer(g, cote, u, 6, BLANC); if (u >= 1) g.moveTo(c.x + u1.x, c.y + u1.y).lineTo(c.x + u1.x + u2.x, c.y + u1.y + u2.y).lineTo(c.x + u2.x, c.y + u2.y).stroke({ width: 4, color: NUIT }); };
      await s.s.anim(360, (u) => { g.clear(); base(u); });
      await s.s.anim(130, (u) => { g.clear(); base(1); tracer(g, grand, lance(u), 26, NUIT); tracer(g, grand, lance(u), 16, ROUGE); });
      s.s.arret(70); s.secouer(14); onde(s, sur, sur.l * 1.2, ROUGE); gicler(s, sur, 14, 560, [ROUGE, OR, NUIT]);
      void s.s.anim(420, (u) => { const v = grand.map((p, i) => ({ x: p.x - (dy / (2 * r)) * Math.sin((i / 23) * PI * 3 + u * 30) * 16 * (1 - u), y: p.y + (dx / (2 * r)) * Math.sin((i / 23) * PI * 3 + u * 30) * 16 * (1 - u) })); g.clear(); base(1); tracer(g, v, 1, 26 * (1 - u * 0.6), NUIT); tracer(g, v, 1, 16 * (1 - u * 0.6), ROUGE); g.alpha = Math.min(1, (1 - u) * 2); }).then(() => g.destroy());
    },
  },
  "copie-blanche": {
    nuit: 0x1b1f33, lueur: 0xfffdf6,
    async entree(s, { b, k, o, t }) {
      // une feuille descend en se balançant, puis ouvre les yeux
      await s.s.anim(560, (u) => { const e = douce(u); b.position.set(o.x + Math.sin(u * 7) * t * 0.35 * (1 - u), mix(-t * 0.6, o.y, e)); b.rotation = Math.cos(u * 7) * 0.45 * (1 - u); });
      onde(s, o, t * 0.7, BLANC); await s.s.anim(160, (u) => { b.scale.set(k * (1 + 0.08 * Math.sin(u * PI))); });
    },
    async coup(s, z, sur) {
      // la page blanche : tout s'efface sauf le personnage, et les ratures se resserrent
      const g = new Graphics(); s.s.ajouter(g, "haut");
      void s.s.assombrir(0.86, 200, 0xfffdf6);
      const l = Array.from({ length: 5 }, (_, j) => Array.from({ length: 70 }, (_, i) => { const a = i * 0.42 + j * 1.3, r = mix(Math.max(innerWidth, innerHeight) * 0.5, sur.l * 0.5, Math.min(1, i / 58)) * hasard(0.86, 1.14); return { x: sur.x + Math.cos(a) * r, y: sur.y + Math.sin(a) * r * 0.85 }; }));
      await s.s.anim(560, (u) => { g.clear(); l.forEach((p, j) => tracer(g, p, Math.max(0.03, Math.min(1, u * 1.25 - j * 0.05)), 6, j % 2 ? 0x5b6bb5 : NUIT)); });
      s.secouer(16); onde(s, sur, sur.l * 1.3, NUIT); gicler(s, sur, 14, 520, [NUIT, 0x5b6bb5]);
      void s.s.assombrir(0, 420); void s.s.anim(420, (u) => { g.alpha = 1 - u; }).then(() => g.destroy());
    },
  },
  "sonnerie": {
    nuit: 0x2a2008, lueur: 0xf3b32a,
    async entree(s, { b, o, t }) {
      // elle se balance au bout de sa corde
      const y = o.y - t * 0.5; b.anchor.set(0.5, 0);
      await s.s.anim(700, (u) => { const a = Math.sin(u * 15) * 0.6 * (1 - u); b.rotation = a; b.position.set(o.x, mix(-t, y, douce(Math.min(1, u * 2.4)))); });
      b.anchor.set(0.5); onde(s, o, t * 0.9, OR); onde(s, o, t * 0.6, BLANC, 620);
    },
    async coup(s, z, sur, el) {
      // une cloche géante passe au-dessus du personnage : BONG
      const d = await double(s, el, z), t = Math.min(innerHeight * 0.42, sur.l * 2.6), haut = { x: sur.x, y: sur.y - t * 1.02 };
      d.b.anchor.set(0.5, 0.06);
      const sens = z.x > sur.x ? 1 : -1;
      await s.s.anim(240, (u) => { const e = douce(u); d.b.position.set(mix(z.x, haut.x, e), mix(z.y - z.l * 0.44, haut.y, e)); d.b.scale.set(d.k * mix(1, t / z.l, e)); d.b.rotation = -1.1 * sens * e; });
      await s.s.anim(170, (u) => { d.b.rotation = mix(-1.1, 0.12, lance(u)) * sens; });
      s.s.arret(80); s.secouer(20);
      for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 110).then(() => onde(s, { x: sur.x, y: sur.y - t * 0.2 }, t * (0.9 + i * 0.4), i % 2 ? BLANC : OR, 520));
      const m = s.s.poser(mot("BONG !", ROUGE), { x: Math.max(sur.l * 0.95, Math.min(innerWidth - sur.l * 0.95, sur.x)), y: haut.y + t * 0.32, taille: sur.l * 1.7 }), k = m.scale.x;
      void s.s.anim(620, (u) => { m.scale.set(k * rebond(Math.min(1, u * 3))); m.rotation = Math.sin(u * 40) * 0.06 * (1 - u); m.alpha = Math.min(1, (1 - u) * 3); }).then(() => m.destroy());
      void s.s.anim(330, (u) => { d.b.rotation = Math.sin(u * 9 + 0.1) * 0.5 * (1 - u) * sens; const e = u < 0.4 ? 0 : douce((u - 0.4) / 0.6); d.b.position.set(mix(haut.x, z.x, e), mix(haut.y, z.y - z.l * 0.44, e)); d.b.scale.set(d.k * mix(t / z.l, 1, e)); }).then(() => d.rendre());
    },
  },
  "ecran-truqueur": {
    nuit: 0x0b1420, lueur: 0x8fb8de,
    async entree(s, { b, k, o, t }) {
      // l'écran s'allume : une ligne, puis l'image, avec des parasites
      onde(s, o, t * 0.4, BLANC, 200);
      await s.s.anim(170, (u) => b.scale.set(k * 1.25 * douce(u), k * 0.02));
      await s.s.anim(200, (u) => b.scale.set(k * mix(1.25, 1, u), k * Math.max(0.02, rebond(u))));
      await s.s.anim(230, (u) => { b.position.set(o.x + (u < 0.8 ? hasard(-1, 1) * t * 0.05 : 0), o.y); b.alpha = u < 0.8 && Math.random() < 0.3 ? 0.4 : 1; });
    },
    async coup(s, z, sur) {
      // un gros titre rouge s'écrase sur le personnage
      const m = s.s.poser(mot(parmi(["INCROYABLE !", "SCANDALE !", "100 % VRAI !"]), ROUGE), { x: z.x, y: z.y, taille: z.l }), k = m.scale.x, t = Math.min(innerWidth * 0.86, sur.l * 3.4) / z.l, x = Math.max(z.l * t * 0.5, Math.min(innerWidth - z.l * t * 0.5, sur.x));
      await s.s.anim(280, (u) => { const e = douce(u); m.position.set(mix(z.x, x, e), mix(z.y, sur.y - sur.l * 1.1, e)); m.scale.set(k * mix(0.3, t * 1.3, e)); m.rotation = -0.18 * e; });
      await s.s.anim(110, (u) => { m.y = mix(sur.y - sur.l * 1.1, sur.y, lance(u)); m.scale.set(k * t * mix(1.3, 1, u)); });
      s.s.arret(70); s.secouer(17); fumer(s, { x: sur.x, y: sur.bas }, 10, sur.l * 0.6, 0xc9b98f, 200); onde(s, sur, sur.l * 1.4, ROUGE);
      void s.s.anim(620, (u) => { m.scale.set(k * t * (1 + 0.05 * Math.sin(u * 40) * (1 - u))); m.alpha = Math.min(1, (1 - u) * 3); }).then(() => m.destroy());
    },
  },
  "imprimante-folle": {
    nuit: 0x15182a, lueur: 0xe9e2cf,
    async entree(s, e) {
      await tombe(s, e);
      const f = await s.texture(dessin("feuille"), 300);
      for (let i = s.s.nombre(12); i--;) { const a = hasard(-2.7, -0.4), v = hasard(500, 950); s.s.grain(f, { x: e.o.x, y: e.o.y, taille: e.t * 0.22, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 1000, vrille: hasard(-6, 6), vie: 1.1, attente: hasard(0, 0.25) }); }
      await s.s.anim(200, (u) => { e.b.x = e.o.x + Math.sin(u * 50) * 8 * (1 - u); });
    },
    async coup(s, z, sur) {
      // une tornade de copies, puis toute la pile sur la tête
      const f = await s.texture(dessin("feuille"), 300), n = s.s.nombre(16), l = Array.from({ length: n }, () => s.s.poser(f, { x: z.x, y: z.y, taille: sur.l * 0.55 })), h = sur.l * 1.9;
      await s.s.anim(520, (u) => l.forEach((x, i) => { const v = Math.max(0, Math.min(1, u * 1.7 - (i / n) * 0.7)), a = i * 2.4 + u * 13, r = sur.l * (0.4 + 0.6 * (i / n)); x.position.set(mix(z.x, sur.x + Math.cos(a) * r, douce(v)), mix(z.y, sur.y - h * (i / n) * 0.7 + Math.sin(a) * r * 0.25, douce(v))); x.rotation = a; }));
      const p = l.map((x) => ({ x: x.x, y: x.y, r: x.rotation }));
      await s.s.anim(130, (u) => l.forEach((x, i) => { x.position.set(mix(p[i]!.x, sur.x, u), mix(p[i]!.y, sur.y - (i - n / 2) * 5, lance(u))); x.rotation = mix(p[i]!.r, (i % 3) * 0.12 - 0.12, u); }));
      s.s.arret(60); s.secouer(17); onde(s, sur, sur.l * 1.4, NUIT); fumer(s, { x: sur.x, y: sur.bas }, 8, sur.l * 0.5, 0xc9b98f, 190);
      for (const x of l) s.s.lancer(x, { x: 0, y: 0, taille: 1, vx: hasard(-520, 520), vy: hasard(-700, -200), poids: 1300, frein: 0.6, vrille: hasard(-8, 8), vie: hasard(0.6, 1), sol: sur.bas });
    },
  },
  "citrouille-au-carre": {
    nuit: 0x1c0f22, lueur: 0xe8622a,
    async entree(s, e) {
      // une, puis deux fois deux, puis trois fois trois… et une seule, énorme
      const t = e.t, l = Array.from({ length: 9 }, (_, i) => s.s.poser(e.b.texture, { x: e.o.x + ((i % 3) - 1) * t * 0.31, y: e.o.y + (Math.floor(i / 3) - 1) * t * 0.31, taille: t * 0.3 })), k = l.map((x) => x.scale.x), rang = (i: number): number => Math.max(i % 3, Math.floor(i / 3));
      e.b.alpha = 0;
      await s.s.anim(520, (u) => l.forEach((x, i) => { x.scale.set(k[i]! * Math.max(0.001, rebond(Math.min(1, Math.max(0, u * 3.4 - rang(i)))))); }));
      const p = l.map((x) => ({ x: x.x, y: x.y }));
      await s.s.anim(130, (u) => l.forEach((x, i) => { x.position.set(mix(p[i]!.x, e.o.x, lance(u)), mix(p[i]!.y, e.o.y, lance(u))); }));
      l.forEach((x) => x.destroy()); e.b.alpha = 1; s.secouer(12); onde(s, e.o, t * 0.8, 0xe8622a);
      await s.s.anim(200, (u) => e.b.scale.set(e.k * (0.6 + 0.4 * rebond(u))));
    },
    async coup(s, z, sur, el) {
      // trois rangs de trois : neuf citrouilles tombent, bien rangées
      const svg = el.querySelector<SVGElement>(".sprite svg"); if (!svg) return;
      const t = await s.texture(brut(svg), 420), c = Math.min(sur.l * 0.62, innerWidth * 0.2), x0 = Math.max(c * 1.6, Math.min(innerWidth - c * 1.6, sur.x)), l = Array.from({ length: 9 }, (_, i) => ({ s: s.s.poser(t, { x: x0 + ((i % 3) - 1) * c, y: -c, taille: c }), y: sur.bas - c * 0.45 - (2 - Math.floor(i / 3)) * c * 0.92, d: (2 - Math.floor(i / 3)) * 0.2 + (i % 3) * 0.04 }));
      await s.s.anim(430, (u) => l.forEach((o) => { o.s.y = mix(-c, o.y, lance(Math.min(1, Math.max(0, (u - o.d) / 0.5)))); }));
      s.s.arret(60); s.secouer(18); onde(s, { x: x0, y: sur.y }, c * 2.2, 0xe8622a);
      const m = s.s.poser(mot("3² = 9", 0xc05a12), { x: x0, y: Math.max(c * 0.6, sur.bas - c * 3.5), taille: c * 1.8 }), k = m.scale.x;
      void s.s.anim(760, (u) => { m.scale.set(k * rebond(Math.min(1, u * 4))); m.alpha = Math.min(1, (1 - u) * 3); }).then(() => m.destroy());
      void s.s.pause(230).then(() => { for (const o of l) { gicler(s, o.s, 3, 420, [0xe8622a, OR, NUIT], { t: 16 }); s.s.lancer(o.s, { x: 0, y: 0, taille: 1, vx: hasard(-380, 380), vy: hasard(-620, -220), poids: 1400, vrille: hasard(-8, 8), vie: 0.8, vers: 0.7 }); } });
    },
  },
  "miroir-menteur": {
    nuit: 0x101a2c, lueur: 0x8fb8de,
    async entree(s, { b, k, o, t }) {
      // un reflet sort de la glace : il tourne sur lui-même et s'immobilise
      const f = s.s.poser(b.texture, { ...o, taille: t, alpha: 0.4, teinte: 0x8fb8de });
      await s.s.anim(620, (u) => { const w = (1 - douce(u)) * 5 * PI; b.scale.set(k * Math.cos(w), k); f.scale.set(-k * Math.cos(w) * 1.1, k * 1.1); f.x = o.x + t * 0.4 * (1 - u); f.alpha = 0.45 * (1 - u); });
      f.destroy(); onde(s, o, t * 0.8, BLANC); gicler(s, o, 10, 460, [BLANC, 0x8fb8de], { t: 20 });
    },
    async coup(s, z, sur) {
      // le reflet du personnage sort du miroir et le bouscule
      const svg = document.querySelector<SVGElement>(".hero .sprite svg"); if (!svg) return;
      const b = s.s.poser(await s.texture(brut(svg), 420), { x: z.x, y: z.y, taille: z.l * 0.4, teinte: 0x9db7e8 }), k = b.scale.x, g = sur.l / (z.l * 0.4), v = Math.sign(sur.x - z.x) || -1;
      onde(s, z, z.l * 0.8, 0x8fb8de);
      await s.s.anim(260, (u) => { const e = rebond(u); b.scale.set(-k * mix(0.3, g, e), k * mix(0.3, g, e)); b.x = z.x + v * z.l * 0.45 * u; });
      const de = b.x;
      await s.s.anim(230, (u) => { const e = lance(u); b.position.set(mix(de, sur.x, e), mix(z.y, sur.y, e) - Math.sin(e * PI) * 40); b.rotation = v * 0.35 * e; s.s.grain("trace", { x: b.x, y: b.y, taille: sur.l * 0.9, tour: PI / 2, teinte: 0x8fb8de, alpha: 0.5, couche: "bas", vx: 0, vy: 0, vie: 0.25 }); });
      s.s.arret(70); s.secouer(15); b.destroy(); onde(s, sur, sur.l * 1.2, BLANC); gicler(s, sur, 26, 700, [BLANC, 0x8fb8de, 0xcfe3f5, NUIT], { t: 24, sol: sur.bas });
    },
  },
  "robot-tout-cuit": {
    nuit: 0x101a22, lueur: 0x7fd8c4,
    async entree(s, e) {
      await tombe(s, e);
      // il démarre : bip, bip, et les yeux qui balaient
      for (let i = 0; i < 2; i++) { onde(s, { x: e.o.x, y: e.o.y - e.t * 0.42 }, e.t * 0.4, i ? VERT : ROUGE, 260); await s.s.anim(150, (u) => { e.b.rotation = Math.sin(u * PI) * (i ? 0.1 : -0.1); }); }
    },
    async coup(s, z, sur) {
      // il est très sûr de lui : 2 + 2 = 5
      const l = ["2", "+", "2", "=", "5 !"], c = Math.min(innerWidth * 0.17, 90), cx = Math.max(c * 2.6, Math.min(innerWidth - c * 2.6, z.x)), y = Math.max(c * 1.2, z.y - z.l * 0.2);
      const m = l.map((x, i) => s.s.poser(mot(x, i === 4 ? ROUGE : 0x2f7f74), { x: cx + (i - 2) * c, y, taille: c * (i === 4 ? 1.5 : 1.1), alpha: 0 })), k = m.map((x) => x.scale.x);
      await s.s.anim(520, (u) => m.forEach((x, i) => { const v = Math.min(1, Math.max(0, u * 6 - i)); x.alpha = Math.min(1, v * 3); x.scale.set(k[i]! * Math.max(0.01, rebond(v))); }));
      await s.s.pause(150);
      const de = m.map((x) => x.x);
      await s.s.anim(240, (u) => m.forEach((x, i) => { const e = lance(Math.min(1, Math.max(0, u * 1.5 - (4 - i) * 0.12))); x.position.set(mix(de[i]!, sur.x, e), mix(y, sur.y, e) - Math.sin(e * PI) * 60); x.rotation = e * (i - 2) * 0.8; x.scale.set(k[i]! * (1 + e * 0.6)); }));
      s.s.arret(80); s.secouer(20); onde(s, sur, sur.l * 1.5, ROUGE); fumer(s, sur, 8, sur.l * 0.6, 0x5d6079, 260);
      for (const x of m) s.s.lancer(x, { x: 0, y: 0, taille: 1, vx: hasard(-480, 480), vy: hasard(-720, -300), poids: 1400, vrille: hasard(-8, 8), vie: 0.8, sol: sur.bas });
    },
  },
  "telephone-vibreur": {
    nuit: 0x0f1a2c, lueur: 0x8fb8de,
    async entree(s, { b, k, o, t }) {
      // il vibre et avance tout seul, comme sur une table
      for (let i = 0; i < 3; i++) {
        const de = mix(-t * 0.5, o.x, i / 3), a = mix(-t * 0.5, o.x, (i + 1) / 3); onde(s, { x: a, y: o.y + t * 0.4 }, t * 0.35, 0x8fb8de, 260);
        await s.s.anim(190, (u) => { b.position.set(mix(de, a, u) + hasard(-1, 1) * t * 0.018, o.y + hasard(-1, 1) * t * 0.012); b.rotation = Math.sin(u * 60) * 0.07; });
      }
      b.rotation = 0; onde(s, o, t * 0.8, BLANC); await s.s.anim(180, (u) => b.scale.set(k * (1 + 0.1 * Math.sin(u * PI))));
    },
    async coup(s, z, sur) {
      // DRING : les pastilles rouges se multiplient autour du personnage, puis tout sonne d'un coup
      const n = s.s.nombre(9) + 3, l = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI - PI / 2, t = sur.l * 0.42; return { b: s.s.poser(mot(["1", "7", "42", "99+"][i % 4]!, ROUGE), { x: z.x, y: z.y, taille: t }), a, k: 0 }; }); for (const x of l) x.k = x.b.scale.x;
      const r = sur.l * 0.95, place = (x: { a: number }, q: number): Point => ({ x: Math.max(26, Math.min(innerWidth - 26, sur.x + Math.cos(x.a) * r * q)), y: sur.y + Math.sin(x.a) * r * 0.8 * q });
      await s.s.anim(430, (u) => l.forEach((x, i) => { const v = Math.min(1, Math.max(0, u * 2 - i / n)), p = place(x, 1), e = douce(v); x.b.position.set(mix(z.x, p.x, e), mix(z.y, p.y, e) - Math.sin(v * PI) * 40); x.b.scale.set(x.k * Math.max(0.01, rebond(v))); }));
      await s.s.anim(170, (u) => l.forEach((x) => { const p = place(x, 1); x.b.position.set(p.x + hasard(-5, 5), p.y + hasard(-5, 5)); x.b.scale.set(x.k * (1 + 0.25 * u)); }));
      await s.s.anim(100, (u) => l.forEach((x) => { const p = place(x, 1 - lance(u)); x.b.position.set(p.x, p.y); }));
      s.s.arret(70); s.secouer(17); for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 80).then(() => onde(s, sur, sur.l * (0.9 + i * 0.35), i % 2 ? BLANC : ROUGE, 420));
      for (const x of l) s.s.lancer(x.b, { x: 0, y: 0, taille: 1, vx: hasard(-520, 520), vy: hasard(-640, -160), poids: 1200, vrille: hasard(-8, 8), vie: hasard(0.5, 0.8), vers: 0.6 });
    },
  },
  "caddie-des-soldes": {
    nuit: 0x2a0f10, lueur: 0xf3b32a,
    async entree(s, { b, k, o, t }) {
      // il dérape à travers le rayon et pile net
      let u0 = 0;
      await s.s.anim(520, (u) => { const e = douce(u); b.position.set(mix(innerWidth + t * 0.6, o.x, e), o.y); b.rotation = -0.22 * (1 - e); if (u - u0 > 0.06) { u0 = u; fumer(s, { x: b.x + t * 0.3, y: o.y + t * 0.42 }, 2, t * 0.14, 0xc9b98f, 90); } });
      s.secouer(10); await s.s.anim(300, (u) => { const e = Math.sin(u * PI) * (1 - u); b.rotation = 0.28 * e; b.y = o.y - t * 0.08 * e; });
      for (let i = s.s.nombre(7); i--;) s.s.grain(mot(parmi(["−20 %", "−50 %", "+20 %"]), ROUGE), { x: o.x, y: o.y - t * 0.2, taille: t * 0.26, vx: hasard(-420, 420), vy: hasard(-760, -380), poids: 1100, vrille: hasard(-3, 3), vie: 1 });
      b.scale.set(k);
    },
    async coup(s, z, sur, el) {
      // il recule, fonce, et déverse ses étiquettes sur le personnage
      const d = await double(s, el, z), sens = Math.sign(sur.x - z.x) || -1, dy = sur.bas - z.bas; let u0 = 0;
      await s.s.anim(240, (u) => { d.b.x = z.x - sens * z.l * 0.3 * douce(u) + Math.sin(u * 60) * 3; d.b.rotation = -sens * 0.12 * u; });
      const de = d.b.x, a = { x: sur.x - sens * z.l * 0.35, y: z.y + dy };
      await s.s.anim(230, (u) => { const e = lance(u); d.b.position.set(mix(de, a.x, e), mix(z.y, a.y, e)); d.b.rotation = sens * 0.1; if (u - u0 > 0.08) { u0 = u; s.s.grain("trace", { x: d.b.x - sens * z.l * 0.3, y: d.b.y + hasard(-0.2, 0.3) * z.l, taille: z.l * 0.7, tour: PI / 2, teinte: ROUGE, alpha: 0.6, couche: "bas", vx: 0, vy: 0, vie: 0.25 }); } });
      s.s.arret(80); s.secouer(20); onde(s, sur, sur.l * 1.4, OR); fumer(s, { x: sur.x, y: sur.bas }, 7, sur.l * 0.5, 0xc9b98f, 200);
      for (let i = s.s.nombre(14); i--;) s.s.grain(mot(parmi(["−20 %", "−50 %", "+20 %", "=96 %"]), parmi([ROUGE, 0xc07a00])), { x: sur.x, y: sur.y - sur.l * 0.2, taille: sur.l * hasard(0.4, 0.62), vx: hasard(-560, 560), vy: hasard(-820, -260), poids: 1300, vrille: hasard(-5, 5), vie: hasard(0.8, 1.2), sol: sur.bas, attente: hasard(0, 0.12) });
      void s.s.anim(200, (u) => { d.b.rotation = sens * (0.1 + 0.5 * Math.sin(u * PI)); }).then(() => s.s.anim(330, (u) => { const e = douce(u); d.b.position.set(mix(a.x, z.x, e), mix(a.y, z.y, e)); d.b.rotation = 0; })).then(() => d.rendre());
    },
  },
  "train-des-raccourcis": {
    nuit: 0x0f2422, lueur: 0x2f9c8f,
    async entree(s, { b, o, t }) {
      // tchou tchou : il entre en gare dans un nuage de vapeur
      const g = new Graphics(), y = o.y + t * 0.29; s.s.ajouter(g, "bas"); let u0 = 0;
      await s.s.anim(780, (u) => {
        const e = douce(u), r = Math.min(1, u * 2.5); b.position.set(mix(innerWidth + t * 0.7, o.x, e), o.y + Math.abs(Math.sin(u * 26)) * t * 0.015);
        g.clear(); for (let x = innerWidth; x > innerWidth * (1 - r); x -= t * 0.14) g.moveTo(x, y - 6).lineTo(x - t * 0.03, y + 16).stroke({ width: 8, color: 0x8a5a1c, cap: "round" });
        g.moveTo(innerWidth, y).lineTo(innerWidth * (1 - r), y).stroke({ width: 7, color: 0xcfc3a6 });
        if (u - u0 > 0.05) { u0 = u; fumer(s, { x: b.x - t * 0.36, y: o.y - t * 0.32 }, 2, t * 0.2, 0xe9dfc8, 130); }
      });
      s.secouer(8); for (const c of [-1, 1]) fumer(s, { x: o.x + c * t * 0.3, y: o.y + t * 0.34 }, 6, t * 0.24, BLANC, 300);
      await s.s.anim(220, (u) => { b.x = o.x - Math.sin(u * PI) * t * 0.03; g.alpha = 1 - u; }); g.destroy();
    },
    async coup(s, z, sur, el) {
      // les rails coupent au plus court, et il passe dessus à toute vapeur
      const d = await double(s, el, z), sens = Math.sign(sur.x - z.x) || -1, g = new Graphics(), a = { x: z.x, y: z.bas }, v = { x: sur.x + sens * sur.l * 0.2, y: sur.bas }, w = Math.atan2(v.y - a.y, v.x - a.x), long = Math.hypot(v.x - a.x, v.y - a.y), n = { x: -Math.sin(w), y: Math.cos(w) }; let u0 = 0; s.s.ajouter(g, "bas");
      const rails = (u: number): void => { g.clear(); for (let q = 0; q <= long * u; q += 26) { const x = a.x + Math.cos(w) * q, y = a.y + Math.sin(w) * q; g.moveTo(x - n.x * 13, y - n.y * 13).lineTo(x + n.x * 13, y + n.y * 13).stroke({ width: 8, color: 0x8a5a1c, cap: "round" }); } for (const c of [-8, 8]) g.moveTo(a.x + n.x * c, a.y + n.y * c).lineTo(a.x + Math.cos(w) * long * u + n.x * c, a.y + Math.sin(w) * long * u + n.y * c).stroke({ width: 5, color: NUIT }); };
      await s.s.anim(300, (u) => { rails(douce(u)); d.b.x = z.x + Math.sin(u * 60) * 4; if (Math.random() < 0.5) fumer(s, { x: z.x - z.l * 0.36, y: z.y - z.l * 0.3 }, 1, z.l * 0.22, 0xe9dfc8, 120); });
      const penche = Math.cos(w) < 0 ? w - PI : w, inc = Math.max(-0.5, Math.min(0.5, penche > PI ? penche - 2 * PI : penche < -PI ? penche + 2 * PI : penche)), dy = z.y - z.bas, g2 = Math.max(1, (sur.l * 1.25) / z.l);
      await s.s.anim(260, (u) => { const e = lance(u), t = mix(1, g2, e); d.b.position.set(mix(z.x, sur.x, e), mix(z.bas, sur.bas, e) + dy * t); d.b.scale.set(d.k * t); d.b.rotation = inc * Math.min(1, u * 5); if (u - u0 > 0.06) { u0 = u; fumer(s, { x: d.b.x - z.l * 0.3, y: d.b.y - z.l * 0.3 }, 2, z.l * 0.24, 0xe9dfc8, 110); } });
      s.s.arret(80); s.secouer(22); onde(s, sur, sur.l * 1.5, VERT); fumer(s, sur, 9, sur.l * 0.6, BLANC, 300); gicler(s, sur, 14, 620, [OR, ROUGE, NUIT]);
      void s.s.anim(420, (u) => { const e = douce(u), t = mix(g2, 1, e); d.b.position.set(mix(sur.x, z.x, e), mix(sur.bas, z.bas, e) + dy * t); d.b.scale.set(d.k * t); d.b.rotation = inc * (1 - e); g.alpha = 1 - u; }).then(() => { g.destroy(); d.rendre(); });
    },
  },
};
