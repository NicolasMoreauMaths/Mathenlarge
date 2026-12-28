/** La ville : l'accueil du jeu, la carte des missions et leur récompense. On s'y promène, on relève les bâtiments, on loge les habitants, on réalise leurs projets. */
import type * as T from "three";
import { ROLES } from "../moteur/ville.ts";
import { type P, cle, egal, p } from "../moteur/geo.ts";
import { GAZETTE } from "../moteur/gazette.ts";
import { CASSES, MISSIONS, type Mission, QUARTIERS, but, monterPlan } from "../moteur/missions.ts";
import { type Partie, type Succes, arrives, avantDe, bonheur, briques, casseDuJour, casser, cleJour, connus, enQuete, etages, exploration, gagnee, gens, nouveauxSucces, ouverte, quartierFini, quartierOuvert, releves, sansToit, suivante } from "../moteur/progres.ts";
import { type Batiment, type Habitant, type Modele, type Quete, type Site, type Ville, type Voeu, CATALOGUE, ENVIES, RANGS, SITES, convient, corriger, corrigerQuete, enonce, enonceQuete, libre, lieuxDe, occupe, population, queteDe, rang, repere, siteDe, voeuDe } from "../moteur/ville.ts";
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
type Mode = "carte" | "quartier" | "site" | "nouvelle" | "voeu" | "quete" | "chantier";

export class Cite {
  ouverte = false; private mode: Mode = "carte"; private q = 1; private qui: Habitant | null = null; private site: Site | null = null; private choix: P | null = null; private modele: Modele | null = null; private e: Etat; private occupe = false; private mots: { t: string; ton: "" | "ok" | "non" } | null = null; private visites = new Map<string, Pion>(); private merci = false; private poses = new Map<string, { a: P; m: T.Mesh }>(); private neuf: { m: Mission; r: Retour } | null = null; private caches = new Set<number>();
  private m: Monde; private s: Sons; private x: Partie; private ec: Ecrans; private a: Portes; private images: string;
  constructor(m: Monde, s: Sons, x: Partie, ec: Ecrans, a: Portes, images: string) { dossier = images;
    this.images = images; this.m = m; this.s = s; this.x = x; this.ec = ec; this.a = a; this.e = monterPlan({ r: 3, plan: Array.from({ length: 7 }, () => "......."), att: [], objectif: { sorte: "tenir", tours: 9 }, reseau: 1 }, []);
    const c = $("#toile"); let d: { x: number; y: number; o: number; bouge: boolean } | null = null;
    c.addEventListener("pointerdown", (v) => { d = { x: v.clientX, y: v.clientY, o: m.orbite, bouge: false }; });
    c.addEventListener("pointerup", (v) => { const k = d; d = null; if (!k || k.bouge || !this.active()) return; if (this.mode === "carte") { const n = m.quartierSous(v.clientX, v.clientY); if (n) this.visiter(n); return; } const q = m.caseA(v.clientX, v.clientY, false); if (q) this.toucher(q); });
    c.addEventListener("pointermove", (v) => {
      if (!this.active()) return; if (d) { if (Math.hypot(v.clientX - d.x, v.clientY - d.y) > 14) d.bouge = true; if (d.bouge && this.mode === "carte") m.orbite = Math.max(-.7, Math.min(.7, d.o - (v.clientX - d.x) * .004)); return; }
      if (v.pointerType === "touch") return; if (this.mode === "carte") { c.style.cursor = m.quartierSous(v.clientX, v.clientY) ? "pointer" : "grab"; return; } const q = m.caseA(v.clientX, v.clientY, false), pose = this.mode === "voeu" || this.mode === "quete" || this.mode === "chantier"; m.survoler(pose ? q : null, q && libre(this.v, q) ? "#0b8f63" : VERMILLON); c.style.cursor = q ? "pointer" : "";
    });
    c.addEventListener("wheel", (v) => { if (!this.active() || Math.abs(v.deltaY) < 8) return; if (this.mode === "quartier" && v.deltaY > 0) this.sortir(); else if (this.mode === "carte" && v.deltaY < 0) { const n = m.quartierSous(v.clientX, v.clientY); if (n) this.visiter(n); } }, { passive: true });
    addEventListener("keydown", (v) => { if (!this.active() || this.mode === "carte" || v.key !== "Escape") return; v.preventDefault(); if (this.mode === "nouvelle") void this.suite(); else this.retour(); }); addEventListener("resize", () => { if (this.ouverte) this.placer(); });
  }
  private get v(): Ville { return this.x.cite.v[this.q - 1]!; }
  private active(): boolean { return this.ouverte && !this.occupe && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private vu(k: string): boolean { return this.x.cite.vus.includes(k); }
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
    this.ouverte = true; this.poses.clear(); document.body.removeAttribute("data-nuit"); this.m.installerVille(new Date().getHours() >= 18 ? "soir" : "matin", [1, 2, 3, 4, 5, 6].map((n) => this.planQ(n, sauf))); this.m.carte.bateau = this.ouvert(2); this.m.carte.ligne = gagnee(this.x, "1-8"); this.peupler();
  }
  ouvrir(n = 0): void { this.caches.clear(); this.installer(); this.qui = null; this.site = null; this.mots = null; this.neuf = null; this.mode = n ? "quartier" : "carte"; this.q = n || this.q; this.maj(); this.m.vueVille(n, false, true); this.m.cadrer(true); void this.rang(); }
  fermer(): void { this.ouverte = false; this.occupe = false; this.m.survoler(null); $("#ecran").classList.remove("ville"); document.querySelectorAll(".repere,.pancarte").forEach((e) => e.remove()); }
  /** Les gens se promènent le long des cases, chacun dans son quartier. */
  private peupler(): void {
    const f = this.m.foule, c = this.m.carte, x = this.x, bord = 3.5; f.vider(); this.visites.clear(); f.choisir = (q) => { const n = Number(q.lieu); if (!n) return null; const [a, b] = c.relatif(n, q.x, q.z), l = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([i, j]) => [a + i, b + j] as const).filter(([i, j]) => Math.abs(i) <= bord && Math.abs(j) <= bord); const k = l[Math.floor(Math.random() * l.length)]!; return [c.absolu(n, k[0], k[1])]; };
    for (let n = 1; n <= 6; n++) { if (!this.ouvert(n)) continue; const g = population(x.cite.v[n - 1]!) + SITES.filter((s) => s.q === n).reduce((t, s) => t + s.gens * etages(x, s.m), 0), k = Math.min(30, 1 + Math.round(g * .6)); for (let i = 0; i < k; i++) c.pion(n, Math.floor(Math.random() * 8) - 3.5, Math.floor(Math.random() * 8) - 3.5, String(n)); }
    for (const q of sansToit(x)) if (this.ouvert(q.q)) this.accueillir(q);
  }
  private accueillir(q: Habitant): Pion { const i = [...this.visites.keys()].filter((k) => arrives(this.x).find((h) => h.id === k)?.q === q.q).length, pi = this.m.carte.pion(q.q, [.5, -1.5, 2.5, -.5][i % 4]!, i % 4 === 3 ? 1.5 : 3.55, `v-${q.id}`, q.couleur, 1.9, ROLES[q.id]); this.visites.set(q.id, pi); return pi; }

  /* ─────────── Se déplacer ─────────── */
  private aller(mode: Mode, n = this.q): void { this.nettoyer(); this.mode = mode; this.q = n; this.mots = null; this.choix = null; this.maj(); }
  private nettoyer(): void { this.m.nettoyerTraces(); this.m.effacer(); this.m.survoler(null); this.m.graduer(false); for (const k of this.poses.values()) this.m.carte.oter(this.q, k.m); this.poses.clear(); }
  visiter(n: number): void { if (!this.ouvert(n)) { this.s.fx("refus"); const av = QUARTIERS[this.x.classe === "3e" && n === 3 ? 5 : this.x.classe === "3e" && n === 5 ? 1 : n - 2]!; this.ec.toast(`${QUARTIERS[n - 1]!.nom} est encore effacé. Libère d'abord : ${av.nom}.`, "verrou"); return; } this.s.fx("ouvre"); this.aller("quartier", n); this.m.vueVille(n); }
  private sortir(): void { this.s.fx("ferme"); this.aller("carte"); this.m.vueVille(0); }
  private retour(): void { if (this.mode === "quartier") { this.sortir(); return; } this.s.fx("ferme"); this.qui = null; this.site = null; this.modele = null; this.merci = false; this.aller("quartier"); this.m.vueVille(this.q); }
  private viserSite(s: Site): void { if (this.q !== s.q || this.mode === "carte") { this.nettoyer(); this.q = s.q; this.m.vueVille(s.q); } this.site = s; this.mode = "site"; this.mots = null; this.s.fx("ouvre"); this.maj(); this.m.regarde(p(s.x, s.y), 15, .68, .12, .5); }

  /* ─────────── Panneaux ─────────── */
  private b(classe: string, clic: () => void, ...c: Parameters<typeof h>[2][]): HTMLButtonElement { return h(`button${classe ? `.${classe}` : ""}`, { type: "button", onclick: () => { this.s.fx("clic"); clic(); } }, ...c) as HTMLButtonElement; }
  maj(): void {
    if (!this.ouverte) return; const z = $("#ecran"); z.hidden = false; z.className = `ville m-${this.mode}`; document.querySelectorAll(".repere,.pancarte").forEach((e) => e.remove()); const f = { carte: this.vueCarte, quartier: this.vueQuartier, site: this.fiche, nouvelle: this.nouvelle, voeu: this.voeu, quete: this.quete, chantier: this.chantier }[this.mode]; z.replaceChildren(...f.call(this).filter((e): e is HTMLElement => !!e)); this.placer(); this.dessins();
  }
  private placer(): void { const b = $(".pied-ville")?.getBoundingClientRect(), t = $(".tete-ville")?.getBoundingClientRect(); if (!b || !t) return; const cote = b.left > innerWidth * .4; this.m.placer(cote ? { h: t.bottom, b: 0, g: 0, d: innerWidth - b.left } : { h: t.bottom, b: innerHeight - b.top, g: 0, d: 0 }); }
  private compteurs(): HTMLElement[] {
    const x = this.x, n = gens(x), r = rang(n), k = bonheur(x), l = [h("span.compteur.gens", { title: RANGS[r + 1] ? `${Maj(RANGS[r + 1]![1])} à ${RANGS[r + 1]![0]} habitants` : "Habitants" }, icone("gens"), h("b", {}, String(n)), h("small", {}, RANGS[r]![1]))];
    if (arrives(x).length) l.push(h("span.compteur.bonheur", { title: "Bonheur des habitants : un toit et un projet réalisé pour chacun", "aria-label": `Bonheur : ${k} %` }, icone("vie"), h("i.jauge-b", {}, h("i", { style: `width:${k}%` })), h("b", {}, `${k} %`))); l.push(h("span.compteur.briques", { title: "Briques à dépenser" }, icone("brique"), h("b", {}, String(briques(x))), h("small", {}, "briques"))); return l;
  }
  private entete(...g: (HTMLElement | null)[]): HTMLElement { return h("header.tete-ville", {}, ...g, ...this.compteurs(), h("div.fin", {}, this.b("rond.avec.b-menu", () => this.menu(), icone("carte"), h("span", {}, "Menu")))); }
  private menu(): void {
    const x = this.x, d = new Date(), coup = casseDuJour(x, d), nuit = gagnee(x, "1-5"); void this.ec.menu([{ i: "garage", nom: "Garage", sous: "Équiper les robots", clic: () => this.a.aller({ t: "garage" }) }, { i: "calendrier", nom: "Coup du jour", sous: coup ? x.jours[cleJour(d)] ? "Réussi aujourd'hui" : "À faire aujourd'hui" : "Relève encore quelques bâtiments", clic: coup ? () => this.a.aller({ t: "jour" }) : null }, { i: "lune", nom: "Nuit blanche", sous: nuit ? x.nuit.record ? `Record : ${x.nuit.record}` : "Tenir le plus longtemps possible" : "S'ouvre avec la caserne du canal", clic: nuit ? () => this.a.aller({ t: "nuit" }) : null }, { i: "trophee", nom: "Succès", sous: `${x.succes.length} obtenus`, clic: () => this.a.aller({ t: "succes" }) }, { i: "aide", nom: "Aide", sous: "Règles et leçons", clic: () => this.a.aide() }, { i: "reglages", nom: "Réglages", sous: "Son, image, classe", clic: () => this.a.reglages() }]);
  }
  /** La prochaine chose à faire, sur le gros bouton. Une nouveauté passe devant l'histoire, une seule fois. */
  private prochain(n = 0): HTMLElement {
    const x = this.x, un = (l: Habitant[]): Habitant | undefined => l.find((q) => this.ouvert(q.q) && (!n || q.q === n)), t = un(sansToit(x)), k = un(enQuete(x)); const g = (i: Ico | HTMLElement, titre: string, sous: string, clic: () => void): HTMLElement => this.b("principal", clic, typeof i === "string" ? icone(i) : i, h("span", {}, h("b", {}, titre), h("small", {}, sous)));
    if (t && !this.vu("voeu")) return g(visage(t), `${t.nom} arrive !`, "Trouve-lui une maison", () => this.demander(t)); if (k && !this.vu("quete")) return g(visage(k), `${k.nom} a un projet`, "Embellis le quartier", () => this.demander(k));
    const s = suivante(x); if (s && (!n || s.q === n)) return g("jouer", `Relever ${siteDe(s.id).nom}`, n ? "La suite de l'histoire" : QUARTIERS[s.q - 1]!.nom, () => this.viserSite(siteDe(s.id)));
    const l = n ? exploration(x, n) : [1, 2, 3, 4, 5, 6].flatMap((i) => exploration(x, i)); if (t) return g(visage(t), `Loger ${t.nom}`, t.metier, () => this.demander(t)); if (k) return g(visage(k), `Le projet de ${k.nom}`, k.metier, () => this.demander(k)); if (l[0]) return g("jouer", `Relever ${siteDe(l[0].id).nom}`, "Exploration libre", () => this.viserSite(siteDe(l[0]!.id)));
    if (n && s) return g("suite", QUARTIERS[s.q - 1]!.nom, "L'histoire continue là-bas", () => this.visiter(s.q)); const bas = MISSIONS.find((m) => etages(x, m.id) < 3 && gagnee(x, m.id) && (!n || m.q === n)); if (bas) return g("jouer", `Finir ${siteDe(bas.id).nom}`, `Il manque ${S(3 - etages(x, bas.id), "étage")}`, () => this.viserSite(siteDe(bas.id))); return g("brique", "Construire", "Tout est relevé. La ville est à toi.", () => this.batirIci(n || 1));
  }
  private vueCarte(): (HTMLElement | null)[] {
    const s = suivante(this.x);
    for (let n = 1; n <= 6; n++) { const Q = QUARTIERS[n - 1]!, o = this.ouvert(n), tot = SITES.filter((k) => k.q === n).length, f = releves(this.x, n), dem = [...sansToit(this.x), ...enQuete(this.x)].filter((q) => q.q === n).length, b = h(`button.pancarte${o ? "" : ".close"}${s?.q === n ? ".ici" : ""}`, { type: "button", onclick: () => this.visiter(n) }, o ? null : icone("verrou"), h("span", {}, h("b", {}, Q.nom), o ? h("i.barre", { "aria-label": `${f} bâtiments sur ${tot}` }, h("i", { style: `width:${f / tot * 100}%` })) : null), dem && o ? h("em", { "aria-label": `${S(dem, "demande")}` }, String(dem)) : null); $("#reperes").append(b); this.m.suivre(b, () => this.m.carte.point(n, innerWidth < innerHeight ? p(3.9, 0) : p(0, -3.9), .1)); }
    return [this.entete(h("a.logo", { href: "../index.html", title: "Retour à mathenlarge" }, "PLAN", h("em", {}, "B"))), h("div.pied-ville", {}, this.prochain())];
  }
  private epingle(classe: string, ou: () => T.Vector3 | null, nom: string, clic: () => void, ...c: Parameters<typeof h>[2][]): void { const b = this.b(`repere${classe}`, clic, ...c); b.setAttribute("aria-label", nom); b.title = nom; $("#reperes").append(b); this.m.suivre(b, ou); }
  private vueQuartier(): (HTMLElement | null)[] {
    const x = this.x, n = this.q, c = this.m.carte, s = suivante(x), Q = QUARTIERS[n - 1]!, d = new Date();
    for (const k of SITES.filter((i) => i.q === n)) { const m = MISSIONS.find((i) => i.id === k.m)!, e = etages(x, k.m); if (e >= 3) continue; const dessus = (): T.Vector3 => c.point(n, k, e ? 1.1 : .15); if (e) { this.epingle(".reste", dessus, `${Maj(k.nom)} : il manque ${S(3 - e, "étage")}`, () => this.viserSite(k), `${e}/3`); continue; } if (!ouverte(x, k.m)) continue; const suite = s?.id === m.id; this.epingle(suite ? ".histoire" : ".libre", dessus, Maj(k.nom), () => this.viserSite(k), icone(suite ? "jouer" : "brique")); }
    for (const q of arrives(x).filter((k) => k.q === n)) { const pi = this.visites.get(q.id), b = this.v.b.find((k) => k.h === q.id); if (pi) this.epingle(".perso", () => { const [a, z] = c.relatif(n, pi.x, pi.z); return c.point(n, p(a, -z), .6); }, `${q.nom} cherche une maison`, () => this.demander(q), visage(q), h("em", {}, "!")); else if (b && this.v.hab[q.id] === 1) this.epingle(".perso", () => c.point(n, b, 1.05), `${q.nom} a un projet`, () => this.demander(q), visage(q), h("em", {}, "!")); }
    const lieu = (id: string, i: Ico, nom: string, clic: () => void, neuf = false): void => { const l = lieuxDe(this.v).find((k) => k.id === id); if (l) this.epingle(`.lieu-p${neuf ? ".neuf" : ""}`, () => c.point(n, l, 1.15), nom, clic, icone(i), h("span", {}, nom)); }; lieu("garage", "garage", "Garage", () => this.a.aller({ t: "garage" })); const cj = casseDuJour(x, d); if (cj) lieu("kiosque", "calendrier", "Coup du jour", () => this.a.aller({ t: "jour" }), !x.jours[cleJour(d)]); if (gagnee(x, "1-5")) lieu("horloge", "lune", "Nuit blanche", () => this.a.aller({ t: "nuit" }));
    const tot = SITES.filter((k) => k.q === n).length, f = releves(x, n);
    return [this.entete(this.b("rond.avec", () => this.sortir(), icone("retour"), h("span", {}, "Ville")), h("h1", {}, Q.nom, h("small", {}, `${f}/${tot}`))), h("div.pied-ville", {}, this.prochain(n), this.b("large.batir", () => this.batirIci(n), icone("brique"), "Construire"))];
  }
  private haut(titre: string): HTMLElement { return h("header.tete-ville", {}, this.b("rond.avec", () => this.retour(), icone("retour"), h("span", {}, "Retour")), h("h1", {}, titre)); }
  private etagesVus(e: number): HTMLElement { return h("span.etages", { "aria-label": `${e} étage${e > 1 ? "s" : ""} sur 3` }, ...[2, 1, 0].map((i) => h(i < e ? "i.on" : "i"))); }
  /** Un chantier : ce qu'il y avait là, et la mission à jouer. */
  private fiche(): (HTMLElement | null)[] {
    const x = this.x, s = this.site!, m = MISSIONS.find((k) => k.id === s.m)!, e = etages(x, s.m), o = ouverte(x, m.id), g = genre(m), av = avantDe(m), r = m.robots ?? (m.casse ? CASSES.missions[m.casse]!.robots.map((k) => k[0]) : []); const attend = !av || gagnee(x, av) ? "Il te manque encore un robot pour ce chantier. L'histoire va te le donner." : `Relève d'abord ${siteDe(av).nom}.`;
    return [this.haut(Maj(s.nom)), h("div.pied-ville.fiche-v", {}, h("div.qui", {}, e ? this.etagesVus(e) : h("i.gros", {}, icone(o ? g[0] : "verrou")), h("div", {}, h("small", {}, g[1]), h("b", {}, m.nom))), h("p.enonce", {}, ...(o ? riche(but(m)) : [attend])), e && e < 3 ? h("p", {}, `Il manque ${S(3 - e, "étage")}. Rejoue la mission sans rien perdre pour finir le bâtiment.`) : null, o && r.length ? h("div.equipe-s", {}, ...[...new Set(r)].map((k) => this.ec.portrait(k)), h("span", {}, r.length > 1 ? "Ton équipe" : "Ton robot")) : null,
      o ? this.b("principal", () => this.a.continuer(m), icone("jouer"), e ? "Rejouer" : "Relever ce bâtiment") : null)];
  }

  /* ─────────── Au retour d'une mission : le bâtiment sort de terre ─────────── */
  async relever(m: Mission, r: Retour): Promise<void> {
    const s = siteDe(m.id), c = this.m.carte, plus = r.etages > r.avant; this.caches = new Set([1, 2, 3, 4, 5, 6].filter((n) => quartierOuvert(this.x, n) && !r.ouverts.includes(n))); this.q = s.q; this.site = s; this.neuf = { m, r }; this.mode = "nouvelle"; this.qui = null; this.mots = null; const sauf = plus ? { m: m.id, avant: r.avant } : null; this.installer(sauf); this.occupe = true; $("#ecran").replaceChildren(); $("#ecran").hidden = true; this.m.placer({ h: 0, b: 0, d: 0, g: 0 }); this.m.vueVille(s.q, false, true); this.m.regarde(p(s.x, s.y), 13, .55, .25, .5); this.m.cadrer(true);
    if (plus) { await attendre(350); const o = { t: s.t, x: s.x, y: s.y, part: PART[r.etages]! }, b = c.poser(s.q, o); this.s.fx("tour"); this.m.poussiere(p(s.x, s.y), "#e9dfd0", 16); await c.pousser(b, .8); this.s.fx("effondre", 1.6); this.refaire(p(s.x, s.y)); this.m.crier(p(s.x, s.y), `+${s.gens * (r.etages - r.avant)}`, "#0b8f63"); if (quartierFini(this.x, s.q) && !r.avant) this.m.confettis(90); for (let i = 0; i < Math.min(4, s.gens * r.etages); i++) c.pion(s.q, s.x + .5, -s.y + .5, String(s.q)); await attendre(500); }
    this.occupe = false; this.maj(); void this.rang();
  }
  private nouvelle(): (HTMLElement | null)[] {
    const { m, r } = this.neuf!, s = siteDe(m.id), e = etages(this.x, m.id), premier = !r.avant, nv = premier ? sansToit(this.x).filter((q) => q.q === s.q && !this.vu(`v-${q.id}`)) : [];
    return [h("header.tete-ville", {}, ...this.compteurs()), h("div.pied-ville.fiche-v", {}, h("div.qui", {}, this.etagesVus(e), h("div", {}, h("small", {}, premier ? "De retour en ville" : r.etages > r.avant ? "Un peu plus haut" : "Mission rejouée"), h("b", {}, Maj(s.nom)))), h("p.gazette", {}, ...riche(premier ? GAZETTE[m.id]! : r.pourquoi)), premier && r.etages < 3 ? h("p", {}, r.pourquoi) : null, ...nv.map((q) => h("p.arrive", {}, visage(q), h("span", {}, h("b", {}, q.nom), ` arrive en ville. ${q.metier}.`))), r.gain ? h("div.recolte", {}, h("span", {}, icone("brique"), `+${S(r.gain, "brique")}`)) : null, ...this.ec.nouveaux(r.succes),
      h("div.boutons", {}, e < 3 ? this.b("", () => this.a.partir(m, r.equipe), icone("recommencer"), "Rejouer") : null, this.b("principal", () => void this.suite(), "Continuer", icone("suite"))))];
  }
  private async suite(): Promise<void> {
    for (const q of sansToit(this.x)) this.retenir(`v-${q.id}`); this.neuf = null; this.site = null; const l = [...this.caches]; this.caches.clear(); if (!l.length) { this.aller("quartier"); this.m.vueVille(this.q); return; }
    this.occupe = true; this.aller("carte"); this.m.vueVille(0); await attendre(900); for (const n of l) { this.m.carte.dessiner(n, this.planQ(n), p(0, 0)); this.s.fx("elan"); this.ec.toast(`${QUARTIERS[n - 1]!.nom} : la voie est libre !`, "carte"); } this.m.carte.bateau = this.ouvert(2); this.m.carte.ligne = gagnee(this.x, "1-8"); this.peupler(); this.occupe = false; this.maj();
  }

  /* ─────────── Les habitants : une adresse, puis un projet ─────────── */
  demander(q: Habitant): void {
    const v = this.x.cite.v[q.q - 1]!, loge = !!v.hab[q.id], ok = loge ? queteDe(v, q.id) : voeuDe(v, q.id); if (!ok) { this.ec.toast("Le quartier est trop plein. Démonte un bâtiment pour faire de la place.", "immeuble"); return; } this.a.sauver(); this.retenir(loge ? "quete" : "voeu"); this.s.fx("ouvre"); this.qui = q; this.merci = false; this.nettoyer(); this.q = q.q; if (loge) this.refaire(); this.choix = null; this.mots = null; this.mode = loge ? "quete" : "voeu"; this.m.vueVille(q.q, true); this.m.graduer(q.q === 6); this.maj();
  }
  private carteQui(q: Habitant, dit: string): HTMLElement { return h("div.qui", {}, visage(q), h("div", {}, h("b", {}, q.nom), h("small", {}, q.metier), h("p", {}, dit))); }
  private note(): HTMLElement | null { return this.mots ? h(`p.note${this.mots.ton ? `.${this.mots.ton}` : ""}`, { role: "status" }, this.mots.t) : null; }
  private voeu(): (HTMLElement | null)[] {
    const q = this.qui!, ici = this.choix; return [this.haut(`Une maison pour ${q.nom}`), h("div.pied-ville.fiche-v", {}, this.carteQui(q, this.merci ? q.merci : q.dit), this.merci ? null : h("p.enonce", {}, ...riche(enonce(this.v, this.v.voeux[q.id]!))), this.note(), this.merci ? this.b("principal", () => this.retour(), "Bienvenue !", icone("suite")) : (() => { const b = this.b("principal", () => void this.batir(), icone("immeuble"), ici ? "Construire ici" : "Touche une case"); b.disabled = !ici || this.occupe; return b; })())];
  }
  private quete(): (HTMLElement | null)[] {
    const q = this.qui!, e = ENVIES[q.id]!, k = this.v.quetes[q.id], n = this.poses.size; return [this.haut(`Le projet de ${q.nom}`), h("div.pied-ville.fiche-v", {}, this.carteQui(q, this.merci ? e.merci : e.dit), k && !this.merci ? h("p.enonce", {}, ...riche(enonceQuete(this.v, q.id, k))) : null, this.note(), this.merci ? h("div.recolte", {}, h("span", {}, icone("vie"), `Bonheur : ${bonheur(this.x)} %`), h("span", {}, icone("brique"), "+6 briques")) : null, this.merci ? this.b("principal", () => this.retour(), "Avec plaisir", icone("suite")) : (() => { const b = this.b("principal", () => void this.planter(), icone("valider"), n < k!.nb ? `Touche ${S(k!.nb - n, "case")}` : "C'est là"); b.disabled = n < k!.nb || this.occupe; return b; })())];
  }
  private nomsDe(l: string[], fort: string): void { this.m.nommer(l.map((id) => { const r = repere(this.v, id)!, bas = lieuxDe(this.v).find((k) => k.id === id)?.t ?? ""; return { nom: Maj(r.nom), x: r.x, y: r.y, h: TETES[bas] ?? 1.45, fort: id === fort }; })); }
  private dessins(): void {
    const m = this.m, v = this.v; if (this.mode !== "voeu" && this.mode !== "quete" && this.mode !== "chantier") return; m.nettoyerTraces(); m.effacer(); if (this.choix) m.marquer([this.choix], "choix", "#0b8f63"); if (this.merci) return;
    if (this.mode === "voeu") { const w = v.voeux[this.qui!.id]!; this.nomsDe("c" in w ? "a" in w ? [w.a, w.b, w.c] : "o" in w ? [w.o, w.c] : [w.c] : [], "c" in w ? w.c : ""); this.regle(w, [repere(v, "c" in w ? w.c : "")].filter((k) => !!k)); }
    if (this.mode === "quete") { const k = v.quetes[this.qui!.id]!; this.nomsDe(k.s === "vecto" ? [k.a, k.b] : k.s === "pivo" || k.s === "zoom" ? [k.o] : k.s === "compa" ? [k.c] : [], k.s === "compa" ? k.c : ""); this.regle(k, k.s === "compa" ? [repere(v, k.c)!] : k.fig); m.marquer([...this.poses.values()].map((q) => q.a), "choix", "#0b8f63"); }
  }
  private regle(w: Voeu | Quete, fig: P[]): void { const m = this.m, v = this.v; if (w.s === "vecto") fleche(m, repere(v, w.a)!, repere(v, w.b)!, "#185cff", .12, true); if (w.s === "miro") tracerAxe(m, this.e, p(0, 0), w.axe, VERMILLON); if (w.s === "pivo" || w.s === "zoom") m.cercle(repere(v, w.o)!, .62, "#185cff", .1); if (fig.length) m.marquer(fig, "choix", w.s === "miro" ? "#008f80" : VERMILLON); }
  /** Après coup : la construction qui mène à la bonne case. */
  private corrige(w: Voeu | Quete, de: P | null, n: P): void {
    const m = this.m, v = this.v; if (w.s === "vecto") fleche(m, de!, n, "#185cff", .1, true); if (w.s === "miro") m.tirets(de!, n, "#12151f"); if (w.s === "pivo") { const o = repere(v, w.o)!; m.trace(o, de!, "#185cff", .06); m.trace(o, n, "#185cff", .06); } if (w.s === "compa") m.cercle(repere(v, w.c)!, Math.sqrt(w.r2), "#7e4cff", .1); if (w.s === "zoom") m.trace(repere(v, w.o)!, w.k > 1 ? n : de!, "#e8308a", .07); if (w.s === "rayo") { const l = m.bornes(w.a.n / w.a.d, w.b.n); if (l) m.trace(l[0], l[1], "#3f8f14", .09); }
  }
  private toucher(q: P): void {
    const v = this.v; if (this.merci || this.mode === "nouvelle") return;
    if (this.mode === "quartier" || this.mode === "site") { const s = SITES.find((k) => k.q === this.q && egal(k, q)); if (s) { this.viserSite(s); return; } const h1 = v.b.find((k) => k.h && egal(k, q)), l = lieuxDe(v).find((k) => egal(k, q)); if (h1) this.ec.toast(`${Maj(repere(v, h1.h!)!.nom)}.`, "gens"); else if (l) this.ec.toast(`${Maj(l.nom)}. Ça, Plan A ne l'a pas effacé.`, "immeuble"); return; }
    if (this.mode === "voeu") { if (occupe(v, q)) { this.s.fx("refus"); this.mots = { t: "Cette case est déjà prise.", ton: "non" }; this.choix = null; } else { this.s.fx("choix"); this.choix = q; this.mots = null; } this.maj(); return; }
    if (this.mode === "quete") { const k = v.quetes[this.qui!.id]!, la = this.poses.get(cle(q)); if (la) { this.m.carte.oter(this.q, la.m); this.poses.delete(cle(q)); this.s.fx("ferme"); } else if (occupe(v, q)) { this.s.fx("refus"); this.mots = { t: "Cette case est déjà prise.", ton: "non" }; this.maj(); return; } else { if (this.poses.size >= k.nb) { const [c0, p0] = [...this.poses][0]!; this.m.carte.oter(this.q, p0.m); this.poses.delete(c0); } const o = this.m.carte.poser(this.q, { t: ENVIES[this.qui!.id]!.t, x: q.x, y: q.y }); this.poses.set(cle(q), { a: q, m: o }); void this.m.carte.pousser(o, .35); this.s.fx("choix"); } this.mots = null; this.maj(); return; }
    if (this.modele && libre(v, q)) { void this.poser(q); return; } const b = v.b.find((k) => egal(k, q)), pris = b && (b.h || b.o); this.modele = b ? null : this.modele; this.choix = b && !pris ? q : null; this.mots = b?.h ? { t: `C'est ${repere(v, b.h)!.nom} : on n'y touche pas !`, ton: "" } : b?.o ? { t: "Un habitant y tient. On le laisse.", ton: "" } : SITES.some((s) => s.q === this.q && egal(s, q)) ? { t: "Cette place est réservée à un bâtiment effacé.", ton: "" } : occupe(v, q) && !b ? { t: "Ce bâtiment a résisté à Plan A. Il reste.", ton: "" } : b ? null : { t: "Choisis d'abord ce que tu veux construire.", ton: "" }; this.s.fx(b ? "choix" : "refus"); this.maj();
  }
  private async batir(): Promise<void> {
    const q = this.qui!, v = this.v, w = v.voeux[q.id]!, c = this.choix!, m = this.m, k = m.carte; if (!c || this.occupe) return; const pi = this.visites.get(q.id), o = { t: q.t, x: c.x, y: c.y };
    if (!convient(v, w, c)) { const n = casser(this.x, 2); this.mots = { t: corriger(v, w, c), ton: "non" }; if (!v.rate.includes(q.id)) v.rate.push(q.id); this.a.sauver(); this.choix = null; this.occupe = true; this.maj(); this.s.fx("faux"); const b = k.poser(q.q, o); await k.pousser(b); m.crier(c, n ? `−${S(n, "brique")}` : "Pas ici !", "#c4260d"); if (pi) pi.humeur = "peur"; await attendre(350); this.s.fx("effondre", 1.2); m.fumee(m.point(c), 10); await k.abattre(q.q, b); if (pi) pi.humeur = "repos"; this.occupe = false; this.maj(); m.marquer([c], "fantome", "#8a92a3"); return; }
    this.occupe = true; if (!v.rate.includes(q.id)) this.x.compte["adresses"] = (this.x.compte["adresses"] ?? 0) + 1; v.hab[q.id] = 1; const b: Batiment = { ...o, h: q.id }; this.dessins(); this.corrige(w, "c" in w ? repere(v, w.c)! : null, c); v.b.push(b); delete v.voeux[q.id]; this.a.sauver(); this.s.fx("juste"); await k.pousser(k.poser(q.q, o)); this.refaire(c);
    if (pi) { pi.humeur = "marche"; pi.vif = 4; pi.but = [k.absolu(q.q, c.x + .3, -c.y + .45)]; await attendre(900); pi.humeur = "joie"; this.visites.delete(q.id); pi.lieu = String(q.q); } m.crier(c, `+${q.gens} habitants`, "#0b8f63"); this.s.fx("etoile"); this.merci = true; this.mots = null; this.choix = null; this.occupe = false; this.fete(); this.maj(); this.corrige(w, "c" in w ? repere(v, w.c)! : null, c); void this.rang();
  }
  private async planter(): Promise<void> {
    const q = this.qui!, v = this.v, k = v.quetes[q.id]!, m = this.m, c = m.carte, l = [...this.poses.values()], faux = l.filter((o) => !k.bonnes.some((b) => egal(b, o.a))); if (this.occupe || l.length < k.nb) return; this.occupe = true;
    if (faux.length) { const n = casser(this.x, 2); this.a.sauver(); this.mots = { t: corrigerQuete(v, k, faux[0]!.a), ton: "non" }; this.s.fx("faux"); this.maj(); m.crier(l[0]!.a, n ? `−${S(n, "brique")}` : "Pas comme ça !", "#c4260d"); await attendre(400); this.s.fx("effondre", 1.4); this.poses.clear(); await Promise.all(l.map((o) => c.abattre(q.q, o.m))); this.occupe = false; this.maj(); return; }
    for (const o of l) v.b.push({ t: ENVIES[q.id]!.t, x: o.a.x, y: o.a.y, o: 1 }); v.hab[q.id] = 2; delete v.quetes[q.id]; const s = nouveauxSucces(this.x); this.a.sauver(); this.s.fx("juste"); m.nettoyerTraces(); if (k.fig.length) k.fig.forEach((a, i) => this.corrige(k, a, k.bonnes[i]!)); else this.corrige(k, null, l[0]!.a); await Promise.all(l.map((o) => c.pousser(o.m, .5))); this.poses.clear(); this.refaire(l[0]!.a); const b = v.b.find((i) => i.h === q.id); if (b) m.crier(b, "Merci !", "#0b8f63"); for (const pi of m.foule.pions) if (pi.lieu === String(q.q)) { pi.humeur = "joie"; setTimeout(() => { if (pi.humeur === "joie") pi.humeur = "repos"; }, 2600); } this.s.fx("etoile"); if (bonheur(this.x) >= 100) m.confettis(90); this.merci = true; this.mots = null; this.occupe = false; this.maj(); for (const i of s) this.ec.toast(`${i.nom} : +${i.xp} XP`, "trophee");
  }
  private fete(): void { for (const s of nouveauxSucces(this.x)) this.ec.toast(`${s.nom} : +${s.xp} XP`, "trophee"); this.a.sauver(); }

  /* ─────────── Construire librement ─────────── */
  private batirIci(n: number): void { this.nettoyer(); this.q = n; this.mode = "chantier"; this.modele = null; this.choix = null; this.mots = null; this.m.vueVille(n, true); this.maj(); }
  private chantier(): (HTMLElement | null)[] {
    const x = this.x, n = briques(x), b = this.choix && this.v.b.find((k) => egal(k, this.choix!)), nom = b && CATALOGUE.find((k) => k.id === b.t);
    return [h("header.tete-ville", {}, this.b("rond.avec", () => this.retour(), icone("retour"), h("span", {}, "Retour")), h("h1", {}, "Construire"), ...this.compteurs().filter((e) => !e.classList.contains("bonheur"))),
      h("div.pied-ville.fiche-v.fiche-chantier", {}, b && nom ? h("div.demolir", {}, h("p", {}, h("b", {}, nom.nom)), this.b("large", () => void this.demolir(b), icone("recommencer"), `Démonter (${S(nom.prix, "brique")} de retour)`)) : h("p.consigne", {}, this.mots?.t ?? (this.modele ? "Touche une case libre pour construire." : "Choisis un bâtiment.")),
        h("div.catalogue", {}, ...CATALOGUE.map((o) => { const ok = quartierOuvert(x, o.q), k = this.b(`modele${this.modele === o ? ".pris" : ""}`, () => { this.modele = this.modele === o ? null : o; this.choix = null; this.mots = null; this.maj(); }, ok ? h("img", { src: `${this.images}ville/${o.id}.webp`, loading: "lazy", alt: "", draggable: "false" }) : h("i", {}, icone("verrou")), h("b", {}, o.nom), h("small", {}, ok ? h("span", {}, icone("brique"), String(o.prix)) : QUARTIERS[o.q - 1]!.nom, ok && o.gens ? h("span", {}, icone("gens"), `+${o.gens}`) : null)); k.disabled = !ok || o.prix > n; return k; })))];
  }
  private async poser(q: P): Promise<void> {
    const o = this.modele!, c = this.m.carte; if (briques(this.x) < o.prix) return; this.occupe = true; this.mots = null; const b: Batiment = { t: o.id, x: q.x, y: q.y }; this.v.b.push(b); this.a.sauver(); this.m.survoler(null); this.s.fx("tour"); if (o.gens) { this.m.crier(q, `+${o.gens}`, "#0b8f63"); for (let i = 0; i < Math.min(3, o.gens); i++) c.pion(this.q, q.x + .5, -q.y + .5, String(this.q)); } await c.pousser(c.poser(this.q, b)); this.refaire(); this.occupe = false; if (briques(this.x) < o.prix) this.modele = null; const d = $(".catalogue")?.scrollLeft ?? 0, dt = $(".catalogue")?.scrollTop ?? 0; this.maj(); const k = $(".catalogue"); if (k) { k.scrollLeft = d; k.scrollTop = dt; } this.fete(); void this.rang();
  }
  private async demolir(b: Batiment): Promise<void> { this.occupe = true; const v = this.v; v.b = v.b.filter((k) => k !== b); this.a.sauver(); this.choix = null; this.refaire(); const m = this.m.carte.poser(this.q, b); this.s.fx("effondre", 1.3); this.m.fumee(this.m.point(b), 8); await this.m.carte.abattre(this.q, m); this.occupe = false; this.maj(); }
  /** La ville a grandi : on le fête. */
  private async rang(): Promise<void> { const c = this.x.cite, r = rang(gens(this.x)); if (r <= c.rang) return; c.rang = r; this.a.sauver(); this.s.fx("elan"); this.m.confettis(70); this.ec.toast(`Ta ville devient : ${RANGS[r]![1]} !`, "immeuble"); }
}
