// La Gomme : elle efface les monstres, laisse des miettes, et fait d'une erreur
// un rebond ; quand tout semble perdu, le Phénix.

import { Sprite, Texture } from "pixi.js";
import { hote } from "../hote.ts";
import { couleurs } from "../perso.ts";
import type { Perso } from "../perso.ts";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Nom } from "../scene.ts";
import { brut } from "../spectacle.ts";
import { FLAMME, OR, ROUGE, css } from "../teintes.ts";
import type { Spectacle, Zone } from "../spectacle.ts";

const c = couleurs("gomme");
const FEUX: Nom[] = ["flamme0", "flamme1", "flamme2", "flamme3", "meche0", "meche1"];
/** La gomme du jeu, sans son petit cœur. */
const outil = (): string => (hote.svgs["card-gomme"] ?? "").replace(/<path fill="#d7442f"[^>]*\/>/, "");

/** Les gommages en cours : un nouveau coup sur le même monstre reprend là où le premier en était. */
const enCours = new Map<string, { toile: HTMLCanvasElement; finir: () => void }>();

/** La gomme frotte en zigzag : le dessin du monstre disparaît là où elle passe. */
async function effacer(s: Spectacle, el: HTMLElement, z: Zone, tout: boolean, f: number): Promise<void> {
  const svg = el.querySelector<SVGElement>(".sprite svg");
  if (!svg) return;
  const [dessin, tg] = await Promise.all([s.texture(brut(svg), 420), s.texture(outil(), 240, true)]);
  const toile = document.createElement("canvas"), x = toile.getContext("2d")!;
  toile.width = toile.height = 420;
  const ref = el.dataset.ref ?? "", avantLui = enCours.get(ref);
  x.drawImage(avantLui?.toile ?? (dessin.source.resource as HTMLCanvasElement), 0, 0);
  const tx = Texture.from(toile), corps = new Sprite(tx), k = z.l / 420, haut = z.y - z.l * 0.52;
  corps.position.set(z.x - z.l / 2, haut); corps.scale.set(k);
  s.s.ajouter(corps, "monstres");
  s.cacher(el, true);
  avantLui?.finir();
  const main = s.s.poser(tg, { x: z.x, y: z.y, taille: z.l * (tout ? 0.72 : 0.58) }), brosse = s.s.tampon("poudre", "#000"), t = tout ? 190 : 120 * Math.min(1.25, f);
  x.globalCompositeOperation = "destination-out";
  const n = tout ? 9 : 5, y0 = tout ? 40 : 120, y1 = tout ? 400 : 300, bord = tout ? 30 : 90;
  let avant = { x: bord, y: y0 }, fini = false;
  const moi = { toile, finir: (): void => { if (fini) return; fini = true; if (enCours.get(ref) === moi) enCours.delete(ref); main.destroy(); corps.destroy(); tx.destroy(true); if (!tout) s.cacher(el, false); } };
  enCours.set(ref, moi);
  await s.s.anim(tout ? 720 : 360, (u) => {
    if (fini) return;
    const p = u * n, a = Math.min(n - 1, Math.floor(p)), q = Math.min(1, p - a), va = a % 2 ? 1 - q : q, ici = { x: bord + (420 - 2 * bord) * va, y: y0 + (y1 - y0) * u };
    for (let i = 1; i <= 4; i++) {
      x.save();
      x.translate(avant.x + ((ici.x - avant.x) * i) / 4, avant.y + ((ici.y - avant.y) * i) / 4);
      x.rotate(hasard(0, 6.28));
      x.drawImage(brosse, -t / 2, -t / 2, t, t);
      if (tout) { x.beginPath(); x.arc(0, 0, t * 0.36, 0, 7); x.fill(); }
      x.restore();
    }
    tx.source.update();
    avant = ici;
    main.position.set(z.x + (ici.x - 210) * k, haut + ici.y * k); main.rotation = (va - 0.5) * 0.7;
    if (Math.random() < (tout ? 0.95 : 0.8) * s.s.qualite) s.s.grain("miette", { x: main.x, y: main.y + z.l * 0.12, taille: hasard(12, 26), teinte: parmi(c.teintes), vx: hasard(-190, 190), vy: hasard(-190, -20), poids: 1000, vrille: hasard(-8, 8), vie: 1.6, sol: z.bas + hasard(-4, 18) });
  });
  if (fini) return;
  void s.s.anim(200, (u) => { if (!fini) { main.alpha = 1 - u; main.y -= 2.5; } });
  for (let i = 6; i--;) s.s.tacher("miette", z.x + hasard(-0.6, 0.6) * z.l, z.bas + hasard(-4, 14), hasard(14, 24), css(parmi(c.teintes)), 0.8, 1);
  // il reste un instant la trace pâle du dessin
  if (tout) { x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, 420, 420); x.globalAlpha = 0.16; x.drawImage(dessin.source.resource as HTMLCanvasElement, 0, 0); tx.source.update(); }
  void s.s.anim(tout ? 900 : 240, (u) => { if (!fini) corps.alpha = 1 - (tout ? u : lance(u)); }).then(moi.finir);
}

/** La balle tombe, s'écrase, et remonte plus haut qu'elle n'est tombée. */
async function balle(s: Spectacle, z: Zone): Promise<void> {
  const t = await s.texture(hote.svgs["card-ballon"] ?? "", 240, true), cote = Math.max(54, z.l * 0.42), x = z.x + z.l * 0.62, sol = z.bas - cote * 0.35, b = s.s.poser(t, { x, y: z.y - z.l * 0.9, taille: cote }), k = b.scale.x, haut = b.y;
  const ecraser = (fort: number): void => {
    for (let i = s.s.nombre(12); i--;) { const a = hasard(-2.9, -0.2), v = hasard(140, 380) * fort; s.s.grain(parmi(["etoile5", "miette"]), { x, y: sol + cote * 0.3, taille: hasard(12, 24), teinte: parmi([c.feu, c.vif, OR]), vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 800, vrille: 6, vie: 0.7, vers: 0.3 }); }
    const o = s.s.poser("anneau", { x, y: sol + cote * 0.35, taille: cote * 3.2 * fort, teinte: c.feu, hauteur: 0.32, couche: "bas" }), kx = o.scale.x, ky = o.scale.y;
    void s.s.anim(340, (u) => { o.scale.set(kx * (0.2 + douce(u)), ky * (0.2 + douce(u))); o.alpha = 1 - u; }).then(() => o.destroy());
  };
  await s.s.anim(210, (u) => { b.y = haut + (sol - haut) * lance(u); b.rotation = u * 2; b.scale.set(k * (1 - 0.14 * u), k * (1 + 0.18 * u)); });
  ecraser(1); s.secouer(6);
  await s.s.anim(80, (u) => { const e = Math.sin(u * Math.PI); b.scale.set(k * (1 + 0.45 * e), k * (1 - 0.42 * e)); b.y = sol + cote * 0.16 * e; });
  const cime = Math.max(cote * 1.3, z.y - z.l * 1.15);
  void s.s.anim(420, (u) => { b.y = sol + (cime - sol) * douce(u); b.x = x + (z.x - x) * u; b.rotation = 2 + u * 5; b.scale.set(k * (1 + 0.12 * u)); s.s.grain("goutte0", { x: b.x, y: b.y, taille: cote * 0.55, teinte: c.feu, alpha: 0.4, couche: "bas", vx: 0, vy: 0, vie: 0.25, vers: 0.3 }); })
    .then(() => { s.grossir([b], 260); s.monterEnEtoiles(z); });
}

/** Des flammes montent d'une ligne de braise. */
function brasier(s: Spectacle, x: number, y: number, large: number, n: number, t: number): void {
  for (let i = s.s.nombre(n); i--;) s.s.grain(parmi(FEUX), { x: x + hasard(-0.5, 0.5) * large, y: y + hasard(-0.06, 0.06) * t, taille: hasard(0.35, 0.8) * t, teinte: parmi([FLAMME, OR, 0xff5a2a]), couche: "lumiere", tour: hasard(-0.3, 0.3), vx: hasard(-30, 30), vy: hasard(-420, -160), vrille: hasard(-1.2, 1.2), vie: hasard(0.4, 0.8), vers: 0.4, alpha: 0.9 });
}

export const gomme: Perso = {
  c,
  trace(s, carte, x, y) {
    s.s.grain("goutte0", { x, y, taille: 30 * carte.force, teinte: carte.force >= 1.5 ? c.feu : 0xf3b0a6, alpha: 0.6, couche: "bas", vx: 0, vy: 0, vie: 0.28, vers: 0.3 });
    if (Math.random() < 0.9 * s.s.qualite) s.s.grain("miette", { x, y, taille: hasard(9, 19), teinte: parmi(c.teintes), couche: "bas", vx: hasard(-80, 80), vy: hasard(-80, 40), poids: 600, vrille: 7, vie: 0.7 });
  },
  coup(s, carte, z, el, f) {
    if (carte.geste === "eclair" || carte.geste === "coupe" || carte.geste === "compas") return false;
    void effacer(s, el, z, false, f);
    return true;
  },
  faute(s, carte) {
    // la carte est rayée de rouge : c'est de là que part le rebond
    void carte.pret.then(() => {
      const d = carte.dessin;
      if (!d || d.destroyed) return;
      const r = s.s.poser("ratures", { x: d.x, y: d.y, taille: 130, teinte: ROUGE }), k = r.scale.x;
      void s.s.anim(420, (u) => { r.scale.set(k * rebond(Math.min(1, u * 3))); r.alpha = Math.min(1, (1 - u) * 3); }).then(() => r.destroy());
    });
  },
  async etat(s, id, z) {
    if (id !== "rebond") return false;
    await balle(s, z);
    return true;
  },
  async mort(s, el, z) { await effacer(s, el, z, true, 1); s.nuage(z, 0xf0d6d0); s.secouer(5); },
  async reprend(s, art) {
    // la carte brûle, et revient intacte dans la main
    const h = s.heros(), main = document.querySelector(".hand")?.getBoundingClientRect(), a = { x: h.x + h.l * 0.5, y: h.y - h.l * 0.5 }, vers = main ? { x: main.left + main.width / 2, y: main.top + main.height * 0.4 } : a;
    const [carte, oiseau] = await Promise.all([s.texture(hote.svgs[art] ?? "", 240, true), s.texture(hote.svgs["legende-phenix"] ?? "", 640)]);
    const t = Math.max(120, h.l * 0.95);
    a.y = Math.max(a.y, t * 0.75 + 40);
    const p = s.s.poser(oiseau, { ...a, taille: t * 1.5 }), kp = p.scale.x;
    brasier(s, a.x, a.y + t * 0.6, t * 1.1, 16, t);
    await s.s.anim(420, (u) => { p.scale.set(kp * rebond(Math.min(1, u * 2)) * (1 + 0.12 * Math.sin(u * 20)), kp * rebond(Math.min(1, u * 2))); p.y = a.y - 24 * u; });
    const d = s.s.poser(carte, { ...a, taille: t * 0.8 });
    await s.s.anim(380, (u) => {
      const e = lance(u), y = a.y + (vers.y - a.y) * e - Math.sin(u * Math.PI) * 70, x = a.x + (vers.x - a.x) * u;
      p.alpha = 1 - u; p.y -= 3; d.position.set(x, y); d.rotation = (1 - u) * -0.8;
      brasier(s, x, y, 30, 2, 90);
    });
    d.destroy(); p.destroy();
    brasier(s, vers.x, vers.y, 130, 14, 110);
  },
  async legende(s, art) {
    const o = { x: innerWidth / 2, y: innerHeight * 0.5 }, t = Math.min(innerWidth * 0.95, innerHeight * 0.66), sol = o.y + t * 0.5, tx = await s.texture(hote.svgs[art] ?? "", 640);
    void s.s.assombrir(0.82, 260, 0x250a12);
    // d'abord des cendres…
    const tas = [-1, 0, 1].map((i) => s.s.poser(parmi(["fumee0", "fumee1"]), { x: o.x + i * t * 0.16, y: sol, taille: t * 0.4, teinte: 0x8a7f86, hauteur: 0.45 }));
    for (let i = s.s.nombre(30); i--;) s.s.grain("miette", { x: o.x + hasard(-0.4, 0.4) * t, y: sol, taille: hasard(10, 24), teinte: parmi([0xb9aeb4, c.feu, 0xe98f86]), vx: hasard(-20, 20), vy: hasard(-240, -60), vrille: hasard(-4, 4), vie: hasard(0.5, 0.9), attente: hasard(0, 0.25), vers: 0.4 });
    await s.s.anim(420, (u) => { for (const x of tas) x.x += hasard(-1, 1) * 3 * u; });
    // … puis les ailes
    s.secouer(12);
    const halo = s.s.poser("halo", { ...o, taille: t * 1.9, teinte: 0xc2411c, couche: "bas" }), rayons = s.s.poser("rayons", { ...o, taille: t * 1.8, teinte: 0xffb84a, couche: "bas" });
    const torches = [-0.3, 0, 0.3].map((dx, i) => { const x = s.s.poser(i % 2 ? "torche1" : "torche0", { x: o.x + dx * t, y: sol, taille: t * (i === 1 ? 0.95 : 0.7), teinte: i === 1 ? 0xffb04a : FLAMME, couche: "lumiere" }); x.anchor.set(0.5, 0.92); return x; }), kt = torches.map((x) => x.scale.x);
    const eclat = s.s.poser("lueur", { x: o.x, y: sol - t * 0.2, taille: t * 1.6, teinte: 0xfff0c0, couche: "lumiere" });
    const b = s.s.poser(tx, { ...o, taille: t }), k = b.scale.x;
    await s.s.anim(1300, (u) => {
      const e = Math.min(1, u * 2.8), fin = Math.min(1, (1 - u) * 5), bat = Math.sin(u * 17) * 0.1 * (1 - u * 0.4);
      b.scale.set(k * (0.12 + 0.88 * rebond(e)) * (1 - Math.abs(bat)), k * (0.4 + 0.6 * rebond(e)) * (1 + bat * 0.4));
      b.position.y = o.y + t * 0.42 * (1 - rebond(e)) - t * 0.05 * u + bat * t * 0.12; b.alpha = fin;
      for (const x of tas) x.alpha = 1 - e;
      eclat.alpha = Math.max(0, 1 - u * 3.5);
      halo.alpha = 0.75 * e * fin; rayons.alpha = 0.5 * e * fin; rayons.rotation = u * 1.1;
      torches.forEach((x, i) => { x.scale.set(kt[i]! * (0.85 + 0.15 * Math.sin(u * 40 + i)), kt[i]! * (0.8 + 0.3 * Math.sin(u * 31 + i * 2)) * Math.min(1, e * 1.4)); x.alpha = 0.75 * fin; });
      if (u < 0.85) brasier(s, o.x, sol, t * 0.9, 2, t * 0.34);
    });
    [b, halo, rayons, eclat, ...tas, ...torches].forEach((x) => x.destroy());
    const h = s.heros();
    brasier(s, h.x, h.bas, h.l * 1.1, 18, Math.max(90, h.l * 0.8));
    void s.s.assombrir(0, 380);
  },
};
