/** Le lien avec le grade de l'élève sur Mathenlarge : chaque énigme résolue y rapporte de l'XP, une seule fois, et la fin de l'histoire aussi.
    Le script du site (../xp-ateliers.js) peut manquer : le jeu marche alors sans, et ne parle pas d'XP. */
declare global { interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number }; mlSonAuLancement?: (demarrer: () => void) => void } }
export const XP_ENIGME = 25, XP_FIN = 50;

/** Les énigmes de chaque histoire : l'étape où on la résout */
export const ENIGMES = {
  "la-derniere-ombre": ["classe", "couloir", "local", "hall", "labo", "cdi", "symboles"],
  "la-chaise-vide": ["classe", "casier", "cantine", "gymnase", "cdi", "micro"],
  "heure-de-colle": ["punition", "cache1", "trousses", "cache2", "sac", "profs", "cache3", "duel", "compter", "mots"],
} as const;

/** Ce que rapportent les énigmes déjà passées à cette étape, et la fin */
export function aCompter(histoire: keyof typeof ENIGMES, etapes: readonly string[], etape: string, fini = false): Record<string, number> {
  const r: Record<string, number> = {}, ici = etapes.indexOf(etape);
  for (const e of ENIGMES[histoire]) if (fini || etapes.indexOf(e) < ici) r[e] = XP_ENIGME;
  if (fini) r.fin = XP_FIN;
  return r;
}
/** Renvoie l'XP réellement gagnée : 0 si tout avait déjà été compté */
export const crediter = (histoire: keyof typeof ENIGMES, etapes: readonly string[], etape: string, fini = false): number => window.mlXpAteliers?.crediter(histoire, aCompter(histoire, etapes, etape, fini)) ?? 0;
/** L'ambiance sonore démarre dès l'accueil quand le navigateur le permet (../son-au-lancement.js), et sinon au premier geste, où qu'il soit. */
export function sonDesLAccueil(demarrer: () => void): void {
  let fait = false; const f = () => { if (fait) return; fait = true; removeEventListener("pointerdown", f, true); removeEventListener("keydown", f, true); demarrer(); };
  window.mlSonAuLancement?.(f); addEventListener("pointerdown", f, true); addEventListener("keydown", f, true);
}
