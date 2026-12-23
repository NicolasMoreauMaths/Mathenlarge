import { fr, solution } from "./maths.ts";
import type { Erreur, Mesure, Verdict } from "./maths.ts";

// Tous les mots du jeu. Aides : mots simples, sans formule, sans réponse (règles de notes/regles_indices.md).
export const objectifs = {
  kit: "Prends le matériel posé sur la caisse, au début de la jetée",
  crochet: "Va au pied du phare et accroche le mètre à la prise jaune",
  poser: "Recule sur la jetée et pose l'appareil là où tu veux",
  viser: "Regarde dans la lunette et vise la poulie, au bout du bras jaune",
  calculer: "Ouvre ton carnet et trouve la longueur du câble",
  fini: "Le phare est rallumé. Profite de la vue !",
} as const;
export type Etape = keyof typeof objectifs;

export const radio = {
  debut: "Ici le port. La tempête a arraché le câble du phare : ce soir, les bateaux rentrent sans lumière. C'est toi, notre géomètre sur place.",
  mission: "Il nous faut un câble neuf. Il descendra de la poulie, tout en haut, jusqu'à la prise jaune au pied de la tour. À toi de trouver sa longueur.",
  kit: "Dans la valise, tu as un mètre ruban et un théodolite : une lunette sur trépied qui mesure les angles.",
  crochet: "Le mètre est accroché. Il se déroule tout seul quand tu recules.",
  vise: "C'est noté dans ton carnet. Si tu veux vérifier, tu peux refaire une mesure ailleurs.",
  commande: "Commande bien reçue. L'équipe est en haut, on déroule !",
  court: "Le câble est entièrement déroulé, et la fiche n'arrive pas à la prise.",
  long: "Stop ! Il y a trop de câble, il s'entasse au pied du phare. La première vague va l'emporter.",
  bon: "La fiche est dans la prise. Attention les yeux…",
} as const;

export function retour(e: Erreur, v: Verdict): string {
  if (e === "hauteur-oubliee") return "Regarde la mire, à côté du câble : quelle longueur manque-t-il ? Elle ressemble à une de tes mesures.";
  if (e === "autre-point") return "Vérifie ta visée. Le câble part de la poulie, au bout du bras jaune : est-ce bien elle que tu as visée ?";
  if (e === "autre-rapport") return "Reprends ton triangle rectangle. Par rapport à l'angle mesuré, quel côté connais-tu, et quel côté cherches-tu ?";
  if (e === "arrondi") return "Tu y es presque. Refais le calcul avec les nombres exacts de ton carnet, et arrondis seulement à la fin.";
  return v === "court" ? "Il manque du câble. Reprends ton dessin et écris dessus toutes tes mesures." : "Il y a trop de câble. Reprends ton dessin et écris dessus toutes tes mesures.";
}

export const aides = [
  "Dessine la tour, l'appareil et la visée. Où peux-tu faire apparaître un triangle rectangle ?",
  "Regarde le triangle ABP tracé sur ton dessin. Par rapport à l'angle mesuré, quel côté connais-tu, et quel côté cherches-tu ?",
  "Tu connais le côté adjacent et tu cherches le côté opposé. Dans ta leçon, quel rapport utilise ces deux côtés ?",
] as const;

const fraction = (h: string, b: string) => `<span class="frac"><span>${h}</span><span>${b}</span></span>`;
/** Correction rédigée comme dans la leçon : On a / Or, puis le quotient sur 1. */
export function redaction(m: Pick<Mesure, "distance" | "angle" | "hauteur">, noms = { haut: "P", quoi: "du câble" }): string {
  const { cote } = solution(m), a = `${fr(m.angle, 1)}°`, d = fr(m.distance, 2), P = noms.haut, bp = Number(cote.toFixed(2));
  return `<p><b>On a :</b> le triangle AB${P} est rectangle en B, avec AB = ${d} m et <span class="angle">BA${P}</span> = ${a}.</p>
    <p><b>Or :</b> tan(${a}) = ${fraction(`B${P}`, "AB")}</p>
    <p class="suite">${fraction(`tan(${a})`, "1")} = ${fraction(`B${P}`, d)}</p>
    <p class="suite">B${P} = tan(${a}) × ${d} ÷ 1 ≈ ${fr(bp, 2)} m</p>
    <p>La visée part de l'appareil, à ${fr(m.hauteur, 2)} m du sol. Il faut donc ajouter cette hauteur.</p>
    <p class="suite">Longueur ${noms.quoi} : ${fr(bp, 2)} + ${fr(m.hauteur, 2)} = <b>${fr(bp + m.hauteur, 2)} m</b></p>`;
}
export const exemple = () => `<p>On cherche la hauteur d'un clocher. L'appareil est à 20,00 m du pied, à 1,50 m du sol, et vise le sommet C sous un angle de 42,0°.</p>${redaction({ distance: 20, angle: 42, hauteur: 1.5 }, { haut: "C", quoi: "cherchée" })}`;

/** Le croquis du carnet. Le triangle n'apparaît qu'avec la deuxième aide, ou dans la correction. */
export function croquis(m: Mesure | undefined, triangle: boolean): string {
  const x = m ? 118 + (m.distance - 10) / 65 * 190 : 230, sol = 190, yA = sol - 24, yP = m ? Math.max(24, yA - Math.tan(m.angle * Math.PI / 180) * (x - 62) * .92) : 40, y = Math.max(28, yP);
  return `<svg viewBox="0 ${(y - 24).toFixed(0)} 340 ${(236 - y).toFixed(0)}" role="img" aria-label="Croquis : la tour, la prise au pied, et l'appareil sur la jetée">
    <g fill="none" stroke="#33434d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 ${sol}h324" /><path d="M22 ${sol}l5 ${-(sol - y - 6)}h22l5 ${sol - y - 6}" /><path d="M23 ${y + 6}h30M28 ${y + 6}v-11h20v11M27 ${y - 5}q11-14 22 0" /><path d="M46 ${y + 4}V${y - 4}H62" stroke="#c98a00" stroke-width="2.4" />
      ${m ? `<path d="M${x} ${yA}l-8 24M${x} ${yA}l8 24M${x} ${yA}v22" /><path d="M${x} ${yA}L62 ${y}" stroke="#b3322a" stroke-dasharray="6 4" />` : ""}
      ${triangle && m ? `<path d="M62 ${y}V${yA}H${x}" stroke="#1f6f8b" stroke-width="2.2" /><path d="M62 ${yA - 9}h9v9" stroke="#1f6f8b" /><path d="M${x - 26} ${yA}q-1-9 5-${Math.min(17, 26 * Math.sin(m.angle * Math.PI / 180)).toFixed(1)}" stroke="#b3322a" />` : ""}
    </g>
    <circle cx="62" cy="${sol}" r="4" fill="#e2ac12" stroke="#33434d" /><circle cx="62" cy="${y}" r="3.6" fill="#b3322a" />
    <g font-size="13" font-weight="700" fill="#33434d"><text x="68" y="${y - 4}">${triangle ? "P" : "poulie"}</text>${m ? `<text x="${x + 9}" y="${yA + 2}">${triangle ? "A" : "appareil"}</text>` : ""}${triangle && m ? `<text x="44" y="${yA + 5}" fill="#1f6f8b">B</text>` : ""}<text x="42" y="${sol + 16}">prise</text></g></svg>`;
}
