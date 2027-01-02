// Les cinq jours de marché. cl : les clients (k kilos, max euros, malin) ; cout : [fixe, par kilo] ; riv : concurrents (a + b par kilo) ;
// forme : rayon (droite depuis 0), droite, libre ; tous : il faut servir tout le monde ; gain : somme à gagner ; panneau : le tarif à tracer.
import { meilleur } from './marche-regles.js';
export const JOURS = [
  { nom: 'Le prix au kilo', lot: 'Pomme', dit: 'des pommes', P: [
    { forme: 'rayon', tous: 1, gain: 22, cl: [{ k: 2, max: 5 }, { k: 5, max: 10 }, { k: 8, max: 12 }],
      visite: [['clients', 'Tes clients', 'Chacun dit combien de kilos il veut, et combien il peut payer au plus.'], ['papier', 'Ton tarif', 'En bas, les kilos. À gauche, le prix. Chaque client cherche ses kilos en bas, monte jusqu’à ta courbe, et lit le prix à gauche.']],
      t: 'Choisis ton prix au kilo.', p: ['Fais tourner la droite.', 'Vends à tous les clients.', 'Encaisse au moins 22 €.'],
      b: ['Tout est vendu !', 'Un seul prix au kilo pour tout le monde : c’est une situation de proportionnalité. La courbe est une droite qui part de zéro.'], i: 'Pour chaque client, cherche combien il peut payer pour un seul kilo.' },
    { forme: 'rayon', gain: 12, cout: [0, 1], cl: [{ k: 3, max: 9 }, { k: 4, max: 10 }, { k: 5, max: 10 }, { k: 6, max: 5 }],
      visite: [['cout', 'Ce que tu as dépensé', 'Chaque kilo de pommes t’a coûté 1 €. Ton gain, c’est ce qui dépasse la ligne grise.']],
      t: 'Gagne au moins 12 €.', p: ['Ton gain : ce qui dépasse la ligne grise.', 'Un client peut partir sans acheter.'],
      b: ['Belle matinée.', 'Le meilleur prix n’est ni le plus haut, ni le plus bas.'], i: 'Essaie de prévoir pour un prix donné : qui achète, et combien gagnes-tu sur chaque kilo ?' } ] },
  { nom: 'La livraison', lot: 'Orange', dit: 'des oranges', P: [
    { forme: 'droite', panneau: [[0, 4], [10, 19]], texte: ['Livraison : 4 €', '+ 1,50 € par kilo'], gain: 0, cl: [{ k: 2 }, { k: 6 }, { k: 8 }],
      visite: [['etal', 'Ton panneau', 'Maintenant, tu livres à vélo. Le panneau donne ton tarif en mots : à toi de le tracer.']],
      t: 'Trace le tarif du panneau.', p: ['Livraison : 4 €, puis 1,50 € par kilo.', 'Règle le début et la fin de la droite.'],
      b: ['C’est le bon tarif.', 'Avec la livraison, la droite ne part plus de zéro. C’est une fonction affine : 4 € au départ, puis toujours 1,50 € de plus par kilo.'], i: 'Combien paie-t-on pour 0 kg livré ? Et pour 10 kg ? Ces deux prix suffisent pour placer la droite.' },
    { forme: 'droite', tous: 1, gain: 3, cout: [4, 1], cl: [{ k: 1, max: 7 }, { k: 4, max: 10 }, { k: 9, max: 14 }],
      visite: [['cout', 'Chaque trajet coûte', 'Livrer te coûte 4 €, même pour un seul kilo. La ligne grise ne part donc pas de zéro.']],
      t: 'Livre tout le monde.', p: ['Règle le prix de départ et la pente.', 'Vends à tous les clients.', 'Gagne au moins 3 € en tout.'],
      b: ['Livré !', 'Une droite qui part de zéro n’aurait pas marché : pour 1 kg, tu aurais perdu de l’argent.'], i: 'Place les trois clients sur le papier. Ta droite passe sous leurs points, mais au-dessus de la ligne grise.' } ] },
  { nom: 'Les malins', lot: 'Carotte', dit: 'des carottes', P: [
    { forme: 'libre', gain: 22, cout: [0, 1], cl: [{ k: 2, max: 6 }, { k: 4, max: 12 }, { k: 8, max: 14 }, { k: 10, max: 15 }],
      visite: [['papier', 'Une ligne brisée', 'Ton tarif peut maintenant changer de pente. Trace-le, puis déplace les points si besoin.']],
      t: 'Petits paniers, gros paniers.', p: ['Petit panier : le client accepte un kilo cher.', 'Gros panier : non.', 'Gagne au moins 22 €.'],
      b: ['Tout le monde y trouve son compte.', 'Ton tarif monte vite, puis doucement : c’est un tarif dégressif. Les kilos suivants coûtent moins cher que les premiers.'], i: 'Une seule droite ne suffit pas. Cherche à partir de combien de kilos elle doit s’adoucir.' },
    { forme: 'libre', gain: 25, cout: [0, 1], cl: [{ k: 3, max: 6 }, { k: 6, max: 16, malin: 1 }, { k: 2, max: 8 }, { k: 8, max: 20, malin: 1 }],
      visite: [['malin', 'Le malin', 'Il compare tout. S’il paie moins en venant deux fois, il vient deux fois. Et si un plus gros panier coûte moins cher, il le prend.']],
      t: 'Ne te fais pas avoir.', p: ['Un malin vient deux fois si c’est moins cher.', 'Il y a deux malins dans la file.', 'Gagne au moins 25 €.'],
      b: ['Plus malin que les malins !', 'Le prix de 6 kg ne doit pas dépasser deux fois celui de 3 kg. Sinon, il suffit de couper son panier en deux.'], i: 'Baisser un petit prix attire un client, mais il sert aussi aux malins. Compare 6 kg avec deux fois 3 kg.' } ] },
  { nom: 'La concurrence', lot: 'Salade', dit: 'des salades', P: [
    { forme: 'libre', gain: 13, cout: [3, 1], riv: [{ nom: 'Hugo', a: 0, b: 2 }], cl: [{ k: 2 }, { k: 5 }, { k: 7 }, { k: 10 }],
      visite: [['rival', 'Hugo, en face', 'Il vend à 2 € le kilo : c’est la ligne violette. Les clients vont chez le moins cher. À prix égal, ils viennent chez toi.']],
      t: 'Sois moins cher que Hugo.', p: ['Tes frais : 3 € par client, et 1 € par kilo.', 'Tu peux laisser des clients à Hugo.', 'Gagne au moins 13 €.'],
      b: ['Hugo fait la tête.', 'Là où la ligne grise est au-dessus de la sienne, vendre te fait perdre de l’argent. Après le croisement, c’est toi le plus fort.'], i: 'Où la ligne grise croise-t-elle celle de Hugo ? Avant ce point, laisse-lui le client.' },
    { forme: 'libre', gain: 27, cout: [0, 1], riv: [{ nom: 'Hugo', a: 0, b: 3 }, { nom: 'Inès', a: 8, b: 1, cache: 1 }], cl: [{ k: 2 }, { k: 4 }, { k: 6 }, { k: 10 }],
      visite: [['rival', 'Inès arrive', 'Son panneau dit : 8 € de livraison, puis 1 € par kilo. Sa ligne n’est pas sur le papier : à toi de la trouver.']],
      t: 'Bats Hugo et Inès.', p: ['Hugo : 3 € par kilo.', 'Inès : 8 €, puis 1 € par kilo.', 'Gagne au moins 27 €.'],
      b: ['Tu as toute la place !', 'Hugo est le moins cher pour les petits paniers, Inès pour les gros. Ton tarif suit l’un, puis l’autre.'], i: 'Calcule le prix d’Inès pour 2, 4, 6 et 10 kg. Pour chaque panier, qui est le moins cher ?' } ] },
  { nom: 'Le grand marché', lot: 'Pasteque', dit: 'des pastèques', P: [
    { forme: 'libre', gain: 18, tous: 1, cout: [0, 1], hier: [[1, 5, 1], [2, 8, 0], [3, 8, 1], [4, 11, 0], [5, 11, 1], [6, 14, 0], [7, 14, 1], [8, 17, 0], [9, 17, 1], [10, 20, 0]], cl: [{ k: 3, cache: 8.5 }, { k: 6, cache: 13 }, { k: 9, cache: 17.5 }],
      visite: [['papier', 'Les ventes d’hier', 'Aujourd’hui, les clients ne disent pas combien ils peuvent payer. Mais tu as noté hier les prix acceptés, en vert, et refusés, en rouge.']],
      t: 'Devine ce qu’ils acceptent.', p: ['Hier : en vert, accepté ; en rouge, refusé.', 'Vends à tous les clients.', 'Gagne au moins 18 €.'],
      b: ['Tu les connais bien.', 'Tu as tracé la limite entre les prix acceptés et les prix refusés. Les commerçants font exactement cela avec leurs données.'], i: 'Ta courbe doit passer entre les points verts et les points rouges.' },
    { forme: 'libre', gain: 24, cout: [1, 1], riv: [{ nom: 'Hugo', a: 2, b: 2 }], cl: [{ k: 2, max: 9 }, { k: 4, max: 7 }, { k: 6, max: 16, malin: 1 }, { k: 8, max: 15 }, { k: 10, malin: 1 }],
      visite: [['clients', 'Le dernier jour', 'Hugo, des malins, des petits budgets : tout le monde est là.']],
      t: 'Le grand marché.', p: ['Hugo : 2 €, puis 2 € par kilo.', 'Tes frais : 1 € par panier, et 1 € par kilo.', 'Gagne au moins 24 €.'],
      b: ['Meilleur étal du marché !', 'Une seule courbe a répondu à tout le monde à la fois. C’est toute la force d’une fonction : un nombre de kilos, un prix.'], i: 'Place d’abord le prix le plus haut possible pour chaque panier. Ensuite, vérifie ce que feraient les malins.' } ] },
];
export function auHasard() {
  const de = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = L => L[de(0, L.length - 1)];
  for (let n = 0; n < 60; n++) {
    const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - .5).slice(0, 4).sort((a, b) => a - b), cf = un([0, 0, 1, 2]), riv = Math.random() < .5 ? [{ nom: 'Hugo', a: de(0, 5), b: un([1.5, 2]) }] : null, a = de(1, 5), b = un([1, 1.3, 1.6]);
    const N = { forme: 'libre', cout: [cf, 1], riv, cl: ks.map(k => ({ k, max: Math.max(2, Math.min(20, Math.round(a + b * k + de(-2, 3)))), malin: k > 3 && Math.random() < .35 ? 1 : 0 })) };
    const B = meilleur(N), D = meilleur(N, 'droite'); N.gain = Math.floor(B.total * .92); if (B.total < 8 || N.gain <= D.total) continue;
    N.sol = B.C; N.hasard = 1; N.t = `Gagne au moins ${N.gain} €.`; N.p = [cf ? `Tes frais : ${cf} € par panier, et 1 € par kilo.` : 'Chaque kilo t’a coûté 1 €.', ...(riv ? [`Hugo : ${riv[0].a ? riv[0].a + ' €, puis ' : ''}${riv[0].b === 2 ? '2' : '1,50'} € par kilo.`] : []), 'Un client peut partir sans acheter.']; N.b = ['Bonne journée !', 'Ce marché-là n’existait pas avant toi. Le prochain sera différent.']; N.i = 'Place d’abord les clients sur le papier, puis cherche ceux qui rapportent vraiment.'; return N;
  }
  return null;
}
