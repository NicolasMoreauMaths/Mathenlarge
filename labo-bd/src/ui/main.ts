// Point d'entrée : rassemble le contenu et ouvre l'écran titre.
import content from "virtual:content";
import { Game } from "./game.ts";
import { preload, place, ui } from "./art.ts";
import { startPhone } from "./phone.ts";
import { titleScreen } from "./title.ts";

startPhone(); const g = new Game(content);
void Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => preload([place("toit"), ui("titre")], 1800)).then(() => { document.getElementById("attente")?.remove(); void g.go(titleScreen, { quick: true }); });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load", () => { void navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((r) => r.active?.postMessage("tout")).catch(() => {}); });
