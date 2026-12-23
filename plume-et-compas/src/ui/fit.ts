// Ajustement des cartes à l'écran : aucun contenu ici, seulement de la mise en page mesurée.
// Une carte de la main recouverte par sa voisine n'a qu'une bande visible ; son nom, son type et son texte
// sont réduits pour y tenir, et quand la bande est trop étroite la carte passe en « tranche »
// (coût, dessin, nom à la verticale). La carte entière revient au survol ou à la sélection.
import { $$ } from "./dom.ts";

const STEPS = [1, 0.93, 0.86, 0.8, 0.74, 0.68, 0.62, 0.56, 0.5];
/** Tailles de caractères (px) en dessous desquelles on ne descend pas : plutôt couper que rendre illisible. */
const MIN_PX = { name: 9, type: 6.5, text: 8.4 };
/** Part visible de la carte en dessous de laquelle on n'essaie plus d'y loger le texte. */
const SPINE_BELOW = 0.56;
const FADE = "linear-gradient(#000 72%, transparent)";
const VARS = ["--nf", "--yf", "--tf", "--tm", "--nfh", "--yfh", "--tfh", "--tmh"];

const px = (el: Element, prop: "paddingLeft" | "paddingRight" | "paddingTop" | "paddingBottom" | "fontSize"): number => parseFloat(getComputedStyle(el)[prop]) || 0;

/** Réduit pas à pas la grandeur `v` jusqu'à ce que `fits` soit vrai ; s'arrête à la taille plancher. */
function shrink(card: HTMLElement, v: string, sized: Element, minPx: number, fits: () => boolean): boolean {
  card.style.setProperty(v, "1");
  if (fits()) return true;
  const base = px(sized, "fontSize");
  for (const f of STEPS.slice(1)) {
    if (base * f < minPx) break;
    card.style.setProperty(v, String(f));
    if (fits()) return true;
  }
  return false;
}

/** Mesure la carte dans son état courant et règle les trois grandeurs (suffixe « h » : carte entière). */
function measure(card: HTMLElement, h: "" | "h"): void {
  const name = card.querySelector<HTMLElement>(".c-name"), type = card.querySelector<HTMLElement>(".c-type"), text = card.querySelector<HTMLElement>(".c-text");
  const nameIn = name?.firstElementChild as HTMLElement | null, typeIn = type?.firstElementChild as HTMLElement | null, body = text?.firstElementChild as HTMLElement | null;
  if (name && nameIn) {
    const room = () => name.clientHeight - px(name, "paddingTop") - px(name, "paddingBottom");
    const wide = () => name.clientWidth - px(name, "paddingLeft") - px(name, "paddingRight");
    card.classList.remove(`clamp${h}`);
    // en tranche, le nom est coupé net à la hauteur disponible : on garde une marge pour ne pas le tronquer d'un demi-pixel
    const slack = h === "" && card.classList.contains("spine") ? -1.5 : 1;
    const nameOk = shrink(card, `--nf${h}`, nameIn, MIN_PX.name, () => Math.max(nameIn.offsetHeight, nameIn.scrollHeight) <= room() + slack && nameIn.scrollWidth <= wide() + 1);
    // même à la taille plancher le nom ne tient pas : deux lignes au plus, la suite en points de suspension
    card.classList.toggle(`clamp${h}`, !nameOk);
  }
  if (type && typeIn && type.offsetWidth) {
    card.style.setProperty(`--yf${h}`, "1");
    const room = type.clientWidth - px(type, "paddingLeft") - px(type, "paddingRight");
    const need = typeIn.offsetWidth;
    if (need > room + 0.5) card.style.setProperty(`--yf${h}`, String(Math.max(MIN_PX.type / px(typeIn, "fontSize"), (room / need) * 0.98).toFixed(3)));
  }
  if (text && body && text.offsetHeight) {
    const ok = shrink(card, `--tf${h}`, body, MIN_PX.text, () => body.offsetHeight <= text.clientHeight - px(text, "paddingBottom") + 1);
    card.style.setProperty(`--tm${h}`, ok ? "none" : FADE);
  }
}

function fitCard(card: HTMLElement): void {
  card.classList.remove("sq", "spine", "clamp", "clamph");
  for (const v of VARS) card.style.removeProperty(v);
  if (!card.offsetWidth) return;
  measure(card, "h");
  const next = card.nextElementSibling;
  if (!card.parentElement?.classList.contains("hand") || !next || card.classList.contains("sel")) return;
  const overlap = -(parseFloat(getComputedStyle(next).marginLeft) || 0);
  if (overlap <= 0.5) return;
  const visible = card.offsetWidth - overlap;
  card.classList.add(visible >= card.offsetWidth * SPINE_BELOW ? "sq" : "spine");
  measure(card, "");
}

/** À appeler après chaque affichage : ajuste toutes les cartes présentes sous `root`. */
export function fitCards(root: ParentNode = document): void {
  for (const card of $$(".card", root)) fitCard(card);
  // si le nom d'une carte recouverte ne tient pas à côté de son coût, toute la main se passe des noms : des bandes homogènes
  for (const hand of $$(".hand", root)) hand.classList.toggle("nonames", !!hand.querySelector(".card.sq.clamp"));
}
