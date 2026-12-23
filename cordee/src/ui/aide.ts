// Le tutoriel et les règles du jeu, décrits dans aide.json.
import { M, nb, remplirTexte, t, typo } from "./contexte.ts";
import { ouvrirNouvelle, passerTuto } from "./accueil.ts";
import { htmlCarte, htmlCompagnon, htmlRival } from "./briques.ts";
import { $, bouton, fermer, ouvrir, tous } from "./page.ts";
import { son } from "./sons.ts";
import type { Bloc } from "../schemas/aide.ts";

const { tutoriel, regles } = M.contenu.aide;

export function htmlRegles(): string { return regles.map((r) => `<h3>${r.titre}</h3><p>${typo(remplirTexte(r.texte))}</p>`).join(""); }

function htmlBloc(b: Bloc): string {
  if ("texte" in b) return `<p>${typo(remplirTexte(b.texte))}</p>`;
  if ("cartes" in b) return `<div class="tuto-demo">${b.cartes.map((n) => htmlCarte({ n }, "", "div")).join("")}</div>`;
  if ("calcul" in b) {
    const { points, coef } = b.calcul, cas = (classe: string, n: number, nom: string) => `<div class="calc-case ${classe}"><span>${n}</span><small>${nom}</small></div>`;
    return `<div class="tuto-calc">${cas("pts", points, t("jeu.points"))}<span class="fois">×</span>${cas("coef", coef, t("jeu.coef"))}<span class="egal">= ${nb(points * coef)}</span></div>`;
  }
  const galerie = "compagnons" in b ? b.compagnons.map((id) => htmlCompagnon(id, { classe: "vitrine" })) : b.rivaux.map((id) => htmlRival(id, { classe: "vitrine" }));
  return `<div class="tuto-demo" style="--kw:78px;--kh:104px">${galerie.join("")}</div>`;
}

let pas = 0;
/** jouerEnsuite : au premier lancement, le tutoriel mène à la préparation de la partie */
export function ouvrirTuto(jouerEnsuite: boolean): void {
  const { pages, precedent, suivant } = tutoriel;
  pas = 0;
  ouvrir(pages.map((p, i) => `<div class="tuto-pas${i === 0 ? " vu" : ""}"><h2>${p.titre}</h2>${p.blocs.map(htmlBloc).join("")}</div>`).join("") +
    `<div class="tuto-points">${pages.map((_, i) => `<i${i === 0 ? ' class="vu"' : ""}></i>`).join("")}</div>` +
    `<div class="fenetre-pied"><button class="btn fantome fin" type="button" data-action="tuto-prec" id="tutoPrec" disabled>${precedent}</button>` +
    `<button class="btn" type="button" data-action="tuto-suiv" id="tutoSuiv" data-lancer="${jouerEnsuite ? 1 : ""}">${suivant}</button></div>`, { fixe: jouerEnsuite });
}
export function allerTuto(sens: number): void {
  const pages = tous(".tuto-pas", $("fenetre")), dernier = pages.length - 1, suiv = bouton("tutoSuiv"), jouerEnsuite = !!suiv.dataset.lancer;
  if (sens > 0 && pas === dernier) {
    passerTuto();
    fermer();
    if (jouerEnsuite) ouvrirNouvelle();
    return;
  }
  pas = Math.max(0, Math.min(dernier, pas + sens));
  pages.forEach((p, i) => { p.classList.toggle("vu", i === pas); });
  tous(".tuto-points i", $("fenetre")).forEach((p, i) => { p.classList.toggle("vu", i <= pas); });
  bouton("tutoPrec").disabled = pas === 0;
  suiv.textContent = pas < dernier ? tutoriel.suivant : jouerEnsuite ? tutoriel.commencer : tutoriel.compris;
  $("fenetre").scrollTop = 0;
  son("clic");
}
