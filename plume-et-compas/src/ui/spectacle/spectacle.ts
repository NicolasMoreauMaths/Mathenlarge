// Les effets de combat : à chaque évènement raconté par le moteur, ce que
// l'élève voit. Le jeu n'attend que les vols (carte vers sa cible) : le reste
// se joue pendant qu'il continue.

import { Container, Graphics, Mesh, MeshGeometry, Rectangle, Sprite, Texture } from "pixi.js";
import svgs from "virtual:assets";
import type { CombatEvent } from "../../engine/combat.ts";
import type { Content } from "../../content/types.ts";
import gestes from "./gestes.json";
import { Scene, douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Nom, Point } from "./scene.ts";

const NUIT = 0x1f2347, BLANC = 0xfffdf6, OR = 0xf3b32a, FLAMME = 0xe8622a, ROUGE = 0xd7442f, VERT = 0x2f9c8f, VIOLET = 0x7a4fb5, GRIS = 0x8d90a8, /** l'encre bue par le papier : assez pâle pour lire par-dessus */ LAVIS = 0x8c95cf, FEUILLE = 0x4c9a4a;
const TACHES: Nom[] = ["tache0", "tache1", "tache2", "tache3", "tache4", "tache5", "tache6", "tache7"];
const GOUTTES: Nom[] = ["goutte0", "goutte1", "goutte2"];
const JETS: Nom[] = ["jet0", "jet1", "jet2", "jet3", "jet4", "jet5"];
type Geste = keyof typeof gestes;
const GESTE = new Map((Object.entries(gestes) as [Geste, string[]][]).flatMap(([g, l]) => l.map((a) => [a, g] as const)));

type Zone = Point & { l: number; bas: number };
type Carte = { dessin: Sprite | null; pret: Promise<void>; geste: Geste; art: string; force: number; rate: boolean; suite: number; tourne: boolean };
const css = (c: number): string => `#${c.toString(16).padStart(6, "0")}`;
/** Le dessin sans ce que les effets ont pu lui ajouter. */
const brut = (svg: SVGElement): string => { const c = svg.cloneNode(true) as SVGElement; c.removeAttribute("style"); return c.outerHTML; };
const calme = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");

export class Spectacle {
  /** « Avant / après » de l'essai : coupé, le jeu montre ses effets d'origine. */
  actif = true;
  private carte: Carte | null = null;
  private dessins = new Map<string, Promise<Texture>>();
  private assaillant: Zone | null = null;
  private derniereTache = -9999;
  private s: Scene;
  private constructor(s: Scene) { this.s = s; }
  static async creer(): Promise<Spectacle | null> { const s = await Scene.creer(); return s && new Spectacle(s); }

  get enMarche(): boolean { return this.actif && !calme(); }
  /** Après chaque affichage. */
  monter(): void {
    const c = document.querySelector<HTMLElement>(".combat");
    document.documentElement.classList.toggle("avec-spectacle", this.enMarche);
    this.s.remonter(this.enMarche ? c : null);
    if (c && this.enMarche) for (const el of c.querySelectorAll<HTMLElement>(".enemy .sprite, .hand .card")) this.preparer(el);
  }
  nouveauCombat(): void { this.s.essuyer(); this.derniereTache = -9999; this.carte = null; }

  // ── Dessins du jeu, en textures ──────────────────────────────────────────

  private preparer(el: HTMLElement): void {
    const svg = el.querySelector("svg");
    if (el.classList.contains("sprite") && svg) void this.texture(brut(svg), 420);
  }
  private texture(svg: string, cote: number, vignette = false): Promise<Texture> {
    const cle = `${cote}${vignette}${svg}`;
    let t = this.dessins.get(cle);
    if (!t) {
      t = (async () => {
        const im = new Image(cote, cote);
        im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/^<svg /, `<svg width="${cote}" height="${cote}" color="${css(NUIT)}" `))}`;
        await im.decode();
        const c = document.createElement("canvas");
        c.width = c.height = cote;
        const x = c.getContext("2d", { willReadFrequently: true })!;
        if (vignette) {
          // l'icône d'une carte, découpée comme un autocollant : lisible sur n'importe quel fond
          const m = cote * 0.1, o = document.createElement("canvas"), y = o.getContext("2d")!;
          o.width = o.height = cote;
          for (const [couleur, e] of [[css(NUIT), 0.085], [css(BLANC), 0.06]] as const) {
            y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, cote, cote);
            for (let i = 0; i < 24; i++) y.drawImage(im, m + Math.cos((i * Math.PI) / 12) * cote * e, m + Math.sin((i * Math.PI) / 12) * cote * e, cote - 2 * m, cote - 2 * m);
            y.globalCompositeOperation = "source-in"; y.fillStyle = couleur; y.fillRect(0, 0, cote, cote);
            x.drawImage(o, 0, 0);
          }
          x.drawImage(im, m, m, cote - 2 * m, cote - 2 * m);
        } else x.drawImage(im, 0, 0, cote, cote);
        return Texture.from(c);
      })();
      this.dessins.set(cle, t);
    }
    return t;
  }
  private zone(el: HTMLElement | null): Zone {
    const r = (el?.querySelector(".sprite") ?? el ?? document.body).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.52, l: r.width, bas: r.top + r.height * 0.93 };
  }

  // ── Évènements ───────────────────────────────────────────────────────────

  /** Appelé juste avant que le jeu montre l'évènement. `el` : le personnage touché. */
  async avant(ev: CombatEvent, el: HTMLElement | null, content: Content): Promise<void> {
    if (!this.enMarche) return;
    try { await this.jouer(ev, el, content); } catch (e) { console.warn("effet ignoré", e); }
  }
  private async jouer(ev: CombatEvent, el: HTMLElement | null, content: Content): Promise<void> {
    const z = () => this.zone(el);
    switch (ev.t) {
      case "card": {
        const def = content.cards[ev.id];
        if (!def) return;
        this.poserCarte();
        const main = document.querySelector<HTMLElement>(`.hand [data-uid="${ev.uid}"]`);
        if (def.rarity === "legendary") { await this.legende(def.art); return; }
        this.lever(def.art, main, ev.outcome === "wrong", ev.multiplier);
        if (ev.outcome === "none") await this.s.pause(120);
        return;
      }
      case "damage": {
        if (ev.target === "player") { this.griffer(z(), ev.amount, ev.blocked); return; }
        const c = this.carte;
        if (c && ev.source === "player") { await this.voler(c, z()); this.frapper(c, z(), el!, ev.amount, ev.affinity === "weak"); }
        else this.bulles(z(), VIOLET);
        return;
      }
      case "block":
        if (ev.target === "player") await this.rendre(z());
        this.bouclier(z(), ev.target === "player");
        return;
      case "heal":
        if (ev.target === "player") await this.rendre(z());
        for (let i = this.s.nombre(14); i--;) this.monteEtoile(z(), i % 2 ? FEUILLE : OR, "etoile5");
        return;
      case "status": {
        const def = content.statuses[ev.status];
        if (ev.stacks <= 0 || !def) return;
        if (this.carte?.dessin && this.carte.suite === 0) await (ev.target === "player" ? this.rendre(z()) : this.voler(this.carte, z()));
        if (def.kind === "debuff") { if (ev.status === "tache") this.eclabousser(z(), 0.8); else this.brouillard(z()); }
        else this.elan(z());
        return;
      }
      case "enemy_move": this.poserCarte(); this.assaillant = z(); this.poussiere(z()); return;
      case "death": await this.briser(el!, z()); return;
      case "draw": case "energy": this.poserCarte(); return;
      case "end": this.poserCarte(); if (ev.result === "won") this.fete(); return;
      default: return;
    }
  }

  // ── La carte devient un projectile ───────────────────────────────────────

  private lever(art: string, main: HTMLElement | null, rate: boolean, mult: number): void {
    const r = main?.getBoundingClientRect(), h = this.zone(document.querySelector("[data-ref=player]"));
    const de = r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.3 } : h;
    const t = Math.max(84, Math.min(140, innerWidth * 0.2)), a = { x: h.x + h.l * 0.55, y: Math.max(h.y - h.l * 0.75 - t * 0.2, (document.querySelector(".hud")?.getBoundingClientRect().bottom ?? 0) + t * 0.62) };
    const c: Carte = { dessin: null, pret: Promise.resolve(), geste: GESTE.get(art) ?? "frappe", art, force: rate ? 0.6 : Math.min(1.7, Math.max(1, mult)), rate, suite: 0, tourne: false };
    this.carte = c;
    c.pret = (async () => {
      const d = c.dessin = this.s.poser(await this.texture(svgs[art] ?? "", 240, true), { ...de, taille: t });
      const k = d.scale.x, or = !rate && mult > 1;
      await this.s.anim(330, (u) => {
        const e = douce(u);
        d.position.set(de.x + (a.x - de.x) * e, de.y + (a.y - de.y) * e - Math.sin(u * Math.PI) * 50);
        d.scale.set(k * (0.6 + 0.55 * rebond(u)));
        d.rotation = (1 - e) * -2.4;
        if (Math.random() < 0.5 * this.s.qualite) this.s.grain(parmi(GOUTTES), { x: d.x, y: d.y, taille: hasard(6, 15), teinte: rate ? GRIS : or ? parmi([OR, FLAMME, NUIT]) : NUIT, couche: "bas", vx: hasard(-30, 30), vy: hasard(-20, 60), poids: 260, vie: 0.5, vers: 0.2 });
      });
      if (rate) { for (let i = 3; i--;) this.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { ...a, taille: t * 0.9, teinte: GRIS, alpha: 0.7, vx: hasard(-40, 40), vy: hasard(-60, -20), vrille: hasard(-1, 1), vie: 0.7, vers: 1.7 }); }
      else if (or) {
        // bonne réponse : l'élan se voit, et grandit avec la série
        const o = this.s.poser("anneau", { ...a, taille: 10, teinte: OR, couche: "bas" });
        void this.s.anim(380, (u) => { o.scale.set((t * 2.3 * c.force * douce(u)) / 230); o.alpha = 1 - u; }).then(() => o.destroy());
        for (let i = this.s.nombre(12 * c.force); i--;) { const w = hasard(0, 6.28), v = hasard(120, 300) * c.force; this.s.grain(parmi(["etoile5", "etoile"] as Nom[]), { ...a, taille: hasard(14, 30), teinte: parmi([OR, FLAMME]), vx: Math.cos(w) * v, vy: Math.sin(w) * v, frein: 3, vrille: hasard(-5, 5), vie: hasard(0.4, 0.8), vers: 0.2 }); }
      }
    })();
  }
  private async voler(c: Carte, z: Zone): Promise<void> {
    await c.pret;
    if (!c.dessin) return;
    const h = this.zone(document.querySelector("[data-ref=player]"));
    if (c.suite++) { c.dessin.visible = true; c.dessin.position.set(h.x + h.l * 0.4, h.y - h.l * 0.5); }
    const d = c.dessin, de = { x: d.x, y: d.y }, recul = { x: de.x - (z.x - de.x) * 0.08, y: de.y - (z.y - de.y) * 0.08 }, cap = Math.atan2(z.y - de.y, z.x - de.x), courbe = c.suite % 2 ? -46 : 46;
    if (c.suite === 1) await this.s.anim(90, (u) => { d.position.set(de.x + (recul.x - de.x) * u, de.y + (recul.y - de.y) * u); });
    const teinte = c.rate ? GRIS : c.force >= 1.5 ? OR : NUIT;
    await this.s.anim(c.suite === 1 ? 190 : 130, (u) => {
      const e = lance(u), x = recul.x + (z.x - recul.x) * e, y = recul.y + (z.y - recul.y) * e + Math.sin(e * Math.PI) * courbe;
      d.position.set(x, y);
      d.rotation = c.geste === "compas" || c.geste === "frappe" ? e * 9 : Math.sin(e * 3) * 0.5;
      this.s.grain("trace", { x, y, taille: 90, tour: cap + Math.PI / 2, teinte, alpha: 0.75, couche: "bas", vx: 0, vy: 0, vie: 0.22, vers: 0.5 });
      if (Math.random() < this.s.qualite) this.s.grain(parmi(GOUTTES), { x, y, taille: hasard(6, 16), teinte, couche: "bas", vx: hasard(-60, 60), vy: hasard(-60, 60), poids: 400, vie: 0.45, vers: 0.2 });
    });
    d.visible = false;
  }
  /** La carte revient au personnage (défense, soin, élan). */
  private async rendre(z: Zone): Promise<void> {
    const c = this.carte;
    if (!c || c.suite) return;
    await c.pret;
    const d = c.dessin;
    this.carte = null;
    if (!d) return;
    const de = { x: d.x, y: d.y }, k = d.scale.x;
    await this.s.anim(170, (u) => { const e = lance(u); d.position.set(de.x + (z.x - de.x) * e, de.y + (z.y - de.y) * e); d.scale.set(k * (1 - 0.6 * e)); });
    d.destroy();
  }
  private poserCarte(): void {
    const c = this.carte;
    this.carte = null;
    void c?.pret.then(() => { const d = c.dessin; if (!d || d.destroyed) return; if (!d.visible) d.destroy(); else void this.s.anim(200, (u) => { d.alpha = 1 - u; }).then(() => d.destroy()); });
  }

  // ── Impacts ──────────────────────────────────────────────────────────────

  private frapper(c: Carte, z: Zone, el: HTMLElement, degats: number, faible: boolean): void {
    const f = c.force * (faible ? 1.2 : 1) * Math.min(1.25, 0.85 + degats / 40), teinte = c.rate ? GRIS : NUIT;
    this.s.arret(c.rate ? 0 : 40 + 45 * (f - 0.8));
    if (c.rate) { this.tacheMonstre(z, 0.55, GRIS); this.gouttes(z, 6, GRIS, 0.7); return; }
    if (c.geste === "plume") this.trait(z, f);
    else if (c.geste === "eclair") this.foudre(z, f);
    else if (c.geste === "coupe") void this.couper(el, z, f);
    else if (c.geste === "compas") this.cercle(z, f);
    else if (c.geste === "encre") this.eclabousser(z, f * 1.15);
    else this.choc(z, f, OR);
    if (c.geste !== "eclair") this.gouttes(z, 16 * f, c.force >= 1.5 ? OR : teinte, f);
    if (faible) this.choc({ ...z, x: z.x + z.l * 0.3, y: z.y - z.l * 0.3 }, 0.55, OR);
    this.secouer(3 + 5 * f);
  }
  /** Étoile de bande dessinée : une tache pointue, cernée d'encre. */
  private choc(z: Zone, f: number, coeur: number): void {
    const t = z.l * 1.15 * f, tour = hasard(0, 6);
    const l = [this.s.poser("tache5", { ...z, taille: t * 1.18, tour, teinte: NUIT }), this.s.poser("tache5", { ...z, taille: t, tour, teinte: coeur }), this.s.poser("tache5", { ...z, taille: t * 0.6, tour: tour + 0.4, teinte: BLANC })];
    this.grossir(l, 340);
  }
  private grossir(l: Sprite[], ms: number): void {
    const k = l.map((s) => s.scale.x);
    void this.s.anim(ms, (u) => l.forEach((s, i) => { s.scale.set(k[i]! * (0.3 + 0.7 * rebond(Math.min(1, u * 2.6)))); s.alpha = Math.min(1, (1 - u) * 3); s.rotation += 0.006; })).then(() => l.forEach((s) => s.destroy()));
  }
  private gouttes(z: Zone, n: number, teinte: number, f: number): void {
    for (let i = this.s.nombre(n); i--;) {
      const a = hasard(-3.0, -0.1), v = hasard(160, 520) * Math.sqrt(f), t = hasard(6, 22);
      this.s.grain(parmi(GOUTTES), {
        x: z.x + hasard(-0.2, 0.2) * z.l, y: z.y + hasard(-0.2, 0.2) * z.l, taille: t, teinte, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 1150, vrille: hasard(-9, 9), vie: 1.4,
        sol: z.bas + hasard(-6, 26), auSol: (x, y) => this.s.tacher(parmi([...GOUTTES, ...TACHES]), x, y, t * hasard(1.3, 2.4), css(teinte === NUIT ? LAVIS : teinte), 0.5),
      });
    }
  }
  private tacheMonstre(z: Zone, f: number, teinte: number): void {
    const s = this.s.poser(parmi(TACHES), { x: z.x + hasard(-0.08, 0.08) * z.l, y: z.y, taille: z.l * f, tour: hasard(0, 6), teinte }), k = s.scale.x, y = s.y;
    void this.s.anim(620, (u) => { s.scale.set(k * rebond(Math.min(1, u * 4))); s.y = y + z.l * 0.16 * u * u; s.alpha = Math.min(1, (1 - u) * 2.2); }).then(() => s.destroy());
  }
  /** Un grand coup de plume, tracé d'un bout à l'autre. */
  private trait(z: Zone, f: number): void {
    const groupe = new Container(), cache = new Graphics(), long = z.l * 1.35 * Math.min(f, 1.3), or = f >= 1.45;
    const nom = parmi(["trait0", "trait1"] as Nom[]);
    const fond = this.s.poser(nom, { x: 0, y: 0, taille: long * 1.06, teinte: or ? OR : BLANC, hauteur: 1.4 }), encre = this.s.poser(nom, { x: 0, y: 0, taille: long, teinte: NUIT });
    groupe.addChild(fond, encre, cache);
    groupe.mask = cache;
    groupe.position.set(z.x, z.y);
    groupe.rotation = parmi([-0.55, -0.35, 0.4]);
    this.s.ajouter(groupe, "haut");
    void this.s.anim(520, (u) => {
      const p = Math.min(1, u * 4.2);
      cache.clear().rect(-long * 0.6, -long * 0.6, long * 1.2 * douce(p), long * 1.2).fill(0xffffff);
      groupe.alpha = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
    }).then(() => groupe.destroy({ children: true }));
    this.s.tacher(parmi(JETS), z.x + hasard(-0.3, 0.3) * z.l, z.bas, z.l * 0.8 * f, css(LAVIS), 0.6);
  }
  private foudre(z: Zone, f: number): void {
    void this.s.assombrir(0.62, 60).then(() => this.s.pause(260)).then(() => this.s.assombrir(0, 320));
    const haut = z.bas + 10, tir = (retard: number, dx: number, nom: Nom, large: number) => {
      void this.s.pause(retard + 1).then(() => {
        const l = [0xffc84a, 0xffffff].map((teinte, i) => {
          const s = this.s.poser(nom, { x: z.x + dx, y: 0, taille: 330, teinte, couche: "lumiere" });
          s.anchor.set(0.5, 1); s.position.y = haut; s.scale.set((z.l * large * (1 - i * 0.4)) / 150, haut / 326);
          return s;
        });
        const g = this.s.poser("halo", { x: z.x + dx, y: z.y, taille: z.l * 2 * Math.min(f, 1.3), teinte: 0xe08a1e, couche: "lumiere" });
        void this.s.anim(300, (u) => { const a = u < 0.3 ? 1 : 1 - (u - 0.3) / 0.7; for (const s of l) { s.alpha = a; s.position.x = z.x + dx + Math.sin(u * 40) * 3; } g.alpha = a * 0.4; }).then(() => { l.forEach((s) => s.destroy()); g.destroy(); });
      });
    };
    tir(20, 0, "eclair1", 0.7 * Math.min(f, 1.3));
    tir(150, z.l * 0.22, "eclair0", 0.75 * Math.min(f, 1.3));
    const e = this.s.poser("arc2", { ...z, taille: z.l * 1.25 * Math.min(f, 1.3), teinte: 0xffd27a, couche: "lumiere" });
    void this.s.anim(560, (u) => { e.rotation = Math.floor(u * 6) * 1.3; e.alpha = 0.65 * (1 - u); }).then(() => e.destroy());
    for (let i = this.s.nombre(26 * f); i--;) { const a = hasard(-3.14, 0), v = hasard(150, 560); this.s.grain("etincelle", { x: z.x, y: z.y, taille: hasard(16, 46), teinte: parmi([OR, 0xffe9a0, FLAMME]), couche: "lumiere", vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 700, frein: 1, vie: hasard(0.4, 0.9), vers: 0.2, sol: z.bas + 12 }); }
    const pied = this.s.poser("lueur", { x: z.x, y: haut, taille: z.l * 1.1, teinte: 0xffe9b0, couche: "lumiere" });
    void this.s.anim(420, (u) => { pied.alpha = 1 - u; }).then(() => pied.destroy());
    this.s.tacher("impact", z.x, z.bas, z.l * 1.3, css(NUIT), 0.35, 0.4);
  }
  /** Le trait de fraction : le monstre se sépare en deux, puis se recolle. */
  private async couper(el: HTMLElement, z: Zone, f: number): Promise<void> {
    const svg = el.querySelector<SVGElement>(".sprite svg");
    if (!svg) return;
    const t = await this.texture(brut(svg), 420), n = t.width, y0 = z.y - z.l * 0.52;
    const moitie = (haut: boolean): Sprite => {
      const s = new Sprite(new Texture({ source: t.source, frame: new Rectangle(0, haut ? 0 : n / 2, n, n / 2) }));
      s.scale.set(z.l / n); s.anchor.set(0.5, haut ? 1 : 0); s.position.set(z.x, y0 + z.l / 2);
      this.s.ajouter(s, "monstres");
      return s;
    };
    const a = moitie(true), b = moitie(false), fin = f >= 1.45 ? OR : BLANC;
    const barre = [this.s.poser("trait1", { x: z.x, y: z.y, taille: z.l * 1.95 * Math.min(f, 1.3), teinte: fin, hauteur: 0.75 }), this.s.poser("trait1", { x: z.x, y: z.y, taille: z.l * 1.85 * Math.min(f, 1.3), teinte: ROUGE, hauteur: 0.42 })];
    const k = barre.map((s) => s.scale.x);
    svg.style.visibility = "hidden";
    await this.s.anim(620, (u) => {
      const e = u < 0.2 ? douce(u / 0.2) : u < 0.55 ? 1 : 1 - rebond((u - 0.55) / 0.45);
      a.position.set(z.x + z.l * 0.2 * f * e, y0 + z.l / 2 - z.l * 0.07 * e); a.rotation = 0.12 * e;
      b.position.set(z.x - z.l * 0.16 * f * e, y0 + z.l / 2 + z.l * 0.03 * e); b.rotation = -0.05 * e;
      barre.forEach((s, i) => { s.scale.x = k[i]! * douce(Math.min(1, u * 5)); s.alpha = u < 0.45 ? 1 : Math.max(0, 1 - (u - 0.45) * 4); });
    });
    if (!el.classList.contains("dying")) svg.style.visibility = "";
    [a, b, ...barre].forEach((s) => s.destroy());
  }
  /** Le compas plante sa pointe, trace le cercle et le referme. */
  private cercle(z: Zone, f: number): void {
    const g = new Graphics(), r = z.l * 0.62 * Math.min(1.2, f), couleur = f >= 1.45 ? FLAMME : ROUGE;
    this.s.ajouter(g, "haut");
    void this.texture(svgs["card-compas"] ?? "", 240, true).then((t) => {
      const c = this.s.poser(t, { ...z, taille: z.l * 0.5 });
      return this.s.anim(300, (u) => {
        const w = -1.57 + 6.283 * douce(u);
        g.clear().arc(z.x, z.y, r, -1.57, w).stroke({ width: 13, color: BLANC, cap: "round" }).arc(z.x, z.y, r, -1.57, w).stroke({ width: 7, color: couleur, cap: "round" });
        c.position.set(z.x + Math.cos(w) * r, z.y + Math.sin(w) * r - z.l * 0.2);
        if (Math.random() < this.s.qualite) this.s.grain("etoile5", { x: z.x + Math.cos(w) * r, y: z.y + Math.sin(w) * r, taille: hasard(8, 20), teinte: parmi([OR, couleur]), vx: hasard(-90, 90), vy: hasard(-120, 40), poids: 400, vie: 0.6, vers: 0.2, vrille: 5 });
      }).then(() => { c.destroy(); });
    }).then(() => {
      this.choc(z, 0.75 * f, OR);
      const o = [NUIT, couleur].map((teinte, i) => this.s.poser("anneau", { ...z, taille: r * 2.4, teinte, couche: i ? "haut" : "bas" })), k = o[0]!.scale.x;
      return this.s.anim(360, (u) => { o.forEach((s, i) => { s.scale.set(k * (1 + (0.35 + i * 0.2) * douce(u))); s.alpha = 0.55 * (1 - u); }); g.alpha = 1 - u; }).then(() => { o.forEach((s) => s.destroy()); g.destroy(); });
    });
  }
  private eclabousser(z: Zone, f: number): void {
    // la carte tache souvent deux fois de suite : une seule grande éclaboussure, puis des gouttes
    const t = performance.now(), deja = t - this.derniereTache < 1100;
    this.gouttes(z, (deja ? 8 : 16) * f, NUIT, f * 1.2);
    if (deja) return;
    this.derniereTache = t;
    this.tacheMonstre(z, 0.95 * Math.min(1.25, f), NUIT);
    for (let i = 3; i--;) {
      const c = this.s.poser("coulure", { x: z.x + (i - 1) * z.l * 0.26, y: z.y, taille: z.l * hasard(0.4, 0.7), tour: 1.05, teinte: NUIT }), k = c.scale.y;
      void this.s.anim(700, (u) => { c.scale.x = k * (0.3 + 0.9 * douce(u)); c.y = z.y + z.l * 0.3 * u; c.alpha = Math.min(1, (1 - u) * 2.5); }).then(() => c.destroy());
    }
    for (let i = 2; i--;) this.s.tacher(parmi(JETS), z.x + hasard(-0.6, 0.6) * z.l, z.bas + hasard(-4, 14), z.l * hasard(0.6, 1.1) * f, css(LAVIS), 0.7);
  }
  /** Les coups des monstres : l'encre rouge des corrections. */
  private griffer(z: Zone, degats: number, pare: number): void {
    if (pare > 0) this.bouclier(z, true, degats === 0);
    if (degats <= 0) return;
    const de = this.assaillant, cap = de ? Math.sign(z.x - de.x) || 1 : -1, t = Math.max(z.l, 110) * Math.min(1.6, 0.9 + degats * 0.06), tour = hasard(-0.5, 0.5);
    const l = [this.s.poser("ratures", { ...z, taille: t * 1.05, teinte: BLANC, tour }), this.s.poser("ratures", { ...z, taille: t, teinte: ROUGE, tour })], k = l[1]!.scale.x;
    this.s.arret(45);
    void this.s.anim(480, (u) => l.forEach((s) => { s.scale.set(k * cap * (0.7 + 0.3 * rebond(Math.min(1, u * 4))), k); s.alpha = Math.min(1, (1 - u) * 2); })).then(() => l.forEach((s) => s.destroy()));
    this.gouttes(z, 3 + degats * 0.4, NUIT, 0.7);
    this.secouer(5 + degats * 0.7);
  }
  private bouclier(z: Zone, plein: boolean, choc = false): void {
    const t = Math.max(z.l, 96) * 1.45;
    void this.texture((svgs["ui-bouclier"] ?? "").replace(/currentColor/g, css(VERT)), 260).then((tx) => {
      const b = this.s.poser(tx, { ...z, taille: t * 0.8 }), k = b.scale.x, o = this.s.poser("anneau", { ...z, taille: t, teinte: VERT, couche: "bas" }), ko = o.scale.x;
      void this.s.anim(520, (u) => { b.scale.set(k * (choc ? 1 + 0.25 * Math.sin(u * 9) * (1 - u) : 0.4 + 0.6 * rebond(Math.min(1, u * 2.5)))); b.alpha = Math.min(1, (1 - u) * 2) * 0.92; o.scale.set(ko * (0.6 + 0.8 * douce(u))); o.alpha = 1 - u; }).then(() => { b.destroy(); o.destroy(); });
    });
    if (plein) for (let i = this.s.nombre(12); i--;) { const a = (i / 12) * 6.28, r = t * 0.9; this.s.grain("etoile5", { x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, taille: hasard(12, 22), teinte: parmi([VERT, 0x8fb8de]), vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2, vie: 0.4, vers: 0.3, vrille: 6 }); }
  }
  private monteEtoile(z: Zone, teinte: number, nom: Nom): void {
    this.s.grain(nom, { x: z.x + hasard(-0.5, 0.5) * z.l, y: z.bas, taille: hasard(14, 30), teinte, vx: hasard(-20, 20), vy: hasard(-190, -70), frein: 0.6, vrille: hasard(-3, 3), vie: hasard(0.7, 1.2), vers: 0.3, attente: hasard(0, 0.25) });
  }
  private elan(z: Zone): void {
    const o = this.s.poser("spirale", { ...z, taille: Math.max(z.l, 90) * 1.7, teinte: OR, couche: "bas" });
    void this.s.anim(700, (u) => { o.rotation = u * 7; o.alpha = Math.sin(u * Math.PI); }).then(() => o.destroy());
    for (let i = this.s.nombre(16); i--;) this.monteEtoile(z, parmi([OR, FLAMME]), "etoile");
  }
  private brouillard(z: Zone): void {
    for (let i = this.s.nombre(7); i--;) this.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { x: z.x + hasard(-0.35, 0.35) * z.l, y: z.y + hasard(-0.2, 0.3) * z.l, taille: z.l * hasard(0.4, 0.7), teinte: VIOLET, alpha: 0.6, vx: hasard(-30, 30), vy: hasard(-60, -15), vrille: hasard(-0.8, 0.8), vie: hasard(0.6, 1), vers: 1.5, attente: hasard(0, 0.12) });
  }
  private bulles(z: Zone, teinte: number): void {
    for (let i = this.s.nombre(12); i--;) this.s.grain("halo", { x: z.x + hasard(-0.4, 0.4) * z.l, y: z.bas, taille: hasard(12, 30), teinte, vx: 0, vy: hasard(-160, -60), vie: hasard(0.4, 0.9), vers: 0.4, attente: hasard(0, 0.2) });
  }
  private poussiere(z: Zone): void {
    for (let i = this.s.nombre(6); i--;) this.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { x: z.x + hasard(-0.4, 0.4) * z.l, y: z.bas, taille: z.l * hasard(0.18, 0.32), teinte: 0xc9b98f, alpha: 0.7, couche: "bas", vx: hasard(-110, 110), vy: hasard(-40, -5), frein: 3, vie: 0.6, vers: 1.7 });
  }

  // ── Fins ─────────────────────────────────────────────────────────────────

  /** Le monstre vole en éclats, découpés dans son propre dessin. */
  private async briser(el: HTMLElement, z: Zone): Promise<void> {
    const svg = el.querySelector<SVGElement>(".sprite svg");
    if (!svg) return;
    const t = await this.texture(brut(svg), 420), n = t.width;
    const px = (t.source.resource as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, n, n).data, plein = (x: number, y: number) => px[(Math.min(n - 1, y | 0) * n + Math.min(n - 1, x | 0)) * 4 + 3]! > 90;
    const N = this.s.qualite > 0.6 ? 9 : 6, pas = n / N, noeuds: Point[][] = [];
    for (let j = 0; j <= N; j++) { noeuds.push([]); for (let i = 0; i <= N; i++) noeuds[j]!.push({ x: i % N ? (i + hasard(-0.32, 0.32)) * pas : i * pas, y: j % N ? (j + hasard(-0.32, 0.32)) * pas : j * pas }); }
    const k = z.l / n, ox = z.x - z.l / 2, oy = z.y - z.l * 0.52, eclats: { m: Mesh; dx: number; dy: number }[] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [noeuds[j]![i]!, noeuds[j]![i + 1]!, noeuds[j + 1]![i + 1]!, noeuds[j + 1]![i]!];
      for (const tri of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
        const cx = (tri[0]!.x + tri[1]!.x + tri[2]!.x) / 3, cy = (tri[0]!.y + tri[1]!.y + tri[2]!.y) / 3;
        if (cy > n * 0.9 || ![{ x: cx, y: cy }, ...tri.map((p) => ({ x: (p.x + cx) / 2, y: (p.y + cy) / 2 }))].some((p) => plein(p.x, p.y))) continue; // vide, ou l'ombre au sol
        const m = new Mesh({ geometry: new MeshGeometry({ positions: new Float32Array(tri.flatMap((p) => [p.x - cx, p.y - cy])), uvs: new Float32Array(tri.flatMap((p) => [p.x / n, p.y / n])), indices: new Uint32Array([0, 1, 2]) }), texture: t });
        m.scale.set(k); m.position.set(ox + cx * k, oy + cy * k);
        this.s.ajouter(m, "monstres");
        eclats.push({ m, dx: (cx - n / 2) / n, dy: (cy - n * 0.55) / n });
      }
    }
    svg.style.visibility = "hidden";
    // un frisson, puis tout lâche
    const depart = eclats.map((e) => ({ x: e.m.x, y: e.m.y }));
    this.s.arret(60);
    await this.s.anim(170, (u) => eclats.forEach((e, i) => { const o = depart[i]!; e.m.position.set(o.x + e.dx * z.l * 0.16 * u + hasard(-2, 2), o.y + e.dy * z.l * 0.16 * u + hasard(-2, 2)); }));
    this.choc(z, 1.15, OR);
    for (const e of eclats) this.s.lancer(e.m, { x: 0, y: 0, taille: 0, vx: e.dx * hasard(500, 1050) + hasard(-60, 60), vy: e.dy * hasard(300, 700) - hasard(180, 480), poids: 1250, vrille: hasard(-9, 9), vie: hasard(0.9, 1.5), vers: 0.55, sol: z.bas + hasard(-4, 22) });
    this.gouttes(z, 26, NUIT, 1.5);
    for (let i = 5; i--;) this.s.grain(parmi(["fumee0", "fumee1"] as Nom[]), { x: z.x + hasard(-0.3, 0.3) * z.l, y: z.y + hasard(-0.2, 0.3) * z.l, taille: z.l * 0.6, teinte: 0xc9b98f, alpha: 0.75, couche: "bas", vx: hasard(-120, 120), vy: hasard(-90, 10), frein: 2.5, vie: 0.8, vers: 1.8 });
    this.s.tacher(parmi(JETS), z.x, z.bas, z.l * 1.5, css(LAVIS), 0.7);
    this.secouer(12);
  }
  private fete(): void {
    for (let i = this.s.nombre(90); i--;) { const g = i % 2, v = hasard(500, 1050), a = g ? hasard(-1.35, -0.75) : hasard(-2.4, -1.8); this.s.grain(parmi(["etoile5", "tache0", "tache3", "trait1"] as Nom[]), { x: g ? 0 : innerWidth, y: innerHeight * 0.75, taille: hasard(12, 30), teinte: parmi([OR, ROUGE, VERT, 0x5b7fd0, FLAMME]), vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 900, frein: 0.7, vrille: hasard(-8, 8), vie: hasard(1.2, 2.2), attente: hasard(0, 0.25) }); }
  }
  /** Carte légendaire : la page s'assombrit, la créature surgit. */
  private async legende(art: string): Promise<void> {
    const c = { x: innerWidth / 2, y: innerHeight * 0.52 }, t = Math.min(innerWidth * 0.95, innerHeight * 0.68);
    const tx = await this.texture(svgs[art] ?? "", 640);
    void this.s.assombrir(0.78, 220);
    const cerne = this.s.poser("tache4", { ...c, taille: t * 1.45, teinte: NUIT });
    const lueur = [this.s.poser("halo", { ...c, taille: t * 1.7, teinte: 0x4e49c4, alpha: 0 }), this.s.poser("rayons", { ...c, taille: t * 1.35, teinte: 0x8f86ff, alpha: 0 })];
    const b = this.s.poser(tx, { ...c, taille: t }), k = b.scale.x, kc = cerne.scale.x;
    this.secouer(9);
    for (let i = this.s.nombre(40); i--;) this.s.grain("etincelle", { x: c.x + hasard(-0.6, 0.6) * t, y: c.y + t * 0.6, taille: hasard(16, 44), teinte: parmi([0xb9b2ff, OR, 0xffffff]), couche: "lumiere", vx: hasard(-40, 40), vy: hasard(-420, -120), vie: hasard(0.7, 1.4), vers: 0.2, attente: hasard(0, 0.5) });
    await this.s.anim(1050, (u) => {
      const e = Math.min(1, u * 3.2), s = Math.min(1, (1 - u) * 5);
      b.position.y = c.y + t * 0.55 * (1 - rebond(e)); b.scale.set(k * (0.55 + 0.45 * rebond(e)) * (1 + 0.05 * Math.sin(u * 14))); b.rotation = Math.sin(u * 9) * 0.05; b.alpha = s;
      cerne.scale.set(kc * rebond(e)); cerne.rotation = u * 0.5; cerne.alpha = 0.9 * s;
      lueur[0]!.alpha = 0.7 * e * s; lueur[1]!.alpha = 0.45 * e * s; lueur[1]!.rotation = u * 1.6;
    });
    [b, cerne, ...lueur].forEach((x) => x.destroy());
    void this.s.assombrir(0, 350);
  }

  /** Tremblement court de la page entière, amorti. */
  private secouer(px: number): void {
    const el = document.querySelector<HTMLElement>(".combat");
    if (!el) return;
    el.animate([0, 1, 2, 3, 4, 5].map((i) => ({ transform: i === 5 ? "none" : `translate(${hasard(-1, 1) * px * (1 - i / 5)}px, ${hasard(-1, 1) * px * (1 - i / 5)}px)` })), { duration: 260, easing: "linear" });
  }
}
