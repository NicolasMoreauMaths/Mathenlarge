// Ce qui est enregistré dans le navigateur de l'élève (clé « clickmaths4e »). Les noms courts et les listes rangées par
// « place » datent des premières versions du jeu : ne pas les changer, sinon les parties en cours seraient perdues.
import type { Contenu } from "../content/types.ts";
import { nettoyer } from "./ecriture.ts";

export const CLE = "clickmaths4e";

/** Notion, énoncé, réponse attendue, méthode ; pour la refaire : amélioration, type de question, niveau (absents des anciennes versions) */
export type Erreur = { t: string; q: string; a: string; m?: string[]; i?: number; ty?: string; n?: number };
/** Ce que l'élève peut choisir pour son bureau */
export const GENRES = ["crayon", "cahier", "bureau", "tableau", "clavier", "piece", "moment"] as const;
/** Choix par genre (identifiants de personnalisation.json) ; par amélioration déplacée : son pied sur l'image, en % ; par classe réussie : l'objet gardé en souvenir */
export type Bureau = Partial<Record<(typeof GENRES)[number], string>> & { pos: Record<number, [number, number]>; sou: Record<string, number> };
export type Sauvegarde = {
  t: number; // date de l'enregistrement
  pts: number; tot: number; // points disponibles, points gagnés depuis le début
  lvl: number | null; // classe en cours (rang dans classes.json)
  own: number[]; mas: number[]; // par amélioration : exemplaires, niveaux de maîtrise
  good: number[]; err: number[]; // par amélioration : bonnes réponses, erreurs
  gt: number[]; et: number[]; // les mêmes, par amélioration et par niveau (3 × place + niveau)
  rc: string[]; // par amélioration : les dernières réponses, « 1101 »
  ok: number; ko: number; cur: number; best: number; // bonnes réponses, erreurs, série en cours, meilleure série
  mist: Erreur[]; // les dernières erreurs
  stars: number; spent: number; stA: number; sk: number[]; // étoiles gagnées, dépensées, venues des succès ; niveau des compétences
  ach: number[]; // succès obtenus (par place)
  clk: number; gld: number; // clics, stylos dorés réussis
  day: string; streak: number; // dernier défi du jour réussi, série de jours
  chest: number; // coffre de retour
  rd: number; red: number[]; or: number[]; men: number[]; // redoublement en cours ; par classe : redoublée, redoublement réussi, mention
  cons: { g: number; m: number } | null; // conseil de classe en attente : note du brevet, mention
  passed: number; dip: string; // classes réussies, date du diplôme
  nom: string; ld: string; d1: string; nd: number; // prénom, dernier et premier jour de jeu, nombre de jours
  mus: boolean; bru: boolean; // la musique, les bruits (avant la version 18 : « snd », jamais mis par défaut, donc pas repris)
  bur: Bureau; // le bureau : choix de l'élève
  off: number[]; world?: unknown; // anciennes versions
};

const nombre = (x: unknown) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const texte = (x: unknown) => (typeof x === "string" ? x : "");
const nombres = (x: unknown, taille = 0) => { const l = (Array.isArray(x) ? x : []).map(nombre); while (l.length < taille) l.push(0); return l; };

function bureau(o: any, n: number): Bureau {
  const b: Bureau = { pos: {}, sou: {} };
  for (const k of GENRES) if (typeof o?.[k] === "string") b[k] = o[k];
  for (const [i, p] of Object.entries(o?.pos ?? {})) if (+i >= 0 && +i < n && Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) b.pos[+i] = [p[0], p[1]];
  for (const [c, i] of Object.entries(o?.sou ?? {})) if (Number.isInteger(i) && (i as number) >= 0 && (i as number) < n) b.sou[c] = i as number;
  return b;
}

/** Une sauvegarde complète et sûre, à partir de n'importe quelle version (ou de rien : une nouvelle partie) */
export function completer(o: Partial<Record<keyof Sauvegarde, any>>, contenu: Contenu, maintenant: number): Sauvegarde {
  const n = contenu.ameliorations.length, lvl = o.lvl ?? null, rc = (Array.isArray(o.rc) ? o.rc : []).map(texte);
  while (rc.length < n) rc.push("");
  const erreurs = (Array.isArray(o.mist) ? o.mist : []).filter((m) => m && typeof m === "object").slice(0, contenu.reglages.erreursGardees)
    .map((m): Erreur => ({ t: nettoyer(String(m.t ?? "")), q: nettoyer(String(m.q ?? "")), a: nettoyer(String(m.a ?? "")), ...(Array.isArray(m.m) ? { m: m.m.map((l: unknown) => nettoyer(String(l))) } : {}),
      ...(Number.isInteger(m.i) && m.i >= 0 && m.i < n && Number.isInteger(m.n) && m.n >= 0 && m.n < 3 ? { i: m.i, n: m.n, ty: texte(m.ty) } : {}) }));
  return {
    t: nombre(o.t) || maintenant, pts: nombre(o.pts), tot: nombre(o.tot), lvl: Number.isInteger(lvl) && lvl >= 0 && lvl < contenu.classes.length ? lvl : null,
    own: nombres(o.own, n), mas: nombres(o.mas, n), good: nombres(o.good, n), err: nombres(o.err, n), gt: nombres(o.gt, 3 * n), et: nombres(o.et, 3 * n), rc,
    ok: nombre(o.ok), ko: nombre(o.ko), cur: nombre(o.cur), best: nombre(o.best), mist: erreurs,
    stars: nombre(o.stars), spent: nombre(o.spent), stA: nombre(o.stA), sk: nombres(o.sk, contenu.competences.length), ach: nombres(o.ach),
    clk: nombre(o.clk), gld: nombre(o.gld), day: texte(o.day), streak: nombre(o.streak), chest: nombre(o.chest),
    rd: o.rd ? 1 : 0, red: nombres(o.red), or: nombres(o.or), men: nombres(o.men),
    cons: o.cons && typeof o.cons === "object" ? { g: nombre(o.cons.g), m: nombre(o.cons.m) } : null, passed: nombre(o.passed), dip: texte(o.dip),
    nom: texte(o.nom), ld: texte(o.ld), d1: texte(o.d1), nd: nombre(o.nd), mus: o.mus !== false, bru: o.bru !== false, bur: bureau(o.bur, n), off: nombres(o.off), ...(o.world ? { world: o.world } : {}),
  };
}

/** Le code qui permet de changer d'appareil */
export function versCode(s: Sauvegarde): string { return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))); }
export function depuisCode(code: string, contenu: Contenu, maintenant: number): Sauvegarde {
  const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.trim()), (c) => c.charCodeAt(0))));
  if (!Array.isArray(o?.own) || o.own.length > contenu.ameliorations.length) throw new Error("code invalide");
  return completer(o, contenu, maintenant);
}
