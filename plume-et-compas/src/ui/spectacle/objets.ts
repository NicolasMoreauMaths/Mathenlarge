// Les objets à usage unique : chacun sort de la poche et sert vraiment.
// `emploi` : le geste, avant que le jeu ne raconte la suite. `touche` : ce qui
// arrive ensuite à chaque monstre visé, à la place de l'effet commun.

import { Graphics, Rectangle, Texture } from "pixi.js";
import type { Sprite } from "pixi.js";
import { double, fumer, gicler, onde, tracer } from "./boss/commun.ts";
import { hote } from "./hote.ts";
import { PI, dessin, eclore, fondre, lieu, mix, mot, objet, vol } from "./outils.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import { brut } from "./spectacle.ts";
import type { Spectacle, Zone } from "./spectacle.ts";
import { BLANC, NUIT, OR, ROUGE, VERT, css } from "./teintes.ts";

/** L'objet en main : `b` sur la toile, `m` sa place, `t` sa taille. */
export type Tenu = { id: string; b: Sprite; k: number; m: Point; t: number; vu: number };
type Objet = { emploi(s: Spectacle, o: Tenu, h: Zone): Promise<void>; touche?(s: Spectacle, o: Tenu, z: Zone, el: HTMLElement): Promise<void> };
const EAU = [0x8fb8de, 0x5b9bd5, 0xcfe3f5], PEINTURES = [0x3b4275, 0x7a4fb5, 0x2f7f74];
const monstres = (s: Spectacle): { el: HTMLElement; z: Zone }[] => [...document.querySelectorAll<HTMLElement>(".combat .enemy:not(.dead)")].map((el) => ({ el, z: s.zone(el) }));
const milieu = (l: { z: Zone }[]): Zone => { const n = l.length || 1, m = (f: (z: Zone) => number): number => l.reduce((a, x) => a + f(x.z), 0) / n; return l.length ? { x: m((z) => z.x), y: m((z) => z.y), l: m((z) => z.l), bas: m((z) => z.bas) } : { x: innerWidth / 2, y: innerHeight / 3, l: 120, bas: innerHeight / 2 }; };

/** Le même dessin, avec `n` bouchées en moins. */
async function mordu(s: Spectacle, art: string, n: number): Promise<Texture> {
  const src = (await s.texture(dessin(art), 300, true)).source.resource as HTMLCanvasElement, c = document.createElement("canvas"), x = c.getContext("2d")!, w = src.width;
  c.width = c.height = w; x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "destination-out";
  for (const [a, b] of ([[0.86, 0.2], [0.98, 0.52], [0.6, 0.14], [0.72, 0.5], [0.94, 0.84], [0.4, 0.3], [0.5, 0.7], [0.2, 0.4], [0.16, 0.75], [0.7, 0.92]] as const).slice(0, n * 3 + 1)) { x.beginPath(); x.arc(a * w, b * w, w * 0.2, 0, 2 * PI); x.fill(); }
  return Texture.from(c);
}
async function manger(s: Spectacle, o: Tenu, h: Zone, art: string, miettes: number[]): Promise<void> {
  await vol(s, o.b, o.m, { x: h.x + h.l * 0.2, y: h.y - h.l * 0.1 }, 150);
  for (let i = 0; i < 3; i++) {
    o.b.texture = await mordu(s, art, i);
    gicler(s, o.b, 6, 260, miettes, { t: 12, sol: h.bas });
    await s.s.anim(115, (u) => { o.b.scale.set(o.k * (1 - 0.1 * Math.sin(u * PI)), o.k * (1 + 0.08 * Math.sin(u * PI))); });
  }
  void fondre(s, o.b, 130);
}

export const OBJETS: Record<string, Objet> = {
  "antiseche": {
    async emploi(s, o, h) {
      // plié en deux, encore en deux, et hop, dans la manche
      const c = s.s.poser("carre", { ...o.m, taille: 1, alpha: 0 });
      for (let i = 0; i < 2; i++) await s.s.anim(130, (u) => { o.b.scale.set(o.k * (i ? mix(1, 0.6, u) : 1), o.k * mix(i ? 0.55 : 1, i ? 0.4 : 0.55, douce(u))); o.b.rotation = 0.08 * Math.sin(u * PI); });
      c.destroy();
      const k = { x: o.b.scale.x, y: o.b.scale.y };
      await s.s.anim(240, (u) => { const e = lance(u); o.b.position.set(mix(o.m.x, h.x + h.l * 0.16, e), mix(o.m.y, h.y + h.l * 0.16, e) - Math.sin(u * PI) * 24); o.b.rotation = e * 1.4; o.b.scale.set(k.x * (1 - 0.6 * e), k.y * (1 - 0.6 * e)); });
      o.b.destroy();
      for (let i = s.s.nombre(7); i--;) s.s.grain("etoile", { x: h.x + h.l * 0.16, y: h.y + h.l * 0.16, taille: hasard(12, 24), teinte: OR, vx: hasard(-90, 90), vy: hasard(-130, 10), frein: 2, vie: 0.5, vers: 0.2 });
    },
  },
  "stylo-de-rechange": {
    async emploi(s, o, h) {
      // trois boucles pour l'amorcer, et l'encre file dans le compteur
      const g = new Graphics(), l: Point[] = Array.from({ length: 60 }, (_, i) => { const v = i / 59; return { x: h.x - h.l * 0.5 + v * h.l * 1.1 + Math.cos(v * 22) * h.l * 0.13, y: h.y - h.l * 0.35 + Math.sin(v * 22) * h.l * 0.16 }; }), e = lieu(document.querySelector("[data-energy]")) ?? h;
      s.s.ajouter(g, "haut");
      await s.s.anim(430, (u) => { g.clear(); tracer(g, l, u, 7, 0x5b9bd5); const p = l[Math.min(59, Math.floor(u * 59))]!; o.b.position.set(p.x + o.t * 0.36, p.y - o.t * 0.36); o.b.rotation = Math.sin(u * 30) * 0.06; });
      const p = l[59]!;
      for (let i = 0; i < 2; i++) { const b = s.s.poser("goutte0", { ...p, taille: 34, teinte: 0x5b9bd5 }); void s.s.pause(1 + i * 90).then(() => vol(s, b, p, e, 260, { cloche: 50 })).then(() => { b.destroy(); onde(s, e, 46, 0x5b9bd5, 280); }); }
      void fondre(s, g, 420); void fondre(s, o.b, 260);
      await s.s.pause(200);
    },
  },
  "gouter": { emploi: (s, o, h) => manger(s, o, h, "supply-gouter", [0xf3b32a, 0xc9882f, 0xfff3dc]) },
  "tablette-de-chocolat": { emploi: (s, o, h) => manger(s, o, h, "supply-tablette-de-chocolat", [0x8a5a1c, 0x5a3a14, ROUGE]) },
  "chocolat-chaud": {
    async emploi(s, o, h) {
      // on souffle dessus, on boit, et ça réchauffe
      const a = { x: h.x + h.l * 0.18, y: h.y - h.l * 0.12 };
      await vol(s, o.b, o.m, a, 180);
      await s.s.anim(430, (u) => { o.b.rotation = -0.75 * Math.sin(Math.min(1, u * 1.4) * PI * 0.5); o.b.y = a.y - Math.sin(u * PI) * 8; if (Math.random() < 0.6 * s.s.qualite) s.s.grain(parmi(["fumee0", "fumee1"]), { x: a.x + hasard(-20, 20), y: a.y - o.t * 0.35, taille: hasard(30, 54), teinte: 0xe9cfa8, alpha: 0.75, vx: hasard(-14, 14), vy: hasard(-120, -60), vie: 0.7, vers: 1.8, vrille: hasard(-1, 1) }); });
      const c = s.s.poser("halo", { x: h.x, y: h.y, taille: h.l * 2.4, teinte: 0xf0a24a, alpha: 0, couche: "lumiere" });
      void s.s.anim(620, (u) => { c.alpha = 0.8 * Math.sin(u * PI); }).then(() => c.destroy());
      void fondre(s, o.b, 220);
    },
  },
  "parapluie": {
    async emploi(s, o, h) {
      // il s'ouvre d'un coup sec, et la pluie d'encre rebondit dessus
      const a = { x: h.x, y: h.y - h.l * 0.32 }, t = Math.max(h.l * 1.75, 130) / o.t, y = h.y - h.l * 0.72;
      await s.s.anim(170, (u) => { const e = douce(u); o.b.position.set(mix(o.m.x, a.x, e), mix(o.m.y, a.y, e)); o.b.scale.set(o.k * mix(1, 0.24, e), o.k * mix(1, t, e)); });
      for (let i = s.s.nombre(26); i--;) s.s.grain("goutte0", { x: h.x + hasard(-0.7, 0.7) * h.l, y: y - hasard(160, 420), taille: hasard(10, 18), teinte: s.perso.c.encre, vx: 0, vy: 520, vie: 1.2, attente: hasard(0, 0.25), sol: y + hasard(-6, 16), auSol: (x, yy) => { for (let j = 2; j--;) s.s.grain("goutte1", { x, y: yy, taille: 9, teinte: s.perso.c.encre, vx: (x - h.x) * 3 + hasard(-90, 90), vy: hasard(-190, -60), poids: 900, vie: 0.5 }); } });
      await s.s.anim(150, (u) => { const r = rebond(u); o.b.scale.set(o.k * t * mix(0.24, 1, r), o.k * t * mix(1.1, 1, r)); });
      onde(s, { x: h.x, y }, h.l * 1.1, 0x8a63d2, 320);
      void s.s.anim(620, (u) => { o.b.rotation = Math.sin(u * 14) * 0.05; }).then(() => fondre(s, o.b, 220));
      await s.s.pause(260);
    },
  },
  "craie": {
    async emploi(s, o) { await s.s.anim(170, (u) => { o.b.rotation = -0.9 * douce(u); o.b.position.set(o.m.x - 22 * u, o.m.y + 8 * u); }); },
    async touche(s, o, z) {
      // elle file, se casse en deux, et tout le monde tousse
      if (o.vu++) return;
      const de = { x: o.b.x, y: o.b.y }, cap = Math.atan2(z.y - de.y, z.x - de.x);
      await vol(s, o.b, de, z, 190, { cloche: 20, tour: 9, depart: cap, pas: (x, y) => s.s.grain("poudre", { x, y, taille: 40, teinte: BLANC, alpha: 0.8, couche: "bas", vx: 0, vy: 20, vie: 0.4, vers: 1.6 }) });
      s.s.arret(60); s.secouer(9);
      const t = o.b.texture, w = t.width;
      for (const haut of [true, false]) { const m = s.s.poser(new Texture({ source: t.source, frame: new Rectangle(haut ? w / 2 : 0, haut ? 0 : w / 2, w / 2, w / 2) }), { ...z, taille: o.t * 0.5 }); s.s.lancer(m, { x: 0, y: 0, taille: 1, vx: hasard(120, 260) * (haut ? 1 : -1), vy: hasard(-460, -300), poids: 1400, vrille: haut ? 9 : -9, vie: 1.1, sol: z.bas }); }
      o.b.destroy();
      fumer(s, z, 16, z.l * 0.75, 0xffffff, 210); fumer(s, z, 7, z.l * 0.45, ROUGE, 260); onde(s, z, z.l * 0.8, BLANC, 340);
      s.s.tacher("tache6", z.x, z.bas, z.l * 1.4, "#ffffff", 0.75);
    },
  },
  "bombe-a-eau": {
    async emploi(s, o) {
      const l = monstres(s), c = milieu(l), large = l.length > 1 ? Math.abs(l.at(-1)!.z.x - l[0]!.z.x) / 2 + c.l * 0.7 : c.l;
      await vol(s, o.b, o.m, { x: c.x, y: c.y - c.l * 0.1 }, 360, { cloche: Math.min(170, innerHeight * 0.18), tour: 1.6, pas: (_x, _y, u) => o.b.scale.set(o.k * (1.15 + 0.12 * Math.sin(u * 34)), o.k * (1.15 - 0.12 * Math.sin(u * 34))) });
      o.b.destroy(); s.s.arret(50); s.secouer(12);
      onde(s, c, large * 1.4, 0xcfe3f5, 420); onde(s, c, large, 0x5b9bd5, 520);
      const t = [s.s.poser("tache2", { ...c, taille: large * 1.9, teinte: 0x3f7fb8 }), s.s.poser("tache2", { ...c, taille: large * 1.7, teinte: 0x8fb8de }), s.s.poser("tache5", { ...c, taille: large * 0.9, teinte: BLANC })];
      s.grossir(t, 400);
      for (const { z } of l) { gicler(s, { x: mix(c.x, z.x, 0.6), y: c.y }, 22, 620, EAU, { t: 20, sol: z.bas, tache: "#8fb8de" }); s.s.tacher("tache0", z.x, z.bas, z.l * 1.3, "#8fb8de", 0.5); }
      await s.s.pause(110);
    },
    async touche(s, _o, z) { s.couler(z, 3, 0x5b9bd5); gicler(s, z, 10, 420, EAU, { t: 17, sol: z.bas, tache: "#8fb8de" }); },
  },
  "fiches": {
    async emploi(s, o, h) {
      // la boîte s'ouvre et les fiches filent vers la main
      const f = await s.texture(dessin("feuille"), 300), m = lieu(document.querySelector(".hand")) ?? { x: innerWidth / 2, y: innerHeight * 0.85, l: 300, h: 0 };
      await s.s.anim(130, (u) => { o.b.scale.set(o.k * (1 + 0.15 * Math.sin(u * PI)), o.k * (1 - 0.15 * Math.sin(u * PI))); });
      for (let i = 0; i < 3; i++) {
        const b = s.s.poser(f, { ...o.m, taille: o.t * 0.7, couche: "bas" }), a = { x: m.x + (i - 1) * Math.min(90, m.l * 0.2), y: m.y - 10 };
        void s.s.pause(1 + i * 80).then(() => vol(s, b, o.m, a, 340, { cloche: 90 + h.l * 0.3, tour: (i - 1) * 0.2 + 2 * PI })).then(() => { onde(s, a, 50, BLANC, 240); b.destroy(); });
      }
      await s.s.pause(300); void fondre(s, o.b, 220);
    },
  },
  "peau-de-banane": {
    async emploi(s, o) {
      const l = monstres(s), t = o.b.texture;
      await Promise.all(l.map(async ({ z }, i) => { const b = i ? s.s.poser(t, { ...o.m, taille: o.t }) : o.b; await s.s.pause(1 + i * 70); await vol(s, b, o.m, { x: z.x, y: z.bas - 4 }, 300, { cloche: 90, tour: 2 * PI + 0.5 }); s.poussiere(z); void s.s.pause(520).then(() => { if (!b.destroyed) s.s.lancer(b, { x: 0, y: 0, taille: 1, vx: hasard(-260, 260), vy: -420, poids: 1200, vrille: 8, vie: 0.7 }); }); }));
    },
    async touche(s, _o, z, el) {
      // les quatre fers en l'air
      const d = await double(s, el, z), sens = parmi([-1, 1]);
      void (async () => {
        await s.s.anim(260, (u) => { d.b.rotation = sens * 1.75 * douce(u); d.b.position.set(z.x + sens * z.l * 0.16 * u, z.y - Math.sin(u * PI) * z.l * 0.5 + z.l * 0.18 * u); });
        s.poussiere(z); s.secouer(7); gicler(s, { x: z.x, y: z.bas - 10 }, 5, 300, [OR, BLANC], { t: 18, de: -PI, a: 0 });
        const e = [0, 1, 2].map(() => s.s.poser("etoile5", { x: z.x, y: z.y, taille: 26, teinte: OR }));
        await s.s.anim(420, (u) => e.forEach((x, i) => { const a = u * 9 + i * 2.1; x.position.set(z.x + sens * z.l * 0.42 + Math.cos(a) * z.l * 0.3, z.y - z.l * 0.05 + Math.sin(a) * z.l * 0.1); }));
        e.forEach((x) => x.destroy());
        await s.s.anim(220, (u) => { const v = 1 - rebond(u); d.b.rotation = sens * 1.75 * v; d.b.position.set(z.x + sens * z.l * 0.16 * v, z.y + z.l * 0.18 * v); });
        d.rendre();
      })();
      await s.s.pause(170);
    },
  },
  "loupe": {
    async emploi(s, o) { await s.s.anim(140, (u) => { o.b.rotation = 0.2 * Math.sin(u * PI); }); },
    async touche(s, o, z, el) {
      // le point faible, vu de très près
      if (o.vu++) return;
      const svg = el.querySelector<SVGElement>(".sprite svg"), t = Math.max(z.l * 1.15, 120), r = t * 0.285, k = o.k * (t / o.t), gros = svg ? s.s.poser(await s.texture(brut(svg), 640), { ...z, taille: z.l * 1.9 }) : null, m = new Graphics(), fond = new Graphics();
      const centre = (): Point => ({ x: o.b.x - t * 0.107, y: o.b.y - t * 0.107 }); // le verre, dans le dessin de la loupe
      const suivre = (): void => { const c = centre(); m.clear().circle(c.x, c.y, r).fill(0xffffff); fond.clear().circle(c.x, c.y, r).fill(0xe6f1fa); if (gros) gros.position.set(c.x - (c.x - z.x) * 1.9, c.y - (c.y - z.y) * 1.9); };
      s.s.ajouter(fond, "haut"); s.s.ajouter(m, "haut"); if (gros) { gros.parent?.addChild(gros); gros.mask = m; } o.b.parent?.addChild(o.b);
      const de = { x: o.b.x, y: o.b.y };
      await s.s.anim(210, (u) => { const e = douce(u); o.b.position.set(mix(de.x, z.x + t * 0.107, e), mix(de.y, z.y + t * 0.06, e)); o.b.scale.set(mix(o.k, k, e)); suivre(); });
      void s.s.anim(620, (u) => { o.b.position.set(z.x + t * 0.107 + Math.sin(u * 8) * z.l * 0.14, z.y + t * 0.06 + Math.sin(u * 5) * z.l * 0.1); suivre(); }).then(() => { onde(s, centre(), r * 1.6, ROUGE, 320); m.destroy(); fond.destroy(); gros?.destroy(); return fondre(s, o.b, 200); });
      await s.s.pause(420);
    },
  },
  "savon": {
    async emploi(s, o, h) {
      // on frotte, ça mousse, et les bulles emportent la saleté
      const b = await s.texture(dessin("bulles"), 300);
      await s.s.anim(460, (u) => { o.b.position.set(h.x + Math.sin(u * 15) * h.l * 0.34, h.y - h.l * 0.25 + h.l * 0.6 * u); o.b.rotation = Math.cos(u * 15) * 0.3; if (Math.random() < 0.75 * s.s.qualite) s.s.grain(b, { x: o.b.x, y: o.b.y, taille: hasard(26, 60), vx: hasard(-50, 50), vy: hasard(-150, -50), frein: 0.4, vrille: hasard(-1, 1), vie: hasard(0.7, 1.3) }); });
      onde(s, h, h.l * 0.9, 0xcfe3f5, 420); s.monterEnEtoiles(h); void fondre(s, o.b, 200);
    },
  },
  "seau-de-peinture": {
    async emploi(s, o) {
      // le seau passe au-dessus d'eux et se renverse
      const l = monstres(s), a = l[0]?.z ?? milieu(l), b = l.at(-1)?.z ?? a, haut = Math.max((lieu(document.querySelector(".hud"))?.h ?? 0) + o.t * 0.5, Math.min(...l.map((x) => x.z.y - x.z.l * 0.85)));
      await vol(s, o.b, o.m, { x: a.x - a.l * 0.2, y: haut }, 300, { cloche: 50 });
      await s.s.anim(420, (u) => {
        o.b.rotation = 2.1 * douce(Math.min(1, u * 2.2)); o.b.x = mix(a.x - a.l * 0.2, b.x + b.l * 0.2, u);
        if (u > 0.15) for (let i = s.s.nombre(2); i--;) { const z = l.reduce((p, x) => (Math.abs(x.z.x - o.b.x) < Math.abs(p.x - o.b.x) ? x.z : p), a), t = hasard(16, 40); s.s.grain(parmi(["goutte0", "tache0", "tache3"]), { x: o.b.x + o.t * 0.3 + hasard(-14, 14), y: haut + o.t * 0.2, taille: t, teinte: parmi(PEINTURES), vx: hasard(-50, 50), vy: hasard(80, 240), poids: 1500, vie: 1, sol: z.bas + hasard(-20, 16), auSol: (x, y) => s.s.tacher(parmi(["tache0", "tache3"]), x, y, t * 2, css(0x8f96bd), 0.6) }); }
      });
      void fondre(s, o.b, 200);
    },
    async touche(s, o, z) { const c = PEINTURES[o.vu++ % PEINTURES.length]!; s.tacheMonstre(z, 1.05, c); s.couler(z, 4, c); gicler(s, z, 10, 420, [c], { sol: z.bas, tache: css(0x8f96bd), t: 18 }); },
  },
  "pomme": { emploi: (s, o, h) => manger(s, o, h, "supply-pomme", [ROUGE, 0xfff3dc, VERT]) },
  "part-de-gateau": { async emploi(s, o, h) { await manger(s, o, h, "supply-part-de-gateau", [0xe3a72f, 0xfffdf6, ROUGE]); s.monterEnEtoiles(h); } },
  "jus-de-fruits": {
    async emploi(s, o, h) {
      // on aspire à la paille : la brique se creuse, et l'encre monte au compteur
      const a = { x: h.x + h.l * 0.24, y: h.y + h.l * 0.02 }, e = lieu(document.querySelector("[data-energy]")) ?? h;
      await vol(s, o.b, o.m, a, 170);
      await s.s.anim(420, (u) => { o.b.scale.set(o.k * (1 - 0.32 * u + 0.05 * Math.sin(u * 50)), o.k); });
      await s.s.anim(150, (u) => { o.b.scale.set(o.k * mix(0.68, 1.05, rebond(u)), o.k); });
      const b = s.s.poser("goutte0", { ...a, taille: 34, teinte: 0xf08a2c }); void vol(s, b, a, e, 280, { cloche: 60 }).then(() => { b.destroy(); onde(s, e, 46, 0xf08a2c, 280); });
      void fondre(s, o.b, 200);
    },
  },
  "frisbee": {
    async emploi(s, o) { await s.s.anim(170, (u) => { o.b.rotation = -1.2 * douce(u); o.b.x = o.m.x - 30 * u; }); },
    async touche(s, o, z) {
      // à l'aller, puis au retour
      const retour = o.vu++ > 0, de = { x: o.b.x, y: o.b.y }, h = s.heros();
      const traine = (x: number, y: number): void => s.s.grain("trace", { x, y, taille: 70, tour: PI / 2, teinte: 0x8fb8de, alpha: 0.7, couche: "bas", vx: 0, vy: 0, vie: 0.25, vers: 0.4 });
      if (retour) await vol(s, o.b, de, z, 210, { cloche: -50, tour: 12, pas: traine }); else await vol(s, o.b, de, z, 210, { cloche: 90, tour: 12, pas: traine });
      s.s.arret(45); s.secouer(7); onde(s, z, z.l * 0.75, 0x5b9bd5, 300); s.choc(z, 0.7, 0x8fb8de);
      if (retour) void vol(s, o.b, z, { x: h.x + h.l * 0.3, y: h.y }, 320, { cloche: 80, tour: 12, pas: traine }).then(() => fondre(s, o.b, 160));
      else void vol(s, o.b, z, { x: Math.min(innerWidth + 60, z.x + z.l * 1.3), y: z.y - z.l * 0.5 }, 160, { tour: 8 });
      await s.s.pause(retour ? 60 : 190);
    },
  },
  "de-porte-bonheur": {
    async emploi(s, o) { await s.s.anim(330, (u) => { o.b.position.set(o.m.x + Math.sin(u * 50) * 9, o.m.y - Math.abs(Math.sin(u * 12)) * 16); o.b.rotation = Math.sin(u * 40) * 0.35; }); },
    async touche(s, o, z) {
      // un dé par coup : il roule sur le monstre et rebondit plus loin
      const n = o.vu++, b = n < 3 ? s.s.poser(o.b.texture, { ...o.m, taille: o.t * 0.62 }) : o.b;
      if (n >= 3) b.scale.set(o.k * 0.62);
      await vol(s, b, o.m, z, 190, { cloche: 60 + n * 12, tour: 7 });
      s.choc(z, 0.55, parmi([OR, ROUGE, VERT])); s.secouer(5); onde(s, z, z.l * 0.5, OR, 240);
      s.s.lancer(b, { x: 0, y: 0, taille: 1, vx: hasard(-260, 260), vy: hasard(-460, -300), poids: 1400, vrille: hasard(-9, 9), vie: 1, sol: z.bas });
    },
  },
  "lampe-de-poche": {
    async emploi(s, o, h) {
      // le faisceau balaie la page : les points faibles sautent aux yeux
      const l = monstres(s), g = new Graphics(), c = milieu(l), large = l.length > 1 ? Math.abs(l.at(-1)!.z.x - l[0]!.z.x) / 2 : 40, p = { x: h.x + h.l * 0.3, y: h.y - h.l * 0.15 };
      s.s.ajouter(g, "lumiere"); void s.s.assombrir(0.5, 140);
      await vol(s, o.b, o.m, p, 150);
      await s.s.anim(560, (u) => {
        const x = c.x + Math.sin(u * 2 * PI) * large, a = Math.atan2(c.y - p.y, x - p.x), r = Math.hypot(x - p.x, c.y - p.y) + c.l * 0.4, e = 0.2;
        o.b.rotation = a - 2.35;
        g.clear();
        for (const [large, alpha] of [[e, 0.2], [e * 0.72, 0.16]] as const) g.moveTo(p.x, p.y).arc(p.x, p.y, r, a - large, a + large).closePath().fill({ color: 0xffe9a0, alpha });
      });
      void s.s.assombrir(0, 260); void fondre(s, g, 200); void fondre(s, o.b, 220);
    },
    async touche(s, _o, z) { onde(s, z, z.l * 0.7, OR, 320); for (let i = 3; i--;) s.s.grain("etoile", { x: z.x + hasard(-0.3, 0.3) * z.l, y: z.y + hasard(-0.3, 0.3) * z.l, taille: hasard(24, 40), teinte: OR, vx: 0, vy: 0, vie: 0.5, vers: 0.2, attente: hasard(0, 0.15) }); },
  },
  "cactus": {
    async emploi(s, o, h) {
      // il pousse devant le personnage, toutes épines dehors
      const a = { x: h.x + h.l * 0.42, y: h.bas - o.t * 0.5 };
      await vol(s, o.b, o.m, a, 210, { cloche: 40 }); s.poussiere({ ...h, x: a.x });
      await s.s.anim(240, (u) => { const v = rebond(u); o.b.scale.set(o.k * mix(0.8, 1.3, v), o.k * mix(0.6, 1.4, v)); });
      for (let i = s.s.nombre(18); i--;) { const w = hasard(-PI, 0), v = hasard(240, 420); s.s.grain("trait1", { ...a, taille: 34, tour: w, teinte: parmi([VERT, NUIT]), vx: Math.cos(w) * v, vy: Math.sin(w) * v, frein: 1.5, vie: 0.5, hauteur: 0.7 }); }
      onde(s, h, h.l * 0.95, VERT, 380); void s.s.pause(320).then(() => fondre(s, o.b, 260));
    },
  },
  "casque-audio": {
    async emploi(s, o, h) {
      // il se pose sur les oreilles : la musique, et plus rien ne passe
      const g = (h.l * 0.95) / o.t, a = { x: h.x, y: h.y - h.l * 0.14 };
      await s.s.anim(260, (u) => { const e = rebond(u); o.b.position.set(mix(o.m.x, a.x, e), mix(o.m.y, a.y, e)); o.b.scale.set(o.k * mix(1, g, e)); });
      const note = await s.texture(dessin("note"), 200, true);
      for (let i = s.s.nombre(9); i--;) s.s.grain(note, { x: h.x + hasard(-0.6, 0.6) * h.l, y: h.y - h.l * 0.3, taille: hasard(34, 54), vx: hasard(-60, 60), vy: hasard(-170, -80), vrille: hasard(-1, 1), vie: 0.9, attente: hasard(0, 0.35) });
      for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 130).then(() => onde(s, h, h.l * 1.05, 0x5b7fd0, 460));
      await s.s.pause(420); void fondre(s, o.b, 260);
    },
  },
  "sonnette": {
    async emploi(s, o) {
      // ding ! toute la page vibre
      const a = { x: Math.min(innerWidth * 0.5, o.m.x + 60), y: o.m.y };
      await vol(s, o.b, o.m, a, 140);
      for (let i = 0; i < 2; i++) { await s.s.anim(90, (u) => { o.b.scale.set(o.k * (1 + 0.16 * Math.sin(u * PI)), o.k * (1 - 0.24 * Math.sin(u * PI))); }); for (const [j, r] of [1, 1.7].entries()) void s.s.pause(1 + j * 70).then(() => onde(s, a, innerWidth * 0.16 * r, OR, 480)); s.secouer(5); }
      void fondre(s, o.b, 300);
    },
    async touche(s, o, z) { if (o.vu++ > 5) return; onde(s, z, z.l * 0.6, OR, 300); const m = s.s.poser(mot("!", ROUGE), { x: z.x, y: z.y - z.l * 0.55, taille: 62 }); void s.s.anim(420, (u) => { m.y = z.y - z.l * 0.55 - Math.abs(Math.sin(u * 7)) * 14; m.alpha = Math.min(1, (1 - u) * 3); }).then(() => m.destroy()); },
  },
  "pile-neuve": {
    async emploi(s, o) {
      // elle se vide dans le compteur, éclair après éclair
      const e = lieu(document.querySelector("[data-energy]")) ?? s.heros();
      await s.s.anim(150, (u) => { o.b.rotation = -0.5 * u; });
      for (let i = 0; i < 3; i++) {
        const g = new Graphics(), l = Array.from({ length: 9 }, (_, j) => { const v = j / 8; return { x: mix(o.m.x, e.x, v) + (j % 8 ? hasard(-22, 22) : 0), y: mix(o.m.y, e.y, v) + (j % 8 ? hasard(-22, 22) : 0) }; });
        s.s.ajouter(g, "haut"); tracer(g, l, 1, 13, NUIT); tracer(g, l, 1, 8, OR); tracer(g, l, 1, 3, BLANC);
        void fondre(s, g, 240); onde(s, e, 60, OR, 260); gicler(s, e, 5, 260, [OR, BLANC], { t: 12 });
        await s.s.anim(130, (u) => { o.b.x = o.m.x + Math.sin(u * 40) * 5; });
      }
      void fondre(s, o.b, 220);
    },
  },
  "confettis": {
    async emploi(s, o) {
      // on tire la ficelle : pluie de couleurs sur tout le monde
      const l = monstres(s), c = milieu(l), a = Math.atan2(c.y - o.m.y, c.x - o.m.x), F = [ROUGE, OR, VERT, 0x5b7fd0, 0x7a4fb5];
      await s.s.anim(200, (u) => { o.b.rotation = (a + PI / 4) * douce(u); o.b.x = o.m.x - 16 * u; });
      s.s.arret(40); s.secouer(12); onde(s, o.m, 120, OR, 320);
      for (let i = s.s.nombre(90); i--;) { const w = a + hasard(-0.45, 0.45), v = hasard(500, 1150); s.s.grain(parmi(["miette", "etoile5", "croissant"]), { ...o.m, taille: hasard(12, 26), teinte: parmi(F), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 120, frein: 1.4, poids: 420, vrille: hasard(-10, 10), vie: hasard(0.9, 1.6) }); }
      void fondre(s, o.b, 420); await s.s.pause(230);
    },
    async touche(s, _o, z) { s.choc(z, 0.9, parmi([ROUGE, OR, VERT])); gicler(s, z, 14, 460, [ROUGE, OR, VERT, 0x5b7fd0], { t: 18 }); },
  },
  // --- d'autres objets de poche
  "ballon-de-foot": {
    async emploi(s, o, h) {
      // un rebond, et la frappe
      const a = { x: h.x + h.l * 0.5, y: h.bas - o.t * 0.3 };
      await s.s.anim(330, (u) => { o.b.position.set(mix(o.m.x, a.x, Math.min(1, u * 2)), u < 0.5 ? mix(o.m.y, a.y, lance(u * 2)) : a.y - Math.sin((u - 0.5) * 2 * PI) * 40); o.b.rotation = u * 6; });
      s.poussiere({ ...h, x: a.x });
    },
    async touche(s, o, z) {
      if (o.vu++) return;
      const de = { x: o.b.x, y: o.b.y };
      await vol(s, o.b, de, z, 200, { cloche: 40, tour: 14, pas: (x, y) => s.s.grain("trace", { x, y, taille: 80, tour: PI / 2, teinte: 0x8fb8de, alpha: 0.6, couche: "bas", vx: 0, vy: 0, vie: 0.25, vers: 0.4 }) });
      s.s.arret(60); s.secouer(12); s.choc(z, 0.8, BLANC); onde(s, z, z.l * 0.9, NUIT, 320);
      s.s.lancer(o.b, { x: 0, y: 0, taille: 1, vx: -hasard(180, 320), vy: -560, poids: 1500, vrille: -9, vie: 1.2, sol: z.bas });
    },
  },
  "pot-de-miel": {
    async emploi(s, o, h) {
      // une grosse cuillerée pour soi
      const a = { x: h.x + h.l * 0.24, y: h.y - h.l * 0.06 };
      await vol(s, o.b, o.m, a, 170); await s.s.anim(230, (u) => { o.b.rotation = -0.7 * Math.sin(u * PI); }); s.monterEnEtoiles(h);
    },
    async touche(s, o, z) {
      // … et le reste sur la tête du monstre : il colle de partout
      if (o.vu++) return;
      const de = { x: o.b.x, y: o.b.y }, a = { x: z.x - o.t * 0.35, y: z.y - z.l * 0.62 };
      await vol(s, o.b, de, a, 230, { cloche: 60 });
      await s.s.anim(320, (u) => { o.b.rotation = 2.1 * douce(Math.min(1, u * 2)); if (u > 0.25) s.s.grain("goutte0", { x: o.b.x + o.t * 0.32 + hasard(-10, 10), y: o.b.y + o.t * 0.2, taille: hasard(18, 34), teinte: parmi([OR, 0xf3b32a]), vx: hasard(-16, 16), vy: 160, poids: 900, vie: 0.6, sol: z.y - z.l * 0.1 }); });
      s.tacheMonstre(z, 0.9, 0xf3b32a); s.couler(z, 5, OR); void fondre(s, o.b, 220);
    },
  },
  "piment": {
    async emploi(s, o, h) {
      // on croque… et ça chauffe
      const bouche = { x: h.x + h.l * 0.16, y: h.y - h.l * 0.1 };
      await vol(s, o.b, o.m, bouche, 160); await s.s.anim(170, (u) => { o.b.scale.set(o.k * (1 - 0.8 * u)); }); o.b.visible = false;
      const c = s.s.poser("halo", { x: h.x, y: h.y, taille: h.l * 2.2, teinte: ROUGE, alpha: 0, couche: "lumiere" });
      await s.s.anim(320, (u) => { c.alpha = 0.85 * u; c.x = h.x + Math.sin(u * 60) * 5; if (Math.random() < 0.6 * s.s.qualite) s.s.grain(parmi(["fumee0", "fumee1"]), { x: h.x + parmi([-1, 1]) * h.l * 0.3, y: h.y - h.l * 0.2, taille: hasard(26, 44), teinte: 0xf6d5cd, vx: hasard(-90, 90), vy: hasard(-160, -90), vie: 0.5 }); });
      void fondre(s, c, 420);
    },
    async touche(s, o, z) {
      // un grand souffle de feu
      if (o.vu++) return;
      const h = s.heros(), a = { x: h.x + h.l * 0.2, y: h.y - h.l * 0.1 }, w = Math.atan2(z.y - a.y, z.x - a.x), d = Math.hypot(z.x - a.x, z.y - a.y); o.b.destroy();
      await s.s.anim(340, () => { for (let i = s.s.nombre(4); i--;) { const v = w + hasard(-0.16, 0.16), q = d / 0.32; s.s.grain(parmi(["flamme0", "flamme1", "flamme2", "flamme3"]), { ...a, taille: hasard(34, 60), tour: v + PI / 2, teinte: parmi([ROUGE, 0xf08a2c, 0xffe066]), vx: Math.cos(v) * q, vy: Math.sin(v) * q, vie: 0.34, vers: 1.9 }); } });
      s.s.arret(50); s.secouer(13); s.choc(z, 0.9, 0xf08a2c); gicler(s, z, 12, 420, [ROUGE, 0xf08a2c, 0xffe066], { t: 17 }); s.s.tacher("tache6", z.x, z.bas, z.l * 1.2, css(NUIT), 0.35);
    },
  },
  "trottinette": {
    async emploi(s, o, h) {
      // un tour de page à toute vitesse, et les cartes suivent dans le vent
      const g = Math.max(1, (h.l * 0.95) / o.t), y = h.bas - o.t * g * 0.42, f = await s.texture(dessin("feuille"), 300), m = lieu(document.querySelector(".hand")) ?? { x: innerWidth / 2, y: innerHeight * 0.85, l: 300, h: 0 };
      await s.s.anim(170, (u) => { const e = douce(u); o.b.position.set(mix(o.m.x, h.x - h.l * 0.2, e), mix(o.m.y, y, e)); o.b.scale.set(o.k * mix(1, g, e)); });
      let u0 = 0;
      await s.s.anim(460, (u) => { const v = Math.sin(u * PI); o.b.position.set(h.x - h.l * 0.2 + v * h.l * 0.9, y); o.b.scale.x = o.k * g * (u < 0.5 ? 1 : -1); o.b.rotation = u < 0.5 ? -0.12 : 0.12; if (u - u0 > 0.08) { u0 = u; s.s.grain("trace", { x: o.b.x, y: y + hasard(-0.3, 0.3) * o.t, taille: 90, tour: PI / 2, teinte: 0x8fb8de, alpha: 0.7, couche: "bas", vx: 0, vy: 0, vie: 0.3 }); } });
      for (let i = 0; i < 2; i++) { const b = s.s.poser(f, { ...h, taille: o.t * 0.6 }), a = { x: m.x + (i - 0.5) * 110, y: m.y - 10 }; void s.s.pause(1 + i * 90).then(() => vol(s, b, h, a, 320, { cloche: 80, tour: 2 * PI })).then(() => { onde(s, a, 50, BLANC, 240); b.destroy(); }); }
      s.poussiere(h); onde(s, h, h.l, VERT, 340); void fondre(s, o.b, 240);
    },
  },
  "sandwich": { emploi: (s, o, h) => manger(s, o, h, "supply-sandwich", [0xe3b36a, VERT, ROUGE]) },
  "trompette": {
    async emploi(s, o, h) {
      // ta-ta-taaa !
      const a = { x: h.x + h.l * 0.42, y: h.y - h.l * 0.16 }, n = await s.texture(dessin("note"), 200, true);
      await vol(s, o.b, o.m, a, 160);
      for (const [i, ms] of [110, 110, 300].entries()) {
        const fort = i === 2 ? 1.5 : 1; onde(s, { x: a.x + o.t * 0.4, y: a.y - o.t * 0.2 }, h.l * 0.6 * fort, OR, 340); if (i === 2) s.secouer(8);
        for (let j = s.s.nombre(3 * fort); j--;) s.s.grain(n, { x: a.x + o.t * 0.4, y: a.y - o.t * 0.2, taille: hasard(34, 54), vx: hasard(60, 300), vy: hasard(-220, -40), vrille: hasard(-2, 2), vie: 0.9 });
        await s.s.anim(ms, (u) => { const v = Math.sin(u * PI); o.b.scale.set(o.k * (1 + 0.14 * fort * v)); o.b.rotation = -0.12 * v; });
      }
      const c = s.s.poser("rayons", { x: h.x, y: h.y, taille: h.l * 2.3, teinte: OR, alpha: 0, couche: "bas" }); void s.s.anim(620, (u) => { c.alpha = 0.8 * Math.sin(u * PI); c.rotation = u * 0.6; }).then(() => c.destroy());
      s.monterEnEtoiles(h); void fondre(s, o.b, 260);
    },
  },
};

/** L'objet sort de la poche et arrive dans la main du personnage. */
export async function sortir(s: Spectacle, id: string): Promise<Tenu> {
  const def = hote.app.content.supplies[id], h = s.heros(), t = Math.max(84, Math.min(130, innerWidth * 0.19)), poche = document.querySelector<HTMLElement>(`.items .item[aria-label="${def?.name ?? ""}"]`);
  const de = lieu(poche) ?? h, m = { x: Math.min(innerWidth - t * 0.6, h.x + h.l * 0.55), y: Math.max((lieu(document.querySelector(".hud"))?.h ?? 0) + t * 0.6, h.y - h.l * 0.5) };
  if (poche) poche.style.visibility = "hidden";
  const { b, k } = await objet(s, def?.art ?? "", de, t);
  void eclore(s, b, k, 260);
  await vol(s, b, de, m, 260, { cloche: 40 });
  onde(s, m, t * 0.8, s.perso.c.vif, 300);
  return { id, b, k, m, t, vu: 0 };
}
/** L'antisèche sert : le petit papier ressort de la manche et se déplie. */
export async function deplier(s: Spectacle): Promise<void> {
  const h = s.heros(), t = Math.max(80, Math.min(120, innerWidth * 0.17)), de = { x: h.x + h.l * 0.16, y: h.y + h.l * 0.16 }, a = { x: Math.max(t * 0.6, h.x - h.l * 0.35), y: h.y - h.l * 0.45 }, { b, k } = await objet(s, "supply-antiseche", de, t);
  await s.s.anim(330, (u) => { const e = douce(u); b.position.set(mix(de.x, a.x, e), mix(de.y, a.y, e)); b.scale.set(k * mix(0.25, 1, Math.min(1, u * 1.6)), k * mix(0.12, 1, rebond(Math.max(0, u * 1.6 - 0.6)))); b.rotation = 1.2 * (1 - e) - 0.1; });
  const g = s.s.poser("halo", { ...a, taille: t * 1.9, teinte: OR, couche: "lumiere" }); void fondre(s, g, 420);
  for (let i = s.s.nombre(8); i--;) s.s.grain("etoile5", { ...a, taille: hasard(12, 24), teinte: parmi([OR, VERT]), vx: hasard(-150, 150), vy: hasard(-190, 20), frein: 2, vie: 0.6, vers: 0.2, vrille: 5 });
  void s.s.pause(420).then(() => fondre(s, b, 220));
}

