// Une créature par Starter : elle ne se montre que dans les passages de ce Starter.
// Les modèles sont ceux de modeles/betes.glb, avec d'autres couleurs, d'autres tailles et parfois une lueur.
export interface Creature { nom: string; modele: Modele; texte: string; taille: number; teintes: string[]; lueur?: string; zone: 0 | 1 | 2 | 3 }
export type Modele = "dauphin" | "poisson1" | "poisson2" | "poisson3" | "raie" | "requin" | "baleine" | "baudroie" | "tortue" | "crabe" | "ange";
const c = (nom: string, modele: Modele, zone: 0 | 1 | 2 | 3, taille: number, teintes: string, texte: string, lueur?: string): Creature => ({ nom, modele, zone, taille, teintes: teintes.split(" "), texte, ...(lueur ? { lueur } : {}) });
/** Les noms et les textes propres à un niveau : numéro du Starter → [nom, texte]. Les autres créatures gardent les leurs. */
export type Noms = Record<number, [nom: string, texte: string]>;
export const nommer = (l: Noms = {}): Creature[] => CREATURES.map((x, i) => (l[i + 1] ? { ...x, nom: l[i + 1]![0], texte: l[i + 1]![1] } : x));
/** Dans l'ordre des Starters 1 à 32. Les teintes remplacent les couleurs du modèle, matière par matière. */
export const CREATURES: Creature[] = [
  c("Le poisson-clown carré", "poisson3", 0, 1.3, "#ff7a2f #fff6e6 #2a2320", "Il ne nage qu'en tournant à angle droit."),
  c("La raie-duite", "raie", 0, 1, "#3b6fb5 #e9f1f7", "Plus on la simplifie, plus elle est petite."),
  c("La tortue des tables", "tortue", 0, 1.3, "", "Elle récite la table de 7 depuis cent quarante ans."),
  c("L'ange du quart", "ange", 0, 1.4, "", "Il partage tout en quatre, même son goûter."),
  c("Le crabe à pinces croisées", "crabe", 0, 1.3, "", "Il fait le produit en croix sans qu'on lui demande."),
  c("Le poisson-étoile à cinq rayures", "poisson1", 0, 1.4, "#fff2c9 #f2b233 #e0653a", "Personne n'a jamais vu la cinquième rayure."),
  c("Le dauphin de Thalès", "dauphin", 0, 1.1, "#7fa6b8 #e8eef0", "Il saute toujours parallèle à la surface."),
  c("Le chirurgien développé", "poisson2", 0, 1.5, "#7fd0ff #ffe28a #2348d8", "Il opère chaque terme, sans en oublier un seul."),
  c("La raie du zéro", "raie", 1, 1.1, "#8a4fc0 #f0dcff", "En dessous d'elle, tout devient négatif."),
  c("Le requin-marteau-piqueur", "requin", 1, 1.1, "#5a7184 #dfe6ea", "Il cogne un nombre impair de fois, et c'est mauvais signe."),
  c("Le banc-deux", "poisson1", 1, 1.3, "#cfe9f5 #3f8fc2 #235f8f", "Quand on le croise, on voit double."),
  c("Le poulpe-être", "crabe", 1, 1.6, "#a85fc9 #f1d9ff", "Poulpe ou crabe ? La probabilité est d'une chance sur deux."),
  c("Le poisson médian", "poisson2", 1, 1.6, "#ffb36b #fff0d6 #d8572a", "Il y en a toujours autant devant que derrière lui."),
  c("Le dauphin d'échelle", "dauphin", 1, 1.5, "#4d6fa8 #d7e3f5", "Deux fois plus long que son frère, et quatre fois plus de peau."),
  c("Le poisson-image", "poisson3", 1, 1.6, "#2fb79a #e7fff7 #14443a", "Donne-lui un nombre, il t'en rend un autre."),
  c("La baleine à x", "baleine", 1, 0.9, "#4c5f8c #b9c8e6", "Son poids est inconnu. On travaille dessus."),
  c("L'ange des racines", "ange", 2, 1.7, "", "Il cherche toujours qui se cache sous le toit."),
  c("Le requin-quartile", "requin", 2, 1.3, "#27435e #9fb8cc", "Il attaque au premier quart, puis au troisième.", "#3fd0ff"),
  c("La tortue euclidienne", "tortue", 2, 1.7, "", "Elle avance par bonds égaux. Il y a toujours un reste.", "#48ffb0"),
  c("Le poisson premier", "poisson1", 2, 1.5, "#d6fff4 #1d8f86 #0c4f55", "Seul lui-même arrive à le diviser.", "#35ffd8"),
  c("La raie-marquable", "raie", 2, 1.3, "#1e2d5a #7fb0ff", "Deux ailes : l'une ajoute, l'autre enlève.", "#5a8cff"),
  c("Le crabe à permis", "crabe", 2, 1.7, "#2a6f8f #bfeaff", "S'il a le permis, alors il a plus de 14 ans. L'inverse, on ne sait pas.", "#38c8ff"),
  c("Le poisson-virgule", "poisson2", 2, 1.7, "#c3a8ff #f0e8ff #4a2a9c", "Il se décale d'un rang à chaque coup de queue.", "#a06bff"),
  c("L'hippocosinus", "dauphin", 2, 1.4, "#3a3f7a #a7b4ff", "Il reste toujours tout près de l'angle.", "#7a86ff"),
  c("Le poisson pile-ou-face", "ange", 3, 1.9, "", "Un côté brille, l'autre non. À toi de deviner lequel arrive.", "#ffd76b"),
  c("La raie-sinus", "raie", 3, 1.5, "#15192e #5661a8", "Elle monte, elle descend, elle remonte.", "#ff6bd0"),
  c("Le requin nul", "requin", 3, 1.5, "#1a1d26 #6d7488", "Si l'un des deux est nul, tout le banc est nul.", "#ff4a4a"),
  c("La baleine affine", "baleine", 3, 1.1, "#1c2744 #56709c", "Elle avance tout droit, mais elle ne part pas de zéro.", "#59b6ff"),
  c("Le crabe à rotation", "crabe", 3, 2, "#5c1f2b #ff9f8a", "Quatre quarts de tour, et il revient au même endroit.", "#ff5a3c"),
  c("Le poisson-facteur", "poisson3", 3, 1.9, "#0f3f45 #9dfff0 #04181a", "Il livre le courrier du fond, en morceaux premiers.", "#2cf5d0"),
  c("La puissante minuscule", "poisson1", 3, 1.2, "#ffe6fb #a02c86 #5c1650", "Son exposant est négatif, mais elle existe bel et bien.", "#ff64dc"),
  c("Le géant scientifique", "baleine", 3, 1.35, "#0c1220 #324a6e", "Un seul chiffre avant la virgule, et des kilomètres de zéros derrière.", "#9fe8ff"),
];
