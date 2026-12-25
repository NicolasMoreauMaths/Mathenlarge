// Les effets de combat : à chaque évènement raconté par le moteur, ce que
// l'élève voit. Le jeu n'attend que les vols (carte vers sa cible) : le reste
// se joue pendant qu'il continue.

import { Container, Graphics, Mesh, MeshGeometry, Rectangle, Sprite, Texture } from "pixi.js";
import { hote } from "./hote.ts";
import type { CombatEvent, CombatState } from "../../engine/combat.ts";
import type { Content } from "../../content/types.ts";
import { attaque, couleur, mimer, porter } from "./attaques.ts";
import type { Attaque } from "./attaques.ts";
import { BOSS, annonce, entrer, surgir } from "./boss/index.ts";
import type { Boss } from "./boss/commun.ts";
import { couronne, flammes, impact, palier, rang } from "./combo.ts";
import { Decor } from "./decor.ts";
import { ELITES } from "./elites.ts";
import gestes from "./gestes.json";
import { Marques } from "./marques.ts";
import { prouver } from "./maths.ts";
import { MOMENTS, arriver } from "./moments.ts";
import type { Moment } from "./moments.ts";
import { OBJETS, deplier, sortir } from "./objets.ts";
import type { Tenu } from "./objets.ts";
import { lire } from "./preuve.ts";
import type { Preuve, Question } from "./preuve.ts";
import type { Perso } from "./perso.ts";
import { PERSOS } from "./persos/index.ts";
import { relique } from "./reliques.ts";
import { ETATS_DE_STYLE, coupDeStyle, depenser, effacerCarte, etatDeStyle } from "./styles.ts";
import { Scene, douce, hasard, lance, parmi, rebond } from "./scene.ts";
import type { Nom, Point } from "./scene.ts";
import { BLANC, FEUILLE, FLAMME, FUMEES, GOUTTES, GRIS, JETS, NUIT, OR, ROUGE, TACHES, VERT, VIOLET, css } from "./teintes.ts";

type Geste = keyof typeof gestes;
const GESTE = new Map((Object.entries(gestes) as [Geste, string[]][]).flatMap(([g, l]) => l.map((a) => [a, g] as const)));

export type Zone = Point & { l: number; bas: number };
/** Un bout du monstre, sa place de départ et sa direction depuis le centre. */
export type Morceau = { m: Mesh; x: number; y: number; dx: number; dy: number };
export type Carte = { dessin: Sprite | null; pret: Promise<void>; geste: Geste; art: string; force: number; rate: boolean; /** nombre de vols déjà faits */ suite: number; attaque: boolean; /** un Rebond vient de servir */ rebond: boolean; /** ce que la bonne réponse permet de montrer */ preuve: Preuve | null; /** ce que la carte vient de dépenser : gouttes d'encre, points */ verse: number };
/** Une encre foncée est bue par le papier : la tache doit rester pâle, on lit par-dessus. */
const sombre = (c: number): boolean => (c >> 16) + ((c >> 8) & 255) + (c & 255) < 380;
/** Le dessin sans ce que les effets ont pu lui ajouter. */
export const brut = (svg: SVGElement): string => { const c = svg.cloneNode(true) as SVGElement; c.removeAttribute("style"); return c.outerHTML; };
const calme = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
/** Une grande scène déjà vue dans la partie défile plus vite ; un toucher, et elle file. */
const REVUE = 2.1, PASSER = 9;

export class Spectacle {
  /** « Avant / après » de l'essai : coupé, le jeu montre ses effets d'origine. */
  actif = true;
  private carte: Carte | null = null;
  private dessins = new Map<string, Promise<Texture>>();
  private assaillant: Zone | null = null;
  /** l'attaque en cours : qui, comment, et combien de coups ont porté */
  private assaut: { a: Attaque; id: string; el: HTMLElement; z: Zone; i: number } | null = null;
  /** l'objet à usage unique qui agit */
  private tenu: Tenu | null = null;
  /** reliques discrètes déjà montrées dans ce combat */
  private montrees = new Set<string>();
  /** dernière grande éclaboussure : quand, et sur qui */
  private derniereTache = { t: -9999, x: 0 };
  /** monstres dont le dessin est remplacé un instant par des morceaux */
  private caches = new Map<string, number>();
  private marques: Marques;
  private decor: Decor;
  readonly s: Scene;
  perso: Perso = PERSOS.plume!;
  /** bonnes réponses d'affilée */
  serie = 0;
  private combat: CombatState | null = null;
  private preuve: Preuve | null = null;
  /** monstres vaincus dont les morceaux sont déjà tombés */
  private tombes = new Set<string>();
  private partie = "";
  /** grandes scènes déjà vues dans cette partie */
  private vues = new Set<string>();
  private constructor(s: Scene) {
    this.s = s;
    this.decor = new Decor(s);
    this.marques = new Marques(s, async (svg) => (await this.texture(brut(svg), 420)).source.resource as HTMLCanvasElement);
  }
  static async creer(): Promise<Spectacle | null> { const s = await Scene.creer(); return s && new Spectacle(s); }

  get enMarche(): boolean { return this.actif && hote.niveau() !== "aucun" && !calme(); }
  /** Effets légers : peu de particules, pas de tremblement, scènes courtes. */
  get leger(): boolean { return hote.niveau() === "legers"; }
  /** Après chaque affichage. */
  monter(): void {
    const c = document.querySelector<HTMLElement>(".combat"), page = document.documentElement, deck = hote.app.run?.deckId ?? "plume";
    this.perso = PERSOS[deck] ?? PERSOS.plume!;
    page.classList.toggle("avec-spectacle", this.enMarche);
    page.dataset.perso = deck; page.style.setProperty("--aura", css(this.perso.c.vif));
    this.s.plafond = this.leger ? 0.35 : 1;
    const e = hote.app.run?.screen, nouveau = !!c && e?.kind === "combat" && e.combat !== this.combat; // sans page de combat, on est encore à l'accueil
    if (nouveau) { this.combat = e.combat; this.nouveauCombat(); }
    if (hote.app.run && hote.app.run.seed !== this.partie) { this.partie = hote.app.run.seed; this.vues.clear(); }
    this.s.remonter(this.enMarche ? c : null);
    this.decor.monter(this.enMarche ? c : null, !this.leger, this.combat?.turn ?? 1);
    if (this.enMarche) arriver(this);
    if (!c) return;
    if (!this.enMarche) { this.marques.retirer(c); return; }
    if (hote.app.run?.screen.kind === "combat") page.style.setProperty("--elan", String(Math.min(6, hote.app.run.screen.combat.streak)));
    for (const el of c.querySelectorAll<HTMLElement>(".enemy .sprite")) this.preparer(el);
    for (const ref of this.caches.keys()) c.querySelector(`[data-ref="${ref}"]`)?.classList.add("sans-dessin");
    this.marquer();
    page.dataset.combo = String(this.enMarche && this.combat ? rang(this.combat.streak) : 0);
    const premier = nouveau && e.combat.turn <= 1, chef = premier ? e.combat.enemies.find((x) => BOSS[x.id] && x.hp > 0) : null, elite = premier && !chef ? e.combat.enemies.find((x) => ELITES[x.id] && x.hp > 0) : null;
    if (elite) { hote.son("elite.enter", elite.id); void this.grande(`entree-${elite.id}`, () => entrer(this, ELITES[elite.id]!, `e${elite.uid}`, hote.app.content.enemies[elite.id]?.name ?? "", true), 1.7).catch((x: unknown) => console.warn("effet ignoré", x)); }
    if (chef) { hote.son("boss.enter", chef.id); void this.grande(`entree-${chef.id}`, () => entrer(this, BOSS[chef.id]!, `e${chef.uid}`, hote.app.content.enemies[chef.id]?.name ?? "")).catch((x: unknown) => console.warn("effet ignoré", x)); }
  }
  /** Un moment hors du combat (ou entre deux) : une carte prise, une étape choisie, un cadenas ouvert… */
  async moment<K extends Moment>(nom: K, ...a: Parameters<(typeof MOMENTS)[K]> extends [unknown, ...infer R] ? R : never): Promise<void> {
    if (!this.enMarche) return;
    try { await (MOMENTS[nom] as (s: Spectacle, ...x: unknown[]) => Promise<void>)(this, ...a); } catch (e) { console.warn("effet ignoré", e); }
  }
  /** Attend la fin de la grande scène en cours (l'entrée d'un boss). */
  async libre(): Promise<void> { while (this.scenes.size) await Promise.all(this.scenes); }
  private scenes = new Set<Promise<void>>();
  /** La question vient d'être réussie : la carte qui suit montrera la réponse. */
  question(ex: Question | null): void { this.preuve = ex && lire(ex); }
  /** L'id du monstre, d'après sa place dans la page. */
  private quel(el: HTMLElement | null): string { return this.combat?.enemies.find((x) => `e${x.uid}` === el?.dataset.ref)?.id ?? ""; }
  private marquer(): void {
    const c = document.querySelector<HTMLElement>(".combat");
    if (c) this.marques.poser(c, css(PERSOS.encrier!.c.encre), this.perso === PERSOS.gomme);
  }
  nouveauCombat(): void { this.s.essuyer(); this.derniereTache = { t: -9999, x: 0 }; this.poserCarte(); this.assaut = null; this.tenu = null; this.montrees.clear(); this.serie = this.combat?.streak ?? 0; this.caches.clear(); this.tombes.clear(); this.marques.vider(); }
  /** Cache le dessin d'un monstre (même si le jeu réaffiche la page entre-temps), ou le rend. */
  cacher(el: HTMLElement, oui: boolean): void {
    const ref = el.dataset.ref ?? "", n = (this.caches.get(ref) ?? 0) + (oui ? 1 : -1);
    if (n > 0) this.caches.set(ref, n); else this.caches.delete(ref);
    document.querySelector(`.combat [data-ref="${ref}"]`)?.classList.toggle("sans-dessin", n > 0);
  }

  // ── Dessins du jeu, en textures ──────────────────────────────────────────

  private preparer(el: HTMLElement): void {
    const svg = el.querySelector("svg");
    if (el.classList.contains("sprite") && svg) void this.texture(brut(svg), 420);
  }
  texture(svg: string, cote: number, vignette = false): Promise<Texture> {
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
  zone(el: HTMLElement | null): Zone {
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
        this.poserCarte(); this.assaut = null; this.tenu = null;
        const preuve = this.preuve;
        this.preuve = null;
        const main = document.querySelector<HTMLElement>(`.hand [data-uid="${ev.uid}"]`);
        if (def.rarity === "legendary") { this.serie = ev.streak; hote.son("legend.play"); await this.grande(def.id, () => this.perso.legende(this, def.art)); return; }
        const perdue = this.serie, monte = ev.outcome === "correct" && rang(ev.streak) > rang(perdue);
        this.serie = ev.streak;
        document.documentElement.dataset.combo = String(rang(ev.streak));
        const c = this.lever(def.art, main, ev.outcome === "wrong", ev.multiplier, def.type === "attack");
        if (ev.outcome === "wrong") this.perso.faute?.(this, c, perdue);
        if (ev.outcome === "wrong") this.discrete("trefle");
        if (ev.outcome === "none") await this.s.pause(120);
        if (monte) { await c.pret; const haut = rang(ev.streak) > 1; hote.son(haut ? "combo.max" : "combo.up"); if (c.dessin) await palier(this, c.dessin, c.dessin.width, haut); }
        if (preuve && ev.outcome !== "wrong") { if (def.type === "attack") c.preuve = preuve; else await this.prouverCarte(c, preuve); }
        return;
      }
      case "damage": {
        if (ev.target === "player") { const vu = typeof ev.source === "number" && await this.porter(z()); this.griffer(z(), ev.amount, ev.blocked, vu); return; }
        if (this.tenu && ev.source === "player") { const o = this.tenu; await OBJETS[o.id]?.touche?.(this, o, z(), el!); this.secouer(5); return; }
        if (ev.affinity === "weak") this.discrete("encre-rouge", true);
        const c = this.carte;
        if (c && ev.source === "player") { await this.voler(c, z()); const fin = c.preuve && c.suite === 1 ? await this.prouverCible(c.preuve, z(), el!, ev.target as number) : null; this.frapper(c, z(), el!, ev.amount, ev.affinity === "weak", !!fin); void fin?.(); }
        else if (ev.source === "player") { if (this.perso.riposte) await this.perso.riposte(this, z()); else this.choc(z(), 0.8, this.perso.c.vif); }
        else this.suinter(z());
        return;
      }
      case "block":
        if (ev.target === "player" && !this.enAttente) await this.rendre(z());
        this.bouclier(z(), ev.target === "player");
        return;
      case "heal":
        if (ev.target === "player" && !this.enAttente) await this.rendre(z());
        for (let i = this.s.nombre(14); i--;) this.monteEtoile(z(), i % 2 ? FEUILLE : OR, "etoile5");
        return;
      case "status": {
        const def = content.statuses[ev.status];
        if (ev.status === "rebond" && ev.stacks < 0 && this.carte) this.carte.rebond = true;
        if (ev.stacks < 0 && ev.target === "player" && content.statuses[ev.status]?.free_hint) { hote.son("supply.use", "antiseche"); await deplier(this); return; }
        if (ev.stacks <= 0 || !def) return;
        if (this.tenu && ev.target !== "player" && el && OBJETS[this.tenu.id]?.touche) { await OBJETS[this.tenu.id]!.touche!(this, this.tenu, z(), el); if (ev.status === "tache") void this.s.pause(260).then(() => this.marquer()); return; }
        if (this.assaut && ev.target === "player" && !this.assaut.i) await this.porter(z());
        if (ev.target === "player" && !this.tenu && !this.enAttente && def.kind === "buff" && ETATS_DE_STYLE.includes(ev.status)) { await this.rendre(z()); await etatDeStyle(this, ev.status, z()); return; }
        if (ev.target === "player" && this.perso.etat && await this.perso.etat(this, ev.status, z())) return;
        if (this.carte?.dessin && this.carte.suite === 0 && !this.enAttente) await (ev.target === "player" ? this.rendre(z()) : this.voler(this.carte, z()));
        if (def.kind === "debuff") { if (ev.status === "tache") { this.eclabousser(z(), 0.8); void this.s.pause(260).then(() => this.marquer()); } else this.brouillard(z()); }
        else this.elan(z());
        return;
      }
      case "enemy_move": {
        const id = this.quel(el), b = BOSS[id], def = content.enemies[id];
        this.poserCarte(); this.tenu = null; this.assaillant = z(); this.poussiere(z());
        const a = attaque(id, ev.move);
        this.assaut = a && el ? { a, id, el, z: z(), i: 0 } : null;
        if (a?.g === "soi" && el) void mimer(this, a.pose ?? "tremble", z(), el);
        if (b && el && def?.signature === ev.move) { hote.son("boss.special", id); await this.grande(`special-${id}`, () => this.special(b, z(), el, def.moves[ev.move]!.name)); }
        return;
      }
      case "death": {
        const id = this.quel(el), b = BOSS[id];
        if (b && el) { hote.son("boss.fall", id); await this.grande(`fin-${id}`, () => b.mort(this, el, z())); return; }
        if (this.tombes.has(el?.dataset.ref ?? "")) { this.nuage(z(), 0xc9b98f); this.gouttes(z(), 18, 1.2); this.s.tacher(parmi(JETS), z().x, z().bas, z().l * 1.3, css(this.perso.c.lavis), 0.7); await this.s.pause(180); return; }
        await (this.perso.mort ?? ((s, e, zone) => s.briser(e, zone)))(this, el!, z()); return;
      }
      case "replay": await this.perso.rejoue?.(this); return;
      case "take_back": { const def = content.cards[ev.id]; this.poserCarte(); if (def) await this.perso.reprend?.(this, def.art); return; }
      case "supply": this.poserCarte(); this.assaut = null; hote.son("supply.use", ev.id); this.tenu = await sortir(this, ev.id); await OBJETS[ev.id]?.emploi(this, this.tenu, this.heros()); return;
      case "relic": hote.son("relic.trigger", ev.id); await relique(this, ev.id); return;
      case "add_card": if (this.assaut && !this.assaut.i) await this.porter(this.heros()); return;
      case "exhaust": await effacerCarte(this, document.querySelector<HTMLElement>(`.hand [data-uid="${ev.uid}"]`)); return;
      case "spend": if (this.carte) this.carte.verse = ev.amount; await depenser(this, ev.what, ev.amount, this.carte); return;
      case "turn": this.assaut = null; if (ev.turn > 1) { this.discrete("stylo-quatre-couleurs"); this.discrete("cahier-neuf"); } return;
      case "draw": case "energy": if (!this.enAttente) this.poserCarte(); return;
      case "end": this.poserCarte(); if (ev.result === "won") this.fete(); else await this.moment("noyer"); return;
      default: return;
    }
  }

  /** Une relique sans déclencheur : on la montre une fois par combat, quand elle compte (`toujours` : à chaque fois). */
  private discrete(id: string, toujours = false): void {
    if (!this.combat?.relics.includes(id) || (!toujours && this.montrees.has(id))) return;
    this.montrees.add(id); void relique(this, id).catch(() => {});
  }
  /** L'attaque en cours touche le personnage ; `false` : elle n'a pas de geste à elle. */
  private async porter(sur: Zone): Promise<boolean> {
    const k = this.assaut;
    if (!k || k.a.g === "soi") return false;
    const i = k.i++, e = ELITES[k.id];
    if (k.a.g !== "elite") await porter(this, { a: k.a, z: k.z, sur, el: k.el, i, c: couleur(k.a) });
    else if (e) { hote.son("elite.blow", k.id); await this.grande(`coup-${k.id}`, () => e.coup(this, k.z, sur, k.el), 1.5, false); }
    return true;
  }
  /** Le grand coup d'un boss, et son nom au-dessus de la page. */
  private async special(b: Boss, z: Zone, el: HTMLElement, nom: string): Promise<void> {
    const t = annonce(nom, Math.max(8, z.y - z.l * 0.62), b.lueur, true);
    t.style.translate = `${Math.round(z.x - innerWidth / 2)}px`; // au-dessus du boss, pas du milieu de l'écran
    if (!b.muet) { document.body.append(t); void this.s.anim(1150, (u) => { surgir(t, u * 5); if (u > 0.75) t.style.opacity = String((1 - u) * 4); }).then(() => t.remove()); }
    try { await b.special(this, z, this.heros(), el, nom); } finally { t.remove(); }
  }
  /** Une grande scène : en entier la première fois, vite les suivantes. Un toucher ou une touche la fait filer. */
  async grande(nom: string, jouer: () => Promise<void>, revue = REVUE, dire = true): Promise<void> {
    let doigt = false;
    const vue = this.vues.has(nom), passer = (e: Event): void => { e.preventDefault(); e.stopPropagation(); doigt = e.type === "pointerdown"; this.s.vitesse = PASSER; aide.remove(); };
    this.vues.add(nom);
    // le toucher qui passe la scène ne doit rien choisir dessous
    const avaler = (e: Event): void => { e.preventDefault(); e.stopPropagation(); };
    addEventListener("click", avaler, true);
    this.s.vitesse = vue || this.leger ? revue : 1;
    const aide = document.createElement("p");
    aide.className = "passer";
    aide.textContent = hote.app.content.ui.effects.skip;
    if (dire && !vue && !this.leger) document.body.append(aide);
    for (const t of ["pointerdown", "keydown"]) addEventListener(t, passer, true);
    let fini = (): void => {};
    const scene = new Promise<void>((ok) => { fini = ok; });
    this.scenes.add(scene);
    try { await jouer(); } finally {
      this.scenes.delete(scene); fini();
      for (const t of ["pointerdown", "keydown"]) removeEventListener(t, passer, true);
      if (doigt) setTimeout(() => removeEventListener("click", avaler, true), 350); else removeEventListener("click", avaler, true);
      this.s.vitesse = 1;
      aide.remove();
    }
  }
  /** La bonne réponse se voit sur le monstre. Rend la fin de l'effet, à jouer avec le coup. */
  private async prouverCible(q: Preuve, z: Zone, el: HTMLElement, uid: number): Promise<(() => Promise<void>) | null> {
    const svg = el.querySelector<SVGElement>(".sprite svg"), ref = el.dataset.ref ?? "";
    if (!svg) return null;
    const foe = this.combat?.enemies.find((x) => x.uid === uid), reste = !!foe && (foe.hp > 0 || !!BOSS[foe.id]), garde = q.t === "angle";
    const r = Math.max(56, Math.min(z.l * 0.56, innerHeight * 0.2, innerWidth * 0.29)), haut = (document.querySelector(".hud")?.getBoundingClientRect().bottom ?? 0) + r * 1.35;
    let fin: () => Promise<void> = async () => {};
    await this.grande(`preuve-${q.t}`, async () => { const pret = prouver(this, q, brut(svg), { x: z.x, y: Math.max(z.y, haut), r, reste }); if (!garde) this.cacher(el, true); fin = await pret; }, 1.35, false);
    if (!garde && !reste) this.tombes.add(ref);
    return async () => { await fin(); if (!garde && reste) this.cacher(el, false); };
  }
  /** Une carte qui ne frappe pas : la réponse se dessine sur la carte levée. */
  private async prouverCarte(c: Carte, q: Preuve): Promise<void> {
    await c.pret;
    const d = c.dessin;
    if (!d) return;
    const r = Math.max(52, Math.min(82, innerWidth * 0.12)), haut = document.querySelector(".hud")?.getBoundingClientRect().bottom ?? 0;
    d.visible = false;
    await this.grande(`preuve-${q.t}`, async () => { const fin = await prouver(this, q, hote.svgs[c.art] ?? "", { x: Math.max(r * 1.5, d.x), y: Math.max(haut + r * 1.4, d.y), r, reste: true }); void fin(); }, 1.35, false);
    d.visible = true;
  }
  /** Une attaque levée qui n'a pas encore frappé : ce qui arrive au personnage ne la consomme pas. */
  private get enAttente(): boolean { return !!this.carte?.attaque && !this.carte.suite; }

  // ── La carte devient un projectile ───────────────────────────────────────

  private lever(art: string, main: HTMLElement | null, rate: boolean, mult: number, attaque: boolean): Carte {
    const p = this.perso.c, r = main?.getBoundingClientRect(), h = this.heros();
    const de = r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.3 } : h;
    const t = Math.max(84, Math.min(140, innerWidth * 0.2)), a = { x: h.x + h.l * 0.55, y: Math.max(h.y - h.l * 0.75 - t * 0.2, (document.querySelector(".hud")?.getBoundingClientRect().bottom ?? 0) + t * 0.62) };
    const c: Carte = { dessin: null, pret: Promise.resolve(), geste: GESTE.get(art) ?? "frappe", art, force: rate ? 0.6 : Math.min(1.7, Math.max(1, mult)), rate, suite: 0, attaque, rebond: false, preuve: null, verse: 0 };
    this.carte = c;
    c.pret = (async () => {
      const d = c.dessin = this.s.poser(await this.texture(hote.svgs[art] ?? "", 240, true), { ...de, taille: t });
      const k = d.scale.x, or = !rate && mult > 1;
      await this.s.anim(330, (u) => {
        const e = douce(u);
        d.position.set(de.x + (a.x - de.x) * e, de.y + (a.y - de.y) * e - Math.sin(u * Math.PI) * 50);
        d.scale.set(k * (0.6 + 0.55 * rebond(u)));
        d.rotation = (1 - e) * -2.4;
        if (Math.random() < 0.5 * this.s.qualite) this.s.grain(parmi(GOUTTES), { x: d.x, y: d.y, taille: hasard(6, 15), teinte: rate ? GRIS : or ? parmi([p.vif, p.feu, p.encre]) : p.encre, couche: "bas", vx: hasard(-30, 30), vy: hasard(-20, 60), poids: 260, vie: 0.5, vers: 0.2 });
      });
      if (rate) { for (let i = 3; i--;) this.s.grain(parmi(FUMEES), { ...a, taille: t * 0.9, teinte: GRIS, alpha: 0.7, vx: hasard(-40, 40), vy: hasard(-60, -20), vrille: hasard(-1, 1), vie: 0.7, vers: 1.7 }); }
      else if (or) {
        // bonne réponse : l'élan se voit, et grandit avec la série
        const o = this.s.poser("anneau", { ...a, taille: 10, teinte: p.vif, couche: "bas" });
        void this.s.anim(380, (u) => { o.scale.set((t * 2.3 * c.force * douce(u)) / 230); o.alpha = 1 - u; }).then(() => o.destroy());
        for (let i = this.s.nombre(12 * c.force); i--;) { const w = hasard(0, 6.28), v = hasard(120, 300) * c.force; this.s.grain(parmi(["etoile5", "etoile"] as Nom[]), { ...a, taille: hasard(14, 30), teinte: parmi([p.vif, p.feu]), vx: Math.cos(w) * v, vy: Math.sin(w) * v, frein: 3, vrille: hasard(-5, 5), vie: hasard(0.4, 0.8), vers: 0.2 }); }
        this.perso.levee?.(this, c, a.x, a.y, t);
        const n = rang(this.serie);
        if (n) couronne(this, () => (d.destroyed || !d.visible ? null : d), t * 0.72, 2 + n * 2, 1500);
      }
    })();
    return c;
  }
  private async voler(c: Carte, z: Zone): Promise<void> {
    await c.pret;
    if (!c.dessin) return;
    const h = this.heros();
    if (c.suite++) { c.dessin.visible = true; c.dessin.position.set(h.x + h.l * 0.4, h.y - h.l * 0.5); }
    const d = c.dessin, de = { x: d.x, y: d.y }, recul = { x: de.x - (z.x - de.x) * 0.08, y: de.y - (z.y - de.y) * 0.08 }, cap = Math.atan2(z.y - de.y, z.x - de.x), courbe = c.suite % 2 ? -46 : 46;
    if (c.suite === 1) await this.s.anim(90, (u) => { d.position.set(de.x + (recul.x - de.x) * u, de.y + (recul.y - de.y) * u); });
    if (c.rebond && c.suite === 1) {
      // le Rebond : un ricochet sur la ligne du cahier avant de frapper
      const r = { x: (recul.x + z.x) / 2, y: z.bas + 6 };
      await this.s.anim(170, (u) => { const e = lance(u); d.position.set(recul.x + (r.x - recul.x) * u, recul.y + (r.y - recul.y) * e); d.rotation = u * 5; this.trainee(c, d.x, d.y, 1.2); });
      const o = this.s.poser("anneau", { ...r, taille: 150, teinte: this.perso.c.feu, hauteur: 0.35 }), ko = o.scale.x, kh = o.scale.y;
      void this.s.anim(320, (u) => { o.scale.set(ko * (0.3 + douce(u)), kh * (0.3 + douce(u))); o.alpha = 1 - u; }).then(() => o.destroy());
      this.poussiere({ ...z, x: r.x });
      recul.x = r.x; recul.y = r.y; c.force *= 1.15;
    }
    await this.s.anim(c.suite === 1 ? 190 : 130, (u) => {
      const e = lance(u), x = recul.x + (z.x - recul.x) * e, y = recul.y + (z.y - recul.y) * e + Math.sin(e * Math.PI) * courbe;
      d.position.set(x, y);
      d.rotation = c.geste === "compas" || c.geste === "frappe" ? e * 9 : Math.sin(e * 3) * 0.5;
      this.trainee(c, x, y, cap);
    });
    d.visible = false;
  }
  private trainee(c: Carte, x: number, y: number, cap: number): void {
    const p = this.perso.c, teinte = c.rate ? GRIS : c.force >= 1.5 ? p.vif : p.encre;
    if (!c.rate && rang(this.serie) > 1) flammes(this, { x, y }, 1.6, 70, 60);
    if (this.perso.trace && !c.rate) { this.perso.trace(this, c, x, y, cap); return; }
    this.s.grain("trace", { x, y, taille: 90, tour: cap + Math.PI / 2, teinte, alpha: 0.75, couche: "bas", vx: 0, vy: 0, vie: 0.22, vers: 0.5 });
    if (Math.random() < this.s.qualite) this.s.grain(parmi(GOUTTES), { x, y, taille: hasard(6, 16), teinte, couche: "bas", vx: hasard(-60, 60), vy: hasard(-60, 60), poids: 400, vie: 0.45, vers: 0.2 });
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

  private frapper(c: Carte, z: Zone, el: HTMLElement, degats: number, faible: boolean, montre = false): void {
    const f = c.force * (faible ? 1.2 : 1) * Math.min(1.25, 0.85 + degats / 40), p = this.perso.c;
    this.s.arret(c.rate ? 0 : 40 + 45 * (f - 0.8));
    if (c.rate) { this.tacheMonstre(z, 0.55, GRIS); this.gouttes(z, 6, 0.7, GRIS); return; }
    // la réponse a déjà frappé à sa façon : pas de deuxième geste par-dessus
    if (montre) this.choc(z, f * 0.7, p.vif);
    else if (coupDeStyle(this, c.geste, z, f, c.verse)) { /* le coup propre à la carte */ }
    else if (!this.perso.coup?.(this, c, z, el, f)) {
      if (c.geste === "plume") this.trait(z, f);
      else if (c.geste === "eclair") this.foudre(z, f);
      else if (c.geste === "coupe") void this.couper(el, z, f);
      else if (c.geste === "compas") this.cercle(z, f);
      else if (c.geste === "encre") this.eclabousser(z, f * 1.15);
      else this.choc(z, f, p.vif);
    }
    if (montre || c.geste !== "eclair") this.gouttes(z, 16 * f, f);
    if (degats > 0) impact(this, z, rang(this.serie));
    if (faible) this.choc({ ...z, x: z.x + z.l * 0.3, y: z.y - z.l * 0.3 }, 0.55, p.feu);
    this.secouer(3 + 5 * f);
  }
  /** Étoile de bande dessinée : une tache pointue, cernée d'encre. */
  choc(z: Zone, f: number, coeur: number): void {
    const t = z.l * 1.15 * f, tour = hasard(0, 6);
    const l = [this.s.poser("tache5", { ...z, taille: t * 1.18, tour, teinte: this.perso.c.encre }), this.s.poser("tache5", { ...z, taille: t, tour, teinte: coeur }), this.s.poser("tache5", { ...z, taille: t * 0.6, tour: tour + 0.4, teinte: BLANC })];
    this.grossir(l, 340);
  }
  grossir(l: Sprite[], ms: number): void {
    const k = l.map((s) => s.scale.x);
    void this.s.anim(ms, (u) => l.forEach((s, i) => { s.scale.set(k[i]! * (0.3 + 0.7 * rebond(Math.min(1, u * 2.6)))); s.alpha = Math.min(1, (1 - u) * 3); s.rotation += 0.006; })).then(() => l.forEach((s) => s.destroy()));
  }
  /** Ce qui s'envole d'un coup et retombe sur le papier : gouttes, figures ou miettes, selon le personnage. */
  gouttes(z: Zone, n: number, f: number, teinte?: number): void {
    const p = this.perso.c, encre = p.grains[0]!.startsWith("goutte") || teinte !== undefined;
    for (let i = this.s.nombre(n); i--;) {
      const a = hasard(-3.0, -0.1), v = hasard(160, 520) * Math.sqrt(f), t = encre ? hasard(6, 22) : hasard(11, 24), c = teinte ?? parmi(p.teintes);
      this.s.grain(encre ? parmi(GOUTTES) : parmi(p.grains), {
        x: z.x + hasard(-0.2, 0.2) * z.l, y: z.y + hasard(-0.2, 0.2) * z.l, taille: t, teinte: c, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 1150, vrille: hasard(-9, 9), vie: 1.4,
        sol: z.bas + hasard(-6, 26),
        ...(encre ? { auSol: (x: number, y: number) => this.s.tacher(parmi([...GOUTTES, ...TACHES]), x, y, t * hasard(1.3, 2.4), css(sombre(c) ? p.lavis : c), 0.5) } : {}),
      });
    }
  }
  tacheMonstre(z: Zone, f: number, teinte: number): void {
    const s = this.s.poser(parmi(TACHES), { x: z.x + hasard(-0.08, 0.08) * z.l, y: z.y, taille: z.l * f, tour: hasard(0, 6), teinte }), k = s.scale.x, y = s.y;
    void this.s.anim(620, (u) => { s.scale.set(k * rebond(Math.min(1, u * 4))); s.y = y + z.l * 0.16 * u * u; s.alpha = Math.min(1, (1 - u) * 2.2); }).then(() => s.destroy());
  }
  /** Un grand coup de plume, tracé d'un bout à l'autre. */
  trait(z: Zone, f: number, o: { bord?: number; encre?: number; tour?: number; epais?: number } = {}): void {
    const p = this.perso.c, groupe = new Container(), cache = new Graphics(), long = z.l * 1.35 * Math.min(f, 1.3), h = o.epais ?? 1;
    const nom = parmi(["trait0", "trait1"] as Nom[]);
    const fond = this.s.poser(nom, { x: 0, y: 0, taille: long * 1.06, teinte: o.bord ?? BLANC, hauteur: 1.4 * h }), encre = this.s.poser(nom, { x: 0, y: 0, taille: long, teinte: o.encre ?? p.encre, hauteur: h });
    groupe.addChild(fond, encre, cache);
    groupe.mask = cache;
    groupe.position.set(z.x, z.y);
    groupe.rotation = o.tour ?? parmi([-0.55, -0.35, 0.4]);
    this.s.ajouter(groupe, "haut");
    void this.s.anim(520, (u) => {
      const e = Math.min(1, u * 4.2);
      cache.clear().rect(-long * 0.6, -long * 0.6, long * 1.2 * douce(e), long * 1.2).fill(0xffffff);
      groupe.alpha = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
    }).then(() => groupe.destroy({ children: true }));
    this.s.tacher(parmi(JETS), z.x + hasard(-0.3, 0.3) * z.l, z.bas, z.l * 0.8 * f, css(p.lavis), 0.6);
  }
  foudre(z: Zone, f: number, depuis = 0): void {
    void this.s.assombrir(0.62, 60).then(() => this.s.pause(260)).then(() => this.s.assombrir(0, 320));
    const haut = z.bas + 10, tir = (retard: number, dx: number, nom: Nom, large: number) => {
      void this.s.pause(retard + 1).then(() => {
        const l = [0xffc84a, 0xffffff].map((teinte, i) => {
          const s = this.s.poser(nom, { x: z.x + dx, y: 0, taille: 330, teinte, couche: "lumiere" });
          s.anchor.set(0.5, 1); s.position.y = haut; s.scale.set((z.l * large * (1 - i * 0.4)) / 150, (haut - depuis) / 326);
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
    const a = moitie(true), b = moitie(false), fin = f >= 1.45 ? this.perso.c.feu : BLANC, vif = this.perso === PERSOS.plume ? ROUGE : this.perso.c.vif;
    const barre = [this.s.poser("trait1", { x: z.x, y: z.y, taille: z.l * 1.95 * Math.min(f, 1.3), teinte: fin, hauteur: 0.75 }), this.s.poser("trait1", { x: z.x, y: z.y, taille: z.l * 1.85 * Math.min(f, 1.3), teinte: vif, hauteur: 0.42 })];
    const k = barre.map((s) => s.scale.x);
    this.cacher(el, true);
    await this.s.anim(620, (u) => {
      const e = u < 0.2 ? douce(u / 0.2) : u < 0.55 ? 1 : 1 - rebond((u - 0.55) / 0.45);
      a.position.set(z.x + z.l * 0.2 * f * e, y0 + z.l / 2 - z.l * 0.07 * e); a.rotation = 0.12 * e;
      b.position.set(z.x - z.l * 0.16 * f * e, y0 + z.l / 2 + z.l * 0.03 * e); b.rotation = -0.05 * e;
      barre.forEach((s, i) => { s.scale.x = k[i]! * douce(Math.min(1, u * 5)); s.alpha = u < 0.45 ? 1 : Math.max(0, 1 - (u - 0.45) * 4); });
    });
    this.cacher(el, false);
    [a, b, ...barre].forEach((s) => s.destroy());
  }
  /** Le compas plante sa pointe, trace le cercle et le referme. */
  cercle(z: Zone, f: number): void {
    const g = new Graphics(), r = z.l * 0.62 * Math.min(1.2, f), couleur = this.perso === PERSOS.plume ? (f >= 1.45 ? FLAMME : ROUGE) : this.perso.c.vif;
    this.s.ajouter(g, "haut");
    void this.texture(hote.svgs["card-compas"] ?? "", 240, true).then((t) => {
      const c = this.s.poser(t, { ...z, taille: z.l * 0.5 });
      return this.s.anim(300, (u) => {
        const w = -1.57 + 6.283 * douce(u);
        g.clear().arc(z.x, z.y, r, -1.57, w).stroke({ width: 13, color: BLANC, cap: "round" }).arc(z.x, z.y, r, -1.57, w).stroke({ width: 7, color: couleur, cap: "round" });
        c.position.set(z.x + Math.cos(w) * r, z.y + Math.sin(w) * r - z.l * 0.2);
        if (Math.random() < this.s.qualite) this.s.grain("etoile5", { x: z.x + Math.cos(w) * r, y: z.y + Math.sin(w) * r, taille: hasard(8, 20), teinte: parmi([OR, couleur]), vx: hasard(-90, 90), vy: hasard(-120, 40), poids: 400, vie: 0.6, vers: 0.2, vrille: 5 });
      }).then(() => { c.destroy(); });
    }).then(() => {
      this.choc(z, 0.75 * f, this.perso.c.feu);
      const o = [this.perso.c.encre, couleur].map((teinte, i) => this.s.poser("anneau", { ...z, taille: r * 2.4, teinte, couche: i ? "haut" : "bas" })), k = o[0]!.scale.x;
      return this.s.anim(360, (u) => { o.forEach((s, i) => { s.scale.set(k * (1 + (0.35 + i * 0.2) * douce(u))); s.alpha = 0.55 * (1 - u); }); g.alpha = 1 - u; }).then(() => { o.forEach((s) => s.destroy()); g.destroy(); });
    });
  }
  eclabousser(z: Zone, f: number): void {
    // la carte tache souvent deux fois de suite : une seule grande éclaboussure, puis des gouttes
    const p = PERSOS.encrier!.c, t = performance.now(), deja = t - this.derniereTache.t < 1100 && Math.abs(z.x - this.derniereTache.x) < z.l * 0.6;
    this.gouttes(z, (deja ? 8 : 16) * f, f * 1.2, p.encre);
    if (deja) return;
    this.derniereTache = { t, x: z.x };
    this.tacheMonstre(z, 0.95 * Math.min(1.25, f), p.encre);
    this.couler(z, 3, p.encre);
    for (let i = 2; i--;) this.s.tacher(parmi(JETS), z.x + hasard(-0.6, 0.6) * z.l, z.bas + hasard(-4, 14), z.l * hasard(0.6, 1.1) * f, css(p.lavis), 0.7);
  }
  /** Des coulures descendent le long du monstre. */
  couler(z: Zone, n: number, teinte: number): void {
    for (let i = n; i--;) {
      const c = this.s.poser("coulure", { x: z.x + (i - (n - 1) / 2) * z.l * (0.78 / n), y: z.y, taille: z.l * hasard(0.4, 0.7), tour: 1.05, teinte }), k = c.scale.y;
      void this.s.anim(700, (u) => { c.scale.x = k * (0.3 + 0.9 * douce(u)); c.y = z.y + z.l * 0.3 * u; c.alpha = Math.min(1, (1 - u) * 2.5); }).then(() => c.destroy());
    }
  }
  /** L'encre agit au début du tour : elle goutte du monstre et la flaque grandit. */
  private suinter(z: Zone): void {
    const p = PERSOS.encrier!.c;
    this.couler(z, 2, p.encre);
    for (let i = this.s.nombre(10); i--;) { const t = hasard(8, 20); this.s.grain(parmi(GOUTTES), { x: z.x + hasard(-0.38, 0.38) * z.l, y: z.y + hasard(-0.1, 0.25) * z.l, taille: t, teinte: p.encre, vx: hasard(-12, 12), vy: 0, poids: 900, vie: 1.2, attente: hasard(0, 0.3), sol: z.bas + hasard(0, 14), auSol: (x, y) => this.s.tacher(parmi(GOUTTES), x, y, t * 2.2, css(p.lavis), 0.6) }); }
    this.s.tacher(parmi(TACHES), z.x, z.bas + 4, z.l * 0.9, css(p.lavis), 0.5);
  }
  /** Les coups des monstres : l'encre rouge des corrections. */
  private griffer(z: Zone, degats: number, pare: number, vu = false): void {
    if (pare > 0) this.bouclier(z, true, degats === 0);
    if (degats <= 0) return;
    if (vu) { this.gouttes(z, 3 + degats * 0.4, 0.7); this.secouer(5 + degats * 0.7); return; }
    const de = this.assaillant, cap = de ? Math.sign(z.x - de.x) || 1 : -1, t = Math.max(z.l, 110) * Math.min(1.6, 0.9 + degats * 0.06), tour = hasard(-0.5, 0.5);
    const l = [this.s.poser("ratures", { ...z, taille: t * 1.05, teinte: BLANC, tour }), this.s.poser("ratures", { ...z, taille: t, teinte: ROUGE, tour })], k = l[1]!.scale.x;
    this.s.arret(45);
    void this.s.anim(480, (u) => l.forEach((s) => { s.scale.set(k * cap * (0.7 + 0.3 * rebond(Math.min(1, u * 4))), k); s.alpha = Math.min(1, (1 - u) * 2); })).then(() => l.forEach((s) => s.destroy()));
    this.gouttes(z, 3 + degats * 0.4, 0.7);
    this.secouer(5 + degats * 0.7);
  }
  bouclier(z: Zone, plein: boolean, choc = false): void {
    const t = Math.max(z.l, 96) * 1.45;
    void this.texture((hote.svgs["ui-bouclier"] ?? "").replace(/currentColor/g, css(VERT)), 260).then((tx) => {
      const b = this.s.poser(tx, { ...z, taille: t * 0.8 }), k = b.scale.x, o = this.s.poser("anneau", { ...z, taille: t, teinte: VERT, couche: "bas" }), ko = o.scale.x;
      void this.s.anim(520, (u) => { b.scale.set(k * (choc ? 1 + 0.25 * Math.sin(u * 9) * (1 - u) : 0.4 + 0.6 * rebond(Math.min(1, u * 2.5)))); b.alpha = Math.min(1, (1 - u) * 2) * 0.92; o.scale.set(ko * (0.6 + 0.8 * douce(u))); o.alpha = 1 - u; }).then(() => { b.destroy(); o.destroy(); });
    });
    if (plein) this.perso.garde?.(this, z, t);
    if (plein) for (let i = this.s.nombre(12); i--;) { const a = (i / 12) * 6.28, r = t * 0.9; this.s.grain("etoile5", { x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, taille: hasard(12, 22), teinte: parmi([VERT, 0x8fb8de]), vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2, vie: 0.4, vers: 0.3, vrille: 6 }); }
  }
  monteEtoile(z: Zone, teinte: number, nom: Nom): void {
    this.s.grain(nom, { x: z.x + hasard(-0.5, 0.5) * z.l, y: z.bas, taille: hasard(14, 30), teinte, vx: hasard(-20, 20), vy: hasard(-190, -70), frein: 0.6, vrille: hasard(-3, 3), vie: hasard(0.7, 1.2), vers: 0.3, attente: hasard(0, 0.25) });
  }
  monterEnEtoiles(z: Zone): void { for (let i = this.s.nombre(14); i--;) this.monteEtoile(z, parmi([this.perso.c.vif, this.perso.c.feu, OR]), "etoile5"); }
  elan(z: Zone): void {
    const o = this.s.poser("spirale", { ...z, taille: Math.max(z.l, 90) * 1.7, teinte: this.perso.c.vif, couche: "bas" });
    void this.s.anim(700, (u) => { o.rotation = u * 7; o.alpha = Math.sin(u * Math.PI); }).then(() => o.destroy());
    for (let i = this.s.nombre(16); i--;) this.monteEtoile(z, parmi([this.perso.c.vif, this.perso.c.feu]), "etoile");
  }
  private brouillard(z: Zone): void {
    for (let i = this.s.nombre(7); i--;) this.s.grain(parmi(FUMEES), { x: z.x + hasard(-0.35, 0.35) * z.l, y: z.y + hasard(-0.2, 0.3) * z.l, taille: z.l * hasard(0.4, 0.7), teinte: VIOLET, alpha: 0.6, vx: hasard(-30, 30), vy: hasard(-60, -15), vrille: hasard(-0.8, 0.8), vie: hasard(0.6, 1), vers: 1.5, attente: hasard(0, 0.12) });
  }
  poussiere(z: Zone): void {
    for (let i = this.s.nombre(6); i--;) this.s.grain(parmi(FUMEES), { x: z.x + hasard(-0.4, 0.4) * z.l, y: z.bas, taille: z.l * hasard(0.18, 0.32), teinte: 0xc9b98f, alpha: 0.7, couche: "bas", vx: hasard(-110, 110), vy: hasard(-40, -5), frein: 3, vie: 0.6, vers: 1.7 });
  }

  // ── Fins ─────────────────────────────────────────────────────────────────

  /** Découpe le monstre dans son propre dessin ; `triangles` en fractions de sa largeur. Le vrai dessin est caché. */
  async morceaux(el: HTMLElement, z: Zone, triangles: Point[][]): Promise<Morceau[]> {
    const svg = el.querySelector<SVGElement>(".sprite svg");
    if (!svg) return [];
    const t = await this.texture(brut(svg), 420), n = t.width, l: Morceau[] = [];
    const px = (t.source.resource as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, n, n).data, plein = (x: number, y: number) => px[(Math.min(n - 1, (y * n) | 0) * n + Math.min(n - 1, (x * n) | 0)) * 4 + 3]! > 90;
    for (const tri of triangles) {
      const cx = (tri[0]!.x + tri[1]!.x + tri[2]!.x) / 3, cy = (tri[0]!.y + tri[1]!.y + tri[2]!.y) / 3;
      if (cy > 0.9 || ![{ x: cx, y: cy }, ...tri.map((p) => ({ x: (p.x + cx) / 2, y: (p.y + cy) / 2 }))].some((p) => plein(p.x, p.y))) continue; // vide, ou l'ombre au sol
      const m = new Mesh({ geometry: new MeshGeometry({ positions: new Float32Array(tri.flatMap((p) => [(p.x - cx) * z.l, (p.y - cy) * z.l])), uvs: new Float32Array(tri.flatMap((p) => [p.x, p.y])), indices: new Uint32Array([0, 1, 2]) }), texture: t });
      m.position.set(z.x + (cx - 0.5) * z.l, z.y + (cy - 0.52) * z.l);
      this.s.ajouter(m, "monstres");
      l.push({ m, x: m.x, y: m.y, dx: cx - 0.5, dy: cy - 0.55 });
    }
    this.cacher(el, true);
    return l;
  }
  /** Le monstre vole en éclats. */
  async briser(el: HTMLElement, z: Zone): Promise<void> {
    const N = this.s.qualite > 0.6 ? 9 : 6, noeuds: Point[][] = [], tris: Point[][] = [];
    for (let j = 0; j <= N; j++) { noeuds.push([]); for (let i = 0; i <= N; i++) noeuds[j]!.push({ x: (i % N ? i + hasard(-0.32, 0.32) : i) / N, y: (j % N ? j + hasard(-0.32, 0.32) : j) / N }); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [noeuds[j]![i]!, noeuds[j]![i + 1]!, noeuds[j + 1]![i + 1]!, noeuds[j + 1]![i]!];
      tris.push(...((i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]));
    }
    const eclats = await this.morceaux(el, z, tris);
    // un frisson, puis tout lâche
    this.s.arret(60);
    await this.s.anim(170, (u) => eclats.forEach((e) => e.m.position.set(e.x + e.dx * z.l * 0.16 * u + hasard(-2, 2), e.y + e.dy * z.l * 0.16 * u + hasard(-2, 2))));
    this.choc(z, 1.15, this.perso.c.vif);
    for (const e of eclats) this.s.lancer(e.m, { x: 0, y: 0, taille: 0, vx: e.dx * hasard(500, 1050) + hasard(-60, 60), vy: e.dy * hasard(300, 700) - hasard(180, 480), poids: 1250, vrille: hasard(-9, 9), vie: hasard(0.9, 1.5), vers: 0.55, sol: z.bas + hasard(-4, 22) });
    this.gouttes(z, 26, 1.5);
    this.nuage(z, 0xc9b98f);
    this.s.tacher(parmi(JETS), z.x, z.bas, z.l * 1.5, css(this.perso.c.lavis), 0.7);
    this.secouer(12);
  }
  nuage(z: Zone, teinte: number): void {
    for (let i = 5; i--;) this.s.grain(parmi(FUMEES), { x: z.x + hasard(-0.3, 0.3) * z.l, y: z.y + hasard(-0.2, 0.3) * z.l, taille: z.l * 0.6, teinte, alpha: 0.75, couche: "bas", vx: hasard(-120, 120), vy: hasard(-90, 10), frein: 2.5, vie: 0.8, vers: 1.8 });
  }
  private fete(): void {
    for (let i = this.s.nombre(90); i--;) { const g = i % 2, v = hasard(500, 1050), a = g ? hasard(-1.35, -0.75) : hasard(-2.4, -1.8); this.s.grain(parmi(["etoile5", "tache0", "tache3", "trait1"] as Nom[]), { x: g ? 0 : innerWidth, y: innerHeight * 0.75, taille: hasard(12, 30), teinte: parmi([OR, ROUGE, VERT, this.perso.c.vif, this.perso.c.feu]), vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 900, frein: 0.7, vrille: hasard(-8, 8), vie: hasard(1.2, 2.2), attente: hasard(0, 0.25) }); }
  }
  /** Le personnage du joueur. */
  heros(): Zone { return this.zone(document.querySelector("[data-ref=player]")); }

  /** Tremblement court de la page entière, amorti. */
  secouer(px: number): void {
    if (this.leger) return;
    const el = document.querySelector<HTMLElement>(".combat");
    if (!el) return;
    el.animate([0, 1, 2, 3, 4, 5].map((i) => ({ transform: i === 5 ? "none" : `translate(${hasard(-1, 1) * px * (1 - i / 5)}px, ${hasard(-1, 1) * px * (1 - i / 5)}px)` })), { duration: 260, easing: "linear" });
  }
}
