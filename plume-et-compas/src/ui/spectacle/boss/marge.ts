// Chapitre 2 : l'Égalité penche, le Corrigé rature, le Bulletin tamponne.

import { Container, Graphics, Rectangle, Sprite, Text, Texture } from "pixi.js";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import { BLANC, GRIS, NUIT, OR, ROUGE, VERT, VIOLET, css } from "../teintes.ts";
import type { Spectacle } from "../spectacle.ts";
import { PI, double, fumer, gicler, mix, onde, page } from "./commun.ts";
import type { Boss } from "./commun.ts";
import { mot } from "../outils.ts";

/** Une feuille de cahier qui s'envole. */
export function feuille(s: Spectacle, p: { x: number; y: number }, v: number, t: number, o: { sol?: number; bas?: boolean; vie?: number } = {}): void {
  const g = new Graphics(), h = t * 1.35;
  g.rect(-t / 2, -h / 2, t, h).fill(BLANC).stroke({ width: 3, color: NUIT });
  for (let i = 1; i < 6; i++) g.moveTo(-t * 0.36, -h / 2 + (h * i) / 6).lineTo(t * (i === 5 ? 0.05 : 0.36), -h / 2 + (h * i) / 6).stroke({ width: 2, color: 0xa9bfe0 });
  g.moveTo(-t * 0.36, -h / 2).lineTo(-t * 0.36, h / 2).stroke({ width: 2, color: 0xe59a92 });
  g.position.set(p.x, p.y); g.rotation = hasard(-1, 1);
  s.s.ajouter(g, "haut");
  const a = o.bas ? hasard(0.2, PI - 0.2) : hasard(-PI, 0);
  s.s.lancer(g, { x: 0, y: 0, taille: 0, vx: Math.cos(a) * v * hasard(0.5, 1.1), vy: Math.sin(a) * v * hasard(0.5, 1.1), poids: 420, frein: 1.1, vrille: hasard(-4, 4), vie: o.vie ?? hasard(1.1, 1.8), ...(o.sol === undefined ? {} : { sol: o.sol + hasard(-6, 20) }) });
}

const egalite: Boss = {
  nuit: 0x1d1136, lueur: 0xa98be0,
  async entree(s, { b, k, o, t }) {
    // les deux membres arrivent chacun de leur côté, et ne tombent pas d'accord
    const n = b.texture.width, haut = 0.505, l = [0, 1].map((i) => { const x = new Sprite(new Texture({ source: b.texture.source, frame: new Rectangle(0, i ? n * haut : 0, n, n * (i ? 1 - haut : haut)) })); x.anchor.set(0.5, i ? 0 : 1); x.scale.set(k); s.s.ajouter(x, "haut"); return x; });
    b.alpha = 0; const y = o.y + t * (haut - 0.5);
    await s.s.anim(460, (u) => l.forEach((x, i) => x.position.set(mix(i ? innerWidth + t : -t, o.x, lance(u)), y)));
    s.secouer(18); gicler(s, o, 26, 620, [VIOLET, OR]); onde(s, o, t * 0.7, OR);
    await s.s.anim(620, (u) => l.forEach((x, i) => { const e = Math.sin(u * 12) * (1 - u); x.position.set(o.x + e * t * 0.07 * (i ? 1 : -1), y); x.rotation = e * 0.07 * (i ? 1 : -1); }));
    l.forEach((x) => x.destroy()); b.alpha = 1;
  },
  async special(s, z, sur, el) {
    // la page entière penche comme un plateau de balance ; le poids glisse sur toi
    const d = await double(s, el, z), p = page(), sens = Math.sign(sur.x - z.x) || -1, g = new Container(), m = new Graphics(), t = Math.max(110, sur.l * 1.15), h = { x: sur.x, y: sur.bas - t * 0.42 };
    m.moveTo(-t * 0.36, -t * 0.3).lineTo(t * 0.36, -t * 0.3).lineTo(t * 0.5, t * 0.42).lineTo(-t * 0.5, t * 0.42).closePath().fill(0x3d4680).stroke({ width: 7, color: NUIT, join: "round" });
    m.circle(0, -t * 0.42, t * 0.12).stroke({ width: 8, color: NUIT });
    const kg = new Text({ text: "kg", style: { fontFamily: getComputedStyle(document.body).getPropertyValue("--hand") || "sans-serif", fontSize: t * 0.42, fill: BLANC, fontWeight: "700" } }); kg.anchor.set(0.5); kg.y = t * 0.08;
    g.addChild(m, kg); g.position.set(h.x, -t); s.s.ajouter(g, "haut");
    if (p) p.style.transformOrigin = "50% 60%";
    const pencher = (deg: number): void => { if (p && !s.leger) p.style.transform = deg ? `rotate(${deg}deg) scale(${1 + Math.abs(deg) * 0.012})` : ""; };
    await s.s.anim(620, (u) => { pencher(-sens * 2.2 * douce(u)); d.b.rotation = -0.2 * douce(u) * sens; d.b.y = z.y - z.l * 0.16 * douce(u); });
    await s.s.anim(230, (u) => { g.y = mix(-t, h.y, lance(u)); });
    s.secouer(0); fumer(s, { x: h.x, y: sur.bas }, 7, t * 0.5, 0xc9b98f, 240, "bas"); gicler(s, h, 14, 420, [VIOLET, OR], { de: -PI, a: 0 });
    await s.s.anim(760, (u) => { const e = Math.cos(u * 15) * (1 - u) ** 2; pencher(sens * 4.2 * (u < 0.08 ? u / 0.08 : 1) * e); d.b.rotation = 0.24 * e * sens; d.b.y = z.y - z.l * 0.1 * (1 - u) * Math.abs(e); g.y = h.y + Math.abs(e) * 4; g.alpha = Math.min(1, (1 - u) * 4); });
    if (p) { p.style.transform = ""; p.style.transformOrigin = ""; }
    g.destroy({ children: true }); d.rendre();
  },
  async mort(s, el, z) {
    // enfin d'accord : la balance s'équilibre, et il ne reste que le signe égal
    const d = await double(s, el, z);
    await s.s.anim(900, (u) => { d.b.rotation = Math.sin(u * 16) * 0.24 * (1 - u); });
    const g = new Graphics(), L = z.l * 0.86, H = z.l * 0.2; s.s.ajouter(g, "haut");
    onde(s, z, z.l, OR); s.secouer(10); s.monterEnEtoiles(z); s.monterEnEtoiles(z);
    await s.s.anim(320, (u) => {
      const e = rebond(u); d.b.scale.set(d.k * (1 + 0.15 * u)); d.b.alpha = 1 - u; g.clear();
      for (const c of [-1, 1]) g.roundRect(z.x - (L * e) / 2, z.y + c * z.l * 0.2 - H / 2, L * e, H, H * 0.35).fill(OR).stroke({ width: 7, color: NUIT });
    });
    d.b.destroy();
    void s.s.anim(900, (u) => { g.y = -z.l * 0.35 * lance(u); g.alpha = Math.min(1, (1 - u) * 3); }).then(() => g.destroy());
    await s.s.pause(380);
  },
};

/** Une rature à l'encre rouge, tirée d'un bord à l'autre. */
function raturer(s: Spectacle, x0: number, y0: number, x1: number, y1: number, ms: number, tenue: number): void {
  const g = new Container(), m = new Graphics(), L = Math.hypot(x1 - x0, y1 - y0), a = s.s.poser(parmi(["trait1", "trait2"] as const), { x: 0, y: 0, taille: L * 1.06, teinte: ROUGE, hauteur: hasard(0.35, 0.6) });
  g.addChild(a, m); g.mask = m; g.position.set((x0 + x1) / 2, (y0 + y1) / 2); g.rotation = Math.atan2(y1 - y0, x1 - x0); s.s.ajouter(g, "haut");
  void s.s.anim(ms, (u) => { m.clear().rect(-L * 0.55, -L / 2, L * 1.1 * douce(u), L).fill(0xffffff); gicler(s, { x: mix(x0, x1, douce(u)), y: mix(y0, y1, douce(u)) }, 1, 140, [ROUGE]); })
    .then(() => s.s.anim(tenue, (u) => { g.alpha = Math.min(1, (1 - u) * 2.5); })).then(() => g.destroy({ children: true }));
}
const corrige: Boss = {
  nuit: 0x2b0d10, lueur: 0xf3b32a,
  async entree(s, { b, k, o, t }) {
    // il s'ouvre et se referme en tournant sur lui-même, ses pages volent
    await s.s.anim(900, (u) => { const e = douce(u), w = Math.cos(e * PI * 6); b.scale.set(k * mix(0.3, 1, e) * (Math.abs(w) < 0.06 ? 0.06 : w), k * mix(0.3, 1, e)); b.y = o.y - t * 0.6 * (1 - e); if (Math.random() < 0.5 * s.s.qualite) feuille(s, b, 520, t * 0.16); });
    s.secouer(12);
    raturer(s, o.x - t * 0.62, o.y - t * 0.3, o.x + t * 0.62, o.y + t * 0.34, 150, 700);
    await s.s.pause(170);
    raturer(s, o.x + t * 0.62, o.y - t * 0.34, o.x - t * 0.62, o.y + t * 0.3, 150, 600); s.secouer(10);
    await s.s.pause(260);
  },
  async special(s, z, sur, el) {
    // ce que tu as écrit est barré de rouge, d'un bord à l'autre de l'écran
    const d = await double(s, el, z), W = innerWidth, H = innerHeight;
    void s.s.assombrir(0.35, 200, 0x5a0f10);
    await s.s.anim(260, (u) => { d.b.rotation = -0.2 * u; d.b.scale.set(d.k * (1 + 0.12 * u)); });
    const l: [number, number, number, number][] = [[-20, H * 0.24, W + 20, H * 0.42], [W + 20, H * 0.5, -20, H * 0.66], [-20, H * 0.84, W + 20, H * 0.7]];
    for (const [i, q] of l.entries()) { raturer(s, ...q, 190, 720 - i * 140); s.secouer(8); d.b.rotation = i % 2 ? -0.24 : 0.2; await s.s.pause(180); }
    // l'encre rouge coule jusqu'au personnage
    s.couler({ ...sur, l: Math.max(sur.l, 110) }, 4, ROUGE); s.s.tacher("jet3", sur.x, sur.bas, sur.l * 1.8, css(ROUGE), 0.5);
    gicler(s, sur, 18, 380, [ROUGE], { de: -PI, a: 0, sol: sur.bas, tache: css(ROUGE) });
    void s.s.assombrir(0, 400);
    await s.s.anim(280, (u) => { d.b.rotation = 0.2 * (1 - u); d.b.scale.set(d.k * (1.12 - 0.12 * u)); });
    d.rendre();
  },
  async mort(s, el, z) {
    // toutes ses pages s'arrachent ; la couverture claque : corrigé !
    const d = await double(s, el, z);
    await s.s.anim(900, (u) => { d.b.rotation = Math.sin(u * 60) * 0.06; d.b.scale.set(d.k * (1 + 0.05 * Math.sin(u * 70)), d.k); if (Math.random() < 0.75 * s.s.qualite) feuille(s, z, 760, z.l * 0.24, { sol: z.bas }); });
    await s.s.anim(240, (u) => { d.b.scale.x = d.k * Math.max(0.04, 1 - u); });
    d.b.destroy(); s.secouer(14); s.poussiere(z);
    const g = new Graphics(), r = z.l * 0.42; s.s.ajouter(g, "haut");
    const p = [{ x: z.x - r, y: z.y }, { x: z.x - r * 0.3, y: z.y + r * 0.7 }, { x: z.x + r, y: z.y - r * 0.8 }];
    await s.s.anim(300, (u) => {
      g.clear(); const a = Math.min(1, u * 3), b = Math.max(0, (u - 0.33) * 1.5);
      for (const [w, c] of [[z.l * 0.2, NUIT], [z.l * 0.13, VERT]] as const) { g.moveTo(p[0]!.x, p[0]!.y).lineTo(mix(p[0]!.x, p[1]!.x, a), mix(p[0]!.y, p[1]!.y, a)); if (b > 0) g.lineTo(mix(p[1]!.x, p[2]!.x, b), mix(p[1]!.y, p[2]!.y, b)); g.stroke({ width: w, color: c, cap: "round", join: "round" }); }
    });
    s.monterEnEtoiles(z);
    void s.s.anim(800, (u) => { g.alpha = Math.min(1, (1 - u) * 2.5); }).then(() => g.destroy());
    await s.s.pause(260);
  },
};

/** Le tampon : un cachet rouge, avec ce qu'il en pense. */
function cachet(texte: string, t: number): Container {
  const g = new Container(), m = new Graphics(), mot = new Text({ text: texte, style: { fontFamily: getComputedStyle(document.body).getPropertyValue("--hand") || "sans-serif", fontSize: 60, fill: ROUGE, fontWeight: "700", align: "center" } });
  mot.anchor.set(0.5); mot.scale.set(Math.min((t * 0.86) / mot.width, (t * 0.4) / mot.height));
  const l = mot.width + t * 0.14, h = Math.max(mot.height * 1.25, t * 0.3);
  m.roundRect(-l / 2, -h / 2, l, h, 14).fill({ color: BLANC, alpha: 0.88 }).stroke({ width: 8, color: ROUGE }).roundRect(-l / 2 + 12, -h / 2 + 12, l - 24, h - 24, 8).stroke({ width: 3, color: ROUGE });
  g.addChild(m, mot); g.rotation = -0.16;
  return g;
}
const frapperCachet = async (s: Spectacle, texte: string, p: { x: number; y: number }, t: number, tenue: number): Promise<void> => {
  const g = cachet(texte, t); g.position.set(p.x, p.y); s.s.ajouter(g, "haut");
  await s.s.anim(240, (u) => { g.scale.set(mix(3.4, 1, lance(u))); g.alpha = Math.min(1, u * 2); });
  s.secouer(20); gicler(s, p, 20, 520, [ROUGE]); fumer(s, p, 5, t * 0.35, 0xc9b98f, 260, "bas");
  void s.s.anim(tenue, (u) => { g.scale.set(1 + 0.05 * Math.sin(Math.min(1, u * 5) * PI)); g.alpha = Math.min(1, (1 - u) * 4); }).then(() => g.destroy({ children: true }));
};
const bulletin: Boss = {
  muet: true,
  nuit: 0x1a1420, lueur: 0xb87a20,
  async entree(s, { b, k, o, t }) {
    // il descend accroché à sa pince et se balance
    b.anchor.set(0.5, 0);
    await s.s.anim(1000, (u) => { const e = douce(Math.min(1, u * 1.7)); b.position.set(o.x, mix(-t * 1.1, o.y - t / 2, e)); b.rotation = Math.sin(u * 15) * 0.36 * (1 - u); });
    b.anchor.set(0.5); b.position.set(o.x, o.y); b.scale.set(k);
    s.secouer(6);
  },
  async special(s, z, sur, el, nom) {
    const d = await double(s, el, z);
    void s.s.assombrir(0.45, 240, 0x1a1420);
    await s.s.anim(420, (u) => { d.b.y = z.y - z.l * 0.3 * douce(u); d.b.rotation = 0.18 * u; d.b.scale.set(d.k * (1 + 0.15 * u)); });
    const t = Math.max(190, Math.min(300, innerWidth * 0.5)), p = { x: Math.max(t * 0.56, Math.min(innerWidth - t * 0.56, sur.x)), y: sur.y };
    void s.s.anim(240, (u) => { d.b.y = z.y - z.l * 0.3 * (1 - lance(u)); d.b.rotation = 0.18 * (1 - u) - 0.15 * Math.sin(u * PI); });
    await frapperCachet(s, nom, p, t, 850);
    void s.s.assombrir(0, 420);
    await s.s.anim(260, (u) => { d.b.scale.set(d.k * (1.15 - 0.15 * u)); d.b.rotation = 0; });
    d.rendre();
  },
  async mort(s, el, z) {
    // on en fait une boule de papier, et hop
    const d = await double(s, el, z), h = s.heros(), sens = Math.sign(z.x - h.x) || 1, g = new Graphics();
    await s.s.anim(650, (u) => { const e = lance(u); d.b.scale.set(d.k * mix(1, 0.34, e) * (1 + 0.12 * Math.sin(u * 40)), d.k * mix(1, 0.34, e) * (1 - 0.12 * Math.sin(u * 40))); d.b.rotation = Math.sin(u * 30) * 0.3 * u; });
    const r = z.l * 0.2, l = Array.from({ length: 11 }, (_, i) => { const a = (i * 2 * PI) / 11, q = r * hasard(0.86, 1.1); return { x: Math.cos(a) * q, y: Math.sin(a) * q }; });
    g.poly(l).fill(0xf4efe2).stroke({ width: 5, color: NUIT, join: "round" });
    // des plis : quelques facettes plus sombres, et des arêtes qui se cassent
    const dans = (): { x: number; y: number } => { const a = hasard(0, 2 * PI), q = r * hasard(0.15, 0.75); return { x: Math.cos(a) * q, y: Math.sin(a) * q }; };
    for (const i of [1, 4, 8]) { const c = dans(); g.poly([l[i]!, l[i + 1]!, c, dans()]).fill(0xd9d0ba); }
    for (let i = 0; i < 9; i++) { const a = i % 2 ? dans() : l[(i * 3) % 11]!, b = dans(); g.moveTo(a.x * 0.92, a.y * 0.92).lineTo(b.x, b.y).lineTo(b.x + hasard(-0.3, 0.3) * r, b.y + hasard(-0.3, 0.3) * r).stroke({ width: 2.5, color: GRIS, cap: "round", join: "round" }); }
    g.poly(l).stroke({ width: 5, color: NUIT, join: "round" });
    g.position.set(z.x, z.y); s.s.ajouter(g, "haut"); d.b.destroy(); s.choc(z, 0.55, OR);
    const loin = (sens > 0 ? innerWidth - z.x : z.x) + r * 2;
    await s.s.anim(900, (u) => { const v = u * 2.6, saut = Math.abs(Math.sin((v + 0.5) * PI)) * (1 - u * 0.6); g.position.set(z.x + sens * loin * u, z.bas - r - saut * z.l * 0.42); g.rotation = sens * u * 14; });
    g.destroy(); s.monterEnEtoiles(z);
  },
};
const SABLE = [0xecc987, 0xd9b36a, 0xc98d1d, 0xf6e2b3];
/** Une poignée de sable. `sol` : où il se pose. */
const semer = (s: Spectacle, p: { x: number; y: number }, n: number, v: number, sol: number, o: { de?: number; a?: number; t?: number } = {}): void => {
  for (let i = s.s.nombre(n); i--;) { const a = hasard(o.de ?? 0, o.a ?? 2 * PI), w = v * hasard(0.3, 1); s.s.grain(parmi(["miette", "carre", "goutte1"]), { ...p, taille: (o.t ?? 13) * hasard(0.5, 1.4), teinte: parmi(SABLE), vx: Math.cos(a) * w, vy: Math.sin(a) * w, poids: 1200, vrille: hasard(-6, 6), vie: hasard(0.8, 1.5), sol: sol + hasard(-6, 22) }); }
};
/** Une dune qui avance : sa crête, de `x0` à `x1`, haute de `h`. */
const dune = (g: Graphics, x0: number, x1: number, sol: number, h: number, u: number): void => {
  const l: number[] = [x0, sol], n = 26, larg = x1 - x0;
  for (let i = 0; i <= n; i++) { const v = i / n, bosse = Math.sin(v * PI) ** 0.7 * (0.72 + 0.28 * Math.sin(v * 9 + u * 16)); l.push(x0 + larg * v, sol - h * bosse); }
  l.push(x1, sol);
  g.poly(l).fill(0xecc987).stroke({ width: 7, color: NUIT, join: "round" });
  for (let j = 1; j < 4; j++) { const y = sol - h * 0.2 * j, m = larg * 0.08 * j; g.moveTo(x0 + larg * 0.14 + m, y); for (let i = 1; i <= 12; i++) { const v = i / 12; g.lineTo(x0 + larg * 0.14 + m + (larg * 0.72 - 2 * m) * v, y + Math.sin(v * 12 + u * 14 + j) * h * 0.035); } g.stroke({ width: 4, color: 0xc98d1d, cap: "round" }); }
};
const chateau: Boss = {
  nuit: 0x2a2010, lueur: 0xe3a72f,
  async entree(s, { b, k, o, t }) {
    // un tas de sable, et les tours en sortent d'un coup
    const g = new Graphics(), n = b.texture.width, sol = o.y + t * 0.42; b.alpha = 0;
    s.s.ajouter(g, "haut");
    await s.s.anim(420, (u) => { g.clear(); dune(g, o.x - t * 0.5 * douce(u), o.x + t * 0.5 * douce(u), sol, t * 0.34 * douce(u), u); if (Math.random() < 0.7) semer(s, { x: o.x + hasard(-0.3, 0.3) * t, y: o.y - t * 0.5 }, 5, 160, sol, { de: 0.2, a: PI - 0.2 }); });
    // on ne voit que ce qui dépasse déjà du tas
    const tour = new Sprite(new Texture({ source: b.texture.source, frame: new Rectangle(0, 0, n, n * 0.93) })); tour.anchor.set(0.5, 1); s.s.ajouter(tour, "bas");
    await s.s.anim(560, (u) => { const e = rebond(u); tour.position.set(o.x + Math.sin(u * 70) * 3 * (1 - u), sol); tour.scale.set(k * (0.86 + 0.14 * e), k * Math.max(0.02, e)); g.clear(); dune(g, o.x - t * 0.5, o.x + t * 0.5, sol, t * 0.34 * (1 - 0.8 * u), u); g.alpha = Math.min(1, (1 - u) * 3); semer(s, { x: o.x + hasard(-0.45, 0.45) * t, y: sol - t * 0.2 }, 3, 420, sol, { de: -PI + 0.4, a: -0.4 }); });
    s.secouer(16); onde(s, { x: o.x, y: sol }, t * 0.8, OR); tour.destroy(); g.destroy(); b.alpha = 1;
  },
  async special(s, z, sur, el) {
    // une dune part du château, grandit et recouvre le personnage
    const d = await double(s, el, z), g = new Graphics(), sol = Math.max(z.bas, sur.bas) + 6; s.s.ajouter(g, "haut");
    await s.s.anim(330, (u) => { d.b.x = z.x + Math.sin(u * 60) * 6; d.b.scale.set(d.k * (1 + 0.05 * u), d.k * (1 - 0.1 * u)); if (Math.random() < 0.6) semer(s, { x: z.x + hasard(-0.4, 0.4) * z.l, y: z.y }, 3, 260, z.bas); });
    await s.s.anim(620, (u) => {
      const e = lance(u), c = mix(z.x, sur.x, e), w = mix(z.l * 0.5, sur.l * 1.25, e), bas = mix(z.bas, sol, e), h = mix(z.l * 0.2, sur.l * 1.5, e);
      g.clear(); dune(g, c - w, c + w, bas, h, u); if (Math.random() < s.s.qualite) semer(s, { x: c, y: bas - h * 0.9 }, 4, 340, bas, { de: -PI, a: 0 });
      d.b.scale.set(d.k * (1.05 - 0.05 * u), d.k * (0.9 + 0.1 * u)); d.b.x = z.x;
    });
    s.s.arret(70); s.secouer(20); semer(s, sur, 44, 720, sur.bas, { de: -PI, a: 0, t: 18 }); fumer(s, { x: sur.x, y: sur.bas }, 8, sur.l * 0.7, 0xd9b36a, 220); d.rendre();
    void s.s.anim(620, (u) => { g.clear(); dune(g, sur.x - sur.l * (1.25 + 0.5 * u), sur.x + sur.l * (1.25 + 0.5 * u), sol, sur.l * 1.5 * (1 - douce(u)) + 2, 1); g.alpha = Math.min(1, (1 - u) * 2); }).then(() => g.destroy());
  },
  async mort(s, el, z) {
    // « pourquoi ? » — la marée monte, le château redevient du sable
    const d = await double(s, el, z), g = new Graphics(), m = s.s.poser(mot("Pourquoi ?", 0x2f7f9c), { x: z.x, y: z.y - z.l * 0.55, taille: z.l * 0.95 }), k = m.scale.x, n = d.b.texture.width;
    await s.s.anim(420, (u) => { m.scale.set(k * rebond(Math.min(1, u * 2.4))); d.b.x = z.x + Math.sin(u * 60) * 5 * u; });
    const reste = new Sprite(d.b.texture); reste.anchor.set(0.5); reste.scale.set(d.k); reste.position.set(z.x, z.y); s.s.ajouter(reste, "monstres"); d.b.destroy(); s.s.ajouter(g, "haut");
    const cadre = new Texture({ source: reste.texture.source, frame: new Rectangle(0, 0, n, n) }); reste.texture = cadre; reste.anchor.set(0.5, 1); const pied = z.y + (n * d.k) / 2;
    await s.s.anim(1050, (u) => {
      const e = lance(u), h = Math.max(2, Math.round(n * (1 - e))); cadre.frame.height = h; cadre.update(); reste.scale.set(d.k * (1 + 0.12 * e), d.k); reste.position.set(z.x + Math.sin(u * 70) * 4, pied);
      m.alpha = Math.min(1, (1 - u) * 3); m.y = z.y - z.l * (0.55 + 0.15 * u);
      const y = z.bas + 10 - Math.sin(u * PI) * z.l * 0.24, w = z.l * 0.85; g.clear().moveTo(z.x - w, z.bas + 26); for (let i = 0; i <= 24; i++) g.lineTo(z.x - w + (2 * w * i) / 24, y + Math.sin(i * 1.1 + u * 18) * z.l * 0.035 + Math.abs(i / 12 - 1) ** 3 * z.l * 0.2); g.lineTo(z.x + w, z.bas + 26).closePath().fill({ color: 0x8fb8de, alpha: 0.9 }).stroke({ width: 5, color: NUIT, join: "round" }); g.alpha = Math.min(1, (1 - u) * 4);
      semer(s, { x: z.x + hasard(-0.4, 0.4) * z.l, y: pied - n * d.k * (1 - e) * 0.3 }, 4, 300, z.bas);
    });
    reste.destroy(); m.destroy(); g.destroy(); s.choc(z, 0.6, OR); s.monterEnEtoiles(z); s.s.tacher("impact", z.x, z.bas, z.l * 1.4, css(0xd9b36a), 0.5);
  },
};
export const MARGE: Record<string, Boss> = { "egalite-brisee": egalite, "corrige-menteur": corrige, "bulletin-vengeur": bulletin, "chateau-de-sable": chateau };
