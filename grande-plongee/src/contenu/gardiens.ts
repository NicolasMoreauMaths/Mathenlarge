// Les quatre gardiens : un au bout de chaque zone, de plus en plus inquiétants.
import type { Creature } from "./creatures.ts";
export interface Gardien extends Creature { radio: string; recule: string }
export const GARDIENS: Gardien[] = [
  { nom: "Le crabe-péage", modele: "crabe", zone: 0, taille: 1, teintes: [], texte: "Personne ne descend sans payer. Il n'accepte que les bonnes réponses.", radio: "Le crabe-péage bloque le passage. Il ne veut pas de perles : il veut une bonne réponse.", recule: "Il se pousse, en marchant de côté." },
  { nom: "Le requin de ronde", modele: "requin", zone: 1, taille: 1, teintes: ["#22384a", "#8fa6b5"], lueur: "#0e2a3c", texte: "Il tourne toujours à la même distance. Il ne chasse pas : il surveille.", radio: "Un requin tourne autour de toi. Chaque bonne réponse l'éloigne un peu.", recule: "Il s'éloigne dans le bleu." },
  { nom: "La dormeuse", modele: "baleine", zone: 2, taille: 1, teintes: ["#2b3350", "#8c98b8"], lueur: "#0a1024", texte: "Elle dort en travers du passage depuis cent ans. Son œil, lui, est ouvert.", radio: "Chut… Une baleine dort en travers du passage. Chaque bonne réponse la soulève un peu.", recule: "Elle s'élève sans se réveiller." },
  { nom: "Le gardien des abysses", modele: "baudroie", zone: 3, taille: 1, teintes: [], texte: "Sa lanterne attire les curieux. Il déteste qu'on l'éclaire en retour.", radio: "Quelque chose arrive… Le gardien des abysses a peur de la lumière : chaque bonne réponse l'éblouit.", recule: "Il disparaît dans le noir." },
];
