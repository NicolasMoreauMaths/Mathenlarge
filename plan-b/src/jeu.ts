/** Plan B : démarrage et enchaînement des écrans. */
import { CASSES, MISSIONS, QUARTIERS, type Mission, but, enUnTour, mission, monter, monterPlan } from "./moteur/missions.ts";
import { monterCasseTete, type CasseTete } from "./moteur/casse-tete.ts";
import { type Partie, basculer, bilan, casseDuJour, cleJour, gagnee, neuve, nouveauxSucces, ouverte, relire, xpDe } from "./moteur/progres.ts";
import { type Nuit, CIELS_NUIT, etage, gains, monterDunEtage, nouvelleNuit, prendre } from "./moteur/nuit.ts";
import { type Etat, type Robot, copie } from "./moteur/regles.ts";
import { $, h, icone } from "./ui/dom.ts";
import { Ecrans, type Lieu } from "./ui/ecrans.ts";
import { Monde } from "./ui/monde.ts";
import { type Fin, Jeu } from "./ui/partie.ts";
import { Sons } from "./ui/sons.ts";
declare const __RES__: string; declare const __ESSAI__: boolean;
declare global { interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number }; mlSonAuLancement?: (f: () => void) => void } }
const CLE = "planb_partie", R = __RES__;
const lire = (): string | null => { try { return localStorage.getItem(CLE); } catch { return null; } };
let x: Partie = relire(lire()); const sauver = (): void => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* mémoire pleine ou interdite : la partie continue sans sauvegarde */ } };
const crediter = (): void => { window.mlXpAteliers?.crediter("plan-b", xpDe(x)); };

const monde = new Monde($<HTMLCanvasElement>("#toile")), sons = new Sons(R); sons.regler(x.reglages.musique, x.reglages.effets);
const MUSIQUE: Record<number, string> = { 1: "matin", 2: "matin", 3: "jour", 4: "jour", 5: "nuit" };
let ciel = ""; let lieu: Lieu = { t: "accueil" };
/** Le décor derrière les menus : la ville à l'heure du quartier, avec une équipe au garage. */
function decor(c: string): void {
  if (ciel === c) return; ciel = c; document.body.toggleAttribute("data-nuit", c === "nuit"); const plan = ["....B....", ".B.....B.", ".........", "...t.r...", ".........", "..1.2.3..", "B.......B", ".........", "...B.B..."];
  const e = monterPlan({ r: 4, plan, att: [null, null], objectif: { sorte: "tenir", tours: 9 }, reseau: 5 }, ["miro", "vecto", "pivo"]); monde.installer(e, c); monde.menu(true);
}
function aller(l: Lieu): void {
  lieu = l; $("#jeu").hidden = true; document.body.dataset["lieu"] = l.t; if (ciel === "" || l.t === "accueil") decor(l.t === "accueil" ? (new Date().getHours() >= 20 || new Date().getHours() < 6 ? "nuit" : new Date().getHours() >= 17 ? "soir" : "matin") : "matin"); monde.menu(true); sons.jouer("menu"); ecrans.montrer(l);
}
const ecrans = new Ecrans(x, sons, { aller, partir: (m, eq) => void partir(m, eq), casse: (d) => void coupDuJour(d), nuit: (eq, reprise) => void nuitBlanche(eq, reprise), sauver, ciel: decor, reglages: () => void reglages(), aide: () => void ecrans.aide() }, R);
const jeu = new Jeu(monde, sons, x, `${R}images/`, sauver);

const appliquer = (): void => { sons.regler(x.reglages.musique, x.reglages.effets); const q = x.reglages.image; monde.auto = q === "auto"; monde.regler(q === "fine" ? 2 : q === "legere" ? 0 : Math.min(2, monde.qualite) as 0 | 1 | 2); monde.vitesse = x.reglages.vite ? 1.9 : 1.15; sauver(); };
async function reglages(): Promise<void> { await ecrans.reglages(appliquer, () => { Object.assign(x, neuve()); sauver(); location.reload(); }); if (!jeu.ouvert) ecrans.montrer(lieu); }

const entree = (): void => { ecrans.cacher(); ciel = ""; document.body.dataset["lieu"] = "jeu"; };
let enCours: { nom: string; but: string } = { nom: "", but: "" };
$("#b-pause").onclick = () => void pause();
async function pause(): Promise<void> {
  if (jeu.occupe || !jeu.ouvert) return; for (;;) { const c = await ecrans.pause(enCours.nom, enCours.but, true); if (c === "aide") { await ecrans.aide(); continue; } if (c === "reglages") { await ecrans.reglages(appliquer, () => { Object.assign(x, neuve()); sauver(); location.reload(); }); continue; } if (c === "encore") jeu.recommencer(); if (c === "quitter") jeu.quitter(); return; }
}
addEventListener("keydown", (v) => { if (v.key === "Escape" && jeu.ouvert && !jeu.choisi && !document.querySelector("dialog[open]") && $("#dialogue").hidden) { v.preventDefault(); void pause(); } });

/** Pourquoi la mission est perdue, en une phrase. */
function pourquoi(e: Etat, casse: boolean): string {
  if (!e.unites.some((u) => u.genre === "robot")) return "Tous les robots sont en panne."; if (e.reseau <= 0) return e.objectif.sorte === "tram" && !e.unites.some((u) => u.genre === "tram") ? "Le tram a été détruit." : casse || e.reseauMax === 1 ? "Un immeuble est tombé. Regarde quelle attaque l'a touché." : "Trop d'immeubles sont tombés.";
  if (casse) return e.unites.some((u) => u.genre === "machine") ? "Il reste au moins une machine debout." : "Un robot est tombé en panne."; return "Il n'y a plus de tours. Tu connais les machines, maintenant : tu peux les prévoir.";
}
/** Joue jusqu'à la victoire ou l'abandon. Le plan C et « nouveau plan » restent dans la boucle. */
async function boucle(l: Parameters<Jeu["jouer"]>[0]): Promise<Fin | null> {
  enCours = { nom: l.nom, but: l.but }; let f = await jeu.jouer(l), recommence = false, planC = false;
  for (;;) {
    recommence ||= f.recommence; planC ||= f.planC; if (f.quitte) return null; if (f.gagne) return { ...f, recommence, planC };
    sons.fx("perdu"); const r = await ecrans.defaite(l.nom, l.plansC < 9 && jeu.planCPossible, pourquoi(f.etat, !!l.casse)); if (r === "carte") { jeu.quitter(); return null; } recommence = true;
    if (r === "planc") f = await jeu.reprendre(); else f = await jeu.jouer(l);
  }
}
async function partir(m: Mission, equipe: Robot[]): Promise<void> {
  entree(); const Q = QUARTIERS[m.q - 1]!; const etat = monter(m, equipe, x.modules), casse = m.casse ? CASSES.missions[m.casse] : undefined; sons.jouer(m.genre === "colosse" ? "colosse" : MUSIQUE[m.q]!); monde.installer(etat, Q.ciel); monde.menu(false); monde.placer({ h: 0, b: innerHeight * .3, d: 0, g: 0 });
  await ecrans.parler(m.avant); const f = await boucle({ nom: m.nom, but: but(m), etat, ciel: Q.ciel, musique: "", sorte: m.genre, plansC: m.genre === "tuto" || enUnTour(m) ? 99 : 1, ...(m.tuto ? { tuto: m.tuto } : {}), ...(casse ? { casse } : {}) });
  if (!f) { aller({ t: "carte", q: m.q }); return; }
  const b = bilan(m, f.etat, f.recommence), premiere = !gagnee(x, m.id); x.etoiles[m.id] = Math.max(x.etoiles[m.id] ?? 0, b.etoiles); if (f.planC || f.recommence && !enUnTour(m)) x.compte["planc"] = 1; const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; await ecrans.parler(m.apres);
  const i = MISSIONS.indexOf(m), n = MISSIONS[i + 1], ok = n && ouverte(x, n.id), fin = m.id === "5-7" && premiere; for (let k = 0; k < b.etoiles; k++) setTimeout(() => sons.fx("etoile", 1 + k * .12), 250 + k * 260); const r = await ecrans.resultat(b, m.nom, fin ? "Fin" : ok ? (n.q !== m.q ? QUARTIERS[n.q - 1]!.nom : "Suite") : "Missions", s);
  if (r === "encore") aller({ t: "mission", id: m.id }); else if (r === "suite" && fin) await generique(); else if (r === "suite" && ok) { if (n.genre === "tuto" || n.casse) await partir(n, monterEquipe(n)); else aller({ t: "mission", id: n.id }); } else aller({ t: "carte", q: m.q });
}
const monterEquipe = (m: Mission): Robot[] => (m.casse ? CASSES.missions[m.casse]!.robots.map((r) => r[0]) : m.robots ?? []);
async function generique(): Promise<void> {
  ecrans.cacher(); decor("matin"); sons.jouer("menu"); const z = $("#ecran"); z.hidden = false; z.className = "generique"; z.replaceChildren(h("div", {}, h("p", {}, "La ville est restée debout, avec sa rue trop large."), h("p", {}, "Plan A dessine maintenant avec le garage B. Il se trompe une fois sur trois. Il dit que c'est instructif."), h("h1", {}, "Fin… du plan B."), h("p", {}, "Il reste la Nuit blanche, le coup du jour et des étoiles à décrocher."), (() => { const b = h("button.principal", { type: "button", onclick: () => aller({ t: "accueil" }) }, icone("suite"), "Retour au garage"); return b; })()));
}
async function coupDuJour(d: Date): Promise<void> {
  const c = casseDuJour(x, d); if (!c) return; entree(); const e = monterCasseTete(c); e.reseau = e.reseauMax = 1; const k = cleJour(d); sons.jouer("jour");
  const f = await boucle({ nom: "Le coup du jour", but: texteCasse(c), etat: e, ciel: ["matin", "midi", "brume", "soir"][d.getDate() % 4]!, musique: "", sorte: "casse", plansC: 99, casse: c }); if (!f) { aller({ t: "jour" }); return; }
  const b = bilan({ genre: "casse" } as Mission, f.etat, f.recommence); x.jours[k] = Math.max(x.jours[k] ?? 0, b.etoiles); const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; const r = await ecrans.resultat(b, "Le coup du jour", null, s); if (r === "encore") return coupDuJour(d); aller({ t: "jour" });
}
const texteCasse = (c: CasseTete): string => (c.but === "vider" ? "Un seul tour : plus aucune machine debout, et aucun immeuble perdu." : "Un seul tour : aucun immeuble ne doit tomber.") + (c.fige ? " Les robots ne peuvent pas marcher." : "");
async function nuitBlanche(eq: Robot[], reprise?: Nuit): Promise<void> {
  entree(); const n = reprise ?? nouvelleNuit(Date.now() % 1000003, eq); if (!reprise) x.nuit.parties++;
  for (;;) {
    x.nuit.cours = n; sauver(); // l'onglet fermé, la nuit reprend au début de ce quartier
    const e = etage(n), c = CIELS_NUIT[(n.etage - 1) % 5]!; sons.jouer(n.etage % 5 === 0 ? "colosse" : "nuit"); enCours = { nom: `Nuit blanche · quartier ${n.etage}`, but: `Protège les immeubles pendant ${e.objectif.tours} tours.` };
    const depart = copie(e); let f = await jeu.jouer({ ...enCours, etat: depart, ciel: c, musique: "", sorte: "nuit", plansC: 1, nuit: true }); if (!f.gagne && !f.quitte && jeu.planCPossible) { sons.fx("perdu"); if (await ecrans.defaite(enCours.nom, true, pourquoi(f.etat, false)) === "planc") f = await jeu.reprendre(); }
    if (f.gagne) { monterDunEtage(n, f.etat); x.nuit.record = Math.max(x.nuit.record, n.etage - 1); sauver(); sons.fx("gagne"); $("#jeu").hidden = true; const g = await ecrans.choisirGain(n, gains(n)); prendre(n, g); continue; }
    delete x.nuit.cours; const record = n.etage - 1 > 0 && n.etage - 1 >= x.nuit.record, s = nouveauxSucces(x); sauver(); crediter(); if (!f.quitte) sons.fx("perdu"); $("#jeu").hidden = true; const r = await ecrans.finNuit(n, record, s); if (r === "encore") return nuitBlanche(n.equipe); aller({ t: "nuit" }); return;
  }
}
// ── Démarrage ──
$("#b-pause").append(icone("pause")); $("#b-indice").append(icone("indice"), "Indice"); $("#annuler").append(icone("annuler"), h("span", {}, "Retour")); $("#b-indice").setAttribute("title", "Montre la méthode, pas la réponse");
const reveil = (): void => sons.reveiller(); addEventListener("pointerdown", reveil); addEventListener("keydown", reveil); window.mlSonAuLancement?.(reveil);
addEventListener("resize", () => jeu.placer());
void (async () => {
  try { await Promise.all([document.fonts.load("700 20px Unbounded"), document.fonts.load("600 16px Figtree"), monde.charger(R, (p) => { $("#charge i i").style.width = `${Math.round(p * 100)}%`; })]); } catch (e) { $("#charge div").replaceChildren(h("b", {}, "PLAN B"), h("p", {}, "Le jeu n'a pas pu se charger. Vérifie ta connexion, puis recharge la page."), h("button.principal", { type: "button", onclick: () => location.reload() }, "Recharger")); console.error(e); return; }
  monde.auto = x.reglages.image === "auto"; monde.regler(x.reglages.image === "legere" ? 0 : x.reglages.image === "fine" ? 2 : (navigator.hardwareConcurrency ?? 4) <= 4 && matchMedia("(pointer:coarse)").matches ? 1 : 2); nouveauxSucces(x); sauver(); crediter(); aller({ t: "accueil" }); $("#charge").classList.add("parti"); setTimeout(() => $("#charge").remove(), 600);
})();
if (__ESSAI__) void import("./moteur/robot-joueur.ts").then((bot) => Object.assign(window, { __jeu: { bot, monde, jeu, sons, ecrans, aller, partir, get x() { return x; }, sauver, mission, basculer, generique } }));
