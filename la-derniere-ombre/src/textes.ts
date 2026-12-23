import { court, fr } from "./maths.ts";
import type { Enigme, Erreur, Figure, Longueur, Verdict } from "./maths.ts";
import { INCONNUE } from "./maths.ts";

// Tous les mots du jeu. Indices : mots simples, sans formule, sans réponse (règles de notes/regles_indices.md).
export const objectifs = {
  avancer: "Avance dans le couloir B",
  mesurer1: "Mesure le lapin, la silhouette et la distance de la lampe à la porte",
  lapin: "Place le lapin pour que son ombre remplisse la silhouette",
  trou: "Traverse le couloir effondré en sautant de bloc en bloc",
  mesurer2: "Mesure Oscar, la profondeur de l'appareil et la silhouette sur la vitre",
  labo: "Roule Oscar pour que son image remplisse la silhouette",
  salle: "Va voir l'écran de surveillance, à gauche",
  regle: "Lis la hauteur de l'ombre sur la règle, à côté de la vitre",
  grille: "Avec la roue, ouvre la grille juste à la hauteur de la créature",
  sortie: "Va à la porte SORTIE avec le chat",
} as const;
export type Etape = keyof typeof objectifs;

export const lina = {
  debut: ["Allô ? C'est Lina, je suis dehors, devant la grille. Le collège a fermé sans toi !", "Il reste une sortie, au bout du couloir B. Garde le talkie-walkie, je reste avec toi."],
  passage: ["Tu as vu passer quelque chose ? Le gardien est parti depuis une heure…"],
  hall: ["Une porte sans poignée, avec une silhouette de lapin dessus… Je crois qu'elle s'ouvre avec une ombre.", "Il y a un vieux lapin en peluche et une lampe. Mesure tout ce que tu peux !"],
  pret: ["Tu as toutes les longueurs. Plus le lapin est près de la lampe, plus son ombre est grande. À toi de calculer la bonne distance !"],
  lapinBon: ["Pile dans la silhouette ! La porte s'ouvre !"],
  trou: ["Euh… il n'y a plus de sol. Saute de bloc en bloc, et ne regarde pas en bas."],
  chute: ["Aïe ! Ça va ? Prends ton élan et saute au dernier moment."],
  secours: ["Attends, j'ai trouvé un levier dehors… Voilà, des planches !"],
  labo: ["Le labo photo ! Cet appareil géant a un tout petit trou devant, et une vitre derrière.", "La lumière passe par le trou et dessine une image sur la vitre. À l'envers ! Va voir la silhouette, de l'autre côté."],
  oscar: ["Lui, c'est Oscar, le squelette de la salle de SVT. Euh… il ne regardait pas de l'autre côté, tout à l'heure ?"],
  pret2: ["Tu as toutes les longueurs. Plus Oscar est loin du trou, plus son image est petite. À toi de calculer la bonne distance !"],
  laboBon: ["Clic, photo réussie ! La porte du labo s'ouvre. Merci, Oscar."],
  salle: ["C'est quoi, ce grondement ?", "Il y a une ombre derrière la vitre. Elle est énorme ! Regarde l'écran de surveillance."],
  ecran: ["La créature est tout près de la lampe. Et c'est elle qui a le badge de sortie…"],
  regle: ["Attends. Si elle est tout près de la lampe, son ombre est bien plus grande qu'elle. Quelle taille fait-elle, en vrai ?", "Tourne la roue pour ouvrir la grille juste à sa hauteur. Surtout pas plus haut : on ne sait pas ce qu'il y a d'autre là-dedans."],
  chat: ["Un CHAT ? Tout ça pour un chat !", "C'est Pixel, le chat du gardien. Il a le badge autour du cou. Filez, tous les deux !"],
  fin: ["Je vous vois ! Trop mignon, le chat.", "Et derrière toi, c'est qui ? La personne qui fait coucou ?"],
  retour: ["Te revoilà ! On reprend là où on s'était arrêtés."],
  grilleFermee: ["Lève d'abord un peu la grille avec la roue."],
} as const;

/** Ce que l'on voit après un essai raté, selon que la longueur choisie est trop petite ou trop grande. */
const VU: Record<Enigme, { petit: string; grand: string }> = {
  lapin: { petit: "L'ombre est trop grande : le lapin est trop près de la lampe.", grand: "L'ombre est trop petite : le lapin est trop loin de la lampe." },
  labo: { petit: "L'image est trop grande : Oscar est trop près du trou.", grand: "L'image est trop petite : Oscar est trop loin du trou." },
  grille: { petit: "Elle voudrait passer, mais la grille est trop basse.", grand: "Trop haut ! Quelque chose de plus grand approchait… La grille est retombée toute seule." },
};
const MORCEAU: Record<Enigme, string> = {
  lapin: "As-tu compté la distance depuis la porte ? Sur ton dessin, regarde où commence la longueur que tu cherches.",
  labo: "As-tu compté la distance depuis la vitre ? Sur ton dessin, regarde entre quels points se trouve la longueur que tu cherches.",
  grille: "Sur ton dessin, où commence le grand triangle, et où finit-il ?",
};
/** Ce que Lina répond après un essai raté : d'abord ce qui se voit, puis une question. */
export function retour(e: Enigme, r: Erreur, v: Verdict): string[] {
  const aide: Record<Erreur, string> = {
    morceau: MORCEAU[e],
    ajout: "Dans le théorème de Thalès, on compare des quotients. Est-ce que ton calcul part d'une égalité de quotients ?",
    inverse: "Vérifie quel triangle tu as mis en haut dans tes quotients.",
    sansCalcul: "Ça, c'est la hauteur de l'ombre. La créature est-elle aussi grande que son ombre ?",
    presque: "Tu y es presque ! Refais le calcul avec les nombres exacts de ton ardoise.",
    inconnue: "Reprends ton ardoise : quelles longueurs vont ensemble ?",
  };
  return [`${VU[e][v === "petit" ? "petit" : "grand"]} ${aide[r]}`];
}
export const nouveau = "Les mesures ont changé ! La correction est sur ton ardoise : sers-t'en pour les nouveaux nombres.";

export const indices: Record<Enigme, readonly string[]> = {
  lapin: [
    "Le lapin et la porte sont tous les deux verticaux. Que sais-tu alors des droites (MN) et (BC) ?",
    "Il y a un petit triangle et un grand triangle dans ton dessin. Quel point ont-ils en commun ?",
    "Appuie sur « Égalité » et range les longueurs, avec le grand triangle en haut. Laquelle ne connais-tu pas ?"],
  labo: [
    "La lumière va tout droit et passe par le trou. Où se trouve le trou, par rapport à Oscar et à son image ?",
    "Les deux triangles se touchent par une pointe, comme les ailes d'un papillon. Quel côté de l'un est parallèle à un côté de l'autre ?",
    "Appuie sur « Égalité » et range les longueurs, avec le grand triangle en haut. Laquelle ne connais-tu pas ?"],
  grille: [
    "C'est une figure que tu as déjà rencontrée, avec la lampe au sol. Cette fois, quelle longueur ne connais-tu pas ?",
    "Sur l'écran, on compte les carreaux à partir de la lampe : jusqu'à la créature, puis jusqu'à la vitre. As-tu besoin de les changer en mètres ?",
    "Appuie sur « Égalité » et range les longueurs, avec le grand triangle en haut. Tu peux garder les deux distances en carreaux."],
};

/* ── Écriture des quotients ── */
export const fraction = (h: string, b: string) => `<span class="frac"><span>${h}</span><span>${b}</span></span>`;
/** Correction rédigée comme dans la leçon : On a / Or / Donc, grand triangle en haut. */
export function redaction(e: Enigme, f: Figure): string {
  const x = INCONNUE[e], q = (h: Longueur, b: Longueur) => fraction(h === x ? h : court(f[h]), b === x ? b : court(f[b]));
  const on = e === "labo" ? "B, A, M alignés<br>C, A, N alignés<br>(BC) et (MN) sont verticales, donc (BC) est parallèle à (MN)." : "A, M, B alignés<br>A, N, C alignés<br>(MN) et (BC) sont perpendiculaires au sol (AB), donc (MN) est parallèle à (BC).";
  const calcul = { lapin: `AM = ${court(f.AB)} × ${court(f.MN)} ÷ ${court(f.BC)}`, labo: `AB = ${court(f.AM)} × ${court(f.BC)} ÷ ${court(f.MN)}`, grille: `MN = ${court(f.BC)} × ${court(f.AM)} ÷ ${court(f.AB)}` }[e];
  const donc = { lapin: `le lapin doit être à <b>${court(f.AM)} m</b> de la lampe.`, labo: `Oscar doit être à <b>${court(f.AB)} m</b> du trou.`, grille: `la créature mesure <b>${court(f.MN)} m</b>, soit ${fr(f.MN * 100, 0)} cm.` }[e];
  return `<p><b>On a :</b> ${on}</p><p><b>Or :</b> d'après le théorème de Thalès</p>
    <p class="suite">${fraction("AB", "AM")} = ${fraction("AC", "AN")} = ${fraction("BC", "MN")}</p>
    <p class="suite">${q("AB", "AM")} = ${q("BC", "MN")}</p>
    <p class="suite">${calcul} = ${court(f[x])} m</p><p><b>Donc :</b> ${donc}</p>`;
}

/* ── L'égalité montée par l'élève ── */
export const egalite = {
  consigne: "Range les quatre longueurs pour écrire une égalité de quotients.",
  fausse: "Cette égalité est fausse. Dans chaque quotient, il faut deux côtés qui vont ensemble : un du grand triangle, un du petit.",
  renversee: "Égalité vraie ! Dans la leçon, on met le grand triangle en haut : c'est plus facile à relire.",
  juste: "Égalité juste, avec le grand triangle en haut. Avec tes mesures :",
} as const;

export type Connues = Partial<Record<Longueur, string>>;
const ALT: Record<Enigme, string> = {
  lapin: "Dessin : A la lampe au sol, M le pied et N le sommet du lapin, B le bas et C le haut de l'ombre",
  labo: "Dessin : A le trou, B le pied et C le sommet d'Oscar d'un côté ; de l'autre côté, M l'image du pied et N l'image du sommet, plus bas que M",
  grille: "Dessin : A la lampe au sol, M le pied et N le sommet de la créature, B le bas et C le haut de l'ombre",
};
type P = readonly [number, number];
/** Le dessin de l'ardoise. Les longueurs s'écrivent au fur et à mesure ; la longueur cherchée est en jaune. */
export function croquis(e: Enigme, k: Connues, couleurs: boolean): string {
  const labo = e === "labo", inconnue = INCONNUE[e];
  const A: P = labo ? [150, 108] : [306, 158], B: P = labo ? [276, 108] : [66, 158], C: P = labo ? [276, 32] : [66, 30], M: P = labo ? [72, 108] : [226, 158], N: P = labo ? [72, 155] : [226, 115.3];
  const p = (...q: P[]) => q.map((x) => x.join(" ")).join("L"), valeur = (n: Longueur) => (n === inconnue && Object.keys(k).length + Number(!couleurs) ? "?" : k[n]), teinte = (n: Longueur) => (n === inconnue ? "#ffc928" : "#fff");
  const mot = (x: number, y: number, t: string, a = "middle", c = "#fff") => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" stroke="none">${t}</text>`;
  const cote = (x1: number, x2: number, y: number, n: Longueur) => (valeur(n) ? `<path d="M${x1} ${y}H${x2}M${x1} ${y - 5}v10M${x2} ${y - 5}v10" stroke="${teinte(n)}" stroke-width="1.6"/>${mot((x1 + x2) / 2, y + 17, valeur(n)!, "middle", teinte(n))}` : "");
  const lettres = labo ? mot(276, 26, "C") + mot(286, 124, "B", "start") + mot(150, 98, "A") + mot(64, 104, "M", "end") + mot(64, 170, "N", "end") : mot(66, 24, "C") + mot(52, 154, "B", "end") + mot(318, 154, "A", "start") + mot(236, 152, "M", "start") + mot(228, 109, "N", "start");
  const hauteurs = labo ? (valeur("BC") ? mot(286, 76, valeur("BC")!, "start", teinte("BC")) : "") + (valeur("MN") ? mot(62, 137, valeur("MN")!, "end", teinte("MN")) : "") : (valeur("BC") ? mot(56, 98, valeur("BC")!, "end", teinte("BC")) : "") + (valeur("MN") ? mot(218, 143, valeur("MN")!, "end", teinte("MN")) : "");
  return `<svg viewBox="0 8 340 214" role="img" aria-label="${ALT[e]}"><g fill="none" stroke="#aeb9ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="${labo ? "M40 108H308" : "M20 158H326"}" stroke="#6f79b8"/><path d="M${p(B, C)}"/><path d="M${p(labo ? N : A, C)}" stroke="#ffe08a" stroke-dasharray="1 6"/><path d="M${p(M, N)}" stroke-width="4"/><circle cx="${A[0]}" cy="${A[1]}" r="5" fill="#ffe08a" stroke="none"/>
    ${couleurs ? `<path d="M${p(A, B, C)}Z" stroke="#ff7d7d" stroke-width="3.4"/><path d="M${p(A, M, N)}Z" stroke="#5dffa0" stroke-width="3.4" fill="rgba(93,255,160,.18)"/>` : ""}${labo ? cote(M[0], A[0], 186, "AM") + cote(A[0], B[0], 186, "AB") : cote(M[0], A[0], 176, "AM") + cote(B[0], A[0], 200, "AB")}</g>
    <g font-size="16" font-weight="800">${lettres}${hauteurs}</g></svg>`;
}
