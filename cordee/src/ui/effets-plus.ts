// Les grands effets des cordées : flammes, éclairs, ondes. Ils sont dans ../effets-combos/effets.js, un fichier à part
// partagé avec Le Cube, demandé à la première étape. Sans lui (appareil trop lent, sans carte graphique, fichier absent,
// « moins d'animations »), le jeu garde ses effets simples, dessinés dans particules.ts.
import type { Effets } from "../schemas/habillage.ts";
import { calme } from "./rythme.ts";

/** Adresse du fichier, avec son numéro de version : écrite par scripts/construire.ts */
declare const __EFFETS__: string;

/** Ce que sait faire effets-combos/src/cordee.js. Les positions sont en pixels, depuis le coin de l'écran. */
export interface GrandsEffets {
  readonly fini: boolean;
  encorder(cartes: Element[], double?: boolean): void;
  gerbe(description: Effets["gerbes"][string], x: number, y: number, force: number): void;
  traine(x0: number, y0: number, x1: number, y1: number, couleurs: readonly string[], taille: number): void;
  foudroyer(x0: number, y0: number, x1: number, y1: number): void;
  fumer(el: Element): void;
  niveau(n: number): void;
  impact(x: number, y: number): void;
  embraser(el: Element, secondes: number): void;
  vider(): void;
  image(t: number): boolean;
}
type Fabrique = { cordee(o: { derriere: HTMLElement; devant: HTMLElement; force: boolean }): Promise<GrandsEffets | null> };
declare global { interface Window { EffetsCombos?: Fabrique; __effetsForces?: boolean } }

let effets: GrandsEffets | null = null, demande = false;
/** null tant qu'ils ne sont pas là, ou si l'appareil a dû y renoncer */
export function grandsEffets(): GrandsEffets | null { return effets && !effets.fini ? effets : null; }
/** Demande le fichier, une seule fois */
export function chargerGrandsEffets(): void {
  if (demande || calme) return;
  demande = true;
  const s = document.createElement("script");
  s.src = __EFFETS__;
  s.onload = async () => {
    const cadre = (id: string) => document.getElementById(id)!;
    effets = (await window.EffetsCombos?.cordee({ derriere: cadre("effetsDerriere"), devant: cadre("effetsDevant"), force: !!window.__effetsForces })) ?? null;
  };
  document.head.append(s);
}
