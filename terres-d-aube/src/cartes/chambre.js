// Chambre du joueur
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'chambre', w: 10, h: 8, music: 'village',
  wall: [0, 0], floorRow: 2, floorCol: 20,
  terrain: [
    '##########',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '##########',
  ],
  warps: {
    '8,1': { map: 'maison', x: 7, y: 1, dir: 'left' },
  },
  objs: [
    { x: 1, y: 2, h: 2, img: 'bed', sx: 12, sy: 3, t: 'Ton lit est encore tout chaud.' },
    { x: 3, y: 1, h: 2, img: 'el', sx: 3, sy: 7, t: 'Tes BD préférées, rangées avec soin.' },
    { x: 5, y: 1, w: 2, h: 2, img: 'el', sx: 6, sy: 7, t: 'Ta console est posée sur la commode. Tu y as passé tout ton week-end !' },
    { x: 1, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante verte. Tu penses à l\'arroser... demain.' },
    { x: 8, y: 1, img: 'el', sx: 6, sy: 11, solid: false },
    { x: 4, y: 1, h: 2, img: null, t: '' },   // le miroir (dessin et choix de l'allure : src/apparence.js)
  ],
});
