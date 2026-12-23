import * as THREE from "three";
import { DIST_MAX, DIST_MIN, CABLE_MAX, afficher, arrondi, calculer, deg, diagnostic, fr, lireLongueur, solution, tirer, verdict } from "./maths.ts";
import type { Cible, Mesure, Tirage } from "./maths.ts";
import { FIN_JETEE, PONT, YEUX, marchable } from "./plan.ts";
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

/* ── Réglages gardés d'une fois à l'autre ── */
interface Reglages { q?: Qualite; son: boolean; sens: number }
const CLE = "apres-la-tempete", reglages: Reglages = { son: true, sens: 1 };
try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE) ?? "{}")); } catch { /* stockage refusé : réglages par défaut */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* idem */ } };

type Mode = "accueil" | "marche" | "visee" | "scene" | "fin";
const son = new Son(); son.actif = reglages.son;
let monde: Monde, mode: Mode = "accueil", pause = false, etape: Etape = "kit", tirage: Tirage = tirer();
let mesures: Mesure[] = [], essais = 0, indice = 0, courante = { distance: 0 }, ouvert = false, nuit = false;
const joueur = { x: 0, z: 101, cap: 0, tangage: .03, phase: 0, vx: 0, vz: 0 }, visee = { cap: 0, haut: 0, bouge: 0, colle: null as Cible | null };
let posee = false, tendu = false, sceneFaire: ((dt: number) => void) | null = null, passer: (() => void) | null = null;

/* ── Affichage ── */
const objectif = (e: Etape) => { etape = e; $("#objectif-texte").textContent = objectifs[e]; };
let finRadio = 0; const file: string[] = [];
function dire(...textes: string[]): void { file.push(...textes); if (!finRadio) suite(); }
function taire(): void { file.length = 0; clearTimeout(finRadio); finRadio = 0; $("#radio").hidden = true; }
function suite(): void { const t = file.shift(); $("#radio").hidden = !t; finRadio = 0; if (!t) return; son.radio(); $("#radio p").textContent = t; finRadio = window.setTimeout(suite, 2200 + t.length * 58); }
function carnet(oui: boolean): void {
  if (oui && mode !== "marche") return;
  ouvert = oui; $("#carnet").hidden = !oui; document.body.classList.toggle("en-carnet", oui); if (oui) { document.exitPointerLock?.(); arreter(); dessinerCarnet(); $("#carnet .fermer").focus({ preventScroll: true }); } else { ($("#toile")).focus(); }
}
function dessinerCarnet(): void {
  const m = mesures.at(-1); $("#croquis").innerHTML = croquis(m, indice >= 2);
  $("#mesures").innerHTML = mesures.length ? [...mesures].reverse().slice(0, 4).map((x) => `<li><dl><dt>Distance de la prise à l'appareil</dt><dd>${fr(x.distance, 2)} m</dd><dt>Angle avec l'horizontale</dt><dd>${fr(x.angle, 1)}°</dd><dt>Hauteur de l'appareil</dt><dd>${fr(x.hauteur, 2)} m</dd></dl></li>`).join("") : "<li>Aucune mesure pour l'instant.</li>";
  $("#aide").hidden = !m; $("#aide-texte").hidden = !indice; if (indice) $("#aide-texte").textContent = aides[indice - 1]!;
  $("#b-aide").hidden = indice >= aides.length; $("#b-aide").textContent = indice ? "Un autre indice" : "Demander un indice"; $("#b-exemple").hidden = essais < 2;
}

/* ── Calculatrice ── */
const calcul = $<HTMLInputElement>("#calcul"), sortie = $("#resultat"); let dernier = 0;
for (const t of ["sin(", "cos(", "tan(", "(", ")", "⌫", "7", "8", "9", "÷", "Rép", "C", "4", "5", "6", "×", "−", "", "1", "2", "3", "+", "", "", "0", ",", "="]) if (t) { const b = document.createElement("button"); b.type = "button"; b.textContent = t.replace(/(...)\($/, "$1"); b.dataset.t = t; if (t === "⌫") b.ariaLabel = "Effacer le dernier caractère"; if (t === "C") b.ariaLabel = "Tout effacer"; b.className = t === "=" ? "egal" : /[\d,]/.test(t) ? "" : "op"; if (t === "=") b.style.gridColumn = "span 4"; if (t === "+") b.style.gridColumn = "span 3"; if (t === "−") b.style.gridColumn = "span 2"; $("#touches").append(b); }
function evaluer(): void { try { dernier = calculer(calcul.value.replace(/Rép/g, `(${dernier})`)); sortie.textContent = afficher(dernier); } catch { sortie.textContent = calcul.value.trim() ? "Calcul à revoir" : ""; } }
$("#touches").addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).dataset.t; if (!t) return; son.clic(); const a = calcul.selectionStart ?? calcul.value.length, b = calcul.selectionEnd ?? a;
  if (t === "=") return evaluer(); if (t === "C") { calcul.value = ""; sortie.textContent = ""; return; }
  const debut = t === "⌫" && a === b ? calcul.value.slice(0, a).replace(/(sin\(|cos\(|tan\(|Rép|.)$/, "") : calcul.value.slice(0, a), ajout = t === "⌫" ? "" : t;
  calcul.value = debut + ajout + calcul.value.slice(b); calcul.setSelectionRange(debut.length + ajout.length, debut.length + ajout.length);
});
calcul.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "=") { e.preventDefault(); evaluer(); } });
calcul.addEventListener("input", () => { const p = calcul.selectionStart; calcul.value = calcul.value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/-/g, "−"); calcul.setSelectionRange(p, p); });

/* ── Le jeu ── */
function nouvellePartie(): void {
  taire(); tirage = tirer(); mesures = []; essais = indice = 0; posee = tendu = nuit = false; monde.lumiere = 0; monde.rebatir(tirage.poulie); monde.heure("soir");
  Object.assign(joueur, { x: 0, z: 101, cap: 0, tangage: .03, vx: 0, vz: 0 }); const m = monde.materiel; m.caisse.visible = true; m.appareil.visible = m.ruban.visible = m.crochet.visible = false; m.valise.forEach((c) => (c.visible = true));
  calcul.value = ""; sortie.textContent = ""; $<HTMLInputElement>("#longueur").value = ""; $("#commande-erreur").textContent = ""; $("#aide-texte").hidden = $("#exemple").hidden = true; $("#bilan").hidden = true;
  monde.cable.dessiner(monde.phare.poulie, .9, 0, 1); $("#hud").hidden = false; objectif("kit"); mode = "marche"; dire(radio.debut, radio.mission);
}
const distance = () => Math.hypot(joueur.x, joueur.z);
interface Action { texte: string; faire: () => void }
/** Ce que l'on peut faire ici : une action principale, parfois une seconde, ou une consigne. */
function possibles(): { a?: Action; b?: Action; consigne?: string } {
  if (mode === "visee") return { a: { texte: "Noter la mesure", faire: noter }, b: { texte: "Quitter la lunette", faire: quitterVisee } };
  if (mode !== "marche" || nuit) return {};
  if (etape === "kit") return Math.hypot(joueur.x - 1.55, joueur.z - 86.6) < 2.6 ? { a: { texte: "Prendre le matériel", faire: prendre } } : {};
  if (!tendu && !posee) return distance() < 2.4 ? { a: { texte: "Accrocher le mètre", faire: accrocher } } : {};
  if (tendu) {
    const d = distance(); if (joueur.z < 3 || d < DIST_MIN) return { consigne: d < 4 ? undefined : "Trop près du phare : recule encore" };
    return d > DIST_MAX ? { consigne: `Le mètre s'arrête à ${DIST_MAX} m : rapproche-toi` } : { a: { texte: "Poser l'appareil ici", faire: poser } };
  }
  const p = monde.materiel.appareil.position; return Math.hypot(joueur.x - p.x, joueur.z - p.z) < 1.9 ? { a: { texte: "Regarder dans la lunette", faire: viser }, b: { texte: "Déplacer l'appareil", faire: reprendre } } : {};
}
function prendre(): void { son.prise(); monde.materiel.valise.forEach((c) => (c.visible = false)); objectif("crochet"); taire(); dire(radio.kit); }
function accrocher(): void { son.prise(); tendu = true; objectif("poser"); taire(); dire(radio.crochet); }
function poser(): void {
  const d = arrondi(distance(), 2), k = d / distance(), x = joueur.x * k, z = joueur.z * k, cap = Math.atan2(x, z) ; courante.distance = d; posee = true; tendu = false; son.prise();
  monde.materiel.placerAppareil(x, z, tirage.appareil, cap); monde.materiel.tendre(x, z); objectif("viser"); viser(Math.atan2(x, z + 5.2) + .012, .1);
}
function reprendre(): void { posee = false; tendu = true; monde.materiel.appareil.visible = false; son.prise(); objectif("poser"); }
function viser(cap = visee.cap, haut = visee.haut): void { mode = "visee"; visee.cap = cap; visee.haut = haut; visee.colle = null; taire(); arreter(); $("#lunette").hidden = $("#visee").hidden = false; document.body.classList.add("en-visee"); monde.materiel.appareil.visible = false; $("#v-hauteur").textContent = `${fr(tirage.appareil, 2)} m`; }
function quitterVisee(): void {
  mode = "marche"; $("#lunette").hidden = $("#visee").hidden = true; document.body.classList.remove("en-visee"); monde.materiel.appareil.visible = true;
  const p = monde.materiel.appareil.position, r = Math.hypot(p.x, p.z), k = (r + 1.15) / r; joueur.x = borne(p.x * k, -1.8, 1.8); joueur.z = p.z * k; if (!marchable(joueur.x, joueur.z)) { joueur.x = p.x; joueur.z = p.z + 1; } joueur.cap = visee.cap; joueur.tangage = .02;
}
const oeil = () => { const p = monde.materiel.appareil.position; return v(p.x, PONT + tirage.appareil, p.z); };
/** Où sont les points remarquables, vus de l'appareil ? */
function reperes(): { c: Cible; cap: number; haut: number }[] {
  const o = oeil(); return ([["poulie", monde.phare.poulie], ["toit", monde.phare.toit]] as const).map(([c, p]) => ({ c, cap: Math.atan2(o.x - p.x, o.z - p.z), haut: Math.atan2(p.y - o.y, Math.hypot(p.x - o.x, p.z - o.z)) }));
}
function noter(): void {
  const cible = visee.colle ?? "autre", m: Mesure = { distance: courante.distance, angle: arrondi(deg(visee.haut), 1), hauteur: tirage.appareil, cible };
  mesures.push(m); son.clic(); quitterVisee(); objectif("calculer"); dire(radio.vise); carnet(true);
}

/* ── La livraison : le monde répond ── */
/** Le sujet reste visible à côté du panneau : à gauche sur ordinateur, au-dessus sur téléphone. */
const placer = (k: number, haut = .2) => innerWidth <= 640 ? monde.decaler(0, haut * k) : monde.decaler(Math.min(.27, 290 / innerWidth) * k, 0);
function commander(L: number): void {
  essais++; const V = verdict(L, tirage), P = monde.phare.poulie, cable = monde.cable, cam = monde.camera, duree = 6.5; let t = 0, bruitArret = false;
  carnet(false); taire(); mode = "scene"; $("#hud").hidden = true; dire(radio.commande); son.dérouler(true);
  const regard = P.clone(), fin = v(1.9, PONT + (V === "court" && tirage.poulie - L > 3 ? 1.1 : .95), 3.4), debut = v(2.6, PONT + 1.5, 9.5), conclure = () => { passer = null; $("#b-passer").hidden = true; sceneFaire = attente; son.dérouler(false); bilanCable(V, L); };
  const vue = (k: number) => {
    const l = .9 + (Math.min(L, CABLE_MAX) - .9) * (k < 1 ? k * k * (3 - 2 * k) : 1); cable.dessiner(P, l, monde.temps, k < 1 ? .5 : 1);
    const b = cable.bout, but = v(0, Math.max(PONT + .45, b.y < PONT + 3 ? (b.y + PONT) / 2 + .12 : b.y), 0); regard.lerp(but, k >= 1 ? .08 : .2); cam.position.lerpVectors(debut, fin, doux((k - .35) / .65)); cam.fov = 52; cam.updateProjectionMatrix(); cam.lookAt(regard); placer(doux((k - .6) / .4));
  };
  const attente = () => vue(1);
  sceneFaire = (dt) => { t += dt; vue(Math.min(1, t / duree)); if (t > duree && !bruitArret) { bruitArret = true; son.dérouler(false); if (V === "bon") son.prise(); else son.erreur(); } if (t > duree + 1.6) conclure(); };
  passer = () => { regard.set(0, PONT + .6, 0); t = duree; }; $("#b-passer").hidden = false;
}
function bilanCable(V: ReturnType<typeof verdict>, L: number): void {
  taire(); if (V === "bon") { dire(radio.bon); setTimeout(rallumer, calme ? 900 : 2600); return; }
  const boite = $("#bilan"); boite.className = "panneau cote"; boite.hidden = false; $("#bilan h2").textContent = V === "court" ? "Trop court" : "Trop long";
  $("#bilan .corps").innerHTML = `<p>${V === "court" ? radio.court : radio.long}</p><p>${retour(diagnostic(L, mesures), V)}</p>`;
  boutons(["Reprendre mes calculs", () => { retourAuJeu(); carnet(true); }, true], ["Refaire une mesure", retourAuJeu]);
}
function retourAuJeu(): void { monde.decaler(); $("#bilan").hidden = true; sceneFaire = null; mode = "marche"; $("#hud").hidden = false; monde.cable.dessiner(monde.phare.poulie, .9, 0, 1); }
function boutons(...liste: [string, () => void, boolean?][]): void { const l = $("#bilan .feuille > .ligne"); l.textContent = ""; for (const [t, f, fort] of liste) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; if (fort) b.className = "fort"; b.onclick = f; l.append(b); } (l.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true }); }

function rallumer(): void {
  $("#noir").classList.add("plein"); son.contact();
  setTimeout(() => {
    nuit = true; monde.heure("nuit"); monde.materiel.ruban.visible = monde.materiel.crochet.visible = monde.materiel.appareil.visible = false; monde.cable.dessiner(monde.phare.poulie, tirage.poulie, 0, .4); let t = 0, corne = false; const cam = monde.camera;
    sceneFaire = (dt) => { t += dt; if (t > 4.2 && !corne) { corne = true; son.corne(); } if (t > 7.4 && mode === "scene") victoire(); monde.lumiere = doux((t - 1.6) / 3.2); const k = calme ? .4 : doux(t / 26); cam.position.set(15 - 6 * k, 6.4 + 3.2 * k, 52 + 16 * k); cam.fov = innerWidth < innerHeight ? 74 : 58; cam.updateProjectionMatrix(); cam.lookAt(0, innerWidth < innerHeight ? 14 : 17, 0); placer(doux((t - 5) / 2.5), .235); };
    sceneFaire(0); $("#noir").classList.remove("plein");
  }, 900);
}
function victoire(): void {
  mode = "fin"; taire(); const m = [...mesures].reverse().find((x) => x.cible === "poulie") ?? mesures.at(-1)!, boite = $("#bilan"); boite.className = "panneau cote"; boite.hidden = false; $("#bilan h2").textContent = "Le phare est rallumé";
  $("#bilan .corps").innerHTML = `<p>${essais === 1 ? "Bonne longueur du premier coup : les bateaux peuvent rentrer." : `Bonne longueur, en ${essais} commandes : les bateaux peuvent rentrer.`}</p><div class="redac">${redaction(m)}</div>`;
  boutons(["Rejouer avec d'autres mesures", () => { sceneFaire = null; monde.decaler(); nouvellePartie(); }, true], ["Se promener sur l'île", () => { monde.decaler(); boite.hidden = true; sceneFaire = null; mode = "marche"; Object.assign(joueur, { x: 0, z: 62, cap: 0, tangage: .12 }); $("#hud").hidden = false; objectif("fini"); $("#b-carnet").hidden = true; }]);
}

/* ── Commandes : clavier, souris, doigts ── */
const touches = new Set<string>(), manche = { x: 0, y: 0 }; let doigtM = -1, doigtR = -1; const orig = { x: 0, y: 0 }, der = { x: 0, y: 0 };
const arreter = () => { touches.clear(); manche.x = manche.y = 0; doigtM = -1; $("#manette").classList.remove("la"); };
function regarder(dx: number, dy: number): void {
  const s = reglages.sens * (mode === "visee" ? .00042 : .0023);
  if (mode === "visee") { visee.cap -= dx * s; visee.haut = borne(visee.haut - dy * s, -.12, 1.32); visee.bouge = .18; visee.colle = null; } else if (mode === "marche") { joueur.cap -= dx * s; joueur.tangage = borne(joueur.tangage - dy * s, -1.35, 1.45); }
}
addEventListener("keydown", (e) => {
  if (mode === "accueil") return; if (e.code === "Escape") { if (ouvert) carnet(false); else if (mode === "visee") quitterVisee(); else if (mode === "marche") pauser(!pause); return; }
  if ((e.target as HTMLElement).closest?.("input")) return; if (e.key.toLowerCase() === "c" && !pause && !nuit) { carnet(!ouvert); return; } if (ouvert || pause) return;
  if (!e.repeat) { const p = possibles(); if (e.key.toLowerCase() === "e") p.a?.faire(); if (e.key.toLowerCase() === "r") p.b?.faire(); } touches.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
addEventListener("keyup", (e) => touches.delete(e.code)); addEventListener("blur", arreter);
const toile = $<HTMLCanvasElement>("#toile");
toile.addEventListener("pointerdown", (e) => {
  if (ouvert) { carnet(false); return; }
  if (e.pointerType === "mouse") { if (mode === "marche" || mode === "visee") { try { const p = toile.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* le glisser suffit */ } doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; } return; }
  document.body.classList.add("tactile"); toile.setPointerCapture(e.pointerId);
  if (mode === "marche" && e.clientX < innerWidth * .42 && doigtM < 0) { doigtM = e.pointerId; orig.x = e.clientX; orig.y = e.clientY; const m = $("#manette"); m.classList.add("la"); m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; ($("#manette i")).style.transform = ""; } else if (doigtR < 0) { doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; }
});
addEventListener("pointermove", (e) => {
  if (document.pointerLockElement === toile) { regarder(borne(e.movementX, -160, 160), borne(e.movementY, -160, 160)); return; }
  if (e.pointerId === doigtM) { const x = e.clientX - orig.x, y = e.clientY - orig.y, l = Math.hypot(x, y) || 1, k = Math.min(1, l / 50); manche.x = x / l * k; manche.y = y / l * k; $("#manette i").style.transform = `translate(${x / l * k * 42}px,${y / l * k * 42}px)`; }
  else if (e.pointerId === doigtR) { regarder((e.clientX - der.x) * 1.7, (e.clientY - der.y) * 1.7); der.x = e.clientX; der.y = e.clientY; }
});
for (const t of ["pointerup", "pointercancel"] as const) addEventListener(t, (e) => { if (e.pointerId === doigtM) { doigtM = -1; manche.x = manche.y = 0; $("#manette").classList.remove("la"); } if (e.pointerId === doigtR) doigtR = -1; });
$("#b-action").onclick = () => possibles().a?.faire(); $("#b-action2").onclick = () => possibles().b?.faire(); $("#b-carnet").onclick = () => carnet(!ouvert); $("#carnet .fermer").onclick = () => carnet(false); $("#b-passer").onclick = () => { const p = passer; passer = null; $("#b-passer").hidden = true; p?.(); };
$("#b-aide").onclick = () => { indice = Math.min(aides.length, indice + 1); dessinerCarnet(); }; $("#b-exemple").onclick = () => { $("#exemple").innerHTML = exemple(); $("#exemple").hidden = !$("#exemple").hidden; };
$("#commande").addEventListener("submit", (e) => {
  e.preventDefault(); const L = lireLongueur($<HTMLInputElement>("#longueur").value), err = $("#commande-erreur"); err.textContent = "";
  if (!mesures.length) err.textContent = "Il te faut d'abord une mesure : pose l'appareil et vise la poulie."; else if (L === null) err.textContent = "Écris une longueur en mètres, par exemple 12,5."; else if (L > CABLE_MAX || L < 2) err.textContent = `Le port vend des câbles de 2 m à ${CABLE_MAX} m. Vérifie ton calcul.`; else commander(L);
});
function pauser(oui: boolean): void { pause = oui; $("#pause").hidden = !oui; son.pause(oui); arreter(); if (oui) { document.exitPointerLock?.(); $("#b-reprendre").focus(); } }
$("#b-pause").onclick = () => pauser(true); $("#b-reprendre").onclick = () => pauser(false); $("#b-nouveau").onclick = () => { pauser(false); carnet(false); $("#b-carnet").hidden = false; nouvellePartie(); };
const ecrireSon = () => { $("#b-son").textContent = `Son : ${reglages.son ? "activé" : "coupé"}`; }; ecrireSon(); $("#b-son").onclick = () => { reglages.son = !reglages.son; son.regler(reglages.son); ecrireSon(); garder(); };
const sens = $<HTMLInputElement>("#sens"); sens.value = String(reglages.sens); sens.oninput = () => { reglages.sens = Number(sens.value); garder(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "marche" && !pause) pauser(true); });

/* ── Boucle ── */
let foulee = 0, affiche = "";
function marcher(dt: number): void {
  const t = (...c: string[]) => c.some((k) => touches.has(k)) ? 1 : 0; let x = t("KeyD", "ArrowRight") - t("KeyA", "ArrowLeft") + manche.x, y = t("KeyS", "ArrowDown") - t("KeyW", "ArrowUp") + manche.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const vit = (t("ShiftLeft", "ShiftRight") || Math.hypot(manche.x, manche.y) > .97 ? 5.2 : 3), s = Math.sin(joueur.cap), c = Math.cos(joueur.cap), k = 1 - Math.exp(-dt * 11);
  joueur.vx += ((x * c + y * s) * vit - joueur.vx) * k; joueur.vz += ((-x * s + y * c) * vit - joueur.vz) * k;
  const nx = joueur.x + joueur.vx * dt, nz = joueur.z + joueur.vz * dt; if (marchable(nx, joueur.z)) joueur.x = nx; else joueur.vx = 0; if (marchable(joueur.x, nz)) joueur.z = nz; else joueur.vz = 0;
  const v0 = Math.hypot(joueur.vx, joueur.vz); foulee += v0 * dt; if (foulee > (v0 > 4 ? 1.05 : .74)) { foulee = 0; son.pas(joueur.z > FIN_JETEE + 3); } joueur.phase += v0 * dt * 4.2;
}
function image(dt: number): void {
  const cam = monde.camera;
  if (mode === "marche") {
    if (!ouvert && !pause) marcher(dt); if (tendu) monde.materiel.tendre(joueur.x, joueur.z); const b = calme ? 0 : Math.min(1, Math.hypot(joueur.vx, joueur.vz) / 3);
    cam.position.set(joueur.x + Math.cos(joueur.phase * .5) * .016 * b, PONT + YEUX + Math.sin(joueur.phase) * .022 * b, joueur.z); cam.rotation.set(joueur.tangage, joueur.cap, 0, "YXZ"); const f = innerWidth < innerHeight ? 76 : 62; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  } else if (mode === "visee") {
    const t = (c: string) => touches.has(c) ? 1 : 0, kx = t("ArrowRight") + t("KeyD") - t("ArrowLeft") - t("KeyA"), ky = t("ArrowDown") + t("KeyS") - t("ArrowUp") - t("KeyW"); if (kx || ky) regarder(kx * dt * 330, ky * dt * 330);
    // La lunette se cale sur un point remarquable tout proche de la croix, comme une vis de rappel
    if ((visee.bouge -= dt) < 0 && !visee.colle) for (const r of reperes()) { const e = Math.hypot((visee.cap - r.cap) * Math.cos(r.haut), visee.haut - r.haut); if (e < .0085) { const k = 1 - Math.exp(-dt * 14); visee.cap += (r.cap - visee.cap) * k; visee.haut += (r.haut - visee.haut) * k; if (e < .0002) { visee.cap = r.cap; visee.haut = r.haut; visee.colle = r.c; son.clic(); } break; } }
    cam.position.copy(oeil()); cam.rotation.set(visee.haut, visee.cap, 0, "YXZ"); const f = innerWidth < innerHeight ? 13 : 8.5; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } $("#v-angle").textContent = `${fr(arrondi(deg(visee.haut), 1), 1)}°`;
  }
  sceneFaire?.(dt); if (mode === "marche" && !nuit) monde.cable.dessiner(monde.phare.poulie, .9, monde.temps, 1);
  const p = ouvert || pause ? {} : possibles(), cle = `${p.a?.texte}|${p.b?.texte}|${p.consigne}|${tendu && mode === "marche" ? fr(distance(), 2) : ""}`;
  if (cle !== affiche) { affiche = cle; for (const [s, a] of [["#b-action", p.a], ["#b-action2", p.b]] as const) { $(s).hidden = !a; $(s + " span").textContent = a?.texte ?? ""; } $("#consigne").hidden = !p.consigne; $("#consigne").textContent = p.consigne ?? ""; $("#ruban").hidden = !(tendu && mode === "marche"); $("#ruban-valeur").textContent = `${fr(distance(), 2)} m`; }
  son.ambiance(dt, nuit); monde.adapter(dt); monde.rendre(dt);
}
let avant = 0; function boucle(t: number): void { requestAnimationFrame(boucle); const dt = Math.min(.1, (t - avant) / 1000 || .016); avant = t; if (!pause) image(dt); }

/* ── Accueil ── */
const mobile = matchMedia("(pointer: coarse)").matches, choix = reglages.q ?? (!mobile && navigator.hardwareConcurrency >= 8 ? "haute" : "moyenne"); $<HTMLInputElement>(`#accueil input[value="${choix}"]`).checked = true; if (mobile) document.body.classList.add("tactile");
$("#b-jouer").onclick = () => {
  const q = $<HTMLInputElement>("#accueil input:checked").value as Qualite, b = $<HTMLButtonElement>("#b-jouer"); reglages.q = q; garder(); son.demarrer(); b.disabled = true; b.textContent = "On prépare l'île…"; $("#charge").hidden = false;
  setTimeout(() => {
    try { monde = new Monde(toile, q, __IMAGES__, tirage.poulie); } catch (e) { b.textContent = "Commencer"; b.disabled = false; $("#charge").hidden = true; const p = $(".niveau"); p.textContent = "Ton appareil n'arrive pas à afficher la 3D. Essaie avec un autre navigateur, ou sur un ordinateur."; console.error(e); return; }
    const pret = () => { monde.matieres.gestion.onLoad = () => {}; nouvellePartie(); image(.016); requestAnimationFrame(boucle); $("#accueil").classList.add("part"); setTimeout(() => ($("#accueil").hidden = true), 900); };
    monde.matieres.gestion.onProgress = (_, n, t) => ($("#charge i").style.width = `${n / t * 100}%`); monde.matieres.gestion.onError = (u) => console.error("image manquante", u); monde.matieres.gestion.onLoad = pret;
  }, 60);
};
if (__ESSAI__) Object.assign(window, { __jeu: { joueur, visee, possibles, reperes, solution, image, get monde() { return monde; }, get mode() { return mode; }, get etape() { return etape; }, get tirage() { return tirage; }, get mesures() { return mesures; }, get essais() { return essais; } } });
