// Étincelles, ondes et comètes, dessinées sur un calque au-dessus du jeu. Leur aspect est dans effets.json.
// Rien ne tourne quand il n'y a rien à montrer : la batterie des téléphones est épargnée.
import { M } from "./contexte.ts";
import { grandsEffets } from "./effets-plus.ts";
import type { GrandsEffets } from "./effets-plus.ts";
import { imageEffet } from "./habillage.ts";
import { allure, calme } from "./rythme.ts";

const F = M.contenu.effets;
export type Point = [number, number];
type Grain = {
  x: number; y: number; vx: number; vy: number; gravite: number; taille: number; vers: number; angle: number; rotation: number;
  image: string; couleur: string; duree: number; age: number; onde?: boolean; doux?: boolean;
};
type Vol = { de: Point; vers: Point; cote: Point; couleurs: readonly string[]; taille: number; duree: number; age: number; arrivee: (() => void) | null; ou: Point };
const grains: Grain[] = [], vols: Vol[] = [];

export function hasard(a: number, b: number): number { return a + Math.random() * (b - a); }

/* ── Images teintées ── */
const images: Record<string, HTMLImageElement> = {}, teintees: Record<string, HTMLCanvasElement> = {};
export function chargerEffets(): void { for (const id of F.images) if (!images[id]) { images[id] = new Image(); images[id].src = imageEffet(id); } }
export function teinter(id: string, couleur: string): HTMLCanvasElement | null {
  const cle = id + couleur, im = images[id];
  if (teintees[cle]) return teintees[cle];
  if (!im?.complete || !im.width) return null;
  const c = document.createElement("canvas"), x = c.getContext("2d")!;
  c.width = c.height = 128;
  x.drawImage(im, 0, 0, 128, 128);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = couleur;
  x.fillRect(0, 0, 128, 128);
  return (teintees[cle] = c);
}

/* ── La boucle d'animation ── */
/** Dessine une image ; renvoie vrai tant qu'il reste quelque chose à animer */
type Acteur = (t: number, dt: number) => boolean;
const acteurs: Acteur[] = [];
let tourne = false, avant = 0;
export function ajouterActeur(a: Acteur): void { acteurs.push(a); }
export function reveiller(): void {
  if (tourne) return;
  tourne = true;
  avant = performance.now();
  requestAnimationFrame(boucle);
}
function boucle(t: number): void {
  const dt = Math.max(0, Math.min(0.05, (t - avant) / 1000));
  avant = t;
  tourne = acteurs.map((a) => a(t, dt)).some(Boolean);
  if (tourne) requestAnimationFrame(boucle);
}
/** Prépare une toile à la taille de l'écran, vide */
export function toileVide(toile: HTMLCanvasElement): CanvasRenderingContext2D {
  const p = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * p), h = Math.round(innerHeight * p), x = toile.getContext("2d")!;
  if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
  x.setTransform(p, 0, 0, p, 0, 0);
  x.clearRect(0, 0, innerWidth, innerHeight);
  return x;
}

function ajouter(g: Partial<Grain> & Pick<Grain, "x" | "y" | "taille" | "image" | "couleur" | "duree">): void {
  grains.push({ vx: 0, vy: 0, gravite: 0, vers: g.taille, angle: 0, rotation: 0, age: 0, ...g });
}
/** Joue un des grands effets, s'ils sont là ; faux sinon : à l'appelant de montrer l'effet simple */
export function enGrand(jouer: (g: GrandsEffets) => void): boolean {
  const g = grandsEffets();
  if (!g || calme) return false;
  jouer(g);
  reveiller();
  return true;
}
/** Une gerbe d'étincelles ; force : 1 par défaut, plus pour un gros gain */
export function gerbe(nom: string, x: number, y: number, force = 1): void {
  if (calme) return;
  const { eclat: e, ondes } = F.gerbes[nom]!;
  if (enGrand((g) => { g.gerbe(F.gerbes[nom]!, x, y, force); })) return;
  for (let i = 0; i < Math.round(e.nombre * force); i++) {
    const a = hasard(0, Math.PI * 2), v = hasard(0.25, 1) * e.vitesse * force, taille = hasard(...e.taille);
    ajouter({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - e.elan, gravite: e.gravite, taille, vers: taille * 0.4, angle: hasard(0, 6), rotation: hasard(-7, 7), image: e.images[i % e.images.length]!, couleur: e.couleurs[i % e.couleurs.length]!, duree: e.duree * hasard(0.6, 1.2) });
  }
  for (const o of ondes) ajouter({ x, y, taille: o.taille * force * 0.12, vers: o.taille * force, angle: hasard(0, 6), rotation: 0.6, image: o.image, couleur: o.couleur, duree: o.duree, onde: true });
  reveiller();
}
/** Des points lumineux qui volent d'un endroit à un autre. duree (en secondes) remplace celle d'effets.json ; arrivee : quand l'un d'eux touche au but */
export function comete(nom: string, de: () => Point, vers: () => Point, o: { force?: number; duree?: number; arrivee?: (p: Point, i: number) => void } = {}): void {
  if (calme) return;
  const c = F.cometes[nom]!, force = o.force ?? 1, duree = o.duree ?? c.duree * allure();
  for (let i = 0; i < c.nombre; i++) {
    const a = de(), b = vers(), cote = (i % 2 ? 1 : -1) * hasard(40, 110);
    vols.push({ de: a, vers: b, cote: [(a[0] + b[0]) / 2 + cote, Math.min(a[1], b[1]) - hasard(10, 70)], couleurs: c.couleurs, taille: c.taille * force, duree, age: -(i * c.ecart), arrivee: o.arrivee ? () => o.arrivee!(b, i) : null, ou: a });
  }
  reveiller();
}
export function poussiere(x: number, y: number): void {
  const taille = hasard(18, 40);
  ajouter({ x, y, vx: hasard(-50, 50), vy: hasard(-50, -10), gravite: 90, taille, vers: taille * 1.6, angle: hasard(0, 6), rotation: 1, image: F.poussiere.image, couleur: F.poussiere.couleur, duree: 0.6, doux: true });
}

export function installerParticules(toile: HTMLCanvasElement): void {
  ajouterActeur((_, dt) => {
    for (let i = vols.length; i--;) {
      const v = vols[i]!;
      v.age += dt / v.duree;
      if (v.age < 0) continue;
      const m = Math.min(1, v.age), e = m * m * (3 - 2 * m) * 0.35 + m * m * 0.65, u = 1 - e;
      const lieu = (k: 0 | 1) => u * u * v.de[k] + 2 * u * e * v.cote[k] + e * e * v.vers[k], x = lieu(0), y = lieu(1);
      const g = grandsEffets();
      if (g) g.traine(...v.ou, x, y, v.couleurs, v.taille);
      else for (let j = 0; j < 3; j++) {
        const taille = hasard(0.35, 1) * v.taille;
        ajouter({ x: x + hasard(-4, 4), y: y + hasard(-4, 4), vx: hasard(-30, 30), vy: hasard(-30, 30), taille, vers: taille * 0.2, image: F.trainee[Math.min(j, F.trainee.length - 1)]!, couleur: v.couleurs[j % 2]!, duree: 0.32 });
      }
      v.ou = [x, y];
      if (m >= 1) { vols.splice(i, 1); v.arrivee?.(); }
    }
    const x = toileVide(toile);
    for (let i = grains.length; i--;) {
      const g = grains[i]!;
      g.age += dt / g.duree;
      if (g.age >= 1) { grains.splice(i, 1); continue; }
      g.vy += g.gravite * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.angle += g.rotation * dt;
      const im = teinter(g.image, g.couleur), reste = 1 - g.age;
      if (!im) continue;
      const z = g.taille + (g.vers - g.taille) * (g.onde ? 1 - reste ** 3 : g.age);
      x.globalCompositeOperation = g.doux ? "source-over" : "lighter";
      x.globalAlpha = reste ** (g.onde ? 1.2 : 0.7) * (g.doux ? 0.5 : 1);
      x.save(); x.translate(g.x, g.y); x.rotate(g.angle); x.drawImage(im, -z, -z, z * 2, z * 2); x.restore();
    }
    return grains.length + vols.length > 0;
  });
  ajouterActeur((t) => grandsEffets()?.image(t) ?? false);
}
