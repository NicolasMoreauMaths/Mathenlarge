// Fiches des combattants. Durées en images (60 par seconde), distances en mètres.
// d/a/r : préparation, actif, récupération. zone : hauteur touchée.
// type : haut (passe au-dessus d'un accroupi), moyen, bas (garde accroupie), saute (garde debout).
// suite : ce que chaque bouton enchaîne quand le coup touche. reac : façon dont l'adversaire encaisse.
// Animation : captures CMU -> t = [début, armé, fin] autour de l'impact ; Mesh2Motion -> t = [début, armé, impact, fin].

// Instant de l'impact dans chaque capture de mouvement (assets/anim/capture.json).
export const IMPACT = { jab: .3, direct: .45, crochet: .4, uppercut: .4, fente: .45, oizuki: .5, mawashi_d: .5, mawashi_g: .55, yoko_d: .5, yoko_g: .5, haut: .4, front: .4, front_haut: .45, saute: .4, tornade: .75, papillon: .5, roue: .45, bas_poing: .4, direct2: .35, jab2: .35, paume: .4 };
export const CAPTURES = ['k_garde', 'n_garde', 'vol', ...Object.keys(IMPACT)];
// Membre qui frappe dans chaque animation.
export const MEMBRES = { jab: 'leftHand', direct: 'rightHand', crochet: 'rightHand', uppercut: 'rightHand', fente: 'rightHand', oizuki: 'rightHand', mawashi_d: 'rightFoot', mawashi_g: 'leftFoot', yoko_d: 'rightFoot', yoko_g: 'leftFoot', haut: 'rightFoot', front: 'rightFoot', front_haut: 'rightFoot', saute: 'rightFoot', tornade: 'leftFoot', papillon: 'leftFoot', roue: 'rightFoot', bas_poing: 'rightHand', direct2: 'rightHand', jab2: 'leftHand', paume: 'rightHand',
  'slide-start': 'rightFoot', overhandthrow: 'rightHand', 'attack-ground-pound': 'rightHand', backflip: 'rightFoot' };

const L1 = { P: 'P2', K: 'K', H: 'H', bK: 'bK', bH: 'bH' }, L2 = { P: 'P3', K: 'K', H: 'H', bK: 'bK', bH: 'bH' }, L3 = { P: 'P4', K: 'K2', H: 'H', bK: 'bK', bH: 'bH' };
const M1 = { P: 'P3', K: 'K2', H: 'H', bK: 'bK', bH: 'bH' }, M2 = { P: 'P4', K: 'bH', H: 'H', bH: 'bH' };
const air = (anim, o) => ({ anim, a: 6, air: 1, type: 'saute', zone: [-.5, 1.4], t: [.3, .13, .3], ...o });

export const COMBATTANTS = {
  kael: {
    nom: 'Kael', titre: 'La Braise', fichier: 'kael', garde: 'k_garde', couleur: 0xff7a2a, couleur2: 0xffd27a, css: '#ff7a2a', style: 'Boxe et karaté, au corps à corps',
    marche: 3.0, recule: 2.4, dash: 8.2, pv: 1000,
    coups: {
      P: { anim: 'jab', t: [.2, .1, .25], d: 4, a: 3, r: 8, portee: 1.15, zone: [1.1, 1.6], deg: 28, etour: 17, garde: 10, recul: 1.6, avance: 2.4, type: 'haut', force: 1, reac: 'tete', suite: L1, sp: 1 },
      P2: { anim: 'direct', t: [.3, .15, .3], d: 6, a: 3, r: 11, portee: 1.3, zone: [1.0, 1.6], deg: 34, etour: 19, garde: 12, recul: 1.8, avance: 3, type: 'haut', force: 1, reac: 'tete', suite: L2, sp: 1 },
      P3: { anim: 'crochet', t: [.36, .17, .4], d: 9, a: 3, r: 14, portee: 1.25, zone: [.6, 1.4], deg: 46, etour: 22, garde: 14, recul: 2, avance: 3.2, type: 'moyen', force: 2, reac: 'vrille', suite: L3, sp: 1 },
      P4: { anim: 'mawashi_d', t: [.4, .16, .46], d: 12, a: 4, r: 20, portee: 1.6, zone: [.8, 1.7], deg: 72, etour: 26, garde: 17, recul: 5, avance: 3, lance: [9.4, 3.8], type: 'moyen', force: 3, suite: { P: 'aS' }, sp: 1 },
      K: { anim: 'yoko_d', t: [.36, .15, .42], d: 8, a: 4, r: 14, portee: 1.6, zone: [.7, 1.4], deg: 46, etour: 21, garde: 13, recul: 2.2, avance: 2.6, type: 'moyen', force: 2, reac: 'tete', suite: M1, sp: 1 },
      K2: { anim: 'mawashi_g', t: [.4, .16, .44], d: 10, a: 4, r: 17, portee: 1.6, zone: [1.0, 1.7], deg: 56, etour: 28, garde: 14, recul: 1.8, avance: 3, type: 'moyen', force: 2, reac: 'vrille', suite: M2, sp: 1 },
      H: { anim: 'fente', t: [.42, .2, .45], d: 13, a: 4, r: 20, portee: 1.75, zone: [.7, 1.6], deg: 88, etour: 32, garde: 18, recul: 3.6, avance: 4.4, type: 'moyen', force: 3, reac: 'vrille', suite: { H: 'H2', bH: 'bH' }, sp: 1 },
      H2: { anim: 'oizuki', t: [.42, .2, .4], d: 14, a: 5, r: 24, portee: 1.8, zone: [.7, 1.7], deg: 96, etour: 32, garde: 19, recul: 7, avance: 6, lance: [10, 4], type: 'moyen', force: 3, suite: {}, sp: 1 },
      bK: { anim: 'slide-start', t: [.1, .2, .42, .75], d: 9, a: 6, r: 19, portee: 1.35, zone: [0, .5], deg: 50, etour: 26, garde: 13, recul: 3, avance: 4, lance: [1.6, 3.2], type: 'bas', force: 2, suite: { bH: 'bH' }, sp: 1, bas: 1 },
      bH: { anim: 'uppercut', t: [.38, .2, .45], d: 9, a: 5, r: 24, portee: 1.3, zone: [.5, 2.4], deg: 70, etour: 40, garde: 15, recul: 1.2, avance: 3, lance: [.9, 9.2], type: 'moyen', force: 3, suite: { P: 'saut', K: 'saut', H: 'saut' }, sp: 1, bas: 1 },
      aP: air('front', { d: 5, r: 10, portee: 1.2, deg: 34, etour: 18, garde: 11, recul: 2, force: 1, reac: 'tete', suite: { P: 'aK', K: 'aK', H: 'aH' } }),
      aK: air('yoko_g', { d: 6, r: 12, portee: 1.45, deg: 44, etour: 21, garde: 13, recul: 2.6, force: 2, reac: 'ventre', suite: { P: 'aK2', K: 'aK2', H: 'aH' } }),
      aK2: air('mawashi_g', { d: 7, r: 12, portee: 1.5, deg: 48, etour: 21, garde: 13, recul: 2.6, force: 2, reac: 'tete', suite: { P: 'aH', K: 'aH', H: 'aH' } }),
      aH: air('tornade', { t: [.3, .12, .42], d: 10, r: 18, portee: 1.55, zone: [-.6, 1.7], deg: 84, etour: 25, garde: 16, recul: 5, lance: [5, 2], chute: 1, force: 3, suite: {} }),
      S: { nom: 'Boulet de braise', anim: 'paume', t: [.36, .16, .4], d: 14, a: 2, r: 22, tir: { v: 7.6, deg: 62, r: .3, y: 1.1, vie: 95 }, etour: 23, garde: 15, recul: 3.4, type: 'moyen', force: 2, reac: 'ventre', suite: {}, special: 1 },
      aS: { nom: 'Percée ardente', anim: 'saute', t: [.34, .16, .36], d: 12, a: 9, r: 20, portee: 1.5, zone: [.4, 1.8], deg: 105, etour: 30, garde: 17, recul: 5, avance: 10, tout: 1, lance: [9, 4.6], type: 'moyen', force: 3, suite: {}, special: 1 },
      bS: { nom: 'Éruption', anim: 'attack-ground-pound', t: [.25, .45, .62, 1.5], d: 16, a: 8, r: 24, portee: 2.3, zone: [0, 1.5], deg: 92, etour: 34, garde: 18, recul: 3, lance: [.8, 8], type: 'bas', force: 3, sol: 1, suite: {}, special: 1 },
      X: { nom: 'Embrasement', anim: 'fente', t: [.42, .2, .45], d: 8, a: 12, r: 30, portee: 1.6, zone: [.2, 1.8], deg: 40, etour: 60, garde: 24, recul: 6, avance: 12, tout: 1, type: 'moyen', force: 3, suite: {}, ultime: 1, inv: 10,
        rafale: [['jab', 7, 22], ['direct', 8, 24], ['crochet', 9, 28], ['yoko_d', 10, 32], ['mawashi_g', 11, 34], ['mawashi_d', 12, 38], ['uppercut', 14, 42], ['oizuki', 24, 110]] },
    },
  },
  nyx: {
    nom: 'Nyx', titre: 'L’Orage', fichier: 'nyx', garde: 'n_garde', couleur: 0x8a6bff, couleur2: 0x9fe8ff, css: '#8f7bff', style: 'Coups de pied et acrobaties',
    marche: 3.2, recule: 2.8, dash: 9, pv: 940,
    coups: {
      P: { anim: 'jab2', t: [.2, .1, .25], d: 4, a: 3, r: 8, portee: 1.1, zone: [1.1, 1.65], deg: 26, etour: 17, garde: 10, recul: 1.5, avance: 2.4, type: 'haut', force: 1, reac: 'tete', suite: L1, sp: 1 },
      P2: { anim: 'direct2', t: [.26, .12, .3], d: 6, a: 3, r: 11, portee: 1.2, zone: [1.0, 1.6], deg: 32, etour: 19, garde: 12, recul: 1.8, avance: 3, type: 'haut', force: 1, reac: 'tete', suite: L2, sp: 1 },
      P3: { anim: 'front', t: [.32, .14, .36], d: 8, a: 4, r: 14, portee: 1.5, zone: [.7, 1.4], deg: 44, etour: 22, garde: 14, recul: 2, avance: 3, type: 'moyen', force: 2, reac: 'ventre', suite: L3, sp: 1 },
      P4: { anim: 'tornade', t: [.42, .15, .5], d: 14, a: 5, r: 21, portee: 1.6, zone: [.8, 2], deg: 74, etour: 26, garde: 17, recul: 5, avance: 3.4, lance: [9.4, 3.8], type: 'moyen', force: 3, suite: { P: 'aS' }, sp: 1 },
      K: { anim: 'front_haut', t: [.36, .15, .4], d: 8, a: 4, r: 14, portee: 1.55, zone: [.8, 1.7], deg: 44, etour: 21, garde: 13, recul: 2.2, avance: 2.6, type: 'moyen', force: 2, reac: 'tete', suite: M1, sp: 1 },
      K2: { anim: 'mawashi_g', t: [.4, .16, .44], d: 10, a: 4, r: 16, portee: 1.55, zone: [.9, 1.7], deg: 54, etour: 28, garde: 14, recul: 1.8, avance: 3, type: 'moyen', force: 2, reac: 'vrille', suite: M2, sp: 1 },
      H: { anim: 'yoko_g', t: [.4, .16, .44], d: 12, a: 5, r: 20, portee: 1.8, zone: [.7, 1.6], deg: 84, etour: 32, garde: 18, recul: 3.6, avance: 4, type: 'moyen', force: 3, reac: 'vrille', suite: { H: 'H2', bH: 'bH' }, sp: 1 },
      H2: { anim: 'papillon', t: [.46, .18, .46], d: 16, a: 6, r: 24, portee: 1.7, zone: [.6, 1.9], deg: 94, etour: 32, garde: 19, recul: 7, avance: 5.4, lance: [10, 4], type: 'moyen', force: 3, suite: {}, sp: 1 },
      bK: { anim: 'slide-start', t: [.1, .2, .42, .75], d: 8, a: 6, r: 19, portee: 1.3, zone: [0, .5], deg: 46, etour: 26, garde: 13, recul: 3, avance: 4.4, lance: [1.6, 3.2], type: 'bas', force: 2, suite: { bH: 'bH' }, sp: 1, bas: 1 },
      bH: { anim: 'haut', t: [.36, .16, .42], d: 9, a: 5, r: 24, portee: 1.4, zone: [.7, 2.5], deg: 66, etour: 40, garde: 15, recul: 1.2, avance: 3, lance: [.9, 9.2], type: 'moyen', force: 3, suite: { P: 'saut', K: 'saut', H: 'saut' }, sp: 1, bas: 1 },
      aP: air('front_haut', { d: 5, r: 10, portee: 1.3, deg: 32, etour: 18, garde: 11, recul: 2, force: 1, reac: 'tete', suite: { P: 'aK', K: 'aK', H: 'aH' } }),
      aK: air('mawashi_d', { d: 6, r: 12, portee: 1.5, deg: 42, etour: 21, garde: 13, recul: 2.6, force: 2, reac: 'ventre', suite: { P: 'aK2', K: 'aK2', H: 'aH' } }),
      aK2: air('yoko_d', { d: 7, r: 12, portee: 1.5, deg: 46, etour: 21, garde: 13, recul: 2.6, force: 2, reac: 'tete', suite: { P: 'aH', K: 'aH', H: 'aH' } }),
      aH: air('papillon', { t: [.34, .14, .4], d: 10, r: 18, portee: 1.5, zone: [-.6, 1.7], deg: 80, etour: 25, garde: 16, recul: 5, lance: [5, 2], chute: 1, force: 3, suite: {} }),
      S: { nom: 'Arc voltaïque', anim: 'bas_poing', t: [.3, .14, .36], d: 12, a: 2, r: 21, tir: { v: 9.8, deg: 52, r: .25, y: 1.1, vie: 80 }, etour: 22, garde: 14, recul: 3, type: 'moyen', force: 2, reac: 'ventre', suite: {}, special: 1 },
      aS: { nom: 'Traversée', anim: 'roue', t: [.36, .16, .5], d: 11, a: 10, r: 20, portee: 1.1, zone: [.2, 1.8], deg: 92, etour: 32, garde: 16, recul: 1.5, avance: 14, passe: 1, lance: [-1.5, 6.4], type: 'moyen', force: 3, suite: {}, special: 1 },
      bS: { nom: 'Lune renversée', anim: 'backflip', t: [.36, .48, .67, 1.62], d: 6, a: 9, r: 32, portee: 1.3, zone: [.4, 2.9], deg: 96, etour: 34, garde: 17, recul: 3, lance: [1.4, 8.4], type: 'moyen', force: 3, suite: {}, special: 1, inv: 9 },
      X: { nom: 'Ciel fendu', anim: 'saute', t: [.34, .16, .36], d: 7, a: 13, r: 32, portee: 1.5, zone: [.1, 1.8], deg: 40, etour: 60, garde: 24, recul: 6, avance: 12, tout: 1, type: 'moyen', force: 3, suite: {}, ultime: 1, inv: 10,
        rafale: [['jab2', 7, 20], ['direct2', 8, 24], ['front', 9, 28], ['front_haut', 10, 32], ['yoko_g', 11, 34], ['mawashi_g', 11, 36], ['haut', 13, 40], ['papillon', 26, 112]] },
    },
  },
};
const proj = { anim: 'overhandthrow', t: [.1, .24, .4, 1.0], d: 6, a: 3, r: 24, portee: 1.05, zone: [0, 1.6], deg: 115, etour: 30, lance: [7, 5.4], type: 'saisie', force: 3, suite: {} };
export const ANIMS = ['walk', 'run-anime', 'dodge-back', 'crouch-idle', 'ninjajump-start', 'ninjajump-land', 'defend', 'fighting-idle',
  'idle-shield-break', 'hit-knockback', 'death-spin-rm', 'death-c', 'tumbling', 'laytoidle', 'dizzy', 'victory-fist-pump', 'idle-foldarms', 'power-up', 'levitate-idle'];
for (const c of Object.values(COMBATTANTS)) {
  c.coups.proj = proj;
  for (const m of Object.values(c.coups)) {
    m.membre = MEMBRES[m.anim]; const i = IMPACT[m.anim];
    if (i !== undefined) m.t = [Math.max(0, i - m.t[0]), i - m.t[1], i, i + m.t[2]]; else if (!ANIMS.includes(m.anim)) ANIMS.push(m.anim);
  }
}
