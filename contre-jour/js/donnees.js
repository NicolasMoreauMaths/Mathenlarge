// Fiches des combattants. Durées en images (60 par seconde), distances en mètres.
// t : [début, impact, fin] en secondes dans l'animation d'origine ; d/a/r : préparation, actif, récupération.
// zone : hauteur touchée ; type : haut (passe au-dessus d'un accroupi), moyen, bas (garde accroupie), saute (garde debout).

const communs = {
  aP: { anim: 'kick-front', t: [.2, .4, .7], d: 5, a: 6, r: 8, portee: 1.05, zone: [-.4, 1.2], deg: 40, etour: 18, garde: 11, recul: 2, type: 'saute', air: 1, force: 1, membre: 'leftFoot', suite: ['aK', 'aH'] },
  aK: { anim: 'kick-side', t: [.2, .43, .8], d: 7, a: 7, r: 10, portee: 1.2, zone: [-.4, 1.2], deg: 55, etour: 21, garde: 13, recul: 2.6, type: 'saute', air: 1, force: 2, membre: 'rightFoot', suite: ['aH'] },
  aH: { anim: 'kick-spin', t: [.38, .63, 1.05], d: 10, a: 6, r: 14, portee: 1.4, zone: [-.5, 1.3], deg: 80, etour: 25, garde: 15, recul: 5, lance: [5.5, 1.5], chute: 1, type: 'saute', air: 1, force: 3, membre: 'leftFoot', suite: [] },
  proj: { anim: 'overhandthrow', t: [.12, .4, 1.0], d: 6, a: 3, r: 24, portee: .95, zone: [0, 1.6], deg: 110, etour: 30, lance: [6, 5], type: 'saisie', force: 3, membre: 'rightHand', suite: [] },
};

export const COMBATTANTS = {
  kael: {
    nom: 'Kael', titre: 'La Braise', fichier: 'kael', couleur: 0xff7a2a, couleur2: 0xffd27a, css: '#ff7a2a', style: 'Pression au corps à corps',
    marche: 2.9, recule: 2.3, dash: 7.6, pv: 1000,
    coups: {
      P: { anim: 'fighting-right-jab', t: [.12, .33, .66], d: 5, a: 3, r: 8, portee: 1.05, zone: [1.15, 1.6], deg: 28, etour: 15, garde: 10, recul: 1.6, avance: 1.2, type: 'haut', force: 1, membre: 'rightHand', suite: ['P2', 'K', 'H', 'bK', 'bH'], sp: 1 },
      P2: { anim: 'punch-cross', t: [.2, .43, .85], d: 6, a: 3, r: 11, portee: 1.1, zone: [1.0, 1.6], deg: 36, etour: 17, garde: 12, recul: 1.8, avance: 2.6, type: 'haut', force: 1, membre: 'rightHand', suite: ['P3', 'K', 'H', 'bK', 'bH'], sp: 1 },
      P3: { anim: 'melee-hook', t: [.06, .3, .46], d: 9, a: 4, r: 18, portee: 1.4, zone: [.6, 1.4], deg: 62, etour: 24, garde: 15, recul: 5.5, avance: 3.4, type: 'moyen', force: 3, membre: 'rightHand', suite: [], sp: 1 },
      K: { anim: 'kick-side', t: [.14, .43, .95], d: 8, a: 4, r: 13, portee: 1.35, zone: [.8, 1.4], deg: 52, etour: 19, garde: 13, recul: 3, avance: 1.6, type: 'moyen', force: 2, membre: 'rightFoot', suite: ['K2', 'H', 'bH'], sp: 1 },
      K2: { anim: 'kick-roundhouse', t: [.18, .43, .95], d: 10, a: 4, r: 17, portee: 1.55, zone: [1.0, 1.7], deg: 66, etour: 23, garde: 14, recul: 4, avance: 2.4, type: 'moyen', force: 2, membre: 'leftFoot', suite: ['H'], sp: 1 },
      H: { anim: 'kick-spin', t: [.2, .63, 1.3], d: 15, a: 5, r: 21, portee: 1.75, zone: [.9, 1.8], deg: 98, etour: 28, garde: 18, recul: 6, avance: 2.6, lance: [7, 3.2], type: 'moyen', force: 3, membre: 'leftFoot', suite: [], sp: 1 },
      bK: { anim: 'slide-start', t: [.12, .42, .75], d: 9, a: 6, r: 19, portee: 1.3, zone: [0, .5], deg: 50, etour: 26, garde: 13, recul: 3, avance: 3.4, lance: [1.6, 2.6], type: 'bas', force: 2, membre: 'rightFoot', suite: [], sp: 1, bas: 1 },
      bH: { anim: 'power-burst', t: [.62, 1.0, 1.75], d: 9, a: 5, r: 25, portee: 1.05, zone: [.5, 2.4], deg: 72, etour: 40, garde: 15, recul: 1.2, avance: 2.4, lance: [1.1, 8.2], type: 'moyen', force: 3, membre: 'rightHand', suite: ['saut'], sp: 1, bas: 1 },
      S: { nom: 'Boulet de braise', anim: 'overhandthrow', t: [.1, .4, 1.05], d: 15, a: 2, r: 23, tir: { v: 7.2, deg: 62, r: .3, y: 1.05, vie: 95 }, etour: 21, garde: 15, recul: 3.4, type: 'moyen', force: 2, suite: [], special: 1 },
      aS: { nom: 'Percée ardente', anim: 'melee-hook', t: [.02, .3, .46], d: 12, a: 9, r: 20, portee: 1.35, zone: [.4, 1.5], deg: 105, etour: 30, garde: 17, recul: 5, avance: 8.6, tout: 1, lance: [6.4, 4.4], type: 'moyen', force: 3, membre: 'rightHand', suite: [], special: 1 },
      bS: { nom: 'Éruption', anim: 'attack-ground-pound', t: [.3, .62, 1.5], d: 17, a: 8, r: 24, portee: 2.3, zone: [0, 1.5], deg: 92, etour: 34, garde: 18, recul: 3, lance: [.8, 7.4], type: 'bas', force: 3, sol: 1, membre: 'rightHand', suite: [], special: 1 },
      X: { nom: 'Embrasement', anim: 'melee-hook', t: [.0, .3, .46], d: 8, a: 12, r: 30, portee: 1.5, zone: [.2, 1.8], deg: 40, etour: 60, garde: 24, recul: 6, avance: 11, tout: 1, type: 'moyen', force: 3, membre: 'rightHand', suite: [], ultime: 1, inv: 10,
        rafale: [['fighting-right-jab', .16, .33, 10, 26], ['fighting-left-jab', .28, .43, 9, 26], ['kick-side', .22, .43, 11, 32], ['fighting-right-jab', .16, .33, 9, 26], ['kick-roundhouse', .22, .43, 12, 38], ['power-burst', .66, 1.0, 14, 40], ['kick-spin', .3, .63, 20, 110]] },
    },
  },
  nyx: {
    nom: 'Nyx', titre: 'L’Orage', fichier: 'nyx', couleur: 0x8a6bff, couleur2: 0x9fe8ff, css: '#8f7bff', style: 'Distance et esquive',
    marche: 3.1, recule: 2.7, dash: 8.4, pv: 940,
    coups: {
      P: { anim: 'punch-jab', t: [.08, .27, .6], d: 4, a: 3, r: 9, portee: 1.0, zone: [1.15, 1.65], deg: 25, etour: 15, garde: 10, recul: 1.5, avance: 1.2, type: 'haut', force: 1, membre: 'leftHand', suite: ['P2', 'K', 'H', 'bK', 'bH'], sp: 1 },
      P2: { anim: 'punch-cross', t: [.2, .43, .85], d: 6, a: 3, r: 11, portee: 1.1, zone: [1.0, 1.6], deg: 32, etour: 17, garde: 12, recul: 1.8, avance: 2.6, type: 'haut', force: 1, membre: 'rightHand', suite: ['P3', 'K', 'H', 'bK', 'bH'], sp: 1 },
      P3: { anim: 'kick-front', t: [.16, .4, .85], d: 9, a: 4, r: 17, portee: 1.45, zone: [.8, 1.8], deg: 58, etour: 23, garde: 15, recul: 5.8, avance: 3, type: 'moyen', force: 3, membre: 'leftFoot', suite: [], sp: 1 },
      K: { anim: 'kick-front', t: [.14, .4, .9], d: 8, a: 4, r: 13, portee: 1.4, zone: [.8, 1.7], deg: 48, etour: 19, garde: 13, recul: 3, avance: 1.8, type: 'moyen', force: 2, membre: 'leftFoot', suite: ['K2', 'H', 'bH'], sp: 1 },
      K2: { anim: 'kick-side', t: [.16, .43, .9], d: 9, a: 4, r: 16, portee: 1.35, zone: [.8, 1.5], deg: 60, etour: 22, garde: 14, recul: 4, avance: 2.8, type: 'moyen', force: 2, membre: 'rightFoot', suite: ['H'], sp: 1 },
      H: { anim: 'spear-thrust', t: [.12, .47, 1.0], d: 14, a: 6, r: 20, portee: 1.7, zone: [.7, 1.6], deg: 90, etour: 28, garde: 18, recul: 6.4, avance: 3, lance: [7.4, 3], type: 'moyen', force: 3, membre: 'leftHand', suite: [], sp: 1 },
      bK: { anim: 'slide-start', t: [.12, .42, .75], d: 8, a: 6, r: 19, portee: 1.25, zone: [0, .5], deg: 46, etour: 26, garde: 13, recul: 3, avance: 4, lance: [1.6, 2.6], type: 'bas', force: 2, membre: 'rightFoot', suite: [], sp: 1, bas: 1 },
      bH: { anim: 'kick-roundhouse', t: [.14, .43, 1.05], d: 10, a: 5, r: 24, portee: 1.45, zone: [.7, 2.3], deg: 66, etour: 40, garde: 15, recul: 1.2, avance: 1.6, lance: [1.2, 8.3], type: 'moyen', force: 3, membre: 'leftFoot', suite: ['saut'], sp: 1, bas: 1 },
      S: { nom: 'Arc voltaïque', anim: 'spell-simple-shoot', t: [.0, .3, .56], d: 12, a: 2, r: 22, tir: { v: 9.6, deg: 52, r: .25, y: 1.2, vie: 80 }, etour: 20, garde: 14, recul: 3, type: 'moyen', force: 2, suite: [], special: 1 },
      aS: { nom: 'Traversée', anim: 'sword-dash-rm', t: [.1, .42, 1.2], d: 11, a: 9, r: 21, portee: 1.0, zone: [.2, 1.6], deg: 92, etour: 32, garde: 16, recul: 1.5, avance: 15, passe: 1, lance: [-1.5, 5.6], type: 'moyen', force: 3, membre: 'rightHand', suite: [], special: 1 },
      bS: { nom: 'Lune renversée', anim: 'backflip', t: [.42, .67, 1.62], d: 6, a: 9, r: 32, portee: 1.3, zone: [.4, 2.9], deg: 96, etour: 34, garde: 17, recul: 3, lance: [2, 7.6], type: 'moyen', force: 3, membre: 'rightFoot', suite: [], special: 1, inv: 9 },
      X: { nom: 'Ciel fendu', anim: 'sword-dash-rm', t: [.1, .42, 1.2], d: 7, a: 13, r: 32, portee: 1.4, zone: [.1, 1.8], deg: 40, etour: 60, garde: 24, recul: 6, avance: 11, tout: 1, type: 'moyen', force: 3, membre: 'rightHand', suite: [], ultime: 1, inv: 10,
        rafale: [['punch-jab', .12, .27, 9, 24], ['punch-cross', .28, .43, 10, 26], ['kick-front', .2, .4, 11, 32], ['kick-side', .22, .43, 11, 32], ['kick-roundhouse', .22, .43, 12, 36], ['backflip', .45, .67, 16, 44], ['spear-thrust', .18, .47, 20, 110]] },
    },
  },
};
// Membre qui frappe dans chaque animation des ultimes.
export const MEMBRES = { 'fighting-right-jab': 'rightHand', 'fighting-left-jab': 'leftHand', 'punch-jab': 'leftHand', 'punch-cross': 'rightHand', 'kick-side': 'rightFoot', 'kick-front': 'leftFoot', 'kick-roundhouse': 'leftFoot', 'kick-spin': 'leftFoot', 'power-burst': 'rightHand', backflip: 'rightFoot', 'spear-thrust': 'leftHand' };
for (const c of Object.values(COMBATTANTS)) c.coups = { ...communs, ...c.coups };

export const ANIMS = ['fighting-idle', 'walk', 'run-anime', 'dodge-back', 'crouch-idle', 'ninjajump-start', 'ninjajump-land', 'defend',
  'hit-chest', 'hit-head', 'hit-knockback', 'laytoidle', 'dizzy', 'victory-fist-pump', 'idle-foldarms', 'power-up', 'levitate-idle'];
for (const c of Object.values(COMBATTANTS)) for (const m of Object.values(c.coups)) {
  if (!ANIMS.includes(m.anim)) ANIMS.push(m.anim);
  for (const r of m.rafale || []) if (!ANIMS.includes(r[0])) ANIMS.push(r[0]);
}
