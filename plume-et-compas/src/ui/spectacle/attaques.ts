// Les attaques des monstres : une douzaine de gestes, partagés. Quel monstre fait
// quoi, avec quel projectile et quelle couleur : tout est dans attaques.json.

import { Graphics } from "pixi.js";
import type { Cue } from "../../schemas/audio.ts";
import donnees from "./attaques.json";
import { double, fumer, gicler, onde, tracer } from "./boss/commun.ts";
import { hote } from "./hote.ts";
import { PI, boulette, matiere, mix } from "./outils.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Nom, Point } from "./scene.ts";
import type { Spectacle, Zone } from "./spectacle.ts";
import { BLANC, NUIT, OR, ROUGE, css } from "./teintes.ts";

type Geste = "morsure" | "jet" | "coup" | "saut" | "roule" | "glisse" | "chute" | "fouet" | "tranche" | "rayon" | "nuage" | "onde" | "vide" | "boum" | "eclair" | "elite" | "soi";
type Pose = "enfle" | "tourne" | "tremble" | "tasse" | "retourne" | "efface";
export type Attaque = { g: Geste; quoi?: string; teinte?: string; n?: number; fort?: number; pose?: Pose };
/** Un coup : de `z` (le monstre, `el`) vers `sur` (le personnage) ; `i` : combien de coups ont déjà porté dans cette attaque. */
export type Coup = { a: Attaque; z: Zone; sur: Zone; el: HTMLElement; i: number; c: number };

const TOUTES = donnees as unknown as Record<string, Record<string, Attaque>>;
export const attaque = (monstre: string, coup: string): Attaque | null => TOUTES[monstre]?.[coup] ?? null;
const SONS: Partial<Record<Geste, Cue>> = {
  morsure: "attack.bite", jet: "attack.throw", coup: "attack.punch", saut: "attack.jump", roule: "attack.roll", glisse: "attack.slide", chute: "attack.fall", fouet: "attack.whip",
  tranche: "attack.slash", rayon: "attack.beam", nuage: "attack.cloud", onde: "attack.wave", vide: "attack.void", boum: "attack.bang", eclair: "attack.zap",
};
export const bruit = (g: Geste): void => { const c = SONS[g]; if (c) hote.son(c); };

const loin = (z: Point, sur: Point): { l: number; cap: number; x: number; y: number } => { const x = sur.x - z.x, y = sur.y - z.y, l = Math.hypot(x, y) || 1; return { l, cap: Math.atan2(y, x), x: x / l, y: y / l }; };
/** Le personnage encaisse un choc net : étoile rouge, cernée d'encre. */
const etoile = (s: Spectacle, sur: Zone, f: number, teinte: number): void => {
  const t = sur.l * 1.3 * f, tour = hasard(0, 6);
  s.grossir([s.s.poser("tache5", { ...sur, taille: t * 1.2, tour, teinte: NUIT }), s.s.poser("tache5", { ...sur, taille: t, tour, teinte }), s.s.poser("tache5", { ...sur, taille: t * 0.55, tour: tour + 0.4, teinte: BLANC })], 340);
};

/** Le retour du coup d'avant : on l'attend, sinon on verrait deux fois le monstre. */
let retour: Promise<void> = Promise.resolve();
/** Le monstre lui-même traverse la page, frappe, et revient à sa place. */
async function charge(s: Spectacle, k: Coup, o: { haut: number; tour: number; aller: number; trace?: number }): Promise<void> {
  await retour;
  const { z, sur } = k, d = await double(s, k.el, z), v = loin(z, sur), a = { x: sur.x - v.x * sur.l * 0.3, y: sur.y - v.y * sur.l * 0.3 }, t = Math.min(1, (sur.l * 1.15) / z.l);
  await s.s.anim(110, (u) => { d.b.position.set(z.x - v.x * z.l * 0.12 * u, z.y - v.y * z.l * 0.12 * u); d.b.scale.set(d.k * (1 + 0.1 * u), d.k * (1 - 0.12 * u)); });
  await s.s.anim(o.aller, (u) => {
    const e = mix(u, lance(u), 0.6);
    d.b.position.set(mix(z.x, a.x, e), mix(z.y, a.y, e) - Math.sin(e * PI) * o.haut);
    d.b.rotation = o.tour * u; d.b.scale.set(d.k * mix(1, t, e));
    if (o.trace !== undefined && Math.random() < s.s.qualite) s.s.grain("trace", { x: d.b.x, y: d.b.y + z.l * 0.2, taille: z.l * 0.8, tour: v.cap + PI / 2, teinte: o.trace, alpha: 0.7, couche: "bas", vx: 0, vy: 0, vie: 0.28, vers: 0.4 });
  });
  retour = s.s.anim(330, (u) => { const e = douce(u); d.b.position.set(mix(a.x, z.x, e), mix(a.y, z.y, e) - Math.sin(e * PI) * z.l * 0.35); d.b.rotation = o.tour * (1 - e); d.b.scale.set(d.k * mix(t, 1, e)); }).then(() => { d.rendre(); s.poussiere(z); });
}

const GESTES: Record<Exclude<Geste, "elite" | "soi">, (s: Spectacle, k: Coup) => Promise<void>> = {
  async morsure(s, { sur, a }) {
    // deux mâchoires se referment
    const r = Math.max(sur.l, 90) * 0.72 * (a.fort ?? 1), g = new Graphics();
    s.s.ajouter(g, "haut");
    const machoire = (sens: number, e: number): void => {
      const y = sur.y - sens * r * mix(1.25, 0.05, e), l: number[] = [], n = 6;
      for (let i = 0; i <= 18; i++) { const w = PI + (i / 18) * PI; l.push(sur.x + Math.cos(w) * r, y + sens * Math.sin(w) * r * 0.75); }
      for (let i = n; i--;) { l.push(sur.x + mix(-r, r, (i + 0.5) / n), y + sens * r * 0.34); if (i) l.push(sur.x + mix(-r, r, i / n), y); }
      g.poly(l).fill(BLANC).stroke({ width: 6, color: NUIT, join: "round" });
      const b: number[] = [];
      for (let i = 0; i <= 18; i++) { const w = PI + (i / 18) * PI; b.push(sur.x + Math.cos(w) * r * 1.02, y + sens * Math.sin(w) * r * 0.78); }
      for (let i = 0; i <= 18; i++) { const w = 2 * PI - (i / 18) * PI; b.push(sur.x + Math.cos(w) * r, y + sens * (Math.sin(w) * r * 0.42 - r * 0.02)); }
      g.poly(b).fill(ROUGE).stroke({ width: 5, color: NUIT, join: "round" });
    };
    const dessiner = (e: number): void => { g.clear(); machoire(1, e); machoire(-1, e); };
    await s.s.anim(230, (u) => { dessiner(lance(u)); g.alpha = Math.min(1, u * 4); });
    s.s.arret(50); gicler(s, sur, 12, 420, [BLANC, ROUGE, NUIT], { t: 14 });
    void s.s.anim(330, (u) => { dessiner(u < 0.4 ? 1 : 1 - 0.7 * ((u - 0.4) / 0.6)); g.alpha = Math.min(1, (1 - u) * 2.2); }).then(() => g.destroy());
  },
  async jet(s, { z, sur, a, i, c }) {
    // un ou plusieurs projectiles, en cloche, qui s'écrasent
    const n = s.leger ? 1 : a.n ?? 1, papier = a.quoi === "boulette", m = papier ? null : await matiere(s, a.quoi ?? ":goutte0", c), gros = a.quoi?.startsWith(":") ? 0.42 : 0.5;
    const tache = a.quoi?.startsWith(":tache") ?? false, de = { x: z.x, y: z.y - z.l * 0.1 };
    const un = async (j: number): Promise<void> => {
      if (j) await s.s.pause(j * 45);
      const but = { x: sur.x + hasard(-0.22, 0.22) * sur.l * (n > 1 ? 1 : 0), y: sur.y + hasard(-0.25, 0.2) * sur.l * (n > 1 ? 1 : 0) }, t = Math.max(z.l, sur.l, 80) * gros * (a.fort ?? 1) * (n > 3 ? hasard(0.45, 0.9) : 1);
      const b = papier ? boulette(t * 0.42) : s.s.poser(m!.t, { ...de, taille: t, teinte: m!.teinte }), cloche = Math.min(150, loin(z, sur).l * 0.28) * hasard(0.7, 1.2) * ((i + j) % 2 ? 0.6 : 1), tour = a.quoi?.startsWith("=") ? hasard(-0.5, 0.5) : hasard(-7, 7);
      if (papier) { b.position.set(de.x, de.y); s.s.ajouter(b, "haut"); }
      await s.s.anim(230, (u) => { const e = mix(u, lance(u), 0.4); b.position.set(mix(de.x, but.x, e), mix(de.y, but.y, e) - Math.sin(e * PI) * cloche); b.rotation = tour * u; });
      if (tache) { const k = b.scale.x; void s.s.anim(560, (u) => { b.scale.set(k * (1 + 0.9 * rebond(Math.min(1, u * 4)))); b.y = but.y + sur.l * 0.12 * u * u; b.alpha = Math.min(1, (1 - u) * 2); }).then(() => b.destroy()); gicler(s, but, 5, 300, [c], { sol: sur.bas, tache: css(c), t: 14 }); if (j === 0) s.couler(sur, 2, c); }
      else { onde(s, but, sur.l * 0.55, m?.teinte === c ? c : NUIT, 260); s.s.lancer(b, { x: 0, y: 0, taille: 1, vx: hasard(-160, 160), vy: hasard(-330, -180), poids: 1300, vrille: hasard(-9, 9), vie: 0.8, sol: sur.bas }); }
    };
    const l = Array.from({ length: n }, (_, j) => un(j));
    await l[0];
  },
  async coup(s, { z, sur }) {
    // un grand direct : la ligne de force, puis l'étoile
    const v = loin(z, sur), l = [0, 1, 2].map((j) => s.s.poser("trace", { x: z.x, y: z.y, taille: v.l * 0.5, tour: v.cap + PI / 2, teinte: j === 1 ? ROUGE : NUIT, alpha: 0, hauteur: 1.6 }));
    await s.s.anim(170, (u) => { const e = lance(u); l.forEach((x, j) => { const w = (j - 1) * sur.l * 0.24; x.position.set(mix(z.x, sur.x - v.x * sur.l * 0.3, e) - v.y * w, mix(z.y, sur.y - v.y * sur.l * 0.3, e) + v.x * w); x.alpha = u; }); });
    l.forEach((x) => { void s.s.anim(180, (u) => { x.alpha = 1 - u; }).then(() => x.destroy()); });
    etoile(s, sur, 1, ROUGE);
  },
  async saut(s, k) {
    await charge(s, k, { haut: Math.max(110, k.z.l * 0.9), tour: 0, aller: 310 });
    onde(s, { x: k.sur.x, y: k.sur.bas }, k.sur.l * 1.1, NUIT, 380); fumer(s, { x: k.sur.x, y: k.sur.bas }, 6, k.sur.l * 0.45, 0xc9b98f, 140, "bas"); etoile(s, k.sur, 0.9, OR);
  },
  async roule(s, k) { await charge(s, k, { haut: k.i % 2 ? 30 : 0, tour: (k.sur.x < k.z.x ? -1 : 1) * 4 * PI, aller: 300 }); etoile(s, k.sur, 0.9, ROUGE); },
  async glisse(s, k) { await charge(s, k, { haut: 0, tour: (k.sur.x < k.z.x ? -1 : 1) * 0.25, aller: k.i ? 150 : 210, trace: k.c }); onde(s, k.sur, k.sur.l * 0.8, k.c, 320); },
  async chute(s, { sur, a, c }) {
    // ça tombe du haut de la page
    const n = s.s.nombre(a.n ?? 1), m = await matiere(s, a.quoi ?? ":carre", c), seul = (a.n ?? 1) === 1, fin = n > 6;
    const l = Array.from({ length: n }, async (_, j) => {
      const x = sur.x + (seul ? 0 : hasard(-0.6, 0.6) * sur.l), t = seul ? Math.max(130, sur.l * 1.25) : fin ? hasard(14, 34) : sur.l * hasard(0.4, 0.6), b = s.s.poser(m.t, { x, y: -t, taille: t, teinte: m.teinte, hauteur: fin || seul ? 1 : 2.2 }), bas = (seul ? sur.y - t * 0.1 : sur.bas - hasard(0, 0.6) * sur.l);
      await s.s.pause(fin ? hasard(0, 150) : j * 80);
      const tour = seul ? 0.12 : hasard(-0.5, 0.5);
      await s.s.anim(210, (u) => { b.y = mix(-t, bas, lance(u)); b.rotation = tour * u; });
      void s.s.anim(seul ? 380 : 260, (u) => { b.y = bas - Math.sin(u * PI) * 26; b.x = x + tour * 60 * u; b.alpha = Math.min(1, (1 - u) * 2); }).then(() => b.destroy());
    });
    await l[0];
    if (seul) { s.secouer(10); fumer(s, { x: sur.x, y: sur.bas }, 9, sur.l * 0.6, 0xc9b98f, 170); onde(s, { x: sur.x, y: sur.bas }, sur.l * 1.3, NUIT, 380); }
    else fumer(s, { x: sur.x, y: sur.bas }, 3, sur.l * 0.35, fin ? c : 0xc9b98f, 100, "bas");
  },
  async fouet(s, { z, sur, c, i }) {
    // une lanière qui se déroule et claque
    const g = new Graphics(), v = loin(z, sur), sens = i % 2 ? -1 : 1, forme = (u: number): Point[] => Array.from({ length: 30 }, (_, j) => { const w = j / 29, creux = Math.sin(w * PI * 1.6 - u * 5) * (1 - u) * 0.3 + Math.sin(w * PI) * 0.16 * (1 - u); const d = v.l * w * Math.min(1, 0.25 + u * 0.95); return { x: z.x + v.x * d - v.y * creux * v.l * sens, y: z.y + v.y * d + v.x * creux * v.l * sens }; });
    s.s.ajouter(g, "haut");
    const trait = (u: number): void => { const l = forme(u); g.clear(); tracer(g, l, 1, 17, NUIT); tracer(g, l, 1, 9, c); };
    await s.s.anim(250, (u) => trait(lance(u)));
    onde(s, sur, sur.l * 0.7, BLANC, 220, "arc2"); gicler(s, sur, 8, 380, [c, NUIT], { t: 12 });
    void s.s.anim(220, (u) => { trait(1 - u * 0.8); g.alpha = 1 - u; }).then(() => g.destroy());
  },
  async tranche(s, { sur, c, i }) {
    // une lame passe, puis on voit la coupure
    const t = Math.max(sur.l, 100) * 1.9, tour = i % 2 ? 0.7 : -0.7, l = [s.s.poser("trait1", { ...sur, taille: t * 1.06, teinte: NUIT, tour, hauteur: 1.3 }), s.s.poser("trait1", { ...sur, taille: t, teinte: c, tour, hauteur: 0.7 }), s.s.poser("trait1", { ...sur, taille: t * 0.9, teinte: BLANC, tour, hauteur: 0.18 })], k = l.map((x) => x.scale.x);
    const pose = (u: number): void => l.forEach((x, j) => { const p = (douce(u) - 1) * t * 0.5; x.scale.x = k[j]! * Math.max(0.02, douce(u)); x.position.set(sur.x + Math.cos(tour) * p, sur.y + Math.sin(tour) * p); });
    await s.s.anim(140, pose);
    gicler(s, sur, 9, 430, [c, BLANC], { t: 13, de: tour - 0.5, a: tour + 0.5 });
    void s.s.anim(260, (u) => l.forEach((x) => { x.alpha = 1 - u; })).then(() => l.forEach((x) => x.destroy()));
  },
  async rayon(s, { z, sur, c, i }) {
    // il vise, puis il éclaire
    const v = loin(z, sur), g = new Graphics(), de = { x: z.x, y: z.y - z.l * 0.12 }, clair = c === 0xffffff ? 0xbcd9f2 : c;
    s.s.ajouter(g, "haut");
    if (!i) for (let j = s.s.nombre(10); j--;) { const a = hasard(0, 2 * PI), r = z.l * 0.6; s.s.grain("etincelle", { x: de.x + Math.cos(a) * r, y: de.y + Math.sin(a) * r, taille: 26, teinte: clair, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, vie: 0.22 }); }
    await s.s.pause(i ? 60 : 200);
    const tir = (large: number, long: number): void => {
      g.clear();
      for (const [e, t] of [[1.25, NUIT], [1, clair], [0.45, BLANC]] as const) { const p = z.l * 0.05 * e * large, q = sur.l * 0.44 * e * large, a = { x: mix(de.x, sur.x, long), y: mix(de.y, sur.y, long) }, w = mix(p, q, long); g.poly([de.x - v.y * p, de.y + v.x * p, a.x - v.y * w, a.y + v.x * w, a.x + v.y * w, a.y - v.x * w, de.x + v.y * p, de.y - v.x * p]).fill({ color: t, alpha: t === NUIT ? 0.9 : 1 }); }
      g.circle(mix(de.x, sur.x, long), mix(de.y, sur.y, long), mix(z.l * 0.05, sur.l * 0.44, long) * large).fill(BLANC);
    };
    await s.s.anim(110, (u) => tir(0.8, lance(u)));
    const h = s.s.poser("halo", { ...sur, taille: sur.l * 2.4, teinte: clair, couche: "lumiere" });
    void s.s.anim(330, (u) => { tir(0.8 * (1 - u) + 0.12 * Math.sin(u * 50) * (1 - u), 1); g.alpha = Math.min(1, (1 - u) * 2); h.alpha = 1 - u; }).then(() => { g.destroy(); h.destroy(); });
  },
  async nuage(s, { z, sur, a, c }) {
    // un souffle passe sur le personnage
    const v = loin(z, sur), m = a.quoi ? await matiere(s, a.quoi, c) : null, n = s.s.nombre(18);
    for (let j = n; j--;) { const w = hasard(0.75, 1.15) * v.l * 2.4, d = hasard(-0.28, 0.28); s.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { x: z.x, y: z.y, taille: z.l * hasard(0.3, 0.55), teinte: c, alpha: 0.85, vx: (v.x - v.y * d) * w, vy: (v.y + v.x * d) * w, frein: 2.3, vrille: hasard(-1.4, 1.4), vie: hasard(0.7, 1.1), vers: 2.1, attente: hasard(0, 0.16) }); }
    if (m) for (let j = s.s.nombre(7); j--;) { const w = hasard(0.8, 1.1) * v.l * 2.4, d = hasard(-0.3, 0.3); s.s.grain(m.t, { x: z.x, y: z.y, taille: sur.l * hasard(0.28, 0.45), teinte: m.teinte, vx: (v.x - v.y * d) * w, vy: (v.y + v.x * d) * w, frein: 2.2, vrille: hasard(-3, 3), vie: hasard(0.8, 1.2), attente: hasard(0.02, 0.18) }); }
    await s.s.pause(300);
  },
  async onde(s, { z, sur, c }) {
    // le son arrive, arc après arc
    const v = loin(z, sur), g = new Graphics();
    s.s.ajouter(g, "haut");
    const arcs = (u: number): void => { g.clear(); for (let j = 0; j < 4; j++) { const w = u * 1.5 - j * 0.13; if (w <= 0 || w > 1.05) continue; const r = v.l * w, o = 0.32; for (const [e, t] of [[13, NUIT], [7, c]] as const) g.moveTo(z.x + Math.cos(v.cap - o) * r, z.y + Math.sin(v.cap - o) * r).arc(z.x, z.y, r, v.cap - o, v.cap + o).stroke({ width: e, color: t, cap: "round", alpha: 1 - Math.max(0, w - 0.85) * 5 }); } };
    const tout = s.s.anim(420, arcs).then(() => g.destroy());
    await s.s.pause(230); void tout;
    onde(s, sur, sur.l * 0.8, c, 320, "onde");
  },
  async vide(s, { z, sur, a }) {
    // tout est aspiré vers le trou, puis relâché d'un coup
    const f = a.fort ?? 1, sp = [s.s.poser("spirale", { ...z, taille: z.l * 2.3 * f, teinte: 0x3b4275, alpha: 0 }), s.s.poser("spirale", { ...z, taille: z.l * 1.5 * f, teinte: BLANC, alpha: 0 })];
    for (let j = s.s.nombre(26 * f); j--;) { const p = { x: sur.x + hasard(-0.6, 0.6) * sur.l, y: sur.y + hasard(-0.6, 0.6) * sur.l }, d = 0.34; s.s.grain(parmi(["goutte0", "triangle", "carre", "miette"] as Nom[]), { ...p, taille: hasard(10, 26), teinte: parmi([0x3b4275, s.perso.c.vif, s.perso.c.encre]), vx: (z.x - p.x) / d, vy: (z.y - p.y) / d, vrille: 9, vie: d, vers: 0.15, attente: hasard(0, 0.2) }); }
    await s.s.anim(400, (u) => sp.forEach((x, j) => { x.rotation = u * (j ? -9 : 7); x.alpha = Math.min(0.9, u * 3); }));
    void s.s.anim(260, (u) => sp.forEach((x) => { x.alpha = 0.9 * (1 - u); x.rotation += 0.1; })).then(() => sp.forEach((x) => x.destroy()));
    etoile(s, sur, 0.9 * f, 0x5b6bb5);
  },
  async boum(s, { z, sur }) {
    void s.s.assombrir(0.55, 60, 0x1a0d08).then(() => s.s.pause(200)).then(() => s.s.assombrir(0, 360));
    const l = [s.s.poser("tache5", { ...z, taille: z.l * 2.9, teinte: NUIT }), s.s.poser("tache5", { ...z, taille: z.l * 2.5, teinte: ROUGE }), s.s.poser("tache5", { ...z, taille: z.l * 1.8, teinte: OR }), s.s.poser("tache5", { ...z, taille: z.l, teinte: BLANC })];
    s.grossir(l, 520); s.secouer(20);
    onde(s, z, loin(z, sur).l * 1.4, OR, 480); onde(s, z, loin(z, sur).l, BLANC, 380);
    fumer(s, z, 16, z.l * 0.9, 0x5d6079, 420); gicler(s, z, 40, 1000, [OR, ROUGE, NUIT], { t: 22, sol: sur.bas, tache: css(NUIT) });
    s.s.tacher("impact", z.x, z.bas, z.l * 2, css(NUIT), 0.4, 0.4);
    await s.s.pause(190);
    etoile(s, sur, 1.2, 0xe8622a);
  },
  async eclair(s, { z, sur }) {
    const g = new Graphics(), v = loin(z, sur), pts = (): Point[] => Array.from({ length: 9 }, (_, j) => { const w = j / 8, d = j && j < 8 ? hasard(-0.09, 0.09) * v.l : 0; return { x: mix(z.x, sur.x, w) - v.y * d, y: mix(z.y, sur.y, w) + v.x * d }; });
    s.s.ajouter(g, "haut");
    const tir = (e: number): void => { const l = pts(); g.clear(); tracer(g, l, 1, 18 * e, NUIT); tracer(g, l, 1, 11 * e, OR); tracer(g, l, 1, 4 * e, BLANC); };
    tir(1); let vu = 0;
    await s.s.anim(130, (u) => { if (u > vu) { vu += 0.34; tir(1 - u * 0.3); } });
    for (let j = s.s.nombre(12); j--;) { const a = hasard(0, 2 * PI), w = hasard(120, 420); s.s.grain("etincelle", { x: sur.x, y: sur.y, taille: hasard(16, 36), teinte: OR, vx: Math.cos(a) * w, vy: Math.sin(a) * w, vie: 0.4, vers: 0.2 }); }
    onde(s, sur, sur.l * 0.8, OR, 260, "arc2");
    void s.s.anim(150, (u) => { g.alpha = 1 - u; }).then(() => g.destroy());
  },
};
/** Joue le coup jusqu'à ce qu'il porte. */
export const porter = async (s: Spectacle, k: Coup): Promise<void> => { if (k.a.g !== "elite" && k.a.g !== "soi") { bruit(k.a.g); await GESTES[k.a.g](s, k); } };

/** Il se prépare : une petite mimique, et rien ne part. */
export async function mimer(s: Spectacle, pose: Pose, z: Zone, el: HTMLElement): Promise<void> {
  const d = await double(s, el, z), k = d.k;
  await s.s.anim(460, (u) => {
    const p = Math.sin(u * PI);
    if (pose === "enfle") { d.b.scale.set(k * (1 + 0.32 * p + 0.04 * Math.sin(u * 40) * p)); d.b.y = z.y - z.l * 0.1 * p; }
    else if (pose === "tourne") { d.b.scale.set(k * Math.cos(u * 4 * PI), k); d.b.y = z.y - z.l * 0.12 * p; }
    else if (pose === "retourne") { d.b.rotation = 2 * PI * douce(u); d.b.y = z.y - z.l * 0.2 * p; }
    else if (pose === "tasse") { d.b.scale.set(k * (1 + 0.16 * p), k * (1 - 0.3 * p)); d.b.y = z.y + z.l * 0.13 * p; }
    else if (pose === "efface") { d.b.alpha = 1 - 0.85 * p; d.b.x = z.x + Math.sin(u * 45) * 5; }
    else { d.b.x = z.x + Math.sin(u * 60) * z.l * 0.05 * p; d.b.rotation = Math.sin(u * 52) * 0.06 * p; }
  });
  d.rendre();
}
/** Le monstre est monté : ce qui l'accompagne sur la page. */
export const couleur = (a: Attaque): number => (a.teinte ? parseInt(a.teinte.slice(1), 16) : ROUGE);
