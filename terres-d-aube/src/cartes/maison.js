// Maison du joueur (rez-de-chaussée)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'maison', w: 10, h: 8, music: 'village',
  wall: [0, 0], floorRow: 2, floorCol: 20,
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
    '4,7': { map: 'village', x: 7, y: 8, dir: 'down' },
    '8,1': { map: 'chambre', x: 7, y: 1, dir: 'left' },
  },
  objs: [
    { x: 1, y: 1, h: 2, img: 'el', sx: 3, sy: 7, t: 'Des livres de cuisine... et un vieux guide des Familiers.' },
    { x: 2, y: 1, h: 2, img: 'el', sx: 1, sy: 7, t: 'Le tiroir à couverts.' },
    { x: 4, y: 1, img: 'el', sx: 12, sy: 0, t: 'Le four. Ça sent bon le chocolat chaud.' },
    { x: 3, y: 4, w: 3, img: 'el', sx: 2, sy: 10, t: 'Le petit-déjeuner est servi. Miam !' },
    { x: 8, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante verte en pleine forme.' },
    { x: 8, y: 1, img: 'el', sx: 6, sy: 11, solid: false },
  ],
});
