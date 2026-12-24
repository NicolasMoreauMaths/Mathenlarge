// L'Encrier : tout coule. Gros jets, coulures, monstres qui fondent en flaque,
// et le Kraken suivi d'une pluie d'encre.

import { Sprite, Texture } from "pixi.js";
import { hote } from "../hote.ts";
import { couleurs } from "../perso.ts";
import type { Perso } from "../perso.ts";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Nom } from "../scene.ts";
import { brut } from "../spectacle.ts";
import { GOUTTES, JETS, NUIT, OR, TACHES, css } from "../teintes.ts";
import type { Spectacle, Zone } from "../spectacle.ts";

const c = couleurs("encrier");

/** De grosses gouttes tombent du haut de la page sur toute la largeur du combat. */
function pluie(s: Spectacle, n: number): void {
  const r = document.querySelector(".enemies")?.getBoundingClientRect();
  if (!r) return;
  for (let i = s.s.nombre(n); i--;) {
    const t = hasard(12, 34);
    s.s.grain("goutte2", { x: hasard(r.left - 20, r.right + 20), y: -40, taille: t * 1.8, hauteur: 0.55, tour: Math.PI / 2, teinte: parmi([c.encre, 0x3d49a8]), vx: 0, vy: hasard(500, 800), poids: 900, vie: 2, attente: hasard(0, 0.7), sol: r.bottom - hasard(20, 70), auSol: (x, y) => {
      s.s.tacher(parmi([...JETS, ...TACHES]), x, y, t * 3, css(c.lavis), 0.55);
      for (let k = 2; k--;) s.s.grain("goutte0", { x, y, taille: t * 0.4, teinte: c.encre, vx: hasard(-120, 120), vy: hasard(-220, -90), poids: 1100, vie: 0.4, vers: 0.4 });
    } });
  }
}

export const encrier: Perso = {
  c,
  trace(s, carte, x, y) {
    const t = 34 * carte.force;
    s.s.grain("goutte0", { x, y, taille: t, teinte: c.encre, couche: "bas", vx: 0, vy: 26, vie: 0.42, vers: 0.15 });
    if (Math.random() < 0.8 * s.s.qualite) s.s.grain(parmi(GOUTTES), { x, y, taille: hasard(8, 20), teinte: parmi(c.teintes), couche: "bas", vx: hasard(-50, 50), vy: hasard(-20, 80), poids: 700, vie: 0.7, vers: 0.3 });
  },
  coup(s, carte, z, _el, f) {
    if (carte.geste === "eclair" || carte.geste === "coupe" || carte.geste === "encre") return false;
    // un gros coup de pinceau, qui dégouline
    s.trait(z, f * 1.1, { epais: 1.5, bord: c.clair });
    void s.s.pause(140).then(() => { s.couler({ ...z, y: z.y + z.l * 0.08 }, 5, c.encre); s.tacheMonstre({ ...z, y: z.y - z.l * 0.12 }, 0.5, c.vif); });
    s.s.tacher(parmi(JETS), z.x, z.bas, z.l * 1.1, css(c.lavis), 0.65);
    return true;
  },
  async mort(s: Spectacle, el: HTMLElement, z: Zone) {
    const svg = el.querySelector<SVGElement>(".sprite svg");
    if (!svg) return;
    // l'encre monte jusqu'à recouvrir tout le dessin, puis il s'effondre en flaque
    const t = await s.texture(brut(svg), 420), forme = document.createElement("canvas"), x = forme.getContext("2d")!;
    forme.width = forme.height = 420;
    x.drawImage(t.source.resource as HTMLCanvasElement, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = css(c.encre); x.fillRect(0, 0, 420, 420);
    const noir = Texture.from(forme), l = [t, noir].map((tx) => { const d = new Sprite(tx); d.anchor.set(0.5, 0.93); d.position.set(z.x, z.bas); d.scale.set(z.l / 420); s.s.ajouter(d, "monstres"); return d; }), [corps, ombre] = l as [Sprite, Sprite], k = z.l / 420;
    s.cacher(el, true);
    const flaque = s.s.poser("tache4", { x: z.x, y: z.bas + 4, taille: z.l * 1.5, teinte: c.encre, hauteur: 0.3, couche: "bas" }), kf = flaque.scale.x, kh = flaque.scale.y;
    s.couler({ ...z, y: z.y - z.l * 0.25 }, 6, c.encre);
    flaque.scale.set(0);
    await s.s.anim(330, (u) => { ombre.alpha = douce(u); const w = 1 + Math.sin(u * 22) * 0.03; for (const d of l) d.scale.set(k * w, k / w); flaque.scale.set(kf * 0.4 * u, kh * 0.4 * u); });
    corps.destroy();
    s.secouer(6);
    void s.s.anim(620, (u) => {
      const e = lance(u);
      ombre.scale.set(k * (1 + 0.75 * e) * (1 + Math.sin(u * 16) * 0.05 * (1 - u)), k * (1 - 0.96 * e));
      flaque.scale.set(kf * (0.4 + 0.75 * douce(u)), kh * (0.4 + 0.75 * douce(u)));
      if (Math.random() < 0.7 * s.s.qualite) s.s.grain(parmi(GOUTTES), { x: z.x + hasard(-0.4, 0.4) * z.l, y: z.bas - z.l * 0.7 * (1 - e), taille: hasard(10, 24), teinte: c.encre, vx: hasard(-90, 90), vy: hasard(-120, 0), poids: 1100, vie: 0.9, sol: z.bas + 8, auSol: (px, py) => s.s.tacher("goutte0", px, py, 26, css(c.lavis), 0.6) });
    }).then(() => {
      ombre.destroy(); noir.destroy(true);
      s.s.tacher("tache4", z.x, z.bas + 4, z.l * 1.6, css(c.lavis), 0.85, 0.32);
      for (let i = s.s.nombre(9); i--;) s.s.grain("anneau", { x: z.x + hasard(-0.5, 0.5) * z.l, y: z.bas + hasard(-6, 8), taille: hasard(16, 34), teinte: c.encre, vx: 0, vy: hasard(-70, -30), vie: hasard(0.4, 0.8), vers: 1.3, attente: hasard(0, 0.3) });
      return s.s.anim(500, (u) => { flaque.alpha = 1 - u; });
    }).then(() => flaque.destroy());
    await s.s.pause(300);
  },
  async legende(s, art) {
    const o = { x: innerWidth / 2, y: innerHeight * 0.52 }, t = Math.min(innerWidth * 0.95, innerHeight * 0.68), tx = await s.texture(hote.svgs[art] ?? "", 640);
    void s.s.assombrir(0.78, 220, 0x0d1030);
    const cerne = s.s.poser("tache4", { ...o, taille: t * 1.45, teinte: NUIT });
    const lueur = [s.s.poser("halo", { ...o, taille: t * 1.7, teinte: 0x4e49c4, alpha: 0 }), s.s.poser("rayons" as Nom, { ...o, taille: t * 1.35, teinte: 0x8f86ff, alpha: 0 })];
    const b = s.s.poser(tx, { ...o, taille: t }), k = b.scale.x, kc = cerne.scale.x;
    s.secouer(9);
    for (let i = s.s.nombre(40); i--;) s.s.grain("etincelle", { x: o.x + hasard(-0.6, 0.6) * t, y: o.y + t * 0.6, taille: hasard(16, 44), teinte: parmi([0xb9b2ff, OR, 0xffffff]), couche: "lumiere", vx: hasard(-40, 40), vy: hasard(-420, -120), vie: hasard(0.7, 1.4), vers: 0.2, attente: hasard(0, 0.5) });
    await s.s.anim(1150, (u) => {
      const e = Math.min(1, u * 3.2), fin = Math.min(1, (1 - u) * 5);
      b.position.y = o.y + t * 0.55 * (1 - rebond(e)); b.scale.set(k * (0.55 + 0.45 * rebond(e)) * (1 + 0.05 * Math.sin(u * 14))); b.rotation = Math.sin(u * 9) * 0.05; b.alpha = fin;
      cerne.scale.set(kc * rebond(e)); cerne.rotation = u * 0.5; cerne.alpha = 0.9 * fin;
      lueur[0]!.alpha = 0.7 * e * fin; lueur[1]!.alpha = 0.45 * e * fin; lueur[1]!.rotation = u * 1.6;
    });
    [b, cerne, ...lueur].forEach((x) => x.destroy());
    pluie(s, 34);
    void s.s.assombrir(0, 350);
  },
};
