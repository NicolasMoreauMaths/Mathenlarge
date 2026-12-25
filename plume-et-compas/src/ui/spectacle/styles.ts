// Les façons de jouer : ce que l'on voit quand on place des points et qu'on les
// relie, quand on verse toute son encre, quand on efface une carte de sa main, et
// les coups propres à leurs cartes. (Le reste : perso.ts, reliques.ts, objets.ts.)

import { Graphics } from "pixi.js";
import { fumer, gicler, onde, tracer } from "./boss/commun.ts";
import { PI, boulette, dessin, eclore, fondre, lieu, mix, objet, vol } from "./outils.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import type { Carte, Spectacle, Zone } from "./spectacle.ts";
import { BLANC, NUIT, OR, ROUGE } from "./teintes.ts";

const EAU = [0x3b4275, 0x5b7fd0, 0x8fb8de], FETE = [0xd7442f, 0xf3b32a, 0x2f9c8f, 0x7a4fb5, 0x5b7fd0];
/** `n` points sur un cercle, dans l'ordre d'un polygone étoilé quand il y en a assez. */
export const sommets = (o: Point, r: number, n: number, tour = -PI / 2): Point[] => { const saut = n >= 5 ? (n % 2 ? 2 : n === 6 ? 1 : 3) : 1; return Array.from({ length: n + 1 }, (_, i) => { const a = tour + ((i * saut) % n) * ((2 * PI) / n); return { x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r }; }); };
/** Une ligne brisée, tracée jusqu'à la part `u`. */
function relier(g: Graphics, l: Point[], u: number, epais: number, teinte: number): void {
  const fin = u * (l.length - 1), n = Math.floor(fin), k = fin - n, p: Point[] = l.slice(0, n + 1), a = l[n], b = l[n + 1];
  if (a && b && k > 0) p.push({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
  if (p.length > 1) tracer(g, p, 1, epais, teinte);
}

// ── Un état que l'on gagne ────────────────────────────────────────────────

/** Le dessin de l'état apparaît au-dessus du personnage, fait son effet, et s'efface. */
async function insigne(s: Spectacle, art: string, z: Zone, effet: (p: Point, t: number) => void, geste?: (u: number, x: { rotation: number; y: number }, y: number) => void): Promise<void> {
  const t = Math.max(74, Math.min(120, z.l * 0.62)), p = { x: z.x, y: Math.max(z.y - z.l * 0.62, (lieu(document.querySelector(".hud"))?.h ?? 0) + t * 0.6) }, { b, k } = await objet(s, art, p, t);
  void eclore(s, b, k, 260);
  effet(p, t);
  await s.s.anim(420, (u) => geste?.(u, b, p.y));
  void fondre(s, b, 260);
}
const pluie = (s: Spectacle, z: Zone, n: number, quoi: Parameters<Spectacle["s"]["grain"]>[0], teintes: readonly number[], t = 22): void => { for (let i = s.s.nombre(n); i--;) s.s.grain(quoi, { x: z.x + hasard(-0.6, 0.6) * z.l, y: z.y - z.l * hasard(0.5, 0.9), taille: hasard(0.6, 1.2) * t, teinte: parmi(teintes), vx: hasard(-40, 40), vy: hasard(20, 90), poids: 160, vrille: hasard(-4, 4), vie: hasard(0.8, 1.3), attente: hasard(0, 0.3) }); };

const ETATS: Record<string, (s: Spectacle, z: Zone) => Promise<void>> = {
  // il inspire : tout l'air de la page vient à lui, puis la lumière reste
  "inspiration": async (s, z) => {
    for (let i = s.s.nombre(18); i--;) { const a = hasard(0, 2 * PI), r = z.l * hasard(1, 1.6), d = 0.42; s.s.grain("trace", { x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, taille: hasard(40, 80), tour: a + PI / 2, teinte: parmi([0x8fb8de, 0xcfe3f5, OR]), alpha: 0.85, vx: (-Math.cos(a) * r) / d, vy: (-Math.sin(a) * r) / d, vie: d, vers: 0.3, attente: hasard(0, 0.15) }); }
    await s.s.pause(330);
    const h = s.s.poser("halo", { ...z, taille: z.l * 2.2, teinte: OR, couche: "lumiere" }), k = h.scale.x;
    void s.s.anim(620, (u) => { h.scale.set(k * (0.5 + 0.5 * douce(u))); h.alpha = 0.8 * (1 - u); }).then(() => h.destroy());
    onde(s, z, z.l * 0.9, OR, 420);
  },
  // une épingle se plante dans la page, à côté des autres
  "point": async (s, z) => {
    const t = Math.max(46, z.l * 0.34), a = { x: z.x + hasard(-0.55, 0.55) * z.l, y: z.bas - hasard(0, 0.25) * z.l }, { b, k } = await objet(s, "card-epingle", { x: a.x, y: a.y - z.l }, t);
    await vol(s, b, { x: a.x, y: a.y - z.l * 0.9 }, a, 170);
    onde(s, { x: a.x, y: a.y + t * 0.42 }, t * 0.7, ROUGE, 300);
    void s.s.anim(420, (u) => { b.scale.set(k * (1 + 0.18 * Math.sin(u * 16) * (1 - u)), k * (1 - 0.18 * Math.sin(u * 16) * (1 - u))); }).then(() => fondre(s, b, 260));
  },
  // des gouttes mises de côté pour plus tard
  "reserve": async (s, z) => { const e = lieu(document.querySelector("[data-energy]")) ?? z; await insigne(s, "card-reservoir", z, (p) => { for (let i = 0; i < 4; i++) { const g = s.s.poser("goutte0", { ...e, taille: 26, teinte: parmi(EAU) }); void s.s.pause(1 + i * 70).then(() => vol(s, g, e, p, 300, { cloche: 60 })).then(() => { g.destroy(); onde(s, p, 34, EAU[1]!, 220); }); } }); },
  "source": (s, z) => insigne(s, "card-fontaine", z, (p, t) => { for (let i = s.s.nombre(26); i--;) s.s.grain("goutte0", { x: p.x + hasard(-8, 8), y: p.y - t * 0.3, taille: hasard(10, 24), teinte: parmi(EAU), vx: hasard(-160, 160), vy: hasard(-420, -240), poids: 1100, vie: 1.1, attente: hasard(0, 0.35), sol: z.bas }); }),
  "main-legere": (s, z) => insigne(s, "card-plume-legere", z, () => pluie(s, z, 9, "etoile5", [0xa98fd0, OR, BLANC]), (u, b) => { b.rotation = Math.sin(u * 11) * 0.45; }),
  "calme": (s, z) => insigne(s, "card-lotus", z, (p) => { pluie(s, z, 12, "goutte1", [0xf09a8a, 0xf7c9c0], 18); for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 170).then(() => onde(s, p, z.l * 0.8, 0xf09a8a, 620)); }),
  // le roc tombe et la page tremble
  "solide": (s, z) => { void s.s.pause(170).then(() => { s.secouer(8); s.poussiere(z); fumer(s, { x: z.x, y: z.bas }, 8, z.l * 0.5, 0xcfc3a6, 160, "bas"); }); return insigne(s, "card-roc", { ...z, y: z.y + z.l * 0.3 }, () => {}, (u, b, y) => { b.y = y - z.l * 0.7 * (1 - rebond(Math.min(1, u * 2.2))); }); },
  "programme": (s, z) => insigne(s, "card-bloc-notes", z, (p, t) => { const g = new Graphics(), l = sommets({ x: p.x, y: p.y }, t * 0.95, 5); s.s.ajouter(g, "bas"); void s.s.anim(460, (u) => { g.clear(); relier(g, l, u, 9, BLANC); relier(g, l, u, 4, ROUGE); }).then(() => fondre(s, g, 300)); }),
  "fumee": (s, z) => insigne(s, "card-fumee", z, () => { fumer(s, z, 18, z.l * 0.9, 0x8f96bd, 190); fumer(s, z, 8, z.l * 0.7, 0xcfd3ea, 120, "bas"); }),
  "panier": (s, z) => insigne(s, "card-panier", { ...z, y: z.y + z.l * 0.2 }, (p, t) => { for (let i = 0; i < 3; i++) { const g = boulette(t * 0.17), de = { x: p.x - z.l, y: p.y - 20 }; g.visible = false; s.s.ajouter(g, "haut"); void s.s.pause(1 + i * 110).then(() => { g.visible = true; return s.s.anim(260, (u) => { g.position.set(mix(de.x, p.x, u), mix(de.y, p.y, u) - Math.sin(u * PI) * z.l * 0.5); g.rotation = u * 7; }); }).then(() => g.destroy()); } }),
  "ramette": async (s, z) => { const f = await s.texture(dessin("feuille"), 200); await insigne(s, "card-ramette", z, (p, t) => { for (let i = s.s.nombre(8); i--;) s.s.grain(f, { ...p, taille: t * 0.45, vx: hasard(-260, 260), vy: hasard(-360, -160), poids: 700, frein: 0.6, vrille: hasard(-5, 5), vie: 1.1 }); }); },
  // une page neuve se déplie devant lui
  "page-blanche": (s, z) => insigne(s, "card-page", { ...z, y: z.y + z.l * 0.5 }, () => { const h = s.s.poser("halo", { ...z, taille: z.l * 2, teinte: BLANC, couche: "lumiere" }); void fondre(s, h, 620); pluie(s, z, 10, "etoile5", [BLANC, OR]); }),
};
/** L'état que le personnage vient de gagner a son propre effet ; `false` : l'effet commun. */
export async function etatDeStyle(s: Spectacle, id: string, z: Zone): Promise<boolean> { const f = ETATS[id]; if (!f) return false; await f(s, z); return true; }

// ── Tout dépenser d'un coup ───────────────────────────────────────────────

/** Avant le coup : l'encre quitte le compteur, ou les points se relient, et la carte s'en nourrit. */
export async function depenser(s: Spectacle, quoi: string, n: number, c: Carte | null): Promise<void> {
  await c?.pret;
  const h = s.heros(), d = c?.dessin && !c.dessin.destroyed ? c.dessin : null, o = d ? { x: d.x, y: d.y } : h, k = d?.scale.x ?? 1, gros = 1 + Math.min(0.28, n * 0.05);
  if (quoi === "energy") {
    const e = lieu(document.querySelector("[data-energy]")) ?? h;
    for (let i = s.s.nombre(10 + n * 7); i--;) { const p = s.s.poser(parmi(["goutte0", "goutte1"]), { ...e, taille: hasard(14, 30), teinte: parmi(EAU), alpha: 0 }); void s.s.pause(1 + hasard(0, 260)).then(() => { p.alpha = 1; return vol(s, p, e, { x: o.x + hasard(-14, 14), y: o.y + hasard(-14, 14) }, 280, { cloche: hasard(20, 110) }); }).then(() => p.destroy()); }
    await s.s.anim(520, (u) => { d?.scale.set(k * mix(1, gros, douce(u)) * (1 + 0.05 * Math.sin(u * 40))); });
    onde(s, o, 90 * gros, EAU[1]!, 300);
    return;
  }
  const m = Math.max(3, Math.min(9, n)), r = Math.max(62, Math.min(110, innerWidth * 0.12)), l = sommets(o, r, m), g = new Graphics(), t = await s.texture(dessin("card-epingle"), 120, true);
  s.s.ajouter(g, "bas");
  // les épingles arrivent une à une, et le trait les suit
  const pins = l.slice(0, m).map((p) => s.s.poser(t, { ...p, taille: 38, alpha: 0 })), kp = pins[0]!.scale.x;
  await s.s.anim(180 + m * 55, (u) => {
    pins.forEach((p, i) => { const v = Math.max(0, Math.min(1, u * m * 1.1 - i)); p.alpha = v; p.scale.set(kp * Math.max(0.01, rebond(v))); });
    g.clear(); relier(g, l, u, 12, BLANC); relier(g, l, u, 6, s.perso.c.vif);
    d?.scale.set(k * mix(1, gros, u));
  });
  onde(s, o, r * 1.2, s.perso.c.vif, 320);
  void s.s.anim(200, (u) => { g.alpha = 1 - u; pins.forEach((p, i) => { p.position.set(mix(l[i]!.x, o.x, lance(u)), mix(l[i]!.y, o.y, lance(u))); p.alpha = 1 - u; }); }).then(() => { g.destroy(); pins.forEach((p) => p.destroy()); });
  await s.s.pause(90);
}

/** La gomme passe sur une carte de la main : elle s'efface en miettes. */
export async function effacerCarte(s: Spectacle, el: HTMLElement | null): Promise<void> {
  const z = lieu(el);
  if (!el || !z) return;
  const l = Math.min(z.l, 150), { b } = await objet(s, "card-gomme", { x: z.x - l * 0.5, y: z.y - z.h * 0.3 }, Math.max(60, l * 0.55));
  el.classList.add("erased");
  await s.s.anim(430, (u) => {
    b.position.set(z.x + Math.sin(u * 19) * l * 0.42, z.y + mix(-0.34, 0.3, u) * z.h); b.rotation = Math.cos(u * 19) * 0.25;
    if (Math.random() < 0.8 * s.s.qualite) s.s.grain("miette", { x: b.x, y: b.y + 14, taille: hasard(8, 18), teinte: parmi([0xf09a86, BLANC, 0xe9dfc8]), vx: hasard(-130, 130), vy: hasard(-190, -20), poids: 800, vrille: hasard(-6, 6), vie: 0.8 });
  });
  void fondre(s, b, 180);
}

// ── Les coups ─────────────────────────────────────────────────────────────

type Coup = (s: Spectacle, z: Zone, f: number, n: number) => void;
/** Une grande forme qui explose en étoiles de couleur. */
const bouquet = (s: Spectacle, p: Point, r: number, teinte: number): void => { for (let i = s.s.nombre(20); i--;) { const a = (i / 20) * 2 * PI + hasard(-0.1, 0.1), v = r * hasard(2.2, 3.4); s.s.grain("etoile5", { ...p, taille: hasard(14, 28), teinte: Math.random() < 0.3 ? BLANC : teinte, vx: Math.cos(a) * v, vy: Math.sin(a) * v, frein: 2.6, poids: 220, vrille: 5, vie: hasard(0.6, 1), vers: 0.2 }); } onde(s, p, r * 0.9, teinte, 420); };
const COUPS: Record<string, Coup> = {
  // le grand trait traverse tout l'écran
  "grand": (s, z, f) => {
    const g = new Graphics(), a = { x: -40, y: z.y + z.l * 0.9 }, b = { x: innerWidth + 40, y: z.y - z.l * 0.9 }, l = Array.from({ length: 40 }, (_, i) => { const v = i / 39; return { x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) + Math.sin(v * PI) * -z.l * 0.25 }; });
    s.s.ajouter(g, "haut");
    void s.s.anim(560, (u) => { const e = douce(Math.min(1, u * 3)); g.clear(); tracer(g, l, e, 34 * f, NUIT); tracer(g, l, e, 22 * f, OR); tracer(g, l, e, 8 * f, BLANC); g.alpha = u < 0.5 ? 1 : 2 - 2 * u; }).then(() => g.destroy());
    s.choc(z, 1.15 * f, s.perso.c.feu); s.secouer(14); onde(s, z, z.l * 1.3, OR, 460);
  },
  "artifice": (s, z, f) => { for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 110).then(() => bouquet(s, { x: z.x + hasard(-0.35, 0.35) * z.l, y: z.y + hasard(-0.4, 0.2) * z.l }, z.l * 0.6 * f, parmi(FETE))); },
  "peinture": (s, z, f) => { [0xd7442f, 0xf3b32a, 0x5b7fd0].forEach((c, i) => void s.s.pause(1 + i * 80).then(() => { const p = { ...z, x: z.x + (i - 1) * z.l * 0.24, y: z.y + (i % 2 ? -1 : 1) * z.l * 0.12 }; s.tacheMonstre(p, 0.75 * f, c); gicler(s, p, 9, 420 * f, [c], { t: 20, sol: z.bas }); })); s.choc(z, 0.8 * f, OR); },
  // la figure se referme sur le monstre : autant de sommets que de points reliés
  "points": (s, z, f, n) => {
    const m = Math.max(3, Math.min(10, n)), l = sommets(z, z.l * 0.68, m), g = new Graphics(), c = s.perso.c.vif;
    s.s.ajouter(g, "haut");
    void s.s.anim(300, (u) => { g.clear(); const v = douce(u); relier(g, l, v, 14, BLANC); relier(g, l, v, 8, c); for (const p of l.slice(0, Math.ceil(v * m))) g.circle(p.x, p.y, 9).fill(NUIT).circle(p.x, p.y, 5).fill(ROUGE); })
      .then(() => { s.choc(z, (0.7 + 0.05 * m) * f, s.perso.c.feu); s.secouer(4 + m); return s.s.anim(320, (u) => { const v = 1 + 0.5 * douce(u); g.scale.set(v); g.position.set(z.x * (1 - v), z.y * (1 - v)); g.alpha = 1 - u; }); }).then(() => g.destroy());
  },
  // toute l'encre versée arrive d'un coup, du personnage au monstre
  "flot": (s, z, f, n) => {
    const h = s.heros(), force = Math.min(1.6, 0.7 + n * 0.16) * f, d = 0.34;
    for (let i = s.s.nombre(22 + n * 12); i--;) s.s.grain(parmi(["goutte0", "goutte1", "tache0"]), { x: h.x + h.l * 0.4 + hasard(-10, 10), y: h.y - h.l * 0.2 + hasard(-14, 14), taille: hasard(16, 40) * force, teinte: parmi(EAU), vx: (z.x - h.x - h.l * 0.4) / d + hasard(-60, 60), vy: (z.y - h.y + h.l * 0.2) / d - 0.5 * 700 * d + hasard(-60, 60), poids: 700, vie: d, attente: hasard(0, 0.3) });
    void s.s.pause(240).then(() => { s.tacheMonstre(z, 1.05 * force, EAU[0]!); s.couler(z, 4, EAU[0]!); gicler(s, z, 20, 560 * force, EAU, { t: 24, sol: z.bas, tache: "#8f96bd" }); onde(s, z, z.l * force, EAU[2]!, 420); s.secouer(6 + n * 2); });
  },
  "boulette": (s, z, f) => {
    // la boulette rebondit sur le monstre et roule par terre
    const g = boulette(Math.max(12, z.l * 0.13));
    s.s.ajouter(g, "haut"); g.position.set(z.x, z.y);
    s.s.lancer(g, { x: z.x, y: z.y, taille: 1, vx: hasard(-300, 300), vy: hasard(-440, -280), poids: 1300, vrille: hasard(-9, 9), vie: 1.2, sol: z.bas });
    s.choc(z, 0.55 * f, BLANC); for (let i = s.s.nombre(6); i--;) s.s.grain("miette", { ...z, taille: hasard(8, 15), teinte: 0xf4efe2, vx: hasard(-200, 200), vy: hasard(-260, -40), poids: 900, vie: 0.7 });
  },
  // tout ce qui traîne s'envole en tournant
  "tornade": (s, z, f) => {
    const l = Array.from({ length: s.s.nombre(26) }, (_, i) => s.s.poser(parmi(["miette", "etoile5", "goutte1"]), { ...z, taille: hasard(12, 26), teinte: parmi([0xf09a86, 0xe9dfc8, BLANC, 0xcfc3a6]), couche: i % 2 ? "bas" : "haut" })), g = new Graphics();
    s.s.ajouter(g, "haut");
    void s.s.anim(640, (u) => {
      l.forEach((b, i) => { const v = (i / l.length + u * 0.8) % 1, a = u * 16 + i * 1.3, r = z.l * (0.15 + 0.6 * v) * f; b.position.set(z.x + Math.cos(a) * r, z.bas - v * z.l * 1.35 + Math.sin(a) * r * 0.25); b.alpha = Math.min(1, (1 - u) * 3); b.rotation = a; });
      g.clear(); for (let j = 0; j < 5; j++) { const v = j / 5, r = z.l * (0.2 + 0.55 * v) * f; g.ellipse(z.x + Math.sin(u * 20 + j) * 7, z.bas - v * z.l * 1.25, r, r * 0.22).stroke({ width: 5, color: j % 2 ? NUIT : BLANC, alpha: Math.min(0.8, (1 - u) * 2) }); }
    }).then(() => { l.forEach((b) => b.destroy()); g.destroy(); });
    s.secouer(8);
  },
  // la boule roule, et les quilles valsent
  "quilles": (s, z, f) => {
    const r = z.l * 0.2, g = new Graphics().circle(0, 0, r).fill(NUIT).circle(-r * 0.25, -r * 0.35, r * 0.13).circle(r * 0.15, -r * 0.42, r * 0.13).circle(0, -r * 0.05, r * 0.13).fill(BLANC), h = s.heros();
    s.s.ajouter(g, "haut");
    void s.s.anim(230, (u) => { g.position.set(mix(h.x, z.x, lance(u)), z.bas - r); g.rotation = u * 9; }).then(() => { g.destroy(); s.choc({ ...z, y: z.y + z.l * 0.15 }, f, BLANC); s.secouer(12); for (let i = s.s.nombre(12); i--;) s.s.grain("trait1", { x: z.x, y: z.bas - z.l * 0.2, taille: hasard(40, 70), teinte: parmi([BLANC, 0xe9dfc8, ROUGE]), vx: hasard(-420, 420), vy: hasard(-620, -260), poids: 1300, vrille: hasard(-11, 11), vie: 1, sol: z.bas, hauteur: 1.8 }); });
  },
};
/** Le coup propre à ce geste ; `false` : c'est au personnage de le montrer. */
export function coupDeStyle(s: Spectacle, geste: string, z: Zone, f: number, n: number): boolean { const c = COUPS[geste]; if (!c) return false; c(s, z, f, n); return true; }
export const GESTES_DE_STYLE = Object.keys(COUPS), ETATS_DE_STYLE = Object.keys(ETATS);
