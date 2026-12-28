/** La ville : l'accueil du jeu, la carte des missions et leur récompense. On s'y promène, on relève les bâtiments, on loge les habitants, on réalise leurs projets. */
import type * as T from "three";
import { ROLES } from "../moteur/ville.ts";
import { type P, cle, egal, p } from "../moteur/geo.ts";
import { APPEL, GAZETTE } from "../moteur/gazette.ts";
import { CASSES, MISSIONS, type Mission, QUARTIERS, but, monterPlan } from "../moteur/missions.ts";
import { type Nouveaute, type Partie, type Succes, aDecouvrir, acquis, arrives, avantDe, bonheur, briques, casseDuJour, casser, cleJour, connus, decouvrir, defiDuJour, demandes, enQuete, etages, exploration, gagnee, gens, heureux, monterEnClasse, nouveauxSucces, ouverte, parcoursDe, petits, quartierFini, quartierOuvert, quartiersDe, releves, sansToit, suivante, superieure } from "../moteur/progres.ts";
import { type Batiment, type Habitant, type Modele, type Quete, type Site, type Ville, type Voeu, CATALOGUE, ENVIES, RANGS, SITES, convient, corriger, corrigerQuete, enonce, enonceQuete, libre, lieuxDe, occupe, population, queteDe, rang, repere, siteDe, voeuDe } from "../moteur/ville.ts";
import { SERVICES, type Faute, demandeur, enonceRdv, rendezVous, rendu, service } from "../moteur/memoire.ts";
import type { Etat, Robot } from "../moteur/regles.ts";
import { $, h, icone, riche } from "./dom.ts";
import type { Objet, PlanQ } from "./carte.ts";
import { type Ecrans, type Lieu, genre } from "./ecrans.ts";
import type { ICONES } from "./icones.ts";
import type { Pion } from "./foule.ts";
import { type Monde, attendre } from "./monde.ts";
import type { Sons } from "./sons.ts";
import { axe as tracerAxe, fleche } from "./traces.ts";
import { VERMILLON } from "./palettes.ts";

type Ico = keyof typeof ICONES;
export interface Portes { aller(l: Lieu): void; continuer(m: Mission): void; partir(m: Mission, equipe: Robot[]): void; sauver(): void; aide(): void; reglages(): void }
/** Ce qu'une mission vient de changer. */
export interface Retour { avant: number; etages: number; pourquoi: string; gain: number; succes: Succes[]; ouverts: number[]; equipe: Robot[] }
/** Le dossier des images, vu de la page. */
let dossier = "images/";
/** Un habitant : le portrait de son personnage (atelier/portraits.mjs). */
export function visage(q: Habitant): HTMLElement { return h("span.portrait.habitant", { "aria-hidden": "true", style: `--cl:${q.couleur}33` }, h("img", { src: `${dossier}gens/${q.id}.webp`, alt: "", width: 168, height: 168, draggable: "false" })); }
const S = (n: number, m: string): string => `${n} ${m}${n > 1 ? "s" : ""}`, Maj = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const PART = [0, .48, .74, 1], TETES: Partial<Record<string, number>> = { fontaine: .75, windmill: 2.1, planter: .6, "detail-parasol-a": 1 };
type Mode = "carte" | "quartier" | "site" | "nouvelle" | "voeu" | "quete" | "chantier" | "service";
/** Trois rendez-vous à trouver, pour un habitant qui se perd. */
interface Service { k: Faute; qui: Habitant; w: Voeu; tour: number; rate: boolean; faits: string[]; pion: Pion; gain: number; texte: { dit: string; merci: string }; fin: (() => void) | null }

/** Le tout premier choix de construction : trois modèles, pas dix-sept. */
const PREMIERS = ["tree-large", "light-curved", "maison-a"];
/** Ana et Ina sont deux. */
const va = (q: Habitant, v: "a" | "arrive" | "cherche"): string => (q.id !== "jumelles" ? v : v === "a" ? "ont" : `${v}nt`);
/** Celui par qui une nouveauté arrive. */
const demande0 = (x: Partie): Habitant | null => (sansToit(x)[0] ?? enQuete(x)[0]) || null;

const TOUS = QUARTIERS.map((q) => q.n);
/** La place de chaque quartier sur la carte : ceux de la classe d'abord, autour du premier. */
const ORDRE = (x: Partie): number[] | undefined => (petits(x) ? [1, 8, 7, 4, 5, 6, 3, 2] : x.classe === "4e" && !parcoursDe(x).includes(3) ? [1, 2, 8, 4, 5, 6, 7, 3] : undefined);
export class Cite {
  ouverte = false; private mode: Mode = "carte"; private q = 1; private qui: Habitant | null = null; private site: Site | null = null; private choix: P | null = null; private modele: Modele | null = null; private e: Etat; private occupe = false; private mots: { t: string; ton: "" | "ok" | "non" } | null = null; private visites = new Map<string, Pion>(); private merci = false; private poses = new Map<string, { a: P; m: T.Mesh }>(); private neuf: { m: Mission; r: Retour } | null = null; private caches = new Set<number>(); /** Au retour d'une mission, les habitants passent en premier ; après eux, l'histoire. */ private auxGens = true; private pose1 = false; private rdv: Service | null = null; private tard = false; /** Qui demande, calculé une fois par quartier. */ private qui0: { k: Faute; q: number; h: Habitant | null } | null = null;
  private m: Monde; private s: Sons; private x: Partie; private ec: Ecrans; private a: Portes; private images: string;
  constructor(m: Monde, s: Sons, x: Partie, ec: Ecrans, a: Portes, images: string) { dossier = images;
    this.images = images; this.m = m; this.s = s; this.x = x; this.ec = ec; this.a = a; this.q = suivante(x)?.q ?? 1; this.e = monterPlan({ r: 3, plan: Array.from({ length: 7 }, () => "......."), att: [], objectif: { sorte: "tenir", tours: 9 }, reseau: 1 }, []);
    const c = $("#toile"); let d: { x: number; y: number; o: number; bouge: boolean } | null = null;
    c.addEventListener("pointerdown", (v) => { d = { x: v.clientX, y: v.clientY, o: m.orbite, bouge: false }; });
    c.addEventListener("pointerup", (v) => { const k = d; d = null; if (!k || k.bouge || !this.active()) return; if (this.mode === "carte") { const n = m.quartierSous(v.clientX, v.clientY); if (n) this.visiter(n); return; } const q = m.caseA(v.clientX, v.clientY, false); if (q) this.toucher(q); });
    c.addEventListener("pointermove", (v) => {
      if (!this.active()) return; if (d) { if (Math.hypot(v.clientX - d.x, v.clientY - d.y) > 14) d.bouge = true; if (d.bouge && this.mode === "carte") m.orbite = Math.max(-.7, Math.min(.7, d.o - (v.clientX - d.x) * .004)); return; }
      if (v.pointerType === "touch") return; if (this.mode === "carte") { c.style.cursor = m.quartierSous(v.clientX, v.clientY) ? "pointer" : "grab"; return; } const q = m.caseA(v.clientX, v.clientY, false), pose = this.mode === "voeu" || this.mode === "quete" || this.mode === "chantier" || this.mode === "service"; m.survoler(pose ? q : null, q && libre(this.v, q) ? "#0b8f63" : VERMILLON); c.style.cursor = q ? "pointer" : "";
    });
    c.addEventListener("wheel", (v) => { if (!this.active() || Math.abs(v.deltaY) < 8) return; if (this.mode === "quartier" && v.deltaY > 0 && this.sait("carte")) this.sortir(); else if (this.mode === "carte" && v.deltaY < 0) { const n = m.quartierSous(v.clientX, v.clientY); if (n) this.visiter(n); } }, { passive: true });
    addEventListener("keydown", (v) => { if (!this.active() || this.mode === "carte" || v.key !== "Escape") return; v.preventDefault(); if (this.mode === "nouvelle") void this.suite(); else if (this.mode !== "quartier" || this.sait("carte")) this.retour(); }); addEventListener("resize", () => { if (this.ouverte) this.placer(); });
  }
  private get v(): Ville { return this.x.cite.v[this.q - 1]!; }
  private active(): boolean { return this.ouverte && !this.occupe && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private vu(k: string): boolean { return this.x.cite.vus.includes(k); }
  private sait(k: Nouveaute): boolean { return acquis(this.x, k); }
  private apprend(k: Nouveaute): void { decouvrir(this.x, k); this.a.sauver(); }
  private retenir(k: string): void { if (!this.vu(k)) { this.x.cite.vus.push(k); this.a.sauver(); } }
  private ouvert(n: number): boolean { return quartierOuvert(this.x, n) && !this.caches.has(n); }

  /* ─────────── La maquette ─────────── */
  private planQ(n: number, sauf: { m: string; avant: number } | null = null): PlanQ {
    const x = this.x, v = x.cite.v[n - 1]!, ouvert = this.ouvert(n), objets: Objet[] = [], futurs: P[] = [], foyers: P[] = []; const lieux = lieuxDe(v);
    if (ouvert) { objets.push(...lieux.map((l) => ({ t: l.t, x: l.x, y: l.y }))); foyers.push(lieux[0]!); } else futurs.push(...lieux);
    for (const s of SITES.filter((k) => k.q === n)) { const e = sauf?.m === s.m ? sauf.avant : etages(x, s.m); if (e) { objets.push({ t: s.t, x: s.x, y: s.y, part: PART[e]! }); foyers.push(s); } else futurs.push(s); }
    for (const b of v.b) { objets.push({ t: b.t, x: b.x, y: b.y }); if (b.h) foyers.push(b); } return { ouvert, fini: ouvert && quartierFini(x, n) && !(sauf && !sauf.avant && siteDe(sauf.m).q === n), objets, futurs, foyers };
  }
  private refaire(onde: P | null = null, sauf: { m: string; avant: number } | null = null): void { this.m.carte.dessiner(this.q, this.planQ(this.q, sauf), onde); }
  private installer(sauf: { m: string; avant: number } | null = null): void {
    this.ouverte = true; this.poses.clear(); document.body.removeAttribute("data-nuit"); this.m.installerVille(new Date().getHours() >= 18 ? "soir" : "matin", TOUS.map((n) => this.planQ(n, sauf)), ORDRE(this.x), TOUS.filter((n) => quartierOuvert(this.x, n) && SITES.some((s) => s.q === n && etages(this.x, s.m) > 0))); this.m.carte.bateau = [2, 7, 8].some((n) => this.ouvert(n)); this.m.carte.ligne = gagnee(this.x, "1-8") || quartierFini(this.x, 7); this.peupler();
  }
  /** On revient toujours dans le quartier où on en était, jamais devant toute la ville. */
  ouvrir(n = this.q): void { this.caches.clear(); this.q = this.sait("carte") ? n : 1; this.installer(); this.qui = null; this.site = null; this.mots = null; this.neuf = null; this.mode = "quartier"; this.maj(); this.vue(true); void this.rang(); }
  /** Le quartier, ou seulement le bout de quartier dont on s'occupe tant qu'on débute. */
  private vue(net = false): void {
    this.m.vueVille(this.q, false, net); const o = this.sait("choix") ? null : this.ou(); if (o) this.m.regarde(o, innerWidth < innerHeight ? 13 : 12, .72, .1, .3); if (net) this.m.cadrer(true);
  }
  private ou(): P | null {
    const k = aDecouvrir(this.x), q = k === "habitants" ? demande0(this.x) : null, pi = q && this.visites.get(q.id); if (pi) { const [a, z] = this.m.carte.relatif(this.q, pi.x, pi.z); return p(a, -z + 1); } if (k) return p(0, 0); const s = suivante(this.x); return s && s.q === this.q ? p(siteDe(s.id).x * .8, siteDe(s.id).y * .8) : null;
  }
  fermer(): void { this.ouverte = false; this.occupe = false; this.m.survoler(null); $("#ecran").classList.remove("ville"); document.querySelectorAll(".repere,.pancarte").forEach((e) => e.remove()); }
  /** Les gens se promènent le long des cases, chacun dans son quartier. */
  private peupler(): void {
    const f = this.m.foule, c = this.m.carte, x = this.x, bord = 3.5; f.vider(); this.visites.clear(); f.choisir = (q) => { const n = Number(q.lieu); if (!n) return null; const [a, b] = c.relatif(n, q.x, q.z), l = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([i, j]) => [a + i, b + j] as const).filter(([i, j]) => Math.abs(i) <= bord && Math.abs(j) <= bord); const k = l[Math.floor(Math.random() * l.length)]!; return [c.absolu(n, k[0], k[1])]; };
    for (const n of TOUS) { if (!this.ouvert(n)) continue; const g = population(x.cite.v[n - 1]!) + SITES.filter((s) => s.q === n).reduce((t, s) => t + s.gens * etages(x, s.m), 0), k = Math.min(30, 1 + Math.round(g * .6)); for (let i = 0; i < k; i++) c.pion(n, Math.floor(Math.random() * 8) - 3.5, Math.floor(Math.random() * 8) - 3.5, String(n)); }
    const v = aDecouvrir(x) === "habitants" ? demande0(x) : null; for (const q of v ? [v] : demandes(x).toit) if (this.ouvert(q.q)) this.accueillir(q);
  }
  private accueillir(q: Habitant): Pion { const i = [...this.visites.keys()].filter((k) => arrives(this.x).find((h) => h.id === k)?.q === q.q).length, pi = this.m.carte.pion(q.q, [0, -2, 2, -.5][i % 4]!, i % 4 === 3 ? 1.5 : 3.55, `v-${q.id}`, q.couleur, 1.9, ROLES[q.id]); this.visites.set(q.id, pi); return pi; }

  /* ─────────── Se déplacer ─────────── */
  private aller(mode: Mode, n = this.q): void { this.nettoyer(); this.mode = mode; this.q = n; this.mots = null; this.choix = null; this.maj(); }
  private nettoyer(): void { this.m.nettoyerTraces(); this.m.effacer(); this.m.survoler(null); this.m.graduer(false); for (const k of this.poses.values()) this.m.carte.oter(this.q, k.m); this.poses.clear(); }
  visiter(n: number): void { if (!this.ouvert(n)) { this.s.fx("refus"); const l = quartiersDe(this.x), i = l.indexOf(n), s = /^Les /.test(QUARTIERS[n - 1]!.nom); this.ec.toast(i > 0 ? `${QUARTIERS[n - 1]!.nom} ${s ? "sont encore effacés" : "est encore effacé"}. Libère d'abord : ${QUARTIERS[l[i - 1]! - 1]!.nom}.` : `${QUARTIERS[n - 1]!.nom} ${s ? "attendront" : "attendra"} la ${QUARTIERS[n - 1]!.niveau} : il te faudra d'autres robots.`, "verrou"); return; } this.s.fx("ouvre"); this.aller("quartier", n); this.vue(); }
  private sortir(): void { this.s.fx("ferme"); this.aller("carte"); this.m.vueVille(0); }
  private retour(): void { if (this.mode === "quartier") { this.sortir(); return; } this.s.fx("ferme"); if (this.rdv) { const f = this.rdv.fin; this.m.carte.retirer("rdv"); this.rdv = null; this.occupe = false; if (f) { this.fermer(); f(); return; } } this.qui = null; this.site = null; this.modele = null; this.merci = false; this.pose1 = false; this.aller("quartier"); this.vue(); }
  private viserSite(s: Site): void { if (this.q !== s.q || this.mode === "carte") { this.nettoyer(); this.q = s.q; this.m.vueVille(s.q); } this.site = s; this.mode = "site"; this.mots = null; this.s.fx("ouvre"); this.maj(); this.m.regarde(p(s.x, s.y), 15, .68, .12, .5); }

  /* ─────────── Panneaux ─────────── */
  private b(classe: string, clic: () => void, ...c: Parameters<typeof h>[2][]): HTMLButtonElement { return h(`button${classe ? `.${classe}` : ""}`, { type: "button", onclick: () => { this.s.fx("clic"); clic(); } }, ...c) as HTMLButtonElement; }
  maj(): void {
    if (!this.ouverte) return; this.m.carte.isoler(this.mode === "carte" || this.sait("carte") ? 0 : this.q); const z = $("#ecran"); z.hidden = false; z.className = `ville m-${this.mode}`; document.querySelectorAll(".repere,.pancarte").forEach((e) => e.remove()); const f = { carte: this.vueCarte, quartier: this.vueQuartier, site: this.fiche, nouvelle: this.nouvelle, voeu: this.voeu, quete: this.quete, chantier: this.chantier, service: this.vueService }[this.mode]; z.replaceChildren(...f.call(this).filter((e): e is HTMLElement => !!e)); this.placer(); this.dessins();
  }
  private placer(): void { const b = $(".pied-ville")?.getBoundingClientRect(), t = $(".tete-ville")?.getBoundingClientRect(); if (!b || !t) return; const cote = b.left > innerWidth * .4; this.m.placer(cote ? { h: t.bottom, b: 0, g: 0, d: innerWidth - b.left } : { h: t.bottom, b: innerHeight - b.top, g: 0, d: 0 }); }
  /** Un compteur n'apparaît que lorsqu'on sait ce qu'il compte. */
  private compteurs(): HTMLElement[] {
    const x = this.x, n = gens(x), r = rang(n), k = bonheur(x), l: HTMLElement[] = []; if (this.sait("habitants")) l.push(h("span.compteur.gens", { title: RANGS[r + 1] ? `${Maj(RANGS[r + 1]![1])} à ${RANGS[r + 1]![0]} habitants` : "Habitants" }, icone("gens"), h("b", {}, String(n)), h("small", {}, `habitant${n > 1 ? "s" : ""}`)));
    if (this.sait("projets")) l.push(h("span.compteur.bonheur", { title: "Bonheur des habitants : un toit et un projet réalisé pour chacun", "aria-label": `Bonheur : ${k} %` }, icone("vie"), h("i.jauge-b", {}, h("i", { style: `width:${k}%` })), h("b", {}, `${k} %`))); if (this.sait("briques")) l.push(h("span.compteur.briques", { title: "Briques à dépenser" }, icone("brique"), h("b", {}, String(briques(x))), h("small", {}, "briques"))); return l;
  }
  private entete(...g: (HTMLElement | null)[]): HTMLElement { return h("header.tete-ville", {}, ...g, ...this.compteurs(), h("div.fin", {}, this.b("rond.avec.b-menu", () => this.menu(), icone("menu"), h("span", {}, "Menu")))); }
  /** Le menu ne contient que ce que l'élève a déjà rencontré. */
  private menu(): void {
    const x = this.x, d = new Date(), l: Parameters<Ecrans["menu"]>[0] = []; if (this.sait("garage")) l.push({ i: "garage", nom: "Garage", sous: "Équiper les robots", clic: () => this.a.aller({ t: "garage" }) }); if (this.sait("jour") && (casseDuJour(x, d) || defiDuJour(x, d))) l.push({ i: "calendrier", nom: "Coup du jour", sous: x.jours[cleJour(d)] ? "Réussi aujourd'hui" : "À faire aujourd'hui", clic: () => this.a.aller({ t: "jour" }) });
    if (this.sait("nuit") && !petits(this.x)) l.push({ i: "lune", nom: "Nuit blanche", sous: x.nuit.record ? `Record : ${x.nuit.record}` : "Tenir le plus longtemps possible", clic: () => this.a.aller({ t: "nuit" }) }); if (x.succes.length) l.push({ i: "trophee", nom: "Succès", sous: `${x.succes.length} obtenu${x.succes.length > 1 ? "s" : ""}`, clic: () => this.a.aller({ t: "succes" }) }); const sv = this.demandeService(); if (sv) l.push({ i: "gens", nom: "Un service", sous: `${sv.qui.nom} a besoin de toi`, clic: () => this.servir(sv.k, sv.qui, sv.texte) }); const sup = superieure(x); if (sup) l.push({ i: "etoile", nom: `Passer au niveau ${sup}`, sous: `Tu as fini l'histoire de ${x.classe}`, clic: () => void this.monter() }); void this.ec.menu([...l, { i: "aide", nom: "Aide", sous: "Règles et leçons", clic: () => this.a.aide() }, { i: "reglages", nom: "Réglages", sous: "Son, image, classe", clic: () => this.a.reglages() }]);
  }
  private jouer(m: Mission): void { this.a.continuer(m); }
  /** La carte de quête : qui parle, ce qu'il propose, et un seul gros bouton. */
  private quetes(o: { qui: HTMLElement; neuf?: string | undefined; titre: string; t: string; i: Ico; bouton: string; clic: () => void; plus?: (HTMLElement | null)[] }): HTMLElement { return h("div.pied-ville.fiche-v.appel", {}, h("div.qui", {}, o.qui, h("div", {}, o.neuf ? h("em.neuf", {}, o.neuf) : null, h("b", {}, o.titre), h("p", {}, ...riche(o.t)))), h("div.boutons", {}, this.b("principal", o.clic, icone(o.i), o.bouton), ...(o.plus ?? []))); }
  /** L'histoire de sa classe est finie : le niveau d'après est proposé, jamais imposé. */
  private promotion(): HTMLElement | null {
    const x = this.x, n = superieure(x); if (!n) return null; const ou = { "5e": "au Moulin", "4e": "au Canal", "3e": "au Grand Chantier", "6e": "" }[n];
    return this.quetes({ qui: this.ec.portrait("miro"), neuf: `Histoire de ${x.classe} terminée !`, titre: `Passer au niveau ${n} ?`, t: `Un **nouveau robot** t'attend ${ou}. Ta ville et tes briques restent à toi.`, i: "etoile", bouton: `Passer au niveau ${n}`, clic: () => void this.monter(), plus: this.vu(`niveau-${n}`) ? [] : [this.b("", () => { this.retenir(`niveau-${n}`); this.a.sauver(); this.ec.toast("D'accord. Tu le retrouveras dans le menu.", "carte"); this.maj(); }, "Plus tard")] });
  }
  private async monter(): Promise<void> {
    const x = this.x, avant = TOUS.filter((n) => quartierOuvert(x, n)); monterEnClasse(x); this.a.sauver(); this.s.fx("gagne"); this.caches = new Set(TOUS.filter((n) => quartierOuvert(x, n) && !avant.includes(n))); this.installer(null); this.m.confettis(90); this.ec.toast(`Te voilà au niveau ${x.classe} !`, "etoile"); await this.suite();
  }
  /** Une nouveauté : on l'annonce, on l'essaie tout de suite, et elle reste. */
  private annonce(k: Nouveaute): HTMLElement | null {
    const x = this.x, miro = this.ec.portrait("miro"), q = k === "projets" ? enQuete(x)[0] ?? null : demande0(x), va = (l: Lieu, n: Nouveaute): void => { this.apprend(n); this.a.aller(l); }, tard = (n: Nouveaute): HTMLElement => this.b("", () => { this.apprend(n); this.ec.toast("D'accord. Tu le retrouveras dans le menu.", "carte"); this.maj(); }, "Plus tard");
    switch (k) {
      case "habitants": return q && this.quetes({ qui: visage(q), neuf: "Nouveau : les habitants", titre: `${q.nom} arrive en ville`, t: `Des bâtiments se relèvent, alors les gens reviennent. ${q.nom} cherche une **maison** sur la place.`, i: "gens", bouton: `Aider ${q.nom}`, clic: () => this.demander(q) });
      case "briques": return this.quetes({ qui: miro, neuf: "Nouveau : construire", titre: `${S(briques(x), "brique")} pour toi`, t: "On les a ramassées dans les décombres. Avec ça, tu peux **construire ce que tu veux** sur la place.", i: "brique", bouton: "Construire", clic: () => this.batirIci(this.q) });
      case "projets": return q && this.quetes({ qui: visage(q), neuf: "Nouveau : les projets", titre: `${q.nom} a une idée`, t: `${q.nom} aime sa maison. Maintenant, elle voudrait **embellir la place**, et elle a besoin de toi.`, i: "vie", bouton: "Voir son projet", clic: () => this.demander(q) });
      case "choix": return this.quetes({ qui: miro, neuf: "Nouveau : à toi de choisir", titre: "Tu connais le métier", t: "En **rouge**, la suite de l'histoire. En **bleu**, d'autres bâtiments à relever, quand tu en as envie.", i: "valider", bouton: "Compris", clic: () => { this.apprend("choix"); this.maj(); this.vue(); } });
      case "carte": return this.quetes({ qui: miro, neuf: "La place est libre !", titre: "Et derrière la place ?", t: "Plan A a effacé **toute la ville**, pas seulement ici. Viens voir de plus haut.", i: "carte", bouton: "Voir la ville", clic: () => this.sortir() });
      case "garage": return this.quetes({ qui: miro, neuf: "Nouveau : le garage", titre: "Tes robots peuvent progresser", t: "Avec des briques, on branche un **module** sur un robot : il saute plus loin, il vise plus loin…", i: "garage", bouton: "Ouvrir le garage", clic: () => va({ t: "garage" }, "garage"), plus: [tard("garage")] });
      case "jour": return this.quetes({ qui: miro, neuf: "Nouveau : le coup du jour", titre: "Un casse-tête par jour", t: "Un seul tour pour réussir. C'est **le même pour toute la classe**, et il change chaque jour.", i: "calendrier", bouton: "Voir celui du jour", clic: () => va({ t: "jour" }, "jour"), plus: [tard("jour")] });
      case "nuit": return this.quetes({ qui: miro, neuf: "Nouveau : la Nuit blanche", titre: "Combien de temps tiendras-tu ?", t: "La nuit, les machines reviennent, de plus en plus nombreuses. Tiens **le plus de quartiers possible**.", i: "lune", bouton: "Voir", clic: () => va({ t: "nuit" }, "nuit"), plus: [tard("nuit")] });
    }
  }
  /** Une seule quête à la fois : les habitants au retour d'une mission, l'histoire ensuite. */
  private prochain(): HTMLElement {
    const x = this.x, n = this.q, d = demandes(x), ici = (l: Habitant[]): Habitant | undefined => l.find((q) => q.q === n), t = ici(d.toit), k = ici(d.projet), s = suivante(x), plus = this.sait("briques") ? [this.b("", () => this.batirIci(n), icone("brique"), "Construire")] : []; const chez = (q: Habitant, toit: boolean): HTMLElement => this.quetes({ qui: visage(q), titre: toit ? `${q.nom} ${va(q, "cherche")} une maison` : `${q.nom} ${va(q, "a")} un projet`, t: toit ? q.dit : ENVIES[q.id]!.dit, i: toit ? "immeuble" : "vie", bouton: toit ? `Loger ${q.nom}` : "Voir son projet", clic: () => this.demander(q), plus });
    const sup = superieure(x); if (sup && !this.vu(`niveau-${sup}`)) return this.promotion()!;
    const sv = this.demandeService(); if (sv && !this.tard) return this.quetes({ qui: visage(sv.qui), neuf: "Un service", titre: `${sv.qui.nom} a besoin de toi`, t: sv.texte.dit, i: "gens", bouton: "Rendre service", clic: () => this.servir(sv.k, sv.qui, sv.texte), plus: [this.b("", () => { this.tard = true; this.ec.toast("D'accord. Tu le retrouveras dans le menu.", "carte"); this.maj(); }, "Plus tard")] });
    if (this.auxGens && (t || k)) return chez((t ?? k)!, !!t);
    if (s && s.q === n) { const a = APPEL[s.id], v = a?.qui ?? "miro"; return this.quetes({ qui: this.ec.portrait(v), neuf: a?.neuf, titre: `Relever ${siteDe(s.id).nom}`, t: a?.t ?? but(s), i: "jouer", bouton: "C'est parti", clic: () => this.jouer(s), plus }); }
    if (t || k) return chez((t ?? k)!, !!t); const miro = this.ec.portrait(connus(x).at(-1) ?? "miro"), l = exploration(x, n)[0];
    if (s) return this.quetes({ qui: miro, titre: QUARTIERS[s.q - 1]!.nom, t: "L'histoire continue **là-bas**.", i: "suite", bouton: "Y aller", clic: () => this.visiter(s.q), plus });
    if (l) return this.quetes({ qui: miro, titre: `Relever ${siteDe(l.id).nom}`, t: but(l), i: "jouer", bouton: "C'est parti", clic: () => this.jouer(l), plus });
    const bas = MISSIONS.find((m) => m.q === n && gagnee(x, m.id) && etages(x, m.id) < 3); if (bas) return this.quetes({ qui: miro, titre: `Finir ${siteDe(bas.id).nom}`, t: `Il manque ${S(3 - etages(x, bas.id), "étage")}. Rejoue la mission sans rien perdre.`, i: "jouer", bouton: "Rejouer", clic: () => this.jouer(bas), plus });
    return this.quetes({ qui: miro, titre: "Tout est relevé", t: "Le quartier est à toi. Construis ce que tu veux.", i: "brique", bouton: "Construire", clic: () => this.batirIci(n) });
  }
  private vueCarte(): (HTMLElement | null)[] {
    const x = this.x, s = suivante(x), vus = TOUS.filter((n) => this.ouvert(n)), d = demandes(x);
    for (const n of vus) { const Q = QUARTIERS[n - 1]!, tot = SITES.filter((k) => k.q === n).length, f = releves(x, n), dem = [...d.toit, ...d.projet].filter((q) => q.q === n).length, b = h(`button.pancarte${s?.q === n ? ".ici" : ""}`, { type: "button", onclick: () => this.entrer(n) }, h("span", {}, h("b", {}, Q.nom), h("i.barre", { "aria-label": `${f} bâtiments sur ${tot}` }, h("i", { style: `width:${f / tot * 100}%` }))), dem ? h("em", { "aria-label": `${S(dem, "demande")}` }, String(dem)) : null); $("#reperes").append(b); this.m.suivre(b, () => this.m.carte.point(n, innerWidth < innerHeight ? p(3.9, 0) : p(0, -3.9), .1)); }
    const va = s?.q ?? this.q, Q = QUARTIERS[va - 1]!, sup = superieure(x); if (this.occupe) return [this.entete()]; if (sup && !this.vu(`niveau-${sup}`)) return [this.entete(h("h1", {}, "Ta ville")), this.promotion()]; return [this.entete(h("h1", {}, "Ta ville")), this.quetes({ qui: this.ec.portrait(connus(x).at(-1) ?? "miro"), neuf: this.sait("carte") ? undefined : "Nouveau : toute la ville", titre: Q.nom, t: this.sait("carte") ? "C'est là que l'histoire continue." : `Il y a ${x.classe === "3e" ? "**six quartiers**" : "d'autres quartiers"} à relever. Le premier est à nous. Le chemin est libre vers le suivant : ${Q.nom.replace(/^L/, "l")}.`, i: "suite", bouton: "Y aller", clic: () => this.entrer(va) })];
  }
  private entrer(n: number): void { if (!this.sait("carte")) this.apprend("carte"); this.visiter(n); }
  private epingle(classe: string, ou: () => T.Vector3 | null, nom: string, clic: () => void, ...c: Parameters<typeof h>[2][]): void { const b = this.b(`repere${classe}`, clic, ...c); b.setAttribute("aria-label", nom); b.title = nom; $("#reperes").append(b); this.m.suivre(b, ou); }
  private vueQuartier(): (HTMLElement | null)[] {
    const x = this.x, n = this.q, c = this.m.carte, s = suivante(x), Q = QUARTIERS[n - 1]!, d = new Date(), nv = aDecouvrir(x), libre = this.sait("choix"), an = nv && this.annonce(nv); const tot = SITES.filter((k) => k.q === n).length, f = releves(x, n), titre = h("h1", {}, Q.nom, libre ? h("small", {}, `${f}/${tot}`) : null), haut = this.sait("carte") ? this.b("rond.avec", () => this.sortir(), icone("carte"), h("span", {}, "Ville")) : null;
    const gens1 = (q: Habitant): void => { const pi = this.visites.get(q.id), b = this.v.b.find((k) => k.h === q.id); if (pi) this.epingle(".perso", () => { const [a, z] = c.relatif(n, pi.x, pi.z); return c.point(n, p(a, -z), .6); }, `${q.nom} ${va(q, "cherche")} une maison`, () => this.demander(q), visage(q), h("em", {}, "!")); else if (b && this.v.hab[q.id] === 1) this.epingle(".perso", () => c.point(n, b, 1.05), `${q.nom} ${va(q, "a")} un projet`, () => this.demander(q), visage(q), h("em", {}, "!")); };
    // Une nouveauté : rien d'autre à l'écran que ce dont elle parle
    if (an) { const q = nv === "projets" ? enQuete(x)[0] : nv === "habitants" ? demande0(x) : null; if (q && q.q === n) gens1(q); return [this.entete(titre), an]; }
    const site = (k: Site, classe: string, i: Ico): void => { this.epingle(classe, () => c.point(n, k, etages(x, k.m) ? 1.1 : .15), Maj(k.nom), () => (classe === ".histoire" ? this.jouer(MISSIONS.find((m) => m.id === k.m)!) : this.viserSite(k)), icone(i)); };
    if (s?.q === n) site(siteDe(s.id), ".histoire", "jouer"); if (!libre) { const t = this.auxGens ? demandes(x).toit[0] : undefined; if (t && t.q === n) gens1(t); return [this.entete(haut, titre), this.prochain()]; }
    for (const m of exploration(x, n).slice(0, 2)) site(siteDe(m.id), ".libre", "brique"); if (quartierFini(x, n)) for (const k of SITES.filter((i) => i.q === n)) { const e = etages(x, k.m); if (e && e < 3) this.epingle(".reste", () => c.point(n, k, 1.1), `${Maj(k.nom)} : il manque ${S(3 - e, "étage")}`, () => this.viserSite(k), `${e}/3`); }
    const g = demandes(x); for (const q of [...g.toit, ...g.projet].filter((k) => k.q === n).slice(0, 1)) gens1(q);
    const lieu = (id: string, i: Ico, nom: string, clic: () => void, neuf = false): void => { const l = lieuxDe(this.v).find((k) => k.id === id); if (l) this.epingle(`.lieu-p${neuf ? ".neuf" : ""}`, () => c.point(n, l, 1.15), nom, clic, icone(i), h("span", {}, nom)); }; if (this.sait("garage")) lieu("garage", "garage", "Garage", () => this.a.aller({ t: "garage" })); if (this.sait("jour") && (casseDuJour(x, d) || defiDuJour(x, d))) lieu("kiosque", "calendrier", "Coup du jour", () => this.a.aller({ t: "jour" }), !x.jours[cleJour(d)]); if (this.sait("nuit") && !petits(this.x)) lieu("horloge", "lune", "Nuit blanche", () => this.a.aller({ t: "nuit" }));
    return [this.entete(haut, titre), this.prochain()];
  }
  private haut(titre: string): HTMLElement { return h("header.tete-ville", {}, this.b("rond.avec", () => this.retour(), icone("retour"), h("span", {}, "Retour")), h("h1", {}, titre)); }
  private etagesVus(e: number): HTMLElement { return h("span.etages", { "aria-label": `${e} étage${e > 1 ? "s" : ""} sur 3` }, ...[2, 1, 0].map((i) => h(i < e ? "i.on" : "i"))); }
  /** Un chantier : ce qu'il y avait là, et la mission à jouer. */
  private fiche(): (HTMLElement | null)[] {
    const x = this.x, s = this.site!, m = MISSIONS.find((k) => k.id === s.m)!, e = etages(x, s.m), o = ouverte(x, m.id), g = genre(m), av = avantDe(m), r = m.robots ?? (m.casse ? CASSES.missions[m.casse]!.robots.map((k) => k[0]) : []); const attend = !av || gagnee(x, av) ? "Il te manque encore un robot pour ce chantier. L'histoire va te le donner." : `Relève d'abord ${siteDe(av).nom}.`;
    return [this.haut(Maj(s.nom)), h("div.pied-ville.fiche-v", {}, h("div.qui", {}, e ? this.etagesVus(e) : h("i.gros", {}, icone(o ? g[0] : "verrou")), h("div", {}, h("small", {}, g[1]), h("b", {}, m.nom))), h("p.enonce", {}, ...(o ? riche(but(m)) : [attend])), e && e < 3 ? h("p", {}, `Il manque ${S(3 - e, "étage")}. Rejoue la mission sans rien perdre pour finir le bâtiment.`) : null, o && r.length && r.every((k) => connus(x).includes(k)) ? h("div.equipe-s", {}, ...[...new Set(r)].map((k) => this.ec.portrait(k)), h("span", {}, r.length > 1 ? "Ton équipe" : "Ton robot")) : null,
      o ? this.b("principal", () => this.a.continuer(m), icone("jouer"), e ? "Rejouer" : "Relever ce bâtiment") : null)];
  }

  /* ─────────── Au retour d'une mission : le bâtiment sort de terre ─────────── */
  async relever(m: Mission, r: Retour): Promise<void> {
    const s = siteDe(m.id), c = this.m.carte, plus = r.etages > r.avant; this.caches = new Set(TOUS.filter((n) => quartierOuvert(this.x, n) && !r.ouverts.includes(n))); this.q = s.q; this.site = s; this.neuf = { m, r }; this.auxGens = true; this.mode = "nouvelle"; this.qui = null; this.mots = null; const sauf = plus ? { m: m.id, avant: r.avant } : null; this.installer(sauf); this.occupe = true; $("#ecran").replaceChildren(); $("#ecran").hidden = true; this.m.placer({ h: 0, b: 0, d: 0, g: 0 }); this.m.vueVille(s.q, false, true); this.m.regarde(p(s.x, s.y), 13, .55, .25, .5); this.m.cadrer(true);
    if (plus) { await attendre(350); const o = { t: s.t, x: s.x, y: s.y, part: PART[r.etages]! }, b = c.poser(s.q, o); this.s.fx("tour"); this.m.poussiere(p(s.x, s.y), "#e9dfd0", 16); await c.pousser(b, .8); this.s.fx("effondre", 1.6); this.refaire(p(s.x, s.y)); this.m.crier(p(s.x, s.y), `+${s.gens * (r.etages - r.avant)}`, "#0b8f63"); if (quartierFini(this.x, s.q) && !r.avant) this.m.confettis(90); for (let i = 0; i < Math.min(4, s.gens * r.etages); i++) c.pion(s.q, s.x + .5, -s.y + .5, String(s.q)); await attendre(500); }
    this.occupe = false; this.maj(); void this.rang();
  }
  private nouvelle(): (HTMLElement | null)[] {
    const { m, r } = this.neuf!, s = siteDe(m.id), e = etages(this.x, m.id), premier = !r.avant, nv = premier ? demandes(this.x).toit.filter((q) => q.q === s.q && !this.vu(`v-${q.id}`)) : [];
    return [h("header.tete-ville", {}, ...this.compteurs()), h("div.pied-ville.fiche-v", {}, h("div.qui", {}, this.etagesVus(e), h("div", {}, h("small", {}, premier ? "De retour en ville" : r.etages > r.avant ? "Un peu plus haut" : "Mission rejouée"), h("b", {}, Maj(s.nom)))), h("p.gazette", {}, ...riche(premier ? GAZETTE[m.id]! : r.pourquoi)), premier && r.etages < 3 ? h("p", {}, r.pourquoi) : null, ...nv.map((q) => h("p.arrive", {}, visage(q), h("span", {}, h("b", {}, q.nom), ` ${va(q, "arrive")} en ville. ${Maj(q.metier)}.`))), r.gain && this.sait("briques") ? h("div.recolte", {}, h("span", {}, icone("brique"), `+${S(r.gain, "brique")}`)) : null, ...this.ec.nouveaux(r.succes),
      h("div.boutons", {}, e < 3 && this.sait("choix") ? this.b("", () => this.a.partir(m, r.equipe), icone("recommencer"), "Rejouer") : null, this.b("principal", () => void this.suite(), "Continuer", icone("suite"))))];
  }
  private async suite(): Promise<void> {
    for (const q of demandes(this.x).toit) this.retenir(`v-${q.id}`); this.neuf = null; this.site = null; const l = [...this.caches]; this.caches.clear(); this.peupler(); if (!l.length) { this.aller("quartier"); this.vue(); return; }
    this.occupe = true; this.aller("carte"); this.m.vueVille(0); await attendre(900); for (const n of l) { this.m.carte.dessiner(n, this.planQ(n), p(0, 0)); this.s.fx("elan"); } await attendre(700); this.m.carte.bateau = [2, 7, 8].some((n) => this.ouvert(n)); this.m.carte.ligne = gagnee(this.x, "1-8") || quartierFini(this.x, 7); this.peupler(); this.occupe = false; this.maj();
  }

  /* ─────────── Les habitants : une adresse, puis un projet ─────────── */
  demander(q: Habitant): void {
    const v = this.x.cite.v[q.q - 1]!, loge = !!v.hab[q.id], ok = loge ? queteDe(v, q.id) : voeuDe(v, q.id); if (!ok) { this.ec.toast("Le quartier est trop plein. Démonte un bâtiment pour faire de la place.", "immeuble"); return; } this.a.sauver(); this.s.fx("ouvre"); this.qui = q; this.merci = false; this.nettoyer(); this.q = q.q; if (loge) this.refaire(); this.choix = null; this.mots = null; this.mode = loge ? "quete" : "voeu"; this.m.vueVille(q.q, true); this.m.graduer(q.q === 6); this.maj();
  }
  private carteQui(q: Habitant, dit: string): HTMLElement { return h("div.qui", {}, visage(q), h("div", {}, h("b", {}, q.nom), h("small", {}, q.metier), h("p", {}, dit))); }
  private note(): HTMLElement | null { return this.mots ? h(`p.note${this.mots.ton ? `.${this.mots.ton}` : ""}`, { role: "status" }, this.mots.t) : null; }
  private voeu(): (HTMLElement | null)[] {
    const q = this.qui!, ici = this.choix; return [this.haut(`Une maison pour ${q.nom}`), h("div.pied-ville.fiche-v", {}, this.carteQui(q, this.merci ? q.merci : q.dit), this.merci ? null : h("p.enonce", {}, ...riche(enonce(this.v, this.v.voeux[q.id]!))), !this.merci && !this.mots && !this.sait("habitants") ? h("p.coach", {}, ...riche("Comme avec Miro : compte les cases jusqu'à l'**axe**, puis autant de l'autre côté. **Touche** la case.")) : null, this.note(), this.merci && q.gens ? h("div.recolte", {}, h("span", {}, icone("gens"), `+${S(q.gens, "habitant")}`)) : null, this.merci ? this.b("principal", () => this.retour(), "Bienvenue !", icone("suite")) : (() => { const b = this.b("principal", () => void this.batir(), icone("immeuble"), ici ? "Construire ici" : "Touche une case"); b.disabled = !ici || this.occupe; return b; })())];
  }
  private quete(): (HTMLElement | null)[] {
    const q = this.qui!, e = ENVIES[q.id]!, k = this.v.quetes[q.id], n = this.poses.size; return [this.haut(`Le projet de ${q.nom}`), h("div.pied-ville.fiche-v", {}, this.carteQui(q, this.merci ? e.merci : e.dit), k && !this.merci ? h("p.enonce", {}, ...riche(enonceQuete(this.v, q.id, k))) : null, this.note(), this.merci && heureux(this.x) === 1 ? h("p.coach", {}, ...riche("Le **bonheur** monte quand chacun a sa maison et son projet. Une ville heureuse t'aidera pendant les combats.")) : null, this.merci ? h("div.recolte", {}, h("span", {}, icone("vie"), `Bonheur : ${bonheur(this.x)} %`), h("span", {}, icone("brique"), "+6 briques")) : null, this.merci ? this.b("principal", () => this.retour(), "Avec plaisir", icone("suite")) : (() => { const b = this.b("principal", () => void this.planter(), icone("valider"), n < k!.nb ? `Touche ${S(k!.nb - n, "case")}` : "C'est là"); b.disabled = n < k!.nb || this.occupe; return b; })())];
  }
  /* ─────────── Un service : une ancienne erreur revient, sans le dire ─────────── */
  private demandeService(): { k: Faute; qui: Habitant; texte: { dit: string; merci: string } } | null {
    if (!this.sait("choix") || aDecouvrir(this.x)) return null; const d = new Date(), k = service(this.x, d), qui = k && (this.qui0?.k === k && this.qui0.q === this.q ? this.qui0.h : demandeur(this.x, this.q, d, k)); if (k) this.qui0 = { k, q: this.q, h: qui }; return k && qui ? { k, qui, texte: SERVICES[d.getDate() % SERVICES.length]! } : null;
  }
  servir(k: Faute, qui: Habitant, texte: { dit: string; merci: string }, fin: (() => void) | null = null): void {
    const w = rendezVous(this.x.cite.v[qui.q - 1]!, k, Date.now() % 9973); if (!w) { this.ec.toast("Le quartier est trop plein. Démonte un bâtiment pour faire de la place.", "immeuble"); fin?.(); return; }
    this.s.fx("ouvre"); this.nettoyer(); this.q = qui.q; const pion = this.m.carte.pion(qui.q, 0, 3.6, "rdv", qui.couleur, 1.9, ROLES[qui.id]); this.rdv = { k, qui, w, tour: 0, rate: false, faits: [JSON.stringify(w)], pion, gain: 0, texte, fin }; this.merci = false; this.choix = null; this.mots = null; this.mode = "service"; this.m.vueVille(qui.q, true); this.m.graduer(w.s === "rayo"); this.maj();
  }
  private vueService(): (HTMLElement | null)[] {
    const r = this.rdv!, q = r.qui, ici = this.choix; return [this.haut(`Un service pour ${q.nom}`), h("div.pied-ville.fiche-v", {}, this.carteQui(q, this.merci ? r.rate ? "Un petit détour, mais on m'attendait encore. Merci !" : r.texte.merci : r.tour || this.mots ? `Rendez-vous ${r.tour + 1} sur 3.` : r.texte.dit), this.merci ? null : h("p.enonce", {}, ...riche(enonceRdv(this.v, r.w))), this.note(), this.merci ? h("div.recolte", {}, h("span", {}, icone("brique"), `+${S(r.gain, "brique")}`)) : null,
      this.merci ? this.b("principal", () => this.retour(), "Avec plaisir", icone("suite")) : (() => { const b = this.b("principal", () => void this.guider(), icone("valider"), ici ? "C'est ici" : "Touche une case"); b.disabled = !ici || this.occupe; return b; })())];
  }
  /** Il est arrivé (ou la machine est trop lente pour attendre davantage). */
  private async arrivee(q: Pion): Promise<void> { for (let i = 0; i < 50 && q.but.length; i++) await attendre(100); }
  /** Un cri au-dessus de la case, sans sortir du quartier ni cacher les noms. */
  private cri(a: P, t: string, c: string): void { this.m.crier(p(Math.max(-1.7, Math.min(1.7, a.x)), a.y + .9), t, c); }
  /** L'habitant y va : quelqu'un l'attend, ou personne. */
  private async guider(): Promise<void> {
    const r = this.rdv!, a = this.choix, m = this.m, c = m.carte, n = this.q; if (!a || this.occupe) return; const v = this.v, bon = convient(v, r.w, a), pi = r.pion, ami = bon ? c.pion(n, a.x + .24, a.y > 0 ? -a.y - .9 : -a.y + .9, "rdv", "", 1.7) : null; this.occupe = true; this.mots = null; this.maj();
    pi.but = [c.absolu(n, a.x - .2, -a.y + .1)]; const L = Math.hypot(pi.x - pi.but[0]![0], pi.z - pi.but[0]![1]); pi.vif = Math.max(2, L / .75); pi.humeur = "marche"; await this.arrivee(pi); if (this.rdv !== r) return;
    if (!bon) { r.rate = true; pi.humeur = "peur"; this.cri(a, "Personne…", "#c4260d"); this.s.fx("faux"); this.mots = { t: corriger(v, r.w, a), ton: "non" }; this.choix = null; await attendre(900); if (this.rdv !== r) return; pi.humeur = "repos"; this.occupe = false; this.maj(); m.marquer([a], "fantome", "#8a92a3"); return; }
    ami!.but = [c.absolu(n, a.x + .24, -a.y + .1)]; ami!.vif = 3; ami!.humeur = "marche"; this.corrige(r.w, "c" in r.w ? repere(v, r.w.c)! : null, a); await this.arrivee(ami!); if (this.rdv !== r) return; pi.humeur = ami!.humeur = "joie"; this.cri(a, "Te voilà !", "#0b8f63"); this.s.fx("juste"); await attendre(1500); if (this.rdv !== r) return;
    ami!.humeur = "repos"; pi.humeur = "repos"; this.choix = null; r.tour++; const w = r.tour < 3 ? rendezVous(v, r.k, Date.now() % 9973, r.faits) : null; this.occupe = false;
    if (w) { r.w = w; r.faits.push(JSON.stringify(w)); this.m.graduer(w.s === "rayo"); this.maj(); return; }
    r.gain = rendu(this.x, r.k, !r.rate, new Date()); this.s.fx("etoile"); pi.humeur = "joie"; this.merci = true; this.maj(); this.fete();
  }
  private nomsDe(l: string[], fort: string): void { this.m.nommer(l.map((id) => { const r = repere(this.v, id)!, bas = lieuxDe(this.v).find((k) => k.id === id)?.t ?? ""; return { nom: Maj(r.nom), x: r.x, y: r.y, h: TETES[bas] ?? 1.45, fort: id === fort }; })); }
  private dessins(): void {
    const m = this.m, v = this.v; if (this.mode !== "voeu" && this.mode !== "quete" && this.mode !== "chantier" && this.mode !== "service") return; m.nettoyerTraces(); m.effacer(); if (this.choix) m.marquer([this.choix], "choix", "#0b8f63"); if (this.merci) return;
    if (this.mode === "voeu" || this.mode === "service") { const w = this.rdv?.w ?? v.voeux[this.qui!.id]!; this.nomsDe("c" in w ? "a" in w ? [w.a, w.b, w.c] : "o" in w ? [w.o, w.c] : [w.c] : [], "c" in w ? w.c : ""); this.regle(w, [repere(v, "c" in w ? w.c : "")].filter((k) => !!k)); }
    if (this.mode === "quete") { const k = v.quetes[this.qui!.id]!; this.nomsDe(k.s === "vecto" ? [k.a, k.b] : k.s === "pivo" || k.s === "zoom" ? [k.o] : k.s === "compa" ? [k.c] : [], k.s === "compa" ? k.c : ""); this.regle(k, k.s === "compa" ? [repere(v, k.c)!] : k.fig); m.marquer([...this.poses.values()].map((q) => q.a), "choix", "#0b8f63"); }
  }
  private regle(w: Voeu | Quete, fig: P[]): void { const m = this.m, v = this.v; if (w.s === "vecto") fleche(m, repere(v, w.a)!, repere(v, w.b)!, "#185cff", .12, true); if (w.s === "miro") tracerAxe(m, this.e, p(0, 0), w.axe, VERMILLON); if (w.s === "pivo" || w.s === "zoom") m.cercle(repere(v, w.o)!, .62, "#185cff", .1); if (fig.length) m.marquer(fig, "choix", w.s === "miro" ? "#008f80" : VERMILLON); }
  /** Après coup : la construction qui mène à la bonne case. */
  private corrige(w: Voeu | Quete, de: P | null, n: P): void {
    const m = this.m, v = this.v; if (w.s === "vecto") fleche(m, de!, n, "#185cff", .1, true); if (w.s === "miro") m.tirets(de!, n, "#12151f"); if (w.s === "pivo") { const o = repere(v, w.o)!; m.trace(o, de!, "#185cff", .06); m.trace(o, n, "#185cff", .06); } if (w.s === "compa") m.cercle(repere(v, w.c)!, Math.sqrt(w.r2), "#7e4cff", .1); if (w.s === "zoom") m.trace(repere(v, w.o)!, w.k > 1 ? n : de!, "#e8308a", .07); if (w.s === "rayo") { const l = m.bornes(w.a.n / w.a.d, w.b.n); if (l) m.trace(l[0], l[1], "#3f8f14", .09); }
  }
  private toucher(q: P): void {
    const v = this.v; if (this.merci || this.mode === "nouvelle") return;
    if (this.mode === "quartier" || this.mode === "site") { const s = SITES.find((k) => k.q === this.q && egal(k, q)); if (s && this.sait("choix") && !aDecouvrir(this.x)) { this.viserSite(s); return; } if (!this.sait("choix")) return; const h1 = v.b.find((k) => k.h && egal(k, q)), l = lieuxDe(v).find((k) => egal(k, q)); if (h1) this.ec.toast(`${Maj(repere(v, h1.h!)!.nom)}.`, "gens"); else if (l) this.ec.toast(`${Maj(l.nom)}. Ça, Plan A ne l'a pas effacé.`, "immeuble"); return; }
    if (this.mode === "voeu" || this.mode === "service") { if (occupe(v, q)) { this.s.fx("refus"); this.mots = { t: "Cette case est déjà prise.", ton: "non" }; this.choix = null; } else { this.s.fx("choix"); this.choix = q; this.mots = null; } this.maj(); return; }
    if (this.mode === "quete") { const k = v.quetes[this.qui!.id]!, la = this.poses.get(cle(q)); if (la) { this.m.carte.oter(this.q, la.m); this.poses.delete(cle(q)); this.s.fx("ferme"); } else if (occupe(v, q)) { this.s.fx("refus"); this.mots = { t: "Cette case est déjà prise.", ton: "non" }; this.maj(); return; } else { if (this.poses.size >= k.nb) { const [c0, p0] = [...this.poses][0]!; this.m.carte.oter(this.q, p0.m); this.poses.delete(c0); } const o = this.m.carte.poser(this.q, { t: ENVIES[this.qui!.id]!.t, x: q.x, y: q.y }); this.poses.set(cle(q), { a: q, m: o }); void this.m.carte.pousser(o, .35); this.s.fx("choix"); } this.mots = null; this.maj(); return; }
    if (this.modele && libre(v, q)) { void this.poser(q); return; } const b = v.b.find((k) => egal(k, q)), pris = b && (b.h || b.o); this.modele = b ? null : this.modele; this.choix = b && !pris ? q : null; this.mots = b?.h ? { t: `C'est ${repere(v, b.h)!.nom} : on n'y touche pas !`, ton: "" } : b?.o ? { t: "Un habitant y tient. On le laisse.", ton: "" } : SITES.some((s) => s.q === this.q && egal(s, q)) ? { t: "Cette place est réservée à un bâtiment effacé.", ton: "" } : occupe(v, q) && !b ? { t: "Ce bâtiment a résisté à Plan A. Il reste.", ton: "" } : b ? null : { t: "Choisis d'abord ce que tu veux construire.", ton: "" }; this.s.fx(b ? "choix" : "refus"); this.maj();
  }
  private async batir(): Promise<void> {
    const q = this.qui!, v = this.v, w = v.voeux[q.id]!, c = this.choix!, m = this.m, k = m.carte; if (!c || this.occupe) return; const pi = this.visites.get(q.id), o = { t: q.t, x: c.x, y: c.y };
    if (!convient(v, w, c)) { const n = this.sait("briques") ? casser(this.x, 2) : 0; this.mots = { t: corriger(v, w, c), ton: "non" }; if (!v.rate.includes(q.id)) v.rate.push(q.id); this.a.sauver(); this.choix = null; this.occupe = true; this.maj(); this.s.fx("faux"); const b = k.poser(q.q, o); await k.pousser(b); m.crier(c, n ? `−${S(n, "brique")}` : "Pas ici !", "#c4260d"); if (pi) pi.humeur = "peur"; await attendre(350); this.s.fx("effondre", 1.2); m.fumee(m.point(c), 10); await k.abattre(q.q, b); if (pi) pi.humeur = "repos"; this.occupe = false; this.maj(); m.marquer([c], "fantome", "#8a92a3"); return; }
    this.occupe = true; if (!v.rate.includes(q.id)) this.x.compte["adresses"] = (this.x.compte["adresses"] ?? 0) + 1; v.hab[q.id] = 1; const b: Batiment = { ...o, h: q.id }; this.dessins(); this.corrige(w, "c" in w ? repere(v, w.c)! : null, c); v.b.push(b); delete v.voeux[q.id]; if (!this.sait("habitants")) this.apprend("habitants"); this.auxGens = false; this.a.sauver(); this.s.fx("juste"); await k.pousser(k.poser(q.q, o)); this.refaire(c);
    if (pi) { pi.humeur = "marche"; pi.vif = 4; pi.but = [k.absolu(q.q, c.x + .3, -c.y + .45)]; await attendre(900); pi.humeur = "joie"; this.visites.delete(q.id); pi.lieu = String(q.q); } m.crier(c, `+${q.gens} habitants`, "#0b8f63"); this.s.fx("etoile"); this.merci = true; this.mots = null; this.choix = null; this.occupe = false; this.fete(); this.maj(); this.corrige(w, "c" in w ? repere(v, w.c)! : null, c); void this.rang();
  }
  private async planter(): Promise<void> {
    const q = this.qui!, v = this.v, k = v.quetes[q.id]!, m = this.m, c = m.carte, l = [...this.poses.values()], faux = l.filter((o) => !k.bonnes.some((b) => egal(b, o.a))); if (this.occupe || l.length < k.nb) return; this.occupe = true;
    if (faux.length) { const n = casser(this.x, 2); this.a.sauver(); this.mots = { t: corrigerQuete(v, k, faux[0]!.a), ton: "non" }; this.s.fx("faux"); this.maj(); m.crier(l[0]!.a, n ? `−${S(n, "brique")}` : "Pas comme ça !", "#c4260d"); await attendre(400); this.s.fx("effondre", 1.4); this.poses.clear(); await Promise.all(l.map((o) => c.abattre(q.q, o.m))); this.occupe = false; this.maj(); return; }
    for (const o of l) v.b.push({ t: ENVIES[q.id]!.t, x: o.a.x, y: o.a.y, o: 1 }); v.hab[q.id] = 2; delete v.quetes[q.id]; if (!this.sait("projets")) this.apprend("projets"); this.auxGens = false; const s = nouveauxSucces(this.x); this.a.sauver(); this.s.fx("juste"); m.nettoyerTraces(); if (k.fig.length) k.fig.forEach((a, i) => this.corrige(k, a, k.bonnes[i]!)); else this.corrige(k, null, l[0]!.a); await Promise.all(l.map((o) => c.pousser(o.m, .5))); this.poses.clear(); this.refaire(l[0]!.a); const b = v.b.find((i) => i.h === q.id); if (b) m.crier(b, "Merci !", "#0b8f63"); for (const pi of m.foule.pions) if (pi.lieu === String(q.q)) { pi.humeur = "joie"; setTimeout(() => { if (pi.humeur === "joie") pi.humeur = "repos"; }, 2600); } this.s.fx("etoile"); if (bonheur(this.x) >= 100) m.confettis(90); this.merci = true; this.mots = null; this.occupe = false; this.maj(); for (const i of s) this.ec.toast(`${i.nom} : +${i.xp} XP`, "trophee");
  }
  private fete(): void { for (const s of nouveauxSucces(this.x)) this.ec.toast(`${s.nom} : +${s.xp} XP`, "trophee"); this.a.sauver(); }

  /* ─────────── Construire librement ─────────── */
  private batirIci(n: number): void { this.nettoyer(); this.q = n; this.mode = "chantier"; this.modele = null; this.choix = null; this.mots = null; this.m.vueVille(n, true); this.maj(); }
  private chantier(): (HTMLElement | null)[] {
    const x = this.x, n = briques(x), b = this.choix && this.v.b.find((k) => egal(k, this.choix!)), nom = b && CATALOGUE.find((k) => k.id === b.t), essai = !this.sait("briques");
    if (this.pose1) return [h("header.tete-ville", {}, h("h1", {}, "Construire"), ...this.compteurs().filter((e) => e.classList.contains("briques"))), h("div.pied-ville.fiche-v", {}, h("div.qui", {}, this.ec.portrait("miro"), h("div", {}, h("b", {}, "C'est chez toi, maintenant"), h("p", {}, "Chaque mission rapporte des briques. Le bouton « Construire » reste là, pour quand tu veux."))), this.b("principal", () => this.retour(), "Continuer", icone("suite")))];
    return [h("header.tete-ville", {}, this.b("rond.avec", () => this.retour(), icone("retour"), h("span", {}, "Retour")), h("h1", {}, "Construire"), ...(essai ? [h("span.compteur.briques", {}, icone("brique"), h("b", {}, String(n)), h("small", {}, "briques"))] : this.compteurs().filter((e) => !e.classList.contains("bonheur")))),
      h("div.pied-ville.fiche-v.fiche-chantier", {}, b && nom ? h("div.demolir", {}, h("p", {}, h("b", {}, nom.nom)), this.b("large", () => void this.demolir(b), icone("recommencer"), `Démonter (${S(nom.prix, "brique")} de retour)`)) : h("p.consigne", {}, this.mots?.t ?? (this.modele ? "Touche une case libre pour construire." : "Choisis un bâtiment.")),
        h("div.catalogue", {}, ...CATALOGUE.filter((o) => quartierOuvert(x, o.q) && (!essai || PREMIERS.includes(o.id))).map((o) => { const k = this.b(`modele${this.modele === o ? ".pris" : ""}`, () => { this.modele = this.modele === o ? null : o; this.choix = null; this.mots = null; this.maj(); }, h("img", { src: `${this.images}ville/${o.id}.webp`, loading: "lazy", alt: "", draggable: "false" }), h("b", {}, o.nom), h("small", {}, h("span", {}, icone("brique"), String(o.prix)), o.gens ? h("span", {}, icone("gens"), `+${o.gens}`) : null)); k.disabled = o.prix > n; return k; })))];
  }
  private async poser(q: P): Promise<void> {
    const o = this.modele!, c = this.m.carte; if (briques(this.x) < o.prix) return; this.occupe = true; this.mots = null; const b: Batiment = { t: o.id, x: q.x, y: q.y }; this.v.b.push(b); this.a.sauver(); this.m.survoler(null); this.s.fx("tour"); if (o.gens) { this.m.crier(q, `+${o.gens}`, "#0b8f63"); for (let i = 0; i < Math.min(3, o.gens); i++) c.pion(this.q, q.x + .5, -q.y + .5, String(this.q)); } await c.pousser(c.poser(this.q, b)); this.refaire(); this.occupe = false; if (!this.sait("briques")) { this.apprend("briques"); this.pose1 = true; } if (briques(this.x) < o.prix) this.modele = null; const d = $(".catalogue")?.scrollLeft ?? 0, dt = $(".catalogue")?.scrollTop ?? 0; this.maj(); const k = $(".catalogue"); if (k) { k.scrollLeft = d; k.scrollTop = dt; } this.fete(); void this.rang();
  }
  private async demolir(b: Batiment): Promise<void> { this.occupe = true; const v = this.v; v.b = v.b.filter((k) => k !== b); this.a.sauver(); this.choix = null; this.refaire(); const m = this.m.carte.poser(this.q, b); this.s.fx("effondre", 1.3); this.m.fumee(this.m.point(b), 8); await this.m.carte.abattre(this.q, m); this.occupe = false; this.maj(); }
  /** La ville a grandi : on le fête. */
  private async rang(): Promise<void> { const c = this.x.cite, r = rang(gens(this.x)); if (r <= c.rang) return; c.rang = r; this.a.sauver(); if (!this.sait("choix") || aDecouvrir(this.x)) return; this.s.fx("elan"); this.m.confettis(70); this.ec.toast(`Ta ville devient : ${RANGS[r]![1]} !`, "immeuble"); }
}
