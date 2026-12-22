// Maison de Rosalie, la maraîchère (Halle-Grain)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'maison_hg', w: 10, h: 8, music: 'town',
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
    '4,7': { map: 'halle', x: 5, y: 23, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, img: 'el', sx: 12, sy: 0, t: 'Une grosse marmite de soupe aux légumes mijote doucement.' },
    { x: 2, y: 1, h: 2, img: 'el', sx: 1, sy: 7, t: 'Des bocaux de graines, de confitures et de cornichons.' },
    { x: 7, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des carnets de comptes, bien tenus : « Recettes du marché, semaine après semaine ».' },
    { x: 3, y: 4, w: 3, img: 'el', sx: 2, sy: 10, t: 'La table est mise pour deux. Ça sent bon le poireau.' },
    { x: 8, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Un pied de tomates en pot, plein de fruits.' },
  ],
});
