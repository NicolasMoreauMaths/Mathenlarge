/** Réglages et partie en cours, gardés sur l'appareil. Rien n'est envoyé ailleurs. */
export interface Reglages { ambiance: number; bruitages: number; lumiere: number; peur: "forte" | "douce"; avatar: number; camera: number; inverse: boolean; image: "auto" | "fine" | "legere"; reduit: boolean; lent: boolean; /** Le capteur de mouvement du téléphone. */ capteur: boolean; /** « Ne bouge plus » et les touches à taper vite. */ reflexes: boolean }
const CLE = "la-derniere-ombre", PARTIE = "la-derniere-ombre-nuit";
export const defaut = (): Reglages => ({ ambiance: 75, bruitages: 80, lumiere: 50, peur: "forte", avatar: 0, camera: 50, inverse: false, image: "auto", reduit: matchMedia("(prefers-reduced-motion: reduce)").matches, lent: false, capteur: true, reflexes: true });
const lire = (cle: string): Record<string, unknown> => { try { const x: unknown = JSON.parse(localStorage.getItem(cle) ?? "{}"); return x && typeof x === "object" ? x as Record<string, unknown> : {}; } catch { return {}; } };
const ecrire = (cle: string, x: unknown) => { try { if (x === null) localStorage.removeItem(cle); else localStorage.setItem(cle, JSON.stringify(x)); } catch { /* stockage refusé : on joue sans garder */ } };

/** Une valeur abîmée ou d'une ancienne version ne casse rien : on garde seulement ce qui a la bonne forme. */
export function nettoyer(x: Record<string, unknown>, d: Reglages): Reglages {
  const r = { ...d } as Record<string, unknown>; for (const k of Object.keys(d)) if (typeof x[k] === typeof r[k] && !Number.isNaN(x[k])) r[k] = x[k];
  const s = r as unknown as Reglages, pct = (n: number) => Math.min(100, Math.max(0, Math.round(n))); for (const k of ["ambiance", "bruitages", "lumiere", "camera"] as const) s[k] = pct(s[k]); s.avatar = Math.max(0, Math.floor(s.avatar)) || 0; if (!["auto", "fine", "legere"].includes(s.image)) s.image = "auto"; if (!["forte", "douce"].includes(s.peur)) s.peur = "forte"; return s;
}
export const charger = () => nettoyer(lire(CLE), defaut());
export const garder = (r: Reglages) => ecrire(CLE, r);
/** Chaque histoire garde sa partie à part. */
export const CHAISE = "la-derniere-ombre-chaise", COLLE = "la-derniere-ombre-colle";
export const lirePartie = (cle = PARTIE) => lire(cle);
export const garderPartie = (p: unknown, cle = PARTIE) => ecrire(cle, p);
