// Le bureau de l'élève : ce qu'il a choisi (crayon, cahier, plateau, pièce, jour ou nuit) et la place de ses objets.
// Les choix sont décrits dans src/data/personnalisation.json ; certains se gagnent en faisant des maths.
import type { Choix } from "../schemas/jeu.ts";
import { formule } from "./formule.ts";
import type { Partie } from "./partie.ts";

export const GENRES = ["crayon", "cahier", "bureau", "piece", "moment"] as const;
export type Genre = (typeof GENRES)[number];
export type Cadre = { x: number; y: number; l: number; h: number };
export type Offre = { id: string; nom: string; libre: boolean; classe?: number; condition?: string | undefined };

export function creerBureau(partie: Partie) {
  const { contenu } = partie, C = contenu.personnalisation, S = contenu.scenes;
  const listes: Record<Exclude<Genre, "piece">, Choix[]> = { crayon: C.crayons, cahier: C.cahiers, bureau: C.bureaux, moment: C.moments };
  const classe = () => contenu.classes[partie.s.lvl ?? 0]!.id;

  /** Tout ce qu'on peut choisir. Une pièce s'ouvre quand on arrive dans sa classe. */
  function offres(genre: Genre): Offre[] {
    if (genre === "piece") return contenu.classes.map((c, i) => ({ id: c.id, nom: c.nom, classe: i, libre: i <= (partie.s.lvl ?? 0) || !!partie.s.dip }));
    const f = partie.faits();
    return listes[genre].map((c) => ({ id: c.id, nom: c.nom, condition: c.condition, libre: c.si == null || !!formule(c.si)(f) }));
  }
  /** Le choix en cours ; à défaut, celui de la classe */
  function choix(genre: Genre): string {
    const x = partie.s.bur[genre];
    if (genre === "piece") return contenu.classes.some((c) => c.id === x) ? x! : classe();
    if (listes[genre].some((c) => c.id === x)) return x!;
    return genre === "cahier" ? C.cahierParClasse[classe()]! : listes[genre][0]!.id;
  }
  function choisir(genre: Genre, id: string): boolean {
    if (!offres(genre).find((o) => o.id === id)?.libre) return false;
    partie.s.bur[genre] = id;
    return true;
  }

  /* ── Les objets : on les déplace par le pied. Plus près de nous (plus bas dans l'image), ils sont plus grands. ── */
  const objet = (place: number) => S.decors.find((d) => d.classe === partie.A[place]!.classe)?.objets.find((o) => o.id === partie.A[place]!.id);
  const [gauche, droite] = S.pages as unknown as [number[][], number[][]];
  /** Garde l'objet sur le bureau, et hors du cahier */
  function borner(place: number, x: number, y: number): [number, number] {
    const o = objet(place)!;
    y = Math.min(S.bureau.devant, Math.max(S.bureau.fond, y));
    const demi = 0.28 * o.l * ((y - S.horizon) / (o.pied[1] - S.horizon)), haut = gauche[0]![1]!, bas = gauche[3]![1]!;
    if (y > haut - 1 && y < bas + 4) {
      const k = Math.min(1, Math.max(0, (y - haut) / (bas - haut))), g = gauche[0]![0]! + k * (gauche[3]![0]! - gauche[0]![0]!) - 2 - demi, d = droite[1]![0]! + k * (droite[2]![0]! - droite[1]![0]!) + 2 + demi;
      if (x > g && x < d) x = x < (g + d) / 2 ? g : d;
    }
    return [Math.min(96, Math.max(4, x)), y];
  }
  /** Où dessiner l'objet, en % de l'image, et son pied */
  function cadre(place: number): (Cadre & { pied: [number, number] }) | null {
    const o = objet(place), p = partie.s.bur.pos[place];
    if (!o) return null;
    if (!p) return { x: o.x, y: o.y, l: o.l, h: o.h, pied: o.pied };
    const pied = borner(place, p[0], p[1]), k = (pied[1] - S.horizon) / (o.pied[1] - S.horizon);
    return { x: pied[0] - (o.pied[0] - o.x) * k, y: pied[1] - (o.pied[1] - o.y) * k, l: o.l * k, h: o.h * k, pied };
  }
  function deplacer(place: number, x: number, y: number): void {
    if (objet(place)) partie.s.bur.pos[place] = borner(place, x, y).map((n) => Math.round(n * 100) / 100) as [number, number];
  }
  /** Chaque objet de la classe retourne à sa place de départ */
  function ranger(): void { for (const i of partie.ordre) if (partie.deLaClasse(i)) delete partie.s.bur.pos[i]; }
  return { offres, choix, choisir, cadre, deplacer, ranger };
}
export type ModuleBureau = ReturnType<typeof creerBureau>;
