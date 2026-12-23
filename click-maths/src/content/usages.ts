// Les textes que l'interface demande vraiment : relevés dans le code et dans page.html.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ArbreTextes, Contenu, Probleme } from "./types.ts";
import { parcourirTextes } from "./validate.ts";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Clés complètes, et débuts de clés (« carnet.onglets. » + identifiant) */
export function textesDemandes(): { cles: Set<string>; debuts: Set<string> } {
  const cles = new Set<string>(), debuts = new Set<string>();
  for (const dossier of ["ui", "engine"]) for (const f of readdirSync(join(SRC, dossier)).filter((x) => /\.(ts|html|css)$/.test(x))) {
    const code = readFileSync(join(SRC, dossier, f), "utf8");
    for (const m of code.matchAll(/["'`]([a-z0-9_]+(?:\.[a-z0-9_]+)+)["'`]/g)) cles.add(m[1]!);
    for (const m of code.matchAll(/["'`]([a-z0-9_]+\.(?:[a-z0-9_.]+[._])?)["'`] ?\+/g)) debuts.add(m[1]!);
    for (const m of code.matchAll(/\{\{([a-z0-9_.]+)\}\}/g)) cles.add(m[1]!);
  }
  return { cles, debuts };
}
export function verifierUsages(textes: ArbreTextes): Probleme[] {
  const { cles, debuts } = textesDemandes(), ecrits = new Set<string>(), problemes: Probleme[] = [];
  parcourirTextes(textes, (cle) => ecrits.add(cle));
  const sections = new Set(Object.keys(textes));
  for (const c of cles) if (!debuts.has(c) && sections.has(c.split(".")[0]!) && !ecrits.has(c)) problemes.push({ niveau: "erreur", fichier: "textes.json", ou: c, message: "texte demandé par l'interface, mais absent" });
  for (const c of ecrits) if (!cles.has(c) && ![...debuts].some((d) => c.startsWith(d))) problemes.push({ niveau: "avertissement", fichier: "textes.json", ou: c, message: "texte jamais affiché" });
  return problemes;
}

/** Tous les sons demandés existent, et aucun ne traîne. */
export function verifierSons({ sons }: Contenu): Probleme[] {
  const attendus = new Set([...sons.musique.jour, ...sons.musique.nuit, ...Object.values(sons.bruits).flatMap((b) => b.fichiers)].map((s) => s + ".mp3")), presents = readdirSync(join(SRC, "..", "sons")).filter((f) => f.endsWith(".mp3"));
  return [
    ...[...attendus].filter((f) => !presents.includes(f)).map((f): Probleme => ({ niveau: "erreur", fichier: "sons/" + f, ou: "son", message: "son absent : le préparer avec atelier/sons.py" })),
    ...presents.filter((f) => !attendus.has(f)).map((f): Probleme => ({ niveau: "avertissement", fichier: "sons/" + f, ou: "son", message: "son jamais joué (voir sons.json)" })),
  ];
}

/** Toutes les images demandées par le contenu existent, et aucune ne traîne. */
export function verifierImages(contenu: Contenu): Probleme[] {
  const dossier = join(SRC, "..", "images"), problemes: Probleme[] = [], attendues = new Set(["logo.webp", "objets/post-it.webp", "objets/haut-parleur.webp", "pupitre/touche-corail.webp", "pupitre/touche-menthe.webp"]);
  for (const a of contenu.ameliorations) attendues.add(`objets/${a.id}.webp`);
  for (const nom of [...Object.values(contenu.images.emojis), ...Object.values(contenu.images.questions)]) attendues.add(`objets/${nom}.webp`);
  const { crayons, cahiers, bureaux, tableaux, claviers, moments } = contenu.personnalisation, perso = [...crayons.map((x) => "crayon-" + x.id), ...cahiers.map((x) => "cahier-" + x.id), ...tableaux.map((x) => "tableau-" + x.id)], plateaux = bureaux.map((x) => "bureau-" + x.id);
  for (const x of tableaux) for (const nuit of ["", "-nuit"]) attendues.add(`pupitre/tableau-${x.id}${nuit}.webp`);
  for (const x of claviers) for (const morceau of ["socle", "chiffre", "signe"]) attendues.add(`pupitre/clavier-${x.id}-${morceau}.webp`);
  for (const nom of [...perso, ...plateaux, ...claviers.map((x) => "clavier-" + x.id), ...moments.map((x) => "moment-" + x.id)]) attendues.add(`objets/${nom}.webp`);
  for (const d of contenu.scenes.decors) for (const nom of ["piece", "flou", "vignette", ...perso, ...plateaux.slice(1), ...d.objets.map((o) => o.id)]) for (const nuit of ["", "nuit/"]) attendues.add(`decors/${d.classe}/${nuit}${nom}.webp`);
  for (const f of attendues) if (!existsSync(join(dossier, f))) problemes.push({ niveau: "erreur", fichier: "images/" + f, ou: "image", message: "image absente : la fabriquer avec atelier/rendre.py" });
  for (const f of readdirSync(dossier, { recursive: true }) as string[]) if (f.endsWith(".webp") && !attendues.has(f.replaceAll("\\", "/"))) problemes.push({ niveau: "avertissement", fichier: "images/" + f, ou: "image", message: "image jamais affichée" });
  return problemes;
}
