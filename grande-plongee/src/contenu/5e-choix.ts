// Façon de répondre aux questions de 5e. La page propose beaucoup de QCM : ici, une durée, des coordonnées, une division
// ou un partage se remplissent, une expression s'écrit ou s'assemble à la pince ; les mots et les notations se choisissent.
// Clé : numéro du Starter puis de la question (« 5e-01-q6 » s'écrit "1.6").
import type { Adaptation, Choix } from "../moteur/questions.ts";
import brut from "./5e.json" with { type: "json" };
import { identifiants, produitDe } from "./variantes-outils.ts";

/** La première proposition est la bonne. Une seule est vraie : un carré est aussi un rectangle, un triangle équilatéral est aussi isocèle… */
const PROPOSITIONS: Record<string, string[]> = {
  "2.5": ["Rectangle isocèle", "Équilatéral", "Isocèle, mais pas rectangle", "Rectangle, mais pas isocèle"],
  "5.9": ["Le disque de centre $O$", "Le cercle de centre $O$"],
  "10.4": ["Un rectangle", "Un carré", "Un losange"],
  "11.9": ["Un carré", "Un triangle équilatéral", "Un pentagone régulier", "Un hexagone régulier"],
  "13.10": ["Un triangle équilatéral", "Un carré", "Un hexagone régulier", "Un pentagone régulier"],
  "19.2": ["<code>=B2*C2</code> et $4{,}80$ €", "<code>=B2+C2</code> et $6{,}80$ €", "<code>=B2*C2</code> et $48$ €", "<code>=0,80*C2</code> et $48$ €"],
  "22.5": ["<code>=2*A2+3</code> et $11$", "<code>=2*A2+3</code> et $14$", "<code>=2*x+3</code> et $11$", "<code>=A2+3</code> et $7$"],
  "25.10": ["C2 : <code>=2*A2-1</code><br>B3 : <code>=3*A3+5</code>", "C2 : <code>=2*A2+1</code><br>B3 : <code>=3*A3-5</code>", "C2 : <code>=2*x-1</code><br>B3 : <code>=3*x+5</code>", "C2 : <code>=3*A2+5</code><br>B3 : <code>=2*A3-1</code>"],
  "28.10": ["<code>=SOMME(A1:A3)</code>", "<code>=SOMME(A1:A4)</code>", "<code>=A1+A3</code>", "<code>SOMME(A1:A3)</code>"],
  "32.8": ["Pile et face", "Pile, face et tranche", "Seulement pile", "Seulement face"],
};
const SIGNES: Choix = { selon: ["$<$", "$=$", "$>$"] };
export const CHOIX: Record<string, Choix> = identifiants<Choix>("5e", { ...PROPOSITIONS, "7.7": SIGNES, "8.6": SIGNES, "11.8": SIGNES });

/** Les réponses à remplir à la place du QCM de la page. Leur mise en forme vient de src/moteur/forme.ts. */
const REPONSES: Record<string, string[]> = {
  "1.1": ["3x7"], "4.8": ["2x7"],
  "3.2": ["7;14;21;28;35"], "4.4": ["1;2;3;4;6;8;12;24"], "30.1": ["1;2;4;5;10;20"], "23.4": ["3;9"],
  "4.10": ["(-2;1)"], "9.5": ["(-0,5;1,5)"], "14.5": ["(2,5;-1)"], "21.5": ["(0,25;-1,5)"],
  "6.2": ["3h12"], "18.9": ["7h33"], "19.7": ["1h30"], "23.10": ["5h30"], "26.1": ["14h29"], "28.1": ["7h03"],
  "3.10": ["carre8", "8"], "6.10": ["carre2", "2"], "9.10": ["carre2", "2"],
  "9.7": ["14;2"], "24.8": ["15;12;6"], "27.6": ["8;40;16"], "25.8": ["1:9"],
  "7.7": ["<"], "8.6": ["="], "11.8": ["="],
  "12.2": ["4x"], "15.2": ["7x"], "22.2": ["-6x"], "13.2": ["7x+3y"], "14.3": ["2x+9y"], "18.1": ["5a+2x"],
  "12.7": ["2x"], "28.6": ["2x"], "14.1": ["x+1"], "15.5": ["x-1"], "22.1": ["3x+21"], "27.4": ["5x-1"],
  "13.1": ["6a+ab^2"], "14.9": ["3ax+18y"], "16.5": ["6x+2y+2z"], "23.1": ["x^2-x"], "25.2": ["6x^2+21x"],
  "22.7": ["5(x+2)"], "23.7": ["x(x+9)"], "25.7": ["3x(x+5)"], "26.6": ["9x(x-3)"],
  "29.1": ["5", "-5"],
  // Les unités sont déjà écrites : la réponse n'est plus que le nombre.
  "25.3": ["600"], "17.2": ["1000"], "11.7": ["2"],
};
/** Ce qui est déjà écrit autour du champ, quand la page ne le dit pas dans ses réponses. */
const AUTOUR: [avant: string, apres: string, cles: string][] = [
  ["$x =$", "", "20.1 20.3 20.6 20.9 23.2 23.6 24.1 27.1 27.9 28.4 28.7 29.4"], ["$x =$", "g", "16.3 17.7"], ["$x =$", "cm", "26.7"], ["$a =$", "", "17.5 18.5 19.4 21.2"],
  ["", "cm", "1.5 25.3"], ["", "km", "3.3 6.4"], ["", "g", "17.2"], ["", "€", "8.3 12.8 18.2"], ["", "%", "9.9 21.7 24.7"], ["", "mm²", "26.4"], ["", "km/h", "24.6 25.9"], ["", "m", "24.9"], ["", "min", "18.6 19.8"],
  ["", "fraises", "4.9"], ["", "bananes", "5.6"], ["", "pommes", "11.7"], ["", "élèves", "29.10"], ["", "faces", "32.1"], ["", "arêtes", "32.9"],
];
const L: Record<string, Adaptation> = {};
const change = (cle: string, a: Adaptation) => { L[cle] = { ...L[cle], ...a }; };
for (const [c, l] of Object.entries(PROPOSITIONS)) change(c, { rep: [l[0]!] });
for (const [c, rep] of Object.entries(REPONSES)) change(c, { rep });
for (const [avant, apres, cles] of AUTOUR) for (const c of cles.split(" ")) change(c, { ...(avant ? { avant } : {}), ...(apres ? { apres } : {}) });
// Plusieurs réponses conviennent : on vérifie vraiment le produit.
change("1.1", { juge: produitDe(21) }); change("4.8", { juge: produitDe(14) });

const dePage = (cle: string) => { const [st, q] = cle.split("."); return (brut as { n: number; questions: { id: string; e: string; a: string; f?: string; qcm?: { text: string; correct?: boolean }[] }[] }[]).find((s) => s.n === Number(st))!.questions.find((x) => x.id.endsWith(`-q${q}`))!; };
// Ces deux barres montrent le calcul terminé, réponse comprise : elles passent dans la correction.
for (const c of ["24.2", "28.9"]) { const q = dePage(c); change(c, { f: "", a: `${q.a}<div class="qc-fig fig-lg">${q.f}</div>` }); }
// Les deux mauvaises propositions se croisent, et leurs numéros se superposaient.
change("30.10", { f: dePage("30.10").f!.replace("0 0 300 220", "0 18 320 200").replace('x="256" y="200" text-anchor="end" class="it"', 'x="262" y="196" class="it"').replace('x="8" y="45" class="it"', 'x="46" y="32" class="it"') });
change("16.9", { qcm: dePage("16.9").qcm!.map((x) => ({ ...x, text: x.text.replace(/« | »/g, (g) => g.replace(" ", "\u00a0")).replace(" !", "\u00a0!") })) });
change("28.1", { e: "Léo arrive au travail à <b>7&nbsp;h&nbsp;48</b>, après <b>0,75&nbsp;h</b> de trajet. À quelle heure est-il parti&nbsp;?" });
change("1.1", { e: "Compléter les pointillés par des nombres entiers :<br><br>$$21 = \\ldots \\times \\ldots$$" });
change("20.10", { f: dePage("20.10").f!.replace('x="372" y="115"', 'x="392" y="136"').replace('x="358" y="115"', 'x="326" y="98"') });
// Programmes et tableau dont la page a perdu les couleurs : mêmes textes, avec les blocs des autres questions.
const bloc = (genre: string, t: string) => `<div class="scratch-block ${genre}">${t}</div>`, v = (t: string) => `<span class="val">${t}</span>`, dans = (l: string[]) => `<div style="margin-left:14px">${l.join("")}</div>`, programme = (...l: string[]) => `<div class="scratch-wrap">${l.join("")}</div>`;
change("22.10", { e: "Quelle valeur affiche ce programme si on prend <b>5</b> comme valeur de départ ?", f: programme(bloc("event", "Quand ⚑ est cliqué"), bloc("sensing", "demander une valeur et attendre"), bloc("data", `mettre ${v("x")} à ${v("réponse")}`), bloc("data", `mettre ${v("résultat")} à ${v("x × 3 − 4")}`), bloc("looks", `dire ${v("résultat")}`)) });
change("25.5", { f: programme(bloc("event", "Quand ⚑ est cliqué"), bloc("sensing", "demander un nombre et attendre"), bloc("data", `mettre ${v("x")} à ${v("réponse")}`), bloc("data", `mettre ${v("x")} à ${v("x × 3")}`), bloc("data", `mettre ${v("x")} à ${v("x + 5")}`), bloc("looks", `dire ${v("x")}`)) });
change("28.5", { e: "Quelle figure ce programme trace-t-il ?", f: programme(bloc("event", "Quand la touche espace est pressée"), bloc("pen", "stylo en position d'écriture"), bloc("control", `répéter ${v("6")} fois`), dans([bloc("motion", `avancer de ${v("80")} pas`), bloc("motion", `tourner ↻ de ${v("60")} degrés`)])) });
const cherche = '<b style="color:var(--brique)">?</b>';
change("25.10", { f: `<table class="val-table"><tr><th></th><th>A</th><th>B</th><th>C</th></tr>${[["1", "$x$", "$3x + 5$", "$2x - 1$"], ["2", "4", "17", cherche], ["3", "10", cherche, "19"]].map(([n, ...l]) => `<tr><th>${n}</th>${l.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`, a: "En C2 : <code>=2*A2-1</code>, qui affiche $2 \\times 4 - 1 = \\boldsymbol{7}$.<br>En B3 : <code>=3*A3+5</code>, qui affiche $3 \\times 10 + 5 = \\boldsymbol{35}$." });
// Dans un tableur, la multiplication s'écrit avec une étoile.
change("19.2", { a: "Formule : <code>=B2*C2</code> (l'étoile sert à multiplier).<br>Résultat : $0{,}80 \\times 6 = \\boldsymbol{4{,}80}$ €" });
change("22.5", { a: "Formule en B2 : <code>=2*A2+3</code> (l'étoile sert à multiplier).<br>Résultat : $2 \\times 4 + 3 = 8 + 3 = \\boldsymbol{11}$" });
change("28.10", { a: "La fonction SOMME additionne toutes les cellules, de la première à la dernière :<br><code>=SOMME(A1:A3)</code><br>Elle affiche $12 + 8 + 15 = \\boldsymbol{35}$." });
// Les corrections ci-dessous sont celles de la page, avec un mot corrigé.
change("20.5", { a: "La bonne réponse est la figure <b>(1)</b>.<br>Chaque point et son image sont à la même distance de $(d)$, de part et d'autre : c'est comme plier la feuille le long de $(d)$." });
change("24.10", { a: "<b>Faux.</b> La représentation passe bien par l'origine, mais ce n'est pas une droite : elle change de direction en cours de route." });
change("27.2", { e: "Calculer le tiers de $63$.", a: "$63 \\div 3 = \\boldsymbol{21}$" });
change("5.9", { a: "$A$ est à l'intérieur : il appartient au <b>disque</b> de centre $O$.<br>Le cercle, c'est seulement le bord." });
// Corrections : une unité ou un signe ne reste pas seul en bout de ligne, une écriture par ligne.
change("4.7", { a: "$1{,}6 > 1{,}45 > 0 > -1{,}9 > -2{,}3$" });
change("9.9", { a: "$25$ €, c'est la moitié de $50$ €.<br>L'augmentation est donc de $\\boldsymbol{50}$&thinsp;%." });
change("10.3", { a: "$5 \\times 3$ bananes&nbsp;$+$ $5 \\times 2$ cerises<br>$= \\boldsymbol{15 \\text{ bananes} + 10 \\text{ cerises}}$" });
change("12.10", { a: "Plateau droit : $6 \\times 100 = 600$&nbsp;g.<br>Plateau gauche : pomme $+$ $100$&nbsp;g.<br>Pomme $= 600 - 100 = \\boldsymbol{500}$&nbsp;g" });
change("13.1", { a: "$3 \\times a \\times 2 + a \\times b \\times b$<br>$= \\boldsymbol{6a + ab^2}$" });
change("15.3", { a: "Plateau droit : $100 + 50 = 150$&nbsp;g.<br>$3$ pommes pèsent $150$&nbsp;g.<br>$1$ pomme : $150 \\div 3 = \\boldsymbol{50}$&nbsp;g" });
change("16.9", { a: "$x = 7$ donc $x \\times 3 = 21$.<br>$21 > 20$ est <b>vrai</b> :<br>le programme affiche <b>«&nbsp;Bravo&nbsp;!&nbsp;»</b>" });
change("29.9", { a: "$\\dfrac{8 \\times 1 + 12 \\times 2 + 16 \\times 1}{1+2+1}$<br>$= \\dfrac{8 + 24 + 16}{4} = \\dfrac{48}{4} = \\boldsymbol{12}$" });
export const ADAPTATIONS: Record<string, Adaptation> = identifiants("5e", L);
