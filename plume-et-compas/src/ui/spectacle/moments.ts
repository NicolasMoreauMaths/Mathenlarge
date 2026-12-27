// Tout ce qui bouge hors des coups : cartes gagnées, améliorées, copiées ou
// jetées, chemin sur la carte, boutique, repos, cadenas, début de chapitre,
// défaite et victoire. Le jeu n'attend que ce qui doit être vu avant la suite.

import { Graphics } from "pixi.js";
import { annonce, fumer, gicler, onde, surgir, tracer } from "./boss/commun.ts";
import { flammes } from "./combo.ts";
import { hote } from "./hote.ts";
import { PI, boulette, dessin, eclore, fondre, lieu, mix, objet, vol } from "./outils.ts";
import { PERSOS } from "./persos/index.ts";
import { relique } from "./reliques.ts";
import { douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Nom, Point } from "./scene.ts";
import type { Spectacle } from "./spectacle.ts";
import { BLANC, GRIS, NUIT, OR, ROUGE, TACHES, VERT, VIOLET, css } from "./teintes.ts";

const $ = <T extends HTMLElement>(s: string): T | null => document.querySelector<T>(s);
type Copie = { n: HTMLElement; x: number; y: number; l: number; h: number; mettre(o: { x?: number; y?: number; k?: number; tour?: number; alpha?: number; ky?: number; filtre?: string }): void; ote(): void };
/** Une copie d'un bout de la page, posée au même endroit, qu'on peut déplacer librement. */
function copier(el: HTMLElement, x?: number, y?: number, taille = 1): Copie {
  const r = el.getBoundingClientRect(), n = el.cloneNode(true) as HTMLElement, c: Copie = { n, x: x ?? r.left + r.width / 2, y: y ?? r.top + r.height / 2, l: r.width * taille, h: r.height * taille, mettre: () => {}, ote: () => n.remove() };
  n.removeAttribute("data-act"); n.classList.remove("sel"); n.classList.add("copie-volante"); n.setAttribute("aria-hidden", "true");
  if (n.classList.contains("card")) n.style.setProperty("--cw", `${r.width * taille}px`); else { n.style.width = `${r.width}px`; n.style.height = `${r.height}px`; }
  n.style.left = `${c.x}px`; n.style.top = `${c.y}px`;
  document.body.append(n);
  c.mettre = (o) => { n.style.transform = `translate(-50%, -50%) translate(${(o.x ?? c.x) - c.x}px, ${(o.y ?? c.y) - c.y}px) rotate(${o.tour ?? 0}rad) scale(${o.k ?? 1}, ${(o.k ?? 1) * (o.ky ?? 1)})`; n.style.opacity = String(o.alpha ?? 1); if (o.filtre !== undefined) n.style.filter = o.filtre; };
  c.mettre({});
  return c;
}
const deck = (): Point => lieu($(".hud .deck")) ?? { x: innerWidth - 40, y: 30 };
const tete = (): Point & { l: number } => { const l = Math.min(innerWidth, innerHeight); return { x: innerWidth / 2, y: innerHeight * 0.46, l: l * 0.3 }; };
/** La carte file vers le deck, en tournant un peu, et l'icône tressaute. */
async function versDeck(s: Spectacle, c: Copie, de: Point, k0 = 1, ms = 420): Promise<void> {
  const a = deck();
  await s.s.anim(ms, (u) => { const e = mix(u, lance(u), 0.7), x = mix(de.x, a.x, e), y = mix(de.y, a.y, e) - Math.sin(e * PI) * 60; c.mettre({ x, y, k: k0 * mix(1, 0.12, e), tour: 0.5 * Math.sin(e * PI), alpha: Math.min(1, (1 - u) * 6) }); if (Math.random() < 0.7 * s.s.qualite) s.s.grain("etoile5", { x, y, taille: hasard(10, 22), teinte: parmi([OR, s.perso.c.vif]), vx: hasard(-60, 60), vy: hasard(-40, 90), vie: 0.45, vers: 0.2, vrille: 5 }); });
  c.ote(); onde(s, a, 60, OR, 300);
  $(".hud .deck")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 260 });
}
const etoiles = (s: Spectacle, p: Point, n: number, v: number, teintes: number[], t = 24): void => { for (let i = s.s.nombre(n); i--;) { const a = hasard(0, 2 * PI), w = v * hasard(0.4, 1); s.s.grain(parmi(["etoile5", "etoile"] as Nom[]), { ...p, taille: t * hasard(0.5, 1.2), teinte: parmi(teintes), vx: Math.cos(a) * w, vy: Math.sin(a) * w, frein: 1.8, vrille: hasard(-6, 6), vie: hasard(0.5, 1), vers: 0.2 }); } };
const pieces = async (s: Spectacle, de: Point, a: Point, n: number): Promise<void> => {
  const t = await s.texture(dessin("ui-piece"), 120);
  await Promise.all(Array.from({ length: s.leger ? 3 : n }, async (_, i) => { await s.s.pause(1 + i * 45); const b = s.s.poser(t, { ...de, taille: 32 }); await vol(s, b, de, { x: a.x + hasard(-12, 12), y: a.y }, 330, { cloche: hasard(30, 90), tour: hasard(-4, 4) }); b.destroy(); onde(s, a, 34, OR, 200); }));
};

// ── Ce qui arrive avec un nouvel écran ou une nouvelle fenêtre ─────────────

let ecran: unknown = null, noye: (() => void) | null = null, fete = "";
/** l'encre laissée sur la carte du chapitre : elle disparaît avec elle */
let traces: { destroyed: boolean; visible: boolean }[] = [];
/** Après chaque affichage : la page vient-elle de changer ? */
export function arriver(s: Spectacle): void {
  const run = hote.app.view === "game" ? hote.app.run : null, e = run?.screen ?? null;
  if (noye) { const f = noye; noye = null; f(); }
  if (!run || !e || e === ecran) return;
  const reprise = ecran === null;
  for (const x of traces) if (!x.destroyed) x.visible = false;
  traces = [];
  ecran = e;
  if (e.kind === "reward") void butin(s, e.relics.length > 0, run.relics.includes("medaille"));
  else if (e.kind === "shop") { if (run.relics.includes("carte-de-fidelite")) reliqueIci(s, "carte-de-fidelite"); }
  else if (e.kind === "victory" && !reprise && fete !== run.seed) { fete = run.seed; void s.grande("victoire", () => victoire(s), 1.6).catch((x: unknown) => console.warn("effet ignoré", x)); }
}
function reliqueIci(s: Spectacle, id: string): void { const p = lieu($(".room-art, .loot, .room-title")); if (p) void relique(s, id, { x: p.x, y: p.y + p.l * 0.3, l: Math.min(p.l, 130) }); }
async function butin(s: Spectacle, objets: boolean, medaille: boolean): Promise<void> {
  // les pièces jaillissent et rejoignent la bourse
  if (medaille) reliqueIci(s, "medaille");
  const p = lieu($(".loot")), a = lieu($(".hud-stat.gold"));
  if (p && a && !$(".sheet.pending")) void pieces(s, p, a, 9);
  if (objets) for (const el of document.querySelectorAll<HTMLElement>(".room-body .relic-row")) { const q = lieu(el.querySelector(".ico")); if (q) { onde(s, q, 90, OR, 520); etoiles(s, q, 18, 320, [OR, BLANC, s.perso.c.vif]); } }
}

/** La fenêtre de récompense s'ouvre : les cartes se retournent une à une. */
async function offrir(s: Spectacle): Promise<void> {
  const run = hote.app.run, p = run?.pending[0];
  if (!run || !p) return;
  if (p.kind === "relic_choice") {
    const l = [...document.querySelectorAll<HTMLElement>(".relic-pick .relic-ico, .relic-pick .ico")];
    await Promise.all(l.map(async (el, i) => { await s.s.pause(1 + i * 130); const q = lieu(el); if (!q) return; void s.s.anim(320, (u) => { el.style.transform = u < 1 ? `scale(${rebond(u)}) rotate(${(1 - u) * -0.6}rad)` : ""; }); onde(s, q, 80, OR, 420); etoiles(s, q, 12, 260, [OR, BLANC], 20); }));
    return;
  }
  if (p.kind !== "card_reward") return;
  const items = [...document.querySelectorAll<HTMLElement>(".offer .offer-item")], rares = p.cards.map((c) => hote.app.content.cards[c.id]?.rarity ?? "common"), icone = hote.svgs[hote.app.content.decks.find((d) => d.id === run.deckId)?.icon ?? ""] ?? "";
  if (run.relics.includes("trousse")) { const q = lieu($(".sheet.pending h2")); if (q) void relique(s, "trousse", { x: q.x, y: q.y + 30, l: 120 }); }
  const dos = items.map((el) => { const d = document.createElement("div"); d.className = "dos-carte"; d.innerHTML = icone; el.classList.add("cachee"); el.append(d); return d; });
  const legende = rares.includes("legendary"), rang = items.map((_, i) => i).sort((a, b) => Number(rares[a] === "legendary") - Number(rares[b] === "legendary")); // la légendaire en dernier
  try {
    if (legende) { hote.son("reward.legend"); void s.s.assombrir(0.55, 260, 0x1a1346); await s.s.pause(420); }
    await Promise.all(items.map(async (el, i) => {
      await s.s.pause(1 + rang.indexOf(i) * (legende ? 330 : 150));
      const r = rares[i];
      if (r === "legendary") await s.s.anim(420, (u) => { el.style.transform = `translate(${Math.sin(u * 60) * 4 * u}px, ${Math.cos(u * 47) * 3 * u}px) scale(${1 + 0.08 * u})`; });
      hote.son(r === "rare" ? "reward.rare" : "reward.flip");
      let vire = false;
      await s.s.anim(r === "legendary" ? 420 : 260, (u) => { if (u >= 0.5 && !vire) { vire = true; el.classList.remove("cachee"); dos[i]!.remove(); } el.style.transform = u < 1 ? `perspective(700px) translateY(${-Math.sin(u * PI) * 16}px) rotateY(${(u < 0.5 ? u : u - 1) * 180}deg) scale(${1 + 0.1 * Math.sin(u * PI)})` : ""; });
      const q = lieu(el); if (!q) return;
      if (r === "legendary") {
        void s.s.assombrir(0, 700);
        const g = [s.s.poser("rayons", { ...q, taille: q.h * 3, teinte: OR, couche: "lumiere", alpha: 0 }), s.s.poser("halo", { ...q, taille: q.h * 2, teinte: VIOLET, couche: "lumiere", alpha: 0 })];
        void s.s.anim(1500, (u) => { g[0]!.rotation = u * 1.6; g.forEach((x) => { x.alpha = 0.6 * Math.sin(u * PI); }); }).then(() => g.forEach((x) => x.destroy()));
        etoiles(s, q, 46, 760, [OR, 0xffe9a6, BLANC, VIOLET], 30); onde(s, q, q.h * 1.3, OR, 620); onde(s, q, q.h * 0.9, BLANC, 420);
      } else if (r === "rare") {
        const g = s.s.poser("rayons", { ...q, taille: q.h * 2, teinte: OR, couche: "lumiere", alpha: 0 });
        void s.s.anim(800, (u) => { g.rotation = u; g.alpha = 0.5 * Math.sin(u * PI); }).then(() => g.destroy());
        etoiles(s, q, 22, 480, [OR, 0xffe9a6, BLANC]); onde(s, q, q.h * 0.8, OR, 460);
      } else etoiles(s, q, r === "uncommon" ? 9 : 4, 240, r === "uncommon" ? [VERT, BLANC] : [BLANC, GRIS], 16);
    }));
  } finally { items.forEach((el) => { el.classList.remove("cachee"); el.style.transform = ""; }); dos.forEach((d) => d.remove()); if (legende) void s.s.assombrir(0, 420); }
}
let vue: unknown = null;

export const MOMENTS = {
  /** Une fenêtre vient d'être dessinée (elle l'est de nouveau à chaque carte touchée). */
  async fenetre(s: Spectacle): Promise<void> {
    const p = hote.app.view === "game" && !hote.app.modal ? hote.app.run?.pending[0] ?? null : null;
    if (!p) { if (!hote.app.modal) vue = null; return; }
    if (p === vue || !$(".sheet.pending")) return;
    vue = p; await offrir(s);
  },
  /** La carte (ou l'objet) choisie rejoint le deck. Le jeu n'attend pas. */
  async prendre(s: Spectacle, el: HTMLElement | null): Promise<void> {
    if (!el) return;
    const c = copier(el);
    if (el.classList.contains("card")) { void versDeck(s, c, c); return; }
    const a = lieu($(".hud-relics")) ?? deck();
    void s.s.anim(420, (u) => { const e = lance(u); c.mettre({ x: mix(c.x, a.x, e), y: mix(c.y, a.y, e), k: 1 - 0.85 * e, alpha: 1 - e * 0.6 }); }).then(() => { c.ote(); onde(s, a, 60, OR); etoiles(s, a, 8, 200, [OR], 16); });
  },
  /** Réécrite à l'encre : une plume passe, et la carte améliorée apparaît derrière elle. */
  async ameliorer(s: Spectacle, avant: HTMLElement | null, apres: HTMLElement | null): Promise<void> {
    if (!avant || !apres) return;
    const o = tete(), g = Math.min(1.9, (innerHeight * 0.5) / apres.getBoundingClientRect().height, (innerWidth * 0.66) / apres.getBoundingClientRect().width);
    await s.grande("ameliorer", async () => {
      void s.s.assombrir(0, 1); const f = fond(), a = copier(avant, o.x, o.y, g), b = copier(apres, o.x, o.y, g), t = a.l * 0.55, trait = new Graphics(), l: Point[] = [];
      b.n.style.clipPath = "inset(0 0 100% 0)";
      const p = await objet(s, "card-plume", o, t);
      s.s.ajouter(trait, "haut");
      try {
        await s.s.anim(200, (u) => { f.style.opacity = String(u); a.mettre({ k: 0.7 + 0.3 * rebond(u) }); b.mettre({ k: 0.7 + 0.3 * rebond(u) }); p.b.alpha = u; });
        await s.s.anim(620, (u) => {
          const y = o.y - a.h / 2 + a.h * u, x = o.x + Math.sin(u * 38) * a.l * 0.46;
          b.n.style.clipPath = `inset(0 0 ${(1 - u) * 100}% 0)`;
          l.push({ x, y }); if (l.length > 16) l.shift();
          trait.clear(); if (l.length > 1) { tracer(trait, l, 1, 9, NUIT); tracer(trait, l, 1, 4, OR); }
          p.b.position.set(x + t * 0.34, y - t * 0.34); p.b.rotation = Math.sin(u * 38) * 0.15;
          if (Math.random() < s.s.qualite) s.s.grain("etoile5", { x, y, taille: hasard(10, 24), teinte: parmi([OR, 0xffe9a6]), vx: hasard(-80, 80), vy: hasard(-90, 60), poids: 200, vie: 0.6, vers: 0.2, vrille: 5 });
        });
        b.n.style.clipPath = ""; a.ote(); trait.clear(); void fondre(s, p.b, 160);
        onde(s, o, a.h * 0.9, OR, 480); etoiles(s, o, 26, 560, [OR, 0xffe9a6, BLANC]);
        await s.s.anim(330, (u) => b.mettre({ k: 1 + 0.12 * Math.sin(u * PI), tour: 0.05 * Math.sin(u * 2 * PI) }));
        void s.s.anim(260, (u) => { f.style.opacity = String(1 - u); }).then(() => f.remove());
        void versDeck(s, b, o);
      } catch (e) { b.ote(); f.remove(); throw e; } finally { a.ote(); trait.destroy(); }
    }, 1.8);
  },
  /** Dédoublée : la carte se sépare en deux cartes pareilles. */
  async dedoubler(s: Spectacle, el: HTMLElement | null): Promise<void> {
    if (!el) return;
    const o = tete(), g = Math.min(1.7, (innerHeight * 0.45) / el.getBoundingClientRect().height, (innerWidth * 0.42) / el.getBoundingClientRect().width);
    await s.grande("dedoubler", async () => {
      const f = fond(), l = [-1, 1].map((v) => ({ v, c: copier(el, o.x, o.y, g) }));
      try {
        await s.s.anim(240, (u) => { f.style.opacity = String(u); l.forEach(({ c }) => c.mettre({ k: 0.7 + 0.3 * rebond(u) })); });
        await s.s.anim(170, (u) => l.forEach(({ c, v }) => c.mettre({ x: o.x + v * Math.sin(u * 40) * 6, alpha: 0.9 })));
        onde(s, o, l[0]!.c.h * 0.8, 0x8fb8de, 460); etoiles(s, o, 16, 420, [0x8fb8de, BLANC, OR]);
        await s.s.anim(330, (u) => l.forEach(({ c, v }) => c.mettre({ x: o.x + v * c.l * 0.56 * rebond(u), tour: v * 0.09 * u })));
        await s.s.pause(200);
        void s.s.anim(260, (u) => { f.style.opacity = String(1 - u); }).then(() => f.remove());
        l.forEach(({ c, v }, i) => { void s.s.pause(1 + i * 110).then(() => versDeck(s, c, { x: o.x + v * c.l * 0.56, y: o.y })); });
      } catch (e) { l.forEach(({ c }) => c.ote()); f.remove(); throw e; }
    }, 1.8);
  },
  /** Froissée et jetée à la corbeille. */
  async jeter(s: Spectacle, el: HTMLElement | null): Promise<void> {
    if (!el) return;
    const o = tete(), g = Math.min(1.7, (innerHeight * 0.45) / el.getBoundingClientRect().height, (innerWidth * 0.5) / el.getBoundingClientRect().width);
    await s.grande("jeter", async () => {
      const f = fond(), c = copier(el, o.x, o.y, g), r = c.l * 0.24, q = { x: Math.min(innerWidth - r * 2, o.x + Math.min(innerWidth * 0.32, 330)), y: Math.min(innerHeight - r * 2, o.y + c.h * 0.62) };
      const b = await objet(s, "corbeille", q, r * 4, { nu: true }), boule = boulette(r);
      b.b.alpha = 0; boule.position.set(o.x, o.y); boule.alpha = 0; s.s.ajouter(boule, "haut");
      try {
        await s.s.anim(220, (u) => { f.style.opacity = String(u); c.mettre({ k: 0.7 + 0.3 * rebond(u) }); b.b.alpha = u; });
        await s.s.anim(420, (u) => { const e = lance(u); c.mettre({ k: 1 - 0.62 * e, ky: 1 - 0.3 * e, tour: Math.sin(u * 34) * 0.2 * u, alpha: Math.min(1, (1 - u) * 3) }); c.n.style.borderRadius = `${50 * e}%`; boule.alpha = Math.max(0, u * 3 - 2); boule.scale.set(1.5 - 0.5 * u); boule.rotation = Math.sin(u * 40) * 0.3; });
        c.ote();
        await s.s.anim(420, (u) => { boule.position.set(mix(o.x, q.x, u), mix(o.y, q.y - r * 1.6, u) - Math.sin(u * PI) * innerHeight * 0.2); boule.rotation = u * 9; });
        boule.destroy(); fumer(s, { x: q.x, y: q.y - r }, 4, r * 1.4, 0xc9b98f, 80);
        void s.s.anim(260, (u) => { b.b.scale.set(b.k * (1 + 0.1 * Math.sin(u * PI)), b.k * (1 - 0.12 * Math.sin(u * PI))); }).then(() => fondre(s, b.b, 200));
        void s.s.anim(420, (u) => { f.style.opacity = String(1 - u); }).then(() => f.remove());
      } catch (e) { f.remove(); throw e; } finally { c.ote(); if (!boule.destroyed) boule.destroy(); }
    }, 1.8);
  },
  /** Le chemin se trace à la plume jusqu'à l'étape choisie. */
  async chemin(s: Spectacle, de: string | null, vers: string): Promise<void> {
    const but = $(`.node[data-arg="${CSS.escape(vers)}"]`), a = lieu(but), p = de ? document.querySelector<SVGPathElement>(`.map svg path[data-lien="${CSS.escape(de)}>${CSS.escape(vers)}"]`) : null;
    if (!a) return;
    const m = p?.getScreenCTM(), n = 46, l: Point[] = [];
    if (p && m) { const t = p.getTotalLength(); for (let i = 0; i < n; i++) { const q = p.getPointAtLength((t * i) / (n - 1)); l.push({ x: q.x * m.a + q.y * m.c + m.e, y: q.x * m.b + q.y * m.d + m.f }); } }
    if (l.length) {
      const g = new Graphics(), t = 74, b = await objet(s, "card-plume", l[0]!, t);
      s.s.ajouter(g, "haut"); traces.push(g, b.b);
      await s.s.anim(380, (u) => { g.clear(); tracer(g, l, u, 11, BLANC); tracer(g, l, u, 6, s.perso.c.encre); const q = l[Math.floor(u * (n - 1))]!; b.b.position.set(q.x + t * 0.34, q.y - t * 0.34); b.b.rotation = Math.sin(u * 26) * 0.14; if (Math.random() < 0.4 * s.s.qualite) s.s.grain("goutte0", { x: q.x, y: q.y, taille: hasard(7, 13), teinte: s.perso.c.encre, vx: hasard(-40, 40), vy: hasard(-40, 60), poids: 500, vie: 0.5 }); });
      void fondre(s, b.b, 200); void s.s.pause(240).then(() => fondre(s, g, 260));
    }
    // un tampon d'encre sur l'étape
    const k = s.s.poser(parmi(TACHES), { ...a, taille: a.l * 1.7, teinte: s.perso.c.encre, alpha: 0.85, couche: "bas" }), kk = k.scale.x;
    traces.push(k);
    onde(s, a, a.l * 1.3, s.perso.c.vif, 340);
    await s.s.anim(170, (u) => k.scale.set(kk * rebond(u)));
    void s.s.anim(320, (u) => { k.alpha = 0.85 * (1 - u); }).then(() => k.destroy());
  },
  /** Le chapitre s'ouvre : la page de titre se tourne. Le jeu n'attend pas. */
  async tourner(s: Spectacle, page: HTMLElement | null): Promise<void> {
    if (!page) return;
    const n = page.cloneNode(true) as HTMLElement;
    n.className = "page-tournee"; n.removeAttribute("data-act"); n.setAttribute("aria-hidden", "true");
    document.body.append(n);
    void s.s.anim(720, (u) => { const e = mix(u, douce(u), 0.4); n.style.transform = `perspective(1600px) rotateY(${-118 * e}deg) skewY(${-3 * Math.sin(u * PI)}deg)`; n.style.setProperty("--ombre", String(0.45 * Math.sin(u * PI))); n.style.opacity = String(Math.min(1, (1 - u) * 5)); }).then(() => n.remove());
    for (let i = s.s.nombre(18); i--;) s.s.grain(parmi(["etoile5", "goutte0", "carre"] as Nom[]), { x: hasard(0, innerWidth), y: hasard(0.2, 1) * innerHeight, taille: hasard(10, 26), teinte: parmi(s.perso.c.teintes), vx: hasard(-420, -120), vy: hasard(-160, 60), frein: 0.8, vrille: hasard(-4, 4), vie: hasard(0.6, 1.1), attente: hasard(0.1, 0.4) });
  },
  /** On souffle un peu : la lampe réchauffe la pièce. Le jeu n'attend pas. */
  async repos(s: Spectacle): Promise<void> {
    const p = lieu($(".room-art")) ?? tete(), a = lieu($(".hud-stat.hp")) ?? { x: 40, y: 30 }, h = s.s.poser("halo", { ...p, taille: innerHeight * 1.3, teinte: 0xe0963a, alpha: 0, couche: "lumiere" }), c = await s.texture(dessin("ui-coeur").replace(/currentColor/g, css(ROUGE)), 120);
    void s.s.anim(1300, (u) => { h.alpha = 0.75 * Math.sin(u * PI); }).then(() => h.destroy());
    if (hote.app.run?.relics.includes("agenda")) reliqueIci(s, "agenda");
    for (let i = 0; i < 6; i++) { const b = s.s.poser(c, { x: p.x + hasard(-60, 60), y: p.y, taille: 34, alpha: 0 }); void s.s.pause(1 + i * 90).then(() => { b.alpha = 1; return vol(s, b, { x: b.x, y: b.y }, a, 460, { cloche: -40, tour: hasard(-1, 1) }); }).then(() => { b.destroy(); onde(s, a, 40, ROUGE, 240); }); }
    for (let i = s.s.nombre(16); i--;) s.s.grain("lueur", { x: p.x + hasard(-0.4, 0.4) * innerWidth, y: p.y + hasard(0, 0.4) * innerHeight, taille: hasard(6, 16), teinte: 0xffc46a, couche: "lumiere", vx: hasard(-14, 14), vy: hasard(-70, -20), vie: hasard(0.9, 1.6), attente: hasard(0, 0.3) });
  },
  /** Un achat : les pièces filent, l'article rejoint le sac. Le jeu n'attend pas. */
  async achat(s: Spectacle, el: HTMLElement | null): Promise<void> {
    const p = lieu(el), b = lieu($(".hud-stat.gold"));
    if (!el || !p || !b) return;
    void pieces(s, b, p, 6);
    const c = copier(el);
    await s.s.pause(150);
    if (el.classList.contains("card")) void versDeck(s, c, c); else { const a = lieu($(".hud-relics")) ?? deck(); void s.s.anim(420, (u) => { const e = lance(u); c.mettre({ x: mix(c.x, a.x, e), y: mix(c.y, a.y, e), k: 1 - 0.85 * e, alpha: 1 - 0.7 * e }); }).then(() => { c.ote(); onde(s, a, 60, OR); etoiles(s, a, 8, 200, [OR], 16); }); }
  },
  /** Le bon code : la clé tourne, l'anse saute. Le mauvais : il résiste. */
  async cadenas(s: Spectacle, ouvert: boolean): Promise<void> {
    await s.grande(ouvert ? "cadenas" : "cadenas-ferme", async () => {
      const o = tete(), t = o.l * 1.25, f = fond(), svg = dessin("ui-cadenas"), corps = svg.replace(/<path d="M15 21[^>]*\/>/, "").replace('fill="#fffdf6"', 'fill="#f3b32a"'), anse = svg.replace(/<rect[^>]*\/>|<path d="M24 29[^>]*\/>|<circle[^>]*\/>/g, "");
      const a = s.s.poser(await s.texture(anse, 420), { ...o, taille: t }), b = s.s.poser(await s.texture(corps, 420), { ...o, taille: t }), k = b.scale.x;
      try {
        await s.s.anim(210, (u) => { f.style.opacity = String(u); const v = k * Math.max(0.01, rebond(u)); a.scale.set(v); b.scale.set(v); });
        if (!ouvert) { hote.son("lock.stuck"); await s.s.anim(420, (u) => { const x = o.x + Math.sin(u * 40) * t * 0.05 * (1 - u); a.x = b.x = x; }); }
        else {
          const c = await objet(s, "cle", { x: o.x + t, y: o.y + t * 0.25 }, t * 0.55, { nu: true });
          await s.s.anim(210, (u) => { const e = lance(u); c.b.position.set(mix(o.x + t, o.x + t * 0.14, e), mix(o.y + t * 0.25, o.y + t * 0.05, e)); });
          hote.son("lock.open");
          await s.s.anim(210, (u) => { c.b.rotation = 1.5 * douce(u); a.x = b.x = o.x + Math.sin(u * 30) * 4; });
          // l'anse saute et pivote
          a.x = b.x = o.x; onde(s, { x: o.x, y: o.y - t * 0.1 }, t * 0.9, OR, 460); etoiles(s, o, 34, 700, [OR, BLANC, s.perso.c.vif], 28); void fondre(s, c.b, 160);
          await s.s.anim(330, (u) => { const e = rebond(u); a.position.set(o.x + t * 0.1 * e, o.y - t * 0.2 * e); a.rotation = 0.38 * e; b.scale.set(k * (1 + 0.08 * Math.sin(u * PI))); });
          await s.s.pause(260);
        }
        await s.s.anim(200, (u) => { a.alpha = b.alpha = 1 - u; f.style.opacity = String(1 - u); });
      } finally { a.destroy(); b.destroy(); f.remove(); }
    }, 1.6);
  },
  /**
   * Le tampon du jour se pose dans le carnet : l'outil arrive penché, s'écrase sur la case, puis repart.
   * `frapper` : le jeu montre alors la marque (et fait le bruit). Un cachet de cire (`cire`) jette des étincelles.
   */
  async tampon(s: Spectacle, el: HTMLElement | null, cire: boolean, frapper: () => void): Promise<void> {
    const p = lieu(el);
    if (!p) { frapper(); return; }
    const t = Math.max(84, p.l * 1.7), encre = cire ? ROUGE : 0x31479e, haut = { x: p.x + t * 0.7, y: p.y - t * 2.4 }, pose = { x: p.x, y: p.y - t * 0.36 };
    const o = await objet(s, hote.app.content.ui.stamps.tools[cire ? "won" : "done"], haut, t, { tour: 0.6 });
    try {
      await s.s.anim(340, (u) => { const e = lance(u); o.b.position.set(mix(haut.x, pose.x, e), mix(haut.y, pose.y, e)); o.b.rotation = 0.6 * (1 - e); o.b.scale.set(o.k * mix(1.3, 1, e)); });
      frapper();
      onde(s, p, p.l * 1.6, encre, 380);
      gicler(s, p, cire ? 8 : 16, 280, [encre, encre, NUIT], { t: 9 });
      if (cire) { onde(s, p, p.l * 2.4, OR, 560); etoiles(s, p, 30, 560, [OR, 0xffe9a6, BLANC, ROUGE], 22); }
      else fumer(s, { x: p.x, y: p.y + p.l * 0.3 }, 5, p.l * 0.8, GRIS, 50, "bas");
      // il s'écrase un instant sur le papier…
      await s.s.anim(150, (u) => { const v = Math.sin(u * PI); o.b.scale.set(o.k * (1 + 0.14 * v), o.k * (1 - 0.2 * v)); o.b.y = pose.y + t * 0.07 * v; });
      await s.s.pause(170);
      // … et repart
      await s.s.anim(300, (u) => { const e = douce(u); o.b.position.set(pose.x - t * 0.5 * e, pose.y - t * 1.5 * e); o.b.rotation = -0.45 * e; o.b.alpha = Math.min(1, (1 - u) * 2.5); });
    } finally { o.b.destroy(); }
  },
  /** Défaite : l'encre monte et recouvre la page. Elle se retire quand le bilan est affiché. */
  async noyer(s: Spectacle): Promise<void> {
    hote.son("ink.flood");
    const h = s.heros(), g = new Graphics(), encre = PERSOS.encrier!.c.encre, L = innerWidth, H = innerHeight, t = s.s.poser("goutte0", { x: h.x, y: h.y - h.l * 0.8, taille: 40, teinte: encre });
    s.s.ajouter(g, "haut");
    const nappe = (v: number, u: number): void => { const y = H * (1.12 - 1.3 * v), l: number[] = [-40, H + 60, -40, y]; for (let i = 0; i <= 26; i++) { const w = i / 26; l.push(w * L, y + Math.sin(w * 11 + u * 9) * 20 * (1 - v * 0.4) + Math.sin(w * 23 - u * 13) * 9); } l.push(L + 40, y, L + 40, H + 60); g.clear().poly(l).fill(NUIT); };
    await s.grande("defaite", async () => {
      // une goutte tombe sur la page…
      await s.s.anim(260, (u) => { t.y = mix(h.y - h.l * 0.8, h.bas, lance(u)); }); t.destroy();
      onde(s, { x: h.x, y: h.bas }, h.l * 1.3, encre, 520); gicler(s, { x: h.x, y: h.bas }, 14, 420, [encre], { de: -PI, a: 0, t: 18 });
      // … et l'encre monte, sans se presser
      await s.s.anim(900, (u) => { nappe(mix(u, douce(u), 0.5), u); if (Math.random() < 0.3 * s.s.qualite) s.s.grain("anneau", { x: hasard(0, L), y: H * (1.12 - 1.3 * u) + hasard(10, 60), taille: hasard(14, 34), teinte: 0x8d90a8, vx: 0, vy: -40, vie: 0.6 }); });
      await s.s.pause(140);
    }, 1.6);
    let parti = false;
    const partir = (): void => { if (parti) return; parti = true; void s.s.anim(1000, (u) => nappe(1 - lance(u), u + 1)).then(() => g.destroy()); };
    noye = partir;
    setTimeout(partir, 2500); // au cas où rien ne se réaffiche
  },
};
export type Moment = keyof typeof MOMENTS;

/** Un voile sur la page, derrière la carte qu'on montre. */
function fond(): HTMLElement { const f = document.createElement("div"); f.className = "voile-carte"; f.setAttribute("aria-hidden", "true"); document.body.append(f); return f; }

/** La fin de l'aventure : le personnage au milieu des étoiles, sa créature, la coupe, le titre. */
async function victoire(s: Spectacle): Promise<void> {
  const run = hote.app.run; if (!run) return;
  const c = hote.app.content, def = c.decks.find((d) => d.id === run.deckId), o = { x: innerWidth / 2, y: innerHeight * 0.57 }, t = Math.min(innerWidth * 0.5, innerHeight * 0.42);
  const art = Object.values(c.cards).find((x) => x.rarity === "legendary" && x.deck === run.deckId)?.art ?? "";
  const heros = await s.texture(hote.svgs[def?.hero ?? ""] ?? "", 640), bete = await s.texture(hote.svgs[art] ?? "", 640);
  const titre = annonce(c.texts.ending.victory.label, Math.max(16, innerHeight * 0.09), OR);
  await s.s.assombrir(0.94, 260, 0x141a3a);
  const r = s.s.poser("rayons", { ...o, taille: t * 3.4, teinte: s.perso.c.vif, alpha: 0, couche: "bas" }), halo = s.s.poser("halo", { ...o, taille: t * 2.4, teinte: OR, alpha: 0, couche: "bas" });
  const lune = s.s.poser(bete, { x: -t, y: o.y - t * 0.3, taille: t * 0.8, couche: "bas" }), b = s.s.poser(heros, { x: o.x, y: innerHeight + t, taille: t }), k = b.scale.x, kl = lune.scale.x;
  const ciel = Array.from({ length: s.s.nombre(60) }, () => ({ e: s.s.poser("etoile", { x: hasard(0, innerWidth), y: hasard(0, innerHeight), taille: hasard(6, 20), teinte: parmi([BLANC, 0xffe9a6]), couche: "bas", alpha: 0 }), p: hasard(0, 6) }));
  const coupe = await objet(s, "coupe", { x: o.x, y: o.y - t * 0.7 }, t * 0.42); coupe.b.visible = false;
  const feu = (): void => { const p = { x: hasard(0.12, 0.88) * innerWidth, y: hasard(0.12, 0.5) * innerHeight }, q = parmi(s.perso.c.teintes); etoiles(s, p, 30, 460, [q, BLANC, OR], 24); onde(s, p, 130, q, 420); };
  let fusee = 0;
  const cote = Math.min(o.x + t * 0.68, innerWidth - t * 0.36);
  try {
    void s.s.anim(5200, (u) => { r.rotation = u * 3; for (const x of ciel) if (!x.e.destroyed) x.e.alpha = Math.min(1, u * 8) * (0.55 + 0.45 * Math.sin(u * 40 + x.p)); if (u > 0.22 && u - fusee > 0.075 && u < 0.92) { fusee = u; feu(); } }).then(() => undefined);
    // il saute au milieu de la page
    await s.s.anim(520, (u) => { const e = douce(u); b.y = mix(innerHeight + t, o.y, e) - Math.sin(u * PI) * t * 0.35; b.rotation = 2 * PI * e; r.alpha = 0.55 * u; halo.alpha = 0.7 * u; });
    s.secouer(8); fumer(s, { x: o.x, y: o.y + t * 0.45 }, 9, t * 0.3, 0xf4efe2, 200); flammes(s, { x: o.x, y: o.y + t * 0.3 }, 14, t, 300);
    await s.s.anim(240, (u) => { const w = rebond(u); b.scale.set(k * (1.2 - 0.2 * w), k * (0.78 + 0.22 * w)); });
    // sa créature passe derrière lui et reste à ses côtés
    await s.s.anim(900, (u) => { const e = douce(u); lune.position.set(mix(-t, cote, e), o.y - t * 0.3 + Math.sin(u * 9) * t * 0.12); lune.scale.set(-kl, kl); lune.rotation = Math.sin(u * 9) * 0.1; b.y = o.y - Math.abs(Math.sin(u * 2 * PI)) * t * 0.09; });
    // la coupe descend dans ses mains, et le titre éclate
    coupe.b.visible = true; hote.son("combo.max"); void eclore(s, coupe.b, coupe.k, 330);
    document.body.append(titre); onde(s, coupe.b, t * 0.8, OR, 620); etoiles(s, coupe.b, 40, 820, [OR, BLANC, ...s.perso.c.teintes], 32);
    await s.s.anim(2100, (u) => { surgir(titre, u * 5); coupe.b.y = o.y - t * 0.7 + Math.sin(u * 12) * 8; coupe.b.rotation = Math.sin(u * 9) * 0.12; b.y = o.y - Math.abs(Math.sin(u * 5 * PI)) * t * 0.1; b.rotation = Math.sin(u * 5 * PI) * 0.06; lune.y = o.y - t * 0.3 + Math.sin(u * 8) * t * 0.06; });
    void s.s.assombrir(0, 520);
    await s.s.anim(480, (u) => { const w = 1 - u; titre.style.opacity = String(w); for (const x of [b, lune, coupe.b]) x.alpha = w; r.alpha = 0.55 * w; halo.alpha = 0.7 * w; });
  } finally { titre.remove(); for (const x of [b, lune, coupe.b, r, halo]) x.destroy(); for (const x of ciel) { x.e.destroy(); } }
}
