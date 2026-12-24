// La Plume : l'or monte avec la série. Un trait, puis deux, puis trois ; des
// plumes qui tombent ; et la Licorne qui traverse la page.

import { Graphics } from "pixi.js";
import { hote } from "../hote.ts";
import { couleurs } from "../perso.ts";
import type { Perso } from "../perso.ts";
import { douce, hasard, lance, parmi } from "../scene.ts";
import type { Couche, Point } from "../scene.ts";
import { BLANC, GRIS, NUIT, OR } from "../teintes.ts";
import type { Spectacle, Zone } from "../spectacle.ts";

const c = couleurs("plume");
const ARC = [0xd7442f, 0xf08a2c, 0xf3b32a, 0x2f9c8f, 0x5b7fd0];

/** La plume du jeu, sans ses petits traits rouges, remplie d'une couleur. */
const plumette = (fond: string): string => (hote.svgs["card-plume"] ?? "").replace(/<path stroke="#d7442f"[^>]*\/>/, "").replace('<path d="M42', `<path fill="${fond}" d="M42`);

/** Des plumes qui redescendent en se balançant. */
function plumes(s: Spectacle, z: Zone, n: number, eteintes = false): void {
  void s.texture(plumette(eteintes ? "#c9cad6" : "#f3b32a"), 120).then((t) => {
    for (let i = s.s.nombre(n); i--;) {
      const p = s.s.poser(t, { x: z.x + hasard(-0.3, 0.3) * z.l, y: z.y + hasard(-0.3, 0.1) * z.l, taille: hasard(26, 46), tour: hasard(-0.6, 0.6) }), x = p.x, y = p.y;
      const large = hasard(18, 42) * parmi([-1, 1]), monte = eteintes ? 0 : hasard(40, 110), loin = hasard(-0.6, 0.6) * z.l, phase = hasard(0, 1), bas = Math.max(40, z.bas - y);
      void s.s.anim(hasard(1300, 2000), (u) => {
        const v = Math.sin(u * 9 + phase);
        p.position.set(x + loin * douce(u) + v * large * u, y - monte * Math.sin(Math.min(1, u * 2.4) * 1.57) + (bas + monte) * lance(u));
        p.rotation = 0.7 + v * 0.7;
        p.alpha = Math.min(1, (1 - u) * 4);
      }).then(() => p.destroy());
    }
  });
}

/** L'arc-en-ciel : cinq traits de feutre cernés d'encre, qui suivent la Licorne. */
function ruban(s: Spectacle, couche: Couche, l: number): { /** `defile` : le décor recule pendant que la Licorne reste sur place */ suivre(x: number, y: number, defile?: number): void; finir(): void } {
  const g = new Graphics(), pts: Point[] = [];
  s.s.ajouter(g, couche);
  const ligne = (dy: number, width: number, color: number): void => {
    g.moveTo(pts[0]!.x, pts[0]!.y + dy);
    for (const p of pts) g.lineTo(p.x, p.y + dy);
    g.stroke({ width, color, cap: "round", join: "round" });
  };
  const tracer = (): void => {
    g.clear();
    if (pts.length < 2) return;
    for (const dy of [-2, 0, 2]) ligne(dy * l, l * 1.9, NUIT);
    ARC.forEach((couleur, i) => ligne((i - 2) * l, l * 1.12, couleur));
  };
  return {
    suivre(x, y, defile = 0) { for (const p of pts) p.x -= defile; pts.push({ x, y }); if (pts.length > 150) pts.shift(); tracer(); },
    finir() { void s.s.anim(420, (u) => { pts.splice(0, Math.ceil(pts.length * 0.12)); tracer(); g.alpha = 1 - lance(u); }).then(() => g.destroy()); },
  };
}

export const plume: Perso = {
  c,
  levee(s, _c, x, y, t) {
    if (s.serie >= 3) {
      const r = s.s.poser("rayons", { x, y, taille: t * 2.6, teinte: c.vif, couche: "bas" });
      void s.s.anim(620, (u) => { r.rotation = u * 1.4; r.alpha = 0.75 * Math.sin(u * Math.PI); }).then(() => r.destroy());
    }
  },
  coup(s, carte, z, _el, f) {
    // le geste commun reste ; la série ajoute des plumes, et des traits au coup de plume
    plumes(s, z, Math.min(9, 1 + s.serie * 1.4));
    if (carte.geste !== "plume" && carte.geste !== "frappe") return false;
    const n = 1 + Math.min(3, Math.floor(s.serie / 2)), dore = s.serie >= 4, tours = [-0.55, 0.5, -0.05, 1.25];
    for (let i = 0; i < n; i++) void s.s.pause(1 + i * 95).then(() => {
      s.trait(z, f * (i ? 0.95 : 1), { tour: tours[i]! + hasard(-0.1, 0.1), encre: dore ? OR : NUIT, bord: dore ? NUIT : s.serie >= 2 ? OR : BLANC });
      if (i) s.secouer(3 + i * 2);
    });
    return true;
  },
  faute(s, _c, serie) {
    if (serie < 2) return;
    // l'élan retombe
    const h = s.heros();
    plumes(s, h, Math.min(10, serie * 2), true);
    for (let i = s.s.nombre(serie * 3); i--;) s.s.grain("etoile5", { x: h.x + hasard(-0.5, 0.5) * h.l, y: h.y - h.l * 0.4, taille: hasard(12, 24), teinte: parmi([GRIS, 0xc9cad6]), vx: hasard(-60, 60), vy: hasard(-120, -20), poids: 700, vrille: hasard(-5, 5), vie: 1.2, sol: h.bas + 6 });
  },
  async mort(s, el, z) { plumes(s, z, 9); await s.briser(el, z); },
  async rejoue(s) {
    const h = s.heros(), t = await s.texture(hote.svgs["legende-licorne"] ?? "", 640), cote = Math.max(110, h.l * 0.9), r = ruban(s, "haut", cote * 0.07), de = -cote, a = innerWidth + cote;
    const l = s.s.poser(t, { x: de, y: h.y, taille: cote }), y = Math.min(h.y, (document.querySelector(".enemies")?.getBoundingClientRect().bottom ?? h.y) - cote * 0.7);
    l.scale.x *= -1;
    await s.s.anim(620, (u) => {
      const x = de + (a - de) * u, yy = y - Math.abs(Math.sin(u * 9)) * cote * 0.25;
      l.position.set(x, yy); l.rotation = Math.sin(u * 18) * 0.09;
      r.suivre(x - cote * 0.05, yy + cote * 0.24);
      if (Math.random() < s.s.qualite) s.s.grain("etoile5", { x: x - cote * 0.4, y: yy + hasard(0, 0.5) * cote, taille: hasard(14, 30), teinte: parmi(ARC), vx: hasard(-160, 0), vy: hasard(-140, 40), poids: 420, vrille: 5, vie: 0.7, vers: 0.2 });
    });
    l.destroy(); r.finir();
  },
  async legende(s, art) {
    const W = innerWidth, o = { x: W / 2, y: innerHeight * 0.48 }, t = Math.min(W * 0.8, innerHeight * 0.58), tx = await s.texture(hote.svgs[art] ?? "", 640);
    void s.s.assombrir(0.74, 240, 0x1a1346);
    const halo = s.s.poser("halo", { ...o, taille: t * 1.9, teinte: 0x8a5bd6, alpha: 0 }), soleil = s.s.poser("rayons", { ...o, taille: t * 1.7, teinte: 0xffd98a, alpha: 0 });
    const r = ruban(s, "haut", t * 0.058), brume = [0, 1, 2].map(() => s.s.poser(parmi(["fumee0", "fumee1"]), { x: -t, y: o.y, taille: t * 0.62, teinte: BLANC }));
    const b = s.s.poser(tx, { x: -t, y: o.y, taille: t });
    b.scale.x *= -1;
    let avant = 0;
    await s.s.anim(1650, (u) => {
      const defile = u < 0.72 ? (u - avant) * W * 1.1 * Math.min(1, u * 3) : 0;
      avant = u;
      const x = u < 0.36 ? -t * 0.6 + (o.x + t * 0.6) * douce(u / 0.36) : u < 0.68 ? o.x + t * 0.05 * ((u - 0.36) / 0.32) : o.x + t * 0.05 + (W - o.x + t) * lance((u - 0.68) / 0.32);
      const y = o.y + Math.sin(u * 13) * t * 0.055;
      b.position.set(x, y); b.rotation = Math.sin(u * 13 + 1) * 0.07 - (u > 0.68 ? 0.12 : 0);
      r.suivre(x - t * 0.1, y + t * 0.3 + Math.sin(u * 13 - 0.8) * t * 0.03, defile);
      brume.forEach((n, i) => { n.position.set(x + (i - 1.25) * t * 0.2, y + t * (0.4 + 0.03 * Math.sin(u * 20 + i * 2))); n.rotation = u * 2 + i; });
      const e = Math.min(1, u * 4) * Math.min(1, (1 - u) * 4);
      halo.alpha = 0.6 * e; soleil.alpha = 0.55 * e; soleil.rotation = u * 1.3;
      if (Math.random() < 0.9 * s.s.qualite) s.s.grain(parmi(["etoile", "etincelle", "etoile5"]), { x: x - t * hasard(0.1, 0.5), y: y + t * hasard(0, 0.5), taille: hasard(16, 48), teinte: parmi([...ARC, 0xffffff]), couche: "lumiere", vx: hasard(-220, 0), vy: hasard(-160, 60), poids: 160, vrille: hasard(-3, 3), vie: hasard(0.6, 1.2), vers: 0.2 });
    });
    [b, halo, soleil, ...brume].forEach((x) => x.destroy());
    r.finir();
    plumes(s, s.heros(), 8);
    void s.s.assombrir(0, 380);
  },
};
