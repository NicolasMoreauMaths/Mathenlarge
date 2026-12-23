// Le panneau « Mon bureau » : l'élève choisit crayon, cahier, plateau, tableau, clavier, pièce, jour ou nuit, et range ses objets.
import { GENRES } from "../engine/bureau.ts";
import type { Genre } from "../engine/bureau.ts";
import { $, P, bureau, image, imageDecor, t } from "./contexte.ts";
import { afficherScene, imageDe, objetsPoses, situer } from "./scene.ts";
import { bruit, suivreMusique } from "./sons.ts";
import { enregistrer } from "./stockage.ts";

type Onglet = Genre | "souvenir";
const ONGLETS: Onglet[] = [...GENRES, "souvenir"];
let genre: Onglet = "crayon", vues = new Set<string>();
export const persoOuvert = () => document.body.classList.contains("range");
const libres = () => GENRES.flatMap((g) => bureau.offres(g).filter((o) => o.libre).map((o) => g + o.id));

/** Une pastille sur le bouton quand un nouveau modèle vient d'être gagné */
export function surveillerOffres(): void {
  const l = libres();
  if (!vues.size || persoOuvert()) vues = new Set(l);
  $("persob").classList.toggle("neuf", l.some((x) => !vues.has(x)));
}

function afficherChoix(): void {
  $("genres").innerHTML = ONGLETS.map((g) => `<button data-g="${g}" aria-pressed="${g === genre}">${t("bureau.genres." + g)}</button>`).join("");
  const onglet = $("genres").querySelector<HTMLElement>("[aria-pressed=true]")!;
  $("genres").scrollLeft = onglet.offsetLeft - ($("genres").clientWidth - onglet.offsetWidth) / 2;
  $("persoa").textContent = t(genre === "souvenir" ? "bureau.aide_souvenirs" : "bureau.aide");
  if (genre === "souvenir") {
    $("choix").innerHTML = bureau.souvenirs().map((c) => `<h3>${t("bureau.souvenir_de", { classe: c.nom })}</h3>` + c.objets.map((o) => `<button data-p="${o.place}" aria-pressed="${o.garde}"><img src="${image(P.A[o.place]!.id)}" alt=""><b>${o.nom}</b></button>`).join("")).join("") || `<p>${t("bureau.aucun_souvenir")}</p>`;
    return;
  }
  const choisi = bureau.choix(genre);
  $("choix").innerHTML = bureau.offres(genre).map((o) => {
    const condition = o.libre ? "" : genre === "piece" ? t("bureau.piece_a_gagner", { classe: o.nom }) : t("bureau.a_gagner", { condition: o.condition });
    return `<button data-o="${o.id}" class="${genre === "piece" ? "vue" : ""}" aria-pressed="${o.id === choisi}"${o.libre ? "" : " disabled"}><img src="${genre === "piece" ? imageDecor(o.id, "vignette") : image(genre + "-" + o.id)}" alt=""><b>${o.nom}</b>${condition ? `<small>${condition}</small>` : ""}</button>`;
  }).join("");
}

/* ── Déplacer les objets : une poignée invisible sur chacun ── */
function placerPoignee(p: HTMLElement, place: number): void {
  const c = bureau.cadre(place)!;
  p.style.cssText = `left:${c.x + c.l * 0.12}%;top:${c.y}%;width:${c.l * 0.76}%;height:${c.h * 0.94}%;z-index:${Math.round(c.pied[1])}`;
}
function deplacer(p: HTMLElement, place: number, x: number, y: number): void { bureau.deplacer(place, x, y); situer(place); placerPoignee(p, place); }
function afficherPoignees(): void {
  $("poignees").innerHTML = "";
  for (const place of objetsPoses()) {
    const p = document.createElement("button");
    p.setAttribute("aria-label", t("bureau.deplacer", { nom: P.A[place]!.nom }));
    placerPoignee(p, place);
    p.onpointerdown = (e) => {
      e.preventDefault(); p.focus({ preventScroll: true }); p.setPointerCapture(e.pointerId);
      const r = $("poignees").getBoundingClientRect(), pied = bureau.cadre(place)!.pied, x0 = e.clientX, y0 = e.clientY;
      imageDe(place)?.classList.add("tenu");
      p.onpointermove = (m) => deplacer(p, place, pied[0] + (100 * (m.clientX - x0)) / r.width, pied[1] + (100 * (m.clientY - y0)) / r.height);
      p.onpointerup = p.onpointercancel = () => { p.onpointermove = p.onpointerup = p.onpointercancel = null; imageDe(place)?.classList.remove("tenu"); bruit("pose"); enregistrer(); };
    };
    p.onkeydown = (e) => {
      const d = ({ ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0], ArrowUp: [0, -1.5], ArrowDown: [0, 1.5] } as Record<string, [number, number]>)[e.key];
      if (!d) return;
      e.preventDefault();
      const pied = bureau.cadre(place)!.pied;
      deplacer(p, place, pied[0] + d[0], pied[1] + d[1]); enregistrer();
    };
    $("poignees").appendChild(p);
  }
}

export function ouvrirPerso(onglet: Onglet = genre): void {
  genre = onglet;
  document.body.classList.add("range");
  scrollTo(0, 0);
  $("perso").hidden = false; $("persob").hidden = true; $("big").inert = true;
  afficherChoix(); afficherPoignees(); surveillerOffres();
  $("persof").focus({ preventScroll: true });
}
export function fermerPerso(): void {
  document.body.classList.remove("range");
  $("perso").hidden = true; $("persob").hidden = false; $("big").inert = false; $("poignees").innerHTML = "";
  $("persob").focus({ preventScroll: true });
}
export function brancherPerso(): void {
  $("persob").onclick = () => ouvrirPerso();
  $("persof").onclick = fermerPerso;
  $("persor").onclick = () => { bureau.ranger(); objetsPoses().forEach(situer); afficherPoignees(); enregistrer(); bruit("pose"); };
  $("genres").onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-g]");
    if (!b) return;
    genre = b.dataset.g as Onglet; afficherChoix(); $("choix").scrollTo(0, 0);
    $("genres").querySelector<HTMLElement>(`[data-g="${genre}"]`)?.focus({ preventScroll: true });
  };
  $("choix").onclick = (e) => {
    const s = (e.target as Element).closest<HTMLElement>("[data-p]"), b = (e.target as Element).closest<HTMLElement>("[data-o]");
    if (s && bureau.garder(+s.dataset.p!)) {
      bruit("pose"); enregistrer(); afficherScene(); afficherPoignees();
      for (const x of $("choix").querySelectorAll<HTMLElement>("[data-p]")) x.setAttribute("aria-pressed", String(P.s.bur.sou[P.A[+x.dataset.p!]!.classe] === +x.dataset.p!));
    }
    if (!b || genre === "souvenir" || !bureau.choisir(genre, b.dataset.o!)) return;
    bruit(genre === "moment" ? "lampe" : "choix"); enregistrer(); afficherScene(); if (genre === "moment") suivreMusique();
    if (genre === "moment") { afficherChoix(); return; } // les images changent aussi
    for (const x of $("choix").children) x.setAttribute("aria-pressed", String(x === b));
  };
}
