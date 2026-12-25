// Reprend les questions et le correcteur de la page « Réviser plusieurs Starters à la fois ».
//   npm run extraire            (à relancer quand un Starter change)
// Écrit, pour chaque niveau, src/contenu/3e.json et src/contenu/3e-figures.css, et une fois src/contenu/correcteur.js. Rien n'est modifié dans la page d'origine.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const ICI = dirname(fileURLToPath(import.meta.url)), SORTIE = join(ICI, "../src/contenu");
export const PAGES: Record<string, string> = { "3e": "3emelestarterfinal.html", "4e": "4emelestarterfinal.html", "5e": "5emelestarterfinal.html", "6e": "6emelestarterfinal.html", "2nde": "2ndelestarterfinal.html", "1ere": "1erelestarterfinal.html" };
/** Questions laissées de côté dans le jeu, avec la raison. */
export const ECARTEES: Record<string, string> = {
  "3e-32-q5": "Paris : la réponse de la page a été corrigée (49° N ; 2° E) ; la question n'a pas encore d'aide ni de variante dans le jeu",
  "4e-26-q9": "température : le graphique de la page a été corrigé (20 °C à 14 h) ; la question n'a pas encore d'aide ni de variante dans le jeu",
};

export function entre(texte: string, debut: string, fin: string): string {
  const a = texte.indexOf(debut), b = texte.indexOf(fin, a);
  if (a < 0 || b < 0) throw new Error(`repère introuvable : ${a < 0 ? debut : fin}`);
  return texte.slice(a, b);
}
export function lire(fichier: string) {
  const html = readFileSync(join(ICI, "../..", fichier), "utf8");
  const source = entre(html, html.includes("const FIG = {") ? "const FIG = {" : "const STARTERS = [", "const PROGRESS_KEY");
  const starters = runInNewContext(`${source}\n;JSON.stringify(STARTERS.filter(s => !s.isVrac))`, { Math, document: { documentElement: {} } }) as string;
  const correcteur = entre(html, "function foldAccents(s){", "/* ============================================================\n   LANCEMENT / MOTEUR DU QUIZ");
  return { html, starters: JSON.parse(starters) as { id: string; numero: string; questions: Record<string, unknown>[] }[], correcteur };
}
/** Règles CSS de la page qui servent aux classes présentes dans les questions, limitées à la fiche du jeu. */
function styles(html: string, contenu: string): string {
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  const classes = new Set([...contenu.matchAll(/class=\\?["']([^"'\\]+)/g)].flatMap((m) => m[1]!.split(/\s+/)).concat("qc-fig", "val-table")), sortie: string[] = [];
  const vars = entre(css, ":root{", "}").slice(6);
  sortie.push(`.fiche{${vars.replace(/\s+/g, " ")}}`);
  for (const m of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = m[1]!.split(",").map((s) => s.trim()).filter((s) => !/^html|^:root|dark/.test(s) && ([...s.matchAll(/\.([\w-]+)/g)].some((c) => classes.has(c[1]!)) || /^(var|sup)$/.test(s)));
    if (sel.length) sortie.push(`${sel.map((s) => `.fiche ${s}`).join(",")}{${m[2]!.trim().replace(/\s+/g, " ")}}`);
  }
  return sortie.join("\n") + "\n";
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [niveau, fichier] of Object.entries(PAGES)) {
  const { html, starters, correcteur } = lire(fichier);
  const donnees = starters.map((s) => ({ id: s.id, n: Number(/\d+/.exec(s.numero)![0]), questions: s.questions.filter((q) => !ECARTEES[q.id as string]).map(({ _src, ...q }) => q) }));
  writeFileSync(join(SORTIE, `${niveau}.json`), JSON.stringify(donnees));
  if (niveau === "3e") writeFileSync(join(SORTIE, "correcteur.js"), `// Fichier fabriqué par atelier/extraire.ts : le correcteur de ${fichier}, tel quel. Ne pas le modifier ici.\n${correcteur}\nexport { isCorrect, compactNorm };\n`);
  writeFileSync(join(SORTIE, `${niveau}-figures.css`), `/* Fichier fabriqué par atelier/extraire.ts : styles des figures de ${fichier}. */\n${styles(html, JSON.stringify(donnees))}`);
  console.log(`✓ ${niveau} : ${donnees.length} Starters, ${donnees.reduce((n, s) => n + s.questions.length, 0)} questions`);
}
