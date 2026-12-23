// Le bureau de l'élève : ce qu'il a choisi (crayon, cahier, plateau, tableau, clavier, pièce, jour ou nuit) et la place de ses objets.
// Les choix sont décrits dans src/data/personnalisation.json ; certains se gagnent en faisant des maths.
import type { Choix } from "../schemas/jeu.ts";
import { formule } from "./formule.ts";
import type { Partie } from "./partie.ts";
import { GENRES } from "./sauvegarde.ts";

export { GENRES };
export type Genre = (typeof GENRES)[number];
/** Un souvenir est plus petit que l'objet d'origine */
const TAILLE_SOUVENIR = 0.66;
/** À ne pas cacher : le post-it, et la lampe de chevet (dessinée dans la pièce) */
const POST_IT = { x: 0, y: 78, l: 20, h: 22 }, LAMPE = { x: 82, y: 31, l: 14, h: 23 };
export type Cadre = { x: number; y: number; l: number; h: number };
export type Offre = { id: string; nom: string; libre: boolean; classe?: number; condition?: string | undefined };

type Objet = Partie["contenu"]["scenes"]["decors"][number]["objets"][number];

export function creerBureau(partie: Partie) {
  const { contenu } = partie, C = contenu.personnalisation, S = contenu.scenes;
  const listes: Record<Exclude<Genre, "piece">, Choix[]> = { crayon: C.crayons, cahier: C.cahiers, bureau: C.bureaux, tableau: C.tableaux, clavier: C.claviers, moment: C.moments };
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
  /** Un souvenir d'une autre classe, posé sur le bureau */
  const estSouvenir = (place: number) => !partie.deLaClasse(place) && Object.values(partie.s.bur.sou).includes(place);
  const [gauche, droite] = S.pages as unknown as [number[][], number[][]];
  /** Garde l'objet sur le bureau, et hors du cahier */
  function borner(place: number, x: number, y: number): [number, number] {
    const o = objet(place)!;
    y = Math.min(S.bureau.devant, Math.max(S.bureau.fond, y));
    const demi = 0.28 * o.l * (estSouvenir(place) ? TAILLE_SOUVENIR : 1) * ((y - S.horizon) / (o.pied[1] - S.horizon)), haut = gauche[0]![1]!, bas = gauche[3]![1]!;
    if (y > haut - 1 && y < bas + 4) {
      const k = Math.min(1, Math.max(0, (y - haut) / (bas - haut))), g = gauche[0]![0]! + k * (gauche[3]![0]! - gauche[0]![0]!) - 2 - demi, d = droite[1]![0]! + k * (droite[2]![0]! - droite[1]![0]!) + 2 + demi;
      if (x > g && x < d) x = x < (g + d) / 2 ? g : d;
    }
    return [Math.min(96, Math.max(4, x)), y];
  }
  /** Où dessiner l'objet, en % de l'image, et son pied */
  function cadre(place: number): (Cadre & { pied: [number, number] }) | null {
    const o = objet(place), souvenir = estSouvenir(place), p = partie.s.bur.pos[place] ?? (souvenir ? coinLibre(place) : null);
    if (!o) return null;
    if (!p) return { x: o.x, y: o.y, l: o.l, h: o.h, pied: o.pied };
    return dessiner(o, borner(place, p[0], p[1]), souvenir ? TAILLE_SOUVENIR : 1);
  }
  function dessiner(o: Objet, pied: [number, number], taille: number) {
    const k = (taille * (pied[1] - S.horizon)) / (o.pied[1] - S.horizon);
    return { x: pied[0] - (o.pied[0] - o.x) * k, y: pied[1] - (o.pied[1] - o.y) * k, l: o.l * k, h: o.h * k, pied };
  }
  /** La place d'un souvenir que l'élève n'a pas encore rangé : là où il cache le moins de choses */
  function coinLibre(place: number): [number, number] {
    const o = objet(place)!, decor = S.decors.find((d) => d.classe === classe())!, avant = souvenirsPoses();
    const pris: Cadre[] = [...decor.objets, decor.cahiers[choix("cahier")]!, decor.crayons[choix("crayon")]!, POST_IT, LAMPE, ...avant.slice(0, avant.indexOf(place)).map((i) => cadre(i)!)];
    let mieux: [number, number] = [50, S.bureau.fond], moins = Infinity;
    for (let y = S.bureau.fond; y <= S.bureau.devant; y += 3) for (let x = 7; x <= 93; x += 2) {
      const pied = borner(place, x, y), c = dessiner(o, pied, TAILLE_SOUVENIR), dehors = Math.max(0, -c.x) + Math.max(0, c.x + c.l - 100);
      const cache = pris.reduce((s, p) => s + Math.max(0, Math.min(c.x + c.l, p.x + p.l) - Math.max(c.x, p.x)) * Math.max(0, Math.min(c.y + c.h, p.y + p.h) - Math.max(c.y, p.y)), dehors * c.h) / (c.l * c.h);
      if (cache < moins) { moins = cache; mieux = pied; }
    }
    return mieux;
  }

  /* ── Les souvenirs : un objet gardé pour chaque classe réussie, juste pour la décoration ── */
  /** Pour chaque classe réussie, la plus récente d'abord : ses objets, et celui que l'élève a gardé */
  function souvenirs(): { classe: string; nom: string; objets: { place: number; nom: string; garde: boolean }[] }[] {
    return contenu.classes.map((c, l) => ({ classe: c.id, nom: c.nom, reussie: l !== partie.s.lvl && ((partie.s.men[l] ?? 0) > 0 || !!partie.s.or[l]) })).filter((c) => c.reussie).reverse()
      .map(({ classe, nom }) => ({ classe, nom, objets: partie.ordre.filter((i) => partie.A[i]!.classe === classe).map((i) => ({ place: i, nom: partie.A[i]!.nom, garde: partie.s.bur.sou[classe] === i })) }));
  }
  /** Garde cet objet à la place du précédent ; s'il était déjà gardé, le range */
  function garder(place: number): boolean {
    const c = souvenirs().find((x) => x.objets.some((o) => o.place === place));
    if (!c) return false;
    const { sou, pos } = partie.s.bur, deja = sou[c.classe] === place;
    if (sou[c.classe] != null) delete pos[sou[c.classe]!];
    delete pos[place]; delete sou[c.classe];
    if (!deja) sou[c.classe] = place;
    return true;
  }
  const souvenirsPoses = () => contenu.classes.map((c) => partie.s.bur.sou[c.id]).filter((i): i is number => i != null && partie.A[i] != null && !partie.deLaClasse(i));

  function deplacer(place: number, x: number, y: number): void {
    if (objet(place)) partie.s.bur.pos[place] = borner(place, x, y).map((n) => Math.round(n * 100) / 100) as [number, number];
  }
  /** Chaque objet posé retourne à sa place de départ */
  function ranger(): void { for (const i of partie.ordre) if (partie.deLaClasse(i) || estSouvenir(i)) delete partie.s.bur.pos[i]; }
  return { offres, choix, choisir, cadre, deplacer, ranger, souvenirs, garder, souvenirsPoses };
}
export type ModuleBureau = ReturnType<typeof creerBureau>;
