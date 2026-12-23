import { arrondi, court, fr, thales } from "./maths.ts";
import type { Erreur, Mesure, Verdict } from "./maths.ts";

// Tous les mots du jeu. Aides : mots simples, sans formule, sans réponse (règles de notes/regles_indices.md).
export const objectifs = {
  kit: "Prends le matériel posé sur la caisse, au début de la jetée",
  crochet: "Va au pied du phare et accroche le mètre à la prise jaune",
  laser: "Recule sur la jetée et pose le laser là où tu veux",
  viser: "Relève le rayon vert jusqu'à la poulie, au bout du bras jaune",
  mire: "Reviens vers le phare avec la mire et plante-la dans le rayon",
  monter: "Entre dans le phare et monte jusqu'au treuil",
  treuil: "Au treuil : descends juste la longueur de câble qu'il faut",
  fini: "Le phare est rallumé. Profite de la vue !",
} as const;
export type Etape = keyof typeof objectifs;

export const radio = {
  debut: "Ici le port. La tempête a arraché le câble du phare, et un chalutier est encore dehors. Sans lumière, il ne trouvera pas l'entrée.",
  mission: "Il y a un câble neuf sur le treuil, tout en haut. Il doit descendre de la poulie jusqu'à la prise jaune, au pied de la tour. À toi de trouver la bonne longueur.",
  kit: "Tu as un mètre ruban, un laser et une mire de 4 mètres : une grande règle qui tient debout toute seule.",
  crochet: "Le mètre est accroché. Il se déroule tout seul quand tu recules.",
  vise: "Le rayon touche la poulie. Prends la mire : quand tu avances, la tache verte monte dessus.",
  mire: "C'est écrit à la craie sur le quai, et sur ton ardoise. Maintenant, monte au treuil. Dépêche-toi, la brume arrive.",
  tour: "Plus de courant là-dedans : allume ta lampe. Et attention, les marches sont mouillées.",
  galerie: "Tu es en haut ! La brume cache la prise : d'ici, personne ne pourra te dire quand arrêter le câble.",
  treuil: "Tourne la manivelle, le compteur donne la longueur descendue. Attention, le frein coupe le câble : tu n'as qu'un essai. Fais ton calcul avant.",
  court: "La fiche pend dans le vide. Elle n'arrive pas à la prise.",
  long: "Il y a trop de câble, il traîne par terre. La première vague va l'emporter.",
  suivant: "Ce câble est perdu, mais il reste un autre phare près de la passe. Il n'a pas la même hauteur : reprends tes mesures, je t'ai mis un indice sur l'ardoise.",
  bon: "La fiche est dans la prise ! Je mets le courant…",
  bateau: "Ici le chalutier. Je vois la lumière ! Je rentre.",
} as const;

export function retour(e: Erreur, v: Verdict): string {
  if (e === "morceau") return "Regarde ton ardoise. Au sol, où commence le grand triangle, et où finit-il ?";
  if (e === "ajout") return "Dans Thalès, on compare des quotients. Est-ce que ton calcul part bien d'une égalité de quotients ?";
  if (e === "inverse") return "Le phare est bien plus haut que la mire. Vérifie quel triangle tu as mis en haut dans tes quotients.";
  if (e === "presque") return "Tu y es presque. Garde les nombres exacts de ton ardoise, et arrondis seulement à la fin.";
  return v === "court" ? "Il manque du câble. Reprends ton ardoise : quelles longueurs vont ensemble ?" : "Il y a trop de câble. Reprends ton ardoise : quelles longueurs vont ensemble ?";
}

export const aides = [
  "Regarde la mire et le câble : ils sont tous les deux verticaux. Que sais-tu alors des droites (MN) et (BC) ?",
  "Il y a un petit triangle et un grand triangle dans ton dessin. Quel point ont-ils en commun ?",
  "Écris les trois quotients de Thalès, avec les côtés du grand triangle en haut. Garde celui que tu cherches et celui dont tu connais les deux longueurs.",
] as const;

const fraction = (h: string, b: string) => `<span class="frac"><span>${h}</span><span>${b}</span></span>`;
interface Noms { A: string; B: string; C: string; M: string; N: string; donc: (l: string) => string }
const PHARE: Noms = { A: "A", B: "B", C: "C", M: "M", N: "N", donc: (l) => `le câble doit mesurer ${l}.` };
/** Correction rédigée comme dans la leçon : On a / Or / Donc, grand triangle en haut. */
export function redaction(m: Mesure, n: Noms = PHARE): string {
  const { A, B, C, M, N } = n, bc = thales(m), exact = Math.abs(arrondi(bc, 2) - bc) < 1e-9, l = exact ? court(bc) : fr(bc, 2);
  return `<p><b>On a :</b> ${A}, ${M}, ${B} alignés<br>${A}, ${N}, ${C} alignés<br>(${M}${N}) et (${B}${C}) sont perpendiculaires au sol (${A}${B}), donc (${M}${N}) est parallèle à (${B}${C}).</p>
    <p><b>Or :</b> d'après le théorème de Thalès</p>
    <p class="suite">${fraction(A + B, A + M)} = ${fraction(A + C, A + N)} = ${fraction(B + C, M + N)}</p>
    <p class="suite">${fraction(court(m.AB), court(m.AM))} = ${fraction(B + C, court(m.MN))}</p>
    <p class="suite">${B}${C} = ${court(m.AB)} × ${court(m.MN)} ÷ ${court(m.AM)} ${exact ? "=" : "≈"} ${l} m</p>
    <p><b>Donc :</b> ${n.donc(`<b>${exact ? "" : "environ "}${l} m</b>`)}</p>`;
}
export const exemple = () => `<p>Un bâton de 1,5 m est planté devant un arbre. Le rayon part du sol en O, touche le haut du bâton en E et la cime de l'arbre en R. OD = 3 m et OS = 14 m.</p>${redaction({ AB: 14, AM: 3, MN: 1.5 }, { A: "O", B: "S", C: "R", M: "D", N: "E", donc: (l) => `l'arbre mesure ${l}.` })}`;

/** Le dessin de l'ardoise, à la craie. Les longueurs s'écrivent au fur et à mesure ; les triangles se colorent avec la deuxième aide. */
export function croquis(m: Partial<Mesure>, couleurs: boolean): string {
  const A = [306, 168], B = [58, 168], C = [58, 26], M = [226, 168], N = [226, 122.2], p = (...q: number[][]) => q.map((x) => x.join(" ")).join("L"), pose = m.AB !== undefined, mire = m.AM !== undefined;
  const cote = (x1: number, x2: number, y: number, t: string) => `<path d="M${x1} ${y}H${x2}M${x1} ${y - 5}v10M${x2} ${y - 5}v10" opacity=".7" stroke-width="1.5"/><text stroke="none" fill="#f3f1e8" font-size="15" font-weight="800" x="${(x1 + x2) / 2}" y="${y + 17}" text-anchor="middle">${t}</text>`;
  return `<svg viewBox="0 4 340 ${mire ? 228 : pose ? 204 : 172}" role="img" aria-label="Dessin : A le laser au sol, B la prise, C la poulie, M le pied de la mire, N la tache verte"><g fill="none" stroke="#f3f1e8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 168H326" opacity=".55"/><path d="M8 168l5-128h24l5 128M10 40h30M15 40v-13h20v13M14 27q11-15 22 0" opacity=".5" stroke-width="1.8"/><path d="M34 34l24-8" stroke="#ffd257"/>
    <path d="M${p(B, C)}" stroke-dasharray="7 6"/>${pose ? `<path d="M${p(A, C)}" stroke="#6bff93"/>` : ""}${mire ? `<path d="M${M[0]} 168V104" stroke-width="3.4"/>` : ""}
    ${couleurs && mire ? `<path d="M${p(A, B, C)}Z" stroke="#ff8a78" stroke-width="3.2"/><path d="M${p(A, M, N)}Z" stroke="#7dffa0" stroke-width="3.2" fill="rgba(110,255,150,.18)"/>` : ""}
    ${mire ? cote(M[0]!, A[0]!, 186, `${court(m.AM!)} m`) : ""}${pose ? cote(B[0]!, A[0]!, mire ? 210 : 186, `${court(m.AB!)} m`) : ""}</g>
    <g fill="#f3f1e8" stroke="none" font-size="15" font-weight="800"><text x="63" y="22">C</text><text x="64" y="162">B</text>${pose ? '<text x="311" y="162">A</text>' : ""}${mire ? `<text x="232" y="163">M</text><text x="233" y="117">N</text><text x="219" y="150" text-anchor="end">${court(m.MN!)} m</text>` : ""}<text x="66" y="104" fill="#ffd257" font-size="19">?</text></g></svg>`;
}
