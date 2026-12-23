// Le sentier d'un paysage : des tronçons où l'on marche, où l'on saute, où l'on escalade.
// Les distances se comptent depuis le départ ; avant le départ (distances négatives), c'est l'approche.
import type { Scene } from "../schemas/habillage.ts";

export type Allure = "marche" | "saut" | "escalade";
export type Lieu = {
  x: number; y: number; allure: Allure;
  /** -1 : vers la gauche */
  sens: number;
  /** en degrés, positive quand ça monte */
  pente: number;
  /** place dans le tronçon, de 0 à 1 */
  part: number;
};
export type Sentier = {
  /** du départ au sommet */
  longueur: number;
  /** ce que l'approche ajoute avant le départ */
  avant: number;
  lieu(distance: number): Lieu;
  /** avancée (0 : vallée, 1 : sommet) → distance ; les arrêts entre deux étapes tombent sur les camps */
  distance(avancee: number): number;
  /** un endroit où l'on peut s'arrêter : jamais au milieu d'un saut */
  arret(distance: number): number;
};

export function tracer({ approche, chemin }: Pick<Scene, "approche" | "chemin">): Sentier {
  const points = [...approche, ...chemin], camps = [0];
  const troncons = points.slice(1).map((b, i) => { const a = points[i]!; return { a, b, l: Math.hypot(b.x - a.x, b.y - a.y), debut: 0, allure: (("par" in b && b.par) || "marche") as Allure }; });
  const avant = troncons.slice(0, approche.length).reduce((s, x) => s + x.l, 0);
  let d = -avant;
  troncons.forEach((x, i) => { x.debut = d; d += x.l; if (chemin[i + 1 - approche.length]?.camp) camps.push(d); });
  camps.push(d);
  const longueur = d, dans = (q: number) => troncons.find((x) => q <= x.debut + x.l) ?? troncons[troncons.length - 1]!;
  return {
    longueur, avant,
    lieu(q) {
      const { a, b, l, debut, allure } = dans(q), part = Math.min(1, (q - debut) / l), dx = b.x - a.x, dy = b.y - a.y;
      return { x: a.x + dx * part, y: a.y + dy * Math.max(0, part), allure, sens: dx < 0 ? -1 : 1, pente: (Math.atan2(-dy, Math.abs(dx)) * 180) / Math.PI, part };
    },
    distance(avancee) {
      const r = Math.min(1, Math.max(0, avancee)) * (camps.length - 1), i = Math.min(camps.length - 2, Math.floor(r + 1e-6));
      return camps[i]! + (camps[i + 1]! - camps[i]!) * (r - i);
    },
    arret(q) { const x = dans(q); return x.allure === "saut" && q < x.debut + x.l ? x.debut : q; },
  };
}
