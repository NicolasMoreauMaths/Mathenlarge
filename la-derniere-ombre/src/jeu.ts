import * as THREE from "three";
import { Ardoise } from "./ardoise.ts";
import { CARREAU, ENIGMES, GRILLE_MAX, LABO_MAX, LABO_MIN, PAS_GRILLE, PAS_LABO, PAS_LAPIN, arrondi, caler, court, diagnostic, fr, image, ombre, pasDe, tirer, verdict } from "./maths.ts";
import type { Enigme, Figure } from "./maths.ts";
import { charger as chargerReglages, defaut, garder as garderReglages, garderPartie, lirePartie } from "./reglages.ts";
import { ECRAN, ETOILES, GRILLE_X, LABO, REGLE, ROUE, SORTIE, VITRE, Z } from "./plan.ts";
import { AVATARS, Modeles } from "./monde/modeles.ts";
import { Monde } from "./monde/monde.ts";
import { borne, doux, etiquette, trait, v } from "./monde/outils.ts";
import { Joueur } from "./joueur.ts";
import { Son } from "./son.ts";
import { croquis, lina, nouveau, objectifs, redaction, retour } from "./textes.ts";
import type { Etape } from "./textes.ts";

declare const __ESSAI__: boolean;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const toile = $<HTMLCanvasElement>("#toile"), corps = document.body.classList;

/* ── Réglages gardés d'une fois à l'autre ── */
const reglages = chargerReglages(); let calme = reglages.reduit; const garder = () => garderReglages(reglages);

type Mode = "accueil" | "marche" | "lapin" | "labo" | "roue" | "scene" | "fin";
const son = new Son(); son.regler(reglages.ambiance, reglages.bruitages); const ardoise = new Ardoise(() => son.clic(), () => son.etoile());
let monde: Monde, joueur: Joueur, mode: Mode = "accueil", etape: Etape = "avancer", pause = false, scene: ((dt: number) => void) | null = null;
const F = {} as Record<Enigme, Figure>, essais: Record<Enigme, number> = { lapin: 0, labo: 0, grille: 0 }, reglage = { am: 0, ab: 0, h: 0, sens: 0, tenu: 0, bouton: 0, glisse: false };
let etoiles = 0, chatLibre = false, camDe = { p: v(0, 0, 0), q: new THREE.Quaternion(), t: 1 }, dites = new Set<string>(), mesures = new Set<string>(), mesures2 = new Set<string>();

/* ── Le temps du jeu : il s'arrête avec la pause, et une nouvelle partie l'efface ── */
let rendezvous: { t: number; f: () => void }[] = [];
const dans = (t: number, f: () => void) => void rendezvous.push({ t, f });
function horloge(dt: number): void { for (const r of rendezvous) r.t -= dt; const prets = rendezvous.filter((r) => r.t <= 0); if (prets.length) { rendezvous = rendezvous.filter((r) => r.t > 0); for (const r of prets) r.f(); } if (parole > 0 && (parole -= dt) <= 0) suite(); }

/* ── Lina, au talkie-walkie ── */
let parole = 0; const file: string[] = [], journal: string[] = [];
function dire(textes: readonly string[], coupe = true): void { if (coupe) taire(); file.push(...textes); if (parole <= 0) suite(); }
function unefois(cle: keyof typeof lina): void { if (!dites.has(cle)) { dites.add(cle); dire(lina[cle]); } }
/** Ce que Lina n'a pas eu le temps de dire reste lisible dans la pause. */
function taire(): void { for (const t of file) noterLina(t); file.length = 0; parole = 0; $("#talkie").hidden = true; }
function noterLina(t: string): void { const i = journal.indexOf(t); if (i >= 0) journal.splice(i, 1); journal.push(t); if (journal.length > 8) journal.shift(); }
function suite(): void { const t = file.shift(); parole = 0; $("#talkie").hidden = !t; if (!t) return; son.talkie(); noterLina(t); $("#talkie p").textContent = t; parole = (2 + t.length * .056) * (reglages.lent ? 1.9 : 1); }
function objectif(e: Etape): void { etape = e; $("#objectif-texte").textContent = objectifs[e]; sauver(); }
function passer(m: Mode): void {
  mode = m; arreter(); const r = m === "lapin" || m === "labo" || m === "roue"; monde.labo.coupe(m === "labo"); corps.toggle("en-scene", m === "scene" || m === "fin"); corps.toggle("en-reglage", r); $("#commandes").hidden = !r; $("#invite").hidden = true; camDe = { p: monde.camera.position.clone(), q: monde.camera.quaternion.clone(), t: 0 };
  if (r) { const [a, b, c] = { lapin: ["Vers la porte", "Vers la lampe", "Allumer la lampe"], labo: ["Vers le trou", "Loin du trou", "Prendre la photo"], roue: ["Baisser", "Lever", "Bloquer la grille"] }[m]; $("#b-moins span").textContent = a!; $("#b-plus span").textContent = b!; $("#b-valider span").textContent = c!; }
}

/* ── Partie ── */
const compterEtoiles = () => { etoiles = monde.lieu.etoiles.filter((e) => !e.visible).length; $("#etoiles b").textContent = `${etoiles}/${ETOILES.length}`; };
/** Remet tout le collège en place, avec les figures de F. */
function preparer(): void {
  taire(); rendezvous = []; scene = null; journal.length = 0; dites = new Set(); mesures = new Set(); mesures2 = new Set(); chatLibre = false; gronde = 0; monde.effacer(); monde.oublierPassage(); monde.obscurite = 0; monde.ouvrirS = 0; monde.soleil(0); monde.installerLapin(F.lapin); monde.installerLabo(F.labo); monde.installerChat(F.grille); monde.marcheChat(false); monde.chat.getObjectByName("badge")?.removeFromParent(); monde.leverGrille(0); if (monde.troisieme) monde.troisieme.objet.visible = false;
  reglage.am = caler(F.lapin.AB / 2, PAS_LAPIN); if (Math.abs(reglage.am - F.lapin.AM) < .5) reglage.am = arrondi(F.lapin.AM + 1, 1); monde.placerLapin(reglage.am); reglage.ab = departLabo(); monde.labo.placer(reglage.ab); reglage.h = 0; monde.lieu.secours.g.visible = false; monde.lieu.secours.s.y0 = -99; monde.lieu.secours.s.y1 = -98.9; joueur.reprise = joueur.chutes = joueur.distance = joueur.sauts = 0; son.gronder(0); son.fond(1); $("#b-fermer-ecran").hidden = true; corps.remove("en-ecran");
  $("#b-ardoise").hidden = true; ardoise.commencer("lapin"); ardoise.ouvrir(false); $("#hud").hidden = false; ouvrirPanneau(null);
}
const departLabo = () => (Math.abs(1.7 - F.labo.AB) < .5 ? arrondi(F.labo.AB + 1, 1) : 1.7);
function nouvelle(): void {
  for (const e of ENIGMES) { F[e] = tirer(e, F[e]); essais[e] = 0; } preparer(); monde.lieu.etoiles.forEach((e) => (e.visible = true)); compterEtoiles(); joueur.placer(0, 4.6); objectif("avancer"); passer("marche"); camDe.t = 1; dans(.9, () => { if (etape === "avancer") dire(lina.debut); });
}

/* ── La partie est gardée à chaque étape : si la sonnerie coupe le jeu, on reprend au même endroit ── */
function sauver(): void { if (mode !== "accueil") garderPartie({ v: 2, etape, F, essais, etoiles: monde.lieu.etoiles.map((e) => !e.visible) }); }
interface Partie { v: 2; etape: Etape; F: Record<Enigme, Figure>; essais: Record<Enigme, number>; etoiles: boolean[] }
function partieGardee(): Partie | null {
  const p = lirePartie() as unknown as Partie, n = (x: unknown) => typeof x === "number" && Number.isFinite(x) && x >= 0;
  return p.v === 2 && p.etape in objectifs && p.etape !== "avancer" && Array.isArray(p.etoiles) && ENIGMES.every((e) => n(p.essais?.[e]) && ["AB", "AM", "MN", "BC"].every((k) => n(p.F?.[e]?.[k as keyof Figure]) && p.F[e][k as keyof Figure] > 0)) ? p : null;
}
function reprendre(p: Partie): void {
  for (const e of ENIGMES) { F[e] = p.F[e]; essais[e] = p.essais[e]; } preparer(); monde.lieu.etoiles.forEach((e, i) => (e.visible = !p.etoiles[i])); compterEtoiles();
  const e = p.etape, rang = Object.keys(objectifs).indexOf(e), apres = (x: Etape) => rang >= Object.keys(objectifs).indexOf(x); for (const k of ["debut", "passage", "ombre", "hall"]) dites.add(k); if (apres("trou")) monde.ouvrir1 = true; if (apres("salle")) monde.labo.porteOuverte();
  if (e === "lapin") { for (const m of ["AB", "MN", "BC"]) mesures.add(m); noterLongueurs("lapin"); tracerMesures(); }
  if (apres("mesurer2")) { ardoise.commencer("labo"); if (e === "labo") { for (const m of ["AM", "BC", "MN"]) mesures2.add(m); noterLongueurs("labo"); tracerLabo(); } else if (e === "mesurer2") monde.labo.curieux = true; }
  if (apres("salle")) { ardoise.commencer("grille"); dites.add("salle"); if (e === "regle" || e === "grille") noterEcran(); if (e === "grille") { ardoise.noter({ BC: `${court(F.grille.BC)} m` }); marquerRegle(); } if (e === "sortie") { liberer(); monde.chat.position.set(1.6, 0, Z.salle - 3); } }
  $("#b-ardoise").hidden = !["lapin", "labo", "regle", "grille"].includes(e); const [x, z, cap] = !apres("trou") ? [0, -13, 0] : !apres("mesurer2") ? [0, -26, 0] : !apres("salle") ? [0, -46.2, 0] : [0, Z.salle - 1.6, 0] as const; joueur.placer(x, z, cap); joueur.reprise = apres("salle") ? 4 : apres("mesurer2") ? 3 : apres("trou") ? 2 : 1; objectif(e); passer("marche"); camDe.t = 1; dans(.9, () => dire(lina.retour));
}

/* ── Ce que l'on peut faire ici ── */
interface Action { p: THREE.Vector3; d: number; texte: string; faire: () => void }
function possibles(): Action[] {
  const l: Action[] = [], a = (x: number, y: number, z: number, d: number, texte: string, faire: () => void) => l.push({ p: v(x, y, z), d, texte, faire }), zl = monde.zLampe, zo = zl - reglage.am;
  if (etape === "mesurer1") { if (!mesures.has("MN")) a(0, F.lapin.MN + .35, zo, 2.1, "Mesurer le lapin", () => mesurer("MN")); if (!mesures.has("AB")) a(0, .75, zl + .3, 2.1, "Mesurer de la lampe à la porte", () => mesurer("AB")); if (!mesures.has("BC")) a(0, 1.7, Z.porte + .1, 2.7, "Mesurer la silhouette", () => mesurer("BC")); }
  if (etape === "lapin") a(0, F.lapin.MN + .4, zo, 2.3, "Attraper le lapin", attraper);
  if (etape === "mesurer2") { const L = monde.labo, zo = L.zTrou + reglage.ab; if (!mesures2.has("BC")) a(0, LABO.axe + F.labo.BC + .2, zo, 2, "Mesurer Oscar", () => mesurerLabo("BC")); if (!mesures2.has("AM")) { const cote = joueur.p.x < 0 ? -1.3 : 1.3; a(cote, 1.3, (LABO.vitre + L.zTrou) / 2, 1.5, "Mesurer la profondeur de l'appareil", () => mesurerLabo("AM")); } if (!mesures2.has("MN")) a(0, 1.9, LABO.vitre - .2, 2.2, "Mesurer la silhouette sur la vitre", () => mesurerLabo("MN")); }
  if (etape === "labo") a(0, LABO.axe + F.labo.BC + .2, monde.labo.zTrou + reglage.ab, 2.2, "Rouler Oscar", pousser);
  if (etape === "salle" || etape === "regle" || etape === "grille") a(ECRAN.x + .3, 1.95, ECRAN.z, 2.3, etape === "salle" ? "Regarder l'écran" : "Revoir l'écran", voirEcran);
  if (etape === "regle") a(REGLE, 1.7, Z.vitre + .2, 2.4, "Lire la règle", lireRegle);
  if (etape === "grille") a(ROUE.x, 1.9, ROUE.z, 2.1, "Tourner la roue", tenirRoue);
  if (etape === "sortie") a(SORTIE.x - .1, 1.6, SORTIE.z, 2.4, "Ouvrir avec le badge", finir); return l;
}
const proche = (): Action | null => { if (mode !== "marche") return null; let m: Action | null = null, d = 99; for (const a of possibles()) { const k = Math.hypot(a.p.x - joueur.p.x, a.p.z - joueur.p.z); if (k < a.d && k < d) { d = k; m = a; } } return m; };

/* ── Énigme 1 : l'ombre du lapin ── */
function tracerMesures(anime = false, seule = ""): void { // les longueurs restent écrites dans le décor
  const zl = monde.zLampe, zo = zl - reglage.am, P = Z.porte + .05, traits: Record<string, [THREE.Vector3, THREE.Vector3, string, THREE.Vector3]> = { AB: [v(-1, .03, zl), v(-1, .03, P), `AB = ${court(F.lapin.AB)} m`, v(-.2, .3, F.lapin.AB * .27)], BC: [v(-1.95, 0, P), v(-1.95, F.lapin.BC, P), `BC = ${court(F.lapin.BC)} m`, v(.1, F.lapin.BC / 2 + .28, .1)], MN: [v(.62, 0, zo), v(.62, F.lapin.MN, zo), `MN = ${court(F.lapin.MN)} m`, v(.35, F.lapin.MN / 2 + .25, 0)] };
  for (const n of mesures) { if (seule && n !== seule) continue; const [a, b, t, d] = traits[n]!; monde.metre(n, a, b, t, d); if (anime) derouler(n, a, b); }
  if (mesures.has("AB")) { monde.lettre("A", v(0, .62, zl + .3)); monde.lettre("B", v(.35, .28, P + .1)); } if (mesures.has("BC")) monde.lettre("C", v(.35, F.lapin.BC + .12, P + .1));
  if (mesures.has("MN")) { monde.lettre("M", v(-.6, .2, zo)); monde.lettre("N", v(0, F.lapin.MN + .26, zo)); }
}
/** Le mètre ruban se déroule. */
function derouler(n: string, a: THREE.Vector3, b: THREE.Vector3): void { if (calme) return; const g = monde.traces.getObjectByName(n)!, m = g.children[0]!, e = g.children[1]!; e.visible = false; let k = 0; const pas = () => { k += .06; if (!g.parent) return; monde.allonger(m, a, a.clone().lerp(b, doux(k))); if (k < 1) dans(.016, pas); else e.visible = true; }; pas(); }
function mesurer(n: "MN" | "AB" | "BC"): void {
  mesures.add(n); son.mesure(); joueur.avatar.faire("pick-up", .1, 1.6); tracerMesures(true, n); ardoise.noter({ [n]: `${court(F.lapin[n])} m` });
  if (mesures.size === 3) { objectif("lapin"); $("#b-ardoise").hidden = false; dans(1.1, () => { if (etape === "lapin" && mode === "marche") { dire(lina.pret); if (innerWidth > 700) ardoise.ouvrir(true); } }); }
}
function attraper(): void { taire(); son.clic(); passer("lapin"); joueur.avatar.faire("holding-both"); bougerLapin(reglage.am); }
function bougerLapin(am: number): void {
  const avant = reglage.am; reglage.am = borne(caler(am, PAS_LAPIN), .4, arrondi(F.lapin.AB - .5, 1)); if (reglage.am !== avant) son.cran(1 - reglage.am / F.lapin.AB); monde.placerLapin(reglage.am); const zl = monde.zLampe, zo = zl - reglage.am; joueur.p.set(.85, 0, zo); joueur.cap = -Math.PI / 2;
  monde.effacer("rayons", "ombre"); tracerMesures(false, "MN"); monde.metre("AM", v(.4, .03, zl), v(.4, .03, zo), "", v(0, 0, 0), 0x5dffa0); $("#valeur").textContent = `AM = ${fr(reglage.am, 1)} m`; $("#valeur").title = "Distance de la lampe au lapin";
}
function lacherLapin(): void { monde.effacer("AM"); joueur.p.set(1.15, 0, monde.zLampe - reglage.am); joueur.regard.cap = 0; passer("marche"); }
function allumer(): void {
  essais.lapin++; taire(); const V = verdict("lapin", reglage.am, F.lapin), h = ombre(F.lapin, reglage.am), zl = monde.zLampe; passer("scene"); joueur.p.set(3, 0, zl + 1.2); joueur.cap = Math.PI; joueur.avatar.faire("idle"); monde.obscurite = 1; monde.effacer("AM", "MN", "AB", "BC", "lA", "lB", "lC", "lM", "lN"); let t = 0, phase = 0; const vise = v(0, 1.7, Z.porte), haut = innerWidth < innerHeight;
  scene = (dt) => {
    t += dt; versCamera(haut ? v(.5, 2.6, zl + 4.6) : v(1.7, 2.3, zl + 3.1), vise, dt, haut ? 74 : 60);
    if (phase === 0 && t > .7) { phase = 1; son.lampe(true); } monde.allumer1(phase ? doux((t - .7) / .5) * (phase > 2 && V !== "bon" ? 1 - .85 * doux((t - 4.4) / 1) : 1) * (phase > 2 && V === "bon" ? 1 - doux((t - 5.6) / 1.2) : 1) : 0);
    if (phase === 1 && t > 1.9) { phase = 2; monde.rayons(reglage.am, Math.min(h, 4.55), V === "bon" ? 0x4dff9a : 0xffb04d); const e = etiquette(`Ombre : ${court(arrondi(h, 1))} m`, { fond: V === "bon" ? "#18b663" : "#ff8a2b", taille: .5 }); e.position.set(haut ? 0 : 3.55, haut ? Math.min(h, 4) + .42 : borne(h, .5, 4), Z.porte + .3); monde.tracer("ombre", e); if (V === "bon") { son.reussi(); monde.silhouette(0x35ff8a, 1); joueur.avatar.faire("emote-yes"); } else son.rate(); }
    if (phase === 2 && t > 3.4) { phase = 3; if (V === "bon") { monde.effacer(); monde.ouvrir1 = true; son.porte(); dire(lina.lapinBon); } else { son.lampe(false); dans(.9, () => son.auLoin()); dire(retour("lapin", diagnostic("lapin", reglage.am, F.lapin), V)); } }
    if (phase === 3 && t > (V === "bon" ? 7.2 : 5.9)) {
      scene = null; monde.allumer1(0); monde.obscurite = 0; monde.effacer("rayons", "ombre");
      if (V === "bon") { objectif("trou"); ardoise.ouvrir(false); $("#b-ardoise").hidden = true; joueur.placer(1.4, zl + 1); passer("marche"); }
      else { if (essais.lapin % 3 === 0) retirer("lapin"); sauver(); tracerMesures(); passer("lapin"); joueur.avatar.faire("holding-both"); bougerLapin(reglage.am); }
    }
  };
}
/** Trois essais ratés : on montre la correction, et les mesures changent. On ne trouve donc pas en tâtonnant, et personne ne reste bloqué. */
function retirer(e: Enigme): void {
  const c = redaction(e, F[e]); F[e] = tirer(e, F[e]);
  if (e === "lapin") { monde.installerLapin(F.lapin); reglage.am = Math.min(arrondi(F.lapin.AM + 1.2, 1), F.lapin.AB - .6); noterLongueurs("lapin"); }
  else if (e === "labo") { monde.installerLabo(F.labo); reglage.ab = departLabo(); noterLongueurs("labo"); }
  else { monde.installerChat(F.grille); noterEcran(); ardoise.noter({ BC: `${court(F.grille.BC)} m` }); marquerRegle(); }
  ardoise.corriger(c); ardoise.ouvrir(true); dire([nouveau], false);
}
const noterLongueurs = (e: "lapin" | "labo") => { const f = F[e], m = (x: number) => `${court(x)} m`; ardoise.noter(e === "lapin" ? { AB: m(f.AB), MN: m(f.MN), BC: m(f.BC) } : { AM: m(f.AM), MN: m(f.MN), BC: m(f.BC) }); };

/* ── Énigme 2 : l'image d'Oscar ── */
function tracerLabo(anime = false, seule = ""): void {
  const L = monde.labo, { A, B, C, M, N } = L.points, x = -1.36, bas = v(M.x, LABO.axe - F.labo.MN, LABO.vitre), traits: Record<string, [THREE.Vector3, THREE.Vector3, string, THREE.Vector3]> = { AM: [v(x, .04, M.z), v(x, .04, A.z), `AM = ${court(F.labo.AM)} m`, v(-.3, -.26, 0)], BC: [v(-.62, B.y, B.z), v(-.62, C.y, B.z), `BC = ${court(F.labo.BC)} m`, v(0, .1, -1.02)], MN: [v(-.98, M.y, M.z - .05), v(-.98, bas.y, M.z - .05), `MN = ${court(F.labo.MN)} m`, v(0, 0, -.98)] };
  for (const n of mesures2) { if (seule && n !== seule) continue; const [a, b, t, d] = traits[n]!; monde.metre(n, a, b, t, d); if (anime) derouler(n, a, b); }
  if (mesures2.has("AM")) { monde.lettre("A", v(-.3, A.y + .42, A.z + .1)); monde.lettre("M", v(-1, M.y + .2, M.z - .12)); } if (mesures2.has("BC")) { monde.lettre("B", v(-.62, B.y - .24, B.z)); monde.lettre("C", v(-.62, C.y + .22, C.z)); } if (mesures2.has("MN")) monde.lettre("N", v(-1, bas.y - .2, N.z - .12));
}
function mesurerLabo(n: "AM" | "BC" | "MN"): void {
  mesures2.add(n); son.mesure(); joueur.avatar.faire("pick-up", .1, 1.6); tracerLabo(true, n); ardoise.noter({ [n]: `${court(F.labo[n])} m` });
  if (mesures2.size === 3) { objectif("labo"); monde.labo.curieux = false; $("#b-ardoise").hidden = false; dans(1.1, () => { if (etape === "labo" && mode === "marche") { dire(lina.pret2, false); if (innerWidth > 700) ardoise.ouvrir(true); } }); }
}
function pousser(): void { taire(); son.clic(); monde.labo.regarderDevant(); passer("labo"); joueur.avatar.faire("holding-both"); bougerOscar(reglage.ab); }
function bougerOscar(ab: number): void {
  const avant = reglage.ab, L = monde.labo; reglage.ab = borne(caler(ab, PAS_LABO), LABO_MIN, LABO_MAX); if (reglage.ab !== avant) son.roule(); L.placer(reglage.ab); joueur.p.set(1.02, 0, L.zTrou + reglage.ab); joueur.cap = -Math.PI / 2; monde.effacer("rayons", "ombre"); tracerLabo(); const { A, B } = L.points; monde.metre("AB", v(-1.36, .04, A.z), v(-1.36, .04, B.z), "", v(0, 0, 0), 0x5dffa0); $("#valeur").textContent = `AB = ${fr(reglage.ab, 1)} m`; $("#valeur").title = "Distance du trou à Oscar";
}
function lacherOscar(): void { monde.effacer("AB"); joueur.p.set(1.3, 0, monde.labo.zTrou + reglage.ab); joueur.regard.cap = 0; passer("marche"); }
function photographier(): void {
  essais.labo++; taire(); const L = monde.labo, V = verdict("labo", reglage.ab, F.labo), h = image(F.labo, reglage.ab), haut = innerWidth < innerHeight, zm = (L.zTrou + reglage.ab + LABO.vitre) / 2, champ = borne(2 * Math.atan(((reglage.ab + F.labo.AM) / 2 + .75) / 5.4 / (innerWidth / innerHeight)) * 180 / Math.PI, 48, 106); passer("scene"); L.coupe(true); joueur.p.set(3.4, 0, L.zTrou + reglage.ab); joueur.cap = -Math.PI / 2 - .4; joueur.avatar.faire("idle"); monde.obscurite = 1; monde.effacer(); let t = 0, phase = 0;
  scene = (dt) => {
    t += dt; const vitre = phase >= 2;
    if (!vitre) versCamera(v(-5.7, 1.8, zm), v(0, 1.4, zm), dt, champ); else versCamera(v(0, 1.05, LABO.vitre - (haut ? 3.3 : 2.3)), v(0, haut ? .8 : .93, LABO.vitre), dt, haut ? 62 : 50);
    if (phase === 0 && t > 1) { phase = 1; son.lampe(true); } monde.allumerLabo(phase ? doux((t - 1) / .7) * (phase > 3 ? 1 - (V === "bon" ? 1 : .85) * doux((t - 8.4) / 1) : 1) : 0);
    if (phase === 1 && t > 1.7 && !monde.traces.getObjectByName("rayons")) { monde.rayonsLabo(0xffd98a); for (const [n, p] of Object.entries(L.points)) monde.lettre(n, p.clone().add(v(-.1, n === "N" || n === "B" ? -.22 : .24, 0))); }
    if (phase === 1 && t > 4.4) { phase = 2; monde.effacer(); L.coupe(false); camDe = { p: monde.camera.position.clone(), q: monde.camera.quaternion.clone(), t: 0 }; couper(); }
    if (phase === 2 && t > 5.6) { phase = 3; son.photo(); const e = etiquette(`Image : ${court(arrondi(h, 2))} m`, { fond: V === "bon" ? "#18b663" : "#ff8a2b", taille: .2 }); e.position.set(haut ? 0 : .72, haut ? LABO.axe + .62 : LABO.axe - .2, LABO.vitre - .3); monde.tracer("ombre", e); if (V === "bon") { son.reussi(); L.silhouette(0x35ff8a); joueur.avatar.faire("emote-yes"); } else son.rate(); }
    if (phase === 3 && t > 7.4) { phase = 4; if (V === "bon") { dire(lina.laboBon); } else { son.lampe(false); dans(.9, () => son.auLoin()); dire(retour("labo", diagnostic("labo", reglage.ab, F.labo), V)); } }
    if (phase === 4 && t > (V === "bon" ? 10.2 : 9.8)) {
      scene = null; monde.allumerLabo(0); L.force = 0; monde.obscurite = 0; monde.effacer();
      if (V === "bon") { L.ouvrir = true; son.porte(); ardoise.commencer("grille"); ardoise.ouvrir(false); $("#b-ardoise").hidden = true; joueur.placer(0, LABO.vitre - 2.6); objectif("salle"); passer("marche"); }
      else { if (essais.labo % 3 === 0) retirer("labo"); sauver(); passer("labo"); joueur.avatar.faire("holding-both"); bougerOscar(reglage.ab); couper(); }
    }
  };
}
/** Change de plan sans traverser le décor. */
function couper(): void { camDe.t = 1; }

/* ── Énigme 3 : la créature derrière la vitre ── */
const carreaux = (d: number) => { const n = Math.round(d / CARREAU); return `${n} carreau${n > 1 ? "x" : ""}`; };
const noterEcran = () => ardoise.noter({ AM: carreaux(F.grille.AM), AB: carreaux(F.grille.AB) });
function voirEcran(): void {
  taire(); son.clic(); passer("scene"); corps.add("en-ecran"); $("#b-fermer-ecran").hidden = false; $("#hud").hidden = false; joueur.avatar.objet.visible = false; const vise = v(ECRAN.x, ECRAN.y + .1, ECRAN.z), etroit = innerWidth < innerHeight; scene = (dt) => { joueur.avatar.objet.visible = false; versCamera(vise.clone().add(v(etroit ? 1.75 : 1.02, .02, 0)), vise, dt, 50); }; if (etape === "salle") dire(lina.ecran);
}
function fermerEcran(): void { if ($("#b-fermer-ecran").hidden) return; $("#b-fermer-ecran").hidden = true; corps.remove("en-ecran"); scene = null; noterEcran(); $("#b-ardoise").hidden = false; if (etape === "salle") objectif("regle"); passer("marche"); joueur.regard.cap = 0; }
function marquerRegle(): void { const e = etiquette(`BC = ${court(F.grille.BC)} m`, { fond: "#ffd21f", encre: "#1b1d33", taille: .36 }); e.position.set(REGLE + .1, F.grille.BC + .3, Z.vitre + .4); const g = new THREE.Group(); g.add(e, trait(v(VITRE.lampe, F.grille.BC, Z.vitre + .05), v(REGLE - .1, F.grille.BC, Z.vitre + .05), 0xffd21f, .03)); monde.tracer("BC2", g); }
function lireRegle(): void {
  taire(); passer("scene"); let t = 0, vu = false; const vise = v(REGLE - .5, F.grille.BC - .15, Z.vitre); scene = (dt) => { t += dt; joueur.avatar.objet.visible = false; versCamera(v(REGLE - .1, F.grille.BC - .1, Z.vitre + 2.5), vise, dt, 50); if (t > 2 && !vu) { vu = true; son.mesure(); marquerRegle(); ardoise.noter({ BC: `${court(F.grille.BC)} m` }); } if (t > 3.8) { scene = null; objectif("grille"); passer("marche"); dire(lina.regle); if (innerWidth > 700) ardoise.ouvrir(true); } };
}
function tenirRoue(): void { taire(); son.clic(); passer("roue"); joueur.p.set(ROUE.x - .1, 0, ROUE.z + .75); joueur.cap = Math.PI; joueur.avatar.faire("holding-both"); bougerGrille(reglage.h); }
function bougerGrille(h: number): void { const a = reglage.h; reglage.h = borne(caler(h, PAS_GRILLE), 0, GRILLE_MAX); if (a !== reglage.h) son.cran(reglage.h / GRILLE_MAX); monde.leverGrille(reglage.h); $("#valeur").textContent = `${fr(reglage.h, 2)} m`; $("#valeur").title = "Hauteur de l'ouverture"; }
function lacherRoue(): void { joueur.regard.cap = 0; passer("marche"); }
function bloquer(): void {
  if (reglage.h < .05) { dire(lina.grilleFermee); return; }
  essais.grille++; taire(); son.porte(); const V = verdict("grille", reglage.h, F.grille), gx = (GRILLE_X.x0 + GRILLE_X.x1) / 2, Y = monde.yeux; passer("scene"); joueur.p.set(4.2, 0, Z.vitre + 3.8); joueur.cap = Math.PI + .6; joueur.avatar.faire("idle"); let t = 0, phase = 0; const bas = V !== "grand", but = v(gx, bas ? .45 : 1.5, Z.vitre), h0 = reglage.h; monde.obscurite = .75;
  scene = (dt) => {
    t += dt; const sort = phase >= 2 && V === "bon"; versCamera(sort ? v(gx - .9, .85, Z.vitre + 3) : v(gx - .7, bas ? 1 : 1.5, Z.vitre + (bas ? 2.7 : 4.6)), sort ? v(gx, .3, Z.vitre + .7) : but, dt, 50); monde.allumer2(1);
    if (phase === 0 && t > 1.2) { phase = 1; Y.visible = true; son.gronder(1.3); } if (phase === 1) { const k = doux((t - 1.2) / 1.8), y = V === "grand" ? 2.15 : Math.min(F.grille.MN * .52, h0 * .55); Y.position.set(gx + .25 * (1 - k), y, Z.vitre - 2.2 + k * (V === "grand" ? 1.2 : 2)); Y.scale.setScalar(V === "grand" ? 2.1 : F.grille.MN * 2.6); Y.children.forEach((c) => (c.scale.y = c.scale.x * (Math.abs((t % 2.6) - 2.2) < .09 ? .12 : 1))); }
    if (V === "grand") { if (phase === 1 && t > 3.6) { phase = 2; son.auLoin(); } if (phase === 2) { const k = borne((t - 3.8) / .9, 0, 1); monde.leverGrille(h0 * (1 - k * k)); if (k >= 1) { phase = 3; son.porte(); Y.visible = false; dire(retour("grille", diagnostic("grille", h0, F.grille), V)); } } if (phase === 3 && t > 6.4) rate(); }
    else if (V === "petit") { if (phase === 1 && t > 3.4) { phase = 2; son.miaou(.5, .5); dire(retour("grille", diagnostic("grille", h0, F.grille), V)); } if (phase === 2 && t > 6.2) { Y.visible = false; rate(); } }
    else { if (phase === 1 && t > 3.2) { phase = 2; Y.visible = false; monde.allumer2(0); liberer(); monde.chat.position.set(gx, 0, Z.vitre - .6); monde.chat.rotation.y = Math.PI; monde.marcheChat(true); monde.obscurite = 0; son.gronder(.9, 1); } if (phase >= 2) { monde.lumiereDouce(v(gx - 1.4, 2.3, Z.vitre + 3.2), v(gx, .2, Z.vitre + .8)); const z = Z.vitre - .6 + Math.min(1.7, (t - 3.2) * .8); monde.chat.position.z = z; if (phase === 2 && t > 5.4) { phase = 3; monde.marcheChat(false); son.miaou(1, .8); son.reussi(); dire(lina.chat); } if (phase === 3 && t > 9) { scene = null; monde.soleil(0); son.gronder(.35, 1); son.fond(.55); ardoise.ouvrir(false); $("#b-ardoise").hidden = true; monde.effacer(); objectif("sortie"); joueur.placer(2.6, Z.vitre + 3.6, Math.PI); passer("marche"); } } }
  };
  function rate(): void { scene = null; monde.obscurite = 0; son.gronder(.7); reglage.h = 0; if (essais.grille % 3 === 0) retirer("grille"); sauver(); passer("roue"); joueur.p.set(ROUE.x - .1, 0, ROUE.z + .75); joueur.cap = Math.PI; joueur.avatar.faire("holding-both"); bougerGrille(0); }
}
/** Le chat est sorti : il porte le badge et suit l'élève. */
function liberer(): void { monde.badge(); chatLibre = true; son.gronder(.35, 1); son.fond(.55); monde.leverGrille(F.grille.MN); monde.chat.rotation.y = Math.PI; }
/** Le chat trottine derrière l'élève. */
function suivre(dt: number): void {
  const c = monde.chat, d = v(joueur.p.x - c.position.x, 0, joueur.p.z - c.position.z), n = d.length(), va = n > 1.25; monde.marcheChat(va); if (!va) return; const pas = Math.min(n - 1.2, dt * borne(n * 1.7, 1.4, 6)); c.position.addScaledVector(d.normalize(), pas); let a = Math.atan2(d.x, d.z) + Math.PI - c.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rotation.y += a * Math.min(1, dt * 9);
}

/* ── La fin : trois ombres ── */
function finir(): void {
  taire(); passer("scene"); son.clic(); const T = monde.troisieme, haut = innerWidth < innerHeight; joueur.p.set(2.1, 0, SORTIE.z - .15); joueur.cap = Math.PI / 2; joueur.avatar.faire("idle"); monde.chat.position.set(2.7, 0, SORTIE.z + .62); monde.chat.rotation.y = -Math.PI / 2; monde.marcheChat(false); chatLibre = false; son.porte(); monde.obscurite = 1; let t = 0, phase = 0;
  scene = (dt) => {
    t += dt; monde.ouvrirS = Math.min(1, t / 2.2); monde.soleil(doux((t - .5) / 2)); versCamera(haut ? v(4.7, 1.9, SORTIE.z - 1.2) : v(4.75, 1.5, SORTIE.z - 2.1), v(-5, haut ? 1.6 : 1.3, SORTIE.z + .3), dt, haut ? 76 : 60);
    if (phase === 0 && t > 2.6) { phase = 1; dire(lina.fin); son.gronder(.2, 1); }
    if (T && t > 6) { if (phase === 1) { phase = 2; T.objet.visible = true; T.objet.rotation.y = 0; T.faire("walk", 0); son.passage(); } const k = doux((t - 6) / 2.4); T.objet.position.set(1.5, 0, SORTIE.z - 4.4 + 3.15 * k); if (k >= 1) { T.faire("idle"); T.objet.rotation.y = Math.PI / 2; } T.bouger(dt); if (k >= 1) { const o = T.os("arm-right"), q = doux((t - 8.5) / .6); o.rotation.set(0, 0, 1 - q * (1.95 + (calme ? 0 : Math.sin(t * 5) * .3))); } }
    if (t > 13 && phase < 3) { phase = 3; $("#noir").classList.add("plein"); } if (t > 14.2) { scene = null; bilan(); }
  };
}
function bilan(): void {
  passer("fin"); taire(); garderPartie(null); if (monde.troisieme) monde.troisieme.objet.visible = false; monde.soleil(0); son.gronder(0); const e = (n: number) => (n <= 1 ? "du premier coup" : `en ${n} essais`), voir = (n: string, x: Enigme) => `<details><summary>Voir le calcul pour ${n}</summary><div class="redac">${redaction(x, F[x])}</div></details>`;
  $("#bilan .corps").innerHTML = `<p>Tu es dans la cour, Pixel sur les talons. Lina t'attend à la grille.</p><p class="compte">L'ombre du lapin : <b>${e(essais.lapin)}</b><br>La photo d'Oscar : <b>${e(essais.labo)}</b><br>La taille de la créature : <b>${e(essais.grille)}</b><br>Étoiles : <b>${etoiles} sur ${ETOILES.length}</b></p>
    <div class="retenir"><p><b>Trois énigmes, un seul théorème.</b> Dès que les points sont alignés et que deux droites sont parallèles, le théorème de Thalès donne trois quotients égaux.</p><figure>${croquis("lapin", {}, true)}Un triangle dans l'autre</figure><figure>${croquis("labo", {}, true)}En papillon</figure></div>
    <p>Au fait… il y avait trois ombres sur le mur. Toi, le chat, et qui d'autre ?</p>${voir("le lapin", "lapin")}${voir("la photo d'Oscar", "labo")}${voir("la créature", "grille")}`;
  $("#hud").hidden = true; $("#noir").classList.remove("plein"); ouvrirPanneau("bilan"); $("#b-rejouer").focus({ preventScroll: true });
}

/* ── Caméra des scènes ── */
const guide = new THREE.PerspectiveCamera();
function versCamera(p: THREE.Vector3, vise: THREE.Vector3, dt: number, champ = 58): void { camDe.t = Math.min(1, camDe.t + dt / (calme ? .01 : 1.1)); guide.position.copy(p); guide.lookAt(vise); const k = doux(camDe.t); monde.camera.position.lerpVectors(camDe.p, p, k); monde.camera.quaternion.slerpQuaternions(camDe.q, guide.quaternion, k); fov(champ); }
function fov(x: number): void { const c = monde.camera; if (Math.abs(c.fov - x) < .05) return; c.fov += (x - c.fov) * .12; c.updateProjectionMatrix(); }

/* ── Commandes : clavier, souris, doigts ── */
const touches = new Set<string>(), manche = { x: 0, y: 0 }; let doigtM = -1, doigtR = -1, saut = false; const orig = { x: 0, y: 0 }, der = { x: 0, y: 0 };
function arreter(): void { touches.clear(); manche.x = manche.y = reglage.bouton = reglage.sens = 0; reglage.glisse = false; doigtM = doigtR = -1; saut = false; $("#manette").classList.remove("la"); }
const valider = () => (mode === "lapin" ? allumer() : mode === "labo" ? photographier() : mode === "roue" ? bloquer() : undefined), lacher = () => (mode === "lapin" ? lacherLapin() : mode === "labo" ? lacherOscar() : mode === "roue" ? lacherRoue() : undefined), enReglage = () => mode === "lapin" || mode === "labo" || mode === "roue";
addEventListener("keydown", (e) => {
  if (panneau) { if (e.code === "Escape") { e.preventDefault(); if (panneau === "reglages") fermerReglages(); else if (panneau === "pause") pauser(false); } return; }
  if (mode === "accueil" || mode === "fin") return; const bouton = (e.target as HTMLElement).closest?.("button, a, summary");
  if (e.code === "Escape") { if (!$("#b-fermer-ecran").hidden) fermerEcran(); else if (ardoise.ouverte) ardoise.ouvrir(false); else if (enReglage()) lacher(); else pauser(true); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === "c" && !$("#b-ardoise").hidden && mode !== "scene") { ardoise.ouvrir(!ardoise.ouverte); return; }
  if (e.code === "Enter" && !bouton) { if (!e.repeat) { if (enReglage()) valider(); else if (!$("#talkie").hidden) suite(); } return; } if (k === "e" && !e.repeat) { if (!$("#b-fermer-ecran").hidden) fermerEcran(); else proche()?.faire(); return; }
  if (e.code === "Space" && !bouton) { saut = true; e.preventDefault(); } touches.add(e.code); if (e.code.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", (e) => { touches.delete(e.code); if (e.code === "Space") saut = false; }); addEventListener("blur", arreter); addEventListener("contextmenu", (e) => { if (e.target === toile) e.preventDefault(); });
/** Glisser le lapin ou la grille directement, au doigt ou à la souris. */
const rayon = new THREE.Raycaster();
function glisser(e: PointerEvent): void { rayon.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), monde.camera); const q = new THREE.Vector3(); if (mode === "lapin" && rayon.ray.intersectPlane(new THREE.Plane(v(1, 0, 0), 0), q)) bougerLapin(monde.zLampe - q.z); if (mode === "labo" && rayon.ray.intersectPlane(new THREE.Plane(v(1, 0, 0), 0), q)) bougerOscar(q.z - monde.labo.zTrou); if (mode === "roue" && rayon.ray.intersectPlane(new THREE.Plane(v(0, 0, 1), -Z.vitre), q)) bougerGrille(q.y); }
toile.addEventListener("pointerdown", (e) => {
  corps.toggle("tactile", e.pointerType !== "mouse"); son.reveiller(); (document.activeElement as HTMLElement | null)?.blur(); toile.setPointerCapture(e.pointerId); if (enReglage()) { reglage.glisse = true; doigtR = e.pointerId; glisser(e); return; } if (mode !== "marche") return;
  if (e.pointerType !== "mouse" && e.clientX < innerWidth * .45 && doigtM < 0) { doigtM = e.pointerId; orig.x = e.clientX; orig.y = e.clientY; const m = $("#manette"); m.classList.add("la"); m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; $("#manette i").style.transform = ""; } else if (doigtR < 0) { doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; }
});
addEventListener("pointermove", (e) => {
  if (e.pointerId === doigtR) { if (reglage.glisse) glisser(e); else { const k = (e.pointerType === "mouse" ? .0052 : .0075) * 4 ** (reglages.camera / 50 - 1); joueur.tourner((e.clientX - der.x) * k, (e.clientY - der.y) * k * (reglages.inverse ? -.7 : .7)); regarde = true; der.x = e.clientX; der.y = e.clientY; } }
  else if (e.pointerId === doigtM) { const x = e.clientX - orig.x, y = e.clientY - orig.y, n = Math.hypot(x, y), k = Math.min(1, 52 / (n || 1)); manche.x = x * k / 52; manche.y = y * k / 52; $("#manette i").style.transform = `translate(${x * k}px,${y * k}px)`; }
});
for (const n of ["pointerup", "pointercancel"] as const) addEventListener(n, (e) => { if (e.pointerId === doigtR) { doigtR = -1; reglage.glisse = false; } if (e.pointerId === doigtM) { doigtM = -1; manche.x = manche.y = 0; $("#manette").classList.remove("la"); } });
for (const [id, s] of [["#b-moins", -1], ["#b-plus", 1]] as const) { const b = $(id); b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); reglage.bouton = s; }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => (reglage.bouton = 0)); b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); reglage.bouton = s; } }); b.addEventListener("keyup", () => (reglage.bouton = 0)); }
$("#b-suite").addEventListener("click", suite); $("#b-valider").addEventListener("click", () => valider()); $("#b-lacher").addEventListener("click", () => lacher()); $("#b-fermer-ecran").addEventListener("click", fermerEcran); $("#invite").addEventListener("click", () => proche()?.faire()); $("#b-ardoise").addEventListener("click", () => { son.clic(); ardoise.ouvrir(!ardoise.ouverte); }); $("#b-saut").addEventListener("pointerdown", () => (saut = true)); for (const n of ["pointerup", "pointercancel", "pointerleave"]) $("#b-saut").addEventListener(n, () => (saut = false));
/** Un appui : un cran. Un appui long : ça accélère. */
function regler(dt: number): void {
  if (reglage.glisse || reglage.bouton || reglage.sens) regle.add(mode);
  const t = (...k: string[]) => k.some((x) => touches.has(x)), s = reglage.bouton || (t("ArrowRight", "ArrowUp", "KeyD", "KeyW") ? 1 : t("ArrowLeft", "ArrowDown", "KeyA", "KeyS") ? -1 : 0), pas = pasDe(mode === "roue" ? "grille" : "lapin"), cran = (n: number) => (mode === "lapin" ? bougerLapin(reglage.am - n * pas) : mode === "labo" ? bougerOscar(reglage.ab + n * pas) : bougerGrille(reglage.h + n * pas));
  if (s !== reglage.sens) { reglage.sens = s; reglage.tenu = 0; if (s) cran(s); } else if (s) { const a = reglage.tenu; reglage.tenu += dt; const n = (x: number) => (x < .35 ? 0 : Math.floor((x - .35) * 9 + Math.max(0, x - 1.2) * 14)); if (n(reglage.tenu) > n(a)) cran(s * (n(reglage.tenu) - n(a))); } $("#b-plus").classList.toggle("tenu", s > 0); $("#b-moins").classList.toggle("tenu", s < 0);
}

/* ── Pause, réglages, accueil ── */
type Panneau = "pause" | "reglages" | "bilan" | "panne"; let panneau: Panneau | null = null, avantReglages: Panneau | null = null;
/** Un seul panneau à la fois ; ce qui est derrière ne répond plus au clavier. */
function ouvrirPanneau(p: Panneau | null): void { panneau = p; for (const n of ["pause", "reglages", "bilan", "panne"]) $(`#${n}`).hidden = n !== p; for (const n of ["#hud", "#talkie", "#ardoise", "#accueil"]) $(n).inert = p !== null; }
function pauser(oui: boolean): void {
  if (mode === "accueil" || mode === "fin" || oui === pause) return; pause = oui; son.pause(oui); arreter(); ouvrirPanneau(oui ? "pause" : null); if (!oui) { toile.focus(); return; }
  $("#journal").hidden = !journal.length; $("#journal ul").replaceChildren(...[...journal].reverse().map((t) => { const l = document.createElement("li"); l.textContent = t; return l; })); $("#b-nouveau").textContent = "Recommencer"; $("#b-reprendre").focus();
}
const choix = { douce: [["non", false], ["oui", true]], lent: [["non", false], ["oui", true]], reduit: [["non", false], ["oui", true]], inverse: [["non", false], ["oui", true]], image: [["auto", "auto"], ["fine", "fine"], ["legere", "legere"]] } as const, curseurs = ["ambiance", "bruitages", "camera"] as const;
let qualite = "auto";
function appliquer(): void {
  calme = reglages.reduit; corps.toggle("reduit", calme); son.regler(reglages.ambiance, reglages.bruitages); if (monde) { monde.douce = reglages.douce; monde.calme = calme; if (reglages.image !== qualite) monde.qualite(qualite = reglages.image); } garder();
  for (const [n, l] of Object.entries(choix)) for (const [val, x] of l) $<HTMLInputElement>(`[name=r-${n}][value=${val}]`).checked = reglages[n as keyof typeof choix] === x;
  for (const n of curseurs) { const i = $<HTMLInputElement>(`#r-${n}`); i.value = String(reglages[n]); i.style.setProperty("--p", `${reglages[n]}%`); $(`output[for=r-${n}]`).textContent = n === "camera" ? `× ${fr(4 ** (reglages.camera / 50 - 1), 1)}` : reglages[n] ? `${reglages[n]} %` : "Coupé"; }
}
for (const [n, l] of Object.entries(choix)) for (const i of document.querySelectorAll<HTMLInputElement>(`[name=r-${n}]`)) i.addEventListener("change", () => { Object.assign(reglages, { [n]: l.find(([val]) => val === i.value)![1] }); appliquer(); });
for (const n of curseurs) $(`#r-${n}`).addEventListener("input", (e) => { reglages[n] = Number((e.target as HTMLInputElement).value); appliquer(); });
/** En réglant un volume, on l'entend tout de suite. */
$("#r-bruitages").addEventListener("change", () => { son.demarrer(); son.etoile(); }); $("#r-ambiance").addEventListener("pointerdown", () => son.demarrer());
function ouvrirReglages(): void { avantReglages = panneau; appliquer(); if (pause) son.pause(false); ouvrirPanneau("reglages"); $("#b-fini").focus({ preventScroll: true }); $("#reglages .feuille").scrollTop = 0; }
function fermerReglages(): void { ouvrirPanneau(avantReglages); if (pause) { son.pause(true); $("#b-reglages").focus(); } else $("#b-reglages-accueil").focus(); }
for (const b of ["#b-reglages", "#b-reglages-accueil"]) $(b).addEventListener("click", ouvrirReglages); $("#b-fini").addEventListener("click", fermerReglages); $("#b-defaut").addEventListener("click", () => { Object.assign(reglages, defaut(), { avatar: reglages.avatar }); appliquer(); });
const plein = $("#b-plein"); plein.hidden = !document.fullscreenEnabled; const direPlein = () => (plein.textContent = document.fullscreenElement ? "Quitter le plein écran" : "Plein écran"); plein.addEventListener("click", () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => (plein.hidden = true))); document.addEventListener("fullscreenchange", direPlein); direPlein();
$("#b-pause").addEventListener("click", () => pauser(true)); $("#b-reprendre").addEventListener("click", () => pauser(false)); document.addEventListener("visibilitychange", () => { if (document.hidden) { if (panneau === "reglages" && pause) son.pause(true); else pauser(true); if (mode === "accueil" || mode === "fin") son.pause(true); } else if (mode === "accueil" || mode === "fin") son.pause(false); });
let enRoute = false;
/** Fondu au noir, puis la partie commence. Un double appui ne la lance pas deux fois. */
function lancer(f: () => void): void { if (enRoute) return; enRoute = true; son.demarrer(); $("#noir").classList.add("plein"); setTimeout(() => { enRoute = false; pause = false; $("#accueil").hidden = true; corps.remove("a-l-accueil"); monde.camera.clearViewOffset(); f(); toile.focus(); $("#noir").classList.remove("plein"); }, calme ? 60 : 850); }
$("#b-nouveau").addEventListener("click", (e) => { const b = e.currentTarget as HTMLElement; if (b.textContent === "Recommencer") b.textContent = "Tout recommencer ? Appuie encore"; else { son.pause(false); lancer(nouvelle); } }); $("#b-rejouer").addEventListener("click", () => lancer(nouvelle));
$("#b-neuve").addEventListener("click", () => lancer(nouvelle)); $("#b-recharger").addEventListener("click", () => location.reload());
let demande = 0;
async function choisir(i: number): Promise<void> { reglages.avatar = (i + AVATARS.length) % AVATARS.length; garder(); const n = ++demande, a = await modeles.avatar(AVATARS[reglages.avatar]!); if (n !== demande) return; joueur.avatar?.objet.removeFromParent(); joueur.avatar = a; monde.scene.add(a.objet); }
$("#b-avant").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar - 1); }); $("#b-apres").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar + 1); });
$("#b-jouer").addEventListener("click", () => { const p = partieGardee(); lancer(p ? () => reprendre(p) : nouvelle); });

/* ── Boucle ── */
const projete = new THREE.Vector3(); let avantInvite = "", gronde = 0, regarde = false, avantTuto = "";
/** Les commandes s'expliquent au moment où l'on en a besoin, puis disparaissent. */
function expliquer(): void {
  const d = corps.contains("tactile") || (matchMedia("(pointer: coarse)").matches && !touches.size), k = (...t: string[]) => t.map((x) => `<kbd>${x}</kbd>`).join(""); let t = "";
  if (mode === "marche") { if (joueur.distance < 1.5) t = d ? "Glisse le pouce à gauche de l'écran pour marcher." : `${k("Z", "Q", "S", "D")} ou les flèches pour marcher.`; else if (!regarde && etape === "avancer") t = d ? "Glisse le pouce à droite pour regarder autour." : "Glisse avec la souris pour regarder autour."; else if (etape === "trou" && joueur.p.z < Z.trou + 3.4 && joueur.sauts < 2) t = d ? "Appuie sur la flèche ronde pour sauter." : `${k("Espace")} pour sauter.`; }
  else if (enReglage() && !regle.has(mode)) t = { lapin: "Fais glisser le lapin sur le sol, ou utilise les deux flèches.", labo: "Fais glisser Oscar sur son rail, ou utilise les deux flèches.", roue: "Fais glisser la grille, ou utilise les deux flèches." }[mode as "lapin" | "labo" | "roue"];
  if (t !== avantTuto) { avantTuto = t; $("#tuto").innerHTML = t; $("#tuto").hidden = !t; }
}
const regle = new Set<Mode>();
function inviter(): void { // l'action s'affiche sur l'objet lui-même
  const a = proche(), b = $("#invite"); b.hidden = !a; if (!a) return; if (a.texte !== avantInvite) $("#invite span").textContent = avantInvite = a.texte; projete.copy(a.p).project(monde.camera); const l = b.offsetWidth / 2, dos = projete.z > 1, x = borne(dos ? innerWidth / 2 : (projete.x + 1) / 2 * innerWidth, l + 12, innerWidth - l - 12), y = borne(dos ? innerHeight * .7 : (1 - projete.y) / 2 * innerHeight, 120, innerHeight - 130); b.style.transform = `translate(${Math.round(x - l)}px,${Math.round(y - 25)}px)`;
}
function lieux(): void { // ce qui se déclenche en avançant
  const { x, y, z } = joueur.p; if (etape === "avancer" && z < .4 && !dites.has("ombre")) { dites.add("ombre"); monde.passage(); son.passage(); dans(3.3, () => { if (etape === "avancer") unefois("passage"); }); }
  if (etape === "avancer" && z < Z.hall - 1) { objectif("mesurer1"); unefois("hall"); } if (etape === "trou" && z < Z.trou + 2) unefois("trou"); if (etape === "trou" && z < Z.labo - .8) { objectif("mesurer2"); ardoise.commencer("labo"); unefois("labo"); monde.labo.curieux = true; }
  if (etape === "mesurer2" && monde.labo.aBouge && parole <= 0) unefois("oscar");
  if (etape === "salle" && z < Z.salle - 1) unefois("salle"); const k = etape === "salle" || etape === "regle" || etape === "grille" ? borne((Z.salle + 3 - z) / 12, 0, 1) * .75 : -1; if (k >= 0 && Math.abs(k - gronde) > .04 && mode === "marche") { gronde = k; son.gronder(k); }
  monde.lieu.etoiles.forEach((e) => { if (e.visible && Math.hypot(e.position.x - x, e.position.z - z) < .75 && Math.abs(e.position.y - y - .75) < 1.05) { e.visible = false; son.etoile(); compterEtoiles(); sauver(); } });
}
let avant = 0;
let aRevoir = false; // l'écran a changé de taille pendant une pause : il faut redessiner une fois
function boucle(maintenant: number): void { requestAnimationFrame(boucle); const dt = borne((maintenant - avant) / 1000 || .016, .001, .1); avant = maintenant; if (!joueur.avatar) return; if (!pause) avancer(dt); else if (panneau === "reglages" || aRevoir) montrer(.0001); aRevoir = false; }
const montrer = (dt: number) => monde.image(dt, joueur.p, mode === "accueil" ? v(0, 0, -1) : mode === "lapin" ? v(-.3, 0, -1).normalize() : mode === "labo" ? v(-.8, 0, -.4).normalize() : joueur.devant(), mode === "marche");
function avancer(dt: number): void {
  const t = (...k: string[]) => k.some((x) => touches.has(x)); joueur.avatar.bouger(dt); if (mode !== "accueil") { horloge(dt); expliquer(); }
  if (mode === "accueil") { const l = innerWidth, h = innerHeight, etroit = l <= 700; joueur.p.set(0, 0, 1.2); joueur.cap = .28 + (calme ? 0 : Math.sin(performance.now() / 1700) * .22); monde.camera.position.set(0, 1.25, etroit ? 5.7 : 4.3); monde.camera.lookAt(0, .95, 0); fov(46); if (etroit) monde.camera.setViewOffset(l, h, 0, h * .29, l, h); else monde.camera.setViewOffset(l, h, -l * .2, 0, l, h); }
  else if (scene) scene(dt);
  else if (mode === "marche") {
    joueur.bouger(dt, borne((t("KeyD", "ArrowRight") ? 1 : 0) - (t("KeyA", "ArrowLeft") ? 1 : 0) + manche.x, -1, 1), borne((t("KeyW", "ArrowUp") ? 1 : 0) - (t("KeyS", "ArrowDown") ? 1 : 0) - manche.y, -1, 1), t("ShiftLeft", "ShiftRight") || Math.hypot(manche.x, manche.y) > .97, saut); lieux(); if (chatLibre) suivre(dt);
    if (camDe.t < 1) { const p = camDe.p, q = camDe.q; camDe.t = Math.min(1, camDe.t + dt / .7); joueur.camera(monde.camera, dt); const k = doux(camDe.t), P = monde.camera.position.clone(), Q = monde.camera.quaternion.clone(); monde.camera.position.lerpVectors(p, P, k); monde.camera.quaternion.slerpQuaternions(q, Q, k); } else joueur.camera(monde.camera, dt); fov(innerWidth < innerHeight ? 68 : 58);
  } else if (mode === "lapin") { regler(dt); joueur.avatar.objet.visible = true; const zl = monde.zLampe; if (innerWidth < innerHeight * 1.1) versCamera(v(-3.4, 3.6, zl + 2.6), v(.2, .6, zl - Math.min(3.4, F.lapin.AB * .5)), dt, 70); else versCamera(v(-5.6, 2.9, zl - F.lapin.AB * .5 + .1), v(0, 1, zl - F.lapin.AB * .5 + .1), dt, 52); }
  else if (mode === "labo") { regler(dt); joueur.avatar.objet.visible = true; const L = monde.labo, zm = LABO.vitre + 3.6; if (innerWidth < innerHeight * 1.35) { // en portrait : vue de trois quarts, fixe, où tiennent la vitre et Oscar au bout de sa course
      const x = -4.9, z = LABO.vitre + 10.9, a = Math.atan2(-x, z - LABO.vitre), b = Math.atan2(-x, z - L.zTrou - LABO_MAX), m = (a + b) / 2;
      versCamera(v(x, 3.9, z), v(x + Math.sin(m) * 8, .1, z - Math.cos(m) * 8), dt, borne(2 * Math.atan(Math.tan((b - a) / 2 + .19) / (innerWidth / innerHeight)) * 180 / Math.PI, 50, 88)); } else versCamera(v(-5.6, 2.3, zm), v(0, 1.1, zm), dt, 58); }
  else if (mode === "roue") { regler(dt); joueur.avatar.objet.visible = true; if (innerWidth < innerHeight) versCamera(v(1.6, 1.9, -69.2), v(2, 1.3, Z.vitre), dt, 72); else versCamera(v(1.2, 1.9, -69.6), v(1.4, 1.5, Z.vitre), dt, 56); }
  joueur.montrer(); if (!scene && mode !== "accueil" && !chatLibre && joueur.p.z < Z.salle + 4) { monde.balancer(); monde.allumer2(1); }
  montrer(dt); inviter();
}

/* ── Chargement ── */
const modeles = new Modeles();
/** Un petit studio : photographie un modèle sur fond uni. */
function cliche(o: THREE.Object3D, y: number, recul: number, fond: number, l = 192, h = 192): HTMLCanvasElement {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, l / h, .1, 20), r = monde.rendu, t = new THREE.WebGLRenderTarget(l, h, { samples: 4, colorSpace: THREE.SRGBColorSpace }), d = new THREE.DirectionalLight(0xffffff, 1.8); s.background = new THREE.Color(fond); d.position.set(1, 2, 3); s.add(o, d, new THREE.HemisphereLight(0xffffff, 0xb09cff, 2.6)); c.position.set(0, y + .04, recul); c.lookAt(0, y, 0);
  r.setRenderTarget(t); r.render(s, c); const p = new Uint8Array(l * h * 4); r.readRenderTargetPixels(t, 0, 0, l, h, p); r.setRenderTarget(null); t.dispose(); const e = document.createElement("canvas"); e.width = l; e.height = h; const x = e.getContext("2d")!, m = x.createImageData(l, h); for (let j = 0; j < h; j++) m.data.set(p.subarray((h - 1 - j) * l * 4, (h - j) * l * 4), j * l * 4); x.putImageData(m, 0, 0); return e;
}
/** Le portrait de Lina, pris sur son avatar. */
async function portrait(): Promise<void> {
  const a = await modeles.avatar("female-d"); a.objet.rotation.y = .25; a.bouger(.1); a.objet.updateMatrixWorld(true); $<HTMLImageElement>("#talkie img").src = cliche(a.objet, a.os("head").getWorldPosition(new THREE.Vector3()).y + .16, 1.7, 0x8a4df0).toDataURL();
}
/** Les photos qui sèchent dans le labo. Sur la dernière, quelqu'un fait coucou… */
async function accrocher(): Promise<void> {
  const l: HTMLCanvasElement[] = []; for (const [n, g] of [["female-a", "emote-yes"], ["male-a", "idle"], ["robot", "holding-both"], ["female-e", "walk"]] as const) { const a = await modeles.avatar(n); a.faire(g, 0); a.bouger(.3); a.objet.rotation.y = -.3 + l.length * .2; l.push(cliche(a.objet, .78, 3.9, 0xb9b4a6, 160, 208)); }
  const o = modeles.squelette.clone(true); o.rotation.set(0, .2, 0); o.position.set(0, 0, 0); o.scale.setScalar(2); l.push(cliche(o, .74, 3.9, 0xb9b4a6, 160, 208)); const q = await modeles.avatar("male-e"); q.objet.scale.set(.95, 1.32, .95); q.bouger(.1); q.os("arm-right").rotation.set(0, 0, -.95); q.objet.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0x0c0b12 }); }); l.push(cliche(q.objet, 1, 5.2, 0xb9b4a6, 160, 208)); monde.accrocher(l);
}
async function charger(): Promise<void> {
  const b = $<HTMLButtonElement>("#b-jouer"); try { await Promise.all([modeles.charger((k) => (b.textContent = `Chargement ${Math.round(k * 100)} %`)), document.fonts.load('40px "Fredoka One"').catch(() => [])]);
    monde = new Monde(toile, modeles); joueur = new Joueur(monde.lieu); joueur.quand = { pas: () => son.pas(), saut: () => son.saut(), chute: () => { son.chute(); if (joueur.chutes >= 3 && !monde.lieu.secours.g.visible) { const s = monde.lieu.secours; s.g.visible = true; s.s.y0 = -.12; s.s.y1 = 0; dire(lina.secours); } else unefois("chute"); } };
    toile.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (mode !== "accueil" && mode !== "fin") pause = true; son.pause(true); ouvrirPanneau("panne"); $("#b-recharger").focus(); });
    for (const e of ENIGMES) F[e] = tirer(e); monde.installerLapin(F.lapin); reglage.am = F.lapin.AM + 1; monde.placerLapin(reglage.am); monde.installerLabo(F.labo); monde.installerChat(F.grille); monde.leverGrille(0); await choisir(reglages.avatar); await monde.preparerOmbres(); await portrait(); await accrocher(); appliquer(); addEventListener("resize", () => { monde.taille(); aRevoir = true; }); requestAnimationFrame(boucle); b.disabled = false; const suitePossible = partieGardee(); b.textContent = suitePossible ? "Reprendre" : "Entrer"; $("#b-neuve").hidden = !suitePossible; $("#noir").classList.remove("plein"); b.focus({ preventScroll: true });
    if (__ESSAI__) (window as unknown as { __jeu: unknown }).__jeu = { monde, joueur, reglage, avancer, son, ardoise, etat: () => ({ mode, etape, essais, etoiles, F, pause, chutes: joueur.chutes }), aller: (e: Etape) => objectif(e), agir: () => proche()?.faire(), texte: () => proche()?.texte, ouvrirPorte: () => { monde.ouvrir1 = true; monde.labo.porteOuverte(); }, bougerLapin, bougerOscar, pousser, mesurerLabo, sauver, pauser, dire, bougerGrille, touches, sauter: (o: boolean) => (saut = o), figer: () => { pause = true; }, attraper, tenirRoue, finir, valider, voirEcran, fermerEcran, retirer, choisir };
  } catch (e) { console.error(e); b.textContent = "Le jeu n'a pas pu se charger"; $(".avis").textContent = "Vérifie la connexion, puis recharge la page. Le jeu a besoin d'un navigateur récent, avec la 3D."; $("#noir").classList.remove("plein"); }
}
void charger();
