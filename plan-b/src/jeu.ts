/** Plan B : démarrage et enchaînement des écrans. */
import { CASSES, MISSIONS, QUARTIERS, type Mission, type Replique, but, enUnTour, mancheDe, mission, monter, monterPlan, nbManches } from "./moteur/missions.ts";
import { monterCasseTete, type CasseTete } from "./moteur/casse-tete.ts";
import { attendApres, enAttente, type Partie, basculer, arrives, bilan, briquesGagnees, casseDuJour, cleJour, connus, gagnee, neuve, nouveauxSucces, ouverte, PREMIERE, relire, suivante, xpDe } from "./moteur/progres.ts";
import { type Nuit, CIELS_NUIT, etage, gains, monterDunEtage, nouvelleNuit, prendre } from "./moteur/nuit.ts";
import { type Etat, type Robot, type Unite, copie, dedans, estTrou, sur } from "./moteur/regles.ts";
import { p, type P } from "./moteur/geo.ts";
import { $, h, icone } from "./ui/dom.ts";
import { Ecrans, type Lieu } from "./ui/ecrans.ts";
import { Cite } from "./ui/cite.ts";
import { Monde, attendre } from "./ui/monde.ts";
import { type Fin, Jeu } from "./ui/partie.ts";
import { Sons } from "./ui/sons.ts";
declare const __RES__: string; declare const __ESSAI__: boolean;
declare global { interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number }; mlSonAuLancement?: (f: () => void) => void } }
const CLE = "planb_partie", R = __RES__;
const lire = (): string | null => { try { return localStorage.getItem(CLE); } catch { return null; } };
let x: Partie = relire(lire()); const sauver = (): void => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* mémoire pleine ou interdite : la partie continue sans sauvegarde */ } };
const crediter = (): void => { window.mlXpAteliers?.crediter("plan-b", xpDe(x)); };

const monde = new Monde($<HTMLCanvasElement>("#toile")), sons = new Sons(R); sons.regler(x.reglages.musique, x.reglages.effets);
const MUSIQUE: Record<number, string> = { 1: "matin", 2: "jour", 3: "matin", 4: "jour", 5: "jour", 6: "nuit" };
let ciel = ""; let lieu: Lieu = { t: "accueil" };
/** Le décor derrière les menus : la ville à l'heure du quartier, avec une équipe au garage. */
function decor(c: string): void {
  if (ciel === c) return; ciel = c; document.body.toggleAttribute("data-nuit", c === "nuit"); const plan = ["....B....", ".B.....B.", ".........", ".....r...", ".........", "..2.1.3..", "B.......B", ".........", "...B.B..."];
  const e = monterPlan({ r: 4, plan, att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 5 }, (["miro", "vecto", "pivo"] as Robot[]).filter((q) => q === "miro" || gagnee(x, PREMIERE) && monde.charge(q))); monde.installer(e, c); for (const u of e.unites) { const a = monde.acteur(u.id); if (a?.barre) a.barre.visible = false; } monde.menu("titre", true);
}
/** La ville est l'accueil dès que la première mission est gagnée. */
const enVille = (): boolean => !!x.classe && gagnee(x, PREMIERE);
function aller(l: Lieu): void {
  lieu = l; $("#jeu").hidden = true; document.body.dataset["lieu"] = l.t; monde.placer({ h: 0, b: 0, d: 0, g: 0 }); if (l.t === "accueil" && enVille()) { ciel = "ville"; sons.jouer("menu"); cite.ouvrir(); void accueillir(); return; }
  cite.fermer(); if (ciel === "" || ciel === "ville" || l.t === "accueil") { ciel = ""; decor("matin"); } monde.menu("titre"); sons.jouer("menu"); ecrans.montrer(l);
}
const ecrans = new Ecrans(x, sons, { aller, partir: (m, eq) => void partir(m, eq), casse: (d) => void coupDuJour(d), nuit: (eq, reprise) => void nuitBlanche(eq, reprise), sauver, ciel: decor, reglages: () => void reglages(), aide: () => void ecrans.aide() }, R);
const cite = new Cite(monde, sons, x, ecrans, { aller, continuer: (m) => continuer(m), sauver, aide: () => void ecrans.aide(), reglages: () => void reglages() }, `${R}images/`);
const jeu = new Jeu(monde, sons, x, `${R}images/`, sauver);

const appliquer = (): void => { sons.regler(x.reglages.musique, x.reglages.effets); const q = x.reglages.image; monde.auto = q === "auto"; monde.regler(q === "fine" ? 2 : q === "legere" ? 0 : Math.min(2, monde.qualite) as 0 | 1 | 2); monde.vitesse = x.reglages.vite ? 1.9 : 1.15; sauver(); };
async function reglages(): Promise<void> { await ecrans.reglages(appliquer, () => { Object.assign(x, neuve()); sauver(); location.reload(); }); if (jeu.ouvert) return; if (cite.ouverte) cite.maj(); else ecrans.montrer(lieu); }

const entree = (): void => { cite.fermer(); ecrans.cacher(); ciel = ""; document.body.dataset["lieu"] = "jeu"; };
/* ─────────── Les dialogues se jouent dans la scène ─────────── */
let etatScene: Etat | null = null; const invites = new Map<string, number>(); let muet = -20;
function caseLibre(e: Etat): P { const pris = [...invites.values()].map((i) => monde.position(i)); for (const y of [-e.r + 1, -e.r, -e.r + 2, 0]) for (const x0 of [0, -1, 1, -2, 2, -3, 3]) { const c = p(x0, y); if (Math.abs(x0) <= e.r && dedans(e, c) && !sur(e, c) && !estTrou(e, c) && !pris.some((q) => q && Math.abs(q.x - c.x) + Math.abs(q.y - c.y) < 1.5)) return c; } return p(0, 0); }
ecrans.scene = {
  parle(v, t, b) {
    if (v === "plana") { void monde.planA(/effac|détrui|Colosse\. /i.test(t) ? "colere" : /\?|!/.test(t) ? "surpris" : /…|agréable|garde l'erreur/.test(t) ? "triste" : "neutre"); monde.suivre(b, () => monde.pointEcran(), true); monde.regarde(monde.ouEcran, 13, .3, 0, 1.6); return; }
    const e = etatScene; let id = e?.unites.find((u) => u.genre === "robot" && u.type === v)?.id ?? invites.get(v); if (id === undefined || !monde.acteur(id)) { if (!e) return; const c = caseLibre(e); id = --muet; invites.set(v, id); const u: Unite = { id, genre: "robot", type: v, x: c.x, y: c.y, pv: 1, max: 1, echelle: 1, bouclier: false, bouge: false, agi: false, depart: null, att: null }; monde.invite(u); }
    const q = monde.position(id)!; monde.jouer(monde.acteur(id), /^(Salut|Bonjour|Voilà)/.test(t) ? "hello" : /!/.test(t) ? "yes" : /\?|…/.test(t) ? "no" : "hello"); monde.suivre(b, () => monde.pointDe(id!, .2), true); monde.regarde(q, 9.5, .42, q.x > 1 ? -.35 : .35, .9);
  },
  fin() { for (const i of invites.values()) monde.retirer(i); invites.clear(); monde.regarde(null); void monde.partirA(); },
};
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
/** Les modèles dont une scène a besoin, renforts compris. En général, ils sont déjà là. */
const besoins = (e: Etat, l: Replique[] = []): string[] => [...e.unites.map((u) => u.type), ...e.vagues.flat(), ...e.emergences.map((q) => q.type), ...l.map((q) => q[0])];
async function preparer(e: Etat, l: Replique[] = []): Promise<void> { const t = setTimeout(() => ecrans.toast("Encore un instant, ça arrive…", "sablier"), 700); try { for (let i = 0; ; i++) { try { await monde.pret(besoins(e, l)); return; } catch (q) { if (i > 3) throw q; await attendre(1500); } } } finally { clearTimeout(t); } }
async function boucle(l: Parameters<Jeu["jouer"]>[0]): Promise<Fin | null> {
  await preparer(l.etat);
  enCours = { nom: l.nom, but: l.but }; let f = await jeu.jouer(l), recommence = false, planC = false;
  for (;;) {
    recommence ||= f.recommence; planC ||= f.planC; if (f.quitte) return null; if (f.gagne) return { ...f, recommence, planC };
    sons.fx("perdu"); const r = await ecrans.defaite(l.nom, l.plansC < 9 && jeu.planCPossible, pourquoi(f.etat, !!l.casse)); if (r === "carte") { jeu.quitter(); return null; } recommence = true;
    if (r === "planc") f = await jeu.reprendre(); else f = await jeu.jouer(l);
  }
}
/** Plan A savoure, quand un immeuble tombe. */
const RAILLE = ["Un immeuble **effacé**. Il était de travers, de toute façon.", "Effacé. Vous voyez ? C'est plus **propre** comme ça.", "Encore un. Vous m'aidez, en fait.", "Vos calculs contiennent une erreur. J'ai l'habitude."]; let rate = 0;
/** L'ouverture : la ville tranquille, l'ordre d'effacer, et l'arrivée du plan B. */
async function ouverture(): Promise<void> {
  const e = monterPlan({ r: 3, plan: ["B..B...", ".......", ".B...B.", "...B...", ".......", "B....B.", "......."], att: [], objectif: { sorte: "tenir", tours: 9 }, reseau: 5 }, []), cible = e.unites.find((u) => u.x === 0 && u.y === 0)!; etatScene = e; monde.installer(e, "matin", { nu: true }); monde.menu("plan", true); monde.placer({ h: 0, b: 0, d: 0, g: 0 }); let passe = false; const b = h("button.passer-film", { type: "button", onclick: () => { passe = true; } }, "Passer", icone("fin")); document.body.append(b); const pause = async (ms: number): Promise<void> => { for (let t = 0; t < ms && !passe; t += 60) await attendre(60); };
  await monde.apparaitre(); for (const q of monde.foule.pions) q.humeur = "joie"; monde.regarde(p(0, 0), 11, .5, .4); await pause(1700); for (const q of monde.foule.pions) q.humeur = "repos";
  if (!passe) { b.hidden = true; await ecrans.parler([["plana", "Bonjour. Je suis Plan A, l'ordinateur qui a dessiné cette ville."], ["plana", "J'ai trouvé une **erreur** dans mon dessin. Donc, j'efface tout."]], false); b.hidden = false; }
  if (!passe) { sons.fx("sortie"); const m: Unite = { id: 900, genre: "machine", type: "rampant", x: 1, y: 0, pv: 1, max: 1, echelle: 1, bouclier: false, bouge: false, agi: false, depart: null, att: null }; monde.sansBarres = true; void monde.partirA(); monde.regarde(p(.5, 0), 9.5, .5, .15); await monde.sortir(m); monde.foule.humeur(String(cible.id), "peur"); await pause(700); if (!passe) { sons.fx("tir"); monde.ralentir(.5, .4); await monde.attaquer(900, [p(0, 0)], false, "rampant"); sons.fx("effondre"); await monde.mourir(cible.id); for (const u of e.unites) monde.foule.humeur(String(u.id), "peur"); await pause(700); } }
  e.unites = e.unites.filter((u) => u !== cible); if (!passe) { b.hidden = true; await ecrans.parler([["miro", "Stop. On n'efface pas une ville où il y a des **gens**."], ["plana", "Qui êtes-vous ? Vous n'êtes pas dans le plan."], ["miro", "Je viens du garage B. Nous, on est le **plan B**."]]); } else ecrans.scene?.fin(); b.remove(); monde.sansBarres = false;
}
const seul = (m: Mission): boolean => !!m.calme || m.genre === "tuto" || !!m.casse;
/** Continuer l'histoire depuis la ville ou depuis un résultat. */
function continuer(m: Mission): void { if (seul(m)) void partir(m, monterEquipe(m)); else aller({ t: "mission", id: m.id }); }
async function partir(m: Mission, equipe: Robot[]): Promise<void> {
  entree(); const Q = QUARTIERS[m.q - 1]!, casse = m.casse ? CASSES.missions[m.casse] : undefined, n = nbManches(m); sons.jouer(m.genre === "colosse" ? "colosse" : MUSIQUE[m.q]!); if (m.id === PREMIERE && !gagnee(x, PREMIERE)) await ouverture(); let recommence = false, planC = false, essais = 0, justes = 0, pertes = 0, fin: Fin | null = null;
  for (let i = 0; i < n; i++) {
    const k = mancheDe(m, i), etat = monter(m, equipe, x.modules, i); etatScene = etat; const dit = i ? m.manches![i - 1]!.dit : "", parle = i ? (dit ? [[m.id === "m3" && i === 2 ? "miro" : etat.unites.find((u) => u.genre === "robot")!.type as Robot, dit] as [Robot, string]] : []) : m.avant; const pose = parle.length > 0; await preparer(etat, i ? [] : [...m.avant, ...m.apres]); if (pose) { monde.installer(etat, Q.ciel); monde.menu("plan"); monde.placer({ h: 0, b: 0, d: 0, g: 0 }); monde.cadrer(true); sons.fx("tour"); await monde.apparaitre(); await ecrans.parler(parle); }
    const f = await boucle({ nom: m.nom, but: casse ? but(m) : k.but, etat, ciel: Q.ciel, musique: "", sorte: m.genre, pose, manche: i, manches: n, plansC: m.genre === "tuto" || m.calme || enUnTour(m) ? 99 : 1, calme: !!m.calme, decouverte: k.decouverte ?? !!m.decouverte, perdu: () => ecrans.parler([["plana", RAILLE[rate++ % RAILLE.length]!]]), ...(k.tuto ? { tuto: k.tuto } : {}), ...(casse ? { casse } : {}) });
    if (!f) { aller({ t: "accueil" }); return; } recommence ||= f.recommence; planC ||= f.planC; essais += f.etat.essais; justes += f.etat.justes; pertes += f.pertes; fin = f;
  }
  const f = fin!, e = { ...f.etat, essais, justes }; etatScene = f.etat; const b = bilan(m, e, recommence, pertes), premiere = !gagnee(x, m.id), avantB = briquesGagnees(x), avantH = arrives(x); x.etoiles[m.id] = Math.max(x.etoiles[m.id] ?? 0, b.etoiles); if (planC || recommence && !enUnTour(m) && !m.calme) x.compte["planc"] = 1; const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; if (premiere || m.id !== PREMIERE) await ecrans.parler(m.apres);
  const i = MISSIONS.indexOf(m), apres = MISSIONS[i + 1], suite = apres && apres.q === m.q ? apres : suivante(x) ?? undefined, ok = suite && ouverte(x, suite.id), final = m.id === "5-7" && premiere, neufs = arrives(x).filter((q) => !avantH.includes(q)), gain = briquesGagnees(x) - avantB; for (let k = 0; k < b.etoiles; k++) setTimeout(() => sons.fx("etoile", 1 + k * .12), 250 + k * 260);
  const versVille = premiere && (m.id === PREMIERE || neufs.length > 0) && !final; const gains: Parameters<typeof ecrans.resultat>[4] = []; if (gain) gains.push(["brique", `+${gain} briques`]); const arrivee = premiere ? arrives(x).filter((q) => attendApres(q).id === m.id)[0] : undefined; if (arrivee) gains.push(["gens", `${arrivee.nom} arrive en ville`]);
  const r = await ecrans.resultat(b, m.nom, final ? "Fin" : versVille ? "Voir ma ville" : ok ? (suite.q !== m.q ? QUARTIERS[suite.q - 1]!.nom : "Suite") : "Ma ville", s, gains, versVille || !ok ? "" : "Ma ville");
  if (r === "encore") void partir(m, equipe); else if (r === "suite" && final) await generique(); else if (r === "suite" && !versVille && ok) continuer(suite); else aller({ t: "accueil" });
}
/** La première fois en ville : à quoi servent les briques, qui sont ces gens. Une seule explication à la fois. */
async function accueillir(): Promise<void> {
  const vu = (k: string): boolean => { if (x.ville.vus.includes(k)) return true; x.ville.vus.push(k); sauver(); return false; };
  if (!vu("ville")) { await ecrans.mot("Ta ville", "Plan A a presque tout effacé. À toi de la **reconstruire**. Chaque mission rapporte des **briques**. Commence par une maison.", "brique"); if (cite.ouverte) cite.premiereMaison(); return; }
  if (enAttente(x).length && !vu("habitants")) { await ecrans.mot("Quelqu'un arrive !", "Touche le **point d'exclamation** : cette personne cherche une adresse bien précise. Trouve-la du premier coup, et gagne une **étoile**.", "gens"); cite.maj(); }
}
const monterEquipe = (m: Mission): Robot[] => (m.casse ? CASSES.missions[m.casse]!.robots.map((r) => r[0]) : m.robots ?? []);
async function generique(): Promise<void> {
  cite.fermer(); ecrans.cacher(); ciel = ""; decor("matin"); sons.jouer("menu"); const z = $("#ecran"); z.hidden = false; z.className = "generique"; z.replaceChildren(h("div", {}, h("p", {}, "La ville est restée debout, avec sa rue trop large."), h("p", {}, "Plan A dessine maintenant avec le garage B. Il se trompe une fois sur trois. Il dit que c'est instructif."), h("h1", {}, "Fin… du plan B."), h("p", {}, "Il reste la Nuit blanche, le coup du jour et des étoiles à décrocher."), (() => { const b = h("button.principal", { type: "button", onclick: () => aller({ t: "accueil" }) }, icone("suite"), "Retour en ville"); return b; })()));
}
async function coupDuJour(d: Date): Promise<void> {
  const c = casseDuJour(x, d); if (!c) return; entree(); const e = monterCasseTete(c); etatScene = null; e.reseau = e.reseauMax = 1; const k = cleJour(d); sons.jouer("jour");
  const f = await boucle({ nom: "Le coup du jour", but: texteCasse(c), etat: e, ciel: ["matin", "midi", "brume", "soir"][d.getDate() % 4]!, musique: "", sorte: "casse", plansC: 99, casse: c }); if (!f) { aller({ t: "jour" }); return; }
  const b = bilan({ genre: "casse" } as Mission, f.etat, f.recommence); x.jours[k] = Math.max(x.jours[k] ?? 0, b.etoiles); const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; const r = await ecrans.resultat(b, "Le coup du jour", null, s); if (r === "encore") return coupDuJour(d); aller({ t: "jour" });
}
const texteCasse = (c: CasseTete): string => (c.but === "vider" ? "Un seul tour : plus aucune machine debout, et aucun immeuble perdu." : "Un seul tour : aucun immeuble ne doit tomber.") + (c.fige ? " Les robots ne peuvent pas marcher." : "");
async function nuitBlanche(eq: Robot[], reprise?: Nuit): Promise<void> {
  entree(); const n = reprise ?? nouvelleNuit(Date.now() % 1000003, eq); if (!reprise) x.nuit.parties++;
  for (;;) {
    x.nuit.cours = n; sauver(); // l'onglet fermé, la nuit reprend au début de ce quartier
    const e = etage(n), c = CIELS_NUIT[(n.etage - 1) % 5]!; sons.jouer(n.etage % 5 === 0 ? "colosse" : "nuit"); enCours = { nom: `Nuit blanche · quartier ${n.etage}`, but: `Protège les immeubles pendant ${e.objectif.tours} tours.` };
    const depart = copie(e); await preparer(depart); let f = await jeu.jouer({ ...enCours, etat: depart, ciel: c, musique: "", sorte: "nuit", plansC: 1, nuit: true }); if (!f.gagne && !f.quitte && jeu.planCPossible) { sons.fx("perdu"); if (await ecrans.defaite(enCours.nom, true, pourquoi(f.etat, false)) === "planc") f = await jeu.reprendre(); }
    if (f.gagne) { monterDunEtage(n, f.etat); x.nuit.record = Math.max(x.nuit.record, n.etage - 1); sauver(); sons.fx("gagne"); $("#jeu").hidden = true; const g = await ecrans.choisirGain(n, gains(n)); prendre(n, g); continue; }
    delete x.nuit.cours; const record = n.etage - 1 > 0 && n.etage - 1 >= x.nuit.record, s = nouveauxSucces(x); sauver(); crediter(); if (!f.quitte) sons.fx("perdu"); $("#jeu").hidden = true; const r = await ecrans.finNuit(n, record, s); if (r === "encore") return nuitBlanche(n.equipe); aller({ t: "nuit" }); return;
  }
}
// ── Démarrage ──
$("#b-pause").append(icone("pause")); $("#b-indice").append(icone("indice"), "Indice"); $("#annuler").append(icone("annuler"), h("span", {}, "Retour")); $("#b-indice").setAttribute("title", "Montre la méthode, pas la réponse");
const reveil = (): void => sons.reveiller(); addEventListener("pointerdown", reveil); addEventListener("keydown", reveil); window.mlSonAuLancement?.(reveil);
addEventListener("resize", () => jeu.placer());
void (async () => {
  try { await Promise.all([document.fonts.load("700 20px Unbounded"), document.fonts.load("600 16px Figtree"), monde.charger(R, ["rampant", ...(enVille() ? connus(x).slice(0, 3) : ["miro"])], (p) => { $("#charge i i").style.width = `${Math.round(p * 100)}%`; })]); } catch (e) { $("#charge div").replaceChildren(h("b", {}, "PLAN B"), h("p", {}, "Le jeu n'a pas pu se charger. Vérifie ta connexion, puis recharge la page."), h("button.principal", { type: "button", onclick: () => location.reload() }, "Recharger")); console.error(e); return; }
  monde.auto = x.reglages.image === "auto"; monde.regler(x.reglages.image === "legere" ? 0 : x.reglages.image === "fine" ? 2 : (navigator.hardwareConcurrency ?? 4) <= 4 && matchMedia("(pointer:coarse)").matches ? 1 : 2); nouveauxSucces(x); sauver(); crediter(); aller({ t: "accueil" }); $("#charge").classList.add("parti"); setTimeout(() => $("#charge").remove(), 600); void attendre(1200).then(() => monde.completer());
})();
if (__ESSAI__) void import("./moteur/robot-joueur.ts").then((bot) => Object.assign(window, { __jeu: { voir(m: Mission, i: number) { cite.fermer(); entree(); const k = mancheDe(m, i), etat = monter(m, m.robots ?? ["vecto", "miro", "pivo"], {}, i); void jeu.jouer({ nom: m.nom, but: but(k), etat, ciel: QUARTIERS[m.q - 1]!.ciel, musique: "", sorte: m.genre, manche: i, manches: nbManches(m), plansC: m.calme || m.genre === "tuto" ? 99 : 1, calme: !!m.calme, decouverte: k.decouverte ?? !!m.decouverte, ...(k.tuto ? { tuto: k.tuto } : {}) }); }, bot, monde, jeu, sons, ecrans, cite, aller, partir, get x() { return x; }, sauver, mission, basculer, generique } }));
