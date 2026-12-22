// Maison de Malo
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'malo', w: 10, h: 8, music: 'village',
  wall: [5, 0], floorRow: 2, floorCol: 20,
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
    '4,7': { map: 'village', x: 22, y: 8, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Les BD de Malo, toutes cornées.' },
    { x: 8, y: 2, h: 2, img: 'bed', sx: 5, sy: 3, t: 'Le lit de Malo n\'est même pas fait.' },
    { x: 3, y: 4, img: 'el', sx: 3, sy: 9, t: 'Un plateau de jeu de société, encore installé.' },
    { x: 8, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante un peu oubliée.' },
  ],
});
