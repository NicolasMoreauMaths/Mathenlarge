// Les grimpeurs : des planches d'images (voir decors.json). Le meneur a sa planche complète ; pour un
// mathématicien, on habille un corps à ses couleurs et on y pose son visage.
import { D, M } from "./contexte.ts";
import { adresse } from "./habillage.ts";
import type { ANIMATIONS } from "../schemas/habillage.ts";

const P = M.contenu.decors.personnages, { largeur: L, hauteur: H, finesse: F, contour: C } = P;
/** De la place autour de la case, pour les chapeaux et les chevelures */
const MARGE = 20;
const CASE = Object.fromEntries(P.poses.map((p, i) => [p.id, i])) as Record<string, number>;
const NB = P.poses.length;
export type Animation = (typeof ANIMATIONS)[number];

/* ── Les planches ── */
/** Déjà décodées : sinon le navigateur les relit à chaque dessin, et la montée saccade */
const planches: Record<string, ImageBitmap | HTMLImageElement> = {};
let arrivee: Promise<unknown> | null = null;
export const MENEUR = P.meneurs[Math.floor(Math.random() * P.meneurs.length)]!;
const PLANCHES = [MENEUR, ...Object.values(P.corps).flatMap((c) => [c, ...P.teintes.map((t) => `${c}-${t}`)])];
/** Télécharge les planches ; tenue quand elles sont toutes là */
export function chargerPersonnages(): Promise<unknown> {
  return (arrivee ??= Promise.all(PLANCHES.map(async (id) => {
    const im = new Image();
    im.src = adresse("personnages/" + id);
    try { await im.decode(); planches[id] = await createImageBitmap(im).catch(() => im); } catch { /* hors connexion : la montagne reste vide */ }
  })));
}
/** Une pose d'une planche, comme image ordinaire dans la page */
export function imagePose(planche: string, pose: string): string {
  return `<i class="pose" style="aspect-ratio:${L}/${H};background-image:url('${adresse("personnages/" + planche)}');background-size:${NB * 100}% auto;background-position:${(CASE[pose]! / (NB - 1)) * 100}% 0"></i>`;
}

/* ── L'assemblage ── */
const toile = (l: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement("canvas"); c.width = Math.ceil(l); c.height = Math.ceil(h); return [c, c.getContext("2d")!]; };
/** Le corps d'un mathématicien, dans toutes les poses, à ses couleurs. z : pixels par unité */
function corpsColorie(corps: string, couleurs: Record<(typeof P.teintes)[number], string>, z: number): HTMLCanvasElement | null {
  const l = NB * L * z, h = 2 * H * z, [c, x] = toile(l, h), [couche, y] = toile(l, h);
  if (!planches[corps]) return null;
  x.drawImage(planches[corps], 0, 0, l, h);
  for (const t of P.teintes) {
    const im = planches[`${corps}-${t}`];
    if (!im) return null;
    y.globalCompositeOperation = "copy"; y.drawImage(im, 0, 0, l, h);
    y.globalCompositeOperation = "multiply"; y.fillStyle = couleurs[t]; y.fillRect(0, 0, l, h);
    y.globalCompositeOperation = "destination-in"; y.drawImage(im, 0, 0, l, h);
    x.drawImage(couche, 0, 0);
  }
  return c;
}
const visages: Record<string, HTMLImageElement> = {};
function visage(id: string): HTMLImageElement {
  return (visages[id] ??= Object.assign(new Image(), { src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(D.tete(id)) }));
}
/** Le visage, avec le même contour sombre que tout le reste du jeu */
function visageCerne(im: HTMLImageElement, z: number): HTMLCanvasElement {
  const { l, h } = D.CADRE_TETE, e = P.tete.taille * z, [net, n] = toile(l * e, h * e), [ombre, o] = toile(l * e, h * e), [fini, f] = toile(l * e, h * e);
  n.drawImage(im, 0, 0, net.width, net.height);
  o.drawImage(net, 0, 0); o.globalCompositeOperation = "source-in"; o.fillStyle = C.couleur; o.fillRect(0, 0, net.width, net.height);
  for (let k = 0; k < 12; k++) f.drawImage(ombre, Math.cos((k * Math.PI) / 6) * C.epaisseur * z, Math.sin((k * Math.PI) / 6) * C.epaisseur * z);
  f.drawImage(net, 0, 0);
  return fini;
}

export type Figurine = {
  el: HTMLElement;
  poser(pose: string): void;
  /** Assemble la figurine si ses images sont arrivées ; vrai si ce travail vient d'être fait */
  preparer(): boolean;
};
/** id : un mathématicien ou un rival ; null : le meneur. nettete : pixels de l'écran pour un pixel du paysage */
export function creerFigurine(id: string | null, nettete: number, classe = "perso"): Figurine {
  const z = Math.min(F, nettete), l = Math.ceil((L + 2 * MARGE) * z), h = Math.ceil((H + 2 * MARGE) * z), [ecran, E] = toile(l, h), tete = id ? visage(id) : null;
  const el = document.createElement("div");
  el.className = classe;
  Object.assign(ecran.style, { width: l / z + "px", height: h / z + "px", left: -L / 2 - MARGE + "px", top: P.pieds - H - MARGE + "px" });
  el.innerHTML = '<i class="ombre"></i>';
  el.append(ecran);
  /** Toutes les poses côte à côte */
  let bande: HTMLCanvasElement | null = null, montree = "";
  function preparer(): boolean {
    if (bande || (tete && !tete.complete)) return false;
    const look = id ? D.couleurs(id) : null, source = look ? corpsColorie(look.femme ? P.corps.femme : P.corps.homme, look, z) : planches[MENEUR];
    if (!source) return false;
    const [c, x] = toile(NB * l, h), pas = look ? z : F, visageNet = tete ? visageCerne(tete, z) : null;
    P.poses.forEach(({ tete: [tx, ty, angle], devant }, i) => {
      const couche = (rang: number): void => { x.drawImage(source, i * L * pas, rang * H * pas, L * pas, H * pas, 0, 0, L, H); };
      x.setTransform(z, 0, 0, z, i * l + MARGE * z, MARGE * z);
      couche(0);
      if (!visageNet) return;
      const { x: vx, y: vy, l: vl, h: vh } = D.CADRE_TETE;
      x.save(); x.translate(tx, ty); x.rotate((angle * Math.PI) / 180); x.scale(P.tete.taille, P.tete.taille);
      x.drawImage(visageNet, vx - 50, vy - P.tete.cou, vl, vh); x.restore();
      if (devant) couche(1);
    });
    bande = c;
    return true;
  }
  return {
    el, preparer,
    poser(pose) {
      if (pose === montree || (!bande && !preparer())) return;
      montree = pose;
      E.clearRect(0, 0, l, h); E.drawImage(bande!, CASE[pose]! * l, 0, l, h, 0, 0, l, h);
    },
  };
}
/** L'image d'une animation, d'après le temps (secondes) ou la distance parcourue */
export function poseDe(nom: Animation, temps: number, distance = 0): string {
  const { poses, rythme, foulee } = P.animations[nom], n = poses.length, k = foulee ? (distance / foulee) * n : temps * rythme!;
  return poses[((Math.floor(k) % n) + n) % n]!;
}
