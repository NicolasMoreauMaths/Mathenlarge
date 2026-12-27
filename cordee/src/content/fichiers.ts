// Les images et les sons cités par les données existent-ils sur le disque ? Y en a-t-il en trop ?
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Contenu, Probleme } from "./types.ts";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
function lister(dossier: string): string[] {
  if (!existsSync(dossier)) return [];
  return readdirSync(dossier, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lister(join(dossier, f.name)) : [join(dossier, f.name)]));
}
/** Chemin (depuis la racine du site) → fichier de données qui le demande */
export function fichiersDemandes({ decors, effets, audio, dessins, reglages, progression }: Contenu): Map<string, string> {
  const demandes = new Map<string, string>(), image = (chemin: string, par: string) => demandes.set(`${decors.dossier}/${chemin}.webp`, par);
  for (const s of decors.scenes) for (const p of decors.plans) image(`decors/${s.id}/${p.id}`, "decors.json");
  for (const m of reglages.parcours.massifs) image(`decors/${m.decor}/vignette`, "decors.json");
  const { meneurs, corps, teintes } = decors.personnages;
  for (const f of [...meneurs, ...Object.values(corps).flatMap((c) => [c, ...teintes.map((t) => `${c}-${t}`)])]) image(`personnages/${f}`, "decors.json");
  for (const f of Object.values(decors.objets)) image(`objets/${f}`, "decors.json");
  for (const i of Object.values(dessins.icones)) if ("image" in i) image(`objets/${i.image}`, "dessins/icones.json");
  for (const f of [decors.cartes.dos, ...decors.cartes.familles.map((x) => x.id)]) image(`cartes/${f}`, "decors.json");
  for (const f of Object.values(decors.table)) image(`table/${f}`, "decors.json");
  for (const f of effets.images) image(`effets/${f}`, "effets.json");
  for (const t of [...progression.passeport.tampons, ...progression.passeport.anciens]) for (const taille of ["", "-grand"]) image(`tampons/jour-${t.id}${taille}`, "progression.json");
  for (const p of progression.passeport.paliers) image(`tampons/palier-${p.id}`, "progression.json");
  for (const f of [...audio.bruitages.flatMap((b) => b.fichiers), ...audio.musiques.map((m) => m.fichier)]) demandes.set(`${audio.dossier}/${f}`, "audio.json");
  return demandes;
}
export function verifierFichiers(contenu: Contenu): Probleme[] {
  const demandes = fichiersDemandes(contenu), problemes: Probleme[] = [];
  for (const [f, par] of demandes) if (!existsSync(join(SITE, f))) problemes.push({ niveau: "erreur", fichier: par, ou: f, message: "fichier introuvable" });
  for (const d of [contenu.decors.dossier, contenu.audio.dossier]) for (const f of lister(join(SITE, d))) {
    const chemin = relative(SITE, f).replaceAll("\\", "/");
    if (!demandes.has(chemin)) problemes.push({ niveau: "avertissement", fichier: d, ou: chemin, message: "fichier jamais utilisé" });
  }
  return problemes;
}
