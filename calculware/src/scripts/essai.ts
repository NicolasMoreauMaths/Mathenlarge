// Construit la page d'essai des nouveaux gestes : ./essai.html, un seul fichier, jamais publié.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderGame } from "./build.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { html } = await renderGame(join(ROOT, "src", "essai", "main.ts"));
// Sans manifeste, icônes ni script du site : la page se suffit à elle-même.
writeFileSync(join(ROOT, "essai.html"), html.replace(/<script[^>]+src="[^"]*xp-ateliers[^"]*"[^>]*><\/script>\s*/g, "").replace(", viewport-fit=cover", "").replace(/<link[^>]+rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\s*/g, "").replace(/<title>[^<]*<\/title>/, "<title>CalculWare ! — page d'essai</title>\n<meta name=\"claude:search\" content=\"Page d'essai de CalculWare !, un jeu de micro-jeux de calcul mental : une fronde, un plateau à pencher et une pile de caisses, avec de la physique. On choisit la classe, la difficulté et la vitesse, puis on joue dix questions.\">"));
console.log("✓ essai.html construit");
