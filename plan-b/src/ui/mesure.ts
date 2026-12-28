/** Une longueur à calculer pour toucher la machine : la caisse suspendue à son câble, ou l'onde de Compa. Pas de quadrillage, donc rien à compter : il faut Pythagore. */
import { type P, p } from "../moteur/geo.ts";
import type { Faute } from "../moteur/memoire.ts";
import { type Etat, type Unite, machines } from "../moteur/regles.ts";
import { type Releve, type Tir, arrivee, bord, expliquerTir, fauteTir, indiceTir, monterReleve, tirer } from "../moteur/triangle.ts";
import type { NomCours } from "./cours.ts";
import { $, h, icone, racine, riche } from "./dom.ts";
import { type Monde, attendre } from "./monde.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import { type Fin, type Jeu, type Lancement, ETAGES, bandeau, compteurs } from "./partie.ts";
import type { Sons } from "./sons.ts";
const ENCRE = "#12151f", VERT = "#0b8f63", VIOLET = COULEURS.compa, nb = (n: number): string => String(n).replace(".", ",");
export type LancementMesure = Pick<Lancement, "nom" | "but" | "ciel" | "manche" | "manches" | "perdu"> & { releve: Releve; k: number; etat: Etat };

export class Mesure {
  ouvert = false; occupe = false; private l!: LancementMesure; t!: Tir; e!: Etat; private k = 0; private val = ""; private aide = 0; private etages = ETAGES; private pertes = 0; private rate = 0; private essais = 0; private note = ""; private message: { titre: string; t: string } | null = null; private continuer: (() => void) | null = null; private bon = false; /** Le carré du rayon de l'onde lancée : on garde son cercle à l'écran. */ private onde = 0; private finir!: (f: Fin) => void;
  private monde: Monde; private sons: Sons; private jeu: Jeu; private juste: (oui: boolean) => void;
  constructor(monde: Monde, sons: Sons, jeu: Jeu, juste: (oui: boolean) => void) {
    this.monde = monde; this.sons = sons; this.jeu = jeu; this.juste = juste;
    $("#fin-tour").addEventListener("click", () => { if (!this.ouvert) return; if (this.continuer) { const f = this.continuer; this.continuer = null; f(); return; } if (this.actif() && Number(this.val)) void this.lancer(); });
    $("#b-indice").addEventListener("click", () => { if (!this.actif() || this.aide > 1) return; this.aide++; this.sons.fx("ouvre"); this.maj(); });
    addEventListener("keydown", (v) => { if (!this.actif() || v.ctrlKey || v.metaKey || v.altKey) return; if (/^\d$/.test(v.key)) this.taper(v.key); else if (v.key === "Backspace") { v.preventDefault(); this.taper("<"); } else if (v.key === "Enter" && Number(this.val) && !(v.target instanceof HTMLButtonElement)) { v.preventDefault(); void this.lancer(); } });
  }
  /** Ce que l'erreur révèle, gardé pour plus tard. */ noter: (k: Faute | null) => void = () => {};
  /** Rouvre une leçon par-dessus la mission. */ cours: ((n: NomCours, ciel: string) => Promise<boolean>) | null = null;
  private actif(): boolean { return this.ouvert && !this.occupe && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private taper(c: string): void { if (!this.actif()) return; this.val = c === "<" ? this.val.slice(0, -1) : (this.val + c).replace(/^0+/, "").slice(0, 3); this.note = ""; this.sons.fx("tick"); this.maj(); }

  jouer(l: LancementMesure): Promise<Fin> {
    this.l = l; this.k = l.k; this.etages = ETAGES; this.pertes = this.rate = this.essais = 0; this.note = ""; this.ouvert = true; this.cadre(); this.monter(l.etat); return new Promise((ok) => { this.finir = ok; });
  }
  private cadre(): void { $("#jeu").hidden = false; $("#jeu").classList.add("calme"); $("#equipe").replaceChildren(); $("#tuto").hidden = true; $("#coord").hidden = true; document.body.dataset["tuto"] = ""; $("#m-nom").textContent = this.l.nom; $("#m-but").textContent = this.l.but.replace(/ ([:;!?])/g, "\u00a0$1"); this.monde.aplomb = true; this.monde.menu("plan"); this.monde.vitesse = 1.15; }
  /** (Re)pose le relevé. « deja » : le plan monté pour le dialogue. */
  private monter(deja?: Etat): void {
    this.t = tirer(this.l.releve, this.k); this.val = ""; this.aide = 0; this.message = null; this.continuer = null; this.bon = false; this.onde = 0; this.e = deja ?? monterReleve(this.t); if (!deja) { this.monde.installer(this.e, this.l.ciel); equiper(this.monde, this.t); }
    if (this.etages < ETAGES) { const b = this.immeuble(); if (b) void this.monde.etage(b.id, this.etages / ETAGES, true); } this.occupe = false; this.maj(); this.placer();
  }
  private immeuble(): Unite | undefined { return this.e.unites.find((u) => u.genre === "bat"); }
  private lire(titre: string, t: string): Promise<void> { this.message = { titre, t }; return new Promise<void>((ok) => { this.continuer = ok; this.maj(); }).then(() => { this.message = null; }); }

  private async lancer(): Promise<void> {
    const m = this.monde, t = this.t, n = Number(this.val), bon = n === t.n, u = machines(this.e)[0]!, bot = this.e.unites.find((x) => x.genre === "robot")!, { q, dehors } = arrivee(t, n), caisse = t.r.arme === "caisse"; this.occupe = true; this.aide = 0; this.maj(); m.jouer(m.acteur(bot.id), "action");
    if (caisse) { this.sons.fx("saut"); await m.larguer(q, dehors); this.sons.fx(dehors ? "effondre" : "choc"); } else { this.sons.fx("onde"); await m.onde(t.D, Math.min(n * t.u ** 2, 90), VIOLET); this.onde = n; }
    if (!this.ouvert) return; this.essais++; this.juste(bon);
    if (bon) { this.bon = true; this.sons.fx("juste"); this.dessiner(); this.sons.fx("boum"); m.crier(t.M, "Boum !", VERT); await m.mourir(u.id); m.jouer(m.acteur(bot.id), "yes"); const fin = (this.l.manche ?? 0) >= (this.l.manches ?? 1) - 1; await attendre(1300); m.feter(fin); await attendre(fin ? 1300 : 500); if (this.ouvert) this.fermer(true); return; }
    this.sons.fx("faux"); this.rate++; this.noter(fauteTir(t, n)); m.jouer(m.acteur(bot.id), "no"); m.crier(caisse ? q : t.M, dehors && caisse ? "Crac !" : caisse ? "À côté !" : "Ratée !", VERMILLON); await attendre(600); if (!this.ouvert) return;
    if (await this.riposte(u)) { if (!this.ouvert) return; if (this.l.perdu) { $("#jeu").hidden = true; await this.l.perdu(); if (!this.ouvert) return; $("#jeu").hidden = false; } this.etages = ETAGES; this.k++; this.monter(); bandeau("On y retourne"); return; }
    if (!this.ouvert) return; await this.lire(caisse ? dehors ? "La caisse a dépassé le quai" : n > t.n ? "La caisse est tombée trop loin" : "La caisse est tombée trop tôt" : n > t.n ? "L'onde est passée trop loin" : "L'onde s'est arrêtée trop tôt", expliquerTir(t, n)); if (!this.ouvert) return;
    this.k++; this.note = "La machine a bougé : les **nombres ont changé**. Refais le calcul."; this.monter();
  }
  private async riposte(l: Unite): Promise<boolean> {
    const m = this.monde, b = this.immeuble(); if (!b) return false; m.foule.humeur(String(b.id), "peur"); m.ouvrirCiel(b); await attendre(250); this.sons.fx("obus"); await m.attaquer(l.id, [p(b.x, b.y)], false, "mortier"); this.etages--; this.pertes++; this.jauges(); if (this.etages > 0) { this.sons.fx("effondre", 1.35); await m.etage(b.id, this.etages / ETAGES); return false; }
    this.sons.fx("effondre"); await m.mourir(b.id); await attendre(700); return true;
  }
  private async revoir(n: NomCours): Promise<void> { if (!this.actif() || !this.cours) return; this.occupe = true; this.sons.fx("ouvre"); if (!await this.cours(n, this.l.ciel)) { this.quitter(); return; } if (!this.ouvert) return; const { val } = this; this.cadre(); this.monter(); this.val = val; this.maj(); }
  private fermer(gagne: boolean, quitte = false): void { this.ouvert = false; this.continuer = null; this.message = null; this.monde.aplomb = false; $("#panneau").classList.remove("vise", "parle"); this.finir({ gagne, etat: { ...this.e, essais: this.essais, justes: gagne ? 1 : 0 }, recommence: this.rate > 0, planC: false, quitte, pertes: this.pertes }); }
  quitter(): void { $("#jeu").hidden = true; this.fermer(false, true); }
  recommencer(): void { if (this.occupe) return; this.note = ""; this.monter(); }
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; this.monde.placer(cote ? { h: haut, d: innerWidth - q.left, b: 6, g: 0 } : { h: haut, d: 0, b: innerHeight - q.top, g: 0 }); }

  /* ─────────── Affichage ─────────── */
  private jauges(): void { $("#jauges").replaceChildren(...compteurs(this.l, this.etages)); }
  maj(): void { if (!this.ouvert) return; this.jauges(); this.dessiner(); this.panneau(); }
  private dessiner(): void { const m = this.monde; m.nettoyerTraces(); tracer(m, this.t, this.val ? `√${this.val}` : "?", this.bon ? VERT : VIOLET); if (this.onde) m.cercle(this.t.D, Math.min(Math.sqrt(this.onde) * this.t.u, 9.5), this.bon ? VERT : VIOLET, .08); }
  private panneau(): void {
    const g = this.message, t = this.t, n = Number(this.val), q = Math.sqrt(n), z = $("#action"), pan = $("#panneau"), but = t.r.arme === "caisse" ? "Quelle est la longueur du **trajet de la caisse**, sous le câble ?" : "Quelle est la distance entre **Compa** et la **machine** ?", dit = this.occupe ? t.r.arme === "caisse" ? "La caisse est partie…" : "L'onde est partie…" : this.aide ? indiceTir(t, this.aide) : this.note || but; pan.classList.remove("outille"); pan.classList.toggle("parle", !!g); pan.classList.toggle("vise", !g);
    const cle = (c: string): HTMLElement => h("button", { type: "button", onclick: () => this.taper(c) }, c), lecon: NomCours = t.r.cherche === "cote" ? "cote" : "pythagore";
    z.replaceChildren(g ? h("div.bulle.faux", {}, this.jeu.portrait("compa"), h("div", {}, h("h3", {}, g.titre), h("p", {}, ...riche(g.t)))) : h("div.guide", {}, this.jeu.portrait("compa"), h("p", {}, ...riche(dit))), ...(g || this.occupe ? [] : [h("div.viseur", {}, h("div.saisie", {}, racine(h("output.champ.actif", {}, this.val || h("em", {}, "?"))), h("i.metre", {}, "m"), h("span.vaut", {}, n ? `${Number.isInteger(q) ? "=" : "≈"} ${nb(Math.round(q * 10) / 10)} m` : "")), h("div.pave", { style: "--n:6" }, ...[..."1234567890"].map(cle), h("button.efface", { type: "button", "aria-label": "Effacer", onclick: () => this.taper("<") }, icone("efface"))))]), ...(this.aide && !g && !this.occupe ? [h("button.revoir", { type: "button", onclick: () => void this.revoir(lecon) }, icone("recommencer"), "Revoir la leçon")] : []));
    const f = $<HTMLButtonElement>("#fin-tour"), i = $<HTMLButtonElement>("#b-indice"); $("#plan-c").hidden = true; $("#annuler").hidden = true; f.className = ""; f.hidden = this.occupe && !g; if (this.continuer) { f.classList.add("suite"); f.disabled = false; f.replaceChildren("Compris", icone("suite")); } else { f.classList.add("lancer"); f.disabled = !n; if (n) f.classList.add("invite"); f.replaceChildren(icone("jouer"), t.r.arme === "caisse" ? "Lâcher" : "Lancer"); }
    i.hidden = !!g || this.occupe; i.disabled = this.aide > 1; $("#panneau footer").hidden = f.hidden && i.hidden; this.placer();
  }
}
/** Le câble de la caisse, tendu du départ jusqu'au bord du quai. */
export function equiper(m: Monde, t: Tir): void { if (t.r.arme !== "caisse") return; const L = Math.hypot(t.M.x - t.D.x, t.M.y - t.D.y), k = bord(t) + .55; m.cable(t.D, p(t.D.x + (t.M.x - t.D.x) / L * k, t.D.y + (t.M.y - t.D.y) / L * k)); }
/** Le triangle : deux longueurs mesurées, l'angle droit, et le trajet à trouver. */
export function tracer(m: Monde, t: Tir, trajet: string, couleur: string): void {
  const cote = t.r.cherche === "cote", { D, M, T } = t, C = cote ? D : T, A = cote ? T : D, mil = (a: P, b: P, c: P): P => { const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, L = Math.hypot(b.x - a.x, b.y - a.y), n = p(-(b.y - a.y) / L, (b.x - a.x) / L), s = (c.x - x) * n.x + (c.y - y) * n.y > 0 ? -1 : 1; return p(x + n.x * s * .42, y + n.y * s * .42); };
  const u = (a: P, b: P): P => { const L = Math.hypot(b.x - a.x, b.y - a.y); return p((b.x - a.x) / L * .62, (b.y - a.y) / L * .62); }, v = u(C, A), w = u(C, M), S = p(C.x + v.x + w.x, C.y + v.y + w.y); m.trace(p(C.x + v.x, C.y + v.y), S, VERMILLON, .08, 1, true); m.trace(p(C.x + w.x, C.y + w.y), S, VERMILLON, .08, 1, true);
  m.trace(D, T, ENCRE, .07); m.trace(T, M, ENCRE, .07); m.tirets(D, M, couleur); m.etiquette(`${cote ? t.b : t.a} m`, mil(D, T, M), ENCRE, .1, .46); m.etiquette(`${cote ? t.a : t.b} m`, mil(T, M, D), ENCRE, .1, .46); m.etiquette(trajet === "?" ? trajet : `${trajet} m`, mil(D, M, T), couleur, .1, .54);
}
