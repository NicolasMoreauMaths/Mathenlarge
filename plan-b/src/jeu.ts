/** Plan B : démarrage et enchaînement des écrans. */
import { CASSES, MISSIONS, QUARTIERS, type Mission, type Replique, but, enUnTour, mancheDe, mission, monter, monterPlan, nbManches } from "./moteur/missions.ts";
import { monterCasseTete, type CasseTete } from "./moteur/casse-tete.ts";
import { type Releve, monterReleve, tirer } from "./moteur/triangle.ts";
import { Mesure, equiper } from "./ui/mesure.ts";
import { type Partie, ancienne, defiDuJour, basculer, decouvrir, garder, bilan, briquesGagnees, casseDuJour, cleJour, commencer, connus, gagnee, neuve, nouveauxSucces, plansC, PREMIERE, quartierOuvert, quarts, relire, xpDe } from "./moteur/progres.ts";
import { type Nuit, CIELS_NUIT, etage, gains, monterDunEtage, nouvelleNuit, prendre } from "./moteur/nuit.ts";
import { type Etat, type Robot, type Unite, BOSS, copie, dedans, estTrou, sur } from "./moteur/regles.ts";
import { p, type P } from "./moteur/geo.ts";
import { $, h, icone } from "./ui/dom.ts";
import { Ecrans, type Lieu } from "./ui/ecrans.ts";
import { Cite } from "./ui/cite.ts";
import { Monde, attendre } from "./ui/monde.ts";
import { type Fin, Jeu } from "./ui/partie.ts";
import { type Faute, SERVICES, noter } from "./moteur/memoire.ts";
import { HABITANTS } from "./moteur/ville.ts";
import { COURS, Cours, type NomCours, coursDe } from "./ui/cours.ts";
import { Libre } from "./ui/libre.ts";
import { Sons } from "./ui/sons.ts";
import { type Defi, monterLibre } from "./moteur/libre.ts";
declare const __RES__: string; declare const __ESSAI__: boolean;
declare global { interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number }; mlSonAuLancement?: (f: () => void) => void } }
const CLE = "planb_partie", R = __RES__;
/** « ?apercu » : des moments à essayer, sans toucher à la partie de l'élève. */
const APERCU = new URLSearchParams(location.search).has("apercu");
const lire = (): string | null => { try { return localStorage.getItem(CLE); } catch { return null; } };
let x: Partie = APERCU ? { ...neuve(), classe: "4e", reglages: relire(lire()).reglages } : relire(lire()); const sauver = (): void => { if (APERCU) return; try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* mémoire pleine ou interdite : la partie continue sans sauvegarde */ } };
const crediter = (): void => { if (!APERCU) window.mlXpAteliers?.crediter("plan-b", xpDe(x)); };

const monde = new Monde($<HTMLCanvasElement>("#toile")), sons = new Sons(R); sons.regler(x.reglages.musique, x.reglages.effets);
const MUSIQUE: Record<number, string> = { 1: "matin", 2: "jour", 3: "matin", 4: "jour", 5: "jour", 6: "nuit", 7: "matin", 8: "jour" };
let ciel = ""; let lieu: Lieu = { t: "accueil" };
/** Le décor derrière les menus : la ville à l'heure du quartier, avec une équipe au garage. */
function decor(c: string): void {
  if (ciel === c) return; ciel = c; document.body.toggleAttribute("data-nuit", c === "nuit"); const plan = ["....B....", ".B.....B.", ".........", ".....r...", ".........", "..2.1.3..", "B.......B", ".........", "...B.B..."];
  const e = monterPlan({ r: 4, plan, att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 5 }, (["miro", "vecto", "pivo"] as Robot[]).filter((q) => q === "miro" || connus(x).includes(q) && monde.charge(q))); monde.installer(e, c); for (const u of e.unites) { const a = monde.acteur(u.id); if (a?.barre) a.barre.visible = false; } monde.menu("titre", true);
}
/** La ville est l'accueil dès que la première mission est gagnée. */
const enVille = (): boolean => !!x.classe && gagnee(x, PREMIERE) && !ancienne(x);
function aller(l: Lieu): void {
  lieu = l; $("#jeu").hidden = true; document.body.dataset["lieu"] = l.t; monde.placer({ h: 0, b: 0, d: 0, g: 0 }); if (l.t === "accueil" && enVille()) { ciel = "ville"; sons.jouer("menu"); cite.ouvrir(); return; }
  cite.fermer(); if (ciel === "" || ciel === "ville" || l.t === "accueil") { ciel = ""; decor("matin"); } monde.menu("titre"); sons.jouer("menu"); ecrans.montrer(l);
}
const ecrans = new Ecrans(x, sons, { aller, partir: (m, eq) => void partir(m, eq), casse: (d) => void coupDuJour(d), nuit: (eq, reprise) => void nuitBlanche(eq, reprise), sauver, ciel: decor, reglages: () => void reglages(), aide: () => void ecrans.aide() }, R);
const cite = new Cite(monde, sons, x, ecrans, { aller, continuer: (m) => continuer(m), partir: (m, eq) => void partir(m, eq), sauver, aide: () => void ecrans.aide(), reglages: () => void reglages() }, `${R}images/`);
const jeu = new Jeu(monde, sons, x, `${R}images/`, sauver);
/** Les manches sans quadrillage ont leur propre moteur. */
const cours = new Cours(monde, sons, (r) => jeu.portrait(r));
/** Une leçon à manipuler. La première fois, elle vient avant la mission ; ensuite, l'indice permet de la revoir. */
async function donnerCours(n: NomCours, ciel: string): Promise<boolean> { const avant = enCours; await monde.pret(cours.modeles(n)); enCours = { nom: COURS[n].nom, but: "Essaie ici, puis ce sera à toi." }; const fini = await cours.jouer(n, ciel); if (fini && !x.cite.vus.includes(`o-${n}`)) { x.cite.vus.push(`o-${n}`); sauver(); } enCours = avant; return fini; }
jeu.cours = donnerCours;
const compter = (oui: boolean): void => { x.essais++; if (oui) { x.justes++; x.compte["suite0"] = (x.compte["suite0"] ?? 0) + 1; x.compte["suite"] = Math.max(x.compte["suite"] ?? 0, x.compte["suite0"]); } else x.compte["suite0"] = 0; };
const mesure = new Mesure(monde, sons, jeu, compter); mesure.cours = donnerCours; const auHasard = (r: Releve): number => Math.floor(Math.random() * r.l.length);
const libre = new Libre(monde, sons, jeu, sauver, compter, { liste: () => x.cite.vus.filter((k) => k.startsWith("o-")).map((k) => k.slice(2)), apprendre: (k) => { if (!x.cite.vus.includes(`o-${k}`)) { x.cite.vus.push(`o-${k}`); sauver(); } } });
jeu.noter = mesure.noter = (k) => { noter(x, k, new Date()); sauver(); }; libre.noter = (k, poids) => { noter(x, k, new Date(), poids); sauver(); };

const appliquer = (): void => { sons.regler(x.reglages.musique, x.reglages.effets); const q = x.reglages.image; monde.auto = q === "auto"; monde.regler(q === "fine" ? 2 : q === "legere" ? 0 : Math.min(2, monde.qualite) as 0 | 1 | 2); monde.vitesse = x.reglages.vite ? 1.9 : 1.15; sauver(); };
async function reglages(): Promise<void> { await ecrans.reglages(appliquer, () => { Object.assign(x, neuve()); sauver(); location.reload(); }); if (jeu.ouvert || libre.ouvert || mesure.ouvert) return; if (cite.ouverte) cite.maj(); else ecrans.montrer(lieu); }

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
  const en = cours.ouvert ? cours : mesure.ouvert ? mesure : libre.ouvert ? libre : jeu; if (en.occupe || !en.ouvert) return; for (;;) { const c = await ecrans.pause(enCours.nom, enCours.but, true); if (c === "aide") { await ecrans.aide(); continue; } if (c === "reglages") { await ecrans.reglages(appliquer, () => { Object.assign(x, neuve()); sauver(); location.reload(); }); continue; } if (c === "encore") en.recommencer(); if (c === "quitter") en.quitter(); return; }
}
addEventListener("keydown", (v) => { if (v.key === "Escape" && (cours.ouvert || libre.ouvert || mesure.ouvert || jeu.ouvert && !jeu.choisi) && !document.querySelector("dialog[open]") && $("#dialogue").hidden) { v.preventDefault(); void pause(); } });

/** Pourquoi la mission est perdue, en une phrase. */
function pourquoi(e: Etat, casse: boolean): string {
  if (!e.unites.some((u) => u.genre === "robot")) return "Tous les robots sont en panne."; if (e.reseau <= 0) return e.objectif.sorte === "tram" && !e.unites.some((u) => u.genre === "tram") ? "Le tram a été détruit." : casse || e.reseauMax === 1 ? "Un immeuble est tombé. Regarde quelle attaque l'a touché." : "Trop d'immeubles sont tombés.";
  if (casse) return e.unites.some((u) => u.genre === "machine") ? "Il reste au moins une machine debout." : "Un robot est tombé en panne."; return "Il n'y a plus de tours. Tu connais les machines, maintenant : tu peux les prévoir.";
}
/** Joue jusqu'à la victoire ou l'abandon. Le plan C et « nouveau plan » restent dans la boucle. */
/** Les modèles dont une scène a besoin, renforts compris. En général, ils sont déjà là. */
const besoins = (e: Etat, l: Replique[] = []): string[] => [...e.unites.map((u) => u.type), ...e.vagues.flat(), ...e.emergences.map((q) => q.type), ...l.map((q) => q[0])];
async function preparer(e: Etat, l: Replique[] = []): Promise<void> { if (!quarts(x) && !e.permis?.angles && e.unites.some((u) => u.type === "pivo")) e.permis = { ...e.permis, angles: [180] }; const t = setTimeout(() => ecrans.toast("Encore un instant, ça arrive…", "sablier"), 700); try { for (let i = 0; ; i++) { try { await monde.pret(besoins(e, l)); return; } catch (q) { if (i > 3) throw q; await attendre(1500); } } } finally { clearTimeout(t); } }
async function boucle(l: Parameters<Jeu["jouer"]>[0]): Promise<Fin | null> {
  await preparer(l.etat);
  enCours = { nom: l.nom, but: l.but }; let f = await jeu.jouer(l), recommence = false, planC = false;
  for (;;) {
    recommence ||= f.recommence; planC ||= f.planC; if (f.quitte) return null; if (f.gagne) return { ...f, recommence, planC };
    sons.fx("perdu"); const r = await ecrans.defaite(l.nom, l.plansC < 9 && jeu.planCPossible, pourquoi(f.etat, !!l.casse)); if (r === "carte") { jeu.quitter(); return null; } recommence = true;
    if (r === "planc") f = await jeu.reprendre(); else f = await jeu.jouer({ ...l, pose: false }); // le plan du dialogue a servi : on remet tout en place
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
/** Lancer une mission depuis la ville : on ne passe par le choix de l'équipe que s'il y a un choix. */
function continuer(m: Mission): void { if (seul(m)) void partir(m, monterEquipe(m)); else aller({ t: "mission", id: m.id }); }
async function partir(m: Mission, equipe: Robot[]): Promise<void> {
  entree(); const Q = QUARTIERS[m.q - 1]!, casse = m.casse ? CASSES.missions[m.casse] : undefined, n = nbManches(m); sons.jouer(m.genre === "colosse" ? "colosse" : MUSIQUE[m.q]!); if (m.id === PREMIERE && !gagnee(x, PREMIERE)) await ouverture(); let recommence = false, planC = false, essais = 0, justes = 0, pertes = 0, fin: Fin | null = null; const gros = m.boss ? { nom: BOSS[m.boss]!.nom, pris: 0, total: n } : undefined;
  for (let i = 0; i < n; i++) {
    const k = mancheDe(m, i), tir = k.releve ? auHasard(k.releve) : 0, etat = k.releve ? monterReleve(tirer(k.releve, tir)) : monter(m, equipe, x.modules, i); etatScene = etat; const M = i ? m.manches![i - 1]! : m, dit = i ? m.manches![i - 1]!.dit : "", parle: Replique[] = (i && k.gomme && M.dits?.[0]?.[0] === "plana" ? M.dits.slice(1) : M.dits) ?? (i ? (dit ? [[m.id === "m3" && i === 2 ? "miro" : etat.unites.find((u) => u.genre === "robot")!.type as Robot, dit] as [Robot, string]] : []) : m.avant); const pose = parle.length > 0; if (i && k.gomme) await effacer(m, i, Q.ciel, equipe); await preparer(etat, i ? parle : [...m.avant, ...m.apres]); if (pose) { monde.installer(etat, Q.ciel); if (k.releve) equiper(monde, tirer(k.releve, tir)); monde.menu("plan"); monde.placer({ h: 0, b: 0, d: 0, g: 0 }); monde.cadrer(true); sons.fx("tour"); await monde.apparaitre(); await ecrans.parler(parle); }
    const perdu = (): Promise<void> => ecrans.parler([["plana", RAILLE[rate++ % RAILLE.length]!]]), boss = gros ? { boss: gros } : {};
    if (k.libre) { if (!pose) { monde.installer(etat, Q.ciel); monde.menu("plan"); monde.cadrer(true); sons.fx("tour"); await monde.apparaitre(); } enCours = { nom: m.nom, but: k.but }; const f = await libre.jouer({ nom: m.nom, but: k.but, ciel: Q.ciel, manche: i, manches: n, defi: k.libre, etat, ...(m.boss ? { type: m.boss } : {}), ...boss, perdu }); if (f.quitte) { aller({ t: "accueil" }); return; } essais += f.etat.essais; justes += f.etat.justes; pertes += f.pertes; fin = f; continue; }
    const c = i ? null : coursDe(m.tuto); let pose2 = pose; if (c && !x.cite.vus.includes(`o-${c}`)) { if (!await donnerCours(c, Q.ciel)) { aller({ t: "accueil" }); return; } pose2 = false; etatScene = etat; }
    if (k.releve) { if (!pose2) { monde.installer(etat, Q.ciel); equiper(monde, tirer(k.releve, tir)); monde.menu("plan"); monde.cadrer(true); sons.fx("tour"); await monde.apparaitre(); } enCours = { nom: m.nom, but: k.but }; const f = await mesure.jouer({ nom: m.nom, but: k.but, ciel: Q.ciel, manche: i, manches: n, releve: k.releve, k: tir, etat, perdu }); if (f.quitte) { aller({ t: "accueil" }); return; } essais += f.etat.essais; justes += f.etat.justes; pertes += f.pertes; fin = f; continue; }
    const f = await boucle({ ...boss, nom: m.nom, but: casse ? but(m) : k.but, etat, ciel: Q.ciel, musique: "", sorte: m.genre, pose: pose2, manche: i, manches: n, plansC: m.genre === "tuto" || m.calme || enUnTour(m) ? 99 : plansC(x), calme: !!m.calme, sobre: m.id === PREMIERE, decouverte: k.decouverte ?? !!m.decouverte, perdu, ...(k.tuto ? { tuto: k.tuto } : {}), ...(casse ? { casse } : {}) });
    if (!f) { aller({ t: "accueil" }); return; } recommence ||= f.recommence; planC ||= f.planC; essais += f.etat.essais; justes += f.etat.justes; pertes += f.pertes; fin = f;
  }
  const f = fin!, e = { ...f.etat, essais, justes }; etatScene = f.etat; const b = bilan(m, e, recommence, pertes), premiere = !gagnee(x, m.id), avantB = briquesGagnees(x), avantE = x.etoiles[m.id] ?? 0, ouverts = QUARTIERS.map((q) => q.n).filter((k) => quartierOuvert(x, k)); x.etoiles[m.id] = Math.max(avantE, b.etages); commencer(x); if (planC || recommence && !enUnTour(m) && !m.calme) x.compte["planc"] = 1; const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; if (premiere || m.id !== PREMIERE) await ecrans.parler(m.apres);
  if (m.id === "5-7" && premiere) await generique(); // la fin de l'histoire, puis la dernière tour sort de terre
  ciel = "ville"; lieu = { t: "accueil" }; document.body.dataset["lieu"] = "accueil"; sons.jouer("menu"); await cite.relever(m, { avant: avantE, etages: b.etages, pourquoi: b.pourquoi, gain: briquesGagnees(x) - avantB, succes: s, ouverts, equipe });
}
/** Le mini-boss passe sur le plan d'avant et avale les cases. */
async function effacer(m: Mission, i: number, ciel: string, equipe: Robot[]): Promise<void> {
  const e = monter(m, equipe, {}, i - 1); if (e.lisse) return; const b = e.unites.find((u) => u.type in BOSS); e.unites = e.unites.filter((u) => u.genre !== "machine"); e.trous = []; if (b) await preparer(e); monde.installer(e, ciel); monde.menu("plan"); monde.cadrer(true); etatScene = e; const l = m.manches![i - 1]!.dits; if (l?.[0]?.[0] === "plana") await ecrans.parler([l[0]]); sons.fx("bouche"); await monde.gommer(b?.id ?? -1); await attendre(150);
}
const monterEquipe = (m: Mission): Robot[] => (m.casse ? CASSES.missions[m.casse]!.robots.map((r) => r[0]) : m.robots ?? []);
async function generique(): Promise<void> {
  ecrans.cacher(); ciel = ""; decor("matin"); sons.jouer("menu"); const z = $("#ecran"); z.hidden = false; z.className = "generique"; await new Promise<void>((ok) => { z.replaceChildren(h("div", {}, h("p", {}, "La ville est debout, avec sa rue trop large."), h("p", {}, "Plan A dessine maintenant avec le garage B. Il se trompe une fois sur trois. Il dit que c'est instructif."), h("h1", {}, "Fin… du plan B."), h("p", {}, "Il reste des chantiers, des habitants à rendre heureux et la Nuit blanche."), h("button.principal", { type: "button", onclick: () => ok() }, icone("suite"), "Retour en ville"))); }); ecrans.cacher();
}
async function coupDuJour(d: Date): Promise<void> {
  const z = defiDuJour(x, d); if (z) return defiJour(d, z); const c = casseDuJour(x, d); if (!c) return; entree(); const e = monterCasseTete(c); etatScene = null; e.reseau = e.reseauMax = 1; const k = cleJour(d); sons.jouer("jour");
  const f = await boucle({ nom: "Le coup du jour", but: texteCasse(c), etat: e, ciel: ["matin", "midi", "brume", "soir"][d.getDate() % 4]!, musique: "", sorte: "casse", plansC: 99, casse: c }); if (!f) { aller({ t: "jour" }); return; }
  const avant = briquesGagnees(x), b = bilan({ genre: "casse" } as Mission, f.etat, f.recommence); x.jours[k] = Math.max(x.jours[k] ?? 0, b.etages); const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; const r = await ecrans.resultat("Le coup du jour", b.pourquoi, s, briquesGagnees(x) > avant ? [["brique", `+${briquesGagnees(x) - avant} briques`]] : []); if (r === "encore") return coupDuJour(d); aller({ t: "jour" });
}
/** Le coup du jour des 6e et des 5e : une symétrie sans quadrillage. */
async function defiJour(d: Date, z: Defi): Promise<void> {
  entree(); const e = monterLibre(z), k = cleJour(d), ciel = ["matin", "verre", "moulin", "midi"][d.getDate() % 4]!, but = z.geste === "poser" ? z.m.length > 1 ? "Pose un piège sur le symétrique de chaque machine." : "Pose le piège sur le symétrique de la machine." : z.t.s === "axe" ? "Trouve l'axe de symétrie." : "Trouve le centre de symétrie."; sons.jouer("jour"); etatScene = null; await preparer(e); monde.installer(e, ciel); monde.menu("plan"); monde.cadrer(true); await monde.apparaitre(); enCours = { nom: "Le coup du jour", but };
  const f = await libre.jouer({ nom: "Le coup du jour", but, ciel, defi: z, etat: e }); if (f.quitte) { aller({ t: "jour" }); return; }
  const avant = briquesGagnees(x), n = Math.max(1, 3 - f.pertes); x.jours[k] = Math.max(x.jours[k] ?? 0, n); const s = nouveauxSucces(x); sauver(); crediter(); sons.fx("gagne"); $("#jeu").hidden = true; const r = await ecrans.resultat("Le coup du jour", f.pertes ? "Il a fallu t'y reprendre." : "Du premier coup.", s, briquesGagnees(x) > avant ? [["brique", `+${briquesGagnees(x) - avant} briques`]] : []); if (r === "encore") return defiJour(d, z); aller({ t: "jour" });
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
/** Les vraies manches, sorties de l'histoire. Chaque essai repart du guide. */
const MOMENTS: { id: string; robot: string; titre: string; dit: string; m: string; de: number; a: number; service?: Faute }[] = [
  { id: "cote", robot: "compa", titre: "Nouveau : la caisse", dit: "Pythagore, pour un côté de l'angle droit.", m: "c2", de: 0, a: 2 }, { id: "choisir", robot: "compa", titre: "Nouveau : le bon côté", dit: "Ajouter, ou soustraire ?", m: "c3", de: 0, a: 3 },
  { id: "pythagore", robot: "compa", titre: "Pythagore", dit: "La leçon des carrés, puis la mission.", m: "c1", de: 0, a: 2 }, { id: "droite", robot: "rayo", titre: "La droite", dit: "Lire b sur l'axe, avancer de 1, lire a.", m: "r1", de: 0, a: 2 }, { id: "service", robot: "miro", titre: "Un service", dit: "Une erreur de sens de rotation revient.", m: "p1", de: 0, a: 0, service: "tour-sens" },
  { id: "axiale", robot: "miro", titre: "Symétrie axiale", dit: "Équerre et compas.", m: "g1", de: 1, a: 1 }, { id: "mediatrice", robot: "miro", titre: "La médiatrice", dit: "Retrouver un miroir perdu.", m: "g1", de: 2, a: 2 }, { id: "centrale", robot: "pivo", titre: "Symétrie centrale", dit: "Règle et compas, sur un triangle.", m: "s6", de: 1, a: 1 },
  { id: "translation", robot: "vecto", titre: "Translation", dit: "Parallèle et compas.", m: "g2", de: 1, a: 2 }, { id: "rotation", robot: "pivo", titre: "Rotation", dit: "Compas et rapporteur.", m: "g3", de: 1, a: 2 }, { id: "homothetie", robot: "zoom", titre: "Homothétie", dit: "Rapports 3, puis 1/2.", m: "g5", de: 1, a: 2 },
  { id: "boss", robot: "plana", titre: "Le mini-boss", dit: "La Gomme efface les cases.", m: "b1", de: 3, a: 4 },
];
/** Une petite ville déjà habitée, le temps d'un service. */
async function apercuService(k: Faute): Promise<void> {
  for (const m of MISSIONS) if (m.q < 4) x.etoiles[m.id] = 3; for (const v of x.cite.v.slice(0, 3)) for (const h of HABITANTS.filter((q) => q.q === v.q)) v.hab[h.id] = 1; garder(x); for (const n of ["habitants", "projets", "choix", "briques", "carte"] as const) decouvrir(x, n); nouveauxSucces(x); x.cite.rang = 9; ecrans.cacher(); lieu = { t: "accueil" }; document.body.dataset["lieu"] = "accueil"; await new Promise<void>((ok) => { cite.ouvrir(3); const d = new Date(); cite.servir(k, HABITANTS.find((h) => h.q === 3)!, SERVICES[d.getDate() % SERVICES.length]!, ok); }); ciel = "ville";
}
async function apercu(): Promise<void> {
  for (;;) {
    decor("matin"); lieu = { t: "accueil" }; $("#jeu").hidden = true; document.body.dataset["lieu"] = "accueil"; $("#ecran").replaceChildren(); monde.menu("titre", true); sons.jouer("menu"); const id = await ecrans.apercu([...MOMENTS]), o = MOMENTS.find((k) => k.id === id)!, m = mission(o.m)!, Q = QUARTIERS[m.q - 1]!, n = nbManches(m), eq = monterEquipe(m), gros = m.boss ? { nom: BOSS[m.boss]!.nom, pris: o.de, total: n } : undefined; x.cite.vus = x.cite.vus.filter((k) => !k.startsWith("o-")); entree(); ciel = ""; sons.jouer(MUSIQUE[m.q]!);
    if (o.service) { await apercuService(o.service); continue; }
    for (let i = o.de; i <= o.a; i++) {
      const R = mancheDe(m, i).releve; if (R) { const c = i || o.id !== "cote" ? null : coursDe(m.tuto); if (c && !await donnerCours(c, Q.ciel)) break; const tir = auHasard(R), k = mancheDe(m, i), etat = monterReleve(tirer(R, tir)), dit = i ? m.manches![i - 1]!.dit : ""; await preparer(etat); etatScene = etat; monde.installer(etat, Q.ciel); equiper(monde, tirer(R, tir)); monde.menu("plan"); monde.cadrer(true); await monde.apparaitre(); if (dit) await ecrans.parler([["compa", dit]]); enCours = { nom: m.nom, but: k.but }; if ((await mesure.jouer({ nom: m.nom, but: k.but, ciel: Q.ciel, manche: i, manches: n, releve: R, k: tir, etat })).quitte) break; if (i === o.a) { sons.fx("gagne"); await attendre(500); } continue; }
      if (!mancheDe(m, i).libre) { const c = i ? null : coursDe(m.tuto); if (c && !await donnerCours(c, Q.ciel)) break; const k = mancheDe(m, i), etat = monter(m, eq, {}, i); etatScene = etat; if (!await boucle({ nom: m.nom, but: k.but, etat, ciel: Q.ciel, musique: "", sorte: m.genre, manche: i, manches: n, plansC: 99, calme: true, decouverte: k.decouverte ?? !!m.decouverte, ...(k.tuto ? { tuto: k.tuto } : {}) })) break; if (i === o.a) { sons.fx("gagne"); await attendre(500); } continue; }
      const k = mancheDe(m, i), M = m.manches![i - 1]!, etat = monter(m, eq, {}, i), robot = etat.unites.find((u) => u.genre === "robot")!.type as Robot, l: Replique[] = M.dits ? (k.gomme && M.dits[0]?.[0] === "plana" ? M.dits.slice(1) : M.dits) : M.dit ? [[robot, M.dit]] : []; if (k.gomme && gros) await effacer(m, i, Q.ciel, eq); await preparer(etat, l); etatScene = etat; monde.installer(etat, Q.ciel); monde.menu("plan"); monde.placer({ h: 0, b: 0, d: 0, g: 0 }); monde.cadrer(true); await monde.apparaitre(); if (l.length) await ecrans.parler(l);
      enCours = { nom: m.nom, but: k.but }; const f = await libre.jouer({ nom: m.nom, but: k.but, ciel: Q.ciel, manche: i, manches: n, defi: k.libre!, etat, ...(m.boss ? { type: m.boss } : {}), ...(gros ? { boss: gros } : {}) }); if (f.quitte) break; if (i === o.a) { sons.fx("gagne"); await attendre(500); }
    }
  }
}
// ── Démarrage ──
$("#b-pause").append(icone("pause")); $("#b-indice").append(icone("indice"), "Indice"); $("#annuler").append(icone("annuler"), h("span", {}, "Retour")); $("#b-indice").setAttribute("title", "Montre la méthode, pas la réponse");
const reveil = (): void => sons.reveiller(); addEventListener("pointerdown", reveil); addEventListener("keydown", reveil); window.mlSonAuLancement?.(reveil);
addEventListener("resize", () => { if (cours.ouvert) cours.placer(); else { jeu.placer(); libre.placer(); mesure.placer(); } });
void (async () => {
  try { await Promise.all([document.fonts.load("700 20px Unbounded"), document.fonts.load("600 16px Figtree"), monde.charger(R, ["rampant", ...(enVille() ? connus(x).slice(0, 3) : ["miro"])], (p) => { $("#charge i i").style.width = `${Math.round(p * 100)}%`; })]); } catch (e) { $("#charge div").replaceChildren(h("b", {}, "PLAN B"), h("p", {}, "Le jeu n'a pas pu se charger. Vérifie ta connexion, puis recharge la page."), h("button.principal", { type: "button", onclick: () => location.reload() }, "Recharger")); console.error(e); return; }
  monde.auto = x.reglages.image === "auto"; monde.regler(x.reglages.image === "legere" ? 0 : x.reglages.image === "fine" ? 2 : (navigator.hardwareConcurrency ?? 4) <= 4 && matchMedia("(pointer:coarse)").matches ? 1 : 2); nouveauxSucces(x); sauver(); crediter(); if (APERCU) void apercu(); else aller({ t: "accueil" }); $("#charge").classList.add("parti"); setTimeout(() => $("#charge").remove(), 600); void attendre(1200).then(() => monde.completer());
})();
if (__ESSAI__) void Promise.all([import("./moteur/robot-joueur.ts"), import("./moteur/ville.ts")]).then(([bot, ville]) => Object.assign(window, { __jeu: { voir(m: Mission, i: number) { cite.fermer(); entree(); const k = mancheDe(m, i), etat = monter(m, m.robots ?? ["vecto", "miro", "pivo"], {}, i), boss = m.boss ? { boss: { nom: BOSS[m.boss]!.nom, pris: i, total: nbManches(m) } } : {}; if (k.releve) { void preparer(etat).then(() => { monde.installer(etat, QUARTIERS[m.q - 1]!.ciel); equiper(monde, tirer(k.releve!, 0)); monde.cadrer(true); void mesure.jouer({ nom: m.nom, but: k.but, ciel: QUARTIERS[m.q - 1]!.ciel, manche: i, manches: nbManches(m), releve: k.releve!, k: 0, etat }); }); return; } if (k.libre) { void preparer(etat).then(() => { monde.installer(etat, QUARTIERS[m.q - 1]!.ciel); monde.menu("plan"); monde.cadrer(true); void libre.jouer({ nom: m.nom, but: k.but, ciel: QUARTIERS[m.q - 1]!.ciel, manche: i, manches: nbManches(m), defi: k.libre!, etat, ...(m.boss ? { type: m.boss } : {}), ...boss }); }); return; } void preparer(etat).then(() => jeu.jouer({ ...boss, nom: m.nom, but: but(k), etat, ciel: QUARTIERS[m.q - 1]!.ciel, musique: "", sorte: m.genre, manche: i, manches: nbManches(m), plansC: m.calme || m.genre === "tuto" ? 99 : 1, calme: !!m.calme, decouverte: k.decouverte ?? !!m.decouverte, ...(k.tuto ? { tuto: k.tuto } : {}) })); }, libre, mesure, cours, donnerCours, bot, ville, monde, jeu, sons, ecrans, cite, aller, partir, get x() { return x; }, sauver, mission, basculer, generique } }));
