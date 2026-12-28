/** Ma ville : l'accueil du jeu. On y retrouve ses habitants, on leur cherche une adresse, on construit. */
import { type P, cle, egal, p } from "../moteur/geo.ts";
import { type Mission, QUARTIERS, monterPlan } from "../moteur/missions.ts";
import { type Partie, briques, casseDuJour, cleJour, connus, enAttente, gagnee, libres, quartierFini, quartierOuvert, suivante, totalEtoiles } from "../moteur/progres.ts";
import { type Batiment, type Habitant, type Modele, type Voeu, CATALOGUE, LIEUX, RANGS, convient, corriger, enonce, libre, occupe, population, rang, repere, voeuDe } from "../moteur/ville.ts";
import { type Etat, creerUnite } from "../moteur/regles.ts";
import { $, h, icone, riche } from "./dom.ts";
import type { Ecrans, Lieu } from "./ecrans.ts";
import type { ICONES } from "./icones.ts";
import type { Pion } from "./foule.ts";
import { type Monde, attendre } from "./monde.ts";
import type { Sons } from "./sons.ts";
import { axe as tracerAxe, fleche } from "./traces.ts";
import { VERMILLON } from "./palettes.ts";

export interface Portes { aller(l: Lieu): void; continuer(m: Mission): void; sauver(): void; aide(): void; reglages(): void }
/** Un habitant, dessiné comme son pion. */
export function visage(q: Habitant): HTMLElement {
  const n = [...q.id].reduce((s, c) => s * 7 + c.charCodeAt(0), 3), peau = ["#f6cfae", "#e2a77c", "#b97a50", "#8a5636", "#ffe0c4"][n % 5], cheveux = ["#3a2a22", "#c9762e", "#1d1d28", "#d9b25a", "#9aa3b5"][(n >> 2) % 5], coupe = ["M30 44a30 30 0 0 1 60 0c-8-10-20-14-30-14s-22 4-30 14z", "M28 58c-4-34 14-46 32-46s36 12 32 46c-2-18-14-28-32-28s-30 10-32 28z", "M32 40c4-20 16-26 28-26s26 6 30 24l-14-6-8 6-10-8-12 8z", "M36 34a26 16 0 0 1 48 0z"][(n >> 3) % 4];
  const s = h("span.portrait.habitant", { "aria-hidden": "true", style: `--cl:${q.couleur}33` }); s.innerHTML = q.id === "a" ? '<svg viewBox="0 0 120 120"><rect x="14" y="16" width="92" height="82" rx="14" fill="#12151f"/><rect x="22" y="24" width="76" height="66" rx="7" fill="#fdfdfb"/><circle cx="46" cy="52" r="10" fill="none" stroke="#12151f" stroke-width="4"/><circle cx="78" cy="52" r="10" fill="none" stroke="#12151f" stroke-width="4"/><circle cx="46" cy="55" r="4" fill="#ff3b1f"/><circle cx="78" cy="55" r="4" fill="#ff3b1f"/><path d="M46 78q16 6 32 0" stroke="#12151f" stroke-width="4" fill="none"/></svg>' : `<svg viewBox="0 0 120 120"><path d="M22 124c4-30 18-42 38-42s34 12 38 42z" fill="${q.couleur}"/><circle cx="60" cy="50" r="30" fill="${peau}"/><path d="${coupe}" fill="${cheveux}"/><circle cx="50" cy="54" r="3.6" fill="#12151f"/><circle cx="70" cy="54" r="3.6" fill="#12151f"/><path d="M51 66q9 8 18 0" stroke="#12151f" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>`; return s;
}
const S = (n: number, m: string): string => `${n} ${m}${n > 1 ? "s" : ""}`;
const TETES: Partial<Record<string, number>> = { fontaine: .75, windmill: 2.1 };

export class Cite {
  ouverte = false; private mode: "vue" | "voeu" | "chantier" = "vue"; private qui: Habitant | null = null; private choix: P | null = null; private modele: Modele | null = null; private e!: Etat; private occupe = false; private mots: { t: string; ton: "" | "ok" | "non" } | null = null; private visites = new Map<string, Pion>(); private merci = false; private ids = new Map<string, number>();
  private m: Monde; private s: Sons; private x: Partie; private ec: Ecrans; private a: Portes; private images: string;
  constructor(m: Monde, s: Sons, x: Partie, ec: Ecrans, a: Portes, images: string) {
    this.images = images;
    this.m = m; this.s = s; this.x = x; this.ec = ec; this.a = a; const c = $("#toile"); let d: { x: number; y: number } | null = null;
    c.addEventListener("pointerdown", (v) => { d = { x: v.clientX, y: v.clientY }; }); c.addEventListener("pointerup", (v) => { if (!d || Math.hypot(v.clientX - d.x, v.clientY - d.y) > 16) return; d = null; if (this.active()) { const q = m.caseA(v.clientX, v.clientY, false); if (q) this.toucher(q); } });
    c.addEventListener("pointermove", (v) => { if (!this.active() || v.pointerType === "touch" || this.mode === "vue") return; const q = m.caseA(v.clientX, v.clientY, false); m.survoler(q, q && libre(x.ville, q) ? "#0b8f63" : VERMILLON); c.style.cursor = q ? "pointer" : ""; });
    addEventListener("keydown", (v) => { if (!this.active() || this.mode === "vue" || v.key !== "Escape") return; v.preventDefault(); this.retour(); }); addEventListener("resize", () => { if (this.ouverte) this.placer(); });
  }
  private active(): boolean { return this.ouverte && !this.occupe && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private ciel(): string { const t = new Date().getHours(); return t >= 21 || t < 6 ? "nuit" : t >= 18 ? "soir" : "matin"; }

  ouvrir(): void { this.ouverte = true; this.mode = "vue"; this.qui = null; this.mots = null; this.installer(); this.m.menu("ville", true); this.maj(); this.m.cadrer(true); void this.rang(); }
  fermer(): void { this.ouverte = false; this.m.survoler(null); $("#ecran").classList.remove("ville"); document.querySelectorAll(".repere").forEach((e) => e.remove()); }
  private installer(): void {
    const v = this.x.ville, c = this.ciel(); document.body.toggleAttribute("data-nuit", c === "nuit"); const e = this.e = monterPlan({ r: 4, plan: Array.from({ length: 9 }, () => "........."), att: [], objectif: { sorte: "tenir", tours: 9 }, reseau: 1 }, []); this.ids.clear(); this.visites.clear();
    for (const l of LIEUX) this.ids.set(cle(l), e.unites[e.unites.push(creerUnite(e, "bat", l.t, l, 1)) - 1]!.id); for (const b of v.b) this.ids.set(cle(b), e.unites[e.unites.push(creerUnite(e, "bat", b.t, b, 1)) - 1]!.id);
    const places = [p(0, -1), p(1, 0), p(-1, 0), p(1, -1), p(-1, -1), p(0, 1), p(0, -2)].filter((q) => libre(v, q)); connus(this.x).slice(0, 3).forEach((r, i) => { const q = places[i]; if (q) e.unites.push(creerUnite(e, "robot", r, q, 3)); });
    const part = QUARTIERS.filter((q) => quartierFini(this.x, q.n)).length / QUARTIERS.length; this.m.installer(e, c, { vie: .25 + part * .75, ville: true, nu: !gagnee(this.x, "r1") && !gagnee(this.x, "5-1") }); for (const u of e.unites) { const a = this.m.acteur(u.id); if (a?.barre) a.barre.visible = false; } this.peupler();
  }
  /** Les gens se promènent dans les rues, le long des cases. */
  private peupler(): void {
    const f = this.m.foule, v = this.x.ville, bord = 4.5; f.vider(); f.choisir = (q) => { if (q.lieu) return null; const l: [number, number][] = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([a, b]) => [q.x + a, q.z + b] as [number, number]).filter(([a, b]) => Math.abs(a) <= bord && Math.abs(b) <= bord); return [l[Math.floor(Math.random() * l.length)]!]; };
    const n = Math.min(46, 3 + Math.round(population(v) * .55)); for (let i = 0; i < n; i++) f.ajouter(Math.floor(Math.random() * 10) - 4.5, Math.floor(Math.random() * 10) - 4.5, "", "", 1.25);
    const l = enAttente(this.x).slice(0, 4), libres = [[-1.5, 4.5], [1.5, 4.5], [3.5, 4.5], [-3.5, 4.5]]; l.forEach((q, i) => { const [a, b] = libres[i]!; this.visites.set(q.id, f.ajouter(a!, b!, `v-${q.id}`, q.couleur, 1.9)); });
  }

  /* ─────────── Panneaux ─────────── */
  private b(classe: string, clic: () => void, ...c: Parameters<typeof h>[2][]): HTMLButtonElement { return h(`button${classe ? `.${classe}` : ""}`, { type: "button", onclick: () => { this.s.fx("clic"); clic(); } }, ...c) as HTMLButtonElement; }
  maj(): void {
    if (!this.ouverte) return; const z = $("#ecran"); z.hidden = false; z.className = `ville m-${this.mode}`; document.querySelectorAll(".repere").forEach((e) => e.remove()); z.replaceChildren(...(this.mode === "vue" ? this.vue() : this.mode === "voeu" ? this.voeu() : this.chantier())); this.placer(); this.dessins();
  }
  private placer(): void { const b = $(".pied-ville")?.getBoundingClientRect(), t = $(".tete-ville")?.getBoundingClientRect(); if (!b || !t) return; const cote = b.left > innerWidth * .4 || b.right < innerWidth * .6; this.m.placer(cote ? { h: t.bottom, b: 0, g: b.right < innerWidth * .6 ? b.right : 0, d: b.left > innerWidth * .4 ? innerWidth - b.left : 0 } : { h: t.bottom, b: innerHeight - b.top, g: 0, d: 0 }); }
  private compteurs(): HTMLElement[] { const v = this.x.ville, n = population(v), r = rang(n); return [h("span.compteur.gens", { title: RANGS[r + 1] ? `${RANGS[r + 1]![1]} à ${RANGS[r + 1]![0]} habitants` : "" }, icone("gens"), h("b", {}, String(n)), h("small", {}, RANGS[r]![1])), h("span.compteur.briques", { title: "Briques à dépenser" }, icone("brique"), h("b", {}, String(briques(this.x))), h("small", {}, "briques")), h("span.compteur.etoile", { title: "Étoiles" }, icone("etoile"), h("b", {}, String(totalEtoiles(this.x))))]; }
  private vue(): HTMLElement[] {
    const x = this.x, s = suivante(x), d = new Date(), coup = casseDuJour(x, d), fait = !!x.jours[cleJour(d)], nuit = gagnee(x, "1-5"), l = enAttente(x);
    const t = (i: keyof typeof ICONES, nom: string, sous: string, clic: (() => void) | null, neuf = false): HTMLElement => { const b = this.b(`case${neuf ? ".neuf" : ""}`, clic ?? (() => {}), icone(clic ? i : "verrou"), h("b", {}, nom), h("small", {}, sous)); b.disabled = !clic; return b; }; const bq = briques(x);
    for (const q of l.slice(0, 4)) { const pi = this.visites.get(q.id); if (!pi) continue; const b = this.b("repere", () => this.demander(q), "!"); b.setAttribute("aria-label", `${q.nom} cherche une maison`); $("#reperes").append(b); this.m.suivre(b, () => this.m.point(p(pi.x, -pi.z), .62)); }
    return [h("header.tete-ville", {}, h("a.logo", { href: "../index.html", title: "Retour à mathenlarge" }, "PLAN", h("em", {}, "B")), ...this.compteurs(), h("div.fin", {}, this.b("rond", () => this.a.aide(), icone("aide"), h("span.vh", {}, "Aide")), this.b("rond", () => this.a.reglages(), icone("reglages"), h("span.vh", {}, "Réglages")))),
      h("div.pied-ville", {}, l.length ? h("div.demandes", {}, ...l.slice(0, 2).map((q) => this.b("demande", () => this.demander(q), visage(q), h("span", {}, h("b", {}, q.nom), h("small", {}, "cherche une adresse")), icone("suite")))) : null,
        s ? this.b("principal", () => this.a.continuer(s), icone("jouer"), h("span", {}, h("b", {}, "Mission suivante"), h("small", {}, `${QUARTIERS[s.q - 1]!.nom} · ${s.nom}`))) : this.b("principal", () => this.a.aller({ t: "carte" }), icone("etoile"), h("span", {}, h("b", {}, "Rejouer"), h("small", {}, "L'histoire est terminée"))),
        h("nav.cases", {}, t("brique", "Construire", bq ? S(bq, "brique") : "Plus de briques", () => { this.mode = "chantier"; this.modele = null; this.choix = null; this.mots = null; this.m.menu("plan"); this.maj(); }, bq >= 5), t("carte", "Missions", `${S(totalEtoiles(x), "étoile")}`, () => this.a.aller({ t: "carte" })), t("calendrier", "Coup du jour", coup ? (fait ? "Réussi" : "À faire") : "Bientôt", coup ? () => this.a.aller({ t: "jour" }) : null, !!coup && !fait), t("garage", "Garage", libres(x) ? S(libres(x), "étoile") : "Modules", () => this.a.aller({ t: "garage" })), t("lune", "Nuit blanche", nuit ? (x.nuit.record ? `Record : ${x.nuit.record}` : "Sans fin") : "Bientôt", nuit ? () => this.a.aller({ t: "nuit" }) : null), t("trophee", "Succès", String(x.succes.length), () => this.a.aller({ t: "succes" }))))];
  }
  demander(q: Habitant): void { const w = voeuDe(this.x.ville, q.id); if (!w) { this.ec.toast("La ville est trop pleine : démolis un bâtiment pour lui faire une place.", "immeuble"); return; } this.a.sauver(); this.qui = q; this.mode = "voeu"; this.choix = null; this.mots = null; this.merci = false; this.s.fx("ouvre"); this.m.menu("plan"); this.maj(); }
  private retour(): void { this.s.fx("ferme"); this.mode = "vue"; this.qui = null; this.choix = null; this.modele = null; this.mots = null; this.m.nettoyerTraces(); this.m.effacer(); this.m.survoler(null); this.m.menu("ville"); this.maj(); }
  private voeu(): HTMLElement[] {
    const q = this.qui!, w = this.x.ville.voeux[q.id]!, ici = this.choix; return [h("header.tete-ville", {}, this.b("rond", () => this.retour(), icone("retour"), h("span.vh", {}, "Retour")), h("h1", {}, `Une adresse pour ${q.nom}`)),
      h("div.pied-ville.fiche-voeu", {}, h("div.qui", {}, visage(q), h("div", {}, h("b", {}, q.nom), h("small", {}, q.metier), h("p", {}, this.merci ? q.merci : q.dit))), this.merci ? null : h("p.enonce", {}, ...riche(enonce(this.x.ville, w))), this.mots ? h(`p.note${this.mots.ton ? `.${this.mots.ton}` : ""}`, { role: "status" }, this.mots.t) : null,
        this.merci ? this.b("principal", () => this.retour(), "Bienvenue !", icone("suite")) : (() => { const b = this.b("principal", () => void this.batir(), icone("immeuble"), ici ? "Construire ici" : "Touche une case de la ville"); b.disabled = !ici || this.occupe; return b; })())];
  }
  private dessins(): void {
    const m = this.m, v = this.x.ville; m.nettoyerTraces(); m.effacer(); if (this.mode === "vue") return; if (this.choix) m.marquer([this.choix], "choix", "#0b8f63"); if (this.mode !== "voeu" || this.merci) return;
    const w = v.voeux[this.qui!.id]!, l = "c" in w ? "a" in w ? [w.a, w.b, w.c] : "o" in w ? [w.o, w.c] : [w.c] : []; m.nommer((l as string[]).map((id) => { const r = repere(v, id)!, bas = LIEUX.find((k) => k.id === id)?.t ?? ""; return { nom: r.nom.charAt(0).toUpperCase() + r.nom.slice(1), x: r.x, y: r.y, h: TETES[bas] ?? 1.45, fort: id === ("c" in w ? w.c : "") }; }));
    if (w.s === "vecto") { fleche(m, repere(v, w.a)!, repere(v, w.b)!, "#185cff", .12); m.marquer([repere(v, w.c)!], "choix", VERMILLON); } if (w.s === "miro") { tracerAxe(m, this.e, p(0, 0), w.axe, VERMILLON); m.marquer([repere(v, w.c)!], "choix", "#008f80"); } if (w.s === "pivo" || w.s === "zoom") { m.cercle(repere(v, w.o)!, .62, "#185cff", .1); m.marquer([repere(v, w.c)!], "choix", VERMILLON); } if (w.s === "compa") m.marquer([repere(v, w.c)!], "choix", VERMILLON);
  }
  /** Après coup : la construction qui mène à la bonne case. */
  private corrige(w: Voeu, n: P): void {
    const m = this.m, v = this.x.ville; if (w.s === "vecto") fleche(m, repere(v, w.c)!, n, "#185cff", .12); if (w.s === "miro") { const c = repere(v, w.c)!; m.tirets(c, n, "#12151f"); } if (w.s === "pivo") { const o = repere(v, w.o)!, c = repere(v, w.c)!; m.trace(o, c, "#185cff", .06); m.trace(o, n, "#185cff", .06); } if (w.s === "compa") m.cercle(repere(v, w.c)!, Math.sqrt(w.r2), "#7e4cff", .1); if (w.s === "zoom") { const o = repere(v, w.o)!, c = repere(v, w.c)!; m.trace(o, w.k > 1 ? n : c, "#e8308a", .07); } if (w.s === "rayo") { const l = m.bornes(w.a.n / w.a.d, w.b.n); if (l) m.trace(l[0], l[1], "#3f8f14", .09); }
  }
  private toucher(q: P): void {
    const v = this.x.ville; if (this.mode === "vue" || this.merci) return; if (Math.abs(q.x) > 4 || Math.abs(q.y) > 4) return;
    if (this.mode === "voeu") { if (occupe(v, q)) { this.s.fx("refus"); this.mots = { t: "Cette case est déjà prise.", ton: "non" }; this.choix = null; } else { this.s.fx("choix"); this.choix = q; this.mots = null; } this.maj(); return; }
    if (this.modele && libre(v, q)) { void this.poser(q); return; } const b = v.b.find((k) => egal(k, q)); this.modele = b ? null : this.modele; this.choix = b && !b.h ? q : null; this.mots = b?.h ? { t: `C'est ${repere(v, b.h)!.nom} : on n'y touche pas !`, ton: "" } : LIEUX.some((l) => egal(l, q)) ? { t: "Ce bâtiment a résisté à Plan A. Il reste.", ton: "" } : b ? null : { t: "Choisis d'abord ce que tu veux construire.", ton: "" }; this.s.fx(b ? "choix" : "refus"); this.maj();
  }
  private async eriger(b: Batiment): Promise<void> { const u = creerUnite(this.e, "bat", b.t, b, 1), r = this.e.unites.find((k) => k.genre === "robot" && egal(k, b)); this.e.unites.push(u); this.ids.set(cle(b), u.id); if (r) { this.m.retirer(r.id); this.e.unites = this.e.unites.filter((k) => k !== r); } this.m.ajouter(u); this.s.fx("tour"); await this.m.pousser(u.id); }
  private async batir(): Promise<void> {
    const q = this.qui!, v = this.x.ville, w = v.voeux[q.id]!, c = this.choix!, m = this.m; if (!c || this.occupe) return;
    if (!convient(v, w, c)) { this.mots = { t: corriger(v, w, c), ton: "non" }; if (!v.rate.includes(q.id)) v.rate.push(q.id); this.a.sauver(); this.choix = null; this.occupe = true; this.maj(); this.s.fx("faux"); const b: Batiment = { t: q.t, x: c.x, y: c.y }, pi = this.visites.get(q.id); await this.eriger(b); m.crier(c, "Pas ici !", "#c4260d"); if (pi) pi.humeur = "peur"; await attendre(350);
      const u = this.e.unites.pop()!; this.ids.delete(cle(b)); this.s.fx("effondre", 1.2); await m.mourir(u.id); if (pi) pi.humeur = "repos"; this.occupe = false; this.maj(); m.marquer([c], "fantome", "#8a92a3"); return; }
    this.occupe = true; const premier = !v.rate.includes(q.id); v.hab[q.id] = premier ? 2 : 1; const b: Batiment = { t: q.t, x: c.x, y: c.y, h: q.id }; this.dessins(); this.corrige(w, c); v.b.push(b); delete v.voeux[q.id]; v.rate = v.rate.filter((k) => k !== q.id); this.a.sauver(); this.s.fx("juste"); await this.eriger(b);
    const pi = this.visites.get(q.id); if (pi) { pi.humeur = "marche"; pi.vif = 4; pi.but = [[c.x + .3, -c.y + .45]]; await attendre(900); pi.humeur = "joie"; } m.crier(c, premier ? "+1 étoile" : `+${q.gens}`, "#0b8f63"); this.s.fx("etoile"); m.fumee(m.point(c), 0); this.merci = true; this.mots = null; this.choix = null; this.occupe = false; this.maj(); this.corrige(w, c); void this.rang();
  }
  /** Première visite : une maison est déjà choisie, il ne reste qu'à toucher une case. */
  premiereMaison(): void { this.mode = "chantier"; this.modele = CATALOGUE.find((k) => k.gens && k.q <= 1 && k.prix <= briques(this.x)) ?? null; this.choix = null; this.mots = { t: "Ta première maison ! Touche une case libre de la ville.", ton: "" }; this.m.menu("plan"); this.maj(); }
  private chantier(): HTMLElement[] {
    const x = this.x, n = briques(x), b = this.choix && x.ville.b.find((k) => egal(k, this.choix!)), nom = b && CATALOGUE.find((k) => k.id === b.t);
    return [h("header.tete-ville", {}, this.b("rond", () => this.retour(), icone("retour"), h("span.vh", {}, "Retour")), h("h1", {}, "Construire"), ...this.compteurs().slice(0, 2)),
      h("div.pied-ville.fiche-chantier", {}, b && nom ? h("div.demolir", {}, h("p", {}, h("b", {}, nom.nom)), this.b("large", () => void this.demolir(b), icone("recommencer"), `Démonter (${S(nom.prix, "brique")} de retour)`)) : h("p.consigne", {}, this.mots?.t ?? (this.modele ? "Touche une case libre pour construire." : "Choisis un bâtiment.")),
        h("div.catalogue", {}, ...CATALOGUE.map((o) => { const ok = quartierOuvert(x, o.q), k = this.b(`modele${this.modele === o ? ".pris" : ""}`, () => { this.modele = this.modele === o ? null : o; this.choix = null; this.mots = null; this.maj(); }, ok ? h("img", { src: `${this.images}ville/${o.id}.webp`, loading: "lazy", alt: "", draggable: "false" }) : h("i", {}, icone("verrou")), h("b", {}, o.nom), h("small", {}, ok ? h("span", {}, icone("brique"), String(o.prix)) : QUARTIERS[o.q - 1]!.nom, ok && o.gens ? h("span", {}, icone("gens"), `+${o.gens}`) : null)); k.disabled = !ok || o.prix > n; return k; })))];
  }
  private async poser(q: P): Promise<void> {
    const o = this.modele!; if (briques(this.x) < o.prix) return; this.occupe = true; this.mots = this.mots && o.gens ? { t: `${o.gens} habitants emménagent ! Touche la flèche, en haut, pour revenir en ville.`, ton: "" } : null; const b: Batiment = { t: o.id, x: q.x, y: q.y }; this.x.ville.b.push(b); this.a.sauver(); this.m.survoler(null); const e = this.eriger(b); if (o.gens) { this.m.crier(q, `+${o.gens}`, "#0b8f63"); for (let i = 0; i < Math.min(3, o.gens); i++) this.m.foule.ajouter(q.x + .5, -q.y + .5, "", "", 1.25); } await e; this.occupe = false; if (briques(this.x) < o.prix) this.modele = null; const d = $(".catalogue")?.scrollLeft ?? 0, dt = $(".catalogue")?.scrollTop ?? 0; this.maj(); const k = $(".catalogue"); if (k) { k.scrollLeft = d; k.scrollTop = dt; } void this.rang();
  }
  private async demolir(b: Batiment): Promise<void> { this.occupe = true; const v = this.x.ville; v.b = v.b.filter((k) => k !== b); this.a.sauver(); this.choix = null; const id = this.ids.get(cle(b)); this.s.fx("effondre", 1.3); if (id !== undefined) { this.e.unites = this.e.unites.filter((u) => u.id !== id); await this.m.mourir(id); } this.occupe = false; this.maj(); }
  /** La ville a grandi : on le fête. */
  private async rang(): Promise<void> { const v = this.x.ville, r = rang(population(v)); if (r <= v.rang) return; v.rang = r; this.a.sauver(); this.s.fx("elan"); this.m.confettis(70); this.ec.toast(`Ta ville devient : ${RANGS[r]![1]} !`, "immeuble"); }
}
