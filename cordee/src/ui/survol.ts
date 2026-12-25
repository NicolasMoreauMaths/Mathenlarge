// À la souris : s'arrêter sur un compagnon, le nom d'une cordée, une carte ou un bouton l'explique, sans rien ouvrir.
import { D, E, M, R, t, tt, typo } from "./contexte.ts";
import { htmlFinition } from "./briques.ts";
import { SOURIS, bulleOuverte, fermerDefinition, htmlDefinition, ouvrirBulle } from "./definition.ts";
import { apercuCourant } from "./etape.ts";
import type { EtatCompagnon } from "../engine/types.ts";

const CIBLES = ".mot-cordee, .compagnon[data-comp]:not(.vitrine):not([data-offre]), .compagnon[data-cible], #main .carte, .grille-paquet .carte, [data-bulle]";

function phraseEtat(e: EtatCompagnon, si: { cordee?: string | string[] | undefined } | undefined): string {
  if (e.etat !== "muet") return t("survol." + e.etat);
  return t("survol.manque_" + e.manque!, { noms: [si?.cordee ?? []].flat().map((c) => M.CORDEES[c]!.nom) });
}
/** L'effet d'un compagnon et, s'il est dans l'équipe, ce qu'il fait en ce moment */
function htmlBulleCompagnon(id: string, slot: number | null): string {
  const d = M.COMPAGNONS[id]!, { run } = E, engage = slot != null ? run?.compagnons[slot] : null;
  let h = `<b>${d.nom}</b> <small class="r-${d.rarete}">${M.RARETES[d.rarete]!.nom}</small><p>${typo(d.effet)}</p>`;
  if (!run || !engage || slot == null) return h;
  const copie = d.copie ? M.effectif(run.compagnons, slot) : null, vrai = copie?.def ?? d;
  if (copie) h += `<p>${typo(t("compagnon.copie", { nom: copie.def.nom }))} ${typo(copie.def.effet)}</p>`;
  const compteur = M.effetDynamique(copie?.etat ?? engage);
  if (compteur) h += `<p>${typo(compteur)}</p>`;
  if (engage.fin) h += `<p>${htmlFinition(id, engage.fin)}</p>`;
  if (run.phase === "jeu" && run.manche && !E.occupe) {
    const e = M.etatsEquipe(run, ...apercuCourant())[slot]!;
    // dans le noir (défi d'un rival), rien ne trahit ce que valent les cartes
    if (!M.rivalActif(run).aveugle || !["attend", "agit", "peut_etre", "muet"].includes(e.etat)) {
      const effet = vrai.effets?.[0];
      h += `<p class="etat ${e.etat}">${typo(phraseEtat(e, effet && "si" in effet ? effet.si : undefined))}</p>`;
    }
  }
  return h;
}
/** Une carte : son amélioration, ou pourquoi elle ne marque pas. Jamais ses diviseurs : c'est à l'élève de les trouver. */
function htmlBulleCarte(el: HTMLElement): string {
  const c = E.run && M.carte(E.run, +(el.dataset.uid ?? 0)), b = c?.bonus ? M.BONUS_CARTE[c.bonus] : null;
  const neutre = el.classList.contains("neutre");
  if (!b && !neutre) return "";
  return (b ? `<b>${D.icone(b.icone)} ${t("carte.bonus", { nom: b.nom.toLowerCase() })}</b><p>${typo(b.effet)}.</p>` : "") +
    (neutre ? `<p>${tt("survol.neutre")}</p>` : "") + `<p class="etat">${tt("survol.clic_droit")}</p>`;
}
function contenu(el: HTMLElement): string {
  const { cordee, comp, cible, slot, bulle } = el.dataset;
  if (bulle) return el.closest(".calcul.vide") ? "" : `<p>${tt("survol." + bulle, { n: el.dataset.n ?? "" })}</p>`;
  if (cordee) return htmlDefinition(cordee);
  if (cible) return htmlBulleCompagnon(E.run!.compagnons[+cible]!.id, +cible);
  if (comp) return htmlBulleCompagnon(comp, slot != null ? +slot : null);
  return htmlBulleCarte(el);
}

export function installerSurvol(): void {
  if (!SOURIS) return;
  let cible: HTMLElement | null = null, attente: ReturnType<typeof setTimeout> | undefined, x = 0, y = 0;
  const quitter = (): void => { clearTimeout(attente); if (cible && bulleOuverte() === cible) fermerDefinition(); cible = null; };
  const montrer = (): void => {
    if (!cible?.isConnected || document.body.classList.contains("glisse-en-cours") || bulleOuverte() === cible) return;
    const html = contenu(cible);
    if (html) ouvrirBulle(cible, html, !!cible.closest("#equipe"));
  };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = (e.target as Element).closest?.<HTMLElement>(CIBLES) ?? null;
    if (el === cible) return;
    quitter();
    cible = el;
    if (el) attente = setTimeout(montrer, R.delais.survol);
  });
  document.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  // un clic a son propre effet : la bulle s'efface, et ne revient que si la souris repart
  document.addEventListener("pointerdown", () => clearTimeout(attente), true);
  document.documentElement.addEventListener("pointerleave", quitter);
  // l'écran a changé sous la souris (nouvelle main, fenêtre ouverte) : la bulle ne reste pas en l'air
  setInterval(() => {
    if (cible && bulleOuverte() === cible && document.elementFromPoint(x, y)?.closest(CIBLES) !== cible) quitter();
  }, 200);
}
