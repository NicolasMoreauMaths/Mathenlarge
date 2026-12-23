import * as THREE from "three";
import { Ardoise } from "./ardoise.ts";
import { CARREAU, GRILLE_MAX, PAS_GRILLE, PAS_LAPIN, arrondi, caler, court, diagnostic, fr, ombre, tirer, verdict } from "./maths.ts";
import type { Figure } from "./maths.ts";
import { ECRAN, GRILLE_X, REGLE, ROUE, SORTIE, VITRE, Z } from "./plan.ts";
import { AVATARS, Modeles } from "./monde/modeles.ts";
import type { Avatar } from "./monde/modeles.ts";
import { Monde } from "./monde/monde.ts";
import { borne, doux, etiquette, trait, v } from "./monde/outils.ts";
import { Joueur } from "./joueur.ts";
import { Son } from "./son.ts";
import { lina, nouveau, objectifs, redaction, retour } from "./textes.ts";
import type { Etape } from "./textes.ts";

declare const __ESSAI__: boolean;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, toile = $<HTMLCanvasElement>("#toile"), corps = document.body.classList;

/* ── Réglages gardés d'une fois à l'autre ── */
const CLE = "la-derniere-ombre", reglages = { son: true, douce: false, avatar: 0 };
try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE) ?? "{}")); } catch { /* stockage refusé : réglages par défaut */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* idem */ } };

type Mode = "accueil" | "marche" | "lapin" | "roue" | "scene" | "fin";
const son = new Son(); son.actif = reglages.son; const ardoise = new Ardoise(() => son.clic());
let monde: Monde, joueur: Joueur, mode: Mode = "accueil", etape: Etape = "avancer", pause = false, f1!: Figure, f2!: Figure, scene: ((dt: number) => void) | null = null;
const essais = { lapin: 0, grille: 0 }, anciens: { lapin?: Figure; grille?: Figure } = {}, reglage = { am: 0, h: 0, sens: 0, tenu: 0, bouton: 0, glisse: false };
let etoiles = 0, chatLibre = false, camDe = { p: v(0, 0, 0), q: new THREE.Quaternion(), t: 1 }, dites = new Set<string>(), mesures = new Set<string>();

/* ── Lina, au talkie-walkie ── */
let minuteur = 0; const file: string[] = [];
function dire(textes: readonly string[], coupe = true): void { if (coupe) taire(); file.push(...textes); if (!minuteur) suite(); }
function unefois(cle: keyof typeof lina): void { if (!dites.has(cle)) { dites.add(cle); dire(lina[cle]); } }
function taire(): void { file.length = 0; clearTimeout(minuteur); minuteur = 0; $("#talkie").hidden = true; }
function suite(): void { const t = file.shift(); minuteur = 0; $("#talkie").hidden = !t; if (!t) return; son.talkie(); $("#talkie p").textContent = t; minuteur = window.setTimeout(suite, 2000 + t.length * 56); }
function objectif(e: Etape): void { etape = e; $("#objectif-texte").textContent = objectifs[e]; }
function passer(m: Mode): void {
  mode = m; arreter(); const r = m === "lapin" || m === "roue"; corps.toggle("en-scene", m === "scene" || m === "fin"); corps.toggle("en-reglage", r); $("#commandes").hidden = !r; $("#invite").hidden = true; camDe = { p: monde.camera.position.clone(), q: monde.camera.quaternion.clone(), t: 0 };
  if (r) { const o = m === "lapin"; $("#b-moins span").textContent = o ? "Vers la porte" : "Baisser"; $("#b-plus span").textContent = o ? "Vers la lampe" : "Lever"; $("#b-valider span").textContent = o ? "Allumer la lampe" : "Bloquer la grille"; }
}

/* ── Partie ── */
function nouvelle(): void {
  taire(); dites = new Set(); mesures = new Set(); essais.lapin = essais.grille = 0; delete anciens.lapin; delete anciens.grille; f1 = tirer("lapin", f1); f2 = tirer("grille", f2); etoiles = 0; chatLibre = false; monde.effacer(); monde.oublierPassage(); monde.obscurite = 0; monde.ouvrirS = 0; monde.soleil(0); monde.installerLapin(f1); monde.installerChat(f2); monde.marcheChat(false); monde.chat.getObjectByName("badge")?.removeFromParent(); monde.leverGrille(0); if (monde.troisieme) monde.troisieme.objet.visible = false;
  reglage.am = caler(f1.AB / 2, PAS_LAPIN); if (Math.abs(reglage.am - f1.AM) < .5) reglage.am = arrondi(f1.AM + 1, 1); monde.placerLapin(reglage.am); reglage.h = 0; monde.lieu.etoiles.forEach((e) => (e.visible = true)); monde.lieu.secours.g.visible = false; monde.lieu.secours.s.y0 = -99; monde.lieu.secours.s.y1 = -98.9; joueur.reprise = joueur.chutes = 0; joueur.placer(0, 4.6); son.gronder(0); son.fond(1);
  $("#etoiles b").textContent = "0/5"; $("#b-ardoise").hidden = true; ardoise.commencer("lapin"); ardoise.ouvrir(false); $("#hud").hidden = false; $("#bilan").hidden = true; objectif("avancer"); passer("marche"); camDe.t = 1; setTimeout(() => { if (etape === "avancer") dire(lina.debut); }, 900);
}

/* ── Ce que l'on peut faire ici ── */
interface Action { p: THREE.Vector3; d: number; texte: string; faire: () => void }
function possibles(): Action[] {
  const l: Action[] = [], a = (x: number, y: number, z: number, d: number, texte: string, faire: () => void) => l.push({ p: v(x, y, z), d, texte, faire }), zl = monde.zLampe, zo = zl - reglage.am;
  if (etape === "mesurer1") { if (!mesures.has("MN")) a(0, f1.MN + .35, zo, 2.1, "Mesurer le lapin", () => mesurer("MN")); if (!mesures.has("AB")) a(0, .75, zl + .3, 2.1, "Mesurer de la lampe à la porte", () => mesurer("AB")); if (!mesures.has("BC")) a(0, 1.7, Z.porte + .1, 2.7, "Mesurer la silhouette", () => mesurer("BC")); }
  if (etape === "lapin") a(0, f1.MN + .4, zo, 2.3, "Attraper le lapin", attraper);
  if (etape === "salle" || etape === "regle" || etape === "grille") a(ECRAN.x + .3, 1.95, ECRAN.z, 2.3, etape === "salle" ? "Regarder l'écran" : "Revoir l'écran", voirEcran);
  if (etape === "regle") a(REGLE, 1.7, Z.vitre + .2, 2.4, "Lire la règle", lireRegle);
  if (etape === "grille") a(ROUE.x, 1.9, ROUE.z, 2.1, "Tourner la roue", tenirRoue);
  if (etape === "sortie") a(SORTIE.x - .1, 1.6, SORTIE.z, 2.4, "Ouvrir avec le badge", finir); return l;
}
const proche = (): Action | null => { if (mode !== "marche") return null; let m: Action | null = null, d = 99; for (const a of possibles()) { const k = Math.hypot(a.p.x - joueur.p.x, a.p.z - joueur.p.z); if (k < a.d && k < d) { d = k; m = a; } } return m; };

/* ── Énigme 1 : l'ombre du lapin ── */
function tracerMesures(anime = false, seule = ""): void { // les longueurs restent écrites dans le décor
  const zl = monde.zLampe, zo = zl - reglage.am, P = Z.porte + .05, traits: Record<string, [THREE.Vector3, THREE.Vector3, string, THREE.Vector3]> = { AB: [v(-1, .03, zl), v(-1, .03, P), `AB = ${court(f1.AB)} m`, v(-.2, .3, f1.AB * .27)], BC: [v(-1.95, 0, P), v(-1.95, f1.BC, P), `BC = ${court(f1.BC)} m`, v(.1, f1.BC / 2 + .28, .1)], MN: [v(.62, 0, zo), v(.62, f1.MN, zo), `MN = ${court(f1.MN)} m`, v(.35, f1.MN / 2 + .25, 0)] };
  for (const n of mesures) { if (seule && n !== seule) continue; const [a, b, t, d] = traits[n]!; monde.metre(n, a, b, t, d); if (anime && !calme) { const g = monde.traces.getObjectByName(n)!, m = g.children[0]!, e = g.children[1]!; e.visible = false; let k = 0; const pas = () => { k += 1 / 26; if (!g.parent) return; monde.allonger(m, a, a.clone().lerp(b, doux(k))); if (k < 1) requestAnimationFrame(pas); else e.visible = true; }; pas(); } }
  if (mesures.has("AB")) { monde.lettre("A", v(0, .62, zl + .3)); monde.lettre("B", v(.35, .28, P + .1)); } if (mesures.has("BC")) monde.lettre("C", v(.35, f1.BC + .12, P + .1));
  if (mesures.has("MN")) { monde.lettre("M", v(-.6, .2, zo)); monde.lettre("N", v(0, f1.MN + .26, zo)); }
}
function mesurer(n: "MN" | "AB" | "BC"): void {
  mesures.add(n); son.mesure(); joueur.avatar.faire("pick-up", .1, 1.6); tracerMesures(true, n); ardoise.noter({ [n]: `${court(f1[n])} m` });
  if (mesures.size === 3) { objectif("lapin"); $("#b-ardoise").hidden = false; setTimeout(() => { if (etape === "lapin") { dire(lina.pret); if (innerWidth > 700) ardoise.ouvrir(true); } }, 1100); }
}
function attraper(): void { taire(); son.clic(); passer("lapin"); joueur.avatar.faire("holding-both"); bougerLapin(reglage.am); }
function bougerLapin(am: number): void {
  const avant = reglage.am; reglage.am = borne(caler(am, PAS_LAPIN), .4, arrondi(f1.AB - .5, 1)); if (reglage.am !== avant) son.cran(1 - reglage.am / f1.AB); monde.placerLapin(reglage.am); const zl = monde.zLampe, zo = zl - reglage.am; joueur.p.set(.85, 0, zo); joueur.cap = -Math.PI / 2;
  monde.effacer("rayons", "ombre"); tracerMesures(false, "MN"); monde.metre("AM", v(.4, .03, zl), v(.4, .03, zo), "", v(0, 0, 0), 0x5dffa0); $("#valeur").textContent = `AM = ${fr(reglage.am, 1)} m`; $("#valeur").title = "Distance de la lampe au lapin";
}
function lacherLapin(): void { monde.effacer("AM"); joueur.p.set(1.15, 0, monde.zLampe - reglage.am); joueur.regard.cap = 0; passer("marche"); }
function allumer(): void {
  essais.lapin++; taire(); const V = verdict("lapin", reglage.am, f1), h = ombre(f1, reglage.am), zl = monde.zLampe; passer("scene"); joueur.p.set(3, 0, zl + 1.2); joueur.cap = Math.PI; joueur.avatar.faire("idle"); monde.obscurite = 1; monde.effacer("AM", "MN", "AB", "BC", "lA", "lB", "lC", "lM", "lN"); let t = 0, phase = 0; const vise = v(0, 1.7, Z.porte), haut = innerWidth < innerHeight;
  scene = (dt) => {
    t += dt; versCamera(haut ? v(.5, 2.6, zl + 4.6) : v(1.7, 2.3, zl + 3.1), vise, dt, haut ? 74 : 60);
    if (phase === 0 && t > .7) { phase = 1; son.lampe(true); } monde.allumer1(phase ? doux((t - .7) / .5) * (phase > 2 && V !== "bon" ? 1 - .85 * doux((t - 4.4) / 1) : 1) * (phase > 2 && V === "bon" ? 1 - doux((t - 5.6) / 1.2) : 1) : 0);
    if (phase === 1 && t > 1.9) { phase = 2; monde.rayons(reglage.am, Math.min(h, 4.55), V === "bon" ? 0x4dff9a : 0xffb04d); const e = etiquette(`Ombre : ${court(arrondi(h, 1))} m`, { fond: V === "bon" ? "#18b663" : "#ff8a2b", taille: .5 }); e.position.set(haut ? 0 : 3.55, haut ? Math.min(h, 4) + .42 : borne(h, .5, 4), Z.porte + .3); monde.tracer("ombre", e); if (V === "bon") { son.reussi(); monde.silhouette(0x35ff8a, 1); joueur.avatar.faire("emote-yes"); } else son.rate(); }
    if (phase === 2 && t > 3.4) { phase = 3; if (V === "bon") { monde.effacer(); monde.ouvrir1 = true; son.porte(); dire(lina.lapinBon); } else { son.lampe(false); setTimeout(() => son.auLoin(), 900); dire(retour("lapin", diagnostic("lapin", reglage.am, f1), V)); } }
    if (phase === 3 && t > (V === "bon" ? 7.2 : 5.9)) {
      scene = null; monde.allumer1(0); monde.obscurite = 0; monde.effacer("rayons", "ombre");
      if (V === "bon") { objectif("trou"); ardoise.ouvrir(false); $("#b-ardoise").hidden = true; joueur.placer(1.4, zl + 1); passer("marche"); }
      else { if (essais.lapin % 3 === 0) retirer("lapin"); tracerMesures(); passer("lapin"); joueur.avatar.faire("holding-both"); bougerLapin(reglage.am); }
    }
  };
}
/** Trois essais ratés : on montre la correction, et les mesures changent. On ne trouve donc pas en tâtonnant, et personne ne reste bloqué. */
function retirer(e: "lapin" | "grille"): void {
  if (e === "lapin") { const c = redaction("lapin", f1); f1 = tirer("lapin", f1); monde.installerLapin(f1); reglage.am = Math.min(arrondi(f1.AM + 1.2, 1), f1.AB - .6); ardoise.noter({ AB: `${court(f1.AB)} m`, MN: `${court(f1.MN)} m`, BC: `${court(f1.BC)} m` }); ardoise.corriger(c); }
  else { const c = redaction("grille", f2); f2 = tirer("grille", f2); monde.installerChat(f2); noterEcran(); ardoise.noter({ BC: `${court(f2.BC)} m` }); marquerRegle(); ardoise.corriger(c); } ardoise.ouvrir(true); dire([nouveau], false);
}

/* ── Énigme 2 : la créature derrière la vitre ── */
const carreaux = (d: number) => { const n = Math.round(d / CARREAU); return `${n} carreau${n > 1 ? "x" : ""}`; };
const noterEcran = () => ardoise.noter({ AM: carreaux(f2.AM), AB: carreaux(f2.AB) });
function voirEcran(): void {
  taire(); son.clic(); passer("scene"); corps.add("en-ecran"); $("#b-fermer-ecran").hidden = false; $("#hud").hidden = false; joueur.avatar.objet.visible = false; const vise = v(ECRAN.x, ECRAN.y + .1, ECRAN.z), etroit = innerWidth < innerHeight; scene = (dt) => { joueur.avatar.objet.visible = false; versCamera(vise.clone().add(v(etroit ? 1.75 : 1.02, .02, 0)), vise, dt, 50); }; if (etape === "salle") dire(lina.ecran);
}
function fermerEcran(): void { if ($("#b-fermer-ecran").hidden) return; $("#b-fermer-ecran").hidden = true; corps.remove("en-ecran"); scene = null; noterEcran(); $("#b-ardoise").hidden = false; if (etape === "salle") objectif("regle"); passer("marche"); joueur.regard.cap = 0; }
function marquerRegle(): void { const e = etiquette(`BC = ${court(f2.BC)} m`, { fond: "#ffd21f", encre: "#1b1d33", taille: .36 }); e.position.set(REGLE + .1, f2.BC + .3, Z.vitre + .4); const g = new THREE.Group(); g.add(e, trait(v(VITRE.lampe, f2.BC, Z.vitre + .05), v(REGLE - .1, f2.BC, Z.vitre + .05), 0xffd21f, .03)); monde.tracer("BC2", g); }
function lireRegle(): void {
  taire(); passer("scene"); let t = 0, vu = false; const vise = v(REGLE - .5, f2.BC - .15, Z.vitre); scene = (dt) => { t += dt; joueur.avatar.objet.visible = false; versCamera(v(REGLE - .1, f2.BC - .1, Z.vitre + 2.5), vise, dt, 50); if (t > 2 && !vu) { vu = true; son.mesure(); marquerRegle(); ardoise.noter({ BC: `${court(f2.BC)} m` }); } if (t > 3.8) { scene = null; objectif("grille"); passer("marche"); dire(lina.regle); if (innerWidth > 700) ardoise.ouvrir(true); } };
}
function tenirRoue(): void { taire(); son.clic(); passer("roue"); joueur.p.set(ROUE.x - .1, 0, ROUE.z + .75); joueur.cap = Math.PI; joueur.avatar.faire("holding-both"); bougerGrille(reglage.h); }
function bougerGrille(h: number): void { const a = reglage.h; reglage.h = borne(caler(h, PAS_GRILLE), 0, GRILLE_MAX); if (a !== reglage.h) son.cran(reglage.h / GRILLE_MAX); monde.leverGrille(reglage.h); $("#valeur").textContent = `${fr(reglage.h, 2)} m`; $("#valeur").title = "Hauteur de l'ouverture"; }
function lacherRoue(): void { joueur.regard.cap = 0; passer("marche"); }
function bloquer(): void {
  if (reglage.h < .05) { dire(["Lève d'abord un peu la grille avec la roue."]); return; }
  essais.grille++; taire(); son.porte(); const V = verdict("grille", reglage.h, f2), gx = (GRILLE_X.x0 + GRILLE_X.x1) / 2, Y = monde.yeux; passer("scene"); joueur.p.set(4.2, 0, -56.2); joueur.cap = Math.PI + .6; joueur.avatar.faire("idle"); let t = 0, phase = 0; const bas = V !== "grand", but = v(gx, bas ? .45 : 1.5, Z.vitre), h0 = reglage.h; monde.obscurite = .75;
  scene = (dt) => {
    t += dt; const sort = phase >= 2 && V === "bon"; versCamera(sort ? v(gx - .9, .85, Z.vitre + 3) : v(gx - .7, bas ? 1 : 1.5, Z.vitre + (bas ? 2.7 : 4.6)), sort ? v(gx, .3, Z.vitre + .7) : but, dt, 50); monde.allumer2(1);
    if (phase === 0 && t > 1.2) { phase = 1; Y.visible = true; son.gronder(1.3); } if (phase === 1) { const k = doux((t - 1.2) / 1.8), y = V === "grand" ? 2.15 : Math.min(f2.MN * .52, h0 * .55); Y.position.set(gx + .25 * (1 - k), y, Z.vitre - 2.2 + k * (V === "grand" ? 1.2 : 2)); Y.scale.setScalar(V === "grand" ? 2.1 : f2.MN * 2.6); Y.children.forEach((c) => (c.scale.y = c.scale.x * (Math.abs((t % 2.6) - 2.2) < .09 ? .12 : 1))); }
    if (V === "grand") { if (phase === 1 && t > 3.6) { phase = 2; son.auLoin(); } if (phase === 2) { const k = borne((t - 3.8) / .9, 0, 1); monde.leverGrille(h0 * (1 - k * k)); if (k >= 1) { phase = 3; son.porte(); Y.visible = false; dire(retour("grille", diagnostic("grille", h0, f2), V)); } } if (phase === 3 && t > 6.4) rate(); }
    else if (V === "petit") { if (phase === 1 && t > 3.4) { phase = 2; son.miaou(.5, .5); dire(retour("grille", diagnostic("grille", h0, f2), V)); } if (phase === 2 && t > 6.2) { Y.visible = false; rate(); } }
    else { if (phase === 1 && t > 3.2) { phase = 2; Y.visible = false; monde.allumer2(0); monde.badge(); monde.chat.position.set(gx, 0, Z.vitre - .6); monde.chat.rotation.y = Math.PI; monde.marcheChat(true); chatLibre = true; monde.obscurite = 0; son.gronder(.9, 1); } if (phase >= 2) { monde.lumiereDouce(v(gx - 1.4, 2.3, Z.vitre + 3.2), v(gx, .2, Z.vitre + .8)); const z = Z.vitre - .6 + Math.min(1.7, (t - 3.2) * .8); monde.chat.position.z = z; if (phase === 2 && t > 5.4) { phase = 3; monde.marcheChat(false); son.miaou(1, .8); son.reussi(); dire(lina.chat); } if (phase === 3 && t > 9) { scene = null; monde.soleil(0); son.gronder(.35, 1); son.fond(.55); ardoise.ouvrir(false); $("#b-ardoise").hidden = true; monde.effacer(); objectif("sortie"); joueur.placer(2.6, -56.4, Math.PI); passer("marche"); } } }
  };
  function rate(): void { scene = null; monde.obscurite = 0; son.gronder(.7); reglage.h = 0; if (essais.grille % 3 === 0) retirer("grille"); passer("roue"); joueur.p.set(ROUE.x - .1, 0, ROUE.z + .75); joueur.cap = Math.PI; joueur.avatar.faire("holding-both"); bougerGrille(0); }
}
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
  passer("fin"); taire(); if (monde.troisieme) monde.troisieme.objet.visible = false; monde.soleil(0); son.gronder(0); const e = (n: number) => (n === 1 ? "du premier coup" : `en ${n} essais`);
  $("#bilan .corps").innerHTML = `<p>Tu es dans la cour, Pixel sur les talons. Lina t'attend à la grille.</p><p class="compte">L'ombre du lapin : <b>${e(essais.lapin)}</b><br>La taille de la créature : <b>${e(essais.grille)}</b><br>Étoiles : <b>${etoiles} sur 5</b></p><p>Au fait… il y avait trois ombres sur le mur. Toi, le chat, et qui d'autre ?</p><details><summary>Voir le calcul pour le lapin</summary><div class="redac">${redaction("lapin", f1)}</div></details><details><summary>Voir le calcul pour la créature</summary><div class="redac">${redaction("grille", f2)}</div></details>`;
  $("#hud").hidden = true; $("#bilan").hidden = false; $("#b-rejouer").focus({ preventScroll: true });
}

/* ── Caméra des scènes ── */
const guide = new THREE.PerspectiveCamera();
function versCamera(p: THREE.Vector3, vise: THREE.Vector3, dt: number, champ = 58): void { camDe.t = Math.min(1, camDe.t + dt / (calme ? .01 : 1.1)); guide.position.copy(p); guide.lookAt(vise); const k = doux(camDe.t); monde.camera.position.lerpVectors(camDe.p, p, k); monde.camera.quaternion.slerpQuaternions(camDe.q, guide.quaternion, k); fov(champ); }
function fov(x: number): void { const c = monde.camera; if (Math.abs(c.fov - x) < .05) return; c.fov += (x - c.fov) * .12; c.updateProjectionMatrix(); }

/* ── Commandes : clavier, souris, doigts ── */
const touches = new Set<string>(), manche = { x: 0, y: 0 }; let doigtM = -1, doigtR = -1, saut = false; const orig = { x: 0, y: 0 }, der = { x: 0, y: 0 };
function arreter(): void { touches.clear(); manche.x = manche.y = reglage.bouton = reglage.sens = 0; reglage.glisse = false; doigtM = doigtR = -1; saut = false; $("#manette").classList.remove("la"); }
const valider = () => (mode === "lapin" ? allumer() : mode === "roue" ? bloquer() : undefined), lacher = () => (mode === "lapin" ? lacherLapin() : mode === "roue" ? lacherRoue() : undefined);
addEventListener("keydown", (e) => {
  if (mode === "accueil" || mode === "fin") return; const bouton = (e.target as HTMLElement).closest?.("button, a, summary");
  if (e.code === "Escape") { if (!$("#b-fermer-ecran").hidden) fermerEcran(); else if (ardoise.ouverte && !pause) ardoise.ouvrir(false); else if ((mode === "lapin" || mode === "roue") && !pause) lacher(); else pauser(!pause); return; }
  if (pause) return; const k = e.key.toLowerCase(); if (k === "c" && !$("#b-ardoise").hidden && mode !== "scene") { ardoise.ouvrir(!ardoise.ouverte); return; }
  if (e.code === "Enter" && !bouton) { if (!e.repeat) valider(); return; } if (k === "e" && !e.repeat) { if (!$("#b-fermer-ecran").hidden) fermerEcran(); else proche()?.faire(); return; }
  if (e.code === "Space" && !bouton) { saut = true; e.preventDefault(); } touches.add(e.code); if (e.code.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", (e) => { touches.delete(e.code); if (e.code === "Space") saut = false; }); addEventListener("blur", arreter); addEventListener("contextmenu", (e) => { if (e.target === toile) e.preventDefault(); });
/** Glisser le lapin ou la grille directement, au doigt ou à la souris. */
const rayon = new THREE.Raycaster();
function glisser(e: PointerEvent): void { rayon.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), monde.camera); const q = new THREE.Vector3(); if (mode === "lapin" && rayon.ray.intersectPlane(new THREE.Plane(v(1, 0, 0), 0), q)) bougerLapin(monde.zLampe - q.z); if (mode === "roue" && rayon.ray.intersectPlane(new THREE.Plane(v(0, 0, 1), -Z.vitre), q)) bougerGrille(q.y); }
toile.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse") corps.add("tactile"); (document.activeElement as HTMLElement | null)?.blur(); toile.setPointerCapture(e.pointerId); if (mode === "lapin" || mode === "roue") { reglage.glisse = true; doigtR = e.pointerId; glisser(e); return; } if (mode !== "marche") return;
  if (e.pointerType !== "mouse" && e.clientX < innerWidth * .45 && doigtM < 0) { doigtM = e.pointerId; orig.x = e.clientX; orig.y = e.clientY; const m = $("#manette"); m.classList.add("la"); m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; $("#manette i").style.transform = ""; } else if (doigtR < 0) { doigtR = e.pointerId; der.x = e.clientX; der.y = e.clientY; }
});
addEventListener("pointermove", (e) => {
  if (e.pointerId === doigtR) { if (reglage.glisse) glisser(e); else { const k = e.pointerType === "mouse" ? .0052 : .0075; joueur.tourner((e.clientX - der.x) * k, (e.clientY - der.y) * k * .7); der.x = e.clientX; der.y = e.clientY; } }
  else if (e.pointerId === doigtM) { const x = e.clientX - orig.x, y = e.clientY - orig.y, n = Math.hypot(x, y), k = Math.min(1, 52 / (n || 1)); manche.x = x * k / 52; manche.y = y * k / 52; $("#manette i").style.transform = `translate(${x * k}px,${y * k}px)`; }
});
for (const n of ["pointerup", "pointercancel"] as const) addEventListener(n, (e) => { if (e.pointerId === doigtR) { doigtR = -1; reglage.glisse = false; } if (e.pointerId === doigtM) { doigtM = -1; manche.x = manche.y = 0; $("#manette").classList.remove("la"); } });
for (const [id, s] of [["#b-moins", -1], ["#b-plus", 1]] as const) { const b = $(id); b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); reglage.bouton = s; }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => (reglage.bouton = 0)); b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); reglage.bouton = s; } }); b.addEventListener("keyup", () => (reglage.bouton = 0)); }
$("#b-valider").addEventListener("click", () => valider()); $("#b-lacher").addEventListener("click", () => lacher()); $("#b-fermer-ecran").addEventListener("click", fermerEcran); $("#invite").addEventListener("click", () => proche()?.faire()); $("#b-ardoise").addEventListener("click", () => { son.clic(); ardoise.ouvrir(!ardoise.ouverte); }); $("#b-saut").addEventListener("pointerdown", () => (saut = true)); for (const n of ["pointerup", "pointercancel", "pointerleave"]) $("#b-saut").addEventListener(n, () => (saut = false));
/** Un appui : un cran. Un appui long : ça accélère. */
function regler(dt: number): void {
  const t = (...k: string[]) => k.some((x) => touches.has(x)), s = reglage.bouton || (t("ArrowRight", "ArrowUp", "KeyD", "KeyW") ? 1 : t("ArrowLeft", "ArrowDown", "KeyA", "KeyS") ? -1 : 0), lapin = mode === "lapin", pas = lapin ? PAS_LAPIN : PAS_GRILLE, cran = (n: number) => (lapin ? bougerLapin(reglage.am - n * pas) : bougerGrille(reglage.h + n * pas));
  if (s !== reglage.sens) { reglage.sens = s; reglage.tenu = 0; if (s) cran(s); } else if (s) { const a = reglage.tenu; reglage.tenu += dt; const n = (x: number) => (x < .35 ? 0 : Math.floor((x - .35) * 9 + Math.max(0, x - 1.2) * 14)); if (n(reglage.tenu) > n(a)) cran(s * (n(reglage.tenu) - n(a))); } $("#b-plus").classList.toggle("tenu", s > 0); $("#b-moins").classList.toggle("tenu", s < 0);
}

/* ── Pause, réglages, accueil ── */
function pauser(oui: boolean): void { if (mode === "accueil" || mode === "fin") return; pause = oui; $("#pause").hidden = !oui; son.pause(oui); arreter(); if (oui) $("#b-reprendre").focus(); else toile.focus(); }
const ecrire = () => { $("#b-son").textContent = reglages.son ? "Couper le son" : "Remettre le son"; $("#b-ambiance").textContent = reglages.douce ? "Ambiance : moins sombre" : "Ambiance : frissons"; $<HTMLInputElement>(`input[value=${reglages.douce ? "douce" : "frissons"}]`).checked = true; if (monde) monde.douce = reglages.douce; };
$("#b-pause").addEventListener("click", () => pauser(true)); $("#b-reprendre").addEventListener("click", () => pauser(false)); $("#b-son").addEventListener("click", () => { reglages.son = !reglages.son; son.regler(reglages.son); garder(); ecrire(); }); $("#b-ambiance").addEventListener("click", () => { reglages.douce = !reglages.douce; garder(); ecrire(); }); for (const i of document.querySelectorAll<HTMLInputElement>("[name=ambiance]")) i.addEventListener("change", () => { reglages.douce = i.value === "douce" && i.checked; garder(); ecrire(); });
const relancer = () => { $("#noir").classList.add("plein"); setTimeout(() => { scene = null; pauser(false); $("#b-fermer-ecran").hidden = true; corps.remove("en-ecran"); nouvelle(); $("#noir").classList.remove("plein"); }, 800); }; $("#b-nouveau").addEventListener("click", relancer); $("#b-rejouer").addEventListener("click", relancer); document.addEventListener("visibilitychange", () => { if (document.hidden && mode !== "accueil") pauser(true); });
let demande = 0;
async function choisir(i: number): Promise<void> { reglages.avatar = (i + AVATARS.length) % AVATARS.length; garder(); const n = ++demande, a = await modeles.avatar(AVATARS[reglages.avatar]!); if (n !== demande) return; joueur.avatar?.objet.removeFromParent(); joueur.avatar = a; monde.scene.add(a.objet); }
$("#b-avant").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar - 1); }); $("#b-apres").addEventListener("click", () => { son.clic(); void choisir(reglages.avatar + 1); });
$("#b-jouer").addEventListener("click", () => { son.demarrer(); $("#noir").classList.add("plein"); setTimeout(() => { $("#accueil").hidden = true; corps.remove("a-l-accueil"); monde.camera.clearViewOffset(); nouvelle(); toile.focus(); $("#noir").classList.remove("plein"); }, calme ? 50 : 850); });

/* ── Boucle ── */
const projete = new THREE.Vector3(); let avantInvite = "", gronde = 0;
function inviter(): void { // l'action s'affiche sur l'objet lui-même
  const a = proche(), b = $("#invite"); b.hidden = !a; if (!a) return; if (a.texte !== avantInvite) $("#invite span").textContent = avantInvite = a.texte; projete.copy(a.p).project(monde.camera); const l = b.offsetWidth / 2, dos = projete.z > 1, x = borne(dos ? innerWidth / 2 : (projete.x + 1) / 2 * innerWidth, l + 12, innerWidth - l - 12), y = borne(dos ? innerHeight * .7 : (1 - projete.y) / 2 * innerHeight, 120, innerHeight - 130); b.style.transform = `translate(${Math.round(x - l)}px,${Math.round(y - 25)}px)`;
}
function lieux(): void { // ce qui se déclenche en avançant
  const { x, y, z } = joueur.p; if (etape === "avancer" && z < .4 && !dites.has("ombre")) { dites.add("ombre"); monde.passage(); son.passage(); setTimeout(() => { if (etape === "avancer") unefois("passage"); }, 3300); }
  if (etape === "avancer" && z < Z.hall - 1) { objectif("mesurer1"); unefois("hall"); } if (etape === "trou" && z < Z.trou + 2) unefois("trou"); if (etape === "trou" && z < Z.rebord - .6) { objectif("salle"); ardoise.commencer("grille"); }
  if (etape === "salle" && z < Z.salle - 1) unefois("salle"); const k = etape === "salle" || etape === "regle" || etape === "grille" ? borne((-36 - z) / 16, 0, 1) * .75 : -1; if (k >= 0 && Math.abs(k - gronde) > .04 && mode === "marche") { gronde = k; son.gronder(k); }
  monde.lieu.etoiles.forEach((e) => { if (e.visible && Math.hypot(e.position.x - x, e.position.z - z) < .75 && Math.abs(e.position.y - y - .75) < 1.05) { e.visible = false; etoiles++; son.etoile(); $("#etoiles b").textContent = `${etoiles}/5`; } });
}
let avant = 0;
function boucle(maintenant: number): void { requestAnimationFrame(boucle); const dt = Math.min(.05, (maintenant - avant) / 1000 || .016); avant = maintenant; if (!pause && joueur.avatar) avancer(dt); }
function avancer(dt: number): void {
  const t = (...k: string[]) => k.some((x) => touches.has(x)); joueur.avatar.bouger(dt);
  if (mode === "accueil") { const l = innerWidth, h = innerHeight, etroit = l <= 700; joueur.p.set(0, 0, 1.2); joueur.cap = .28 + (calme ? 0 : Math.sin(performance.now() / 1700) * .22); monde.camera.position.set(0, 1.25, etroit ? 5.7 : 4.3); monde.camera.lookAt(0, .95, 0); fov(46); if (etroit) monde.camera.setViewOffset(l, h, 0, h * .29, l, h); else monde.camera.setViewOffset(l, h, -l * .2, 0, l, h); }
  else if (scene) scene(dt);
  else if (mode === "marche") {
    joueur.bouger(dt, borne((t("KeyD", "ArrowRight") ? 1 : 0) - (t("KeyA", "ArrowLeft") ? 1 : 0) + manche.x, -1, 1), borne((t("KeyW", "ArrowUp") ? 1 : 0) - (t("KeyS", "ArrowDown") ? 1 : 0) - manche.y, -1, 1), t("ShiftLeft", "ShiftRight") || Math.hypot(manche.x, manche.y) > .97, saut); lieux(); if (chatLibre) suivre(dt);
    if (camDe.t < 1) { const p = camDe.p, q = camDe.q; camDe.t = Math.min(1, camDe.t + dt / .7); joueur.camera(monde.camera, dt); const k = doux(camDe.t), P = monde.camera.position.clone(), Q = monde.camera.quaternion.clone(); monde.camera.position.lerpVectors(p, P, k); monde.camera.quaternion.slerpQuaternions(q, Q, k); } else joueur.camera(monde.camera, dt); fov(innerWidth < innerHeight ? 68 : 58);
  } else if (mode === "lapin") { regler(dt); joueur.avatar.objet.visible = true; const zl = monde.zLampe; if (innerWidth < innerHeight * 1.1) versCamera(v(-3.4, 3.6, zl + 2.6), v(.2, .6, zl - Math.min(3.4, f1.AB * .5)), dt, 70); else versCamera(v(-5.6, 2.9, zl - f1.AB * .5 + .1), v(0, 1, zl - f1.AB * .5 + .1), dt, 52); }
  else if (mode === "roue") { regler(dt); joueur.avatar.objet.visible = true; if (innerWidth < innerHeight) versCamera(v(1.6, 1.9, -53.2), v(2, 1.3, Z.vitre), dt, 72); else versCamera(v(1.2, 1.9, -53.6), v(1.4, 1.5, Z.vitre), dt, 56); }
  joueur.montrer(); if (!scene && mode !== "accueil" && !chatLibre && joueur.p.z < -36 && etape !== "sortie") { monde.balancer(); monde.allumer2(1); }
  monde.image(dt, joueur.p, mode === "accueil" ? v(0, 0, -1) : mode === "lapin" ? v(-.3, 0, -1).normalize() : joueur.devant(), mode === "marche"); inviter();
}

/* ── Chargement ── */
const modeles = new Modeles();
/** Le portrait de Lina, pris sur son avatar. */
async function portrait(): Promise<void> {
  const a: Avatar = await modeles.avatar("female-d"), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 10), r = monde.rendu, t = new THREE.WebGLRenderTarget(192, 192, { samples: 4, colorSpace: THREE.SRGBColorSpace }); s.background = new THREE.Color(0x8a4df0); s.add(a.objet, new THREE.HemisphereLight(0xffffff, 0xb09cff, 2.6)); const d = new THREE.DirectionalLight(0xffffff, 1.8); d.position.set(1, 2, 3); s.add(d); a.objet.rotation.y = .25; a.bouger(.1); a.objet.updateMatrixWorld(true); const y = a.os("head").getWorldPosition(new THREE.Vector3()).y + .16; c.position.set(0, y + .04, 1.7); c.lookAt(0, y, 0);
  r.setRenderTarget(t); r.render(s, c); const o = new Uint8Array(192 * 192 * 4); r.readRenderTargetPixels(t, 0, 0, 192, 192, o); r.setRenderTarget(null); t.dispose(); const e = document.createElement("canvas"); e.width = e.height = 192; const x = e.getContext("2d")!, m = x.createImageData(192, 192); for (let j = 0; j < 192; j++) m.data.set(o.subarray((191 - j) * 768, (192 - j) * 768), j * 768); x.putImageData(m, 0, 0); $<HTMLImageElement>("#talkie img").src = e.toDataURL();
}
async function charger(): Promise<void> {
  const b = $<HTMLButtonElement>("#b-jouer"); try { await Promise.all([modeles.charger((k) => (b.textContent = `Chargement ${Math.round(k * 100)} %`)), document.fonts.load('40px "Fredoka One"').catch(() => [])]);
    monde = new Monde(toile, modeles); monde.calme = calme; joueur = new Joueur(monde.lieu); joueur.quand = { pas: () => son.pas(), saut: () => son.saut(), chute: () => { son.chute(); if (joueur.chutes >= 3 && !monde.lieu.secours.g.visible) { const s = monde.lieu.secours; s.g.visible = true; s.s.y0 = -.12; s.s.y1 = 0; dire(lina.secours); } else unefois("chute"); } };
    f1 = tirer("lapin"); f2 = tirer("grille"); monde.installerLapin(f1); reglage.am = f1.AM + 1; monde.placerLapin(reglage.am); monde.installerChat(f2); monde.leverGrille(0); await choisir(reglages.avatar); await monde.preparerOmbres(); await portrait(); ecrire(); addEventListener("resize", () => monde.taille()); requestAnimationFrame(boucle); b.disabled = false; b.textContent = "Entrer"; $("#noir").classList.remove("plein"); b.focus({ preventScroll: true });
    if (__ESSAI__) (window as unknown as { __jeu: unknown }).__jeu = { monde, joueur, reglage, avancer, son, ardoise, etat: () => ({ mode, etape, essais, etoiles, f1, f2, pause, chutes: joueur.chutes }), aller: (e: Etape) => objectif(e), agir: () => proche()?.faire(), texte: () => proche()?.texte, ouvrirPorte: () => { monde.ouvrir1 = true; }, bougerLapin, bougerGrille, touches, sauter: (o: boolean) => (saut = o), figer: () => { pause = true; }, attraper, tenirRoue, finir, valider, voirEcran, fermerEcran, retirer, choisir };
  } catch (e) { console.error(e); b.textContent = "Le jeu n'a pas pu se charger"; $("#noir").classList.remove("plein"); }
}
void charger();
