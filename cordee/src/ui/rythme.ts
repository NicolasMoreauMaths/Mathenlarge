// La vitesse de tout ce qui bouge : animations rapides, coup d'accélérateur, appareil réglé sur « moins d'animations ».
import { E, R } from "./contexte.ts";
import { profil } from "./sauvegarde.ts";

const A = R.animations;
/** L'élève a demandé moins d'animations dans les réglages de son appareil */
export const calme = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** 1 : vitesse normale ; 0,5 : deux fois plus vite */
export function allure(): number { return (profil.vite ? A.rapide : 1) * (E.accelere ? A.accelere : 1) * (calme ? A.calme : 1); }
export function pause(ms: number): Promise<void> { return new Promise((r) => { setTimeout(r, ms * allure()); }); }
