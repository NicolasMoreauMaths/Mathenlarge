// Construit les trois histoires : la-derniere-ombre/index.html, chaise-vide.html et heure-de-colle.html (code et styles compris ; modèles et sons restent à côté).
//   npm run build            construit la page
//   npm run dev              construit, puis sert le site sur http://localhost:4178/la-derniere-ombre/
//   … --autonome           un seul fichier dans .tmp/, modèles, sons et polices compris : s'ouvre d'un double-clic, sans serveur
//   … --banc                 page d'essai des effets d'écran, dans .tmp/ : boutons Avant / Après et accès direct aux scènes (avec --autonome : un seul fichier)
//   … --essai                version de vérification dans .tmp/, qui expose le jeu dans window.__jeu
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { ICONES, icone } from "../icones.ts";
import { avecTouches } from "../touches.ts";

const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), JEU = join(SRC, ".."), SITE = join(JEU, "..");
const essai = process.argv.includes("--essai"), sert = process.argv.includes("--serve"), autonome = process.argv.includes("--autonome"), banc = process.argv.includes("--banc");
const aCote = essai || banc && !autonome;
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg" };
const donnee = (f: string) => `data:${TYPES[extname(f)]!.split(";")[0]};base64,${readFileSync(f).toString("base64")}`;

/** Tout dans un seul fichier : modèles, sons, images, polices, et liens vers le site publié. */
function embarquer(page: string, texte: string): string {
  const res: Record<string, string> = {}; for (const d of ["modeles", "sons", "habillage"]) for (const f of readdirSync(join(JEU, d))) if (!/\.(woff2|txt)$/.test(f)) res[`${d}/${f}`] = donnee(join(JEU, d, f));
  const dossier = join(SITE, "polices", "google");
  return page.replace(/<link rel="stylesheet" href="\.\.\/polices\/google\/([^"]+)">/g, (_, f: string) => `<style>${readFileSync(join(dossier, f), "utf8").replace(/url\((["']?)([^)"']+\.woff2)\1\)/g, (_m, _g, u: string) => `url(${donnee(join(dossier, u))})`)}</style>`)
    .replaceAll(/url\("?habillage\/([^")]+)"?\)/g, (_, f: string) => `url(${donnee(join(JEU, "habillage", f))})`).replace("<script>", () => `<script>window.__RES=${JSON.stringify(res)}</script>\n<script>`)
    .replace("</title>", `</title>\n<meta name="claude:search" content="${texte}">`)
    .replace(/<link rel="icon"[^>]*>\n/, "").replace('<script src="../xp-ateliers.js"></script>\n', "").replace('<script src="../son-au-lancement.js"></script>\n', "").replaceAll('"../', '"https://mathenlarge.fr/').replaceAll(/href="(index|chaise-vide|heure-de-colle)\.html"/g, 'href="https://mathenlarge.fr/la-derniere-ombre/$1.html"');
}
/** Les trois histoires : chacune sa page, son code et ses styles. */
const HISTOIRES = [
  { dossier: SRC, feuille: "effets.css", nom: "index", seul: "la-derniere-ombre", texte: "La dernière ombre : jeu d'horreur et d'évasion en 3D pour des élèves de 3e. Une nuit enfermé dans un collège, à la lampe du téléphone, avec sept énigmes de logique et de calcul (cadenas, groupe de secours, horloge, colonne d'eau, message secret) et une présence qui réagit au bruit." },
  { dossier: join(SRC, "chaise"), feuille: "styles.css", nom: "chaise-vide", seul: "la-chaise-vide", texte: "La chaise vide : jeu d'évasion en 3D sur le harcèlement scolaire pour des élèves de 4e et de 3e. Une nuit dans un collège gris où plus personne ne réagit, six énigmes de logique et de calcul, cinq gestes à faire, et les couleurs qui reviennent." },
  { dossier: join(SRC, "colle"), feuille: "styles.css", nom: "heure-de-colle", seul: "heure-de-colle", texte: "Heure de colle : jeu d'évasion en 3D pour des élèves de 4e. Une heure de colle bloquée à 17 h 59, un faux prof à la craie qui joue à cache-cache, sept énigmes de logique et de calcul (somme de 1 à n, suites, pesées, tiroirs, dichotomie, stratégie gagnante) et une fin inattendue." },
] as const;
async function construire({ dossier, nom, seul, texte, feuille }: (typeof HISTOIRES)[number]): Promise<void> {
  const commun = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
  const [js, css] = await Promise.all([
    build({ ...commun, entryPoints: [join(dossier, "jeu.ts")], format: "iife", target: "es2022", define: { __ESSAI__: String(essai), __BANC__: String(banc), __RES__: JSON.stringify(aCote ? "../" : "") } }),
    build({ ...commun, entryPoints: [join(dossier, feuille)], external: ["habillage/*"], target: ["chrome107", "firefox104", "safari16"] }),
  ]);
  const styles = aCote ? css.outputFiles[0]!.text.replaceAll("habillage/", "../habillage/") : css.outputFiles[0]!.text;
  const page = avecTouches(readFileSync(join(dossier, "page.html"), "utf8")).replace(/\{\{(\w+)\}\}/g, (_, n: string) => { if (!ICONES[n]) throw new Error(`icône ${n}`); return icone(n); })
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans la-derniere-ombre/src (voir LISEZMOI.md). -->")
    .replace("/*__CSS__*/", () => styles).replaceAll("\"../", aCote ? "\"../../" : "\"../").replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  const ou = autonome ? join(JEU, ".tmp", `${seul}${banc ? "-essai" : ""}.html`) : aCote ? join(JEU, ".tmp", `${nom}.html`) : join(JEU, `${nom}.html`);
  mkdirSync(dirname(ou), { recursive: true }); const sortie = autonome ? banc ? embarquer(page.replace(/<title>.*?<\/title>/, "<title>La dernière ombre : essai des effets</title>"), `Page d'essai des effets d'écran de ce jeu : boutons Avant et Après, accès direct à seize scènes, images par seconde. ${texte}`) : embarquer(page, texte) : page; writeFileSync(ou, sortie);
  console.log(`✓ ${ou.slice(SITE.length + 1)} construit (${Math.round(Buffer.byteLength(sortie) / 1024)} Ko)`);
}
for (const h of HISTOIRES) if (!banc || h.nom === "index") await construire(h);
if (sert) {
  const port = Number(process.env.PORT ?? 4178);
  createServer((req, res) => {
    let f = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!))); if (f.endsWith(sep)) f += "index.html";
    if (!f.startsWith(SITE + sep)) { res.writeHead(403).end(); return; }
    try { const d = readFileSync(f); res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" }).end(d); } catch { res.writeHead(404).end(); }
  }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/la-derniere-ombre/${essai ? ".tmp/" : ""}  (Ctrl+C pour arrêter)`));
}
