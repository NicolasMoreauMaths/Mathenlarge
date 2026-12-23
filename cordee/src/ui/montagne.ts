// Le paysage : la montagne en plusieurs plans et la cordée qui y monte. On la voit à l'accueil et
// à la fin de chaque étape. Pendant le jeu, c'est la table qui sert de fond (rien n'est dessiné ici).
import { D, M } from "./contexte.ts";
import { ajouterActeur, hasard, poussiere, reveiller, teinter, toileVide } from "./particules.ts";
import type { Point } from "./particules.ts";
import { adresse } from "./habillage.ts";
import { $, tous } from "./page.ts";
import { calme } from "./rythme.ts";
import type { Scene } from "../schemas/habillage.ts";

const H = M.contenu.decors, G = H.grimpeurs, PETIT = window.matchMedia("(max-width: 860px)");
const fichier = (scene: string, plan: string) => adresse(`decors/${scene}/${plan}`);
let plans: HTMLElement[] = [], toile: HTMLCanvasElement, monde: HTMLElement, corde: SVGPathElement[] = [];
let scene: Scene | null = null, troncons: { a: Point; b: Point; l: number }[] = [], longueur = 0;
/** échelle et position de l'image à l'écran */
let k = 1, ox = 0, oy = 0, large = false;
let visible = false, position = 0, but = 0, persos: HTMLElement[] = [], sourisX = 0, sourisY = 0, pas = 0, auPas: (() => void) | null = null;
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
  window.addEventListener("resize", () => { cadrer(); if (visible) reveiller(); });
  if (!calme) document.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { sourisX = e.clientX / innerWidth - 0.5; sourisY = e.clientY / innerHeight - 0.5; } }, { passive: true });
  ajouterActeur(dessiner);
}
/** Télécharge un paysage avant d'en avoir besoin ; tenue quand toutes ses images sont là */
export function prechargerPaysage(id: string): Promise<unknown> {
  return Promise.all(H.plans.map((p) => { const im = new Image(); im.src = fichier(id, p.id); return im.decode().catch(() => { /* hors connexion : la couleur du sol suffit */ }); }));
}
function choisir(id: string): void {
  if (scene?.id === id) return;
  scene = H.scenes.find((s) => s.id === id)!;
  H.plans.forEach((p, i) => { plans[i]!.style.backgroundImage = `url("${fichier(id, p.id)}")`; });
  $("montagne").style.setProperty("--sol", scene.sol);
  troncons = scene.chemin.slice(1).map((b, i) => { const a = scene!.chemin[i]!; return { a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  longueur = troncons.reduce((s, x) => s + x.l, 0);
  grains.length = 0;
}
function cadrer(): void {
  if (!scene) return;
  const w = innerWidth, h = innerHeight, c = scene.chemin, xs = c.map((p) => p[0]), g = Math.min(...xs), d = Math.max(...xs), haut = c[c.length - 1]![1] - 170, bas = c[0]![1] + 10;
  if (PETIT.matches) {
    const h1 = h * 0.19, h2 = h * (large ? 0.8 : 0.6);
    k = Math.min((w - (large ? 110 : 150)) / (d - g), Math.max(0.36, (h2 - h1) / (bas - haut)));
    k = Math.max(k, w / (H.largeur * 0.9)); oy = h2 - bas * k; ox = w / 2 - ((g + d) / 2) * k;
  } else {
    const h1 = large ? 120 : 54, h2 = h * (large ? 0.84 : 0.7);
    k = Math.min(w / 1500, Math.max(w / 2330, (h2 - h1) / (bas - haut)));
    oy = h2 - bas * k; ox = Math.min(-35 * k, Math.max(w - 2365 * k, w / 2 - ((g + d) / 2) * k));
  }
  for (const s of tous(".scene", $("montagne"))) s.style.transform = `translate(${ox}px,${oy}px) scale(${k})`;
}
function surLeChemin(d: number): Point {
  for (const { a, b, l } of troncons) { if (d <= l) return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; d -= l; }
  return troncons[troncons.length - 1]!.b;
}
/** Le sommet, à l'écran */
export function sommet(): Point { const [x, y] = scene!.chemin[scene!.chemin.length - 1]!; return [x * k + ox, (y - 60) * k + oy]; }

/** Place la cordée : le meneur, puis les compagnons ; au sommet, le rival ou un drapeau */
export function peupler(equipe: string[], rival: string | null): void {
  const [x, y] = scene!.chemin[scene!.chemin.length - 1]!, lieu = `left:${x}px;top:${y}px`;
  const tete = (id: string) => D.portrait(id).replace('class="portrait"', 'class="tete"');
  monde.innerHTML = (rival ? `<div class="gardien-sommet" style="${lieu}">${D.portrait(rival)}</div>` : `<div class="drapeau" style="${lieu}">${D.drapeauSommet()}</div>`) +
    [null, ...equipe].map((id, i) => `<div class="perso"><svg class="corps" viewBox="0 0 10 10">${D.grimpeur(G.teintes[i % G.teintes.length]!, 0, 0, 2.9, "grimpe")}</svg>${id ? tete(id) : ""}</div>`).reverse().join("");
  persos = tous(".perso", monde).reverse();
}
/** Montre le paysage. avancee : place de la cordée, de 0 (vallée) à 1 (sommet) ; grand : la montagne prend tout l'écran */
export function montrerMontagne(id: string, avancee: number, grand: boolean): void {
  choisir(id);
  visible = true; large = grand; position = but = avancee; auPas = null;
  document.body.dataset.fond = "montagne";
  cadrer();
  reveiller();
}
export function montrerTable(): void { visible = false; document.body.dataset.fond = "table"; }
/** La cordée se met en marche ; auPas est appelé à chaque pas */
export function avancer(jusqua: number, aChaquePas: () => void): void { but = jusqua; auPas = aChaquePas; if (calme) position = but; reveiller(); }

function dessiner(t: number, dt: number): boolean {
  if (!visible || !scene) return false;
  position += (but - position) * Math.min(1, dt * (large ? 1.7 : 2.6));
  const marche = Math.abs(but - position) > 0.004, derive = calme ? 0 : Math.sin(t / 7000) * 7;
  H.plans.forEach(({ profondeur: p }, i) => { plans[i]!.style.transform = `translate(${(-sourisX * 22 - derive) * p}px,${(-sourisY * 10 + position * 26) * (p - 0.15)}px)`; });
  // les grimpeurs, encordés
  const taille = PETIT.matches ? Math.max(1, 0.62 / k) : Math.max(0.95, 0.8 / k), ecart = 78 * taille, depart = Math.min(longueur * 0.4, (persos.length - 0.5) * ecart), meneur = depart + (longueur - 24 - depart) * position;
  const attaches = persos.map((el, i): Point => {
    const d = meneur - i * ecart, [x0, y] = surLeChemin(Math.max(0, d)), x = d < 0 ? x0 + d : x0;
    const saut = calme ? 0 : marche ? Math.abs(Math.sin(t / 110 + i * 1.3)) * 16 : Math.abs(Math.sin(t / 620 + i)) * 3;
    el.style.transform = `translate(${x}px,${y - saut}px) scale(${(i ? 1 : 1.12) * taille}) rotate(${marche && !calme ? Math.sin(t / 110 + i) * 5 : 0}deg)`;
    return [x, y - saut - 42];
  });
  const trace = attaches.slice(1).map((b, i) => { const a = attaches[i]!; return `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + 20} ${b[0]} ${b[1]}`; }).join("");
  for (const c of corde) c.setAttribute("d", trace);
  if (marche && !calme) {
    if (Math.random() < 0.5) { const [x, y] = surLeChemin(meneur); poussiere(x * k + ox, y * k + oy); }
    if (auPas && t - pas > M.contenu.reglages.animations.montee.entrePas) { pas = t; auPas(); }
  }
  dessinerAmbiance(t, dt);
  return !calme || marche;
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
