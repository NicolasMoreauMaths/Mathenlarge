// Le bureau de l'élève : la pièce de sa classe, les objets qu'il a gagnés, et le crayon qui écrit pour de vrai dans le cahier.
import { $, P, bureau, contenu, defis, image, imageDecor, imagePupitre, nuit, questions } from "./contexte.ts";
import { bruit } from "./sons.ts";
import type { Scenes } from "../schemas/jeu.ts";

const S = contenu.scenes, CALME = matchMedia("(prefers-reduced-motion:reduce)");
const scene = $("scene");
type Decor = Scenes["decors"][number];
const decorDe = (classe: string): Decor => S.decors.find((d) => d.classe === classe)!;
let affiche = { classe: "", nuit: false }, avant = "";
const poses = new Map<number, HTMLElement>(); // place → image posée sur le bureau

const placer = (c: { x: number; y: number; l: number; h: number }) => `left:${c.x}%;top:${c.y}%;width:${c.l}%;height:${c.h}%`;
const changerImage = (id: string, src: string) => { const i = $<HTMLImageElement>(id); if (i.getAttribute("src") !== src) i.src = src; };

/* ── Les objets ── */
export const objetsPoses = () => [...poses.keys()];
export const imageDe = (place: number) => poses.get(place);
export function situer(place: number): void {
  const c = bureau.cadre(place)!, el = poses.get(place);
  if (el) el.style.cssText = placer(c) + `;z-index:${10 + Math.round(c.pied[1])}`;
}
function poserObjet(place: number, nouveau: boolean): void {
  if (poses.has(place) || !bureau.cadre(place)) return;
  const el = document.createElement("span");
  el.className = "ob" + (nouveau ? " arrive" : "");
  el.innerHTML = `<img src="${imageDecor(P.A[place]!.classe, P.A[place]!.id)}" alt="">`;
  poses.set(place, el);
  situer(place);
  scene.insertBefore(el, $("crayon"));
}
/** Le tableau et le clavier des questions : leurs images et leurs couleurs passent au style de la page */
function habillerPupitre(tableau: string, clavier: string): void {
  const { tableaux, claviers } = contenu.personnalisation, t = tableaux.find((x) => x.id === tableau)!.couleurs, c = claviers.find((x) => x.id === clavier)!.couleurs;
  const style: Record<string, string> = { ...t, fond: nuit() ? t.fond_nuit : t.fond, tableau: imagePupitre("tableau-" + tableau + (nuit() ? "-nuit" : "")) };
  for (const [nom, couleur] of Object.entries(c)) style["clavier_" + nom] = couleur;
  for (const morceau of ["socle", "chiffre", "signe"]) style["image_" + morceau] = imagePupitre(`clavier-${clavier}-${morceau}`);
  for (const [nom, x] of Object.entries(style)) $("question").style.setProperty("--" + nom, x);
}
/** Le cadre du tableau accroché au mur, en % de la scène */
export const cadreDuMur = () => decorDe(bureau.choix("piece")).mur;
/* ── La pièce, telle que l'élève l'a choisie ── */
function afficherPiece(classe: string): void {
  const piece = bureau.choix("piece"), plateau = bureau.choix("bureau"), cahier = bureau.choix("cahier"), crayon = bureau.choix("crayon"), tableau = bureau.choix("tableau"), clavier = bureau.choix("clavier"), cle = [classe, piece, plateau, cahier, crayon, tableau, clavier, nuit()].join();
  if (cle === avant) return;
  const entree = !avant || avant.split(",")[1] !== piece;
  avant = cle;
  const d = decorDe(piece), racine = document.documentElement;
  racine.dataset.theme = nuit() ? "dark" : "light";
  racine.style.setProperty("--ambiance", `url("${imageDecor(piece, "flou")}")`);
  document.body.dataset.decor = piece;
  changerImage("fond", imageDecor(piece, "piece"));
  $("plateau").hidden = plateau === contenu.personnalisation.bureaux[0]!.id; // le premier est déjà dans la pièce
  if (!$("plateau").hidden) changerImage("plateau", imageDecor(piece, "bureau-" + plateau));
  $("plateau").style.cssText = `top:${S.bureau.haut}%;height:calc(${100 - S.bureau.haut}% + 2px)`; // un peu plus, pour ne pas voir l'autre plateau dessous
  $("cahier").style.cssText = placer(d.cahiers[cahier]!); changerImage("cahier", imageDecor(piece, "cahier-" + cahier));
  $("crayon").style.cssText = placer(d.crayons[crayon]!); changerImage("crayon-img", imageDecor(piece, "crayon-" + crayon));
  $("accroche").style.cssText = placer(d.tableaux[tableau]!); changerImage("accroche", imageDecor(piece, "tableau-" + tableau));
  habillerPupitre(tableau, clavier);
  if (entree) { scene.classList.remove("entre"); void scene.offsetWidth; scene.classList.add("entre"); }
  suivre(false);
}
const estPose = (i: number) => (P.deLaClasse(i) ? P.s.own[i]! > 0 : bureau.souvenirsPoses().includes(i));
/** Le post-it collé au bureau : le nombre d'erreurs à refaire. Quand il y en a une de moins, une feuille s'envole. */
let feuillets = 0;
function afficherPostit(): void {
  const n = defis.aRefaire().length, p = $("refaire");
  if (n < feuillets && !CALME.matches) {
    const f = p.cloneNode(true) as HTMLElement;
    f.removeAttribute("id"); f.inert = true; f.classList.add("decolle");
    p.after(f); setTimeout(() => f.remove(), 1200);
  }
  if (n !== feuillets) { feuillets = n; $("refaire-n").textContent = String(n); }
  p.hidden = !n;
}
/** Appelé en continu : suit les choix de l'élève, pose les objets gagnés, retire les autres. */
export function afficherScene(): void {
  const classe = contenu.classes[P.s.lvl ?? 0]!.id, change = affiche.classe !== classe;
  if (change || affiche.nuit !== nuit()) {
    affiche = { classe, nuit: nuit() };
    for (const el of poses.values()) el.remove();
    poses.clear();
    if (change) viderPages();
  } else if (!change) for (const i of poses.keys()) if (!estPose(i)) { poses.get(i)!.remove(); poses.delete(i); }
  const premier = poses.size === 0;
  afficherPiece(classe); afficherPostit();
  for (const i of P.ordre) if (P.s.lvl != null && P.deLaClasse(i) && P.s.own[i]! > 0) poserObjet(i, !change && !(premier && P.s.own.filter((n) => n > 0).length > 1));
  for (const i of bureau.souvenirsPoses()) poserObjet(i, !change && !premier);
}

/* ── Le cahier : deux feuilles plates, déformées pour épouser les pages de l'image ── */
const L = 472, H = 648, LIGNES = 6, INTERLIGNE = 92, HAUT = 126, MARGE = 80, ECRITURE = 66, ETIRE = 1.35; // la page est vue de biais : on étire les signes en hauteur pour qu'ils restent lisibles
const feuilles = [$<HTMLCanvasElement>("page-g"), $<HTMLCanvasElement>("page-d")];
type Projection = [number, number, number, number, number, number, number, number]; // a b c d e f g h
let projections: Projection[] = [], taille = { l: 0, h: 0 };

/** La transformation qui envoie la feuille sur les quatre coins de la page (en points de l'écran) */
function projeter(coins: [number, number][]): Projection {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = coins.map(([x, y]) => [(x * taille.l) / 100, (y * taille.h) / 100]) as [[number, number], [number, number], [number, number], [number, number]];
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = ax * by - bx * ay;
  const g = (sx * by - bx * sy) / det, h = (ax * sy - sx * ay) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}
function ajuster(): void {
  taille = { l: scene.clientWidth, h: scene.clientHeight };
  if (!taille.l) return;
  projections = S.pages.map((p) => projeter(p));
  projections.forEach(([a, b, c, d, e, f, g, h], i) => {
    feuilles[i]!.style.transform = `matrix3d(${[a / L, d / L, 0, g / L, b / H, e / H, 0, h / H, 0, 0, 1, 0, c, f, 0, 1].join(",")})`;
  });
  suivre(false);
}
const surEcran = (page: number, x: number, y: number): [number, number] => {
  const [a, b, c, d, e, f, g, h] = projections[page]!, u = x / L, v = y / H, w = g * u + h * v + 1;
  return [(a * u + b * v + c) / w, (d * u + e * v + f) / w];
};
/** La mine, sur l'image d'origine, touche ce point de la page de droite */
const MINE: [number, number, number] = [1, 0.4237 * L, 0.4136 * H];

let page = 0, ligne = 0, texte = "", ecrits = 0;
const ici = (): [number, number, number] => {
  const c = feuilles[page]!.getContext("2d")!;
  return [page, MARGE + c.measureText(texte.slice(0, ecrits)).width, HAUT + ligne * INTERLIGNE - 4];
};
function suivre(anime = true): void {
  if (!projections.length) return;
  const [x0, y0] = surEcran(...MINE), [x, y] = ecrits || ligne || page ? surEcran(...ici()) : [x0, y0], el = $("crayon");
  el.classList.toggle("vif", anime);
  el.style.transform = `translate(${(x - x0).toFixed(1)}px,${(y - y0).toFixed(1)}px)`;
}
function viderPages(): void {
  for (const f of feuilles) {
    f.width = L; f.height = H; // efface aussi le contenu
    const c = f.getContext("2d")!;
    c.font = `${ECRITURE}px 'Patrick Hand',cursive`; c.fillStyle = c.strokeStyle = nuit() ? "#0c1650" : "#1d2f8c"; c.lineWidth = 1.6; c.textBaseline = "alphabetic";
    f.classList.remove("tourne");
  }
  page = ligne = ecrits = 0; texte = "";
}
/** Un calcul juste, tiré des questions de la classe (seulement ceux qui s'écrivent en chiffres) ; s'il n'y en a pas, des classes d'avant */
function calcul(): string {
  const ici = P.ordre.filter(P.deLaClasse), dejaVus = P.ordre.filter((i) => P.rangClasse[i]! <= (P.s.lvl ?? 0));
  for (let essai = 0; essai < 60; essai++) {
    const themes = essai < 20 && ici.length ? ici : dejaVus, id = P.A[themes[Math.floor(Math.random() * themes.length)]!]!.id, niveau = essai % 2, l = questions.questionsDe(id, niveau);
    const q = questions.poser(l[Math.floor(Math.random() * l.length)]!, niveau), t = `${q.enonce} = ${q.reponse.replace(".", ",").replace("-", "−")}`;
    if (/^[0-9 ()+−×÷,]+$/.test(q.enonce) && /^-?[0-9.]+$/.test(q.reponse) && feuilles[0]!.getContext("2d")!.measureText(t).width < L - MARGE - 34) return t;
  }
  return "7 × 8 = 56";
}
/** Un clic : le crayon écrit deux signes de plus. */
export function ecrireAuCahier(): void {
  if (!projections.length) return;
  if (ecrits >= texte.length) {
    if (texte) ligne++;
    if (ligne >= LIGNES) { ligne = 0; page++; }
    if (page > 1) { viderPages(); bruit("page"); if (!CALME.matches) { const f = $("tourne"); f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); } }
    texte = calcul(); ecrits = 0;
  }
  const c = feuilles[page]!.getContext("2d")!, [, x, y] = ici(), suite = texte.slice(ecrits, ecrits + 2);
  c.setTransform(1, 0, 0, ETIRE, x, y); c.fillText(suite, 0, 0); c.strokeText(suite, 0, 0); c.resetTransform();
  ecrits += suite.length;
  suivre();
  const g = $("crayon-img");
  if (!CALME.matches) g.animate([{ transform: "none" }, { transform: "translate(-1.2%,2%) rotate(-3deg)" }, { transform: "translate(.8%,-1%) rotate(2deg)" }, { transform: "none" }], { duration: 170 });
}
export function pointeDuCrayon(): [number, number] { return projections.length ? surEcran(...(ecrits ? ici() : MINE)) : [taille.l / 2, taille.h / 2]; }

/* ── La vie du bureau : de temps en temps, un objet qui produit sursaute et lâche une étoile ── */
function sursaut(): void {
  if (document.hidden || CALME.matches || document.body.matches(".modale,.question")) return;
  const l = [...poses].filter(([i]) => P.s.own[i]! > 0 && P.A[i]!.production > 0);
  if (!l.length) return;
  const [, el] = l[Math.floor(Math.random() * l.length)]!;
  el.classList.remove("saute", "arrive"); void el.offsetWidth; el.classList.add("saute");
  const e = document.createElement("img");
  e.src = image("etoile"); e.alt = ""; e.className = "lachee";
  el.appendChild(e);
  setTimeout(() => e.remove(), 1100);
}
export function brancherScene(): void {
  new ResizeObserver(ajuster).observe(scene);
  void document.fonts?.load("42px 'Patrick Hand'").then(() => { if (!texte) viderPages(); });
  setInterval(sursaut, 2200);
}
