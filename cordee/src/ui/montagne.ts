// Le paysage : la montagne en plusieurs plans et la cordée qui y monte. On la voit à l'accueil et
// à la fin de chaque étape. Pendant le jeu, c'est la table qui sert de fond (rien n'est dessiné ici).
import { M } from "./contexte.ts";
import { tracer } from "./chemin.ts";
import type { Sentier } from "./chemin.ts";
import { chargerPersonnages, creerFigurine, poseDe } from "./personnages.ts";
import type { Figurine } from "./personnages.ts";
import { ajouterActeur, hasard, poussiere, reveiller, teinter, toileVide } from "./particules.ts";
import type { Point } from "./particules.ts";
import { adresse } from "./habillage.ts";
import { $, tous } from "./page.ts";
import { calme } from "./rythme.ts";
import type { Scene } from "../schemas/habillage.ts";

const H = M.contenu.decors, G = H.personnages;
export const PETIT = window.matchMedia("(max-width: 860px)");
const fichier = (scene: string, plan: string) => adresse(`decors/${scene}/${plan}`);
let plans: HTMLElement[] = [], toile: HTMLCanvasElement, monde: HTMLElement, corde: SVGPathElement[] = [];
let scene: Scene | null = null, sentier: Sentier;
/** échelle et position de l'image à l'écran */
let k = 1, ox = 0, oy = 0, large = false;
/** Un grimpeur : sa place, celle d'où il vient et celle où il va, en distance sur le sentier */
type Grimpeur = Figurine & { d: number; de: number; a: number; sens: number };
type Marche = { debut: number | null; duree: number; auPas: () => void };
let visible = false, position = 0, equipe: Grimpeur[] = [], gardien: Figurine | null = null, sourisX = 0, sourisY = 0, marche: Marche | null = null, appui = 0, fete = false;
let salut = { qui: -1, fin: 0, prochain: 0 };
const grains: { x: number; y: number; t: number; vx: number; vy: number; phase: number }[] = [];

export function installerMontagne(): void {
  const plan = (id: string) => `<div class="plan" data-plan="${id}">${id === "mont" ? `<svg class="corde-monde" width="${H.largeur}" height="${H.hauteur}">${G.corde.map((c, i) => `<path fill="none" stroke="${c}" stroke-width="${i ? 6 : 11}" stroke-linecap="${i < 2 ? "round" : "butt"}"${i === 2 ? ' stroke-dasharray="4 9"' : ""}/>`).join("")}</svg><div class="monde"></div>` : ""}</div>`;
  const cadre = (html: string) => `<div class="scene" style="width:${H.largeur}px;height:${H.hauteur}px">${html}</div>`, l = H.plans.map((p) => p.id);
  // les grains de lumière passent entre la montagne et le premier plan
  $("montagne").innerHTML = cadre(l.slice(0, -1).map(plan).join("")) + "<canvas></canvas>" + cadre(plan(l[l.length - 1]!)) + '<div class="brume-haut"></div><div class="brume-bas"></div>';
  plans = tous(".plan", $("montagne"));
  toile = $("montagne").querySelector("canvas")!;
  monde = $("montagne").querySelector(".monde")!;
  corde = [...$("montagne").querySelectorAll<SVGPathElement>(".corde-monde path")];
  const recadrer = (): void => { cadrer(); if (visible) reveiller(); };
  window.addEventListener("resize", recadrer);
  void document.fonts?.ready.then(recadrer);
  if (!calme) document.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { sourisX = e.clientX / innerWidth - 0.5; sourisY = e.clientY / innerHeight - 0.5; } }, { passive: true });
  ajouterActeur(dessiner);
}
/** Télécharge un paysage avant d'en avoir besoin ; tenue quand toutes ses images sont là */
export function prechargerPaysage(id: string): Promise<unknown> {
  return Promise.all([chargerPersonnages(), ...H.plans.map((p) => { const im = new Image(); im.src = fichier(id, p.id); return im.decode().catch(() => { /* hors connexion : la couleur du sol suffit */ }); })]);
}
function choisir(id: string): void {
  if (scene?.id === id) return;
  scene = H.scenes.find((s) => s.id === id)!;
  H.plans.forEach((p, i) => { plans[i]!.style.backgroundImage = `url("${fichier(id, p.id)}")`; });
  $("montagne").style.setProperty("--sol", scene.sol);
  sentier = tracer(scene);
  grains.length = 0;
}
function cadrer(): void {
  if (!scene) return;
  const w = innerWidth, h = innerHeight, c = scene.chemin, xs = c.map((p) => p.x), g = Math.min(...xs), d = Math.max(...xs), haut = c[c.length - 1]!.y - (large ? 210 : 170), bas = c[0]!.y + 10;
  if (PETIT.matches) {
    const h1 = h * 0.19, h2 = h * (large ? 0.8 : 0.6);
    k = Math.min((w - (large ? 110 : 150)) / (d - g), Math.max(0.36, (h2 - h1) / (bas - haut)));
    k = Math.max(k, w / (H.largeur * 0.9)); oy = h2 - bas * k; ox = w / 2 - ((g + d) / 2) * k;
    // à l'accueil, la cordée se tient dans la place qui lui est laissée
    const place = $("placeCordee").getBoundingClientRect();
    if (!large && place.height) { const d = sentier.distance(position), { x } = sentier.lieu(d), { y } = sentier.lieu(sentier.arret(d - 2 * G.ecart)); oy = place.bottom + scrollY - 4 - y * k; ox = w / 2 - (x - 1.6 * G.ecart * taille()) * k; }
    oy = Math.min(oy, H.hauteur * k * 0.33); // le ciel ne va pas plus haut
  } else {
    const h1 = large ? 120 : 54, h2 = h * (large ? 0.84 : 0.7);
    k = Math.min(w / 1500, Math.max(w / 2330, (h2 - h1) / (bas - haut)));
    oy = h2 - bas * k; ox = Math.min(-35 * k, Math.max(w - 2365 * k, w / 2 - ((g + d) / 2) * k));
  }
  for (const s of tous(".scene", $("montagne"))) s.style.transform = `translate(${ox}px,${oy}px) scale(${k})`;
}
const cime = () => scene!.chemin[scene!.chemin.length - 1]!;
/** Le sommet, à l'écran */
export function sommet(): Point { const { x, y } = cime(); return [x * k + ox, (y - 60) * k + oy]; }
/** Les personnages gardent une taille lisible quand la montagne rétrécit */
const taille = () => (PETIT.matches ? Math.max(1, 0.62 / k) : Math.max(0.95, 0.8 / k));

/** Où se range chacun quand le meneur est à cette distance : à la suite, et jamais au milieu d'un saut */
function ranger(meneur: number, nb: number): number[] {
  for (let ecart = G.ecart * taille(); ; ecart *= 0.88) {
    const places = [sentier.arret(meneur)];
    while (places.length < nb) places.push(sentier.arret(places[places.length - 1]! - ecart));
    if (places[nb - 1]! >= -sentier.avant || ecart < 12) return places;
  }
}
/** Tant que le rival est là, le meneur s'arrête un peu avant lui */
function placeDuMeneur(avancee: number): number { return Math.min(sentier.distance(avancee), sentier.longueur - (gardien ? G.distanceRival : 0)); }

/** Place la cordée : le meneur, puis les compagnons ; le rival (s'il y en a un) attend au sommet */
export function peupler(compagnons: string[], rival: string | null): void {
  const { x, y } = cime(), nettete = k * taille() * (window.devicePixelRatio || 1);
  void chargerPersonnages().then(() => { if (visible) reveiller(); });
  monde.innerHTML = "";
  gardien = null; fete = false; marche = null; salut = { qui: -1, fin: 0, prochain: 0 };
  if (rival) {
    gardien = creerFigurine(rival, nettete * G.tailleRival, "perso gardien-sommet");
    gardien.el.style.transform = `translate(${x}px,${y}px) scale(${-G.tailleRival},${G.tailleRival})`;
    monde.append(gardien.el);
  }
  const places = ranger(placeDuMeneur(position), compagnons.length + 1);
  equipe = [null, ...compagnons].map((id, i) => ({ ...creerFigurine(id, nettete * 1.12), d: places[i]!, de: places[i]!, a: places[i]!, sens: 1 }));
  monde.append(...equipe.map((g) => g.el).reverse());
}
/** Le rival est battu : il s'envole, on plante le drapeau et tout le monde saute de joie */
export function conquerir(): void {
  const { x, y } = cime(), d = document.createElement("div");
  gardien?.poser(poseDe("battu", 0));
  gardien?.el.classList.add("battu");
  gardien = null; fete = true;
  d.className = "drapeau";
  Object.assign(d.style, { left: x + "px", top: y + "px" });
  monde.prepend(d);
  reveiller();
}
/** Montre le paysage. avancee : place de la cordée, de 0 (vallée) à 1 (sommet) ; grand : la montagne prend tout l'écran */
export function montrerMontagne(id: string, avancee: number, grand: boolean): void {
  choisir(id);
  visible = true; large = grand; position = avancee; marche = null;
  document.body.dataset.fond = "montagne";
  cadrer();
  reveiller();
}
export function montrerTable(): void { visible = false; document.body.dataset.fond = "table"; }
/** La cordée se met en marche pour « duree » millisecondes ; auPas est appelé à chaque pas du meneur */
export function avancer(jusqua: number, duree: number, auPas: () => void): void {
  position = jusqua;
  const places = ranger(placeDuMeneur(jusqua), equipe.length);
  equipe.forEach((g, i) => { g.preparer(); g.de = g.d; g.a = Math.max(g.d, places[i]!); if (calme) g.d = g.a; });
  marche = calme ? null : { debut: null, duree, auPas };
  reveiller();
}
const doucement = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/** Bouge un grimpeur ; renvoie le point où passe la corde */
function animer(g: Grimpeur, i: number, t: number): Point {
  const s = t / 1000, z = taille() * (i ? 1 : 1.12), enRoute = !!marche && g.d < g.a - 0.5 && g.d > g.de, { x, y, allure, sens, pente, part } = sentier.lieu(g.d);
  let pose: string, dy = 0, angle = 0, etire = 1;
  if (enRoute || allure === "escalade") g.sens = sens;
  if (enRoute && allure === "saut") { pose = poseDe("saut", s); dy = 4 * G.hauteurSaut * part * (1 - part); angle = (part - 0.5) * 16; }
  else if (allure === "escalade" && (enRoute || part < 0.98)) { pose = poseDe("escalade", s, enRoute ? g.d / z : 0); if (!calme && !enRoute) angle = Math.sin(s * 1.6 + i) * 2.5; }
  else if (enRoute) { pose = poseDe("marche", s, g.d / z); angle = -pente * 0.18; }
  else if (fete && !calme) { pose = poseDe("joie", s + i * 0.23); dy = Math.abs(Math.sin((s + i * 0.23) * Math.PI * G.animations.joie.rythme! * 0.5)) * G.rebond; }
  else if (fete || salut.qui === i) { pose = poseDe("joie", s); if (!calme) dy = Math.abs(Math.sin((salut.fin - t) / 180)) * 5; }
  else { pose = poseDe("repos", s); if (!calme) etire = 1 + Math.sin(s * 2.3 + i * 1.7) * 0.014; }
  g.poser(pose);
  g.el.classList.toggle("en-l-air", allure === "escalade" || dy > 4);
  g.el.style.transform = `translate(${x}px,${y - dy * z}px) rotate(${angle * g.sens}deg) scale(${z * g.sens},${z * etire})`;
  return [x, y - (dy + G.attache) * z];
}
/** À l'arrêt, de temps en temps, quelqu'un fait signe */
function saluer(t: number): void {
  if (marche || fete || calme) { salut.qui = -1; return; }
  if (t > salut.fin) salut.qui = -1;
  if (!salut.prochain) salut.prochain = t + hasard(...G.saluts) * 1000;
  if (t < salut.prochain) return;
  salut = { qui: Math.floor(Math.random() * equipe.length), fin: t + G.dureeSalut * 1000, prochain: t + (G.dureeSalut + hasard(...G.saluts)) * 1000 };
}

function dessiner(t: number, dt: number): boolean {
  if (!visible || !scene) return false;
  const derive = calme ? 0 : Math.sin(t / 7000) * 7;
  if (marche) {
    marche.debut ??= t;
    const p = (t - marche.debut) / marche.duree, fin = 1 + (equipe.length - 1) * G.retard;
    equipe.forEach((g, i) => { g.d = g.de + (g.a - g.de) * doucement(Math.min(1, Math.max(0, p - i * G.retard))); });
    if (p >= fin) marche = null;
  }
  const avance = Math.max(0, equipe[0]?.d ?? 0) / sentier.longueur;
  H.plans.forEach(({ profondeur: p }, i) => { plans[i]!.style.transform = `translate(${(-sourisX * 22 - derive) * p}px,${(-sourisY * 10 + avance * 26) * (p - 0.15)}px)`; });
  saluer(t);
  // les grimpeurs, encordés
  const attaches = equipe.map((g, i) => animer(g, i, t));
  gardien?.poser(poseDe("repos", 0));
  const trace = attaches.slice(1).map((b, i) => { const a = attaches[i]!; return `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + 20} ${b[0]} ${b[1]}`; }).join("");
  for (const c of corde) c.setAttribute("d", trace);
  const tete = equipe[0];
  if (marche && tete && tete.d < tete.a - 1) {
    // un bruit et un peu de poussière chaque fois que le meneur pose le pied ou la main, et quand il retombe d'un saut
    const { x, y, allure } = sentier.lieu(tete.d), { foulee } = G.animations[allure === "escalade" ? "escalade" : "marche"], n = allure === "saut" ? -1 : Math.floor((tete.d / (foulee! * taille() * 1.12)) * 2);
    if (n !== appui) { appui = n; if (n >= 0) { marche.auPas(); for (let i = 0; i < 2; i++) poussiere(x * k + ox, y * k + oy); } }
  }
  dessinerAmbiance(t, dt);
  return !calme;
}
function dessinerAmbiance(t: number, dt: number): void {
  const a = scene!.ambiance, w = innerWidth, h = innerHeight, x = toileVide(toile), im = teinter(a.image, a.couleur);
  if (calme || !im) return;
  while (grains.length < a.nombre * (PETIT.matches ? 0.6 : 1)) grains.push({ x: hasard(0, w), y: hasard(0, h * (a.hauteur ?? 1)), t: hasard(...a.taille), vx: hasard(...a.vitesseX), vy: hasard(...a.vitesseY), phase: hasard(0, 6) });
  x.globalCompositeOperation = "lighter";
  for (const g of grains) {
    g.x += g.vx * dt + Math.sin(t / 900 + g.phase) * 0.35; g.y += g.vy * dt;
    if (g.x < -20) g.x = w + 15; else if (g.x > w + 20) g.x = -15;
    if (g.y < -20) g.y = h; else if (g.y > h + 20) g.y = -15;
    x.globalAlpha = a.opacite * (a.scintille ? 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + g.phase)) : 0.85);
    x.drawImage(im, g.x - g.t, g.y - g.t, g.t * 2, g.t * 2);
  }
}
