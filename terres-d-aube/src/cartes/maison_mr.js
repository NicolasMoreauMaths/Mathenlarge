// Maison du vétéran Hector (Montrempart)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'maison_mr', w: 10, h: 8, music: 'fort',
  wall: [5, 0], floorRow: 8, floorCol: 20,
  terrain: [
    '##########',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '####E#####',
  ],
  warps: {
    '4,7': { map: 'montrempart', x: 4, y: 18, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, h: 2, img: 'bed', sx: 12, sy: 3, t: 'Un lit de camp, fait au carré. Une vraie discipline de soldat.' },
    { x: 3, y: 1, w: 2, h: 2, img: 'el', sx: 6, sy: 7, t: 'Une vieille armure, astiquée chaque matin. Sur le plastron, gravé : « Armure 9 ».' },
    { x: 7, y: 1, h: 2, img: 'el', sx: 3, sy: 7, t: 'Des récits de sièges... et un livre de recettes de soupe.' },
    { x: 8, y: 1, h: 2, img: 'el', sx: 4, sy: 7, t: 'Une vitrine de médailles. Chacune porte un nombre : 3, 6, 9, 12...' },
    { x: 4, y: 4, w: 3, img: 'el', sx: 2, sy: 10, t: 'Une carte de la forteresse, couverte de flèches et de chiffres.' },
  ],
});
