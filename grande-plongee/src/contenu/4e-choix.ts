// Façon de répondre aux questions de 4e. La page propose beaucoup de QCM : ici, une durée, des coordonnées, un partage
// ou une égalité de Pythagore se remplissent, et seuls les mots et les notations se choisissent.
// Clé : numéro du Starter puis de la question (« 4e-01-q6 » s'écrit "1.6").
import type { Adaptation, Choix } from "../moteur/questions.ts";
import { diviseur, identifiants } from "./variantes-outils.ts";

/** La première proposition est la bonne. `selon` : la bonne dépend des nombres de la question, et l'ordre reste fixe. */
const PROPOSITIONS: Record<string, string[]> = {
  "1.8": ["un carré", "un triangle équilatéral", "un pentagone régulier", "un hexagone régulier"],
  "3.2": ["Non, car la somme de ses chiffres n'est pas un multiple de $3$", "Non, car il ne se termine pas par $3$", "Oui, car la somme de ses chiffres est un multiple de $3$", "Oui, car il contient le chiffre $3$"],
  "5.10": ["un parallélogramme", "un rectangle", "un losange", "un carré"],
  "6.4": ["Leurs angles sont égaux deux à deux", "Leurs côtés sont égaux deux à deux", "Ils ont la même aire", "Ils ont chacun un angle droit"],
  "8.10": ["Leurs longueurs sont proportionnelles", "Leurs côtés sont égaux deux à deux", "Ils ont le même périmètre", "Ils ont chacun un angle droit"],
  "9.10": ["un rectangle", "un losange", "un carré"],
  "11.10": ["parallèles, car perpendiculaires à une même droite", "perpendiculaires, car il y a des angles droits", "sécantes, car elles coupent $(AB)$", "parallèles, car $AD = BC$"],
  "15.10": ["Non, car la droite ne passe pas par l'origine", "Non, car la droite n'est pas horizontale", "Oui, car les points sont alignés", "Oui, car la droite monte toujours"],
  "16.10": ["Elles sont perpendiculaires", "Elles sont parallèles", "Elles sont sécantes, mais pas perpendiculaires", "On ne peut pas savoir"],
  "17.10": ["un losange", "un rectangle", "un carré"],
  "19.6": ["Bravo !", "Dommage !", "7", "score"],
  "19.8": ["$[AB)$", "$(AB]$", "$[AB]$", "$(AB)$"],
  "20.5": ["Ils ont deux angles de même mesure", "Ils ont deux côtés de même longueur", "Ils ont la même aire", "Ils ont chacun un angle droit"],
  "20.10": ["un carré", "un losange qui n'est pas un carré", "un rectangle qui n'est pas un carré"],
  "22.5": ["un cylindre", "un cône", "une boule", "un prisme droit"],
  "22.10": ["un hexagone régulier", "un carré", "un pentagone régulier", "un triangle équilatéral"],
  "24.10": ["un cône", "un cylindre", "une pyramide", "un prisme droit"],
  "25.10": ["<code>=3*A2+1</code>", "<code>=3*1+1</code>", "<code>=3*x+1</code>", "<code>=3*B2+1</code>"],
  "27.6": ["une droite ; l'origine", "une courbe ; l'origine", "une droite ; le point $(1\\,;\\,1)$", "un segment ; l'axe horizontal"],
  "28.8": ["<code>=A2*B2</code>", "<code>=3*12</code>", "<code>=A1*B1</code>", "<code>=A2+B2</code>"],
  "29.2": ["une pyramide", "un cône", "un prisme droit", "un pavé droit"],
  "31.10": ["<code>=SOMME(B2:B8)</code>", "<code>=SOMME(B2;B8)</code>", "<code>=B2:B8</code>", "<code>SOMME(B2:B8)</code>"],
  "32.1": ["un disque", "un rectangle", "un carré", "un triangle"],
};
export const CHOIX: Record<string, Choix> = identifiants<Choix>("4e", {
  ...PROPOSITIONS,
  "4.4": { selon: ["$<$", "$=$", "$>$"] }, "8.7": { selon: ["$<$", "$=$", "$>$"] },
  "10.3": { selon: ["positif", "négatif"] },
  "11.3": { selon: ["$C$", "$D$", "$E$", "$F$"] },
  "22.6": { selon: ["Vrai", "Faux"] }, "22.7": { selon: ["Vrai", "Faux"] },
});

/** Les réponses à remplir à la place du QCM de la page. Leur mise en forme vient de src/moteur/forme.ts. */
const REPONSES: Record<string, string[]> = {
  "1.9": ["(3;-1)"], "5.9": ["(-2;2)"], "11.9": ["(-0,5;-1,5)"],
  "2.6": ["2;4;6"], "9.6": ["15;12;6"], "15.9": ["6;15"], "21.3": ["6;18;15"], "30.7": ["15;21;3"],
  "3.6": ["2h22"], "4.9": ["4h30"], "10.9": ["3h12"], "16.8": ["12h38"], "20.1": ["3h41"], "26.8": ["14h33"],
  "26.9": ["14"],
  "3.10": ["2x2x3"], "20.4": ["2x2x3x3"], "26.5": ["2x5x7"], "30.1": ["2x2x3"], "30.2": ["2x3x3"],
  "5.2": ["1;2;4;5;10;20"], "18.9": ["2;3;5;7;11"], "10.5": ["3;120"], "8.1": ["3n"],
  "2.10": ["carre9", "9"], "3.8": ["carre7", "7"], "8.5": ["6", "triangle6"], "17.5": ["3", "triangle3"], "28.10": ["12", "figure12"], "29.9": ["16", "figure16"],
  "12.7": ["bc^2=ab^2+ac^2", "bc^2=ac^2+ab^2"], "31.9": ["yz^2=xy^2+xz^2", "yz^2=xz^2+xy^2"],
  "4.4": ["<"], "8.7": ["<"], "10.3": ["positif", "+"], "11.3": ["d"], "22.6": ["vrai"], "22.7": ["faux"],
};
/** Ce qui est déjà écrit autour du champ, quand la page ne le dit pas dans ses réponses. */
const AUTOUR: [avant: string, apres: string, cles: string][] = [
  ["$x =$", "", "23.1 23.4 23.7 23.9 24.5 24.8 25.9 26.4 27.7"], ["$a =$", "", "4.5 11.5 15.3 19.5 23.5"],
  ["", "cm", "2.3 13.2 25.8"], ["", "cm²", "15.5 21.8"], ["", "m²", "17.2"], ["", "m", "21.2"], ["", "km", "3.4 5.4 9.4 13.6 16.3 16.4 21.4 22.4"], ["", "km/h", "20.3"], ["", "L", "21.10"], ["", "g", "8.4"],
  ["", "élèves", "1.6 3.3 7.3 13.3 14.10 30.10"], ["", "ans", "13.7"], ["", "min", "7.4 29.7"], ["", "h", "6.10 26.9"], ["", "°C", "10.10 28.4"], ["", "faces", "27.4"],
];
const L: Record<string, Adaptation> = {};
const change = (cle: string, a: Adaptation) => { L[cle] = { ...L[cle], ...a }; };
for (const [c, l] of Object.entries(PROPOSITIONS)) change(c, { rep: [l[0]!] });
for (const [c, rep] of Object.entries(REPONSES)) change(c, { rep });
for (const [avant, apres, cles] of AUTOUR) for (const c of cles.split(" ")) change(c, { ...(avant ? { avant } : {}), ...(apres ? { apres } : {}) });
// Plusieurs réponses conviennent, et la page n'en liste que quelques-unes : on vérifie le nombre écrit.
change("11.8", { juge: diviseur(243) }); change("17.4", { juge: diviseur(411237) });
change("29.4", { juge: (s) => /^\d{4}$/.test(s) && Number(s) >= 1000 && Number(s) % 9 === 0 && s.endsWith("5") });
// La correction de la page annonce la figure 16, alors que sa bonne réponse (12) est juste.
change("28.10", { a: "De $A$ à $B$ : $2$ cases vers la droite et $1$ case vers le bas.<br>L'image de la figure $4$ est la $\\boldsymbol{\\text{figure 12}}$." });
// Le tableur en entier (dix lignes) ne tenait pas à l'écran : les lignes du milieu sont remplacées par des pointillés.
change("31.10", { f: `<table class="val-table"><tr><th></th><th>B</th></tr>${[["1", "Notes"], ["2", "14"], ["3", "12"], ["⋮", "⋮"], ["8", "11"], ["9", '<b style="color:var(--brique)">?</b>']].map(([n, v]) => `<tr><td>${n}</td><td>${v}</td></tr>`).join("")}</table>` });
// L'énoncé demande a : c'est lui qui doit ressortir dans le tableau (15.3 porte un « ? », 23.5 met en couleur un autre nombre).
const quatre = (l: string[]) => `<table class="val-table">${[l.slice(0, 2), l.slice(2)].map((r) => `<tr>${r.map((x) => (x === "a" ? '<td style="color:var(--brique);font-weight:700">$a$</td>' : `<td>${x}</td>`)).join("")}</tr>`).join("")}</table>`;
change("15.3", { f: quatre(["12", "24", "3", "a"]) }); change("19.5", { f: quatre(["a", "25", "7", "35"]) }); change("23.5", { f: quatre(["12", "36", "a", "15"]) });
// Le symbole % est déjà écrit : la fraction 137/100 n'aurait plus le même sens.
change("24.2", { rep: ["137", "137%"] });
// 4580000 : les chiffres groupés par trois, comme partout ailleurs.
change("32.7", { qcm: [{ text: "$4{,}58 \\times 10^{6}$", correct: true }, { text: "$4{,}58 \\times 10^{4}$" }, { text: "$45{,}8 \\times 10^{5}$" }, { text: "$4\\,580\\,000$" }] });
export const ADAPTATIONS: Record<string, Adaptation> = identifiants("4e", L);
