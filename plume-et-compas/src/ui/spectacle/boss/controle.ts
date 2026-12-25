// Chapitre 3 : Zéro aspire tout, le Contrôle sonne la dernière minute, le
// Volcan crache.

import { Graphics } from "pixi.js";
import { douce, hasard, lance, parmi, rebond } from "../scene.ts";
import type { Nom, Point } from "../scene.ts";
import { BLANC, FLAMME, NUIT, OR, ROUGE, VIOLET, css } from "../teintes.ts";
import type { Spectacle } from "../spectacle.ts";
import { PI, double, fumer, gicler, mix, onde, page } from "./commun.ts";
import type { Boss } from "./commun.ts";
import { dessin } from "../outils.ts";
import { feuille } from "./marge.ts";

/** Tout converge vers un point, en tournant. */
function aspirer(s: Spectacle, p: Point, r: number, n: number): void {
  for (let i = s.s.nombre(n); i--;) {
    const a = hasard(0, 2 * PI), q = r * hasard(0.6, 1.2), v = hasard(0.45, 0.8);
    s.s.grain(parmi(["trace", "etincelle", "goutte2", "etoile"] as Nom[]), { x: p.x + Math.cos(a) * q, y: p.y + Math.sin(a) * q, taille: hasard(14, 46), tour: a + PI / 2, teinte: parmi([VIOLET, 0xb79bea, 0x6d7ac0]), vx: (-Math.cos(a) * q - Math.sin(a) * q * 0.35) / v, vy: (-Math.sin(a) * q + Math.cos(a) * q * 0.35) / v, vie: v, vers: 0.1 });
  }
}
const trou = (g: Graphics, p: Point, r: number, u: number): void => {
  g.clear().circle(p.x, p.y, r).fill(0x06070f).stroke({ width: Math.max(2, r * 0.09), color: VIOLET });
  for (let i = 0; i < 3; i++) { const a = u * 16 + (i * 2 * PI) / 3; g.moveTo(p.x + Math.cos(a) * r * 1.25, p.y + Math.sin(a) * r * 1.25).arc(p.x, p.y, r * 1.25, a, a + 1.2).stroke({ width: Math.max(2, r * 0.07), color: 0xb79bea, cap: "round" }); }
};
const zero: Boss = {
  nuit: 0x05060f, lueur: 0x7a4fb5,
  async entree(s, { b, k, o, t }) {
    // rien. Puis le rien s'ouvre
    const g = new Graphics(); s.s.ajouter(g, "haut"); b.alpha = 0;
    await s.s.anim(950, (u) => { trou(g, o, t * 0.36 * douce(u), u); if (Math.random() < 0.8) aspirer(s, o, t * 1.1, 4); });
    onde(s, o, t, VIOLET); s.secouer(12);
    await s.s.anim(420, (u) => { const e = rebond(u); b.alpha = Math.min(1, u * 4); b.scale.set(k * e); b.rotation = (1 - u) * 3; g.alpha = 1 - u; });
    g.destroy();
  },
  async special(s, z, sur, el) {
    // la page entière est aspirée dans le zéro
    const d = await double(s, el, z), p = page(), g = new Graphics(), c = { x: z.x, y: z.y };
    s.s.ajouter(g, "bas");
    void s.s.assombrir(0.75, 700, 0x05060f);
    const r = p?.getBoundingClientRect();
    if (p && r) p.style.transformOrigin = `${c.x - r.left}px ${c.y - r.top}px`;
    await s.s.anim(1150, (u) => {
      const e = lance(u); trou(g, c, z.l * (0.45 + 0.4 * u), u);
      if (p && !s.leger) p.style.transform = `scale(${1 - 0.2 * e}) rotate(${-7 * e}deg) skewX(${4 * e}deg)`;
      d.b.scale.set(d.k * (1 + 0.3 * e + 0.03 * Math.sin(u * 60)));
      if (Math.random() < 0.9) aspirer(s, c, Math.max(innerWidth, innerHeight) * 0.55, 5);
    });
    onde(s, c, Math.max(innerWidth, innerHeight) * 0.7, 0xb79bea, 620); s.s.arret(60);
    void s.s.assombrir(0, 420);
    await s.s.anim(340, (u) => { const e = 1 - rebond(u); if (p && !s.leger) p.style.transform = `scale(${1 - 0.2 * e}) rotate(${-7 * e}deg)`; d.b.scale.set(d.k * (1 + 0.3 * (1 - u))); g.alpha = 1 - u; });
    if (p) { p.style.transform = ""; p.style.transformOrigin = ""; }
    g.destroy(); d.rendre(); s.choc(sur, 0.8, VIOLET);
  },
  async mort(s, el, z) {
    // il se divise par lui-même : il s'avale, et il ne reste rien
    const d = await double(s, el, z), g = new Graphics(); s.s.ajouter(g, "bas");
    await s.s.anim(1100, (u) => { const e = lance(u); d.b.rotation = e * 18; d.b.scale.set(d.k * Math.max(0.01, 1 - e) * (1 + 0.06 * Math.sin(u * 70)), d.k * Math.max(0.01, 1 - e)); trou(g, z, z.l * 0.5 * (u < 0.8 ? 1 : (1 - u) * 5) + 1, u); if (Math.random() < 0.8) aspirer(s, z, z.l * 1.4, 4); });
    d.b.destroy(); g.destroy();
    await s.s.pause(170);
    const h = s.s.poser("lueur", { ...z, taille: z.l * 5, teinte: 0xffffff, couche: "lumiere" });
    void s.s.anim(520, (u) => { h.alpha = 1 - u; }).then(() => h.destroy());
    onde(s, z, z.l * 2.2, VIOLET, 700); onde(s, z, z.l * 1.5, 0xb79bea, 560); s.secouer(18);
    gicler(s, z, 40, 900, [VIOLET, 0xb79bea, OR]); s.monterEnEtoiles(z);
    await s.s.pause(260);
  },
};

/** Une horloge ; `m` : la minute (60 = l'heure pile), `sec` : la trotteuse, en tours. Il est presque midi. */
export function horloge(g: Graphics, r: number, m: number, sec: number): void {
  const main = (tour: number, l: number, e: number, c: number): void => { const a = tour * 2 * PI - PI / 2; g.moveTo(-Math.cos(a) * r * 0.1, -Math.sin(a) * r * 0.1).lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l).stroke({ width: r * e, color: c, cap: "round" }); };
  g.clear().circle(0, 0, r).fill(BLANC).stroke({ width: r * 0.1, color: NUIT });
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, q = i % 3 ? 0.8 : 0.72; g.moveTo(Math.cos(a) * r * 0.87, Math.sin(a) * r * 0.87).lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q).stroke({ width: r * (i % 3 ? 0.03 : 0.055), color: NUIT, cap: "round" }); }
  main((11 + m / 60) / 12, 0.45, 0.09, NUIT); main(m / 60, 0.68, 0.065, NUIT); main(sec, 0.78, 0.03, ROUGE);
  g.circle(0, 0, r * 0.07).fill(ROUGE);
}
const controle: Boss = {
  nuit: 0x101a2c, lueur: 0x2f9c8f,
  async entree(s, { b, k, o, t }) {
    // le collège sort de terre, étage par étage
    b.anchor.set(0.5, 1); const bas = o.y + t / 2, m = new Graphics(); s.s.ajouter(m, "haut"); m.rect(0, 0, innerWidth, bas - t * 0.03).fill(0xffffff); b.mask = m;
    for (let i = 1; i <= 3; i++) {
      await s.s.anim(190, (u) => { b.position.set(o.x + Math.sin(u * 40) * 4, bas + t * (1 - (i - 1 + rebond(u)) / 3)); });
      s.secouer(9); fumer(s, { x: o.x + hasard(-0.3, 0.3) * t, y: bas }, 5, t * 0.3, 0xc9b98f, 200); await s.s.pause(110);
    }
    b.mask = null; m.destroy(); b.anchor.set(0.5); b.position.set(o.x, o.y); b.scale.set(k);
    for (let i = s.s.nombre(10); i--;) feuille(s, { x: o.x, y: o.y }, 700, t * 0.14);
  },
  async special(s, z, sur, el) {
    // la dernière minute file, et ça sonne
    const d = await double(s, el, z), g = new Graphics(), r = Math.min(innerWidth * 0.34, innerHeight * 0.24), o = { x: innerWidth / 2, y: innerHeight * 0.5 };
    g.position.set(o.x, o.y); s.s.ajouter(g, "haut");
    void s.s.assombrir(0.72, 220, 0x101a2c);
    await s.s.anim(900, (u) => { horloge(g, r, 59 + u, u); const c = (u * 6) % 1; g.scale.set((0.4 + 0.6 * rebond(Math.min(1, u * 4))) * (1 + 0.05 * (1 - c) * u)); g.rotation = Math.sin(u * 38) * 0.03 * u; });
    for (const x of [-1, 1]) onde(s, { x: o.x + x * r * 0.2, y: o.y }, r * 1.9, x < 0 ? ROUGE : OR, 620);
    for (let i = s.s.nombre(9); i--;) feuille(s, o, 760, r * 0.34);
    void s.s.assombrir(0, 520);
    await s.s.anim(620, (u) => { horloge(g, r, 60, 1); g.position.x = o.x + Math.sin(u * 90) * 12 * (1 - u); g.rotation = Math.sin(u * 80) * 0.1; g.alpha = Math.min(1, (1 - u) * 3); d.b.rotation = Math.sin(u * 70) * 0.05; });
    g.destroy(); d.rendre(); onde(s, sur, Math.max(sur.l, 100) * 0.9, ROUGE);
  },
  async mort(s, el, z) {
    // la cloche sonne la fin : tout s'effondre, les copies s'envolent
    for (let i = 0; i < 2; i++) { onde(s, { x: z.x, y: z.y - z.l * 0.05 }, z.l * 0.8, OR, 380); s.secouer(4); await s.s.pause(170); }
    const N = 7, tris: Point[][] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, c = j / N, e = (j + 1) / N; tris.push([{ x: a, y: c }, { x: b, y: c }, { x: b, y: e }], [{ x: a, y: c }, { x: b, y: e }, { x: a, y: e }]); }
    const l = await s.morceaux(el, z, tris), v = l.map((m) => ({ d: (0.5 - m.dy) * 0.35 + hasard(0, 0.18), dx: hasard(-20, 20) + m.dx * 90, r: hasard(-1.6, 1.6) }));
    fumer(s, { x: z.x, y: z.bas }, 14, z.l * 0.5, 0xc9b98f, 240);
    for (let i = s.s.nombre(16); i--;) feuille(s, { x: z.x, y: z.y - z.l * 0.2 }, 900, z.l * 0.16, { sol: z.bas, vie: hasard(1.4, 2.2) });
    // les étages du bas cèdent d'abord
    await s.s.anim(950, (u) => l.forEach((m, i) => { const q = v[i]!, w = Math.max(0, u * 1.35 - q.d), chute = Math.min(z.bas - 4 - m.y + hasard(-0.5, 0.5), w * w * z.l * 1.9); m.m.position.set(m.x + q.dx * Math.min(1, w * 1.6) + (w ? 0 : Math.sin(u * 90 + i) * 2), m.y + Math.max(0, chute)); m.m.rotation = q.r * Math.min(1, w * 1.6); }));
    s.secouer(12);
    void s.s.anim(620, (u) => l.forEach((m) => { m.m.alpha = 1 - u; })).then(() => l.forEach((m) => m.m.destroy()));
    s.s.tacher("impact", z.x, z.bas, z.l * 1.9, css(NUIT), 0.35, 0.4);
  },
};

const LAVE = [FLAMME, ROUGE, OR];
const feu = (s: Spectacle, p: Point, n: number, t: number, vy: number): void => { for (let i = s.s.nombre(n); i--;) s.s.grain(parmi(["flamme0", "flamme1", "flamme2", "flamme3"] as Nom[]), { x: p.x + hasard(-0.3, 0.3) * t, y: p.y, taille: t * hasard(0.6, 1.2), teinte: parmi([FLAMME, 0xff7a2e, OR]), couche: "lumiere", tour: hasard(0, 6), vx: hasard(-70, 70), vy: vy * hasard(0.6, 1.2), vrille: hasard(-3, 3), frein: 0.8, vie: hasard(0.4, 0.8), vers: 1.9, alpha: 0.9 }); };
const volcan: Boss = {
  nuit: 0x1c0705, lueur: 0xe8622a,
  async entree(s, { b, k, o, t }) {
    // la terre tremble, il monte, et le ciel devient rouge
    b.anchor.set(0.5, 1); const bas = o.y + t / 2, m = new Graphics(); s.s.ajouter(m, "haut"); m.rect(0, 0, innerWidth, bas - t * 0.02).fill(0xffffff); b.mask = m;
    let n = 0;
    await s.s.anim(1000, (u) => { b.position.set(o.x + Math.sin(u * 90) * 6, bas + t * (1 - douce(u))); if (++n % 4 === 0) fumer(s, { x: o.x + hasard(-0.4, 0.4) * t, y: bas }, 2, t * 0.3, 0x7a6a5a, 140); if (n % 14 === 0) s.secouer(6); });
    b.mask = null; m.destroy(); b.anchor.set(0.5); b.position.set(o.x, o.y);
    const c = { x: o.x - t * 0.02, y: o.y - t * 0.22 };
    s.secouer(18); gicler(s, c, 46, 1100, LAVE, { de: -PI * 0.8, a: -PI * 0.2, t: 26 }); feu(s, c, 14, t * 0.4, -520);
    await s.s.anim(420, (u) => { const e = Math.sin(u * PI); b.scale.set(k * (1 + 0.06 * e), k * (1 - 0.1 * e)); });
  },
  async special(s, z, sur, el) {
    const d = await double(s, el, z), c = { x: z.x, y: z.y - z.l * 0.22 }, bas = z.y + z.l * 0.42;
    d.b.anchor.set(0.5, 0.92); d.b.y = bas;
    void s.s.assombrir(0.6, 500, 0x2a0805);
    // ça gronde…
    let n = 0;
    await s.s.anim(560, (u) => { d.b.position.set(z.x + Math.sin(u * 90) * 5 * u, bas); d.b.scale.set(d.k * (1 + 0.16 * u), d.k * (1 - 0.18 * u)); if (++n % 8 === 0) s.secouer(3 + 6 * u); if (n % 5 === 0) fumer(s, c, 1, z.l * 0.35, 0x54464a, 60); });
    // … et ça saute : une colonne de lave, puis une pluie de bombes
    s.secouer(24); s.s.arret(50); gicler(s, c, 60, 1250, LAVE, { de: -PI * 0.72, a: -PI * 0.28, t: 24, sol: z.bas, tache: css(0x5a1a12) }); feu(s, c, 18, z.l * 0.5, -900);
    for (let i = 0; i < Math.max(4, s.s.nombre(11)); i++) {
      const T = hasard(0.65, 0.95), x = i < 3 ? sur.x + hasard(-0.2, 0.2) * sur.l : hasard(0.05, 0.95) * innerWidth, y = i < 3 ? sur.y : sur.bas + hasard(-20, 40), t = hasard(26, 52), pd = 1700;
      s.s.grain("tache1", { ...c, taille: t, teinte: parmi([ROUGE, FLAMME]), vx: (x - c.x) / T, vy: (y - c.y - 0.5 * pd * T * T) / T, poids: pd, vrille: 9, vie: 2, attente: i * 0.035, sol: y, auSol: (a, b) => { s.s.tacher(parmi(["tache2", "jet2"] as Nom[]), a, b, t * 2.6, css(0x5a1a12), 0.6); feu(s, { x: a, y: b }, 3, t * 1.6, -160); gicler(s, { x: a, y: b }, 5, 260, LAVE, { de: -PI, a: 0, t: 12 }); s.secouer(5); } });
    }
    await s.s.anim(560, (u) => { const e = Math.sin(Math.min(1, u * 2) * PI); d.b.scale.set(d.k * (1.16 - 0.16 * u - 0.12 * e), d.k * (0.82 + 0.18 * u + 0.24 * e)); if (Math.random() < 0.7) feu(s, c, 1, z.l * 0.4, -620); });
    await s.s.pause(320);
    void s.s.assombrir(0, 600); d.rendre();
  },
  async mort(s, el, z) {
    // un dernier jet, il se fige en pierre, puis tombe en morceaux
    const d = await double(s, el, z), c = { x: z.x, y: z.y - z.l * 0.22 };
    gicler(s, c, 40, 900, LAVE, { de: -PI * 0.8, a: -PI * 0.2, t: 20, sol: z.bas, tache: css(0x5a1a12) }); feu(s, c, 9, z.l * 0.4, -500); s.secouer(14);
    await s.s.anim(720, (u) => { const g = Math.round(255 - 135 * u); d.b.tint = (g << 16) | (g << 8) | Math.min(255, g + 14); d.b.x = z.x + Math.sin(u * 80) * 4 * (1 - u); if (Math.random() < 0.4) fumer(s, c, 1, z.l * 0.35, 0x8d8a92, 70); });
    const g = new Graphics(), l = [-1.9, -1.2, 0.2, 1.4, 2.6].map((a) => { let p = { x: z.x, y: z.y + z.l * 0.08 }, w = a; return [p, ...Array.from({ length: 4 }, () => { w = a + hasard(-0.6, 0.6); p = { x: p.x + Math.cos(w) * z.l * 0.09, y: p.y + Math.sin(w) * z.l * 0.09 }; return p; })]; });
    s.s.ajouter(g, "haut");
    await s.s.anim(360, (u) => { g.clear(); for (const f of l) { g.moveTo(f[0]!.x, f[0]!.y); for (const p of f.slice(1, 1 + Math.ceil(u * 4))) g.lineTo(p.x, p.y); g.stroke({ width: 5, color: FLAMME, cap: "round", join: "round" }); } });
    await s.s.pause(120);
    g.destroy(); d.rendre(); fumer(s, z, 10, z.l * 0.5, 0x8d8a92, 220);
    await s.briser(el, z);
  },
};
const VENT = [0xc3c8e2, 0x8f96bd, BLANC], EMPORTE = ["card-regle", "card-gomme", "card-equerre", "card-crayon-vif", "supply-fiches", "card-compas", "card-copie", "card-calendrier", "relic-calculatrice"];
/** Des traits de vent qui traversent la page. */
const souffler = (s: Spectacle, y: number, h: number, n: number, sens: number): void => {
  for (let i = s.s.nombre(n); i--;) s.s.grain("trace", { x: sens > 0 ? -80 : innerWidth + 80, y: y + hasard(-0.5, 0.5) * h, taille: hasard(90, 240), tour: PI / 2, teinte: parmi(VENT), alpha: 0.85, vx: sens * hasard(1300, 2300), vy: hasard(-60, 60), vie: 0.8, attente: hasard(0, 0.3) });
};
const tornade: Boss = {
  nuit: 0x101427, lueur: 0x8f96bd,
  async entree(s, { b, k, o, t }) {
    // le vent se lève, les affaires s'envolent, et l'entonnoir se met à tourner
    b.alpha = 0; souffler(s, o.y, t, 34, 1); void s.s.pause(260).then(() => souffler(s, o.y, t * 0.8, 24, -1));
    const l = await Promise.all(EMPORTE.map((a) => s.texture(dessin(a), 200, true))), v = l.map((x) => s.s.poser(x, { x: -200, y: 0, taille: t * 0.17 }));
    b.anchor.set(0.5, 0.95); const pied = o.y + t * 0.45;
    await s.s.anim(1150, (u) => {
      const e = rebond(Math.min(1, u * 1.15)); b.alpha = Math.min(1, u * 5); b.position.set(o.x + Math.sin(u * 22) * t * 0.05 * (1 - u), pied); b.scale.set(k * Math.max(0.05, e) * (1 + 0.12 * Math.sin(u * 40) * (1 - u)), k * Math.max(0.05, e)); b.rotation = Math.sin(u * 18) * 0.12 * (1 - u);
      v.forEach((x, i) => { const h = i / v.length, a = u * 15 + i * 2.1, r = t * (0.25 + 0.42 * h) * (0.5 + 0.5 * Math.min(1, u * 2)); x.position.set(o.x + Math.cos(a) * r, pied - t * (0.1 + 0.8 * h) * Math.min(1, u * 1.6) + Math.sin(a) * r * 0.2); x.rotation = a; x.alpha = Math.min(1, u * 4) * (Math.sin(a) < -0.2 ? 0.35 : 1); });
    });
    for (const x of v) s.s.lancer(x, { x: 0, y: 0, taille: 1, vx: hasard(-1, 1) * 700, vy: hasard(-600, -100), poids: 700, vrille: hasard(-8, 8), vie: 0.9 });
    b.anchor.set(0.5); b.position.set(o.x, o.y); s.secouer(16); onde(s, o, t * 0.8, 0xc3c8e2);
  },
  async special(s, z, sur, el) {
    // elle passe sur le personnage, l'emporte dans son tourbillon et le repose, tout étourdi
    const d = await double(s, el, z), h = document.querySelector<HTMLElement>(".combat .hero"), p = h ? await double(s, h, s.heros()) : null, hz = s.heros(), sens = Math.sign(sur.x - z.x) || -1;
    d.b.anchor.set(0.5, 0.95); const grand = Math.min(2, (sur.l * 2) / z.l), l = await Promise.all(EMPORTE.slice(0, 6).map((a) => s.texture(dessin(a), 200, true))), v = l.map((x) => s.s.poser(x, { x: -200, y: 0, taille: sur.l * 0.34 }));
    souffler(s, (z.y + sur.y) / 2, innerHeight * 0.5, 26, sens);
    const pose = (x: number, y: number, g: number, u: number, a: number): void => {
      d.b.position.set(x, y); d.b.scale.set(d.k * g * (1 + 0.09 * Math.sin(u * 60)), d.k * g); d.b.rotation = Math.sin(u * 26) * 0.1;
      v.forEach((o, i) => { const q = i / v.length, w = u * 20 + i * 2.1, r = z.l * g * (0.2 + 0.36 * q); o.position.set(x + Math.cos(w) * r, y - z.l * g * (0.2 + 0.66 * q) + Math.sin(w) * r * 0.22); o.rotation = w; o.alpha = a * (Math.sin(w) < -0.2 ? 0.4 : 1); });
    };
    await s.s.anim(520, (u) => { const e = lance(u); pose(mix(z.x, sur.x, e), mix(z.y + z.l * 0.45, sur.bas, e), mix(1, grand, e), u, Math.min(1, u * 3)); });
    s.secouer(12);
    await s.s.anim(620, (u) => {
      pose(sur.x, sur.bas, grand, u + 0.5, 1); if (Math.random() < s.s.qualite) s.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { x: sur.x + hasard(-0.4, 0.4) * sur.l, y: sur.bas, taille: hasard(40, 80), teinte: 0xc3c8e2, alpha: 0.7, vx: hasard(-160, 160), vy: hasard(-120, -20), vie: 0.5 });
      if (p) { const w = u * 6 * PI; p.b.position.set(hz.x + Math.sin(w) * sur.l * 0.22, hz.y - Math.sin(u * PI) * sur.l * 0.75); p.b.scale.x = p.k * Math.cos(w); }
    });
    if (p) p.b.scale.x = p.k;
    s.s.arret(60); s.secouer(18); fumer(s, { x: sur.x, y: sur.bas }, 8, sur.l * 0.5, 0xc3c8e2, 240); onde(s, sur, sur.l * 1.3, NUIT); p?.rendre();
    for (const x of v) s.s.lancer(x, { x: 0, y: 0, taille: 1, vx: hasard(-620, 620), vy: hasard(-700, -200), poids: 1300, vrille: hasard(-9, 9), vie: 0.9, sol: sur.bas });
    void s.s.anim(330, (u) => { const e = douce(u); d.b.position.set(mix(sur.x, z.x, e), mix(sur.bas, z.y + z.l * 0.45, e)); d.b.scale.set(d.k * mix(grand, 1, e)); d.b.rotation = 0; }).then(() => d.rendre());
  },
  async mort(s, el, z) {
    // on respire : elle ralentit, s'affine, et tout ce qu'elle avait pris redescend doucement
    const d = await double(s, el, z), pied = z.y + z.l * 0.45, l = await Promise.all(EMPORTE.map((a) => s.texture(dessin(a), 200, true))); d.b.anchor.set(0.5, 0.95);
    for (let i = 0; i < 3; i++) void s.s.pause(1 + i * 260).then(() => onde(s, z, z.l * (0.9 + i * 0.2), i % 2 ? BLANC : 0xc3c8e2, 700));
    await s.s.anim(1150, (u) => { const e = douce(u); d.b.position.set(z.x + Math.sin(u * 16 * (1 - u * 0.5)) * z.l * 0.1 * (1 - u), pied); d.b.scale.set(d.k * Math.max(0.02, 1 - e) * (1 + 0.1 * Math.sin(u * 40)), d.k * (1 + 0.35 * e)); d.b.alpha = Math.min(1, (1 - u) * 2.5); });
    d.b.destroy(); s.choc(z, 0.5, OR);
    for (const [i, t] of l.entries()) { const x = s.s.poser(t, { x: z.x + (i / (l.length - 1) - 0.5) * z.l * 1.5, y: z.y - z.l * hasard(0.7, 1), taille: z.l * 0.2, alpha: 0 }), x0 = x.x, y0 = x.y, w = hasard(0, 6); void s.s.anim(1200 + i * 60, (u) => { x.position.set(x0 + Math.sin(u * 8 + w) * z.l * 0.09, mix(y0, z.bas - 6, u)); x.rotation = Math.sin(u * 8 + w) * 0.4; x.alpha = Math.min(1, u * 5, (1 - u) * 5); }).then(() => x.destroy()); }
    s.monterEnEtoiles(z); await s.s.pause(850);
  },
};
export const CONTROLE: Record<string, Boss> = { "zero-diviseur": zero, "controle-surprise": controle, "volcan-de-minuit": volcan, "tornade-de-panique": tornade };
