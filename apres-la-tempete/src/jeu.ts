import * as THREE from "three";
import { AB_MAX, AB_MIN, AM_MIN, CABLE_MAX, PAS_AB, PAS_AM, afficher, amMax, arrondi, calculer, caler, court, diagnostic, fr, mesurer, tache, thales, tirer, verdict } from "./maths.ts";
import type { Mesure, Tirage } from "./maths.ts";
import { ANNEAU, AXE_Z, ESCALIER, FIN_JETEE, PONT, PORTE, TREUIL, YEUX, galerie, hauteurMarche, marchable, montee, rayonTour, trappe } from "./plan.ts";
import { Monde } from "./monde/monde.ts";
import type { Qualite } from "./monde/monde.ts";
import { Son } from "./son.ts";
import { aides, croquis, exemple, objectifs, radio, redaction, retour } from "./textes.ts";
import type { Etape } from "./textes.ts";

declare const __ESSAI__: boolean; declare const __IMAGES__: string;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const doux = (t: number) => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

const toile = $<HTMLCanvasElement>("#toile");

/* ── Réglages gardés d'une fois à l'autre ── */
interface Reglages { q?: Qualite; son: boolean; sens: number }
const CLE = "apres-la-tempete", reglages: Reglages = { son: true, sens: 1 };
try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE) ?? "{}")); } catch { /* stockage refusé : réglages par défaut */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* idem */ } };

const mobile = matchMedia("(pointer: coarse)").matches, tactile = () => document.body.classList.contains("tactile");

type Mode = "accueil" | "marche" | "laser" | "treuil" | "scene" | "fin";
type Niveau = "sol" | "escalier" | "galerie";
const son = new Son(); son.actif = reglages.son;
let monde: Monde, mode: Mode = "accueil", niveau: Niveau = "sol", pause = false, etape: Etape = "kit", tirage: Tirage = tirer();
let mesure: Mesure | null = null, essais = 0, indice = 0, ouvert = false, nuit = false, fondu = false, enBas = false;
const joueur = { x: 0, z: 101, cap: 0, tangage: .03, phase: 0, vx: 0, vz: 0, phi: 0, y: 0 };
/** Le laser : distance AB, direction de la prise vers lui, inclinaison du faisceau. */
const laser = { AB: 0, ux: 0, uz: 1, pente: 0, avant: 0, touche: 0, regard: 0 };
const cable = { L: 0, sens: 0, tenu: 0, bouton: 0, cran: 0 };
let tendu = false, sceneFaire: ((dt: number) => void) | null = null, passer: (() => void) | null = null;
const dites = new Set<string>();

/* ── Affichage ── */
const objectif = (e: Etape) => { etape = e; $("#objectif-texte").textContent = objectifs[e]; };
let finRadio = 0; const file: string[] = [];
function dire(...textes: string[]): void { file.push(...textes); if (!finRadio) suite(); }
/** Une seule fois par partie. */
function direUneFois(t: string): void { if (!dites.has(t)) { dites.add(t); taire(); dire(t); } }
function taire(): void { file.length = 0; clearTimeout(finRadio); finRadio = 0; $("#radio").hidden = true; }
function suite(): void { const t = file.shift(); $("#radio").hidden = !t; finRadio = 0; if (!t) return; son.radio(); $("#radio p").textContent = t; finRadio = window.setTimeout(suite, 2200 + t.length * 58); }
/** L'ardoise tient dans un coin : on continue à marcher et à voir la mer. */
function carnet(oui: boolean): void {
  if (oui && mode !== "marche" && mode !== "treuil" && !enBas) return; ouvert = oui; $("#carnet").hidden = !oui; document.body.classList.toggle("en-carnet", oui);
  if (oui) { if (!tactile()) $("#calculatrice").hidden = false; dessiner(); } else toile.focus();
}
function dessiner(): void {
  $("#croquis").innerHTML = croquis(mesure ?? (laser.AB ? { AB: laser.AB } : {}), indice >= 2);
  $("#aide-texte").hidden = !indice; if (indice) $("#aide-texte").textContent = aides[indice - 1]!; $("#b-aide").hidden = !mesure || indice >= aides.length; $("#b-aide span").textContent = indice ? "Autre indice" : "Indice"; $("#b-exemple").hidden = essais < 2;
}

/* ── Calculatrice ── */
const calcul = $<HTMLInputElement>("#calcul"), sortie = $("#resultat"); let dernier = 0, fait = false;
for (const t of ["7", "8", "9", "÷", "(", "⌫", "4", "5", "6", "×", ")", "C", "1", "2", "3", "−", "Rép", "0", ",", "+", "="]) if (t) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.t = t; if (t === "⌫") b.ariaLabel = "Effacer le dernier caractère"; if (t === "C") b.ariaLabel = "Tout effacer"; b.className = t === "=" ? "egal" : /[\d,]/.test(t) ? "" : "op"; if (["0", "Rép", "="].includes(t)) b.style.gridColumn = "span 2"; $("#touches").append(b); }
function evaluer(): void { fait = true; try { dernier = calculer(calcul.value.replace(/Rép/g, `(${dernier})`)); sortie.textContent = afficher(dernier); } catch { sortie.textContent = calcul.value.trim() ? "Calcul à revoir" : ""; } }
$("#touches").addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).dataset.t; if (!t) return; son.clic(); const a = calcul.selectionStart ?? calcul.value.length, b = calcul.selectionEnd ?? a;
  if (t === "=") return evaluer(); if (t === "C") { calcul.value = ""; sortie.textContent = ""; return; }
  const debut = t === "⌫" && a === b ? calcul.value.slice(0, a).replace(/(Rép|.)$/, "") : calcul.value.slice(0, a), ajout = t === "⌫" ? "" : t;
  calcul.value = debut + ajout + calcul.value.slice(b); calcul.setSelectionRange(debut.length + ajout.length, debut.length + ajout.length);
});
calcul.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "=") { e.preventDefault(); evaluer(); } });
calcul.addEventListener("input", () => { const p = calcul.selectionStart; calcul.value = calcul.value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/-/g, "−"); calcul.setSelectionRange(p, p); });

/** L'ardoise est ouverte : le calcul se tape directement, sans cliquer. Après un résultat, une opération repart de lui. */
function taper(e: KeyboardEvent): boolean {
  if (!ouvert || e.ctrlKey || e.metaKey || e.altKey) return false; const k = e.key, vider = () => { calcul.value = ""; sortie.textContent = ""; };
  if (k === "Enter" || k === "=") { evaluer(); return true; } if (k === "Delete") { vider(); return true; }
  if (k === "Backspace") { fait = false; calcul.value = calcul.value.replace(/(Rép|.)$/, ""); return true; }
  const t = ({ "*": "×", x: "×", X: "×", "/": "÷", ":": "÷", "-": "−", ".": "," } as Record<string, string>)[k] ?? k; if (!/^[\d+×÷−(),]$/.test(t)) return false;
  if (fait) { vider(); if (/[+×÷−]/.test(t)) calcul.value = "Rép"; fait = false; } calcul.value += t; calcul.scrollLeft = 1e4; return true;
}

/* ── Le jeu ── */
const enTour = (a: number, r: number) => ({ x: Math.sin(a) * r, z: AXE_Z + Math.cos(a) * r }), pres = (p: { x: number; z: number }, d: number) => Math.hypot(joueur.x - p.x, joueur.z - p.z) < d;
/** Remet le lieu à neuf, avec un phare d'une autre hauteur. */
function preparer(): void {
  taire(); const h = tirage.poulie; do tirage = tirer(); while (Math.abs(tirage.poulie - h) < 1); mesure = null; tendu = nuit = enBas = false; sceneFaire = null; Object.assign(laser, { AB: 0, touche: 0 }); Object.assign(cable, { L: 0, sens: 0, tenu: 0, bouton: 0 });
  monde.lumiere = monde.courant = monde.nappe.force = 0; monde.bateau.groupe.visible = false; monde.rebatir(tirage.poulie); monde.heure("soir"); changer("sol"); carnet(false); const m = monde.materiel; m.detendre(); m.pointer(null, false); m.laser.visible = m.mireObj.visible = false; m.effacer();
  calcul.value = ""; sortie.textContent = ""; $("#exemple").hidden = true; document.body.classList.remove("en-bas");
}
function nouvellePartie(): void {
  essais = indice = 0; dites.clear(); preparer(); monde.materiel.valise.forEach((c) => (c.visible = true)); Object.assign(joueur, { x: 0, z: 101, cap: 0, tangage: .03, vx: 0, vz: 0 });
  $("#bilan").hidden = true; $("#b-carnet").hidden = false; $("#hud").hidden = false; objectif("kit"); passerEn("marche"); capturer(); dire(radio.debut, radio.mission);
}
/** Un câble ne sert qu'une fois : essayer des longueurs au hasard n'avance à rien, car le phare suivant a une autre hauteur. */
function phareSuivant(): void {
  indice = Math.min(aides.length, indice + 1); preparer(); monde.materiel.valise.forEach((c) => (c.visible = false)); monde.materiel.craie(1, "B", .8, .25); tendu = true; Object.assign(joueur, { x: .5, z: 16, cap: 0, tangage: .3, vx: 0, vz: 0 }); objectif("laser"); passerEn("marche"); dire(radio.suivant);
}
function passerEn(m: Mode): void { mode = m; arreter(); const c = document.body.classList; c.toggle("en-scene", m === "scene" || m === "fin"); c.toggle("au-treuil", m === "treuil"); $("#commandes").hidden = m !== "treuil"; }
function changer(n: Niveau): void { niveau = n; monde.tour.groupe.visible = n === "escalier"; son.lieu(n); joueur.vx = joueur.vz = 0; }
/** Passage d'une porte : un bref noir, puis l'autre côté. */
function franchir(f: () => void): void { if (fondu) return; fondu = true; arreter(); son.porte(); $("#noir").classList.add("bref", "plein"); setTimeout(() => { f(); setTimeout(() => { $("#noir").classList.remove("plein"); fondu = false; }, 120); }, 420); }

interface Action { texte: string; faire: () => void; touche?: string }
/** Ce que l'on peut faire ici : une action principale, parfois une seconde, ou une consigne. */
function possibles(): { a?: Action; b?: Action; consigne?: string } {
  if (fondu) return {}; if (mode === "scene") return enBas ? { a: { texte: "Aller au phare suivant", faire: () => franchir(phareSuivant) } } : {};
  if (mode === "laser") return { consigne: laser.touche ? undefined : document.body.classList.contains("tactile") ? "Glisse ton doigt vers le haut" : "Monte la souris, ou flèche du haut" };
  if (mode === "treuil") return { b: { texte: "S'éloigner du treuil", faire: lacher, touche: "S" } };
  if (mode !== "marche") return {};
  if (niveau === "escalier") { if (joueur.phi < -.55) return { a: { texte: "Sortir du phare", faire: () => franchir(sortirEnBas) } }; return joueur.phi > montee(tirage.poulie) + .45 ? { a: { texte: "Ouvrir la trappe", faire: () => franchir(sortirEnHaut) } } : {}; }
  if (niveau === "galerie") { if (!nuit && pres({ x: TREUIL.x + .1, z: AXE_Z + 2.5 }, 1)) return { a: { texte: "Prendre la manivelle", faire: prendreTreuil } }; return pres(enTour(trappe(tirage.poulie), 2.8), .9) ? { a: { texte: "Redescendre", faire: () => franchir(() => { changer("escalier"); joueur.phi = montee(tirage.poulie) + .3; joueur.cap = ESCALIER.depart + joueur.phi + Math.PI / 2 - .55; joueur.tangage = -.3; }) } } : {}; }
  if ((etape === "monter" || etape === "treuil" || nuit) && pres(enTour(PORTE, 5.3), 1.5)) return essais && !nuit ? { a: { texte: "Remonter au treuil", faire: () => franchir(auTreuil) } } : { a: { texte: "Entrer dans le phare", faire: () => franchir(entrer) } };
  if (nuit) return {}; const m = monde.materiel;
  if (etape === "kit") return pres({ x: 1.55, z: 86.6 }, 2.6) ? { a: { texte: "Prendre le matériel", faire: prendre } } : {};
  if (etape === "crochet") return pres({ x: 0, z: 0 }, 2.4) ? { a: { texte: "Accrocher le mètre", faire: accrocher } } : {};
  if (etape === "laser") { const d = Math.hypot(joueur.x, joueur.z); return joueur.z < 3 || d < AB_MIN ? { consigne: d < 4 ? undefined : "Trop près du phare : recule encore" } : d > AB_MAX + .2 ? { consigne: `Le mètre s'arrête à ${AB_MAX} m : rapproche-toi` } : { a: { texte: "Poser le laser ici", faire: poserLaser } }; }
  if (etape === "mire") { const AM = devant(); return AM > amMax(tirage, laser.AB) ? { consigne: "Le rayon passe au-dessus de la mire : reviens vers le laser" } : { a: { texte: "Planter la mire ici", faire: planter } }; }
  if (m.mireObj.visible && pres(m.mireObj.position, 1.9)) return { b: { texte: "Déplacer la mire", faire: () => { effacerMesure(); objectif("mire"); } } };
  return pres(m.laser.position, 1.9) ? { b: { texte: "Déplacer le laser", faire: () => { effacerMesure(); m.mireObj.visible = m.laser.visible = false; m.pointer(null, false); laser.AB = 0; m.effacer(); tendu = true; objectif("laser"); son.prise(); if (ouvert) dessiner(); } } } : {};
}
function effacerMesure(): void { mesure = null; son.prise(); for (const k of [2, 4, 5]) monde.materiel.effacer(k); if (ouvert) dessiner(); }
function prendre(): void { son.prise(); monde.materiel.valise.forEach((c) => (c.visible = false)); objectif("crochet"); taire(); dire(radio.kit); }
function accrocher(): void { son.prise(); tendu = true; objectif("laser"); monde.materiel.craie(1, "B", .8, .25); taire(); dire(radio.crochet); }
function poserLaser(): void {
  const d = Math.hypot(joueur.x, joueur.z), AB = Math.min(AB_MAX, Math.max(AB_MIN, caler(d, PAS_AB))), m = monde.materiel; Object.assign(laser, { AB, ux: joueur.x / d, uz: joueur.z / d, pente: .1, avant: .1, touche: 0, regard: .1 }); tendu = false; son.prise();
  const x = laser.ux * AB, z = laser.uz * AB; m.poserLaser(x, z); m.tendre(x, z); m.craie(0, "A", x + .75, z - .05); m.craie(3, `AB = ${court(AB)} m`, x / 2 + 1.05, z / 2); carnet(false); objectif("viser"); passerEn("laser"); taire();
}
/** Où le faisceau s'arrête : sur la poulie, ou sur le mur de la tour. */
function impact(): THREE.Vector3 {
  const { AB, ux, uz } = laser; if (laser.touche) return monde.phare.poulie.clone(); let d = AB + 2;
  for (let i = 0; i < 4; i++) { const y = d * Math.tan(laser.pente), r = y > galerie(tirage.poulie) ? 1.8 : rayonTour(y, tirage.poulie), b = uz * AXE_Z, c = AXE_Z * AXE_Z - r * r, q = b * b - c; d = AB + (q > 0 ? -b - Math.sqrt(q) : 5); }
  return v(ux * (AB - d), PONT + d * Math.tan(laser.pente), uz * (AB - d));
}
function laserRegle(): void { objectif("mire"); passerEn("marche"); Object.assign(joueur, { x: borne(laser.ux * (laser.AB + 1.5) + .55, -1.8, 1.8), z: laser.uz * (laser.AB + 1.5), cap: 0, tangage: .12 }); dire(radio.vise); }
/** La mire est portée devant soi : à quelle distance du laser est-elle ? */
const devant = () => { const s = laser.AB - (joueur.x * laser.ux + joueur.z * laser.uz) + 1.35; return caler(borne(s, AM_MIN, laser.AB - 2), PAS_AM); };
const surLigne = (AM: number) => ({ x: laser.ux * (laser.AB - AM), z: laser.uz * (laser.AB - AM) });
function porterMire(AM: number): void { const { x, z } = surLigne(AM); monde.materiel.poserMire(x, z, Math.atan2(laser.ux, laser.uz), AM <= amMax(tirage, laser.AB) ? tache(tirage, laser.AB, AM) : null); }
function planter(): void {
  const AM = devant(), m = monde.materiel, { x, z } = surLigne(AM); mesure = mesurer(tirage, laser.AB, AM); porterMire(AM); son.prise(); taire();
  // On s'approche de la tache verte pour lire la mire
  const cam = monde.camera, p0 = cam.position.clone(), q0 = cam.quaternion.clone(), but = v(x, PONT + mesure.MN, z), p1 = v(x + laser.ux * 1.25 + .12, PONT + mesure.MN + .05, z + laser.uz * 1.25), o = new THREE.Object3D(); o.position.copy(p1); o.lookAt(but.clone().multiplyScalar(-1).addScaledVector(p1, 2)); let t = 0; passerEn("scene");
  sceneFaire = (dt) => { t += dt; const k = doux(t / 1.1) * (1 - doux((t - 2.7) / .8)); cam.position.lerpVectors(p0, p1, k); cam.quaternion.slerpQuaternions(q0, o.quaternion, k); if (t > 1.2 && !m_ecrit) { m_ecrit = true; son.clic(); m.craie(2, "M", x - .5, z + .05); m.craie(4, `AM = ${court(AM)} m`, x + laser.ux * AM / 2 + 1.05, z + laser.uz * AM / 2); m.craie(5, `MN = ${court(mesure!.MN)} m`, x + 1.15, z - .55); } if (t > 3.6) { sceneFaire = null; passerEn("marche"); objectif("monter"); dire(radio.mire); carnet(true); } }; let m_ecrit = false;
}
function entrer(): void { changer("escalier"); joueur.phi = -.35; joueur.cap = ESCALIER.depart + joueur.phi - Math.PI / 2 + .55; joueur.tangage = .1; if (!nuit) direUneFois(radio.tour); }
function sortirEnBas(): void { changer("sol"); Object.assign(joueur, enTour(PORTE, 5.7), { cap: PORTE + Math.PI, tangage: 0 }); }
function sortirEnHaut(): void { changer("galerie"); const a = trappe(tirage.poulie); Object.assign(joueur, enTour(a, 2.9), { cap: a + Math.PI, tangage: -.08 }); if (etape === "monter") objectif("treuil"); if (!nuit) direUneFois(radio.galerie); }

/** Après un premier phare, l'escalier est connu : on arrive directement en haut. */
function auTreuil(): void { changer("galerie"); lacher(); monde.nappe.force = 1; objectif("treuil"); }

/* ── Le treuil ── */
function prendreTreuil(): void { passerEn("treuil"); son.prise(); monde.phare.treuil.frein(0); direUneFois(radio.treuil); }
function lacher(): void { passerEn("marche"); Object.assign(joueur, { x: TREUIL.x + .1, z: AXE_Z + 2.35, cap: Math.PI, tangage: -.3 }); }
function tourner(dt: number): void {
  const t = (k: string) => touches.has(k), s = cable.bouton || (t("KeyE") || t("ArrowDown") ? 1 : t("KeyR") || t("ArrowUp") ? -1 : 0), avantL = cable.L;
  if (s !== cable.sens) { cable.sens = s; cable.tenu = 0; cable.L = s ? caler(cable.L + s * .1, .1) : caler(cable.L, .1); }
  else if (s) { cable.tenu += dt; if (cable.tenu > .28) cable.L += s * dt * Math.min(5, .45 * Math.exp((cable.tenu - .28) * 1.3)); }
  cable.L = borne(cable.L, 0, CABLE_MAX); if ((cable.cran += Math.abs(cable.L - avantL)) > .24) { cable.cran = 0; son.cran(cable.tenu); } $("#b-descendre").classList.toggle("tenu", s > 0); $("#b-monter").classList.toggle("tenu", s < 0);
}
function freiner(): void {
  if (mode !== "treuil") return; cable.L = arrondi(cable.L, 1); if (cable.L < 1) { taire(); dire("Descends d'abord du câble avec la manivelle."); return; }
  essais++; carnet(false); taire(); son.prise(); monde.phare.treuil.frein(1); const L = cable.L, V = verdict(L, tirage), P = monde.phare.poulie, cam = monde.camera; passerEn("scene"); let t = 0, fini = false; const duree = calme ? 2.5 : 5.2;
  // On passe par-dessus le garde-corps, puis on descend le long du câble, à travers la brume
  const manque = Math.max(0, tirage.poulie - L), recul = 3.3 + Math.min(24, manque * .95), p0 = cam.position.clone(), p1 = v(1.5, P.y - .6, 2.6), p2 = v(1.7, PONT + 1.05, recul), q0 = cam.quaternion.clone(), vise = v(0, 0, 0), bas = v(0, PONT + .35 + manque * .46, 0);
  sceneFaire = (dt) => {
    t += dt; const a = doux(t / 1.3), k = doux((t - .9) / (duree - .9)); cam.position.lerpVectors(p0, p1, a); if (k) cam.position.lerp(p2, k); vise.set(0, cam.position.y - 1.5, 0).lerp(bas, doux((k - .5) * 2)); cam.lookAt(vise); if (a < 1) cam.quaternion.slerpQuaternions(q0, cam.quaternion.clone(), a); fov(innerWidth < innerHeight ? 70 : 54); monde.nappe.force = 1 - .75 * doux((k - .6) / .3);
    if (t > duree && !fini) { fini = true; passer = null; $("#b-passer").hidden = true; if (V === "bon") { son.prise(); dire(radio.bon); setTimeout(rallumer, calme ? 1200 : 3000); } else { son.erreur(); enBas = true; document.body.classList.add("en-bas"); dire(V === "court" ? radio.court : radio.long, retour(mesure ? diagnostic(L, mesure) : "inconnue", V)); } }
  };
  passer = () => { t = duree; }; $("#b-passer").hidden = false;
}

function boutons(...liste: [string, () => void, boolean?][]): void { const l = $("#bilan .feuille > .ligne"); l.textContent = ""; for (const [t, f, fort] of liste) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; if (fort) b.className = "fort"; b.onclick = f; l.append(b); } (l.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true }); }
/** Le sujet reste visible à côté du panneau : à gauche sur ordinateur, au-dessus sur téléphone. */
const placer = (k: number) => innerWidth <= 640 ? monde.decaler(0, .16 * k) : monde.decaler(Math.min(.2, 220 / innerWidth) * k, 0);
function rallumer(): void {
  $("#noir").classList.remove("bref"); $("#noir").classList.add("plein"); son.contact();
  setTimeout(() => {
    nuit = true; const m = monde.materiel; monde.heure("nuit"); m.detendre(); m.pointer(null, false); m.effacer(); m.mireObj.visible = m.laser.visible = false; monde.nappe.force = 0; monde.courant = 1; monde.bateau.groupe.visible = true; let t = 0, corne = false, appel = false; const cam = monde.camera, haut = innerWidth < innerHeight;
    sceneFaire = (dt) => {
      t += dt; monde.lumiere = doux((t - 1.6) / 3.2); monde.bateau.avancer(.08 + .84 * doux(t / 30)); if (t > 6 && !appel) { appel = true; dire(radio.bateau); } if (t > 11 && !corne) { corne = true; son.corne(); }
      const k = calme ? .5 : doux(t / 28); cam.position.set(19 - 8 * k, 6.2 + 2.6 * k, 58 + 9 * k); fov(haut ? 74 : 58); cam.lookAt(4 * (1 - k) + 3, haut ? 12 : 13.5, 0); placer(mode === "fin" ? 1 : 0); if (t > 25 && mode === "scene") victoire();
    };
    passer = () => { victoire(); }; $("#b-passer").hidden = false; sceneFaire(0); $("#noir").classList.remove("plein");
  }, 900);
}
function victoire(): void {
  passer = null; $("#b-passer").hidden = true; passerEn("fin"); document.exitPointerLock?.(); const boite = $("#bilan"); boite.className = "panneau cote"; boite.hidden = false; $("#bilan h2").textContent = "Le chalutier rentre au port";
  $("#bilan .corps").innerHTML = `<p>${essais === 1 ? "Bonne longueur de câble du premier coup." : `Bonne longueur de câble, au ${essais}e phare.`} Le phare éclaire de nouveau l'entrée.</p>${mesure ? `<details><summary>Voir le calcul rédigé</summary><div class="redac">${redaction(mesure)}</div></details>` : ""}`;
  boutons(["Rejouer avec d'autres mesures", () => { sceneFaire = null; monde.decaler(); nouvellePartie(); }, true], ["Rester en haut du phare", () => { monde.decaler(); boite.hidden = true; sceneFaire = null; monde.lumiere = 1; changer("galerie"); passerEn("marche"); capturer(); Object.assign(joueur, enTour(.7, 2.9), { cap: .7 + Math.PI, tangage: -.12 }); objectif("fini"); $("#b-carnet").hidden = true; }]);
}

/* ── Commandes : clavier, souris, doigts ── */
const touches = new Set<string>(), manche = { x: 0, y: 0 }; let doigtM = -1, doigtR = -1; const orig = { x: 0, y: 0 }, der = { x: 0, y: 0 };
const arreter = () => { touches.clear(); manche.x = manche.y = cable.bouton = 0; doigtM = -1; $("#manette").classList.remove("la"); };
function regarder(dx: number, dy: number): void {
  const s = reglages.sens * .0023;
  if (mode === "laser") { if (!laser.touche) laser.pente = borne(laser.pente - dy * s * .55, .02, 1.25); } else if (mode === "marche" && !fondu) { joueur.cap -= dx * s; joueur.tangage = borne(joueur.tangage - dy * s, -1.35, 1.45); }
}
/* La souris dirige le regard dès le début : le navigateur la confie au jeu au clic sur « Commencer ». S'il refuse, on suit le curseur. */
let libre = false, perdue = 0, curseur = .5; const enJeu = () => ["marche", "laser", "treuil", "scene"].includes(mode);
function capturer(encore = 2): void {
  if (tactile() || document.pointerLockElement === toile) return;
  const rate = () => { libre = true; if (encore) setTimeout(() => { if (!pause && enJeu()) capturer(encore - 1); }, 1400); };
  try { const p = toile.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(rate); } catch { rate(); }
}
document.addEventListener("pointerlockerror", () => (libre = true));
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement === toile) { libre = false; if (pause || mode === "fin") document.exitPointerLock(); return; } perdue = performance.now(); if (!pause && enJeu()) pauser(true); });
const RACCOURCIS: Record<string, () => void> = {
  p: () => pauser(true), c: () => { if (!nuit) carnet(!ouvert); }, e: () => possibles().a?.faire(), r: () => { if (mode !== "treuil") possibles().b?.faire(); }, f: freiner, s: () => { if (mode === "treuil") lacher(); }, " ": () => { if (passer) $("#b-passer").click(); },
  i: () => { if (ouvert) $("#b-aide").click(); }, v: () => { if (ouvert && !$("#b-exemple").hidden) $("#b-exemple").click(); }, l: () => { if (ouvert) $("#carnet a").click(); },
};
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase(), cible = e.target as HTMLElement; if (mode === "accueil" || mode === "fin") return;
  // Échap rend d'abord la souris : la pause est alors déjà ouverte
  if (e.code === "Escape" || (pause && k === "p")) { if (performance.now() - perdue > 400) pauser(!pause); return; }
  if (pause || cible.closest?.("input") || ((e.code === "Space" || e.code === "Enter") && cible.closest?.("button, a, summary"))) return;
  if (taper(e)) { e.preventDefault(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!e.repeat || (k !== "e" && k !== "r")) touches.add(e.code); if (!e.repeat) RACCOURCIS[k]?.(); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
addEventListener("keyup", (e) => touches.delete(e.code)); addEventListener("blur", arreter);
toile.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse") { if (enJeu() && !pause) capturer(0); return; }
  document.body.classList.add("tactile"); toile.setPointerCapture(e.pointerId);
  if (mode === "marche" && e.clientX < innerWidth * .42 && doigtM < 0) { doigtM = e.pointerId; orig.x = e.clientX; orig.y = e.clientY; const m = $("#manette"); m.classList.add("la"); m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; ($("#manette i")).style.transform = ""; } else if (doigtR < 0) { doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; }
});
addEventListener("pointermove", (e) => {
  if (document.pointerLockElement === toile) { regarder(borne(e.movementX, -160, 160), borne(e.movementY, -160, 160)); return; }
  if (libre && e.pointerType === "mouse") { curseur = e.clientX / innerWidth; if (!pause) regarder(borne(e.movementX, -160, 160), borne(e.movementY, -160, 160)); return; }
  if (e.pointerId === doigtM) { const x = e.clientX - orig.x, y = e.clientY - orig.y, l = Math.hypot(x, y) || 1, k = Math.min(1, l / 50); manche.x = x / l * k; manche.y = y / l * k; $("#manette i").style.transform = `translate(${x / l * k * 42}px,${y / l * k * 42}px)`; }
  else if (e.pointerId === doigtR) { regarder((e.clientX - der.x) * 1.7, (e.clientY - der.y) * 1.7); der.x = e.clientX; der.y = e.clientY; }
});
for (const t of ["pointerup", "pointercancel"] as const) addEventListener(t, (e) => { if (e.pointerId === doigtM) { doigtM = -1; manche.x = manche.y = 0; $("#manette").classList.remove("la"); } if (e.pointerId === doigtR) doigtR = -1; });
$("#b-action").onclick = () => possibles().a?.faire(); $("#b-action2").onclick = () => possibles().b?.faire(); $("#b-carnet").onclick = () => carnet(!ouvert); $("#b-passer").onclick = () => { const p = passer; passer = null; $("#b-passer").hidden = true; p?.(); };
$("#b-aide").onclick = () => { indice = Math.min(aides.length, indice + 1); dessiner(); }; $("#b-exemple").onclick = () => { $("#exemple").innerHTML = exemple(); $("#exemple").hidden = !$("#exemple").hidden; };
$("#b-calcul").onclick = () => { const s = $("#calculatrice"), b = $("#b-calcul"); s.hidden = !s.hidden; b.ariaExpanded = String(!s.hidden); document.body.classList.toggle("en-calcul", !s.hidden); if (!s.hidden) { s.scrollIntoView({ block: "nearest" }); } };
for (const [id, s] of [["#b-descendre", 1], ["#b-monter", -1]] as const) { const b = $(id); b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); cable.bouton = s; }); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, () => (cable.bouton = 0)); b.addEventListener("contextmenu", (e) => e.preventDefault()); b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); cable.bouton = s; } }); b.addEventListener("keyup", () => (cable.bouton = 0)); }
$("#b-frein").onclick = freiner; document.addEventListener("mouseleave", () => (curseur = .5));
// Après un clic, le clavier revient au jeu
for (const z of ["#hud", "#carnet"]) $(z).addEventListener("click", (e) => { if (e.detail && !(e.target as HTMLElement).closest("input")) (document.activeElement as HTMLElement | null)?.blur(); });
function pauser(oui: boolean): void { pause = oui; $("#pause").hidden = !oui; son.pause(oui); arreter(); if (oui) { document.exitPointerLock?.(); $("#b-reprendre").focus(); } else { toile.focus(); capturer(); } }
$("#b-pause").onclick = () => pauser(true); $("#b-reprendre").onclick = () => pauser(false); $("#b-nouveau").onclick = () => { pauser(false); nouvellePartie(); };
const ecrireSon = () => { $("#b-son").textContent = `Son : ${reglages.son ? "activé" : "coupé"}`; }; ecrireSon(); $("#b-son").onclick = () => { reglages.son = !reglages.son; son.regler(reglages.son); ecrireSon(); garder(); };
const sens = $<HTMLInputElement>("#sens"); sens.value = String(reglages.sens); sens.oninput = () => { reglages.sens = Number(sens.value); garder(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && enJeu() && !pause) pauser(true); });

/* ── Boucle ── */
const RAYON = 1.45; let foulee = 0, affiche = "";
const fov = (f: number) => { const c = monde.camera; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } };
function surGalerie(x: number, z: number): boolean { const r = Math.hypot(x, z - AXE_Z); return r > ANNEAU.min && r < ANNEAU.max && Math.hypot(x - TREUIL.x, z - AXE_Z - TREUIL.z) > .72 && Math.hypot(x, z - AXE_Z - 3.68) > .35; }
function marcher(dt: number): void {
  const t = (...c: string[]) => c.some((k) => touches.has(k)) ? 1 : 0; let x = t("KeyD", "ArrowRight") - t("KeyA", "ArrowLeft") + manche.x, y = t("KeyS", "ArrowDown") - t("KeyW", "ArrowUp") + manche.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (fondu) x = y = 0;
  const court = t("ShiftLeft", "ShiftRight") || Math.hypot(manche.x, manche.y) > .97, vit = niveau === "sol" ? (court ? 5.2 : 3) : niveau === "escalier" ? (court ? 3.4 : 2.3) : 1.9, s = Math.sin(joueur.cap), c = Math.cos(joueur.cap), k = 1 - Math.exp(-dt * 11);
  joueur.vx += ((x * c + y * s) * vit - joueur.vx) * k; joueur.vz += ((-x * s + y * c) * vit - joueur.vz) * k; let v0 = Math.hypot(joueur.vx, joueur.vz);
  if (niveau === "escalier") {
    // On suit l'hélice : seule compte la vitesse le long des marches, et le regard tourne avec elles
    const max = montee(tirage.poulie), a = ESCALIER.depart + joueur.phi, vt = joueur.vx * Math.cos(a) - joueur.vz * Math.sin(a), phi = borne(joueur.phi + vt * dt / RAYON, -1.35, max + 1.25), d = phi - joueur.phi; v0 = Math.abs(d) * RAYON / Math.max(dt, .001); joueur.phi = phi; joueur.cap += d; const q = enTour(a + d, RAYON); joueur.x = q.x; joueur.z = q.z;
    if (phi > 5) monde.nappe.force = 1;
  } else { const libre = niveau === "galerie" ? surGalerie : marchable, nx = joueur.x + joueur.vx * dt, nz = joueur.z + joueur.vz * dt; if (libre(nx, joueur.z)) joueur.x = nx; else joueur.vx = 0; if (libre(joueur.x, nz)) joueur.z = nz; else joueur.vz = 0; }
  foulee += v0 * dt; if (foulee > (niveau === "escalier" ? .58 : v0 > 4 ? 1.05 : .74)) { foulee = 0; son.pas(niveau === "sol" && joueur.z > FIN_JETEE + 3); } joueur.phase += v0 * dt * (niveau === "escalier" ? 5.4 : 4.2);
}

function image(dt: number): void {
  const cam = monde.camera, m = monde.materiel, P = monde.phare.poulie, hG = PONT + galerie(tirage.poulie), droit = innerWidth < innerHeight;
  if (mode === "marche") {
    if (!pause) marcher(dt); if (libre && (curseur < .04 || curseur > .96)) regarder((curseur < .5 ? -1 : 1) * dt * 620, 0); if (tendu) m.tendre(joueur.x, joueur.z); if (etape === "mire" && niveau === "sol") porterMire(devant()); if (niveau === "sol" && !nuit) monde.nappe.force = 0; const b = calme ? 0 : Math.min(1, Math.hypot(joueur.vx, joueur.vz) / 3);
    const y = niveau === "sol" ? PONT : niveau === "galerie" ? hG : PONT + hauteurMarche(joueur.phi + .1, montee(tirage.poulie)) + .06; cam.position.set(joueur.x + Math.cos(joueur.phase * .5) * .016 * b, y + YEUX + Math.sin(joueur.phase) * .022 * b, joueur.z); cam.rotation.set(joueur.tangage, joueur.cap, 0, "YXZ"); fov(niveau === "escalier" ? (droit ? 84 : 72) : droit ? 76 : 62);
  } else if (mode === "laser") {
    if (touches.has("ArrowUp") || touches.has("KeyW")) regarder(0, -dt * 260); if (touches.has("ArrowDown") || touches.has("KeyS")) regarder(0, dt * 260); const e = Math.atan2(tirage.poulie, laser.AB);
    // Un geste rapide ne saute pas par-dessus la poulie : le rayon s'y accroche au passage
    if (!laser.touche && (Math.abs(laser.pente - e) < .02 || (laser.avant - e) * (laser.pente - e) < 0)) { laser.touche = .001; laser.pente = e; son.clic(); son.contact(); } else if (laser.touche && (laser.touche += dt) > 1.7) laserRegle(); laser.avant = laser.pente;
    if (mode === "laser") { const p = impact(), { AB, ux, uz } = laser; m.pointer(p, !!laser.touche); cam.position.set(ux * (AB + 1.9) + .5, PONT + .95, uz * (AB + 1.9)); laser.regard += (Math.atan2(p.y - cam.position.y, Math.hypot(p.x - cam.position.x, p.z - cam.position.z)) - laser.regard) * (1 - Math.exp(-dt * 6)); cam.rotation.set(laser.regard - .1, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0, "YXZ"); fov(droit ? 66 : 50); }
  } else if (mode === "treuil") {
    if (!pause) tourner(dt); monde.nappe.force = 1; cam.position.set(TREUIL.x + (droit ? -.13 : .12), hG + 1.72, AXE_Z + (droit ? 1.98 : 2.1)); cam.lookAt(TREUIL.x + (droit ? -.15 : .06), hG + 1.02, AXE_Z + TREUIL.z); fov(droit ? 78 : 64);
  }
  sceneFaire?.(dt); if (!nuit) { monde.cable.dessiner(P, Math.max(.05, cable.L), monde.temps, 1); monde.phare.treuil.regler(cable.L); }
  const p = pause ? {} : possibles(), regle = mode === "marche" && niveau === "sol" ? tendu ? ["Distance du phare", `${fr(Math.hypot(joueur.x, joueur.z), 2)} m`] : etape === "mire" ? ["Distance du laser", `${fr(devant(), 1)} m`] : null : null, cle = `${p.a?.texte}|${p.b?.texte}|${p.consigne}|${regle}`;
  if (cle !== affiche) { affiche = cle; for (const [s, a] of [["#b-action", p.a], ["#b-action2", p.b]] as const) { $(s).hidden = !a; $(s + " span").textContent = a?.texte ?? ""; $(s + " kbd").textContent = a?.touche ?? (s === "#b-action" ? "E" : "R"); } $("#consigne").hidden = !p.consigne; $("#consigne").textContent = p.consigne ?? ""; $("#ruban").hidden = !regle; if (regle) { $("#ruban small").textContent = regle[0]!; $("#ruban-valeur").textContent = regle[1]!; } }
  son.ambiance(dt, nuit); monde.adapter(dt); monde.rendre(dt);
}
let avant = 0; function boucle(t: number): void { requestAnimationFrame(boucle); const dt = Math.min(.1, (t - avant) / 1000 || .016); avant = t; if (!pause) image(dt); }

/* ── Accueil ── */
const choix = reglages.q ?? (!mobile && navigator.hardwareConcurrency >= 8 ? "haute" : "moyenne"); $<HTMLInputElement>(`#accueil input[value="${choix}"]`).checked = true; if (mobile) document.body.classList.add("tactile"); else calcul.placeholder = "Tape ton calcul";
$("#b-jouer").onclick = () => {
  const q = $<HTMLInputElement>("#accueil input:checked").value as Qualite, b = $<HTMLButtonElement>("#b-jouer"); reglages.q = q; garder(); son.demarrer(); capturer(0); b.disabled = true; b.textContent = "On prépare l'île…"; $("#charge").hidden = false;
  setTimeout(() => {
    try { monde = new Monde(toile, q, __IMAGES__, tirage.poulie); } catch (e) { b.textContent = "Commencer"; b.disabled = false; $("#charge").hidden = true; const p = $(".niveau"); p.textContent = "Ton appareil n'arrive pas à afficher la 3D. Essaie avec un autre navigateur, ou sur un ordinateur."; console.error(e); return; }
    const pret = () => { monde.matieres.gestion.onLoad = () => {}; nouvellePartie(); image(.016); requestAnimationFrame(boucle); $("#accueil").classList.add("part"); setTimeout(() => ($("#accueil").hidden = true), 900); };
    monde.matieres.gestion.onProgress = (_, n, t) => ($("#charge i").style.width = `${n / t * 100}%`); monde.matieres.gestion.onError = (u) => console.error("image manquante", u); monde.matieres.gestion.onLoad = pret;
  }, 60);
};
if (__ESSAI__) Object.assign(window, { __jeu: { joueur, laser, cable, possibles, thales, image, freiner, get monde() { return monde; }, get mode() { return mode; }, get niveau() { return niveau; }, get etape() { return etape; }, get tirage() { return tirage; }, get mesure() { return mesure; }, get essais() { return essais; } } });
