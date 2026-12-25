// Façon de répondre aux questions de 6e : une notation, un angle ou un rangement se construit avec des étiquettes (ou à la pince),
// un quotient et un reste se remplissent, des nombres d'une liste se cochent. Les unités sont déjà écrites.
// Clé : numéro du Starter puis de la question (« 6e-01-q6 » s'écrit "1.6").
import type { Adaptation, Choix } from "../moteur/questions.ts";
import brut from "./6e.json" with { type: "json" };
import { identifiants } from "./variantes-outils.ts";

/** La première proposition est la bonne. */
const PROPOSITIONS: Record<string, string[]> = {
  "5.5": ["Alignés", "Parallèles", "Perpendiculaires", "Symétriques"],
  "5.8": ["Des droites sécantes", "Des droites parallèles", "Des demi-droites", "Des segments"],
  "16.2": ["$S$", "$R$", "$T$"],
  "22.9": ["Un axe de symétrie", "Un centre", "Un diamètre", "Une demi-droite"],
};
const SIGNES: Choix = { selon: ["$<$", "$=$", "$>$"] }, COMPARER: Record<string, string> = { "7.4": ">", "9.8": "<", "12.7": "=", "17.2": ">", "18.5": ">", "22.7": "<", "23.3": "<", "28.8": ">" };
export const CHOIX: Record<string, Choix> = identifiants<Choix>("6e", { ...PROPOSITIONS, ...Object.fromEntries(Object.keys(COMPARER).map((c) => [c, SIGNES])) });

/** Accepte exactement une des écritures données. Pour un segment ou une droite, l'ordre des deux points est libre. */
export const parmi = (...l: string[]) => (s: string): boolean => l.includes(s.replace(/\s/g, "").toUpperCase());
/** Les écritures justes d'une notation : [RS] et [SR], (EF) et (FE), mais seulement [KL). */
export const ecritures = (t: string): string[] => (t[0] === "[" && t[3] === ")" ? [t] : [t, `${t[0]}${t[2]}${t[1]}${t[3]}`]);
/** Accepte tous les nombres strictement compris entre a et b, écrits avec une virgule. */
export const entre = (a: number, b: number) => (s: string): boolean => { const t = s.replace(/\s/g, "").replace(",", "."), v = Number(t); return /^\d+(\.\d+)?$/.test(t) && v > a && v < b; };
/** Accepte a/b avec 10, 100 ou 1 000 en bas. */
export const decimale = (v: number) => (s: string): boolean => { const m = /^(\d+)\/(10|100|1000)$/.exec(s.replace(/\s/g, "")); return !!m && Math.abs(Number(m[1]) / Number(m[2]) - v) < 1e-9; };
/** Accepte n/d écrit comme un entier et une fraction plus petite que 1. */
export const decompose = (n: number, d: number) => (s: string): boolean => { const m = /^(\d+)\+(\d+)\/(\d+)$/.exec(s.replace(/\s/g, "")); if (!m) return false; const [a, b, c] = m.slice(1).map(Number) as [number, number, number]; return b < c && (a * c + b) * d === n * c; };
/** Accepte ces nombres rangés dans cet ordre, et lui seul. */
export const ordre = (l: string[]) => (s: string): boolean => s.replace(/\s/g, "").replace(/\./g, ",") === l.join("<");

/** Les réponses à remplir à la place du QCM de la page. Leur mise en forme vient de src/moteur/forme.ts. */
const REPONSES: Record<string, string[]> = {
  ...Object.fromEntries(Object.entries(COMPARER).map(([c, x]) => [c, [x]])),
  "13.2": ["4;5"], "32.10": ["50;30"], "25.7": ["aigu;droit;obtus;plat"],
  // Les unités sont déjà écrites : la réponse n'est plus que le nombre.
  "27.3": ["37"], "27.9": ["42"], "28.3": ["25"], "18.10": ["1h20"], "7.10": ["16h30"],
  "17.5": ["5,25"], "25.8": ["0,15"],
};
/** Les notations, à construire avec des étiquettes. */
const NOTATIONS: Record<string, string> = { "4.1": "[AB]", "4.2": "[AB)", "4.5": "(EF)", "6.4": "[KL)", "7.6": "(AB)", "8.8": "[RS]", "24.7": "[MN)" };
const RANGER: Record<string, string[]> = { "2.8": ["75", "507", "570"], "17.3": ["2,03", "2,13", "2,3"], "21.8": ["1,05", "1,49", "1,5"], "32.3": ["3,02", "3,19", "3,2"] };
/** Ce qui est déjà écrit après le champ : l'élève n'écrit que le nombre. */
const UNITES: [unite: string, cles: string][] = [
  ["cm", "5.2 6.9 8.4 9.1 9.6 10.6 11.6 12.2 12.9 13.7 16.8 17.7 18.2 18.4 20.8 21.9 26.8 27.8 29.1 29.2 29.3 29.7 29.8 30.9 31.6"], ["cm²", "30.1 30.2 30.3"],
  ["m", "15.10 29.10"], ["km", "26.10 29.9"], ["kg", "21.10 28.5"], ["g", "26.1"], ["L", "22.10"], ["cL", "6.10"], ["min", "3.7"], ["%", "27.3 27.9 28.3"],
  ["€", "4.10 11.10 12.10 16.10 19.10 20.10 24.10 25.1 25.10 27.6 28.10 30.10 31.10 32.8 32.9"], ["°", "15.4 16.1 16.3 18.9 21.1 21.2 21.7 22.5 24.8 31.1 31.2 31.3 31.5 32.5 32.7"],
  ["images", "1.9"], ["équipes", "2.10"], ["billes", "3.9"], ["huitièmes", "4.7"], ["élèves", "5.10 14.10 24.1 24.2 26.4 30.7 32.6"], ["boîtes", "8.10 27.10"], ["œufs", "10.10"], ["pages", "13.10"],
];
const L: Record<string, Adaptation> = {};
const change = (cle: string, a: Adaptation) => { L[cle] = { ...L[cle], ...a }; };
for (const [c, l] of Object.entries(PROPOSITIONS)) change(c, { rep: [l[0]!] });
for (const [c, rep] of Object.entries(REPONSES)) change(c, { rep });
for (const [c, t] of Object.entries(NOTATIONS)) change(c, { rep: ecritures(t), juge: parmi(...ecritures(t)) });
for (const [c, l] of Object.entries(RANGER)) change(c, { rep: [l.join("<")], juge: ordre(l) });
for (const [apres, cles] of UNITES) for (const c of cles.split(" ")) change(c, { apres });
change("17.5", { juge: entre(5.2, 5.3) }); change("25.8", { juge: entre(.1, .2) });
change("7.9", { rep: ["2+3/4"], juge: decompose(11, 4) }); change("17.9", { rep: ["4+1/2"], juge: decompose(9, 2) });
change("11.5", { juge: decimale(6.3) });
change("15.1", { rep: ["AOB", "BOA"], juge: parmi("AOB", "BOA") }); change("20.7", { rep: ["ABC", "CBA"], juge: parmi("ABC", "CBA") });
change("14.8", { rep: ["(AB)⊥(CD)", "(CD)⊥(AB)"], juge: parmi("(AB)⊥(CD)", "(CD)⊥(AB)", "(BA)⊥(CD)", "(AB)⊥(DC)") });

type Page = { id: string; e: string; a: string; f?: string };
/** Une question telle qu'elle est écrite dans la page. */
export const dePage = (cle: string): Page => { const [st, q] = cle.split("."); return (brut as { n: number; questions: Page[] }[]).find((s) => s.n === Number(st))!.questions.find((x) => x.id.endsWith(`-q${q}`))!; };
/** Un tableau de nombres ou de mots, avec les couleurs du jeu. */
export const tableau = (...l: string[][]): string => `<table class="val-table">${l.map((x) => `<tr>${x.map((c) => `<td>${/^[\d{,}]+$/.test(c) ? `$${c}$` : c}</td>`).join("")}</tr>`).join("")}</table>`;
/** La case à trouver. */
export const cherche = (t: string): string => `<b style="color:var(--brique)">${t}</b>`;
// Les tableaux passent sous l'énoncé, comme une figure : ils s'agrandissent aussi à la loupe.
const sansTableau = (cle: string) => dePage(cle).e.replace(/(<br>)?<table[\s\S]*<\/table>/, "");
for (const [c, f] of [["25.2", tableau(["2", "5", "7"], ["6", "15", "21"])], ["26.2", tableau(["4", "12"], ["10", cherche("$a$")])], ["26.5", tableau(["2", "6", "10"], ["5", "15", "25"])], ["30.7", tableau(["Chat", "Chien", "Lapin"], ["12", "9", "4"])]] as const) change(c, { e: sansTableau(c), f });
// Les nombres ont chacun leur case ou se cochent : plus besoin d'expliquer comment les séparer.
for (const s of brut as { n: number; questions: Page[] }[]) for (const q of s.questions) if (/Séparer les/.test(q.e)) change(`${s.n}.${q.id.split("-q")[1]}`, { e: q.e.replace(/<br><small>\(Séparer[^<]*<\/small>/, "") });
change("26.2", { avant: "$a =$" });
change("30.10", { e: dePage("30.10").e.replace("On carrele un sol", "On carrelle un sol") });
// Des rectangles larges : une marge de chaque côté, pour que la loupe n'en cache pas un coin.
for (const c of ["2.1", "3.4"]) change(c, { f: dePage(c).f!.replace("<svg ", '<svg class="bande" ') });
// Une ligne de moins : le graphique garde sa taille sur un petit téléphone.
change("26.4", { e: "Voici comment des élèves viennent au collège.<br>Combien viennent en bus <b>de plus</b> qu'à vélo ?" });
// « 14 h 30 » ne se coupe pas en bout de ligne.
for (const c of ["7.10", "18.10", "26.10"]) change(c, { e: dePage(c).e.replace(/ h<\/span> (?:<span[^>]*>)?(\$\d+\$)/g, "&nbsp;h&nbsp;$1").replace(/(&nbsp;h&nbsp;\$\d+\$)(?! ?&nbsp;\?)/g, "$1</span>") });
export const ADAPTATIONS: Record<string, Adaptation> = identifiants("6e", L);
