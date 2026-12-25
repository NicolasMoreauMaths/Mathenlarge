// Le point d'entrée : window.EffetsCombos.cube(…) pour le Cube, window.EffetsCombos.cordee(…) pour la Cordée.
import { creerCordee } from "./cordee.js";
import { creerCube } from "./cube.js";
import { Rythme } from "./scene.js";

/** Renvoie null si l'appareil ne sait pas faire (pas de carte graphique utilisable) : le jeu garde ses effets simples */
const prudent = (creer) => async (o) => {
  try {
    if (!o.force) {
      const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      if (!gl) return null;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    Rythme.abandon = false; Rythme.lenteur = 0;
    Rythme.fixe = !!o.force;
    return await creer(o);
  } catch (e) { console.warn("Grands effets indisponibles :", e); return null; }
};
window.EffetsCombos = { cube: prudent(creerCube), cordee: prudent(creerCordee) };
