import * as THREE from "three";
import { CASIERS, ETAPES, MESSAGE, codeCadenas, codeSortie, faute, heure, lettre, piege, rajeunir, rang as rangLettre, restants, tirer } from "./enigmes.ts";
import type { Dessin, Etape, FauteLettre, Tirage } from "./enigmes.ts";
import { charger as chargerReglages, defaut, garder as garderReglages, garderPartie, lirePartie } from "./reglages.ts";
import { crediter, sonDesLAccueil } from "./site.ts";
import { CACHES, FUITE, OEIL, PORTES, REPRISES, ou } from "./plan.ts";
import { AVATARS, Modeles, objet } from "./monde/modeles.ts";
import type { Avatar } from "./monde/modeles.ts";
import { Monde } from "./monde/monde.ts";
import type { NomEpreuve } from "./monde/monde.ts";
import type { Pose } from "./monde/main.ts";
import { cache } from "./monde/ombre.ts";
import { COUR, sansOmbre } from "./monde/cour.ts";
import { borne, doux, v } from "./monde/outils.ts";
import { Joueur } from "./joueur.ts";
import { Son } from "./son.ts";
import { histoires } from "./histoires.ts";
import { avecTouches, touche } from "./touches.ts";
import { EAU, FRAPPE, aides, attrapee, bilan, casierTropTot, casierVide, fins, indices, lettresFausses, objectifs, papier, pasAssez, ratees, sms, statuts, tropDePuissance } from "./textes.ts";
import { Calculatrice } from "./calculatrice.ts";
import { dessinerPlan } from "./carte.ts";
import { Brouillon, traitsValides } from "./brouillon.ts";
import type { NomPapier, Sms } from "./textes.ts";
import { Pouls, sentir } from "./presence.ts";
import { banc } from "./banc.ts";

declare const __ESSAI__: boolean, __BANC__: boolean;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const toile = $<HTMLCanvasElement>("#toile"), corps = document.body.classList;
const reglages = chargerReglages(), son = new Son(); son.regler(reglages.ambiance, reglages.bruitages);
type Mode = "accueil" | "marche" | "gros" | "scene" | "fin"; type Panneau = "bilan" | "panne" | "telephone" | "papier";
let monde: Monde, joueur: Joueur, mode: Mode = "accueil", etape: Etape = "classe", panneau: Panneau | null = null, scene: ((dt: number) => void) | null = null, T: Tirage;
let trouves: NomPapier[] = [], journal: Sms[] = [], recus = new Set<string>(), donnes: Partial<Record<Etape, number>> = {}, faits = new Set<string>(), bruit = 0, erreurs = 0, prises = 0, duree = 0, fige = false, barres: number[] = [], cliche = "";
const forte = () => reglages.peur === "forte", uvPossible = () => faits.has("lampe");
if (matchMedia("(pointer: coarse)").matches) corps.add("tactile"); const toucher = () => corps.contains("tactile");

/* ── Une horloge à part : elle s'arrête avec le jeu ── */
let agenda: { t: number; f: () => void }[] = [];
const dans = (t: number, f: () => void) => { agenda.push({ t, f }); };
function horloge(dt: number): void { for (const a of agenda) a.t -= dt; const pret = agenda.filter((a) => a.t <= 0).sort((a, b) => a.t - b.t); if (pret.length) { agenda = agenda.filter((a) => a.t > 0); for (const a of pret) a.f(); } }

/* ── Messages, aide et objectif ── */
let file: Sms[] = [], lu = 0, aide = "", aideT = 0, frappe = 0, annonce = false;
function envoyer(nom: keyof typeof sms): void { if (recus.has(nom)) return; recus.add(nom); file.push(...sms[nom]); }
/** « Lina est en train d'écrire… », et aucun message n'arrive : c'est que l'Ombre est tout près. */
function ecrire(t: number): void { if (file.length || lu > 0 || frappe > 0) return; frappe = t; son.vibre(); monde.telephone(heure(T.horloge.maintenant, ":"), { de: "Lina", t: FRAPPE }); montrerSms({ de: "lina", t: FRAPPE }, true); }
function montrerSms(m: Sms, ecrit = false): void {
  const b = $("#sms"), im = b.querySelector("img")!, ph = b.querySelector<HTMLImageElement>(".cliche")!; b.hidden = false; b.className = `${m.de}${ecrit ? " ecrit" : ""}`; b.querySelector("b")!.textContent = m.de === "lina" ? "Lina" : "Toi"; im.hidden = m.de !== "lina"; if (!im.hidden && im.src !== monde.portraitLina) im.src = monde.portraitLina;
  b.querySelector("p")!.textContent = m.photo ? "" : m.t; ph.hidden = !m.photo || !cliche; if (!ph.hidden) ph.src = cliche;
}
function messages(dt: number): void {
  if (frappe > 0) { frappe -= dt; if (frappe > 0 && !file.length) return; frappe = 0; if (!file.length) { $("#sms").hidden = true; monde.telephone(heure(T.horloge.maintenant, ":")); return; } }
  if (lu > 0) { lu -= dt; if (lu > 0) return; if (!file.length) $("#sms").hidden = true; } const m = file[0]; if (!m) return; if (m.de === "lina" && !annonce) { annonce = true; lu = .8; montrerSms({ de: "lina", t: FRAPPE }, true); return; } annonce = false; file.shift();
  journal.push(m); montrerSms(m); lu = (m.photo ? 4.5 : 1.7 + m.t.length * .05) * (reglages.lent ? 1.8 : 1); if (m.de === "lina") { son.vibre(); monde.telephone(heure(T.horloge.maintenant, ":"), { de: "Lina", t: m.t }); signaler("messages"); } else son.touche();
}
function objectif(): void { $("#objectif-texte").textContent = seuil ? "La sortie est là. Derrière toi, quelqu'un attend." : objectifs[etape]; $("#bruit").hidden = bruit === 0; document.querySelectorAll("#bruit i").forEach((x, i) => x.classList.toggle("plein", i < bruit)); }
function expliquer(n: string, t = 16): void { if (faits.has(`aide-${n}`)) return; faits.add(`aide-${n}`); aide = n; aideT = t * (reglages.lent ? 1.6 : 1); const a = aides[n]!; $("#tuto b").textContent = a.titre; $("#tuto p").innerHTML = avecTouches(toucher() && a.doigt ? a.doigt : a.clavier); $("#tuto").hidden = false; recadrer(); }
function compris(n: string): void { if (aide === n) { aide = ""; $("#tuto").hidden = true; recadrer(); } }
let retourT = 0; function dire(t: string): void { const r = $("#retour"); r.textContent = t; r.hidden = !t; retourT = t ? (3.5 + t.length * .06) * (reglages.lent ? 1.6 : 1) : 0; }

/* ── Étapes et sauvegarde ── */
let aPhotographier = true; // le fond d'écran change à chaque étape
/** À l'accueil, on attend que l'élève sorte le téléphone : la photo est lente, et refaite en entrant dans le jeu. */
function photographier(): void { if (aPhotographier && avatar) { aPhotographier = false; monde.photographier(avatar, mode === "accueil" ? 0 : rang(etape) / (ETAPES.length - 1)); } }
const sauver = () => garderPartie({ v: 1, etape, tirage: T, trouves, journal: journal.slice(-60), recus: [...recus], donnes, faits: [...faits].filter((x) => !x.startsWith("_")), erreurs, prises, duree: Math.round(duree), barres, cliche, brouillon: brouillon.traits });
/** XP gagnée sur Mathenlarge depuis l'ouverture de la page, dite à la fin */
let xpSite = 0;
function aller(e: Etape): void { etape = e; xpSite += crediter("la-derniere-ombre", ETAPES, e); aPhotographier = true; bruit = 0; faits.delete("_bruit"); objectif(); sauver(); }
const rang = (e: Etape) => ETAPES.indexOf(e), passe = (e: Etape) => rang(etape) > rang(e);
/** Remet le collège dans l'état de l'étape : sert à reprendre une partie. */
function poserEtat(): void {
  const M = monde; M.installer(T); M.alarme = false; M.jour = false; M.coupure = 0; M.ombre.partir(); traque.actif = false; guet = null; piste = null; seuil = null; for (const n of Object.keys(PORTES) as (keyof typeof PORTES)[]) M.fermer(n);
  const elec = passe("local"), couloir = ["c1", "c2", "c3", "c4"], hall = ["h1", "h2", "h3"]; M.allumer(couloir, elec && rang(etape) < rang("retour"), true); M.allumer(hall, elec && rang(etape) < rang("retour"), true); M.allumer(["classe"], false, true); M.allumer(["labo", "labo2", "cdi", "cdi2", "tele", "accueil", "secours", "lune"], true, true); M.allumer(["f1", "f2", "f3", "f4", "f5"], etape === "fuite", true);
  if (passe("classe")) { M.ouvrir("classe"); M.ep.cadenas.groupe.visible = false; } if (rang(etape) >= rang("local")) { M.lieu.casiers[CASIERS.indexOf(T.casier.numero)]!.but = 1; M.cle.visible = false; } if (passe("local")) { M.ouvrir("local"); M.ouvrir("feu"); M.ep.disj.abaisse = 1; } if (passe("hall")) { M.ouvrir("labo"); M.ep.horloge.minutes = T.horloge.prochaine % 720; } if (passe("labo")) { M.ouvrir("cdi"); M.ep.pompe.remonter(); M.ep.pompe.lampe.visible = false; faits.add("lampe"); }
  if (rang(etape) >= rang("retour")) M.oscar.position.set(-13.9, 0, -35.2); if (rang(etape) >= rang("symboles")) { M.ecrireTableau(true); M.chaises(true); } if (etape === "fuite") { M.ouvrir("sortie"); M.alarme = true; } if (etape === "retour") M.allumer(["cdi", "cdi2"], false, true);
  M.craie.tout(barres); tenue = null; M.aussitot(); aPhotographier = true; M.violette = etape === "symboles"; M.lampe = true; for (const n of Object.keys(M.papiers) as NomPapier[]) M.papiers[n]!.visible = n === "photo" || n === "carnet" || n === "registre" || n === "vitrine" || !trouves.includes(n); const [x, z, c] = REPRISES[etape]; joueur.placer(x, z, c); $("#b-uv").hidden = !uvPossible(); boutonUV(); cadreDe = null; son.taire(); objectif();
  if (etape === "classe") dans(1, () => envoyer("debut")); if (etape === "retour") commencerRetour(); if (etape === "fuite") commencerFuite();
}

/* ── Papiers ── */
function lirePapier(n: NomPapier, dejaLu = false): void {
  const p = papier(n, T), b = $("#papier .page"); b.className = `page ${p.genre ?? ""}`; $("#t-papier").textContent = p.titre; $("#papier .contenu").innerHTML = p.html; const i = $<HTMLImageElement>("#papier img"); if (i) i.src = monde.imagePhoto; $("#b-papier span").textContent = dejaLu ? "Fermer" : "Prendre en photo"; $("#papier").classList.toggle("deja", dejaLu); neuf = !dejaLu; son.papier(); if (!trouves.includes(n)) { trouves.push(n); signaler("papiers"); sauver(); } ouvrirPanneau("papier"); $("#b-papier").focus({ preventScroll: true }); b.scrollTop = 0; apresPapier = n;
}
let apresPapier: NomPapier | null = null, neuf = false;
/** Clic de l'appareil photo : la feuille file dans le téléphone. */
function envoler(): void { const p = $("#papier .page").cloneNode(true) as HTMLElement, z = $("#envol"); p.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id")); p.querySelector("button")?.remove(); z.replaceChildren(p); z.className = ""; void z.offsetWidth; z.className = "part"; son.photo(); monde.main.notifier(); setTimeout(() => { if (z.firstChild === p) { z.replaceChildren(); z.className = ""; } }, 900); }
function fermerPapier(): void {
  const n = apresPapier; apresPapier = null; if (neuf && !reglages.reduit) envoler(); else son.papier(); neuf = false; ouvrirPanneau(null); reprendreSouris(); expliquer("telephone"); if (!n) return; if (n.startsWith("note") || n === "ligne") monde.papiers[n]!.visible = false;
  if (n === "ligne" && !faits.has("coups")) { faits.add("coups"); dans(2.5, () => { for (const r of [0, .55, 1.1]) son.jouer("bois", { vol: .9, retard: r, v: .8, ou: v(-2.2, 1, -2.6) }); dans(1.6, () => envoyer("coups")); }); }
  if (n.startsWith("note")) { const k = trouves.filter((x) => x.startsWith("note")).length; if (!faits.has(`frayeur${k}`)) { faits.add(`frayeur${k}`); frayeurCouloir(k); } if (!faits.has("craie")) { faits.add("craie"); sauver(); dans(.9, () => { monde.main.prendre(objet("craie"), .08); son.jouer("craie1", { v: 1.4, vol: .4 }); }); dans(1.6, () => expliquer("craie", 40)); } }
  if (n === "registre" || n === "photo") recadrer();
}

/* ── La craie : barrer les casiers impossibles, un par un ou en passant devant ── */
let tenue: boolean | null = null, dernierTrait = 0, noteVue = "", noteLa = false; // tenue : on barre (oui) ou on efface (non) tant que la touche reste appuyée
const craiePossible = () => etape === "couloir" && mode === "marche" && !panneau && faits.has("craie");
function casierBarrable(): number { if (!craiePossible() || ou(joueur.p.x, joueur.p.z) !== "couloir") return -1; const i = monde.casierVise(monde.camera.position, joueur.devant()); return i >= 0 && !monde.lieu.casiers[i]!.but ? i : -1; }
function barrer(i: number, oui: boolean): void { if (i < 0 || barres.includes(i) === oui) return; barres = oui ? [...barres, i] : barres.filter((x) => x !== i); monde.craie.poser(i, oui); dernierTrait = 0; if (oui) { const p = monde.lieu.casiers[i]!.pivot.position; son.jouer(i % 2 ? "craie1" : "craie2", { v: 1.25 + Math.random() * .2, vol: .75, ou: v(p.x, 1.2, p.z) }); compris("craie"); } else son.papier(); }
function prendreCraie(): void { const i = casierBarrable(); if (i < 0) return; tenue = !barres.includes(i); barrer(i, tenue); }
function lacherCraie(): void { if (tenue === null) return; tenue = null; sauver(); }
/** À chaque image : le bouton « Barrer », le geste continu, et les papiers du gardien gardés sous les yeux. */
function craie(dt: number): void {
  const i = casierBarrable(), b = $("#b-craie"); dernierTrait += dt; if (tenue !== null && dernierTrait > .14) barrer(i, tenue); b.hidden = i < 0 && tenue === null; corps.toggle("aux-casiers", !b.hidden); if (i >= 0) { const t = barres.includes(i) ? "Effacer la croix" : `Barrer le ${CASIERS[i]}`, s = b.lastElementChild!; if (s.textContent !== t) s.textContent = t; }
  const ici = craiePossible() && ou(joueur.p.x, joueur.p.z) === "couloir", n = ici ? NOTES.filter((x) => trouves.includes(x)) : [], cle = n.join(); if (ici === noteLa && cle === noteVue) return; const r = $("#rappel"); if (!ici) { if (mode === "marche") r.hidden = true; noteLa = false; return; } noteVue = cle; noteLa = true; r.hidden = false;
  r.innerHTML = `${n.map((x) => `<p>${T.casier.indices[NOTES.indexOf(x)]}</p>`).join("")}${n.length < 3 ? `<p class="manque">${n.length === 2 ? "Il manque un papier." : "Il manque deux papiers."}</p>` : ""}`;
}
const NOTES: NomPapier[] = ["note1", "note2", "note3"];

/* ── Ce que l'on peut faire, et où ── */
interface Point { p: THREE.Vector3; portee: number; texte: string; faire: () => void; large?: number }
const surPorte = (n: keyof typeof PORTES) => v(PORTES[n].x, 1.2, PORTES[n].z);
function bloquee(t: string): void { son.jouer("serrure", { vol: .5 }); dire(t); }
function points(): Point[] {
  const M = monde, r: Point[] = [], ajoute = (p: THREE.Vector3, portee: number, texte: string, faire: () => void, large = .5) => { r.push({ p, portee, texte, faire, large }); }, feuille = (n: NomPapier, texte: string, portee = 2.2) => { const o = M.papiers[n]!; if (o.visible) ajoute(o.position, portee, texte, () => lirePapier(n, trouves.includes(n))); };
  switch (ou(joueur.p.x, joueur.p.z)) {
    case "classe": if (etape === "classe") { ajoute(v(-8.5, 1.6, -3.9), 4.6, "Regarder le tableau", () => lirePapier("tableau", trouves.includes("tableau")), 2.2); feuille("ligne", "Lire le papier déchiré"); if (M.ep.cadenas.tombe) ajoute(surPorte("classe"), 2.4, "Ouvrir la porte", sortirClasse, .8); else ajoute(v(-2.33, 1.25, -2.6), 2.6, "Regarder le cadenas", () => approcher("cadenas"), .8); } break;
    case "couloir": feuille("note1", "Lire le papier du panneau", 2.4); feuille("note2", "Ramasser le papier", 2.6); feuille("note3", "Lire le papier de la porte", 2.4);
      if (etape === "couloir") { const i = M.casierVise(M.camera.position, joueur.devant()); if (i >= 0 && !M.lieu.casiers[i]!.but) { const q = M.lieu.casiers[i]!.pivot.position; ajoute(v(q.x, 1.1, q.z), 3, `Ouvrir le casier ${CASIERS[i]}`, () => ouvrirCasier(i), 9); } if (M.cle.visible && M.lieu.casiers[CASIERS.indexOf(T.casier.numero)]!.but) ajoute(M.cle.position, 2.6, "Prendre la clé", prendreCle, .6); }
      if (!M.ouverte("local")) ajoute(surPorte("local"), 2.2, etape === "local" ? "Ouvrir avec la clé" : "Ouvrir la porte", () => { if (etape !== "local") { bloquee("Fermée à clé. Le gardien a caché la clé dans un casier."); return; } son.jouer("cles"); son.jouer("serrure", { retard: .5 }); dans(.9, () => { M.ouvrir("local"); son.jouer("grince", { v: .5, vol: .8 }); }); envoyer("local"); }, .8);
      if (!M.ouverte("feu")) ajoute(v(-.4, 1.1, -24.1), 2, "Pousser la grande porte", () => { if (passe("local")) { M.ouvrir("feu"); son.jouer("porte", { v: .8 }); } else bloquee("Bloquée. Elle s'ouvre avec l'électricité, et il n'y a plus de courant."); }, .7); break;
    case "local": if (etape === "local") ajoute(v(6.2, 1.45, -19), 3.2, "Regarder le tableau électrique", () => approcher("disj"), 1); break;
    case "hall": feuille("carnet", "Lire le carnet du gardien", 2.6); if (etape === "hall") ajoute(v(-4.9, 1.72, -37.9), 3.4, "Régler l'horloge", () => approcher("horloge"), .9); if (!M.ouverte("labo")) ajoute(surPorte("labo"), 2.2, "Ouvrir le labo", () => bloquee("Fermé. La porte s'ouvre pendant la sonnerie."), .7); if (!M.ouverte("cdi")) ajoute(surPorte("cdi"), 2.2, "Ouvrir le CDI", () => bloquee("Fermé. Il n'y a pas un bruit derrière."), .7);
      if (!M.ouverte("sortie")) ajoute(v(1.86, 1.4, -37.9), 2.6, etape === "symboles" ? "Taper le code de sortie" : "Regarder le clavier", () => { if (etape === "symboles") approcher("clavier"); else dire("Il faut un code de quatre chiffres. Tu ne l'as pas encore."); }, .6); break;
    case "labo": if (etape === "labo") { feuille("vitrine", "Lire la fiche d'essais", 2.6); if (M.ep.pompe.arrivee) ajoute(v(-12.1, .87 + M.ep.pompe.bord, -36.12), 3, "Prendre la lampe violette", prendreLampe, 1); else ajoute(v(-12.35, 1.3, -36.12), 3, "Utiliser la pompe et la colonne d'eau", () => approcher("pompe"), 1.2); } break;
    case "fond": if (seuil) { ajoute(v(7.4, 1.1, -72.1), 2.6, "Pousser la porte et partir", () => finir(false), .8); if (M.ombre.visible) ajoute(M.ombre.p.clone().setY(1.5), 3.4, "Répondre : « Je suis là. »", () => finir(true), .6); } break;
    case "cdi": feuille("registre", "Lire le registre", 2.6); feuille("photo", "Regarder la photo de classe", 3); if (etape === "cdi") ajoute(v(19.3, 1.5, -33.6), 3.2, trouves.includes("mur") ? "Changer les nombres en lettres" : "Regarder la machine à lettres", () => approcher("machine"), 1); break;
  }
  return r;
}
function proche(): Point | null {
  if (mode !== "marche" || panneau) return null; const c = monde.camera.position, d = joueur.devant(); let m: Point | null = null, best = 1e9;
  for (const x of points()) { const e = x.p.clone().sub(c), l = e.length(); if (Math.hypot(e.x, e.z) > x.portee) continue; const s = Math.max(0, e.angleTo(d) - Math.atan((x.large ?? .5) / Math.max(.6, l)) * .6); if (s > (x.large === 9 ? 9 : .3)) continue; const n = s * 4 + l * .25 + (x.large === 9 ? 1.2 : 0); if (n < best) { best = n; m = x; } } return m;
}
function agir(): void { const p = proche(); if (!p) return; compris("agir"); p.faire(); }

/* ── Gros plan sur une énigme ── */
let epreuve: NomEpreuve | null = null, cadreDe: { p: THREE.Vector3; q: THREE.Quaternion; fov: number; t: number } | null = null, but: ReturnType<Monde["cadrer"]> | null = null, choisi = 0;
function approcher(n: NomEpreuve): void {
  epreuve = n; mode = "gros"; lacherSouris(); arreter(); corps.add("en-gros"); const c = monde.camera; cadreDe = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov, t: 0 }; monde.violette = false; boutonUV(); dire(""); $("#invite").hidden = true; if (n === "disj" && !trouves.includes("secours")) { trouves.push("secours"); signaler("papiers"); } if (piste) { piste = null; monde.ombre.partir(); }
  const e = monde.ep; if (n === "disj") e.disj.abaisse = 0; e[n].quand.cran = () => { if (n === "disj") { son.jouer("disj-oui", { vol: .5 }); compris("secours"); } else if (n === "clavier" || n === "machine") son.touche(); else son.cran(); if (n === "cadenas") compris("cadenas"); if (n === "pompe") compris("pompe"); if (n === "machine" && e.machine.trouvees) compris("machine"); barre(); }; if (n === "pompe") { e.pompe.valider = valider; e.pompe.fini = eauArretee; } if (n === "disj") e.disj.valider = valider; if (n === "clavier") e.clavier.valider = valider;
  $("#b-uv").hidden = true; rappeler(); barre(); if (n === "pompe") expliquer("pompe", 30); else if (n === "disj") expliquer("secours", 30); else if (n === "machine") expliquer("machine", 40); else if (n === "cadenas") { if (faits.has("aide-cadenas")) expliquer("bruit"); else expliquer("cadenas", 14); } son.nappe("coeur", .16, .8); compris("agir"); recadrer(); (document.activeElement as HTMLElement | null)?.blur();
}
function reculer(): void { if (mode !== "gros") return; const c = monde.camera; if (epreuve === "pompe" && monde.ep.pompe.occupe) return; if (epreuve) monde.ep[epreuve].lacher(); mode = "marche"; epreuve = null; but = null; monde.cible = null; corps.remove("en-gros"); $("#barre").hidden = true; $("#rappel").hidden = true; dire(""); for (const x of ["pompe", "secours", "machine"]) compris(x); calculatrice.fermer(); cadreDe = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov, t: 0 }; $("#b-uv").hidden = !uvPossible(); son.nappe("coeur", 0); reprendreSouris(); if (etape === "labo") oscarApproche(); }
/** La partie de l'écran qui reste libre autour des boîtes : l'objet s'y cadre, rien ne le recouvre. */
function recadrer(): void {
  if (mode !== "gros" || !epreuve) return; const f = $("#fil").getBoundingClientRect(), b = $("#barre").getBoundingClientRect(), W = innerWidth, H = innerHeight, etroit = W <= 700 && H > W, haut = Math.max($("#b-telephone").getBoundingClientRect().bottom, 0) + 8;
  monde.cible = monde.ep[epreuve].groupe.localToWorld(v(monde.ep[epreuve].cadre.x, monde.ep[epreuve].cadre.y, 0)); const cote = calculatrice.ouverte ? calculatrice.bord() - 10 : W - 14; but = monde.cadrer(monde.ep[epreuve], etroit ? { g: 8, d: W - 8, h: Math.min(f.bottom + 10, H * .56), b: b.top - 10 } : { g: f.right + 14, d: cote, h: haut, b: b.top - 10 });
}
const calculatrice = new Calculatrice(() => { son.touche(); }, () => recadrer());
const RAPPELS: Record<NomEpreuve, NomPapier[]> = { cadenas: ["tableau", "ligne"], disj: [], horloge: ["carnet"], pompe: ["vitrine"], machine: ["registre", "photo", "mur"], clavier: ["main", "cle", "bougie", "crane"] };
/** Pendant une énigme, l'essentiel des papiers déjà trouvés reste sous les yeux. */
function rappeler(): void {
  const r = $("#rappel"); if (!epreuve) return; const l = RAPPELS[epreuve], d = document.createElement("div"), h: string[] = [];
  for (const n of l) { if (!trouves.includes(n)) continue; if (n === "vitrine") { h.push(`<p>Essais de la pompe :</p>${T.pompe.essais.map((x) => `<p class="gros">${x} litres → ${T.pompe.fond + T.pompe.parLitre * x} cm</p>`).join("")}`); continue; } if (n === "photo") { h.push(`<p>Élèves sur la photo : à compter (elle est en grand dans ton téléphone).</p><img src="${monde.imagePhoto}" alt="La photo de classe de 1987">`); continue; } d.innerHTML = papier(n, T).html; for (const g of d.querySelectorAll(".gros:not(.code)")) h.push(`<p class="gros">${g.innerHTML}</p>`); }
  const m = l.filter((n) => !trouves.includes(n)).length; if (epreuve === "horloge") h.push(`<p>Heure du téléphone : <b>${heure(T.horloge.maintenant)}</b></p>`); if (epreuve === "disj") h.push(`<p><b>Il te faut :</b> la grande porte, l'horloge, un éclairage pour le couloir, un pour le hall.</p><p>Au maximum <b>${T.disj.max} W</b> en tout.</p><p class="mots">Le watt (W), c'est ce qu'un appareil demande pour marcher.</p><p class="mots">« 12 × 40 W » : 12 ampoules de 40 W chacune.</p><p class="geste">Touche les appareils à allumer, puis le levier rouge.</p>`);
  if (epreuve === "pompe") h.push(`<p>La lampe flotte. L'eau doit arriver juste au bord : <b>${T.pompe.bord} cm</b>.</p><p class="geste">Règle les litres, puis « Pomper ».</p>`); if (epreuve === "machine" && trouves.includes("mur")) h.push(`<p class="geste">Touche un nombre, puis sa lettre.</p>`); if (m) h.push(`<p class="manque">${{ cadenas: "Il manque une partie du code : fouille la classe.", disj: "", horloge: "Il manque l'horaire des sonneries : cherche à l'accueil.", pompe: "Il manque la fiche d'essais de la pompe : fouille les paillasses.", machine: trouves.includes("mur") ? "Il manque de quoi compter les absents : fouille le CDI." : "Ces nombres viennent d'un mur du CDI. Cherche-le avec la lampe violette.", clavier: m > 1 ? `Il manque ${m} dessins : suis les traces violettes.` : "Il manque un dessin : suis les traces violettes." }[epreuve]}</p>`); r.innerHTML = h.join(""); r.hidden = !h.length;
}
type Bouton = { sortie?: boolean; t: string; f: () => void; fort?: boolean; k?: string; actif?: boolean; mort?: boolean };
function barre(): void {
  const b = $("#barre"), M = monde.ep; if (!epreuve) return; const avant = (document.activeElement as HTMLElement | null)?.dataset.t, groupes: (Bouton[] | string)[] = [], fin: Bouton[] = [{ t: "Reculer", k: "Échap", f: reculer }], ok = (t: string, mort = false) => fin.unshift({ t, f: valider, fort: true, k: "Entrée", mort });
  if (epreuve === "cadenas") ok("Ouvrir"); if (epreuve === "disj") { groupes.push(`${M.disj.nombre} allumé${M.disj.nombre > 1 ? "s" : ""}`); ok("Mettre le courant", !M.disj.nombre); }
  if (epreuve === "horloge") { const g = (t: string, n: number): Bouton => ({ t, f: () => M.horloge.regler(M.horloge.minutes + n) }); groupes.push([g("− 1 h", -60), g("− 5", -5), { t: heure(M.horloge.minutes), sortie: true, f: () => {} }, g("+ 5", 5), g("+ 1 h", 60)]); ok("Faire sonner"); }
  if (epreuve === "machine") { groupes.push(`${M.machine.trouvees} sur ${M.machine.total} trouvés`); fin.unshift({ t: "Effacer", f: () => M.machine.poser("") }); ok("Lire le mur", !M.machine.complet || !trouves.includes("mur")); }
  if (epreuve === "clavier") { fin.unshift({ t: "Effacer", f: () => { M.clavier.effacer(); son.touche(); } }); ok("Valider"); }
  if (epreuve === "pompe") { const g = (t: string, n: number): Bouton => ({ t, f: () => M.pompe.regler(M.pompe.litres + n) }); groupes.push([g("− 5", -5), g("− 1", -1), { t: `${M.pompe.litres} L`, sortie: true, f: () => {} }, g("+ 1", 1), g("+ 5", 5)]); ok("Pomper", !M.pompe.litres); }
  if (epreuve !== "cadenas" && epreuve !== "horloge") fin.push({ t: "Calculatrice", f: () => { calculatrice.basculer(); barre(); }, actif: calculatrice.ouverte });
  b.replaceChildren(...[...groupes, fin].map((g) => { if (typeof g === "string") { const o = document.createElement("output"); o.textContent = g; return o; } const d = document.createElement("div"); d.className = "groupe"; d.append(...g.map((x) => { if (x.sortie) { const o = document.createElement("output"); o.textContent = x.t; return o; } const y = document.createElement("button"); y.type = "button"; y.dataset.t = x.t; y.textContent = x.t; if (x.fort) y.className = "fort"; if (x.mort) y.disabled = true; if (x.actif !== undefined) y.setAttribute("aria-pressed", String(x.actif)); if (x.k) { y.insertAdjacentHTML("beforeend", touche(x.k)); } y.addEventListener("click", x.f); return y; })); return d; })); b.hidden = false; if (avant) for (const y of b.querySelectorAll<HTMLElement>("button")) if (y.dataset.t === avant) y.focus({ preventScroll: true });
}

/* ── Réussites et erreurs ── */
function valider(): void {
  if (mode !== "gros" || !epreuve) return; const M = monde.ep;
  if (epreuve === "cadenas") { if (M.cadenas.juste) reussirCadenas(); else { son.jouer("serrure"); rater(ratees[fauteCadenas(M.cadenas.valeurs)]); } }
  else if (epreuve === "disj") { const d = M.disj; if (!d.nombre) return; d.abaisse = 1; if (d.juste) { reussirCourant(); return; } const trop = d.total > T.disj.max; dans(.5, () => { if (epreuve === "disj") d.abaisse = 0; }); if (trop) { son.jouer("disj-non"); rater(tropDePuissance(d.total, T.disj.max, d.double)); } else { son.jouer("disj-non", { vol: .35 }); dire(pasAssez(d.manque)); recadrer(); } }
  else if (epreuve === "pompe") { const q = M.pompe; if (q.occupe || !q.litres) return; q.pomper(); dire(""); compris("pompe"); son.jouer("eau", { vol: .8, ou: v(-12.4, 1, -36) }); }
  else if (epreuve === "horloge") { const h = M.horloge, m = h.minutes, { prochaine, maintenant, debut, intervalle } = T.horloge; if (h.juste) { reussirHorloge(); return; } son.jouer("grince", { v: .5 }); let e = ((m - maintenant) % 720 + 720) % 720; if (e > 600) rater(ratees.horlogePasse); else { e += maintenant; rater(e > prochaine && (e - debut) % intervalle === 0 ? ratees.horlogeTrop : ratees.horlogeFaux); } }
  else if (epreuve === "machine") { const q = M.machine, m = T.message; if (!trouves.includes("mur") || !q.complet) return; const f = q.corriger((n) => lettre((n - m.absents) / m.fois)); if (!f.length) reussirMessage(); else { const c = new Map<FauteLettre, number>(); for (const x of f) { const y = faute(m, x.n, rangLettre(x.l)); c.set(y, (c.get(y) ?? 0) + 1); } const [y, k] = [...c].sort((a, b) => b[1] - a[1])[0]!; son.jouer("rale", { vol: .5 }); rater(lettresFausses(f.length, k * 2 > f.length ? y : null)); barre(); } }
  else if (epreuve === "clavier") { if (M.clavier.saisie.length < 4) { dire("Le code a quatre chiffres."); recadrer(); return; } if (M.clavier.juste) reussirSortie(); else { son.bip(false); const memes = [...M.clavier.saisie].sort().join() === codeSortie(T.sortie).map(String).sort().join(); M.clavier.refuser(); rater(memes ? ratees.sortieOrdre : ratees.sortie); } }
}
/** Pourquoi le cadenas ne s'ouvre pas : il manque un papier, un dessin a deux chiffres, ou l'ordre est faux. */
function fauteCadenas(x: readonly number[]): "cadenasManque" | "cadenasDeux" | "cadenasOrdre" | "cadenas" { const o = T.cadenas.ordre, vus = new Map<string, number>(); if (!trouves.includes("ligne")) return "cadenasManque"; if ([...x].sort().join() === codeCadenas(T.cadenas).sort().join()) return "cadenasOrdre"; for (const [i, s] of o.entries()) { if (vus.has(s) && vus.get(s) !== x[i]) return "cadenasDeux"; vus.set(s, x[i]!); } return "cadenas"; }
/** Chaque erreur fait du bruit. À trois, elle arrive. */
function rater(t: string): void {
  erreurs++; bruit++; objectif(); dire(t); recadrer(); joueur.secouer(.6); sauver(); const c = monde.camera.position, derriere = c.clone().addScaledVector(v(0, 0, 1).applyQuaternion(monde.camera.quaternion), 5);
  if (bruit === 1) { dans(.5, () => { monde.coupure = .5; son.jouer("sourd", { vol: .7 }); }); } else if (bruit === 2) { for (let i = 0; i < 5; i++) son.jouer("lourd", { vol: .5 + i * .09, retard: .6 + i * .55, ou: derriere, v: .85 }); son.nappe("coeur", .8, 1.15); dans(3.5, () => { if (bruit === 2) son.jouer("souffle", { ou: derriere, vol: .8 }); }); }
  else { mode = "scene"; son.nappe("coeur", 1, 1.5); dans(.9, () => { if (forte()) attraper(); else { monde.coupure = 1.2; son.jouer("lourd", { ou: derriere, vol: .5 }); dans(1.3, () => { bruit = 0; objectif(); mode = "gros"; son.nappe("coeur", .16, .8); dire("Elle est passée tout près. Prends ton temps avant de valider."); recadrer(); }); } }); }
}
/** Elle est là : son visage, un cri, le noir, puis on reprend à l'entrée de la pièce sans rien perdre. */
function attraper(texte = attrapee[prises % attrapee.length]!): void {
  if (mode === "accueil" || mode === "fin") return; prises++; file = []; lu = .01; const c = monde.camera, o = monde.ombre, d = v(0, 0, -1).applyQuaternion(c.quaternion); d.y = 0; d.normalize(); mode = "scene"; traque.actif = false; guet = null; piste = null; dire(""); compris(aide); corps.add("en-scene", "danger"); lacherSouris(); son.taire(); monde.main.visible = false; const p0 = c.position.clone(), q0 = c.quaternion.clone(), a = Math.atan2(-d.x, -d.z) + (epreuve ? Math.PI : 0), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.06, a, 0, "YXZ")), f = v(-Math.sin(a), 0, -Math.cos(a)); let t = 0, crie = false;
  const ici = epreuve; if (ici) monde.ep[ici].lacher(); epreuve = null; but = null; monde.cible = null; cadreDe = null; corps.remove("en-gros"); $("#barre").hidden = $("#rappel").hidden = true; c.fov = 66; c.updateProjectionMatrix(); if (ici) { const s = PIECES_CENTRE[ici]; p0.set(...s); } son.jouer("aigu", { vol: .5 });
  scene = (dt) => {
    t += dt; const k = doux(t / .5); c.position.copy(p0); c.quaternion.slerpQuaternions(q0, q1, k); const l = 1.7 - .95 * doux((t - .55) / .22); o.visible = true; o.poser(p0.x + f.x * l, p0.z + f.z * l, a + 0); o.objet.rotation.y = Math.atan2(-f.x, -f.z); o.objet.position.y = p0.y + .03 - o.grandeur; o.objet.visible = t > .28; o.sourit(t > .5);
    if (t > .5 && !crie) { crie = true; son.jouer("cri", { vol: 1 }); son.jouer("choc", { vol: .9 }); } if (t > .55 && !reglages.reduit) { c.rotateZ(Math.sin(t * 34) * .018); c.rotateX(Math.sin(t * 27) * .012); }
    saisie = t > .28 ? doux((t - .28) / .4) : 0;
    if (t > 1.55) { const yeux = monde.effets?.marche ? .9 : 0; /* le noir d'abord, et ses yeux encore imprimés dans les nôtres */ saisie = 0; if (yeux) { monde.coupure = 4; dans(yeux * .5, () => $("#noir").classList.add("plein")); } else $("#noir").classList.add("sec", "plein"); dans(yeux, () => ($("#carton").textContent = texte)); scene = null; o.partir(); dans(3.2 + yeux, () => { if (yeux) monde.coupure = 0; monde.main.visible = true; revenir(); $("#carton").textContent = ""; $("#noir").classList.remove("sec", "plein"); corps.remove("en-scene", "danger"); }); }
  };
}
const PIECES_CENTRE: Record<NomEpreuve, [number, number, number]> = { cadenas: [-3.7, OEIL, -2.6], disj: [4.7, OEIL, -19], horloge: [-4.9, OEIL, -36.2], pompe: [-12.4, OEIL, -34.4], machine: [17.7, OEIL, -33.6], clavier: [1.86, OEIL, -36.3] };
function revenir(): void { bruit = 0; const [x, z, c] = REPRISES[etape]; joueur.placer(x, z, c); mode = "marche"; objectif(); son.nappe("coeur", 0); sauver(); if (etape === "couloir") for (const k of monde.lieu.casiers) k.but = 0; monde.ep.disj.sauter(); if (etape === "cdi") { monde.ouvrir("cdi", 3); faits.delete("_claque"); } if (etape === "retour") commencerRetour(); if (etape === "fuite") commencerFuite(); reprendreSouris(); }

/* ── Apparitions : elle est là, et quand on la voit bien, elle n'y est plus ── */
let guet: { vu: number; duree: number; pres: number; reste: number; fin: (vue: boolean) => void } | null = null;
function guetter(x: number, z: number, duree: number, pres: number, reste: number, fin: (vue: boolean) => void = () => {}): void { const o = monde.ombre; piste = null; o.poser(x, z); o.regarder(joueur.p); guet = { vu: 0, duree, pres, reste, fin }; }
function effacer(bruitage: "basse" | "sourd" | "choc" | null, noir = .55): void { if (noir) monde.coupure = noir; if (bruitage) son.jouer(bruitage, { vol: forte() ? .85 : .35 }); monde.ombre.partir(); }
function surveiller(dt: number): void { if (!guet) return; const o = monde.ombre, g = guet; o.regarder(joueur.p); g.reste -= dt; const vue = o.vue(monde.camera, monde.lieu.solides, .8), d = o.p.distanceTo(joueur.p); if (vue) g.vu += dt; if (g.vu > g.duree || (vue && d < g.pres)) { guet = null; g.fin(true); } else if (g.reste < 0 && !vue) { guet = null; o.partir(); g.fin(false); } }
/** Un sursaut : elle est juste derrière, on ne le sait qu'en se retournant. */
function derriere(l: number, fin: () => void): void { if (!forte()) { fin(); return; } const c = joueur.cap; let x = joueur.p.x + Math.sin(c) * l, z = joueur.p.z + Math.cos(c) * l; for (let k = l; k > 1; k -= .3) { x = joueur.p.x + Math.sin(c) * k; z = joueur.p.z + Math.cos(c) * k; if (!cache(v(joueur.p.x, 1.2, joueur.p.z), v(x, 1.2, z), monde.lieu.solides)) break; } ecrire(5); son.jouer("souffle", { ou: v(x, 1.5, z), vol: .9 }); guetter(x, z, .22, 9, 25, (vue) => { if (vue) { son.jouer("choc", { vol: 1 }); joueur.secouer(1.2); dans(.38, () => { effacer(null, .8); fin(); }); } else fin(); }); }

/* ── La classe ── */
function reussirCadenas(): void {
  const M = monde; mode = "scene"; $("#barre").hidden = $("#rappel").hidden = true; M.ep.cadenas.tombe = .01; son.jouer("serrure"); son.jouer("ferme", { retard: 1.1, vol: .6 }); son.reussi(); dire(""); son.nappe("coeur", 0);
  dans(1.7, () => { if (forte()) { const o = M.ombre; o.poser(-1.35, -2.6, -Math.PI / 2); o.objet.position.y = 1.93 - o.grandeur; o.sourit(true); son.jouer("sourd", { vol: 1 }); joueur.secouer(.8); dans(1.5, () => { effacer(null, .5); for (let i = 0; i < 6; i++) son.jouer("lourd", { retard: .3 + i * .45, vol: .7 - i * .1, ou: v(0, 0, -5 - i * 3) }); }); } dans(forte() ? 2.6 : .4, () => { mode = "gros"; reculer(); }); });
}
function sortirClasse(): void { monde.ouvrir("classe", .55); son.jouer("grince", { v: .35, vol: .9 }); son.jouer("porte", { v: .6, vol: .5 }); aller("couloir"); dans(3, () => envoyer("couloir")); }

/* ── Le couloir ── */
function frayeurCouloir(k: number): void {
  if (k === 1) dans(1.5, () => { const loin = joueur.p.z > -11; guetter(.2, loin ? -22.6 : 4.8, .9, 9, 40, (vue) => { if (vue) { effacer("basse", .9); if (loin) monde.allumer(["secours"], false, true); dans(3, () => { monde.allumer(["secours"], true); envoyer("silhouette"); }); } }); });
  if (k === 2) dans(1.8, () => { const s = joueur.devant(), i = joueur.p.z > -5.5 ? (s.z < 0 ? 0 : 9) : 4, c = monde.lieu.casiers[i]!; c.but = .8; son.jouer("casier", { vol: 1, ou: c.pivot.position }); if (forte()) { son.jouer("choc", { vol: .5 }); joueur.secouer(.7); } dans(2.6, () => { c.but = 0; son.jouer("ferme", { vol: .9, ou: c.pivot.position }); }); });
  if (k === 3) dans(2, () => { for (let i = 0; i < 7; i++) son.jouer("lourd", { vol: .55, retard: i * .6, ou: v(joueur.p.x, 0, joueur.p.z + (joueur.p.z > -9 ? -9 : 9) * (1 - i * .08)) }); });
}
function ouvrirCasier(i: number): void { const c = monde.lieu.casiers[i]!, k = NOTES.filter((n) => trouves.includes(n)).length; if (k < 3) { son.jouer("serrure", { vol: .4 }); dire(casierTropTot(k)); return; } c.but = 1; son.jouer("casier", { ou: c.pivot.position, vol: .8 }); if (CASIERS[i] === T.casier.numero) { son.reussi(); dire(""); return; } dans(.7, () => { rater(casierVide(CASIERS[i]!, T.casier.indices.findIndex((t) => !restants([t]).includes(CASIERS[i]!)))); dans(3, () => { if (c.but && CASIERS[i] !== T.casier.numero) { c.but = 0; son.jouer("ferme", { ou: c.pivot.position, vol: .5 }); } }); }); }
function prendreCle(): void { compris("craie"); monde.cle.visible = false; monde.main.prendre(objet("cle")); son.jouer("cles"); aller("local"); dans(1.2, () => derriere(3.4, () => dans(1.2, () => envoyer("cle")))); if (!forte()) envoyer("cle"); }

/* ── Le local électrique ── */
function reussirCourant(): void {
  const M = monde; mode = "scene"; $("#barre").hidden = $("#rappel").hidden = true; dire(""); son.nappe("coeur", 0); son.jouer("disj-oui", { vol: 1 }); son.reussi(); ["c4", "c3", "c2", "c1", "h1", "h2", "h3"].forEach((n, i) => dans(.5 + i * .35, () => { M.allumer([n], true); son.jouer("disj-oui", { vol: .35, v: .7 }); }));
  dans(3, () => { mode = "gros"; aller("hall"); reculer(); M.ouvrir("feu", .8); son.jouer("porte", { v: .7, ou: v(0, 0, -24), vol: 1 }); guetter(-1.2, -19, .45, 2.4, 30, () => { effacer(forte() ? "choc" : null, .7); joueur.secouer(.8); dans(2, () => envoyer("hall")); }); });
}
/* ── Le hall ── */
function reussirHorloge(): void {
  const M = monde; mode = "scene"; $("#barre").hidden = $("#rappel").hidden = true; dire(""); son.nappe("coeur", 0); son.jouer("grince", { v: .6 }); dans(.7, () => { son.sonnerie(4); joueur.secouer(.8); });
  dans(3.2, () => { M.ouvrir("labo", .7); son.jouer("porte", { v: .8, ou: v(-7, 0, -31), vol: 1 }); M.allumer(["h1", "h3"], false); mode = "gros"; aller("labo"); reculer(); dans(1.5, () => envoyer("labo")); dans(4, () => guetter(0, -20, .8, 6, 40, () => effacer("sourd", .5))); });
}
/* ── Le labo ── */
let approches = 0;
/** Oscar se rapproche quand on ne le regarde pas. */
function oscarApproche(): void { const o = monde.oscar.position, lieux = [[-9.6, -33.2], [-10.6, -34.6], [-11.1, -34.9]] as const, i = Math.min(approches++, 2); const [x, z] = lieux[i]!; o.set(x, 0, z); if (approches === 1) dans(4, () => envoyer("oscar")); son.jouer("bois", { v: .6, vol: .6, ou: o }); }
/** L'eau s'est arrêtée : trop bas, au bord, ou par-dessus. */
function eauArretee(sens: -1 | 0 | 1): void {
  const q = monde.ep.pompe, p = T.pompe; if (sens) { const e = piege(p, q.litres); if (sens > 0) { son.jouer("disj-non", { vol: .9 }); son.jouer("verse", { vol: .8 }); monde.coupure = Math.max(monde.coupure, .45); } else son.jouer("verse", { vol: .4, v: .8, retard: .6 }); rater(sens > 0 ? EAU.haut(e) : EAU.bas(p.fond + p.parLitre * q.litres, p.bord, e)); return; }
  son.bip(true); son.reussi(); dire(""); son.jouer("grince", { v: .8, retard: .3 }); mode = "scene"; $("#barre").hidden = $("#rappel").hidden = true; dans(2, () => { mode = "gros"; approches = 2; reculer(); if (forte()) { const d = joueur.devant(); monde.oscar.position.set(joueur.p.x - d.z * .9 + d.x * .5, 0, joueur.p.z + .55); dans(.4, () => { son.jouer("sourd", { vol: .8 }); }); } });
}
function prendreLampe(): void { monde.ep.pompe.lampe.visible = false; monde.main.prendre(objet("lampe")); faits.add("lampe"); son.jouer("cles", { v: .7 }); aller("cdi"); $("#b-uv").hidden = false; monde.oscar.position.set(-13.9, 0, -35.2); expliquer("uv", 40); dans(1.5, () => envoyer("uv")); dans(6, () => { son.sonnerie(1.6); monde.ouvrir("cdi", .6); son.jouer("grince", { v: .4, ou: v(7, 0, -31), vol: 1 }); envoyer("cdi"); }); }
function violette(): void { if (!uvPossible() || mode !== "marche") return; monde.violette = !monde.violette; son.clic(); if (monde.violette) compris("uv"); boutonUV(); }
const boutonUV = () => $("#b-uv").setAttribute("aria-pressed", String(monde.violette));

/* ── Le CDI : elle avance quand on ne la regarde pas ── */
const traque = { actif: false, i: 0, t: 0, vu: 0, souffle: 0 };
function traquer(dt: number): void {
  const o = monde.ombre, q = traque; if (!q.actif) return; o.regarder(joueur.p); const vue = o.vue(monde.camera, monde.lieu.solides), blanche = !monde.violette, d = Math.hypot(o.p.x - joueur.p.x, o.p.z - joueur.p.z); son.nappe("coeur", borne(1.15 - d / 9, 0, 1), borne(1.7 - d / 12, .9, 1.6)); q.souffle -= dt;
  if (vue) { if (!faits.has("vue")) { faits.add("vue"); son.jouer("basse", { vol: .8 }); expliquer("statue"); dans(2, () => envoyer("statue")); } if (d < 8 && blanche) q.vu += dt; if (q.vu > 2.2) { q.vu = 0; q.t = 0; effacer("sourd", .6); placerLoin(); } return; }
  q.vu = Math.max(0, q.vu - dt * .3); q.t += dt; if (q.t < (d < 5 ? 11 : 7)) return; q.t = 0; const vers = v(joueur.p.x, 1.2, joueur.p.z);
  if (d < 2.9 && forte()) { attraper("Elle avance quand tu ne la regardes pas. Retourne-toi de temps en temps, et éclaire-la."); return; }
  let m = -1, best = d - .3; CACHES.forEach(([x, z], i) => { const e = Math.hypot(x - vers.x, z - vers.z); if (e < best && e > (forte() ? 1.6 : 4) && (m < 0 || Math.abs(e - (d - 3)) < Math.abs(best - (d - 3))) && !dansChamp(x, z)) { best = e; m = i; } }); if (m >= 0) { const [x, z] = CACHES[m]!; o.poser(x, z); o.regarder(joueur.p); son.jouer("lourd", { vol: .55, ou: o.p, v: .8 }); if (best < 5 && q.souffle < 0) { q.souffle = 6; ecrire(3.5); son.jouer("souffle", { vol: .9, ou: o.p }); } }
}
function dansChamp(x: number, z: number): boolean { const c = monde.camera, d = v(x, 1.6, z).sub(c.position), f = joueur.devant(); return f.angleTo(d) < Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.max(1, c.aspect)) * 1.1 && !cache(c.position, v(x, 1.6, z), monde.lieu.solides); }
function placerLoin(): void { const l = CACHES.map(([x, z]) => ({ x, z, d: Math.hypot(x - joueur.p.x, z - joueur.p.z) })).filter((q) => !dansChamp(q.x, q.z)).sort((a, b) => b.d - a.d)[0]; if (l) { monde.ombre.poser(l.x, l.z); monde.ombre.regarder(joueur.p); } }
function reussirMessage(): void {
  const M = monde; mode = "scene"; traque.actif = false; $("#barre").hidden = $("#rappel").hidden = true; dire(""); son.taire(); M.ombre.partir(); son.jouer("monte", { vol: .8 }); $("#carton").textContent = MESSAGE; $("#carton").classList.add("bas"); corps.add("en-scene"); envoyer("decode");
  dans(2.8, () => { M.allumer(["cdi", "cdi2", "h1", "h2", "h3", "c1", "c2", "c3", "c4"], false, true); M.coupure = .8; son.jouer("disj-non", { vol: .9 }); }); dans(3.6, () => $("#noir").classList.add("plein"));
  dans(4.6, () => { $("#carton").textContent = ""; $("#carton").classList.remove("bas"); epreuve = null; but = null; monde.cible = null; corps.remove("en-gros", "en-scene"); aller("retour"); const [x, z, c] = REPRISES.retour; joueur.placer(x, z, c); cadreDe = null; mode = "marche"; $("#b-uv").hidden = false; $("#noir").classList.remove("plein"); M.ouvrir("cdi", 9); commencerRetour(); reprendreSouris(); });
}
/** Le retour : elle marche dans nos pas. Si on se retourne, elle attrape. */
let suite = 0; function commencerRetour(): void { monde.ouvrir("cdi", 9); monde.ombre.poser(joueur.p.x + 1.9, joueur.p.z); monde.ombre.objet.position.x = Math.min(18.9, monde.ombre.objet.position.x); suite = 0; son.nappe("coeur", .7, 1.1); son.nappe("traque", .6); }
function suivre(dt: number): void {
  const o = monde.ombre, d = Math.hypot(o.p.x - joueur.p.x, o.p.z - joueur.p.z), vit = Math.hypot(joueur.v.x, joueur.v.z); if (d > 1.9) { const k = Math.min(d - 1.8, dt * 5) / d; o.p.x += (joueur.p.x - o.p.x) * k; o.p.z += (joueur.p.z - o.p.z) * k; } o.regarder(joueur.p); o.marcher(vit > .4 ? vit : 0); suite += dt; if (suite > 3.4) { suite = 0; son.jouer(["souffle", "rale", "souffle", "grogne"][Math.floor(Math.random() * 4)] as "souffle", { vol: .8, ou: o.p }); son.jouer("lourd", { vol: .5, ou: o.p }); }
  if (suite > 1.2) ecrire(9);
  if (o.vue(monde.camera, monde.lieu.solides, .82)) { if (forte()) attraper("NE TE RETOURNE PAS."); else effacer(null, .4); return; }
  if (joueur.p.x < 4.6) { son.taire(); o.partir(); monde.fermer("cdi", 9); son.jouer("claque", { vol: 1, ou: v(7.2, 1, -31.3) }); joueur.secouer(.9); aller("symboles"); monde.ouvrir("cdi", 9); monde.ecrireTableau(true); monde.chaises(true); prochainGuet = 25; prochainePiste = 14; dans(1.6, () => envoyer("hallsauf")); }
}

/* ── Les quatre dessins ── */
let prochainGuet = 25, regardeDessin = 0;
function chercher(dt: number): void {
  if (monde.violette) { const c = monde.camera.position, d = joueur.devant(); let vu: NomPapier | null = null; if (etape === "cdi" && !trouves.includes("mur")) { const e = monde.encre.mur.clone().sub(c); if (e.length() < 6.5 && e.angleTo(d) < .38 && !cache(c, monde.encre.mur.clone().add(v(-.1, 0, 0)), monde.lieu.solides)) vu = "mur"; } if (etape === "symboles") for (const n of ["main", "cle", "bougie", "crane"] as Dessin[]) if (!trouves.includes(n)) { const p = monde.encre.dessins[n], e = p.clone().sub(c); if (e.length() < 5 && e.angleTo(d) < .34 && !cache(c, p.clone().addScaledVector(e.clone().normalize(), -.15), monde.lieu.solides)) vu = n; } regardeDessin = vu ? regardeDessin + dt : 0; if (vu && regardeDessin > .8) { regardeDessin = 0; son.photo(); lirePapier(vu); const n = vu; prochainePiste = Math.min(prochainePiste, 6); if (n !== "mur") dans(.8, () => frayeurDessin(n as Dessin)); } }
  if (etape !== "symboles" || guet || monde.ombre.visible || !aucun()) return; prochainGuet -= dt; if (prochainGuet > 0) return; prochainGuet = 24 + Math.random() * 18; const ici = ou(joueur.p.x, joueur.p.z); if (ici === "couloir") { const z = joueur.p.z > -9 ? joueur.p.z - 12 : joueur.p.z + 12; guetter(.6, borne(z, -23, 6), .6, 5, 20, () => effacer("basse", .6)); } else if (ici === "hall") guetter(joueur.p.x > 0 ? -5 : 5, -36.4, .6, 4, 20, () => effacer("sourd", .6));
}
const aucun = () => !(["main", "cle", "bougie", "crane"] as const).some((n) => trouves.includes(n));
/* ── Elle rôde : dès le premier dessin trouvé, elle suit l'élève pour de vrai. La lampe violette cherche, la blanche repousse. ── */
let piste: { vu: number; t: number; pas: number; i: number } | null = null, prochainePiste = 14, sillage: [number, number][] = [];
function roder(dt: number): void {
  if (etape !== "symboles" || charge || aucun()) { sillage = []; return; } const o = monde.ombre, J = joueur.p, der = sillage.at(-1);
  // Elle marche dans les pas de l'élève : c'est ce qui la fait passer par les portes.
  if (!der || Math.hypot(J.x - der[0], J.z - der[1]) > .45) { sillage.push([J.x, J.z]); if (sillage.length > 90) { sillage.shift(); if (piste) piste.i--; } }
  if (!piste) {
    if (o.visible || guet || (prochainePiste -= dt) > 0) return; prochainePiste = 1; let l = 0, i = sillage.length - 1; for (; i > 0 && l < 9.5; i--) l += Math.hypot(sillage[i]![0] - sillage[i - 1]![0], sillage[i]![1] - sillage[i - 1]![1]);
    const [x, z] = sillage[i] ?? [J.x, J.z]; if (l < 9.5 || Math.hypot(x - J.x, z - J.z) < 6 || dansChamp(x, z) && !cache(v(J.x, 1.3, J.z), v(x, 1.3, z), monde.lieu.solides)) return;
    o.poser(x, z); o.regarder(J); piste = { vu: 0, t: 0, pas: 0, i }; son.jouer("souffle", { vol: .8, ou: o.p }); expliquer("rode", 22); envoyer("rode"); return;
  }
  const q = piste, d = Math.hypot(o.p.x - J.x, o.p.z - J.z), vue = o.vue(monde.camera, monde.lieu.solides), fini = (t: number) => { piste = null; prochainePiste = t + Math.random() * 10; compris("rode"); }; q.t += dt;
  if (vue && !monde.violette) { o.regarder(J); o.marcher(0); if ((q.vu += dt) > 1.3) { effacer("sourd", .5); fini(20); } return; }
  if (!vue && (d > 17 || q.t > 45)) { o.partir(); fini(12); return; }
  const c = v(sillage[q.i]?.[0] ?? J.x, 0, sillage[q.i]?.[1] ?? J.z), k = d < 2.2 ? v(J.x, 0, J.z) : c, l = Math.hypot(k.x - o.p.x, k.z - o.p.z), vit = (vue ? 1.2 : 2.35) * (forte() ? 1 : .7); if (l < .3) q.i = Math.min(q.i + 1, sillage.length); else { o.p.x += (k.x - o.p.x) / l * Math.min(l, vit * dt); o.p.z += (k.z - o.p.z) / l * Math.min(l, vit * dt); } o.regarder(l < .3 ? J : k); o.marcher(vit);
  if ((q.pas += dt) > .55) { q.pas = 0; son.jouer("lourd", { vol: borne(1.15 - d / 13, .3, .95), ou: o.p, v: .9 }); }
  if (d < 1.2) { if (forte()) attraper("Elle avançait dans ton dos. Quand tu entends ses pas, retourne-toi et éclaire-la avec la lampe blanche."); else { effacer(null, .5); fini(20); } }
}
const quatre = () => (["main", "cle", "bougie", "crane"] as const).every((n) => trouves.includes(n));
function frayeurDessin(n: Dessin): void {
  if (n === "main") { son.jouer("bois", { vol: .9, v: .7, ou: v(-13, 1, -35) }); dans(1.4, () => derriere(3, () => {})); }
  if (n === "cle") { son.nappe("neige", .9); dans(2.2, () => { son.nappe("neige", 0); monde.allumer(["tele", "cdi", "cdi2"], false); son.jouer("grave", { vol: .8 }); dans(1.5, () => { if (avatar) cliche = monde.photoDeDos(avatar, joueur.p, joueur.devant()); envoyer("cote"); dans(16, () => ecrire(6)); }); }); }
  if (n === "bougie") dans(1, () => { const c = monde.lieu.casiers, o = monde.ombre; for (let i = 0; i < 18; i++) dans(i * .1, () => { for (const k of [17 - i, 35 - i]) c[k]!.but = .9; if (i % 2) son.jouer("casier", { vol: .7, v: .9 + Math.random() * .3, ou: v(0, 1, -13 + i * .3) }); }); if (forte()) dans(1.1, () => { const z0 = joueur.p.z > -12 ? -23 : 4; charge = { t: 0 }; o.poser(0, z0); o.regarder(joueur.p); son.jouer("rugit", { vol: .8, ou: o.p }); }); dans(6, () => { for (const k of c) k.but = 0; son.jouer("ferme", { vol: 1 }); son.jouer("casier", { vol: .8, v: .7 }); }); });
  if (n === "crane") dans(.6, () => derriere(2.7, () => {})); if (quatre()) dans(7, () => envoyer("tous"));
}
/** Une fausse charge : elle court droit sur l'élève, et tout s'éteint juste avant. */
let charge: { t: number } | null = null; function charger(dt: number): void { if (!charge) return; charge.t += dt; const o = monde.ombre, e = v(joueur.p.x - o.p.x, 0, joueur.p.z - o.p.z), d = e.length(); if (charge.t > .7) { o.marcher(6); o.p.addScaledVector(e.normalize(), Math.min(d, dt * 9)); } o.regarder(joueur.p); if (d < 1.5 || charge.t > 6) { charge = null; effacer("choc", 1); joueur.secouer(1.4); } }

/* ── La sortie et la fuite ── */
function reussirSortie(): void { const M = monde; mode = "scene"; $("#barre").hidden = $("#rappel").hidden = true; dire(""); son.bip(true); dans(.9, () => { M.ouvrir("sortie", .7); son.jouer("porte", { v: .6, vol: 1 }); }); dans(2, () => { M.alarme = true; M.allumer(["f1", "f2", "f3", "f4", "f5"], true); M.allumer(["h1", "h2", "h3"], false); son.sonnerie(6); }); dans(3, () => { mode = "gros"; reculer(); aller("fuite"); joueur.placer(...REPRISES.fuite); cadreDe = null; commencerFuite(); reprendreSouris(); }); }
let poursuite: { k: number; pause: number } | null = null; const LONG = FUITE.slice(1).map(([x, z], i) => Math.hypot(x - FUITE[i]![0], z - FUITE[i]![1]));
const surChemin = (s: number) => { for (let i = 0; i < LONG.length; i++) { if (s <= LONG[i]! || i === LONG.length - 1) { const k = s / LONG[i]!, [a, b] = FUITE[i]!, [c, d] = FUITE[i + 1]!; return [a + (c - a) * k, b + (d - b) * k] as const; } s -= LONG[i]!; } return FUITE[0]; };
function avance(): number { let best = 1e9, r = 0, s = 0; LONG.forEach((l, i) => { const [a, b] = FUITE[i]!, [c, d] = FUITE[i + 1]!, k = borne(((joueur.p.x - a) * (c - a) + (joueur.p.z - b) * (d - b)) / (l * l), 0, 1), e = Math.hypot(a + (c - a) * k - joueur.p.x, b + (d - b) * k - joueur.p.z); if (e < best) { best = e; r = s + k * l; } s += l; }); return r; }
/** Tout s'arrête devant la dernière porte : partir, ou répondre à celle qui attend. */
let seuil: { t: number } | null = null;
function arriverAuSeuil(): void { poursuite = null; seuil = { t: 0 }; son.taire(); son.jouer("sourd", { vol: .9 }); monde.ombre.partir(); monde.alarme = false; monde.allumer(["f1", "f2", "f3", "f4", "f5"], false); monde.coupure = .9; recus.delete("porte"); file = []; lu = .01; dans(1.4, () => envoyer("porte")); objectif(); }
function attendre(dt: number): void { const q = seuil!, o = monde.ombre; q.t += dt; if (q.t > 1.6 && !o.visible) { o.poser(7.1, Math.min(-63.6, joueur.p.z + 5)); son.jouer("souffle", { vol: .8, ou: o.p }); son.nappe("coeur", .35, .75); } if (o.visible) o.regarder(joueur.p); }
function commencerFuite(): void { essais++; seuil = null; objectif(); monde.violette = false; boutonUV(); monde.ouvrir("sortie", 9); monde.alarme = true; monde.fermer("dehors", 9); recus.delete("fuite"); envoyer("fuite"); expliquer("courir", 9); poursuite = { k: -6.5, pause: 1.6 }; son.nappe("traque", 1, 1.12); son.nappe("coeur", 1, 1.5); son.jouer("rugit", { vol: 1, ou: v(0, 1, -30) }); }
/** Loin derrière, elle accélère ; tout près, elle laisse une chance. À chaque nouvel essai, elle est un peu moins rapide. */
let essais = 0; const elan = (d: number) => (d > 7.5 ? 5 : d > 4 ? 3.75 : 3.2) * Math.max(.76, 1.08 - .08 * essais) * (forte() ? 1 : .55);
function fuir(dt: number): void {
  if (seuil) { attendre(dt); return; } const q = poursuite, o = monde.ombre; if (!q) return; if (Math.hypot(joueur.v.x, joueur.v.z) > 3.4) compris("courir"); const a = avance(); if (q.pause > 0) q.pause -= dt; else q.k = Math.min(Math.max(a, q.k), q.k + dt * elan(a - q.k)); if (q.k > a - .6 && q.k > 0) { const l = Math.hypot(joueur.p.x - o.p.x, joueur.p.z - o.p.z) || 1; o.p.x += (joueur.p.x - o.p.x) / l * dt * elan(0); o.p.z += (joueur.p.z - o.p.z) / l * dt * elan(0); } else { const [x, z] = q.k < 0 ? [0, -39 - q.k] as const : surChemin(q.k); o.poser(x, z); } o.sourit(true); o.regarder(joueur.p); o.marcher(q.pause > 0 ? 0 : 6); if ((suite += dt) > .42) { suite = 0; son.jouer("lourd", { vol: .9, ou: o.p, v: 1.15 }); }
  if (Math.hypot(o.p.x - joueur.p.x, o.p.z - joueur.p.z) < 1 && forte()) { poursuite = null; son.taire(); attraper("Trop tard. Cours sans t'arrêter, et ne regarde pas derrière toi."); return; }
  if (joueur.p.z < -67.4) arriverAuSeuil();
}

/* ── La fin : dans la cour, à l'aube ── */
let avatar: Avatar | null = null;
let finVue: keyof typeof fins = "sans";
/** Les fins déjà vues sur cet appareil. */
const CLE_FINS = "la-derniere-ombre-fins"; function finsVues(ajoute?: keyof typeof fins): string[] { let l: string[] = []; try { const x: unknown = JSON.parse(localStorage.getItem(CLE_FINS) ?? "[]"); if (Array.isArray(x)) l = x.filter((y) => y === "sans" || y === "avec"); if (ajoute && !l.includes(ajoute)) { l.push(ajoute); localStorage.setItem(CLE_FINS, JSON.stringify(l)); } } catch { /* pas de mémoire */ } return l; }
function finir(avec = false): void {
  finVue = avec ? "avec" : "sans"; finsVues(finVue); if (avec) son.jouer("souffle", { vol: 1 }); monde.ouvrir("dehors", 3); seuil = null;
  mode = "fin"; scene = null; lacherSouris(); arreter(); son.taire(); son.jouer("claque", { vol: .8 }); corps.add("en-scene"); $("#noir").classList.add("plein"); file = []; lu = .01; garderPartie(null); xpSite += crediter("la-derniere-ombre", ETAPES, etape, true);
  dans(2, () => {
    const M = monde, C = M.cour, o = M.ombre; M.jour = true; corps.add("jour"); aube = 0; M.alarme = false; M.lampe = false; M.lieu.groupe.visible = false; M.main.visible = false; C.groupe.visible = true; M.scene.background = new THREE.Color(0x8a93b8); M.scene.fog = new THREE.FogExp2(0x9a96ad, .017); M.encre.groupe.visible = false; for (const e of Object.values(M.ep)) e.groupe.visible = false; if (avatar) { sansOmbre(avatar); avatar.objet.visible = true; avatar.objet.position.set(COUR.x, 0, COUR.z + 4); avatar.objet.rotation.y = Math.PI; }
    $("#noir").classList.remove("plein"); let t = 0; const c = M.camera, portrait = innerHeight > innerWidth; c.fov = portrait ? 62 : 46; c.updateProjectionMatrix(); if (avec) { o.poser(COUR.x, COUR.z + 4, Math.PI); o.silhouette(true); } else { o.poser(C.fenetre.x, C.fenetre.z, Math.PI); o.objet.scale.setScalar(.8); o.objet.position.y = C.fenetre.y + .95 - o.grandeur; o.couper(C.fenetre.y + .02); } let dit = 0;
    scene = (dt) => {
      aube = t += dt; const a = avatar!; if (t < 5) { const k = doux(t / 5); a.objet.position.z = COUR.z + 4 - k * 6; a.faire(t < 4.6 ? "walk" : "idle", .3, .8); } else if (t < 9) a.objet.rotation.y = Math.PI - doux((t - 6.5) / 1.6) * Math.PI * .96; const k = doux((t - 9) / 5), P = COUR.z;
      if (avec) { o.p.set(a.objet.position.x, 0, a.objet.position.z); o.objet.rotation.y = a.objet.rotation.y; o.marcher(t < 4.6 || t > 12.6 ? 1.6 : 0); c.position.lerpVectors(v(portrait ? 2.6 : 3.4, 2.6, P - 8.6), v(portrait ? 3 : 4.4, 4.2, P - 6.4), k); c.lookAt(v(0, 1.2, P - 1).lerp(v(-2.2, .2, P - .6), k)); }
      else c.position.lerpVectors(v(portrait ? -2 : -3.4, 2.6, P - 8.6), v(portrait ? 1.2 : .4, 1.7, P - 6.6), k); if (!avec) c.lookAt(v(0, 1.2, P - 1).lerp(v(C.fenetre.x - (portrait ? .4 : 1.6), 3.7, C.fenetre.z), k)); if (!avec) o.regarder(v(0, 0, P - 2)); if (t > (avec ? 13.4 : 10)) { const b = o.objet.getObjectByName("arm-right"); if (b) { b.rotation.z = 2.6 + Math.sin(t * 2.2) * .35; } }
      const mots = fins[finVue].mots.map((m, i) => [[1, 5.2, 9.2, 13][i]!, m] as const); if (dit < mots.length && t > mots[dit]![0]) { $("#carton").textContent = mots[dit]![1]; $("#carton").classList.add("bas"); if (dit === 2) son.jouer("grave", { vol: .8 }); dit++; }
      if (t > 17.5 && scene) { scene = attente; $("#carton").textContent = ""; $("#carton").classList.remove("bas"); montrerBilan(); }
    };
    const attente = (dt: number) => { t += dt; const b = o.objet.getObjectByName("arm-right"); if (b) b.rotation.z = 2.6 + Math.sin(t * 2.2) * .35; };
  });
}
function montrerBilan(): void { const m = Math.max(1, Math.round(duree / 60)); $("#bilan .corps").innerHTML = `<div class="fil-sms"><div class="bulle moi">Je suis dehors !! Merci pour toute la nuit</div>${sms.fin.map((x) => `<div class="bulle ${x.de}">${x.t}</div>`).join("")}</div><p>Durée : ${m} min. Erreurs : ${erreurs}. L'Ombre est venue ${prises} fois.${xpSite ? ` Tu gagnes ${xpSite} XP sur Mathenlarge.` : ""}</p><h3>${fins[finVue].titre}</h3><p>${finsVues().length > 1 ? "Tu as maintenant vu les deux fins." : fins[finVue].bilan}</p><p><b>Alors, qui t'a écrit toute la nuit ?</b> Rejoue, et regarde bien sa photo de profil.</p><h3>Les solutions de cette nuit</h3><dl>${bilan(T).map((b) => `<div><dt>${b.titre}</dt><dd>${b.html}</dd></div>`).join("")}</dl>`; ouvrirPanneau("bilan"); $("#b-rejouer").focus({ preventScroll: true }); $("#bilan .feuille").scrollTop = 0; }

/* ── Commandes : clavier, souris, doigts ── */
const touches = new Set<string>(), manche = { x: 0, y: 0 }, orig = { x: 0, y: 0 }, der = { x: 0, y: 0, x0: 0, y0: 0, t: 0 }; let doigtM = -1, doigtR = -1, pris = false, sansVerrou = false, voulu = false; const bord = { x: 0 };
function arreter(): void { lacherCraie(); touches.clear(); manche.x = manche.y = bord.x = 0; doigtM = doigtR = -1; pris = false; $("#manette").classList.remove("la"); }
/** Sur ordinateur, la souris dirige le regard sans cliquer. Si le navigateur le refuse, on suit quand même ses mouvements. */
function reprendreSouris(): void {
  if (toucher() || sansVerrou || panneau || mode !== "marche" || matchMedia("(pointer: coarse)").matches) return; voulu = true; demandeA = performance.now(); if (document.pointerLockElement) return; // sinon : on la reprend dès qu'elle est rendue
  const refus = () => { if (!dejaPrise && document.hasFocus()) sansVerrou = true; }; try { const p = toile.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(refus); } catch { refus(); }
}
let dejaPrise = false, priseA = 0, demandeA = -1e9, rendue = -1e9; // instant où le jeu a rendu la souris de lui-même
function lacherSouris(): void { voulu = false; bord.x = 0; if (document.pointerLockElement) { rendue = performance.now(); document.exitPointerLock(); } }
document.addEventListener("pointerlockchange", () => {
  if (document.pointerLockElement) { dejaPrise = true; priseA = performance.now(); if (mode !== "marche" || panneau) lacherSouris(); return; }
  if (performance.now() - rendue < 1200) { if (voulu) reprendreSouris(); return; } if (voulu && mode === "marche" && !panneau) { voulu = false; pauser(true); } // Échap : le navigateur a rendu la souris
});
const vitesse = (e: PointerEvent) => (e.pointerType === "mouse" ? .0024 : .0062) * 4 ** (reglages.camera / 50 - 1), regarder = (dx: number, dy: number, k: number) => joueur.tourner(borne(dx, -160, 160) * k, borne(dy, -160, 160) * k * (reglages.inverse ? -.8 : .8));
addEventListener("keydown", (e) => {
  if (!monde || fige) return; if (e.key === "Tab" || e.ctrlKey || e.metaKey || e.altKey) return; const champ = (e.target as HTMLElement).closest("input"), bouton = (e.target as HTMLElement).closest("button, a, summary") && (e.key === "Enter" || e.key === " ");
  if (e.key === "Escape") { if (panneau === "papier") fermerPapier(); else if (panneau === "telephone") { if (vue !== "accueil" && mode !== "accueil") montrerVue("accueil"); else ranger(); } else if (mode === "gros") reculer(); else pauser(true); return; }
  if (champ || e.repeat && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Backspace"].includes(e.key)) return;
  if (panneau === "papier") { if (e.code === "KeyE" && !bouton) fermerPapier(); return; } if (panneau === "telephone") { if (e.code === "KeyT") ranger(); return; } if (panneau) return; if (mode === "gros" && epreuve === "machine" && /^[a-z]$/i.test(e.key)) { monde.ep.machine.poser(e.key.toUpperCase()); return; } if (e.code === "KeyT" && (mode === "marche" || mode === "gros")) { sortirTelephone(); return; }
  if (mode === "gros" && epreuve) { if (bouton) return; if (e.key === "Enter") { valider(); e.preventDefault(); return; } clavierEpreuve(e); return; }
  if (mode !== "marche" || bouton) return; if (e.code === "KeyE" || e.key === "Enter") { agir(); return; } if (e.code === "KeyF") { violette(); return; } if (e.code === "KeyC") { corps.remove("tactile"); prendreCraie(); return; } corps.remove("tactile"); touches.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
function clavierEpreuve(e: KeyboardEvent): void {
  const M = monde.ep, n = /^(Digit|Numpad)[0-9]$/.test(e.code) ? Number(e.code.at(-1)) : -1, g = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, h = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if (g || h || n >= 0) e.preventDefault();
  if (epreuve === "cadenas") { const q = M.cadenas; if (n >= 0) { q.ecrire(q.choisie, n); q.choisie = (q.choisie + 1) % 4; } else if (h) q.choisie = (q.choisie - h + 4) % 4; else if (g) q.tourner(q.choisie, g); } else if (epreuve === "disj" && n >= 1 && n <= 8) M.disj.basculer(n - 1); else if (epreuve === "horloge") { if (g || h) M.horloge.regler(M.horloge.minutes + g * 5 + h * 60); } else if (epreuve === "pompe") { if (g || h) M.pompe.regler(M.pompe.litres + g + h * 5); } else if (epreuve === "machine") { const q = M.machine; if (g) q.choisir(q.choisie + g); else if (e.key === "Backspace") q.poser(""); } else if (epreuve === "clavier") { if (n >= 0) M.clavier.appuyer(String(n)); else if (e.key === "Backspace") { M.clavier.effacer(); son.touche(); } }
}
addEventListener("keyup", (e) => { touches.delete(e.code); if (e.code === "KeyC") lacherCraie(); }); addEventListener("blur", arreter); addEventListener("contextmenu", (e) => { if (e.target === toile) e.preventDefault(); });
toile.addEventListener("pointerdown", (e) => {
  if (fige || panneau) return; corps.toggle("tactile", e.pointerType !== "mouse"); son.reveiller(); (document.activeElement as HTMLElement | null)?.blur();
  if (mode === "gros" && epreuve) { if (doigtR >= 0) return; try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } doigtR = e.pointerId; der.x0 = e.clientX; der.y0 = e.clientY; const x = monde.ep[epreuve], q = monde.viser(x, e.clientX, e.clientY); vise = q.o; pris = x.saisir(q.o, q.p); return; }
  if (mode !== "marche") return; if (e.pointerType === "mouse") { if (document.pointerLockElement || sansVerrou) { if (e.button === 2) prendreCraie(); else if (e.button === 0) agir(); return; } reprendreSouris(); return; }
  toile.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * .45 && doigtM < 0) { doigtM = e.pointerId; orig.x = e.clientX; orig.y = e.clientY; const m = $("#manette"); m.classList.add("la"); m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; $("#manette i").style.transform = ""; } else if (doigtR < 0) { doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; }
});
let vise: THREE.Object3D | null = null;
addEventListener("pointermove", (e) => {
  if (fige) return; if (mode === "gros" && epreuve) { if (e.pointerId === doigtR && pris) monde.ep[epreuve].tirer(monde.viser(monde.ep[epreuve], e.clientX, e.clientY).p); return; } if (mode !== "marche" || panneau) return;
  if (e.pointerType === "mouse") { if (document.pointerLockElement) { if (performance.now() - priseA > 150) regarder(e.movementX, e.movementY, vitesse(e)); } else if (sansVerrou || performance.now() - demandeA > 700) { regarder(e.movementX, e.movementY, vitesse(e) * 1.5); const k = e.clientX / innerWidth; bord.x = k < .1 ? (k - .1) * 10 : k > .9 ? (k - .9) * 10 : 0; } return; }
  if (e.pointerId === doigtR) { regarder(e.clientX - der.x, e.clientY - der.y, vitesse(e)); der.x = e.clientX; der.y = e.clientY; } else if (e.pointerId === doigtM) { const x = e.clientX - orig.x, y = e.clientY - orig.y, n = Math.hypot(x, y), k = Math.min(1, 52 / (n || 1)); manche.x = x * k / 52; manche.y = y * k / 52; $("#manette i").style.transform = `translate(${x * k}px,${y * k}px)`; }
});
for (const n of ["pointerup", "pointercancel"] as const) addEventListener(n, (e) => { if (e.pointerType === "mouse") lacherCraie(); if (e.pointerId === doigtR) { doigtR = -1; if (mode === "gros" && epreuve) { const x = monde.ep[epreuve]; if (pris) x.lacher(); pris = false; if (n === "pointerup" && vise && Math.hypot(e.clientX - der.x0, e.clientY - der.y0) < 12) x.toucher(vise, monde.viser(x, e.clientX, e.clientY).p); vise = null; } } if (e.pointerId === doigtM) { doigtM = -1; manche.x = manche.y = 0; $("#manette").classList.remove("la"); } });
document.addEventListener("pointerleave", () => (bord.x = 0));
{ // « Barrer » : un appui barre un casier ; le doigt gardé dessus les barre tous au passage
  const b = $("#b-craie"); b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } prendreCraie(); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"] as const) b.addEventListener(n, lacherCraie); b.addEventListener("contextmenu", (e) => e.preventDefault()); b.addEventListener("click", (e) => { if (!e.detail) { prendreCraie(); lacherCraie(); } });
}
$("#invite").addEventListener("click", agir); $("#b-uv").addEventListener("click", (e) => { violette(); (e.currentTarget as HTMLElement).blur(); }); $("#b-papier").addEventListener("click", fermerPapier); $("#b-telephone").addEventListener("click", () => sortirTelephone()); $("#b-ranger").addEventListener("click", ranger); $("#b-retour").addEventListener("click", () => { son.clic(); montrerVue("accueil"); }); $("#telephone").addEventListener("pointerdown", (e) => { if (e.target === e.currentTarget) ranger(); else if ((e.target as HTMLElement).closest("button, a, label")) monde.main.taper(); });

/* ── Le téléphone : l'élève le tient en main, et l'on se sert de sa vraie page. Tant qu'il est ouvert, le jeu attend. ── */
type Vue = "accueil" | "messages" | "papiers" | "plan" | "brouillon" | "aide" | "reglages" | "quitter"; let vue: Vue = "accueil"; const nonLus = { messages: 0, papiers: 0 }, ecran = $("#telephone .ecran"), brouillon = new Brouillon($<HTMLCanvasElement>("#brouillon"), () => sauver());
$("#b-annuler").addEventListener("click", () => { son.clic(); brouillon.annuler(); }); $("#b-jeter").addEventListener("click", () => { son.papier(); brouillon.jeter(); });
function signaler(n: "messages" | "papiers"): void { nonLus[n]++; pastilles(); }
function pastilles(): void { for (const n of ["messages", "papiers"] as const) { const e = $(`[data-app=${n}] em`); e.hidden = !nonLus[n]; e.textContent = String(nonLus[n]); } $("#pastille").hidden = !(nonLus.messages + nonLus.papiers); }
function sortirTelephone(o: Vue = "accueil", muet = false): void {
  if (panneau || mode === "fin") return; lacherSouris(); arreter(); compris("telephone"); photographier(); const h = heure(T.horloge.maintenant, ":"); $("#tel-heure").textContent = $("#tel-grande").textContent = h; $("#tel-objectif").textContent = objectifs[etape]; $<HTMLImageElement>("#tel-lina").src = monde.portraitLina; $("#tel-statut").textContent = statuts[etape]; ($("#telephone .fond") as HTMLElement).style.backgroundImage = `url(${monde.fondEcran})`; $("[data-app=lampe]").hidden = !uvPossible() || mode === "gros"; $("#b-nouveau").textContent = "Recommencer"; ecran.classList.toggle("seul", mode === "accueil");
  ouvrirPanneau("telephone"); $("#telephone").hidden = false; montrerVue(o); if (muet) son.pause(true); else son.clic(); ecran.classList.add("arrive"); setTimeout(() => ecran.classList.remove("arrive"), 700);
}
function ranger(): void { ouvrirPanneau(null); son.pause(false); son.clic(); if (mode === "accueil") $("#b-reglages-accueil").focus({ preventScroll: true }); else reprendreSouris(); }
function montrerVue(o: Vue): void {
  vue = o; for (const x of document.querySelectorAll<HTMLElement>("#telephone .vue")) x.hidden = x.dataset.vue !== o; ecran.classList.toggle("app", o !== "accueil"); const z = $(`[data-vue=${o}] .corps, [data-vue=${o}]`).querySelector<HTMLElement>(".corps") ?? $(`[data-vue=${o}]`), mot = (t: string) => { const p = document.createElement("p"); p.textContent = t; z.append(p); }; if (o === "messages" || o === "papiers") { nonLus[o] = 0; pastilles(); }
  if (o === "papiers") { z.replaceChildren(); if (!trouves.length) mot("Rien pour l'instant. Les papiers que tu prends en photo arrivent ici."); for (const n of [...trouves].reverse()) { const p = papier(n, T), d = document.createElement("div"); d.className = `fiche ${p.genre ?? ""}`; d.innerHTML = `<h3>${p.titre}</h3>${p.html}`; const i = d.querySelector("img"); if (i) i.src = monde.imagePhoto; z.append(d); } }
  if (o === "messages") { z.replaceChildren(); if (!journal.length) mot("Aucun message."); for (const m of journal) { const d = document.createElement("div"); d.className = `bulle ${m.de}`; if (m.photo && cliche) { const i = new Image(); i.src = cliche; i.alt = "Une photo de toi, de dos, prise à l'instant. Quelqu'un se tient à côté de toi."; d.classList.add("cliche"); d.append(i); } else d.textContent = m.t; z.append(d); } }
  if (o === "brouillon") brouillon.ouvrir();
  if (o === "plan") z.innerHTML = dessinerPlan({ debout: !ecran.classList.contains("couche"), x: joueur.p.x, z: joueur.p.z, cap: joueur.cap, etape, trouves });
  if (o === "aide") {
    z.replaceChildren(); const p = document.createElement("p"); p.innerHTML = `<b>Ce que tu dois faire :</b> ${objectifs[etape]}.`.replace(/([!?.])\.$/, "$1"); z.append(p); const l = (indices as Partial<Record<Etape, readonly string[]>>)[etape], k = donnes[etape] ?? 0;
    if (!l) mot(etape === "retour" ? "Avance vers la porte du CDI, tout droit. Garde les yeux devant toi." : seuil ? "La porte est devant toi : tu peux partir. Ou te retourner, et répondre." : "Cours dans le passage jusqu'à la lumière verte. Ne t'arrête pas."); else { l.slice(0, k).forEach((t) => { const d = document.createElement("div"); d.className = "bulle lina"; d.textContent = t; z.append(d); }); if (k < l.length) { const b = document.createElement("button"); b.type = "button"; b.className = "plein"; b.textContent = k ? "Demander un autre indice" : "Demander un indice à Lina"; b.addEventListener("click", () => { donnes[etape] = k + 1; son.vibre(); sauver(); montrerVue("aide"); }); z.append(b); } }
    z.insertAdjacentHTML("beforeend", `<h3>Commandes</h3>${toucher() ? "<dl><div><dt>Pouce gauche</dt><dd>marcher, à fond pour courir</dd></div><div><dt>Pouce droit</dt><dd>regarder autour de toi</dd></div></dl>" : avecTouches(`<dl><div><dt><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches</dt><dd>marcher</dd></div><div><dt>Souris</dt><dd>regarder</dd></div><div><dt><kbd>Maj</kbd></dt><dd>courir</dd></div><div><dt><kbd>E</kbd> ou clic</dt><dd>agir</dd></div><div><dt><kbd>T</kbd> ou <kbd>Échap</kbd></dt><dd>téléphone et pause</dd></div>${uvPossible() ? "<div><dt><kbd>F</kbd></dt><dd>lampe violette</dd></div>" : ""}</dl>`)}`);
  }
  if (o === "reglages") appliquer(); z.scrollTop = o === "messages" ? z.scrollHeight : 0; ecran.focus({ preventScroll: true });
}
for (const b of document.querySelectorAll<HTMLElement>("[data-app]")) b.addEventListener("click", () => { son.clic(); if (b.dataset.app === "lampe") { ranger(); violette(); } else montrerVue(b.dataset.app as Vue); });
/** La page du téléphone suit le modèle 3D pendant qu'il bouge, puis se cale au pixel. */
let tailleTel = ""; function placerTelephone(p: Pose | null): void { const z = $("#telephone"); if (!p) { if (!z.hidden && panneau !== "telephone") z.hidden = true; return; } ecran.style.transform = p.matrice; const t = `${p.l}×${p.h}`; if (t !== tailleTel) { tailleTel = t; ecran.style.width = `${p.l}px`; ecran.style.height = `${p.h}px`; ecran.style.fontSize = `${p.l > p.h ? 15 : borne(p.l / 22, 13.5, 19)}px`; ecran.classList.toggle("couche", p.l > p.h); } }

/* ── Panneaux, pause, réglages ── */
function ouvrirPanneau(p: Panneau | null): void { panneau = p; for (const n of ["bilan", "panne", "papier"]) $(`#${n}`).hidden = n !== p; for (const n of ["#hud", "#accueil"]) $(n).inert = p !== null; corps.toggle("tel", p === "telephone"); corps.toggle("lit", p === "papier" || p === "bilan"); $("#telephone").inert = p !== "telephone"; if (monde) monde.main.ouvert = p === "telephone"; if (p) { arreter(); if (document.pointerLockElement) lacherSouris(); } }
/** Mettre en pause, c'est sortir son téléphone. */
function pauser(oui: boolean): void { if (!oui) { if (panneau === "telephone") ranger(); return; } if (panneau || mode === "accueil" || mode === "fin") return; sortirTelephone("accueil", true); }
const curseurs = ["lumiere", "ambiance", "bruitages", "camera"] as const, choix: Record<string, [string, unknown][]> = { peur: [["forte", "forte"], ["douce", "douce"]], inverse: [["non", false], ["oui", true]], lent: [["non", false], ["oui", true]], reduit: [["non", false], ["oui", true]], image: [["auto", "auto"], ["fine", "fine"], ["legere", "legere"]] };
function appliquer(): void {
  garderReglages(reglages); son.regler(reglages.ambiance, reglages.bruitages); son.doux = !forte(); corps.toggle("reduit", reglages.reduit); if (monde) { monde.calme = joueur.calme = monde.main.calme = monde.craie.calme = reglages.reduit; monde.luminosite = 2 ** ((reglages.lumiere - 50) / 28); monde.qualite(reglages.image); if (monde.effets) { monde.effets.calme = reglages.reduit; monde.effets.douce = !forte(); } if (monde.ombre) monde.ombre.calme = reglages.reduit; }
  for (const n of curseurs) { const i = $<HTMLInputElement>(`#r-${n}`); i.value = String(reglages[n]); i.style.setProperty("--p", `${reglages[n]}%`); i.nextElementSibling!.textContent = `${reglages[n]} %`; } for (const [n, l] of Object.entries(choix)) for (const i of document.querySelectorAll<HTMLInputElement>(`[name=r-${n}]`)) i.checked = l.find(([, x]) => x === (reglages as unknown as Record<string, unknown>)[n])?.[0] === i.value;
}
for (const [n, l] of Object.entries(choix)) for (const i of document.querySelectorAll<HTMLInputElement>(`[name=r-${n}]`)) i.addEventListener("change", () => { Object.assign(reglages, { [n]: l.find(([val]) => val === i.value)![1] }); appliquer(); });
for (const n of curseurs) $(`#r-${n}`).addEventListener("input", (e) => { reglages[n] = Number((e.target as HTMLInputElement).value); appliquer(); });
$("#r-bruitages").addEventListener("change", () => { son.demarrer(); son.jouer("bois"); }); $("#r-ambiance").addEventListener("pointerdown", () => son.demarrer());
$("#b-reglages-accueil").addEventListener("click", () => sortirTelephone("reglages")); $("#b-defaut").addEventListener("click", () => { Object.assign(reglages, defaut(), { avatar: reglages.avatar }); appliquer(); });
const plein = $("#b-plein"); plein.hidden = !document.fullscreenEnabled; const direPlein = () => (plein.textContent = document.fullscreenElement ? "Quitter le plein écran" : "Plein écran"); plein.addEventListener("click", () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => (plein.hidden = true))); document.addEventListener("fullscreenchange", direPlein); direPlein();
$("#b-reprendre").addEventListener("click", ranger); document.addEventListener("visibilitychange", () => { if (document.hidden) { pauser(true); son.pause(true); } else if (panneau !== "telephone" && panneau !== "panne") son.pause(false); });

/* ── Lancer, reprendre, recommencer ── */
function lancer(f: () => void): void { son.demarrer(); son.reveiller(); $("#noir").classList.add("plein"); ouvrirPanneau(null); $("#accueil").inert = true; setTimeout(() => { monde.main.k = 0; $("#telephone").hidden = true; corps.remove("a-l-accueil", "en-gros", "en-scene", "danger", "bas", "jour"); $("#accueil").hidden = true; $("#hud").hidden = false; ouvrirPanneau(null); reposer(); f(); mode = "marche"; reprendreSouris(); expliquer("bouger", 25); setTimeout(() => $("#noir").classList.remove("plein"), 250); }, 650); }
function reposer(): void { const M = monde, c = M.camera; agenda = []; file = []; lu = frappe = 0; annonce = false; aide = ""; scene = null; epreuve = null; but = null; monde.cible = null; cadreDe = null; charge = null; poursuite = null; approches = 0; bruit = 0; regardeDessin = 0; saisie = aube = 0; pouls.lacher(); for (const n of ["#sms", "#tuto", "#retour", "#rappel", "#barre", "#invite", "#b-craie"]) $(n).hidden = true; $("#carton").textContent = ""; $("#carton").classList.remove("bas"); M.lieu.groupe.visible = true; M.main.visible = true; M.cour.groupe.visible = false; M.scene.background = new THREE.Color(0x020304); M.scene.fog = new THREE.FogExp2(0x040708, .062); M.ombre.objet.scale.setScalar(1); M.ombre.couper(null); M.ombre.silhouette(false); piste = null; seuil = null; calculatrice.fermer(); if (avatar) avatar.objet.visible = false; c.fov = 66; c.updateProjectionMatrix(); joueur.distance = joueur.regarde = 0; }
function nouvelle(): void { essais = 0; nonLus.messages = nonLus.papiers = 0; pastilles(); T = tirer(); etape = "classe"; trouves = []; journal = []; recus = new Set(); donnes = {}; faits = new Set(); erreurs = prises = duree = 0; barres = []; cliche = ""; brouillon.reprendre([]); poserEtat(); sauver(); }
interface Partie { etape: Etape; tirage: Tirage; trouves: NomPapier[]; journal: Sms[]; recus: string[]; donnes: typeof donnes; faits: string[]; erreurs: number; prises: number; duree: number; barres?: unknown; cliche?: unknown; brouillon?: unknown }
function partieGardee(): Partie | null { const p = lirePartie() as unknown as Partie & { v: number }; if (p.v !== 1 || !ETAPES.includes(p.etape) || ![p.trouves, p.journal, p.recus, p.faits].every(Array.isArray)) return null; const t = rajeunir(p.tirage); return t ? { ...p, tirage: t } : null; }
function reprendre(p: Partie): void { T = p.tirage; etape = p.etape; xpSite += crediter("la-derniere-ombre", ETAPES, etape); trouves = p.trouves.filter((n) => { try { return !!papier(n, T).html; } catch { return false; } }); journal = p.journal.filter((m) => m && typeof m.t === "string"); recus = new Set(p.recus); faits = new Set(p.faits); donnes = p.donnes && typeof p.donnes === "object" ? p.donnes : {}; erreurs = Number(p.erreurs) || 0; prises = Number(p.prises) || 0; duree = Number(p.duree) || 0; barres = Array.isArray(p.barres) ? [...new Set(p.barres.filter((n) => Number.isInteger(n) && n >= 0 && n < 36) as number[])] : []; cliche = typeof p.cliche === "string" && p.cliche.startsWith("data:image/jpeg;base64,") ? p.cliche : ""; brouillon.reprendre(traitsValides(p.brouillon)); if (trouves.some((n) => n.startsWith("note"))) faits.add("craie"); poserEtat(); }
$("#b-nouveau").addEventListener("click", (e) => { const b = e.currentTarget as HTMLElement; if (b.textContent === "Recommencer") b.textContent = "Tout recommencer ? Appuie encore"; else { son.pause(false); lancer(nouvelle); } }); for (const b of ["#b-rejouer", "#b-neuve"]) $(b).addEventListener("click", () => lancer(nouvelle)); $("#b-recharger").addEventListener("click", () => location.reload());
$("#b-jouer").addEventListener("click", () => { const p = partieGardee(); lancer(p ? () => reprendre(p) : nouvelle); });
let demande = 0; async function choisir(i: number): Promise<void> { const n = ++demande, k = (i % AVATARS.length + AVATARS.length) % AVATARS.length, a = await monde.avatarPour(AVATARS[k]!); if (n !== demande) return; if (avatar) avatar.objet.removeFromParent(); avatar = a; monde.main.habiller(k); aPhotographier = true; monde.scene.add(a.objet); a.objet.position.set(.75, 0, 2.7); a.objet.rotation.y = .25; a.objet.visible = mode === "accueil"; reglages.avatar = k; garderReglages(reglages); }
new ResizeObserver(() => recadrer()).observe($("#fil"));
$("#b-avant").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar - 1); }); $("#b-apres").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar + 1); });

/* ── L'image, encore et encore ── */
/** Ce que l'image doit raconter en ce moment (voir presence.ts et monde/effets.ts). */
let saisie = 0, aube = 0, avecEffets = false; const pouls = new Pouls(son);
function ambiance(dt: number): void {
  const E = monde.effets; if (!E) return; if (E.marche !== avecEffets) corps.toggle("effets", avecEffets = E.marche); if (!avecEffets) return;
  sentir(E, monde, pouls, dt, { mode, lisible: mode === "gros" || panneau !== null && mode !== "accueil" || regardeDessin > 0, bruit: mode === "gros" ? 0 : bruit, ecrit: frappe > 0 && !file.length, poursuite: mode === "marche" && (!!poursuite || !!charge), vitesse: Math.hypot(joueur.v.x, joueur.v.z), capture: saisie, fin: aube });
}
let temps = 0, avant = 0; const cible = v(0, 0, 0);
function accueil(dt: number): void { // l'élève éclairé dans le couloir ; au fond, deux yeux se rapprochent
  temps += dt; const c = monde.camera, o = monde.ombre, portrait = innerWidth <= 700; c.fov = portrait ? 75 : 50; c.updateProjectionMatrix(); c.position.set(portrait ? .5 : -.35, 1.5, portrait ? 5.2 : 6.2); c.lookAt(portrait ? .3 : -.6, portrait ? -2.2 : 1.3, -4); const n = Math.floor(temps / 7), z = -17 + Math.min(4, n) * 4.2; if (!o.visible || Math.abs(o.p.z - z) > .1) { if (o.visible) monde.coupure = .3; o.poser(-.75, z, 0); } o.regarder(c.position); monde.main.visible = false; if (avatar) { avatar.bouger(dt); avatar.objet.rotation.y = .2 + Math.sin(temps * .3) * .1; }
}
function avancer(dt: number): void {
  const M = monde, c = M.camera, t = (...k: string[]) => k.some((x) => touches.has(x)); if (mode !== "accueil") photographier(); M.marche = mode === "marche" && !panneau ? Math.hypot(joueur.v.x, joueur.v.z) : 0; if (mode === "accueil") { accueil(dt); ambiance(dt); M.image(dt); return; }
  if (panneau === "papier" || panneau === "telephone") { ambiance(dt); M.image(dt); return; } horloge(dt); messages(dt); if (mode !== "fin") duree += dt; if (retourT > 0 && (retourT -= dt) <= 0) { $("#retour").hidden = true; recadrer(); } if (aideT > 0 && (aideT -= dt) <= 0) compris(aide); avatar?.bouger(dt);
  if (scene) scene(dt);
  else if (mode === "gros" || (mode === "scene" && but)) { if (but && cadreDe) { cadreDe.t = Math.min(1, cadreDe.t + dt * 1.7); const k = 1 - Math.pow(1 - (cadreDe.t < 1 ? doux(cadreDe.t) : 1), 1); if (cadreDe.t < 1) { c.position.lerpVectors(cadreDe.p, but.p, k); c.quaternion.slerpQuaternions(cadreDe.q, but.q, k); c.fov = cadreDe.fov + (but.fov - cadreDe.fov) * k; } else { const e = Math.min(1, dt * 8); c.position.lerp(but.p, e); c.quaternion.slerp(but.q, e); c.fov += (but.fov - c.fov) * e; } c.updateProjectionMatrix(); } M.main.visible = false; }
  else if (mode === "marche") {
    if (bord.x && !document.pointerLockElement) joueur.tourner(bord.x * dt * 2.4, 0); const lx = (t("ArrowRight") ? 1 : 0) - (t("ArrowLeft") ? 1 : 0); if (lx) joueur.tourner(lx * dt * 1.9, 0); const n = Math.hypot(manche.x, manche.y), course = t("ShiftLeft", "ShiftRight") || n > .96;
    joueur.bouger(dt, borne((t("KeyD") ? 1 : 0) - (t("KeyA") ? 1 : 0) + manche.x, -1, 1), borne((t("KeyW", "ArrowUp") ? 1 : 0) - (t("KeyS", "ArrowDown") ? 1 : 0) - manche.y, -1, 1), course); joueur.camera(c, dt); if (c.fov !== 66 && !cadreDe) { c.fov = 66; c.updateProjectionMatrix(); }
    if (cadreDe) { cadreDe.t = Math.min(1, cadreDe.t + dt * 2.6); const k = doux(cadreDe.t), p = c.position.clone(), q = c.quaternion.clone(); c.position.lerpVectors(cadreDe.p, p, k); c.quaternion.slerpQuaternions(cadreDe.q, q, k); c.fov = cadreDe.fov + (66 - cadreDe.fov) * k; c.updateProjectionMatrix(); if (cadreDe.t >= 1) cadreDe = null; } M.main.visible = true;
    c.updateMatrixWorld(); if (joueur.distance > 2.5 && joueur.regarde > 1) compris("bouger"); lieux(); surveiller(dt); traquer(dt); charger(dt); chercher(dt); if (mode === "marche") roder(dt); if (mode === "marche" && etape === "retour") suivre(dt); if (mode === "marche" && etape === "fuite") fuir(dt);
  }
  craie(dt); const p = proche(), i = $("#invite"); if (p) { i.lastElementChild!.textContent = p.texte; if (i.hidden) i.hidden = false; expliquer("agir"); } else if (!i.hidden) i.hidden = true; ambiance(dt); M.image(dt);
}
/** Ce qui se déclenche en marchant. */
function lieux(): void {
  const p = joueur.p, ici = ou(p.x, p.z), b = monde.lieu.bascule; if (ici === "hall" && !dansChamp(b.position.x, b.position.z)) b.rotation.y = Math.atan2(p.x - 1.2, p.z + 31.8);
  if (etape === "cdi" && ici === "cdi" && p.x > 9.8 && !faits.has("_claque")) { faits.add("_claque"); monde.fermer("cdi", 9); son.jouer("claque", { vol: 1, ou: v(7.2, 1, -31.3) }); joueur.secouer(.8); traque.actif = true; traque.t = -8; traque.vu = 0; placerLoin(); son.nappe("traque", .45); dans(2, () => envoyer("claque")); }
}
function boucle(maintenant: number): void { requestAnimationFrame(boucle); const dt = borne((maintenant - avant) / 1000 || .016, .001, .1); avant = maintenant; if (fige) return; if (panneau === "panne") return; avancer(dt); }

async function demarrer(): Promise<void> {
  const b = $<HTMLButtonElement>("#b-jouer");
  try {
    const M = new Modeles(); await Promise.all([M.charger((k) => (b.textContent = `Chargement… ${Math.round(k * 90)} %`)), ...["400 40px 'Special Elite'", "400 40px 'Caveat Brush'", "400 40px 'Archivo Black'", "500 40px Rubik", "700 40px Rubik", "400 40px 'Rubik Dirt'"].map((f) => document.fonts.load(f, "AÉ1").catch(() => []))]);
    monde = new Monde(toile, M); monde.surTelephone = placerTelephone; await monde.preparer(); son.camera = monde.camera; joueur = new Joueur(monde.lieu.solides); joueur.quand.pas = (c) => son.pas(c); T = tirer(); monde.installer(T, false); monde.allumer(["c1", "c2", "c4", "h1", "h2", "h3", "f1", "f2", "f3", "f4", "f5", "classe"], false, true); monde.allumer(["c3"], true, true); await choisir(reglages.avatar); appliquer(); monde.chauffer();
    toile.addEventListener("webglcontextlost", (e) => { e.preventDefault(); son.pause(true); ouvrirPanneau("panne"); $("#b-recharger").focus(); }); addEventListener("resize", () => { monde.taille(); recadrer(); if (vue === "brouillon" && panneau === "telephone") setTimeout(() => brouillon.ouvrir(), 60); }); requestAnimationFrame(boucle);
    b.disabled = $<HTMLButtonElement>("#b-reglages-accueil").disabled = false; sonDesLAccueil(() => son.demarrer()); const p = partieGardee(); if (p) xpSite += crediter("la-derniere-ombre", ETAPES, p.etape); b.textContent = p ? "Reprendre" : "Entrer"; $("#b-neuve").hidden = !p; $("#noir").classList.remove("plein"); b.focus({ preventScroll: true });
    if (__ESSAI__ || __BANC__) { const outils = { THREE, points, monde, joueur, son, avancer, touches, manche, etat: () => ({ mode, etape, epreuve, bruit, erreurs, prises, trouves, T, panneau, guet: !!guet, piste, seuil, traque, agenda: agenda.length, file: file.length }), aller, poser: (e: Etape) => { reposer(); etape = e; faits = new Set(rang(e) > rang("labo") ? ["lampe"] : []); poserEtat(); mode = "marche"; }, agir, numeros: () => CASIERS, proche: () => proche()?.texte, approcher, reculer, valider, lirePapier, fermerPapier, attraper, finir, montrerBilan, violette, sortirTelephone, montrerVue, ranger, pauser, prendreCraie, lacherCraie, barres: () => barres, brouillon, ecrire, frayeurDessin, cliche: () => cliche, figer: () => { fige = true; }, dire, rater, vider: () => { file = []; lu = .01; }, trouver: (l: NomPapier[]) => { trouves.push(...l); }, reglages, appliquer, dans, guetter, effacer, reposer, forte, reussirMessage, reussirSortie, mode: (m: Mode) => { mode = m; }, ambiance, recadrer }; (window as unknown as { __jeu: unknown }).__jeu = outils; if (__BANC__) banc(outils); }
  } catch (e) { console.error(e); b.textContent = "La 3D n'a pas pu démarrer"; $("#noir").classList.remove("plein"); }
}
histoires(); void demarrer();
