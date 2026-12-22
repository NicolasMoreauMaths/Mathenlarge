/* ═══════════════════════════════════════════════════════════════
   cordee-dessins.js — Mathenlarge
   Tous les dessins du jeu « Cordée », tracés en SVG (aucune image) :
     - portrait(id)   : le petit personnage de chaque compagnon ou rival
     - gardien()      : le gardien du refuge
     - icone(nom)     : les pictogrammes de l'interface
     - grimpeur(), decorCordee() : les alpinistes
     - carteParcours(), refuge(), paquetArt() : illustrations
   Style : aplats, formes rondes, visages simples — le même trait partout.
   ═══════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';

  /* ── Couleurs ── */
  function melange(hex, vers, k) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(vers.slice(1), 16);
    function c(d) { var x = (a >> d) & 255, y = (b >> d) & 255; return Math.round(x + (y - x) * k); }
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  }
  function fonce(hex, k) { return melange(hex, '#1a1230', k == null ? 0.25 : k); }
  function clair(hex, k) { return melange(hex, '#ffffff', k == null ? 0.3 : k); }

  var PEAU = { clair: '#f7d6b8', rose: '#f4c9a8', olive: '#e5b88c', hale: '#d39f70', cannelle: '#c48d5c', brun: '#b07a4a', fonce: '#8f5f3a', ebene: '#774b2e' };
  var POIL = { blanc: '#f1ede6', gris: '#bdb7b0', noir: '#2b2333', brun: '#5b3a27', chatain: '#8b5c36', roux: '#b85d2c', poudre: '#e9e5ef', poudrechaud: '#e6d9cf', sel: '#8d8790', cendre: '#a08a74' };
  var ENCRE = '#2b2233';

  /* ════════════ LES PERSONNAGES ════════════
     Chaque compagnon est décrit par quelques traits ; le dessin est assemblé
     à partir de pièces communes (coiffures, barbes, tenues, accessoires). */
  var PERSOS = {
    eratosthene: { peau: 'olive', poil: 'gris', coiffure: 'couronne', barbe: 'courte', tenue: 'toge', teinte: '#e9dcc0', objet: 'crible' },
    goldbach: { peau: 'rose', poil: 'poudre', coiffure: 'perruque', tenue: 'habit', teinte: '#2f7d78' },
    fibonacci: { peau: 'olive', poil: 'chatain', coiffure: 'milong', chapeau: 'chaperon', tenue: 'tunique', teinte: '#3f6b4a' },
    leibniz: { peau: 'rose', poil: 'brun', coiffure: 'grandeperruque', tenue: 'habit', teinte: '#7a4a2a' },
    pythagore: { peau: 'olive', poil: 'blanc', coiffure: 'long', barbe: 'longue', tenue: 'toge', teinte: '#f3ede2', accessoire: 'bandeau' },
    thales: { peau: 'hale', poil: 'sel', coiffure: 'boucles', barbe: 'courte', tenue: 'toge', teinte: '#5b86b8' },
    archimede: { peau: 'olive', poil: 'blanc', coiffure: 'couronne', barbe: 'longue', tenue: 'toge', teinte: '#d98a4e', accessoire: 'laurier' },
    pascal: { peau: 'clair', poil: 'chatain', coiffure: 'long', tenue: 'rabat', teinte: '#34304a' },
    hypatie: { peau: 'olive', poil: 'noir', coiffure: 'chignon', tenue: 'stola', teinte: '#efe6f5', accessoire: 'diademe', femme: true },
    descartes: { peau: 'clair', poil: 'noir', coiffure: 'long', barbe: 'bouc', tenue: 'rabat', teinte: '#26222e' },
    mirzakhani: { peau: 'olive', poil: 'noir', coiffure: 'garconne', tenue: 'pull', teinte: '#3d6fb0', femme: true },
    lagrange: { peau: 'clair', poil: 'poudre', coiffure: 'perruque', tenue: 'habit', teinte: '#2c3f7a', accessoire: 'medaille' },
    euclide: { peau: 'hale', poil: 'blanc', coiffure: 'couronne', barbe: 'longue', tenue: 'toge', teinte: '#b9483a', accessoire: 'bandeau' },
    gauss: { peau: 'rose', poil: 'blanc', coiffure: 'couronne', chapeau: 'calotte', tenue: 'fourrure', teinte: '#2d2a3a' },
    fermat: { peau: 'clair', poil: 'brun', coiffure: 'grandeperruque', barbe: 'moustache', tenue: 'rabat', teinte: '#2b2733' },
    brahmagupta: { peau: 'brun', poil: 'blanc', coiffure: 'aucune', chapeau: 'turban', barbe: 'longue', tenue: 'toge', teinte: '#e39a2c', accessoire: 'tilak', couleurChapeau: '#f6efe2' },
    mersenne: { peau: 'rose', poil: 'gris', coiffure: 'tonsure', barbe: 'courte', tenue: 'bure', teinte: '#7a5a3c' },
    germain: { peau: 'clair', poil: 'chatain', coiffure: 'chignon', tenue: 'empire', teinte: '#7fb8a6', accessoire: 'ruban', femme: true },
    noether: { peau: 'rose', poil: 'brun', coiffure: 'chignonbas', tenue: 'colclaudine', teinte: '#3a3550', accessoire: 'lunettes', femme: true },
    lovelace: { peau: 'clair', poil: 'noir', coiffure: 'macarons', tenue: 'robe', teinte: '#8d4fa8', accessoire: 'diademe', femme: true },
    galois: { peau: 'clair', poil: 'brun', coiffure: 'ebouriffe', tenue: 'redingote', teinte: '#3a4a5e', jeune: true },
    johnson: { peau: 'fonce', poil: 'noir', coiffure: 'boucleshautes', tenue: 'robe60', teinte: '#c9486a', accessoire: 'lunettespapillon', femme: true },
    khwarizmi: { peau: 'hale', poil: 'noir', coiffure: 'aucune', chapeau: 'turban', barbe: 'courte', tenue: 'tunique', teinte: '#2f7a5c', couleurChapeau: '#f3ecdc', joyau: false },
    ramanujan: { peau: 'brun', poil: 'noir', coiffure: 'raie', tenue: 'costume', teinte: '#4a4458' },
    euler: { peau: 'rose', poil: 'gris', coiffure: 'aucune', chapeau: 'foulard', tenue: 'habit', teinte: '#5d7f9e', yeux: 'clin' },
    turing: { peau: 'clair', poil: 'brun', coiffure: 'raie', tenue: 'costume', teinte: '#5a5a4a', cravate: '#a8482f' },
    chatelet: { peau: 'clair', poil: 'poudrechaud', coiffure: 'pouf', tenue: 'robe', teinte: '#3f6fb5', accessoire: 'collierruban', femme: true },

    /* ── Deuxième promotion ── */
    sierpinski: { peau: 'rose', poil: 'gris', coiffure: 'arriere', barbe: 'moustachefine', tenue: 'costume', teinte: '#4a4a5e', noeud: '#9a3344', objet: 'triangle' },
    viete: { peau: 'clair', poil: 'chatain', coiffure: 'degarni', barbe: 'bouc', tenue: 'fraise', teinte: '#2b2733' },
    stevin: { peau: 'rose', poil: 'roux', coiffure: 'cesar', barbe: 'pointe', tenue: 'fraise', teinte: '#3d5a3f' },
    chuquet: { peau: 'clair', poil: 'chatain', coiffure: 'milong', barbe: 'moustache', chapeau: 'beret', couleurChapeau: '#3f5f9a', tenue: 'tunique', teinte: '#7a3040' },
    liuhui: { peau: 'clair', poil: 'noir', coiffure: 'chignonhomme', epingle: true, barbe: 'sage', tenue: 'hanfu', teinte: '#a8452f', col: '#f3e6c8', objet: 'polygone' },
    aryabhata: { peau: 'brun', poil: 'noir', coiffure: 'chignonhomme', lien: '#e8c15a', tenue: 'toge', teinte: '#c9563a', accessoire: 'tilak' },
    tartaglia: { peau: 'olive', poil: 'brun', coiffure: 'tempes', chapeau: 'beret', couleurChapeau: '#26222e', barbe: 'longue', tenue: 'tunique', teinte: '#4a3a5a', objet: 'points' },
    cardan: { peau: 'olive', poil: 'sel', coiffure: 'tempes', chapeau: 'beret', couleurChapeau: '#7a2f3a', barbe: 'courte', tenue: 'fourrure', teinte: '#3a3046', objet: 'des' },
    bernoulli: { peau: 'clair', poil: 'chatain', coiffure: 'longondule', tenue: 'rabat', teinte: '#6a2d3a', objet: 'spirale' },
    kovalevskaia: { peau: 'clair', poil: 'chatain', coiffure: 'boucles', tenue: 'colhaut', teinte: '#3a3550', femme: true, objet: 'toupie' },
    agnesi: { peau: 'clair', poil: 'brun', coiffure: 'chignonbas', accessoire: 'coiffe', tenue: 'robe', teinte: '#6f9a78', femme: true, objet: 'livre' },
    hopper: { peau: 'clair', poil: 'gris', coiffure: 'chignonbas', chapeau: 'casquette', accessoire: 'lunettes', tenue: 'uniforme', teinte: '#1f2a44', cravate: '#141a2c', femme: true, objet: 'bug' },
    peano: { peau: 'olive', poil: 'brun', coiffure: 'degarni', barbe: 'fournie', accessoire: 'lunettes', tenue: 'costume', teinte: '#4f4a3e', cravate: '#26222e' },
    lucas: { peau: 'rose', poil: 'brun', coiffure: 'raie', barbe: 'bouc', tenue: 'redingote', teinte: '#3f4a3a', cravate: '#26222e', objet: 'hanoi' },
    sunzi: { peau: 'clair', poil: 'blanc', coiffure: 'tempes', chapeau: 'guan', barbe: 'sage', tenue: 'hanfu', teinte: '#3f5f7a', col: '#e8dcc0', objet: 'baguettes' },
    legendre: { peau: 'rose', poil: 'blanc', coiffure: 'fou', barbe: 'favoris', tenue: 'redingote', teinte: '#4a3f5e', cravate: '#f7f3ea', regard: 'ronchon', sourcils: 'epais' },
    cantor: { peau: 'rose', poil: 'gris', coiffure: 'degarni', barbe: 'courte', tenue: 'redingote', teinte: '#33303f', cravate: '#26222e', objet: 'infini' },
    napier: { peau: 'clair', poil: 'sel', coiffure: 'tempes', chapeau: 'calotte', barbe: 'longue', tenue: 'fraise', teinte: '#26222e', objet: 'reglettes' },
    diophante: { peau: 'hale', poil: 'noir', coiffure: 'boucles', barbe: 'courte', tenue: 'toge', teinte: '#8a9a52' },
    alkashi: { peau: 'hale', poil: 'noir', coiffure: 'aucune', chapeau: 'turban', couleurChapeau: '#3f7fb5', joyau: '#ffd77a', barbe: 'bouc', tenue: 'tunique', teinte: '#28507a', objet: 'pi' },
    nicomaque: { peau: 'olive', poil: 'chatain', coiffure: 'cesar', tenue: 'toge', teinte: '#8a5aa8' },
    khayyam: { peau: 'hale', poil: 'gris', coiffure: 'aucune', chapeau: 'bonnetpersan', couleurChapeau: '#efe4cc', barbe: 'longue', tenue: 'tunique', teinte: '#2f6a6a' },
    tchebychev: { peau: 'rose', poil: 'blanc', coiffure: 'degarni', barbe: 'fournie', tenue: 'redingote', teinte: '#2f4a3f', cravate: '#26222e', accessoire: 'medaille' },
    mandelbrot: { peau: 'rose', poil: 'blanc', coiffure: 'degarni', accessoire: 'lunettesepaisses', tenue: 'costume', teinte: '#5a6072', cravate: '#7a3d8f', objet: 'fractale' },
    conway: { peau: 'rose', poil: 'sel', coiffure: 'ebouriffe', barbe: 'courte', tenue: 'pull', teinte: '#8a3a4a', objet: 'planeur' },
    erdos: { peau: 'clair', poil: 'gris', coiffure: 'raie', accessoire: 'lunettesepaisses', tenue: 'costume', teinte: '#6a5a48', cravate: '#3a3550', objet: 'tasse' },
    bezout: { peau: 'clair', poil: 'gris', coiffure: 'perruque', tenue: 'habit', teinte: '#7d2f3f' },
    riemann: { peau: 'clair', poil: 'brun', coiffure: 'raiedroite', barbe: 'collier', accessoire: 'lunettes', tenue: 'redingote', teinte: '#2f3550', cravate: '#26222e' },
    hilbert: { peau: 'rose', poil: 'blanc', coiffure: 'tempes', chapeau: 'panama', barbe: 'bouc', accessoire: 'lunettes', tenue: 'costume', teinte: '#a89c80', cravate: '#3a3550' },
    poincare: { peau: 'clair', poil: 'chatain', coiffure: 'arriere', barbe: 'fournie', accessoire: 'pincenez', tenue: 'redingote', teinte: '#2b2733', cravate: '#26222e' },

    /* ── Troisième promotion ── */
    bhaskara: { peau: 'brun', poil: 'noir', coiffure: 'aucune', chapeau: 'turban', couleurChapeau: '#c2453a', joyau: '#ffd77a', barbe: 'moustache', tenue: 'tunique', teinte: '#f0e2c4', accessoire: 'tilak', objet: 'lotus' },
    alkaraji: { peau: 'hale', poil: 'noir', coiffure: 'aucune', chapeau: 'turban', couleurChapeau: '#e6c36a', joyau: '#58d6bd', barbe: 'pointe', tenue: 'tunique', teinte: '#7a3550', objet: 'goutte' },
    dirichlet: { peau: 'clair', poil: 'brun', coiffure: 'milong', barbe: 'collier', accessoire: 'lunettesor', tenue: 'redingote', teinte: '#3d3a52', cravate: '#26222e', objet: 'tiroirs' },
    ahmes: { peau: 'brun', poil: 'noir', coiffure: 'egyptien', tenue: 'ousekh', teinte: '#f3ede2', khol: true, objet: 'papyrus' },
    stifel: { peau: 'rose', poil: 'sel', coiffure: 'cesar', chapeau: 'beret', couleurChapeau: '#4a342a', barbe: 'fournie', tenue: 'bure', teinte: '#2f2b36', objet: 'plusmoins' },
    oresme: { peau: 'clair', poil: 'gris', coiffure: 'tempes', chapeau: 'mitre', tenue: 'chape', teinte: '#6a2f7a', objet: 'graphique' },
    eudoxe: { peau: 'olive', poil: 'noir', coiffure: 'cesar', barbe: 'courte', tenue: 'toge', teinte: '#3f8a8a', objet: 'spheres' },
    zuchongzhi: { peau: 'clair', poil: 'noir', coiffure: 'tempes', chapeau: 'bonnetlettre', barbe: 'bouc', tenue: 'hanfu', teinte: '#3f7a5a', col: '#efe2c2', objet: 'lunesoleil' },
    hardy: { peau: 'clair', poil: 'sel', coiffure: 'raiedroite', tenue: 'pullv', teinte: '#f1ead6', lisere: true, objet: 'cricket' },
    abel: { peau: 'clair', poil: 'chatain', coiffure: 'meche', tenue: 'redingote', teinte: '#2f4f6a', cravate: '#f7f3ea', jeune: true, objet: 'courbe' },
    lame: { peau: 'clair', poil: 'noir', coiffure: 'degarni', barbe: 'favoris', tenue: 'redingote', teinte: '#4a3a3a', cravate: '#26222e', objet: 'superellipse' },
    yanghui: { peau: 'olive', poil: 'noir', coiffure: 'tempes', chapeau: 'futou', barbe: 'moustachefine', tenue: 'hanfu', teinte: '#7a3f6a', col: '#f0e0c0', objet: 'carremagique' },
    recorde: { peau: 'rose', poil: 'brun', coiffure: 'tempes', chapeau: 'bonnettudor', barbe: 'fournie', tenue: 'fourrure', teinte: '#2f3a34', objet: 'egal' },
    kaprekar: { peau: 'brun', poil: 'blanc', coiffure: 'raie', accessoire: 'lunettes', tenue: 'colmao', teinte: '#efe6d2', objet: 'cycle' },
    boole: { peau: 'clair', poil: 'brun', coiffure: 'ebouriffe', barbe: 'collier', tenue: 'redingote', teinte: '#4f3f5a', cravate: '#26222e', objet: 'venn' },
    polya: { peau: 'rose', poil: 'blanc', coiffure: 'tempes', accessoire: 'lunettes', tenue: 'costume', teinte: '#6f5f4a', cravate: '#2f6a5a', objet: 'ampoule' },
    banneker: { peau: 'ebene', poil: 'gris', coiffure: 'cesar', tenue: 'habit', teinte: '#6a5038', objet: 'horloge' },
    rice: { peau: 'clair', poil: 'cendre', coiffure: 'boucleshautes', tenue: 'pull', teinte: '#2f8f8a', femme: true, objet: 'pavage' },
    vaughan: { peau: 'fonce', poil: 'noir', coiffure: 'rouleaux', accessoire: 'lunettes', tenue: 'colclaudine', teinte: '#2f6a5a', femme: true, objet: 'carteperforee' },
    wangzhenyi: { peau: 'clair', poil: 'noir', coiffure: 'chignon', accessoire: 'epingles', tenue: 'hanfu', teinte: '#5f86c9', col: '#f6e9f0', femme: true, jeune: true, objet: 'eclipse' },
    nightingale: { peau: 'clair', poil: 'brun', coiffure: 'chignonbas', chapeau: 'fichu', tenue: 'colhaut', teinte: '#3a4658', femme: true, objet: 'coxcomb' },
    robinson: { peau: 'clair', poil: 'brun', coiffure: 'carre', accessoire: 'grandeslunettes', tenue: 'chemisier', teinte: '#c26a3a', femme: true, objet: 'interrogation' },
    somerville: { peau: 'clair', poil: 'chatain', coiffure: 'anglaises', tenue: 'robe', teinte: '#8a3a4a', femme: true, objet: 'planete' },
    blackwell: { peau: 'fonce', poil: 'sel', coiffure: 'court', tenue: 'costume', teinte: '#2f4468', cravate: '#b8493a', sourire: 'grand', objet: 'histogramme' },
    pacioli: { peau: 'olive', poil: 'brun', coiffure: 'aucune', chapeau: 'capuchon', couleurChapeau: '#8f8678', tenue: 'bure', teinte: '#8f8678', objet: 'polyedre' },
    hamilton: { peau: 'rose', poil: 'chatain', coiffure: 'couronne', tenue: 'redingote', teinte: '#2f5a44', cravate: '#26222e', objet: 'pont' },
    vonneumann: { peau: 'rose', poil: 'brun', coiffure: 'degarni', tenue: 'costume', teinte: '#2f3550', cravate: '#8a3a3a', objet: 'puce' },
    godel: { peau: 'clair', poil: 'noir', coiffure: 'arriere', accessoire: 'lunettes', tenue: 'costume', teinte: '#e4dccb', cravate: '#3a3550', objet: 'incomplet' },
    shannon: { peau: 'clair', poil: 'chatain', coiffure: 'raiedroite', tenue: 'pullv', teinte: '#5f7f9a', cravate: '#a8482f', objet: 'signal' },
    devi: { peau: 'cannelle', poil: 'noir', coiffure: 'chignonbas', accessoire: 'bindi', tenue: 'sari', teinte: '#c2337a', col: '#2f7a6a', sourire: 'grand', femme: true, objet: 'fois' },
    lobatchevski: { peau: 'clair', poil: 'sel', coiffure: 'boucles', tenue: 'officier', teinte: '#2f4a3f', etoile: true, sourcils: 'epais', objet: 'hyperbolique' },
    bourbaki: { peau: 'clair', poil: 'noir', coiffure: 'tempes', chapeau: 'melon', barbe: 'moustache', accessoire: 'loup', tenue: 'costume', teinte: '#3a3550', noeud: '#c9486a', objet: 'vide' },
    chen: { peau: 'olive', poil: 'noir', coiffure: 'raie', accessoire: 'lunettesepaisses', tenue: 'colmao', teinte: '#4a6282', poches: true, objet: 'lampe' },

    /* ── Les rivaux : des savants d'autres disciplines ── */
    galilee: { peau: 'olive', poil: 'sel', coiffure: 'degarni', barbe: 'longue', tenue: 'rabat', teinte: '#26222e', objet: 'lunette', regard: 'defi' },
    torricelli: { peau: 'olive', poil: 'chatain', coiffure: 'milong', barbe: 'bouc', tenue: 'rabat', teinte: '#5a2f3a', objet: 'barometre', regard: 'defi' },
    huygens: { peau: 'clair', poil: 'noir', coiffure: 'grandeperruque', tenue: 'habit', teinte: '#2f5f7a', objet: 'pendule', regard: 'defi' },
    pasteur: { peau: 'rose', poil: 'gris', coiffure: 'tempes', chapeau: 'calotte', barbe: 'courte', tenue: 'redingote', teinte: '#2b2733', cravate: '#26222e', objet: 'fiole', regard: 'defi' },
    tesla: { peau: 'clair', poil: 'noir', coiffure: 'raiemilieu', barbe: 'moustachefine', tenue: 'costume', teinte: '#2b2733', cravate: '#5a5a6a', objet: 'eclair', regard: 'defi' },
    darwin: { peau: 'rose', poil: 'blanc', coiffure: 'couronne', barbe: 'longue', tenue: 'redingote', teinte: '#2b2733', cravate: '#26222e', sourcils: 'epais', objet: 'pinson', regard: 'defi' },
    lavoisier: { peau: 'clair', poil: 'poudre', coiffure: 'perruque', tenue: 'habit', teinte: '#3b3f5a', objet: 'ballon', regard: 'defi' },
    mendeleiev: { peau: 'rose', poil: 'sel', coiffure: 'long', barbe: 'longue', tenue: 'redingote', teinte: '#3a3046', cravate: '#26222e', objet: 'tableau', regard: 'defi' },
    rutherford: { peau: 'rose', poil: 'chatain', coiffure: 'raie', barbe: 'grossemoustache', tenue: 'costume', teinte: '#5a5a66', cravate: '#7a3040', objet: 'atome', regard: 'defi' },
    hubble: { peau: 'clair', poil: 'brun', coiffure: 'raiedroite', accessoire: 'pipe', tenue: 'costume', teinte: '#6a5a44', cravate: '#2f5f4a', objet: 'galaxie', regard: 'defi' },
    franklin: { peau: 'clair', poil: 'noir', coiffure: 'carre', tenue: 'blouse', teinte: '#3f6fb5', accessoire: 'perles', femme: true, objet: 'helice', regard: 'defi' },
    einstein: { peau: 'rose', poil: 'blanc', coiffure: 'fou', barbe: 'grossemoustache', poilBarbe: 'gris', tenue: 'pull', teinte: '#6b6f7a', regard: 'defi' },
    newton: { peau: 'clair', poil: 'blanc', coiffure: 'longondule', tenue: 'habit', teinte: '#6a2d3a', objet: 'pomme', regard: 'defi' },
    curie: { peau: 'clair', poil: 'cendre', coiffure: 'chignonflou', tenue: 'colhaut', teinte: '#26222e', femme: true, objet: 'radium', regard: 'defi' },

    /* ── Nouveaux rivaux ── */
    kepler: { peau: 'clair', poil: 'noir', coiffure: 'boucles', barbe: 'bouc', tenue: 'fraise', teinte: '#26222e', objet: 'orbite', regard: 'defi' },
    meitner: { peau: 'clair', poil: 'sel', coiffure: 'chignonbas', tenue: 'chemisier', teinte: '#33303f', broche: true, femme: true, objet: 'fission', regard: 'defi' },
    wu: { peau: 'clair', poil: 'noir', coiffure: 'pompadour', tenue: 'blouse', teinte: '#7a2f4a', qipao: true, femme: true, objet: 'parite', regard: 'defi' },
    carver: { peau: 'ebene', poil: 'blanc', coiffure: 'degarni', barbe: 'grossemoustache', poilBarbe: 'gris', tenue: 'costume', teinte: '#4a4f44', cravate: '#7a3040', fleur: true, objet: 'arachide', regard: 'defi' },
    chandrasekhar: { peau: 'brun', poil: 'noir', coiffure: 'arriere', tenue: 'costume', teinte: '#3d3d4c', cravate: '#7a3040', objet: 'naineblanche', regard: 'defi' },
    alhazen: { peau: 'hale', poil: 'sel', coiffure: 'aucune', chapeau: 'turbancroise', barbe: 'fournie', tenue: 'caftan', teinte: '#a8552f', objet: 'rayon', regard: 'defi' },
    hodgkin: { peau: 'clair', poil: 'blanc', coiffure: 'boucles', tenue: 'pullv', teinte: '#4f7f9a', femme: true, objet: 'cristal', regard: 'defi' },
    mcclintock: { peau: 'clair', poil: 'brun', coiffure: 'garconne', accessoire: 'lunettes', tenue: 'chemisier', teinte: '#8a7a4a', femme: true, objet: 'mais', regard: 'defi' },
    payne: { peau: 'clair', poil: 'chatain', coiffure: 'crans', tenue: 'pull', teinte: '#2f3f6a', accessoire: 'perles', femme: true, objet: 'spectre', regard: 'defi' },
    boyle: { peau: 'clair', poil: 'cendre', coiffure: 'grandeperruque', tenue: 'rabat', teinte: '#6a4a2a', objet: 'clocheverre', regard: 'defi' },
    maathai: { peau: 'ebene', poil: 'noir', coiffure: 'aucune', chapeau: 'gele', accessoire: 'creoles', tenue: 'kitenge', teinte: '#2f7a4a', sourire: 'grand', femme: true, objet: 'pousse', regard: 'defi' }
  };

  /* Le gardien du refuge (personnage imaginaire) */
  var GARDIEN = { peau: 'rose', poil: 'blanc', coiffure: 'tempes', chapeau: 'bonnet', couleurChapeau: '#b8493a', barbe: 'fournie', tenue: 'pullmontagne', teinte: '#3f6b5a', yeux: 'clin', sourcils: 'epais' };

  /* ── Pièces du visage ── */
  function tete(peau) {
    var o = fonce(peau, 0.16);
    return '<circle cx="28.4" cy="50.5" r="4.3" fill="' + peau + '"/><circle cx="71.6" cy="50.5" r="4.3" fill="' + peau + '"/>' +
      '<path d="M27.6 49.5q1.6 1 1 3.4M72.4 49.5q-1.6 1-1 3.4" fill="none" stroke="' + o + '" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M29 46C29 30.5 38.5 23.5 50 23.5S71 30.5 71 46c0 14.5-8.5 26.5-21 26.5S29 60.500 29 46Z" fill="' + peau + '"/>';
  }
  function cou(peau) {
    return '<path d="M42.500 62h15v15.500c-4.500 3.600-10.500 3.600-15 0Z" fill="' + fonce(peau, 0.14) + '"/>';
  }
  function visage(p, peau, poil) {
    var sourcil = fonce(poil === POIL.blanc || poil === POIL.poudre || poil === POIL.poudrechaud ? POIL.gris : poil, 0.15);
    var s = '';
    // joues
    s += '<ellipse cx="36.200" cy="58" rx="4" ry="2.700" fill="#ff7f6e" opacity=".32"/><ellipse cx="63.800" cy="58" rx="4" ry="2.700" fill="#ff7f6e" opacity=".32"/>';
    // yeux
    if (p.yeux === 'clin') {
      s += '<path d="M38.700 50.800q2.800-2.800 5.600 0" fill="none" stroke="' + ENCRE + '" stroke-width="1.700" stroke-linecap="round"/>';
    } else {
      s += '<ellipse cx="41.500" cy="50.300" rx="2.500" ry="3.100" fill="' + ENCRE + '"/><circle cx="42.400" cy="49" r=".95" fill="#fff"/>';
    }
    s += '<ellipse cx="58.500" cy="50.300" rx="2.500" ry="3.100" fill="' + ENCRE + '"/><circle cx="59.400" cy="49" r=".95" fill="#fff"/>';
    if (p.femme) {
      s += '<path d="M38.300 47.600l-1.500-1.300M61.700 47.600l1.500-1.300" stroke="' + ENCRE + '" stroke-width="1.100" stroke-linecap="round"/>';
    }
    if (p.khol) {   // le trait de khôl des Égyptiens
      s += '<path d="M39.200 51.300l-3.400 1.100M60.800 51.300l3.400 1.100" stroke="' + ENCRE + '" stroke-width="1.200" stroke-linecap="round"/>';
    }
    // sourcils (regard : 'defi' pour les rivaux, 'ronchon' pour Legendre)
    var arc = 'M37.300 44.300q4.200-2.500 8.200-.5M54.500 43.800q4-2 8.200.5';
    if (p.regard === 'defi') arc = 'M37.200 43.200q4.500-1.400 8.400 1.700M62.800 43.200q-4.500-1.400-8.400 1.700';
    if (p.regard === 'ronchon') arc = 'M36.600 41.800q5.200.300 9.200 3.900M63.400 41.800q-5.200.300-9.200 3.900';
    s += '<path d="' + arc + '" fill="none" stroke="' + sourcil + '" stroke-width="' + (p.sourcils === 'epais' ? 2.7 : (p.femme ? 1.2 : 1.7)) + '" stroke-linecap="round"/>';
    // nez
    s += '<path d="M48.300 55.600q1.700 1.700 3.400 0" fill="none" stroke="' + fonce(peau, 0.3) + '" stroke-width="1.300" stroke-linecap="round"/>';
    return s;
  }
  function bouche(p) {
    var trait = p.femme ? '#b5475a' : '#7d3b33';
    if (!p.femme && (p.peau === 'fonce' || p.peau === 'ebene')) trait = '#552320';
    if (p.sourire === 'grand') return '<path d="M43.800 60.200q6.200 2.200 12.400 0c-.500 4.200-3 6.800-6.200 6.800s-5.700-2.600-6.200-6.800Z" fill="#fff" stroke="' + trait + '" stroke-width="1.500" stroke-linejoin="round"/>';
    if (p.regard === 'ronchon') return '<path d="M45.300 63.400q4.700-3.600 9.400 0" fill="none" stroke="' + trait + '" stroke-width="1.700" stroke-linecap="round"/>';
    if (p.regard === 'defi') return '<path d="M45.300 61.500q5.300 3.300 9.400-1.100" fill="none" stroke="' + trait + '" stroke-width="' + (p.femme ? 1.9 : 1.7) + '" stroke-linecap="round"/>';
    if (p.barbe === 'grossemoustache') return '<path d="M46 63.600q4 2.600 8 0" fill="none" stroke="' + trait + '" stroke-width="1.700" stroke-linecap="round"/>';
    if (p.femme) return '<path d="M45.600 61.200q4.400 3.800 8.800 0" fill="none" stroke="#b5475a" stroke-width="1.900" stroke-linecap="round"/>';
    return '<path d="M45.300 61.200q4.700 3.900 9.400 0" fill="none" stroke="' + trait + '" stroke-width="1.700" stroke-linecap="round"/>';
  }

  /* ── Barbes ── */
  function barbe(type, c) {
    var o = fonce(c, 0.14), s = '';
    if (type === 'longue') {
      s = '<path d="M29.500 52C28.500 70 36 90.500 50 92c14-1.500 21.500-22 20.500-40-2.500 7-8 11-13.500 9.300-2.300-.8-4.600-1.800-7-1.800s-4.700 1-7 1.800C37.500 63 32 59 29.500 52Z" fill="' + c + '"/>' +
        '<path d="M40 70q2 9 6 14M50 70v16M60 70q-2 9-6 14" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>';
    } else if (type === 'courte') {
      s = '<path d="M29.500 52c-.5 13 7.500 24.500 20.500 24.500S71 65 70.500 52c-2.500 7-8 11-13.500 9.300-2.300-.8-4.600-1.800-7-1.800s-4.700 1-7 1.800C37.500 63 32 59 29.500 52Z" fill="' + c + '"/>' +
        '<path d="M41 68.500q1.500 3 4 4.500M59 68.500q-1.500 3-4 4.500" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>';
    } else if (type === 'moustache' || type === 'bouc') {
      s = '<path d="M40.500 60.500c3-3.800 7-3.500 9.500-1.300 2.500-2.200 6.500-2.500 9.500 1.300-3.500 1.500-6.700 1.200-9.500-.4-2.800 1.600-6 1.900-9.500.4Z" fill="' + c + '"/>';
      if (type === 'bouc') s += '<path d="M45.800 66.500c2.600-1.300 5.800-1.300 8.400 0-.2 5-2.200 9-4.200 9s-4-4-4.200-9Z" fill="' + c + '"/>';
    } else if (type === 'moustachefine') {
      s = '<path d="M41.800 60.200c3-2.300 6.200-2 8.200-.600 2-1.400 5.200-1.700 8.200.600-3 .900-5.700.700-8.200-.300-2.500 1-5.200 1.200-8.200.300Z" fill="' + c + '"/>';
    } else if (type === 'grossemoustache') {
      s = '<path d="M37.500 62c3-6 9.500-6.300 12.500-3.200 3-3.100 9.500-2.800 12.500 3.200-4.500 2.400-9 2-12.500-.500-3.500 2.500-8 2.900-12.500.500Z" fill="' + c + '"/>' +
        '<path d="M43 60.500q3-2 6 0M51 60.500q3-2 6 0" fill="none" stroke="' + o + '" stroke-width="1" stroke-linecap="round" opacity=".6"/>';
    } else if (type === 'fournie') {
      s = barbe('courte', c) +
        '<path d="M39.500 61c3.300-4.300 7.800-4 10.500-1.500 2.700-2.500 7.200-2.800 10.500 1.500-3.800 1.700-7.400 1.300-10.500-.500-3.100 1.800-6.700 2.200-10.500.500Z" fill="' + clair(c, 0.12) + '"/>';
    } else if (type === 'pointe') {
      s = '<path d="M30.500 54c1 12 8 21 19.500 27 11.500-6 18.500-15 19.500-27-3 6-7.500 8.800-12.500 7.300-2.300-.8-4.600-1.800-7-1.800s-4.700 1-7 1.800C38 62.800 33.500 60 30.500 54Z" fill="' + c + '"/>' +
        '<path d="M39.500 61c3.300-4.300 7.800-4 10.500-1.500 2.700-2.500 7.200-2.800 10.500 1.500-3.800 1.700-7.400 1.300-10.500-.500-3.100 1.800-6.700 2.200-10.500.500Z" fill="' + clair(c, 0.14) + '"/>' +
        '<path d="M47 72q1 4 3 6 2-2 3-6" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".6"/>';
    } else if (type === 'collier') {
      s = '<path d="M29.500 51c-.5 14 7.500 25.500 20.500 25.500S71 65 70.500 51c-1.500 10-8.500 17.500-20.500 17.500S31 61 29.500 51Z" fill="' + c + '"/>' +
        '<path d="M40 71.500q2 2 5 2.800M60 71.500q-2 2-5 2.800" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".6"/>';
    } else if (type === 'favoris') {
      s = '<path d="M29.300 47c-1.500 10 1.500 19 9.500 24 2.500-3.500 2.500-7.500-.300-11-3.700-3.500-6.700-7.500-9.200-13ZM70.700 47c1.500 10-1.500 19-9.500 24-2.500-3.500-2.500-7.500.300-11 3.700-3.500 6.700-7.500 9.200-13Z" fill="' + c + '"/>' +
        boules([[28.500, 56], [30.500, 63], [35, 68.500], [71.500, 56], [69.500, 63], [65, 68.500]], 3.200, c);
    } else if (type === 'sage') {
      s = '<path d="M45.300 66c2.900-1.500 6.500-1.500 9.400 0 .800 9-1.200 20-4.700 25.500-3.500-5.500-5.500-16.500-4.700-25.500Z" fill="' + c + '"/>' +
        '<path d="M50 71v14M47.500 72q.500 6 1.500 10M52.500 72q-.500 6-1.500 10" fill="none" stroke="' + o + '" stroke-width="1" stroke-linecap="round" opacity=".6"/>' +
        '<path d="M40.500 60.500c3-3.800 7-3.500 9.500-1.300 2.500-2.200 6.500-2.500 9.500 1.300-3.500 1.500-6.700 1.200-9.500-.4-2.800 1.600-6 1.900-9.500.4Z" fill="' + c + '"/>';
    }
    return s;
  }

  /* ── Coiffures : { dos, devant } ── */
  function boules(points, r, c) {
    return points.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || r) + '" fill="' + c + '"/>'; }).join('');
  }
  function coiffure(type, c, p) {
    var o = fonce(c, 0.16), l = clair(c, 0.22), dos = '', dev = '';
    p = p || {};
    var raieMilieu = '<path d="M27.800 48.500C25.500 29 37 19 50 19s24.500 10 22.200 29.500C69.500 39 62 31 50 28.500 38 31 30.500 39 27.800 48.500Z" fill="' + c + '"/>';
    switch (type) {
      case 'raie':
        dev = '<path d="M27.600 48.500C25 28.500 37 18.500 51 18.500c13.500 0 24 10 21.400 30-1.200-7.500-4-12.500-8.400-15.500-8.500 5.500-21 5.500-31 1-2.800 3.500-4.400 8-5.400 14.500Z" fill="' + c + '"/>' +
          '<path d="M36 27q9 4.500 24 1.500" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>';
        break;
      case 'garconne':
        dos = '<path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50c-.5 5-1.500 8-3 10l-41 0c-1.500-2-2.500-5-3-10Z" fill="' + o + '"/>';
        dev = '<path d="M27.300 50C24.500 28.500 37 18 51 18c13.500 0 24.200 10.500 21.700 32-1.200-8-4-13.500-8.700-17-8.500 6-20 6.500-30 2-3.200 3.500-5.200 8.500-6.700 15Z" fill="' + c + '"/>' +
          '<path d="M27.300 50q-.6 5 1.200 9M72.700 50q.6 5-1.200 9" fill="none" stroke="' + c + '" stroke-width="3.200" stroke-linecap="round"/>' +
          '<path d="M37 27.500q9 4 23 1.500" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'couronne':
        dev = '<path d="M30.200 47c-5.500-4.500-6-14.500 1.300-19.500-1.300 5.500-1.400 12-1.300 19.500ZM69.800 47c5.500-4.500 6-14.500-1.300-19.500 1.300 5.500 1.400 12 1.300 19.500Z" fill="' + c + '"/>' +
          boules([[26, 42], [25.500, 48.500], [74, 42], [74.500, 48.500]], 3.600, c);
        break;
      case 'tonsure':
        dev = '<path d="M28.200 47C29.500 36.500 38 31 50 31s20.500 5.500 21.800 16C66 41.500 58.500 39.500 50 39.500S34 41.500 28.200 47Z" fill="' + c + '"/>' +
          boules([[26.500, 44], [73.500, 44]], 3.500, c);
        break;
      case 'boucles':
        dev = boules([[30, 38], [33.500, 29.500], [41, 23.500], [50, 21.500], [59, 23.500], [66.500, 29.500], [70, 38], [45, 27.500], [55, 27.500], [37, 33], [63, 33]], 6.300, c) +
          boules([[34, 28], [50, 20.500], [62, 25]], 2, l);
        break;
      case 'boucleshautes':
        dos = boules([[26, 50], [74, 50], [27, 58], [73, 58]], 6.500, o);
        dev = boules([[28.500, 42], [30, 32.500], [36.500, 24.500], [45.500, 19.500], [55.500, 19.500], [64, 24.500], [70, 32.500], [71.500, 42], [41, 27], [50, 24.500], [59, 27], [35.500, 33], [64.500, 33], [50, 30]], 7, c) +
          boules([[36, 23], [52, 18], [65, 27]], 2.200, l);
        break;
      case 'ebouriffe':
        dev = '<path d="M27.500 48c-3.500-9-1-17 4-21.500l-2.500-5 6 2 2-5.500 5 4 4.500-5.500 4 5 6-4 2.500 5.500 6.500-2-1.500 6c5.500 4.500 8 12.500 4.500 21-1.500-7-4.500-12-9-14.500-7.500 5-17.500 5.500-26.500 1.500-2.500 3-4 7.500-5.500 13Z" fill="' + c + '"/>' +
          '<path d="M38 26.500q8 4 20 1" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'milong':
        dos = '<path d="M25.500 46C23 26 36.500 17 50 17s27 9 24.500 29c1 9 1 16-1.500 22l-46 0c-2.500-6-2.500-13-1.500-22Z" fill="' + o + '"/>';
        dev = raieMilieu;
        break;
      case 'long':
        dos = '<path d="M24.500 46C22 25 36 16.500 50 16.500S78 25 75.500 46c2 13 4 27 0 38H24.500c-4-11-2-25 0-38Z" fill="' + o + '"/>' +
          '<path d="M27 60q-2 12 1 22M73 60q2 12-1 22" fill="none" stroke="' + fonce(c, 0.3) + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>';
        dev = raieMilieu;
        break;
      case 'perruque':
        dev = '<path d="M26.500 47C23.500 26.500 37 16 50 16s26.500 10.500 23.500 31C70.500 37.500 63 29.500 50 28c-13 1.500-20.500 9.500-23.500 19Z" fill="' + c + '"/>' +
          '<ellipse cx="24.500" cy="50" rx="5.500" ry="4.200" fill="' + c + '"/><ellipse cx="24" cy="58" rx="6" ry="4.200" fill="' + c + '"/>' +
          '<ellipse cx="75.500" cy="50" rx="5.500" ry="4.200" fill="' + c + '"/><ellipse cx="76" cy="58" rx="6" ry="4.200" fill="' + c + '"/>' +
          '<path d="M20.500 50.500q4 1.500 8 0M19.500 58.500q4.500 1.500 9 0M71.500 50.500q4 1.500 8 0M71.500 58.500q4.500 1.500 9 0M40 21q10-4 20 0" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".75"/>';
        dos = '<path d="M44 76l6 5 6-5 2 12-8 5-8-5Z" fill="' + ENCRE + '" opacity="0"/>';
        break;
      case 'grandeperruque':
        dos = boules([[24, 44], [21.500, 54], [21, 64], [22.500, 74], [26, 83], [76, 44], [78.500, 54], [79, 64], [77.500, 74], [74, 83], [29, 36], [71, 36]], 8.500, o);
        dev = boules([[30, 36], [34, 27.500], [42, 21.500], [58, 21.500], [66, 27.500], [70, 36], [25, 46], [75, 46], [23.500, 56], [76.500, 56], [24, 66], [76, 66], [26.500, 75.500], [73.500, 75.500]], 7, c) +
          '<path d="M43 19.500c2.500-3.500 11.500-3.500 14 0 1 5-1.500 8.500-7 9.500-5.500-1-8-4.500-7-9.500Z" fill="' + c + '"/>' +
          '<path d="M50 19v9.500" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round"/>' +
          boules([[33, 26], [67, 26], [23, 53], [77, 53], [24, 70], [76, 70]], 2.200, l);
        break;
      case 'chignon':
        dos = '<circle cx="50" cy="15.500" r="9.500" fill="' + o + '"/><path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50l-2 6h-43Z" fill="' + o + '"/>';
        dev = raieMilieu + '<circle cx="50" cy="15" r="8" fill="' + c + '"/>' +
          '<path d="M45 12.500q5-3.500 10 0" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M27.500 49q-2 6 1.500 10M72.500 49q2 6-1.500 10" fill="none" stroke="' + c + '" stroke-width="2.600" stroke-linecap="round"/>';
        break;
      case 'chignonbas':
        dos = '<ellipse cx="50" cy="64" rx="27" ry="10" fill="' + o + '"/>';
        dev = raieMilieu + '<path d="M40 23.500q10-3.500 20 0" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'macarons':
        dos = '<path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50v4h-47Z" fill="' + o + '"/>';
        dev = raieMilieu + '<circle cx="24" cy="51" r="8" fill="' + c + '"/><circle cx="76" cy="51" r="8" fill="' + c + '"/>' +
          '<path d="M20 49.500a4.200 4.200 0 1 1 5 5.300M80 49.500a4.200 4.200 0 1 0-5 5.300" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round"/>';
        break;
      case 'pouf':
        dos = boules([[30, 24], [40, 15.500], [50, 12.500], [60, 15.500], [70, 24], [26, 36], [74, 36]], 10, o);
        dev = '<path d="M26.800 48C24.500 28.500 37 18 50 18s25.500 10.500 23.200 30C70.500 39 62.500 31.500 50 30c-12.500 1.500-20.500 9-23.200 18Z" fill="' + c + '"/>' +
          boules([[33, 23], [42, 16], [50, 13.500], [58, 16], [67, 23], [29, 33], [71, 33]], 8, c) +
          '<path d="M36 20q4-3 8-1M52 14q4-1 7 2M64 25q3 2 4 6" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>' +
          boules([[24.500, 56], [75.500, 56]], 4.500, c) + boules([[25.500, 63.500], [74.500, 63.500]], 4, c);
        break;
      case 'tempes':
        dev = '<path d="M29.800 49c-4.500-5.500-4-13 1-17.500-.800 5.500-1 11-1 17.500ZM70.200 49c4.500-5.500 4-13-1-17.500.800 5.500 1 11 1 17.500Z" fill="' + c + '"/>';
        break;
      case 'degarni':
        dev = '<path d="M30 49.500c-5.500-6-5.500-17 2.500-23 2-1.400 4-1.800 5.500-1.500-4.500 4.500-7 12-8 24.500ZM70 49.500c5.500-6 5.500-17-2.500-23-2-1.400-4-1.800-5.500-1.500 4.500 4.500 7 12 8 24.500Z" fill="' + c + '"/>' +
          boules([[26.300, 44.500], [73.700, 44.500]], 3.200, c) +
          '<path d="M43 24.600q7-2.400 14 0" fill="none" stroke="' + c + '" stroke-width="1.100" stroke-linecap="round" opacity=".6"/>';
        break;
      case 'arriere':
        dev = '<path d="M27.800 48C25 28 37 18 50 18s25 10 22.200 30c-1.500-8-5-13.500-9.700-16.500C58.500 29 54.500 28 50 28s-8.500 1-12.500 3.500C32.800 34.500 29.300 40 27.800 48Z" fill="' + c + '"/>' +
          '<path d="M39.500 22q-2.500 4-3 8M50 19.500v7.500M60.500 22q2.500 4 3 8M44.500 20.300q-1 3.500-1.200 7.500M55.500 20.300q1 3.500 1.200 7.500" fill="none" stroke="' + l + '" stroke-width="1.100" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'raiedroite':
        dev = '<g transform="translate(100 0) scale(-1 1)">' + coiffure('raie', c).devant + '</g>';
        break;
      case 'raiemilieu':
        dev = raieMilieu + '<path d="M50 19.300v9" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round"/>' +
          '<path d="M35.500 27q5-4.500 11-5M64.500 27q-5-4.500-11-5" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'cesar':
        dev = '<path d="M28 46C26 27.500 37.500 19 50 19s24 8.500 22 27c-1.500-6-3.500-10-6-12.500q-2.670 2.600-5.340 0q-2.670 2.600-5.340 0q-2.670 2.600-5.340 0q-2.670 2.600-5.340 0q-2.670 2.600-5.340 0q-2.670 2.600-5.340 0c-2.500 2.500-4.500 6.500-6 12.500Z" fill="' + c + '"/>' +
          '<path d="M37 25q6-3.500 13-3.500" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'fou':
        dos = boules([[25.500, 41], [23.500, 32.500], [28.500, 24], [37.500, 17.500], [50, 15], [62.500, 17.500], [71.500, 24], [76.500, 32.500], [74.500, 41], [26, 50], [74, 50]], 7.300, o);
        dev = '<path d="M28 47C25 28 37 18.500 50 18.500S75 28 72 47c-2-8-5-12.500-9-15-4 2-8 3-13 3s-9-1-13-3c-4 2.500-7 7-9 15Z" fill="' + c + '"/>' +
          boules([[27.500, 39], [26.500, 30.500], [32, 22.500], [41, 17.500], [50, 16], [59, 17.500], [68, 22.500], [73.500, 30.500], [72.500, 39]], 5.600, c) +
          '<path d="M22 27l-5-2.500 5.500-.800ZM78 27l5-2.500-5.500-.800ZM33.500 16.500l-2.500-5 5.300 2.800ZM66.500 16.500l2.500-5-5.300 2.800ZM48.500 11.500l1-4.800 2.500 4.300Z" fill="' + c + '"/>' +
          '<path d="M34 24.500q5-4.500 11-5.500M56 19q6 1.500 10 6.500M27.500 34q0-4.500 2.500-8" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>';
        break;
      case 'carre':
        dos = '<path d="M25 48C22 27 36.500 17 50 17s28 10 25 31c1.500 6.500 1 12-1 16.500-3.500 2.500-6.500 2-8.500-.500H34.500c-2 2.500-5 3-8.500.500-2-4.500-2.500-10-1-16.500Z" fill="' + o + '"/>';
        dev = '<path d="M27.300 49C24.500 28.500 37 18 51 18c13.500 0 24.300 10.500 21.700 31-1-7.500-3.700-12.500-7.700-16-9 5.500-19.500 5.500-28.500 1-4.500 3.500-7.500 8.500-9.200 15Z" fill="' + c + '"/>' +
          boules([[26.500, 54], [27.500, 61], [73.500, 54], [72.500, 61]], 5, c) +
          '<path d="M37 26.500q9 4.500 22 1.500M24.500 56q2.500 2 5 0M70.500 56q2.500 2 5 0" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'chignonflou':
        dos = '<circle cx="50" cy="13" r="9.500" fill="' + o + '"/>' + boules([[28, 31], [34.500, 22], [43.500, 17], [56.500, 17], [65.500, 22], [72, 31], [26, 41], [74, 41], [26.500, 50], [73.500, 50]], 8, o);
        dev = '<path d="M27.800 48.500C25.500 29 37 19 50 19s24.500 10 22.200 29.500C69.500 39 62 31.500 50 29.500 38 31.500 30.500 39 27.800 48.500Z" fill="' + c + '"/>' +
          '<circle cx="50" cy="12.500" r="8" fill="' + c + '"/>' +
          boules([[31, 31], [36.500, 24.500], [44, 21], [56, 21], [63.500, 24.500], [69, 31]], 5.200, c) +
          '<path d="M45 10q5-3.500 10 0M38 24q5-3 11-3M62 24q-3-2-7-2.600" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".55"/>';
        break;
      case 'longondule':
        dos = '<path d="M24 44C21 24 36 15.500 50 15.500S79 24 76 44c3.500 5 1.500 9.500 3.500 14.500s-2 9 0 14-1.500 9-4.500 11.500H25c-3-2.500-6.500-6.500-4.500-11.500s-2-9 0-14-.0-9.500 3.500-14.500Z" fill="' + o + '"/>' +
          '<path d="M24 52q3 6 0 12t1 12M76 52q-3 6 0 12t-1 12" fill="none" stroke="' + fonce(c, 0.3) + '" stroke-width="1.200" stroke-linecap="round" opacity=".55"/>';
        dev = '<path d="M26.500 47C23.500 26.500 37 16 50 16s26.500 10.500 23.500 31C70.500 37.500 63 29.500 50 28c-13 1.500-20.500 9.500-23.500 19Z" fill="' + c + '"/>' +
          '<path d="M50 16.500v11" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round"/>' +
          '<path d="M26 49q-4 6-1 12.500t-1 12M74 49q4 6 1 12.500t1 12" fill="none" stroke="' + c + '" stroke-width="4.500" stroke-linecap="round"/>' +
          '<path d="M35 25q5-5 12-6M65 25q-5-5-12-6" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".55"/>';
        break;
      case 'chignonhomme':
        dev = '<path d="M27.800 47C25.500 29 37 19.500 50 19.500S74.500 29 72.200 47C70 38.500 62 32 50 31c-12 1-20 7.500-22.200 16Z" fill="' + c + '"/>' +
          '<ellipse cx="50" cy="13" rx="6.800" ry="6.300" fill="' + c + '"/>' +
          '<rect x="44" y="17.600" width="12" height="3.600" rx="1.800" fill="' + (p.lien || '#b8402f') + '"/>' +
          (p.epingle ? '<path d="M39.500 12.500h21" stroke="#e8c15a" stroke-width="1.700" stroke-linecap="round"/><circle cx="39.500" cy="12.500" r="1.500" fill="#e8c15a"/>' : '') +
          '<path d="M46.500 10q3.500-2.500 7 0M38 26q6-3.500 12-3.500" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;

      /* ── troisième promotion ── */
      case 'meche':        // la mèche romantique d'Abel
        dev = '<path d="M27.200 49C24 28 36.500 17.500 50.500 17.500 64.500 17.500 75.500 28 72.800 49c-1-7-3.300-11.800-7-15.200-1.500 2.400-4.200 3.900-7.800 4.300 1.300-1.900 1.700-3.700 1.300-5.500-6 4.300-15.500 5.200-24.500 1.800-3.800 3.300-6.300 8.300-7.600 14.600Z" fill="' + c + '"/>' +
          '<path d="M36 26.500q10 4.500 23-.500M62 24q4 3 5.500 7" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'rouleaux':     // deux rouleaux au-dessus du front, à la mode des années 1940
        dos = '<ellipse cx="50" cy="62.500" rx="25" ry="9" fill="' + o + '"/>';
        dev = '<path d="M27.800 48.500C25.500 29 37 19.500 50 19.500s24.500 9.500 22.200 29C70 40 64.500 34 58 31.500c-5 .800-11 .800-16 0C35.500 34 30 40 27.800 48.500Z" fill="' + c + '"/>' +
          '<circle cx="40.300" cy="25" r="8.300" fill="' + c + '"/><circle cx="59.700" cy="25" r="8.300" fill="' + c + '"/>' +
          '<path d="M35.300 21.500q4.500-4.500 10-2M64.700 21.500q-4.500-4.500-10-2M37.500 27q3-3.500 6.500-2M62.500 27q-3-3.500-6.500-2" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".45"/>';
        break;
      case 'anglaises':    // chignon haut et grappes de boucles, vers 1830
        dos = '<circle cx="50" cy="14.500" r="8.800" fill="' + o + '"/><path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50l-2 6h-43Z" fill="' + o + '"/>';
        dev = raieMilieu + '<ellipse cx="50" cy="14" rx="7.600" ry="6.800" fill="' + c + '"/>' +
          '<path d="M44.500 13q5.500-4 11 0M45.500 16.500q4.500-2.500 9 0" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
          boules([[25.300, 45.500], [24.300, 52.500], [24.800, 59.500], [26.300, 66], [74.700, 45.500], [75.700, 52.500], [75.200, 59.500], [73.700, 66]], 4.700, c) +
          '<path d="M21.500 47.500q3.800 1.800 7.600 0M20.500 54.500q3.800 1.800 7.600 0M21 61.500q3.800 1.800 7.600 0M70.900 47.500q3.800 1.800 7.600 0M71.900 54.500q3.800 1.800 7.600 0M71.400 61.500q3.800 1.800 7.600 0" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".75"/>';
        break;
      case 'crans':        // le carré ondulé des années 1920-1930
        dos = '<path d="M25 48C22 27 36.500 17 50 17s28 10 25 31c1.200 5.500.800 10-1 13.500-2.500 2.300-5.500 2.300-8 .500H34c-2.500 1.800-5.500 1.800-8-.500-1.800-3.500-2.200-8-1-13.500Z" fill="' + o + '"/>';
        dev = '<path d="M27.300 49C24.500 28.500 37 18 51 18c13.500 0 24.300 10.500 21.700 31-1-7.500-3.700-12.500-7.700-16-9 5.500-19.500 5.500-28.500 1-4.500 3.500-7.500 8.500-9.200 15Z" fill="' + c + '"/>' +
          '<path d="M26.800 48q-3.300 3.700-.500 7.300t-.200 7.200M73.200 48q3.300 3.700.500 7.300t.200 7.200" fill="none" stroke="' + c + '" stroke-width="5.200" stroke-linecap="round"/>' +
          '<path d="M34.500 25.500q4.500 3.500 9 .500t9 1 8.500-1.500M33 30.500q4 2.500 8 0" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>';
        break;
      case 'egyptien':     // la perruque courte des scribes
        dos = '<path d="M24.500 47C22 26 36 16.500 50 16.500S78 26 75.500 47c.800 7 .800 13.500 0 19.500l-8 1.500h-35l-8-1.500c-.800-6-.800-12.500 0-19.500Z" fill="' + o + '"/>';
        dev = '<path d="M26.500 47C24 27 36.500 17 50 17s26 10 23.500 30l-2.500-10.500c-6.500-2-13.500-3-21-3s-14.500 1-21 3Z" fill="' + c + '"/>' +
          '<path d="M26.600 44c-2.300 7.500-2.700 15.500-1.100 23l6.300 1.200c-1.500-8.500-1.800-18-.800-28ZM73.400 44c2.300 7.500 2.700 15.500 1.100 23l-6.300 1.200c1.500-8.500 1.800-18 .800-28Z" fill="' + c + '"/>' +
          '<path d="M25.300 50.500h5.300M24.900 55.500h5.800M25 60.500h6M25.400 65.500h6M74.700 50.500h-5.300M75.100 55.500h-5.800M75 60.500h-6M74.600 65.500h-6" stroke="' + l + '" stroke-width="1" stroke-linecap="round" opacity=".45"/>' +
          '<path d="M33.500 24.500v8M39 21.300v10.500M44.500 19.500v11.500M50 19v11.500M55.500 19.500v11.500M61 21.300v10.500M66.500 24.500v8" stroke="' + l + '" stroke-width="1" stroke-linecap="round" opacity=".35"/>';
        break;
      case 'court':        // cheveux très courts
        dev = '<path d="M28.300 47C26 28.500 37.500 19.500 50 19.500S74 28.500 71.700 47c-1-5.500-2.500-9.500-4.700-12.300-1.500-1.900-3.500-2.900-6-3.300-7-1.200-15-1.200-22 0-2.500.400-4.500 1.400-6 3.300-2.200 2.800-3.700 6.800-4.700 12.300Z" fill="' + c + '"/>' +
          boules([[37.500, 26], [43.500, 23.300], [50, 22.400], [56.500, 23.300], [62.500, 26], [33, 31], [67, 31], [46.800, 27.300], [53.200, 27.300], [40.500, 29.500], [59.500, 29.500]], .9, clair(c, 0.13));
        break;
      case 'pompadour':    // cheveux relevés au-dessus du front, chignon sur la nuque
        dos = '<ellipse cx="50" cy="63" rx="24" ry="9" fill="' + o + '"/>';
        dev = '<path d="M27.800 48.500C25.500 28 37 17.500 50 17.500S74.500 28 72.200 48.500C70 40.500 65 35 58.500 32.500c-5.500 1.500-11.500 1.500-17 0C35 35 30 40.500 27.800 48.500Z" fill="' + c + '"/>' +
          '<ellipse cx="50" cy="23.800" rx="15.500" ry="9" fill="' + c + '"/>' +
          '<path d="M38.500 21q11.500-6.500 23 0" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M37 29.500q13 4.500 26 0" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>';
        break;
    }
    return { dos: dos, devant: dev };
  }

  /* ── Couvre-chefs ── */
  function chapeau(type, c, joyau) {
    var o = fonce(c, 0.18), l = clair(c, 0.25);
    switch (type) {
      case 'turban':
        return '<path d="M25.500 42C22.500 22 37 10.500 50 10.500S77.500 22 74.500 42C67 36 59 34 50 34s-17 2-24.500 8Z" fill="' + c + '"/>' +
          '<path d="M28 33c9-9 22-11.500 40-4.500M33 22.500c9-6 22-6.500 33 0M26.500 40.500c8-5.500 16-7.500 23.500-7.500" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".75"/>' +
          (joyau === false
            ? '<path d="M72.500 33c5.500 3 7.500 12 5.500 21-1 2.500-3.500 2.500-4.500 0 1.500-7.500.500-13.500-3-18Z" fill="' + o + '"/><path d="M27 38.500c7.500-5 15-7 23-7s15.500 2 23 7" fill="none" stroke="#2f7a5c" stroke-width="2.400" stroke-linecap="round"/>'
            : '<circle cx="50" cy="26" r="3.200" fill="' + (typeof joyau === 'string' ? joyau : '#e0483e') + '"/><circle cx="49" cy="25" r="1" fill="#fff" opacity=".6"/>');
      case 'calotte':
        return '<path d="M27 42.500C24.500 24 37.500 14.500 50 14.500S75.500 24 73 42.500c-7-4.500-15-6.500-23-6.500s-16 2-23 6.500Z" fill="' + c + '"/>' +
          '<path d="M33 25q9-7 22-5.500" fill="none" stroke="' + clair(c, 0.35) + '" stroke-width="1.500" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M27.200 41c7-4.500 15-6.500 22.800-6.500s15.800 2 22.800 6.500" fill="none" stroke="' + clair(c, 0.18) + '" stroke-width="2.200" stroke-linecap="round"/>';
      case 'foulard':
        return '<path d="M26 43C23 22.500 37 12 50 12s27 10.500 24 31c-7.500-5.500-15.500-8-24-8s-16.500 2.500-24 8Z" fill="' + c + '"/>' +
          '<path d="M30 30c10-8 25-9 39 0M36 19.500c8-4 19-4 27 .5" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M72 31c6 1 9.500 5.500 8.500 11-3.500.5-6.500-1.500-8-5Z" fill="' + c + '"/><path d="M73 34q4 1.500 5.500 5" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>';
      case 'chaperon':
        return '<path d="M71 31c9 2 12.500 12 8.500 25-1 3-4 3.500-5 .5 2-9 1-15-5.500-20Z" fill="' + o + '"/>' +
          '<path d="M28.500 38C27 21 39.500 12 52 13c12.500 1 20.500 10 19 25Z" fill="' + c + '"/>' +
          '<path d="M24.500 40.500c5.500-7 45.500-7 51 0 1 3-1 5-3.500 5.500-14.500-3.500-29.500-3.500-44 0-2.500-.5-4.500-2.500-3.500-5.500Z" fill="' + l + '"/>' +
          '<path d="M36 22q10-6 22-3" fill="none" stroke="' + l + '" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>';
      case 'beret':
        return '<path d="M26.500 34C22.500 20 35 10.500 51 11s27 9.500 22.500 23c-7-3.500-15-5-23.500-5s-16.500 1.500-23.500 5Z" fill="' + c + '"/>' +
          '<path d="M34 21q9-6.500 22-5" fill="none" stroke="' + l + '" stroke-width="1.500" stroke-linecap="round" opacity=".55"/>' +
          '<path d="M22.500 37.500c5.500-5.500 16-8.500 27.500-8.500s22 3 27.500 8.500c1 2.500-.800 4.300-3 3.800C67.500 37.500 59 36 50 36s-17.500 1.500-24.500 5.300c-2.200.500-4-1.300-3-3.800Z" fill="' + o + '"/>';
      case 'guan':
        return '<rect x="42.500" y="6.500" width="15" height="12" rx="2.500" fill="' + c + '"/>' +
          '<path d="M35.500 12h29" stroke="#e8c15a" stroke-width="1.800" stroke-linecap="round"/><circle cx="35.500" cy="12" r="1.600" fill="#e8c15a"/>' +
          '<path d="M29 37C27.500 23 37.500 15.500 50 15.500S72.500 23 71 37c-6.500-3-13.500-4.500-21-4.500S35.500 34 29 37Z" fill="' + c + '"/>' +
          '<path d="M36 23q7-4.500 15-4.500" fill="none" stroke="' + clair(c, 0.3) + '" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M29.200 35.500c6.500-3 13.300-4.500 20.800-4.500s14.300 1.500 20.800 4.500" fill="none" stroke="' + clair(c, 0.2) + '" stroke-width="2" stroke-linecap="round"/>';
      case 'bonnetpersan':   // calotte de feutre entourée d'un turban roulé
        return '<g transform="translate(0 -3.500)"><path d="M30.500 38C28 20 38.500 9.500 50 9.500S72 20 69.500 38Z" fill="#8a3a3a"/>' +
          '<path d="M38 18q5.500-4.500 12-4.500" fill="none" stroke="#c97a6a" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M24 40.500c0-8 11.500-13 26-13s26 5 26 13c0 3-2.500 4.700-5.200 3.800C64 41.800 57.300 40.500 50 40.500s-14 1.300-20.800 3.800c-2.700.900-5.200-.800-5.200-3.800Z" fill="' + c + '"/>' +
          '<path d="M30 32.500c4 1.500 6.500 5 6.500 9.500M40.500 28.800c3 2.500 4.500 6.500 4 11.800M52 27.600c2.500 3.500 3.500 8 2.500 12.900M63 29.500c1.500 3.500 1.500 7.500 0 12M71.500 33.500c.500 3-.500 6-2 8.500" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".7"/></g>';
      case 'casquette':
        return '<path d="M25.500 31C26 19 36.500 12 50 12s24 7 24.500 19c-7.500-3-15.800-4.500-24.500-4.500S33 28 25.500 31Z" fill="#f4f1ea"/>' +
          '<path d="M33 20q8-4.500 17-4.500" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M27 38c-.500-3.500.500-6 1.500-8 6.500-2.700 13.800-4 21.500-4s15 1.300 21.500 4c1 2 2 4.500 1.500 8-7-3-14.800-4.500-23-4.500S34 35 27 38Z" fill="' + c + '"/>' +
          '<path d="M27.500 39.500c7-3.200 14.500-4.800 22.500-4.800s15.500 1.600 22.500 4.800c-.800 3-2.800 4.500-5 4.300-5.500-2.300-11.300-3.300-17.500-3.300s-12 1-17.500 3.300c-2.200.200-4.200-1.300-5-4.300Z" fill="' + fonce(c, 0.4) + '"/>' +
          '<circle cx="50" cy="30.300" r="3.300" fill="#e8c15a"/><path d="M43.500 30.500q3 1.200 4-.200M56.500 30.500q-3 1.200-4-.200" fill="none" stroke="#e8c15a" stroke-width="1.500" stroke-linecap="round"/><circle cx="50" cy="30.300" r="1.300" fill="#a8781e"/>';
      case 'panama':
        return '<path d="M30.500 31C28.500 17 38 10 50 10s21.500 7 19.500 21c-6-2-12.500-3-19.500-3s-13.500 1-19.500 3Z" fill="' + c + '"/>' +
          '<path d="M41 12.500q9 3 18 0" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M30.300 29.500c6-2 12.700-3 19.700-3s13.700 1 19.700 3l.300-5c-6.200-1.800-12.900-2.700-20-2.700s-13.800.9-20 2.700Z" fill="#3a3550"/>' +
          '<path d="M15.500 36.500c8.500-6.500 21-9.500 34.500-9.500s26 3 34.500 9.500c1.500 2.200.300 4.500-2.300 4.200C73 36.500 62 34.500 50 34.500s-23 2-32.200 6.200c-2.600.300-3.800-2-2.300-4.200Z" fill="' + c + '"/>' +
          '<path d="M22 36.500c8-4 17.500-6 28-6s20 2 28 6" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".5"/>';
      case 'bonnet':
        return '<circle cx="50" cy="8.500" r="6" fill="#f6efe2"/><path d="M46.500 6q3-2.500 6.500-.5" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/>' +
          '<path d="M27 39C24.500 20.500 37 11.500 50 11.500S75.500 20.500 73 39c-7-3-14.800-4.500-23-4.500S34 36 27 39Z" fill="' + c + '"/>' +
          '<path d="M30 25l5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5" fill="none" stroke="#f6efe2" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>' +
          '<path d="M25 44c-1.200-4.500-.300-8 1.500-10 7.200-3.300 15.200-5 23.500-5s16.300 1.700 23.500 5c1.800 2 2.700 5.500 1.500 10-7.800-3.500-16.200-5-25-5s-17.200 1.500-25 5Z" fill="' + l + '"/>' +
          '<path d="M31.500 33v8M38 31v8M44 30v8.500M50 29.500v8.500M56 30v8.500M62 31v8M68.500 33v8" stroke="' + c + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>';

      /* ── troisième promotion ── */
      case 'mitre':          // la mitre d'un évêque
        return '<path d="M30.500 38C29 25.500 39.500 14 50 6c10.500 8 21 19.500 19.500 32-6-2.300-12.500-3.500-19.500-3.500S36.500 35.700 30.500 38Z" fill="' + c + '"/>' +
          '<path d="M37 24q5-7 10-11.500" fill="none" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M50 8v26.500" stroke="#d9a441" stroke-width="3.800"/>' +
          '<path d="M30.600 36.300c6-2.300 12.500-3.500 19.400-3.500s13.400 1.200 19.400 3.500" fill="none" stroke="#d9a441" stroke-width="3.800" stroke-linecap="round"/>' +
          '<circle cx="50" cy="21.500" r="2.300" fill="#b8402f"/><circle cx="49.300" cy="20.800" r=".8" fill="#fff" opacity=".7"/>' +
          boules([[39, 34], [61, 34]], 1.200, '#b8402f');
      case 'bonnetlettre':   // haut bonnet de gaze noire des lettrés
        return '<path d="M38 19.500C37 10.500 42.500 6 50 6s13 4.500 12 13.500c-3.800-1.700-7.800-2.500-12-2.500s-8.200.800-12 2.500Z" fill="' + clair(c, 0.13) + '"/>' +
          '<path d="M44 9.500q6-2.500 12 0" fill="none" stroke="' + clair(c, 0.45) + '" stroke-width="1.100" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M29 37C27.500 23.500 37.500 15.500 50 15.500S72.500 23.500 71 37c-6.500-3-13.500-4.500-21-4.500S35.500 34 29 37Z" fill="' + c + '"/>' +
          '<path d="M36 23.500q7-4.500 15-4.500" fill="none" stroke="' + clair(c, 0.3) + '" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M29.200 35.500c6.500-3 13.300-4.500 20.800-4.500s14.300 1.500 20.800 4.500" fill="none" stroke="' + clair(c, 0.2) + '" stroke-width="2" stroke-linecap="round"/>' +
          '<rect x="47.300" y="24.300" width="5.400" height="4.600" rx="1.400" fill="#6fc7a0"/><rect x="48.400" y="25.200" width="1.600" height="1.300" rx=".5" fill="#fff" opacity=".6"/>';
      case 'futou':          // la coiffe à longues ailes des fonctionnaires Song
        return '<path d="M30 27.500H10.500M70 27.500h19.500" stroke="' + c + '" stroke-width="3.600" stroke-linecap="round"/>' +
          '<path d="M12 26.800h15M73 26.800h15" stroke="' + clair(c, 0.3) + '" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M37.500 21C37 12.500 42 8.500 50 8.500s13 4 12.500 12.500c-4-1.700-8-2.500-12.500-2.500s-8.500.800-12.500 2.500Z" fill="' + clair(c, 0.13) + '"/>' +
          '<path d="M29 37C27.500 24.500 37.500 17.500 50 17.500S72.500 24.500 71 37c-6.500-3-13.500-4.500-21-4.500S35.500 34 29 37Z" fill="' + c + '"/>' +
          '<path d="M36 24.500q7-4 15-4" fill="none" stroke="' + clair(c, 0.3) + '" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M29.200 35.500c6.500-3 13.300-4.500 20.800-4.500s14.300 1.500 20.800 4.500" fill="none" stroke="#b8402f" stroke-width="2" stroke-linecap="round"/>';
      case 'bonnettudor':    // le bonnet à oreillettes des savants Tudor
        return '<path d="M27.300 38.500c-3.800 4.500-5 10-3.600 15.500 1.200 3.300 5.200 4.200 7.300 1.500 1.300-5 1.500-10.500.800-16ZM72.700 38.500c3.800 4.500 5 10 3.600 15.500-1.200 3.300-5.200 4.200-7.300 1.500-1.300-5-1.500-10.500-.800-16Z" fill="' + clair(c, 0.1) + '"/>' +
          '<path d="M26.500 41C23 23 34 12.500 50 12.500S77 23 73.500 41c-7-4-15-6-23.500-6s-16.500 2-23.500 6Z" fill="' + c + '"/>' +
          '<path d="M34 22q8-5.500 19-5" fill="none" stroke="' + clair(c, 0.35) + '" stroke-width="1.500" stroke-linecap="round" opacity=".55"/>' +
          '<path d="M23.800 33c7-5 16.500-7.500 26.200-7.500s19.200 2.500 26.200 7.500c1 2.300-.5 4.200-2.800 3.800C66.200 33.500 58.400 32 50 32s-16.200 1.500-23.400 4.800c-2.300.400-3.800-1.500-2.800-3.800Z" fill="' + clair(c, 0.14) + '"/>';
      case 'melon':          // un chapeau melon
        return '<path d="M30 34C28.500 18 38.500 9.500 50 9.500S71.500 18 70 34c-6-2-12.700-3-20-3s-14 1-20 3Z" fill="' + c + '"/>' +
          '<path d="M35.500 20q6-6.500 15-7" fill="none" stroke="' + clair(c, 0.4) + '" stroke-width="1.600" stroke-linecap="round" opacity=".55"/>' +
          '<path d="M30 33.500c6-2 12.800-3 20-3s14 1 20 3l.300-4.700c-6.300-1.800-13-2.700-20.300-2.700s-14 .9-20.300 2.700Z" fill="#c9486a"/>' +
          '<path d="M19.800 38.300c1.400-3 3.800-4.500 6.400-4.200 7-2.300 15-3.500 23.800-3.500s16.800 1.200 23.800 3.500c2.600-.300 5 1.200 6.400 4.200.8 2.300-.8 4-3 3.500C68.800 38.500 59.800 37 50 37s-18.800 1.500-27.200 4.800c-2.200.500-3.800-1.200-3-3.500Z" fill="' + clair(c, 0.13) + '"/>';
      case 'fichu':          // bonnet de dentelle noué sous le menton
        return '<path d="M31 33.500C34 23 41.500 17.500 50 17.500s16 5.500 19 16c-5.500-4.300-12-6.300-19-6.300s-13.500 2-19 6.300Z" fill="' + c + '"/>' +
          boules([[33.200, 30.500], [36.800, 25], [42.300, 20.800], [50, 19], [57.700, 20.800], [63.200, 25], [66.800, 30.500]], 2.700, c) +
          '<path d="M34 31.500c5-4.500 10.500-6.500 16-6.500s11 2 16 6.500" fill="none" stroke="#d9cfe6" stroke-width="1.200" stroke-linecap="round" stroke-dasharray=".1 2.700"/>' +
          '<path d="M29.700 40C28.300 52.500 31.500 64.500 40.500 71.500c3 2.300 6.300 3.500 9.500 3.700M70.300 40c1.400 12.500-1.800 24.500-10.800 31.500-3 2.300-6.300 3.500-9.500 3.700" fill="none" stroke="' + c + '" stroke-width="2.300" stroke-linecap="round"/>' +
          '<path d="M50 75.500c-2.600-3.500-7.500-4.300-8.800-2s1.800 5.800 8.800 2c7 3.800 10.100.300 8.800-2s-6.200-1.500-8.800 2Z" fill="' + c + '"/>' +
          '<path d="M49 76.500 46.200 84M51 76.500l2.800 7.500" stroke="' + c + '" stroke-width="2.400" stroke-linecap="round"/>' +
          '<circle cx="50" cy="75.500" r="1.700" fill="#d9cfe6"/>';
      case 'capuchon':       // le capuchon relevé d'un moine
        return '<path fill-rule="evenodd" d="M21.500 62C17 31 32.500 10.500 50 10.500S83 31 78.500 62c-.700 7-3 13-6.500 17.500l-12-5h-20l-12 5c-3.500-4.500-5.800-10.500-6.500-17.500ZM50 31.500c-11 0-19.500 7.500-19.500 19 0 9.500 3.500 18 9.500 24h20c6-6 9.500-14.500 9.500-24 0-11.500-8.500-19-19.500-19Z" fill="' + c + '"/>' +
          '<path d="M50 31.500c-11 0-19.500 7.500-19.500 19 0 9.500 3.500 18 9.500 24M50 31.500c11 0 19.500 7.500 19.500 19 0 9.500-3.500 18-9.500 24" fill="none" stroke="' + o + '" stroke-width="1.500" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M30 24q8-9 20-9.500M25.500 40q-1.500 12 2 24M74.500 40q1.500 12-2 24" fill="none" stroke="' + l + '" stroke-width="1.400" stroke-linecap="round" opacity=".55"/>';
      case 'turbancroise':   // un turban aux plis croisés sur le front
        return '<path d="M25 42C21.500 21 36.500 9.500 50 9.500S78.500 21 75 42C67.500 36.500 59 34.500 50 34.500S32.500 36.500 25 42Z" fill="' + c + '"/>' +
          '<path d="M50 20.500 40.500 35.300c3-.500 6.200-.800 9.500-.800s6.500.300 9.500.800Z" fill="' + l + '"/>' +
          '<path d="M26.300 39C37 35 46 28 50 20.500 54 28 63 35 73.700 39M30.500 23.500C38 24 45 23 50 20.500 55 23 62 24 69.500 23.500M38 14q12-5 24 0M26.500 31.500c7 0 13.500-2.500 18.500-6M73.500 31.500c-7 0-13.500-2.500-18.500-6" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".7"/>';
      case 'gele':           // un grand foulard de tête noué
        return '<path d="M25.500 43C21 23 33.500 8.500 50 8.500S79 23 74.500 43C67.500 37.500 59 35 50 35s-17.500 2.500-24.500 8Z" fill="' + c + '"/>' +
          '<path d="M57 13.500c4-6.500 13-8.500 19.500-5 .5 6.500-4 12.500-12 15.500Z" fill="' + l + '"/>' +
          '<path d="M59.500 14.500q7-5 14.500-4M61.500 18q6-3.500 12.500-3.500" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M27 37c8-7 19-10 33-9M30 26.500c9-6.500 20-9 32-7M39.500 13.500c5-2 10.500-2.500 16-1.500" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".7"/>' +
          boules([[36, 32], [46.500, 23.500], [66.500, 29.500], [34.500, 21]], 2.300, '#ffd77a') + boules([[36, 32], [46.500, 23.500], [66.500, 29.500], [34.500, 21]], .9, '#3f8a5a') +
          boules([[41.500, 28.500], [56, 30], [69.500, 36.500], [43, 17], [29.500, 31.500]], 1.100, '#3f8a5a');
    }
    return '';
  }

  /* Ce qui passe derrière la tête (voiles, pans, volumes) : seulement pour quelques couvre-chefs */
  function chapeauDos(type, c) {
    var o = fonce(c, 0.18);
    switch (type) {
      case 'bonnetlettre':
        return '<path d="M30.500 36c-4.500 8.500-6.800 18.500-6.500 29M69.500 36c4.500 8.500 6.800 18.500 6.500 29" fill="none" stroke="#a8452f" stroke-width="2.600" stroke-linecap="round"/>' + boules([[24, 66.500], [76, 66.500]], 2.100, '#e8c15a');
      case 'fichu':
        return '<path d="M23.500 50C20.500 27 35.500 15 50 15s29.500 12 26.500 35c.800 9 .300 17-2 23.500-2 3-5.500 4.500-9.500 4.500H35c-4 0-7.500-1.500-9.500-4.500-2.300-6.500-2.800-14.500-2-23.500Z" fill="' + fonce(c, 0.1) + '"/>';
      case 'capuchon':
        return '<path d="M21.500 62C17 31 32.500 10.500 50 10.500S83 31 78.500 62c-.700 7-3 13-6.500 17.500H28c-3.500-4.500-5.800-10.500-6.500-17.500Z" fill="' + fonce(c, 0.42) + '"/>';
      case 'turbancroise':
        return '<path d="M31 35c-8 7-11.500 21-9.500 39 .900 3.500 5.700 3.500 6.400 0-1.200-14 .300-26 5.100-35Z" fill="' + fonce(c, 0.1) + '"/><path d="M25.500 50q-1.500 11-.500 22" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".6"/>';
      case 'gele':
        return '<path d="M22.500 41C17 20.500 30.500 5.500 50 5.500S83 20.500 77.500 41c-2 5.500-6 8.500-10 9.500h-35c-4-1-8-4-10-9.500Z" fill="' + o + '"/>';
    }
    return '';
  }

  /* ── Tenues : { dos, devant } (dessinées sous la tête) ── */
  var BUSTE = 'M11 101C11 85.500 25.500 78 42.500 76.200c4.500 3.200 10.500 3.200 15 0C74.500 78 89 85.500 89 101Z';
  function tenue(p, peau) {
    var c = p.teinte, o = fonce(c, 0.2), l = clair(c, 0.22), blanc = '#f7f3ea', s = '', dos = '';
    var base = '<path d="' + BUSTE + '" fill="' + c + '"/>';
    switch (p.tenue) {
      case 'toge':
        s = base + '<path d="M42.500 76.200c4.500 3.200 10.500 3.200 15 0l3 1L38 101H11c0-15.500 14.500-23 31.500-24.800Z" fill="' + l + '"/>' +
          '<path d="M57 79 38 101M28 82.500q-5 8-6 18.500M70 81q8 6 10 20" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>' +
          '<circle cx="62.500" cy="80.500" r="3" fill="#e8b84a"/><circle cx="62.500" cy="80.500" r="1.200" fill="#a8781e"/>';
        break;
      case 'stola':
        s = base + '<path d="M38.500 77.500C42 86 58 86 61.500 77.500l-4-1.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M38.500 77.500C42 86 58 86 61.500 77.500" fill="none" stroke="#c9a23a" stroke-width="1.800" stroke-linecap="round"/>' +
          '<path d="M30 81q-4 9-4.500 20M70 81q4 9 4.500 20M44 88q-1 7 0 13M56 88q1 7 0 13" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".45"/>' +
          '<circle cx="33" cy="80.500" r="2.600" fill="#c9a23a"/><circle cx="67" cy="80.500" r="2.600" fill="#c9a23a"/>';
        break;
      case 'tunique':
        s = base + '<path d="M42.500 76.200 50 88.500l7.500-12.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M41.500 76.500 50 90l8.500-13.500" fill="none" stroke="#e8c15a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M50 90v11" stroke="' + o + '" stroke-width="1.300" opacity=".5"/>';
        break;
      case 'habit':
        s = base + '<path d="M42 76.500 50 101 58 76.500c-5 3-11 3-16 0Z" fill="' + fonce(c, 0.32) + '"/>' +
          '<path d="M43.500 76.500c4 2.600 9 2.600 13 0l1.500 7-4 3.500 1 5-5 4.500-5-4.500 1-5-4-3.500Z" fill="' + blanc + '"/>' +
          '<path d="M45 84q5 3 10 0M46 90q4 2.500 8 0" fill="none" stroke="#cfc8b8" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M41 77.500 33.500 101M59 77.500 66.500 101" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".7"/>' +
          boules([[28, 92], [72, 92]], 1.500, '#e8c15a');
        break;
      case 'redingote':
        s = base + '<path d="M42.500 76.200 50 92l7.500-15.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M44 78.500c4 2 8 2 12 0l-1 5.500c-3.500 2-6.500 2-10 0Z" fill="' + (p.cravate || '#b84a3a') + '"/>' +
          (p.cravate === '#f7f3ea' ? '<path d="M44 78.500c4 2 8 2 12 0M45 84c3.500 2 6.500 2 10 0" fill="none" stroke="#cfc8b8" stroke-width="1" stroke-linecap="round"/>' : '') +
          '<path d="M36 74.500 42.500 76.200 48 90 40 101H30Z" fill="' + o + '"/><path d="M64 74.500 57.500 76.200 52 90 60 101H70Z" fill="' + o + '"/>' +
          '<path d="M36 74.500 31 80 37 84M64 74.500 69 80 63 84" fill="none" stroke="' + fonce(c, 0.4) + '" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'rabat':
        s = base + '<path d="M33 78.500c5-4 29-4 34 0l-3.500 10.500L50 82.500 36.500 89Z" fill="' + blanc + '"/>' +
          '<path d="M50 82.500V78M36.500 89 33 78.500M63.500 89 67 78.500" fill="none" stroke="#cfc8b8" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M50 84v17" stroke="' + clair(c, 0.2) + '" stroke-width="1.200" opacity=".6"/>' + boules([[50, 91.500], [50, 97]], 1.300, clair(c, 0.35));
        break;
      case 'fourrure':
        s = base + '<path d="M42.500 76.200 50 89l7.500-12.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M35 76c3-1.500 6-1 8 .5L49 92l-6 9H31c-2-9-1-18 4-25ZM65 76c-3-1.500-6-1-8 .5L51 92l6 9h12c2-9 1-18-4-25Z" fill="#8a6a4a"/>' +
          '<path d="M36 80l3 1M34.500 86l3 .5M35 93l3-.5M64 80l-3 1M65.500 86l-3 .5M65 93l-3-.5" stroke="#5e452e" stroke-width="1.200" stroke-linecap="round"/>';
        break;
      case 'bure':
        dos = '<ellipse cx="50" cy="76" rx="27" ry="11" fill="' + o + '"/>';
        s = base + '<path d="M33 80c5-7.500 29-7.500 34 0-5 6.500-29 6.500-34 0Z" fill="' + o + '"/>' +
          '<path d="M42.500 76.200 50 84l7.500-7.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M50 86.500v14.500" stroke="' + fonce(c, 0.35) + '" stroke-width="1.300" opacity=".6"/>' +
          '<path d="M47 92h6M50 89v8" stroke="#e8d6b0" stroke-width="1.600" stroke-linecap="round"/>';
        break;
      case 'costume':
        s = base + '<path d="M42.500 76.200 50 91l7.500-14.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          (p.noeud
            ? '<path d="M50 82 43.500 78.800q-1 3.200 0 6.600ZM50 82l6.500-3.200q1 3.200 0 6.600Z" fill="' + p.noeud + '"/><circle cx="50" cy="82" r="1.900" fill="' + fonce(p.noeud, 0.25) + '"/>' + boules([[50, 89.500], [50, 95]], 1.100, '#cfc8b8')
            : '<path d="M48.300 80.500h3.400l1.300 3-1.300 2.500 1.800 9-3.500 3.500-3.500-3.500 1.800-9-1.300-2.500Z" fill="' + (p.cravate || '#3b5f8f') + '"/>') +
          '<path d="M42.500 76.200 37 79l6 6-3 2.500 10 13.500M57.500 76.200 63 79l-6 6 3 2.500-10 13.500" fill="none" stroke="' + o + '" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>';
        if (p.fleur) {   // une fleur à la boutonnière
          s += '<path d="M33.500 91.500q-2.500 2.500-2.500 6" fill="none" stroke="#6fa858" stroke-width="1.300" stroke-linecap="round"/>' +
            boules([[33.500, 86.200], [36.200, 88.200], [35.200, 91.400], [31.800, 91.400], [30.800, 88.200]], 2, '#fbf6ea') + '<circle cx="33.500" cy="89.200" r="1.700" fill="#ffd77a"/>';
        }
        break;
      case 'pull':
        s = base + '<path d="M40 77c3 6.500 17 6.500 20 0l-2.500-.8c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M39.500 77.200c3.500 7.500 17.500 7.500 21 0" fill="none" stroke="' + l + '" stroke-width="2.200" stroke-linecap="round"/>';
        break;
      case 'colclaudine':
        s = base + '<path d="M50 80c-3-3.500-8-4.500-13-2.500 0 5.500 4 9 9.500 9 2-1.500 3.200-3.800 3.500-6.500ZM50 80c3-3.500 8-4.500 13-2.500 0 5.500-4 9-9.500 9-2-1.500-3.200-3.800-3.500-6.500Z" fill="' + blanc + '"/>' +
          '<circle cx="50" cy="84" r="2.400" fill="#d9a441"/>' + boules([[50, 91], [50, 96.500]], 1.200, l);
        break;
      case 'robe':
        s = base + '<path d="M33 79.500C39 90 61 90 67 79.500l-9.500-3.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M33 79.500C39 90 61 90 67 79.500" fill="none" stroke="' + blanc + '" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="0.100 3.400"/>' +
          '<path d="M33 79.500C39 90 61 90 67 79.500" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M50 88.500v12.500" stroke="' + o + '" stroke-width="1.200" opacity=".5"/>';
        break;
      case 'empire':
        s = base + '<path d="M35 78.500C40 87.500 60 87.500 65 78.500l-7.500-2.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M35 78.500C40 87.500 60 87.500 65 78.500" fill="none" stroke="' + blanc + '" stroke-width="2.200" stroke-linecap="round"/>' +
          '<path d="M24 95.500q26 5 52 0" fill="none" stroke="' + blanc + '" stroke-width="2.400" stroke-linecap="round" opacity=".9"/>' +
          '<path d="M14 92c3-7 8-10.500 14-12 2 3 2 7 0 10.500-4 2.500-9 3-14 1.500ZM86 92c-3-7-8-10.500-14-12-2 3-2 7 0 10.500 4 2.500 9 3 14 1.500Z" fill="' + l + '"/>';
        break;
      case 'robe60':
        s = base + '<path d="M39 77.200c3.500 8 18.500 8 22 0l-3.500-1c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M38.500 77.500c4 9 19 9 23 0" fill="none" stroke="' + blanc + '" stroke-width="1.100" stroke-linecap="round" opacity="0"/>' +
          boules([[40.500, 80.500], [43.500, 83], [47, 84.300], [50, 84.700], [53, 84.300], [56.500, 83], [59.500, 80.500]], 1.500, '#fbf6ea');
        break;
      case 'fraise': {
        var plis = [], a, an;
        for (a = 0; a < 14; a++) {
          an = a / 14 * 2 * Math.PI;
          plis.push([Math.round((50 + 21.5 * Math.cos(an)) * 10) / 10, Math.round((80.5 + 6.5 * Math.sin(an)) * 10) / 10]);
        }
        s = base + '<path d="M50 87v14" stroke="' + clair(c, 0.2) + '" stroke-width="1.200" opacity=".6"/>' + boules([[50, 93.500], [50, 98.500]], 1.300, clair(c, 0.4)) +
          '<path d="M27 86q-3 7-3.500 15M73 86q3 7 3.500 15" fill="none" stroke="' + clair(c, 0.2) + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>' +
          '<ellipse cx="50" cy="81.500" rx="23" ry="8" fill="#c9c0ac"/>' + boules(plis, 4.700, blanc) +
          '<ellipse cx="50" cy="80" rx="16.500" ry="4.300" fill="#ddd5c2"/>';
        break;
      }
      case 'hanfu': {
        var col = p.col || l, bord = fonce(col, 0.22);
        s = base + '<path d="M42.500 76.200c4.500 3.200 10.500 3.200 15 0L59 76.500 47.800 88.300 41 76.500Z" fill="' + peau + '"/>' +
          '<path d="M41 76.500 36 78.400 43.800 91.400 47.800 88.300Z" fill="' + col + '" stroke="' + bord + '" stroke-width=".8" stroke-linejoin="round"/>' +
          '<path d="M59 76.500 64 78.400 42.500 101h-8.500Z" fill="' + col + '" stroke="' + bord + '" stroke-width=".8" stroke-linejoin="round"/>' +
          '<path d="M24 86q-3 7-3.500 15M76 86q3 7 3.500 15" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      }
      case 'colhaut':
        s = base + '<path d="M40.300 70.500c5.700 3.600 13.700 3.600 19.400 0l.800 8c-6 3.600-15 3.600-21 0Z" fill="' + clair(c, 0.14) + '"/>' +
          '<path d="M40.300 70.500c5.700 3.600 13.700 3.600 19.400 0" fill="none" stroke="' + blanc + '" stroke-width="2.200" stroke-linecap="round" stroke-dasharray=".1 2.900"/>' +
          '<circle cx="50" cy="80.500" r="2.700" fill="#e8c15a"/><circle cx="50" cy="80.500" r="1.100" fill="#fff6d6"/>' +
          boules([[50, 87.500], [50, 92.500], [50, 97.500]], 1.100, clair(c, 0.35)) +
          '<path d="M26 85q-4 7-4.500 16M74 85q4 7 4.500 16M39 79q-3 1-5 3M61 79q3 1 5 3" fill="none" stroke="' + clair(c, 0.3) + '" stroke-width="1.200" stroke-linecap="round" opacity=".45"/>';
        break;
      case 'uniforme':
        s = base + '<path d="M42.500 76.200 50 91l7.500-14.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M48.300 80.500h3.400l1.300 3-1.300 2.500 1.500 5.500-3.200 3-3.200-3 1.500-5.500-1.300-2.500Z" fill="' + (p.cravate || '#141a2c') + '"/>' +
          '<path d="M42.500 76.200 37 79l6 6-3 2.500 10 13.500M57.500 76.200 63 79l-6 6 3 2.500-10 13.500" fill="none" stroke="' + clair(c, 0.25) + '" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>' +
          boules([[41.500, 95.500], [58.500, 95.500]], 1.700, '#e8c15a') +
          '<path d="M17 92.500h10M73 92.500h10M18 96h9M73 96h9" stroke="#e8c15a" stroke-width="1.300" stroke-linecap="round" opacity=".9"/>';
        break;
      case 'blouse':
        s = '<path d="' + BUSTE + '" fill="#f4f1ea"/>' +
          '<path d="M42.500 76.200 50 96l7.500-19.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + c + '"/>' +
          '<path d="M43.500 76.800c3.500 5.500 9.500 5.500 13 0-4 2.400-9 2.400-13 0Z" fill="' + peau + '"/>' +
          '<path d="M42.500 76.200 36.500 79l6 7.500-3 2L50 101M57.500 76.200 63.500 79l-6 7.500 3 2L50 101" fill="none" stroke="#c9c2b2" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M24 86q-3.500 7-4 15" fill="none" stroke="#c9c2b2" stroke-width="1.200" stroke-linecap="round"/>' +
          '<path d="M25.500 92.500h9v8.500h-9Z" fill="none" stroke="#c9c2b2" stroke-width="1.200" stroke-linejoin="round"/><path d="M28.500 89.500v5.500" stroke="#c9486a" stroke-width="1.700" stroke-linecap="round"/><path d="M31.500 90v5" stroke="#3d6fb0" stroke-width="1.700" stroke-linecap="round"/>';
        if (p.qipao) {   // le col montant d'une qipao sous la blouse
          s += '<path d="M41 71.300c5.500 3.300 12.500 3.300 18 0l1 6.800c-2 2.700-6 4.200-10 4.200s-8-1.500-10-4.200Z" fill="' + c + '"/>' +
            '<path d="M41 71.300c5.500 3.300 12.500 3.300 18 0" fill="none" stroke="' + clair(c, 0.45) + '" stroke-width="1.300" stroke-linecap="round"/>' +
            '<path d="M50 74v8.300" stroke="' + fonce(c, 0.35) + '" stroke-width="1.100"/>' +
            '<path d="M47.300 78.800h5.400" stroke="#e8c15a" stroke-width="1.500" stroke-linecap="round"/><circle cx="50" cy="78.800" r="1.300" fill="#e8c15a"/>';
        }
        break;
      case 'pullmontagne':
        s = base + '<path d="M17 93.500l5-4 5 4 5-4 5 4 5-4 4 3.200 4 -3.200 4 3.200 4-3.200 5 4 5-4 5 4 5-4 5 4" fill="none" stroke="#f6efe2" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>' +
          boules([[22, 97.500], [32, 97.500], [42, 97.500], [58, 97.500], [68, 97.500], [78, 97.500]], 1.100, '#f6efe2') +
          '<path d="M39.500 73c4 4 17 4 21 0l1 7c-5 4.500-18 4.500-23 0Z" fill="' + l + '"/>' +
          '<path d="M42.500 75.500v6.500M46.200 76.500v6.800M50 76.800v7M53.800 76.500v6.800M57.500 75.500v6.500" stroke="' + c + '" stroke-width="1" stroke-linecap="round" opacity=".7"/>';
        break;

      /* ── troisième promotion ── */
      case 'pullv':        // pull à col en V sur une chemise (liseré : le pull de cricket)
        s = base + '<path d="M38.500 77.500 50 92.500 61.500 77.500 57.500 76.200c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          (p.cravate
            ? '<path d="M48.300 80.500h3.400l1.300 3-1.300 2.500 1 3.500L50 92l-2.700-2.500 1-3.500-1.300-2.500Z" fill="' + p.cravate + '"/>'
            : '<path d="M44.300 77.200 50 84.500l5.700-7.300c-3.700 1.800-7.700 1.800-11.400 0Z" fill="' + peau + '"/>') +
          '<path d="M42.500 76.200 39.300 78.500 45.300 85 50 80.300ZM57.500 76.200 60.700 78.500 54.700 85 50 80.300Z" fill="' + blanc + '" stroke="#cfc8b8" stroke-width=".9" stroke-linejoin="round"/>' +
          '<path d="M38 77.800 50 93.500 62 77.800" fill="none" stroke="' + (p.lisere ? '#2f4f8a' : l) + '" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>' +
          (p.lisere ? '<path d="M35.200 79.300 50 98.500 64.800 79.300" fill="none" stroke="#b8402f" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
          '<path d="M24 88q-2.500 6-3 13M76 88q2.500 6 3 13" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".4"/>';
        break;
      case 'officier':     // habit à col montant galonné
        s = base + '<path d="M40.300 71c5.700 3.500 13.700 3.500 19.400 0l1.300 8c-6.500 3.800-15.500 3.800-22 0Z" fill="' + o + '"/>' +
          '<path d="M46.800 73.600 50 83l3.200-9.400c-2.100.5-4.300.5-6.400 0Z" fill="' + blanc + '"/>' +
          '<path d="M40.300 71c5.700 3.500 13.700 3.500 19.400 0M39 79c6.500 3.800 15.500 3.800 22 0" fill="none" stroke="#e8c15a" stroke-width="1.500" stroke-linecap="round"/>' +
          '<path d="M42.300 75.700l2.300 1M57.700 75.700l-2.300 1" stroke="#e8c15a" stroke-width="1.300" stroke-linecap="round"/>' +
          '<path d="M50 83v18" stroke="' + o + '" stroke-width="1.300" opacity=".8"/>' + boules([[50, 87.500], [50, 93], [50, 98.500]], 1.500, '#e8c15a') +
          '<path d="M25 86q-3 7-3.500 15M75 86q3 7 3.500 15" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
          (p.etoile ? '<path d="M33.500 86.500l1.400 3.100 3.100 1.400-3.100 1.400-1.400 3.100-1.400-3.100-3.100-1.400 3.100-1.400Z" fill="#e9edf5"/><path d="M30.300 87.800l6.400 6.400M36.700 87.800l-6.400 6.400" stroke="#e9edf5" stroke-width="1.300" stroke-linecap="round"/><circle cx="33.500" cy="91" r="1.700" fill="#b8322e"/>' : '');
        break;
      case 'chemisier':    // veste et col de chemisier
        s = base + '<path d="M42.500 76.200 50 88l7.500-11.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M42.500 76.200 35.800 78.600 40.800 88.500 50 88ZM57.500 76.200 64.200 78.600 59.200 88.500 50 88Z" fill="' + blanc + '" stroke="#cfc8b8" stroke-width=".9" stroke-linejoin="round"/>' +
          '<path d="M50 88v13" stroke="' + o + '" stroke-width="1.300" opacity=".7"/>' +
          (p.broche
            ? '<circle cx="50" cy="89" r="2.700" fill="#e8c15a"/><circle cx="50" cy="89" r="1.200" fill="#9cc3e6"/>' + boules([[50, 96]], 1.200, l)
            : boules([[50, 92], [50, 97]], 1.200, l)) +
          '<path d="M25 86q-3 7-3.500 15M75 86q3 7 3.500 15" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'colmao':       // veste boutonnée à col droit
        s = base + '<path d="M40.500 71.500c5.500 3.400 13.500 3.400 19 0l1 7c-6 3.600-15 3.600-21 0Z" fill="' + clair(c, 0.16) + '" stroke="' + o + '" stroke-width=".8" stroke-linejoin="round"/>' +
          '<path d="M48.200 73.700 50 79.500l1.800-5.800c-1.200.2-2.400.2-3.600 0Z" fill="' + peau + '"/>' +
          '<path d="M50 80v21" stroke="' + o + '" stroke-width="1.300" opacity=".8"/>' + boules([[50, 85], [50, 91], [50, 97]], 1.400, fonce(c, 0.4)) +
          (p.poches ? '<path d="M26.500 88.500h11v3l-5.500 2.300-5.500-2.300Z" fill="' + o + '"/><circle cx="32" cy="91" r="1" fill="' + fonce(c, 0.5) + '"/>' : '') +
          '<path d="M23 87q-2.500 6.500-3 14M77 87q2.500 6.500 3 14" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'chape':        // la chape d'un évêque, fermée par un fermail
        s = base + '<path d="M42.500 76.200 46 101h8l3.500-24.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M42.500 76.200 36.500 78 40.500 101h6ZM57.500 76.200 63.500 78 59.500 101h-6Z" fill="#d9a441"/>' +
          boules([[40.500, 84], [42, 91.500], [43.300, 98.500], [59.500, 84], [58, 91.500], [56.700, 98.500]], 1.100, '#b8402f') +
          '<path d="M43 85.500h14" stroke="#a8781e" stroke-width="2.600" stroke-linecap="round"/><circle cx="50" cy="85.500" r="3.200" fill="#e8c15a"/><circle cx="50" cy="85.500" r="1.400" fill="#58d6bd"/>' +
          '<path d="M27 84q-4 8-4.500 17M73 84q4 8 4.500 17" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'ousekh':       // lin blanc et large collier égyptien
        s = base + '<path d="M38.500 77.200C42 86 58 86 61.500 77.200l-4-1c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M30.300 79.500C36 96.500 64 96.500 69.700 79.500" fill="none" stroke="#c2553a" stroke-width="3.400"/>' +
          '<path d="M33.600 78.600C38.500 92.300 61.500 92.300 66.400 78.600" fill="none" stroke="#2f9fb5" stroke-width="3.400"/>' +
          '<path d="M36.800 77.800C41 88.200 59 88.200 63.200 77.800" fill="none" stroke="#e8c15a" stroke-width="3.200"/>' +
          '<path d="M28.400 80.300C34.500 99.300 65.500 99.300 71.600 80.300" fill="none" stroke="#e8c15a" stroke-width="1.500" stroke-linecap="round"/>' +
          '<path d="M33.600 78.600C38.500 92.300 61.500 92.300 66.400 78.600" fill="none" stroke="#d6f6ff" stroke-width="1" stroke-linecap="round" stroke-dasharray=".1 3.200" opacity=".8"/>' +
          '<path d="M22 88q-2.500 6-3 13M78 88q2.500 6 3 13" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'sari': {       // corsage et pan de sari drapé sur l'épaule
        var corsage = p.col || o;
        s = '<path d="' + BUSTE + '" fill="' + corsage + '"/>' +
          '<path d="M37.500 77.800C41 88 59 88 62.500 77.800l-5-1.600c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M37.500 77.800C41 88 59 88 62.500 77.800" fill="none" stroke="' + clair(corsage, 0.3) + '" stroke-width="1.400" stroke-linecap="round"/>' +
          '<path d="M41.500 80.800q8.500 6 17 0" fill="none" stroke="#e8c15a" stroke-width="1.200" stroke-linecap="round"/><circle cx="50" cy="84" r="1.300" fill="#e8c15a"/>' +
          '<path d="M61.500 77.200C75 79.500 86.500 86 89 101H20c9-10.500 23.500-19 41.500-23.800Z" fill="' + c + '"/>' +
          '<path d="M20 101c9-10.500 23.500-19 41.500-23.800" fill="none" stroke="#e8c15a" stroke-width="2.600" stroke-linecap="round"/>' +
          '<path d="M33 101c8-8 19-14.500 32-19M47 101c6.500-6 14.500-11 24-14.500" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      }
      case 'caftan':       // manteau ouvert sur une chemise claire
        s = base + '<path d="M42.500 76.200 46 101h8l3.500-24.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + (p.col || '#efe4cc') + '"/>' +
          '<path d="M44 78.300c4 2 8 2 12 0" fill="none" stroke="#c9b98f" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M42.500 76.200 37 77.800 41 101h5ZM57.500 76.200 63 77.800 59 101h-5Z" fill="' + o + '"/>' +
          boules([[40.700, 82.500], [41.900, 89], [43, 95.500], [59.300, 82.500], [58.100, 89], [57, 95.500]], 1, '#e8c15a') +
          '<path d="M27 84q-4 8-4.500 17M73 84q4 8 4.500 17" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'kitenge':      // robe de tissu imprimé à large encolure
        s = base + '<path d="M38 77.600C41.500 87.300 58.500 87.300 62 77.600l-4.500-1.400c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M37.300 77.900C41 88.700 59 88.700 62.700 77.900" fill="none" stroke="#ffd77a" stroke-width="3.200" stroke-linecap="round"/>' +
          '<path d="M37.300 77.900C41 88.700 59 88.700 62.700 77.900" fill="none" stroke="#e2742f" stroke-width="1.300" stroke-linecap="round" stroke-dasharray=".1 3"/>' +
          boules([[25, 91.500], [39.500, 96], [61, 96.500]], 3.700, '#ffd77a') + boules([[25, 91.500], [39.500, 96], [61, 96.500]], 1.700, '#e2742f') +
          '<path d="M30.500 83.500l2 2.500-2 2.500-2-2.500ZM50 91.500l2 2.500-2 2.500-2-2.500ZM16.500 96l2 2.500-2 2.500-2-2.500ZM69.500 84l2 2.500-2 2.500-2-2.500Z" fill="' + l + '"/>';
        break;
    }
    return { dos: dos, devant: s };
  }

  /* ── Accessoires (par-dessus tout) ── */
  function accessoire(type, p) {
    switch (type) {
      case 'laurier': {
        var f = '', feuilles = [[27, 40, -60], [28.500, 33, -45], [32, 27, -30], [37, 22.500, -15], [73, 40, 60], [71.500, 33, 45], [68, 27, 30], [63, 22.500, 15]];
        feuilles.forEach(function (q) {
          f += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="2.300" ry="4.600" fill="#6fa858" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>';
        });
        return f;
      }
      case 'bandeau':
        return '<path d="M29.800 38.500C36 33.500 43 31.500 50 31.500s14 2 20.200 7" fill="none" stroke="#d9a441" stroke-width="2.600" stroke-linecap="round"/>';
      case 'diademe':
        return '<path d="M32 33C38 27.500 44 25.500 50 25.500s12 2 18 7.500" fill="none" stroke="#e8c15a" stroke-width="2.200" stroke-linecap="round"/>' +
          '<circle cx="50" cy="25" r="2.600" fill="#e8c15a"/><circle cx="50" cy="25" r="1.100" fill="#fff6d6"/>';
      case 'lunettes':
        return '<circle cx="41.500" cy="50.300" r="6.200" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.500"/><circle cx="58.500" cy="50.300" r="6.200" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.500"/>' +
          '<path d="M47.700 49.800q2.300-1.500 4.600 0M35.300 49.500 30 48M64.700 49.500 70 48" fill="none" stroke="' + ENCRE + '" stroke-width="1.500" stroke-linecap="round"/>';
      case 'lunettespapillon':
        return '<path d="M34.500 47.500c0-3 12.500-3 13.200 1.500.5 3.500-2 6.500-6.200 6.500s-7-3.500-7-8ZM65.500 47.500c0-3-12.500-3-13.200 1.500-.5 3.500 2 6.500 6.200 6.500s7-3.500 7-8Z" fill="#fff" fill-opacity=".16" stroke="#3a2a4a" stroke-width="1.600" stroke-linejoin="round"/>' +
          '<path d="M47.700 49.500q2.300-1.200 4.600 0M34.500 47.500 30 46.500M65.500 47.500 70 46.500" fill="none" stroke="#3a2a4a" stroke-width="1.600" stroke-linecap="round"/>';
      case 'tilak':
        return '<ellipse cx="50" cy="40" rx="1.300" ry="2.600" fill="#d8402f"/>';
      case 'ruban':
        return '<path d="M30.500 36C37 30.500 43.500 28.500 50 28.500s13 2 19.500 7.500" fill="none" stroke="#f3e9d2" stroke-width="2.400" stroke-linecap="round"/>';
      case 'collierruban':
        return '<path d="M50 15.500c-3-4.500-9-5.500-10.500-2.500s2 7 10.500 2.500c8.500 4.500 12 .500 10.500-2.500S53 11 50 15.500Z" fill="#3f6fb5"/><circle cx="50" cy="15.500" r="2.300" fill="#2c4f86"/>' +
          '<path d="M42.800 70.500c4.500 3 10 3 14.400 0" fill="none" stroke="#2b2233" stroke-width="2.400" stroke-linecap="round"/><circle cx="50" cy="73.300" r="1.800" fill="#e8c15a"/>';
      case 'pincenez':
        return '<ellipse cx="41.500" cy="50.300" rx="5.300" ry="4.700" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.300"/><ellipse cx="58.500" cy="50.300" rx="5.300" ry="4.700" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.300"/>' +
          '<path d="M46.700 49q3.300-2.600 6.600 0" fill="none" stroke="' + ENCRE + '" stroke-width="1.300" stroke-linecap="round"/>' +
          '<path d="M63.800 51.500q3 6 1.500 14" fill="none" stroke="' + ENCRE + '" stroke-width=".8" stroke-linecap="round" opacity=".7"/>';
      case 'lunettesepaisses':
        return '<rect x="34.300" y="44.800" width="13.400" height="11" rx="3.600" fill="#fff" fill-opacity=".14" stroke="' + ENCRE + '" stroke-width="2.300"/><rect x="52.300" y="44.800" width="13.400" height="11" rx="3.600" fill="#fff" fill-opacity=".14" stroke="' + ENCRE + '" stroke-width="2.300"/>' +
          '<path d="M47.700 49.500q2.300-1.300 4.600 0M34.300 48.500 30 47.300M65.700 48.500 70 47.300" fill="none" stroke="' + ENCRE + '" stroke-width="2" stroke-linecap="round"/>';
      case 'pipe':
        return '<path d="M55 62.600 66 67.500" stroke="#3a2a20" stroke-width="2.300" stroke-linecap="round"/>' +
          '<path d="M64.300 62h7.400l-1 8a2.800 2.800 0 0 1-5.400 0Z" fill="#7a4a2c"/><path d="M64.300 62h7.400" stroke="#3a2a20" stroke-width="1.400" stroke-linecap="round"/>' +
          '<path d="M68 58.500c-2-2.500 1.500-4-.5-7s1-4 0-6" fill="none" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".45"/>';
      case 'coiffe':
        return '<path d="M30.500 34C35 22.500 42.500 18 50 18s15 4.500 19.500 16c-5.800-4.500-12.300-6.500-19.500-6.500S36.300 29.500 30.500 34Z" fill="#f8f4ea"/>' +
          boules([[33, 29.500], [37, 24], [42.500, 20.300], [50, 19], [57.500, 20.300], [63, 24], [67, 29.500]], 3, '#f8f4ea') +
          '<path d="M34 31c5-4.500 10.500-6.500 16-6.500s11 2 16 6.500" fill="none" stroke="#d9cfe6" stroke-width="1.200" stroke-linecap="round" stroke-dasharray=".1 2.700"/>' +
          '<path d="M50 20.500c-3-4-8.500-4.500-9.500-2s2.500 5.500 9.500 2c7 3.500 10.500.500 9.500-2s-6.500-2-9.500 2Z" fill="#7fa6d9"/><circle cx="50" cy="20.500" r="2" fill="#4f79b5"/>';
      case 'perles':
        return boules([[42.500, 77.500], [45, 80], [48.300, 81.300], [51.700, 81.300], [55, 80], [57.500, 77.500]], 1.350, '#fbf6ea');
      case 'medaille':
        return '<path d="M62 84l3 7M68 84l-3 7" stroke="#b8322e" stroke-width="2" stroke-linecap="round"/><circle cx="65" cy="93" r="3" fill="#e8c15a"/><circle cx="65" cy="93" r="1.200" fill="#a8781e"/>';

      /* ── troisième promotion ── */
      case 'lunettesor':       // fines lunettes ovales à monture dorée
        return '<ellipse cx="41.500" cy="50.300" rx="5.900" ry="5.100" fill="#fff" fill-opacity=".16" stroke="#c9a23a" stroke-width="1.300"/><ellipse cx="58.500" cy="50.300" rx="5.900" ry="5.100" fill="#fff" fill-opacity=".16" stroke="#c9a23a" stroke-width="1.300"/>' +
          '<path d="M47.400 49.500q2.600-1.700 5.200 0M35.600 49.500 30 48M64.400 49.500 70 48" fill="none" stroke="#c9a23a" stroke-width="1.300" stroke-linecap="round"/>';
      case 'grandeslunettes':  // les grandes montures des années 1970
        return '<circle cx="40.900" cy="51" r="7.500" fill="#fff" fill-opacity=".16" stroke="#8a5a3c" stroke-width="1.600"/><circle cx="59.100" cy="51" r="7.500" fill="#fff" fill-opacity=".16" stroke="#8a5a3c" stroke-width="1.600"/>' +
          '<path d="M48.300 49.300q1.700-1.100 3.400 0M33.500 49.800 30 48.300M66.500 49.800 70 48.300" fill="none" stroke="#8a5a3c" stroke-width="1.600" stroke-linecap="round"/>';
      case 'loup':             // un loup de papier, pour rester incognito
        return '<path d="M31.200 47.300 28.300 45.800M68.800 47.300 71.700 45.800" stroke="' + ENCRE + '" stroke-width=".9" stroke-linecap="round" opacity=".7"/>' +
          '<path fill-rule="evenodd" d="M31 45.300c0-2.200 2.200-3.600 4.800-3.600h28.400c2.600 0 4.800 1.400 4.800 3.600 0 6.500-3.700 11.400-9.900 11.400-3.700 0-6.800-2-9.100-5.200-2.300 3.200-5.400 5.200-9.100 5.200-6.200 0-9.900-4.900-9.900-11.400ZM37.100 50.300a4.400 4 0 1 0 8.800 0a4.400 4 0 1 0-8.800 0ZM54.100 50.300a4.400 4 0 1 0 8.800 0a4.400 4 0 1 0-8.800 0Z" fill="#fbf6ea" stroke="#cfc8b8" stroke-width=".8" stroke-linejoin="round"/>' +
          '<path d="M46.500 43.800q3.500 1.300 7 0" fill="none" stroke="#cfc8b8" stroke-width="1" stroke-linecap="round"/>';
      case 'epingles':         // épingles et fleurs dans le chignon
        return '<path d="M37.500 12.500h25" stroke="#e8c15a" stroke-width="1.600" stroke-linecap="round"/><path d="M62 12.500v5.500" stroke="#e8c15a" stroke-width="1.100" stroke-linecap="round"/><circle cx="62" cy="19.500" r="1.700" fill="#58d6bd"/>' +
          boules([[37.500, 10], [39.900, 11.700], [39, 14.500], [36, 14.500], [35.100, 11.700]], 1.800, '#ff9fb0') + '<circle cx="37.500" cy="12.500" r="1.400" fill="#ffd77a"/>' +
          boules([[32.500, 26.500], [34.400, 27.900], [33.700, 30.100], [31.300, 30.100], [30.600, 27.900]], 1.400, '#fbf6ea') + '<circle cx="32.500" cy="28.500" r="1.100" fill="#ff9fb0"/>';
      case 'bindi':            // bindi et boucles d'oreilles
        return '<circle cx="50" cy="39.800" r="1.800" fill="#d8402f"/>' +
          '<circle cx="27.700" cy="56.300" r="1.500" fill="#e8c15a"/><path d="M26 58.300h3.400l.9 3.200h-5.200Z" fill="#e8c15a"/><circle cx="72.300" cy="56.300" r="1.500" fill="#e8c15a"/><path d="M70.600 58.300h3.400l.9 3.200h-5.200Z" fill="#e8c15a"/>';
      case 'creoles':          // grandes boucles d'oreilles
        return '<circle cx="27.500" cy="58.300" r="3.100" fill="none" stroke="#e8c15a" stroke-width="1.500"/><circle cx="72.500" cy="58.300" r="3.100" fill="none" stroke="#e8c15a" stroke-width="1.500"/>';
    }
    return '';
  }

  /* ── Petit objet tenu près de l'épaule ── */
  function objet(type) {
    var s = '', disque = '<circle r="10.300" fill="#1d1838"/><circle r="10.300" fill="none" stroke="#e8c15a" stroke-width="1.100" opacity=".85"/>';
    var or = '#ffd77a';
    switch (type) {
      case 'crible':
        s = '<circle r="9.500" fill="#c9a26a"/><circle r="7" fill="#f3e6c8"/>' +
          '<path d="M-6 -2.500h12M-6 2.500h12M-2.500 -6v12M2.500 -6v12" stroke="#a8824a" stroke-width="1"/>';
        break;
      case 'triangle':   // triangle de Sierpiński
        s = '<path d="M0 -10 11 8.500h-22Z" fill="' + or + '" stroke="#a8781e" stroke-width=".9" stroke-linejoin="round"/>' +
          '<path d="M-5.500 -.750h11L0 8.500ZM-2.750 -5.400h5.500L0 -.750ZM-8.250 3.900h5.500L-5.500 8.500ZM2.750 3.900h5.500L5.500 8.500Z" fill="#4a3a6a"/>';
        break;
      case 'des':
        s = '<g transform="rotate(-14 -3 2)"><rect x="-10" y="-5" width="11" height="11" rx="2.600" fill="#fbf6ea" stroke="#b9ae98" stroke-width=".8"/>' +
          '<circle cx="-7" cy="-2" r="1.100" fill="#2b2233"/><circle cx="-4.500" cy=".500" r="1.100" fill="#2b2233"/><circle cx="-2" cy="3" r="1.100" fill="#2b2233"/></g>' +
          '<g transform="rotate(16 6 -3)"><rect x="1" y="-9" width="10" height="10" rx="2.400" fill="#e0483e" stroke="#9a2a24" stroke-width=".8"/>' +
          '<circle cx="3.800" cy="-6.200" r="1" fill="#fff"/><circle cx="8.200" cy="-1.800" r="1" fill="#fff"/><circle cx="8.200" cy="-6.200" r="1" fill="#fff"/><circle cx="3.800" cy="-1.800" r="1" fill="#fff"/></g>';
        break;
      case 'spirale':    // la spirale de Bernoulli
        s = disque + '<path d="M-.800 .300a1.100 1.100 0 0 1 2.200 0a2.200 2.200 0 0 1-4.400 0a3.300 3.300 0 0 1 6.600 0a4.400 4.400 0 0 1-8.800 0a5.500 5.500 0 0 1 11 0a6.600 6.600 0 0 1-13.200 0" fill="none" stroke="' + or + '" stroke-width="1.500" stroke-linecap="round"/>';
        break;
      case 'toupie':
        s = '<path d="M-8 6q8 3.500 16 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".5"/>' +
          '<rect x="-1.200" y="-10.500" width="2.400" height="6" rx="1.200" fill="#8a5a2c"/>' +
          '<path d="M-8 -5.500q8-2.500 16 0c0 5-4 10-8 14.500-4-4.500-8-9.500-8-14.500Z" fill="#e2894f"/>' +
          '<path d="M-7.500 -2.500q7.500 2.500 15 0l-1.200 3.200q-6.300 2-12.600 0Z" fill="#ffd77a"/>' +
          '<ellipse cx="0" cy="-5.500" rx="8" ry="1.900" fill="#f2a877"/>';
        break;
      case 'livre':
        s = '<g transform="rotate(-10)"><rect x="-8" y="-9.500" width="15" height="19" rx="1.800" fill="#7a3d8f"/><rect x="-8" y="-9.500" width="3.200" height="19" rx="1.500" fill="#5a2a6c"/>' +
          '<path d="M6 -8.500v17" stroke="#f3e6c8" stroke-width="1.400"/><rect x="-2.500" y="-5.500" width="6.500" height="4.500" rx=".8" fill="#e8c15a"/>' +
          '<path d="M-2.500 2.500h6.500M-2.500 5h4.500" stroke="#c9a5d9" stroke-width="1" stroke-linecap="round"/></g>';
        break;
      case 'bug':        // la mite de Grace Hopper
        s = '<path d="M0 -2.500C-4 -9-11 -7.500-10.500 -2.500S-4 3.500 0 1Z M0 -2.500C4 -9 11 -7.500 10.500 -2.500S4 3.500 0 1Z" fill="#d9bb86"/>' +
          '<path d="M0 1C-3.500 1-8 4-7 7.500s5.500 1.500 7-2.500ZM0 1c3.500 0 8 3 7 6.500S1.500 9 0 5Z" fill="#c2a06a"/>' +
          '<circle cx="-6" cy="-3" r="1.300" fill="#8a6a3c"/><circle cx="6" cy="-3" r="1.300" fill="#8a6a3c"/>' +
          '<ellipse cx="0" cy="1" rx="1.700" ry="6" fill="#5b3a27"/>' +
          '<path d="M-.5 -5q-1.500-3-4-4M.5 -5q1.500-3 4-4" fill="none" stroke="#5b3a27" stroke-width=".9" stroke-linecap="round"/>';
        break;
      case 'hanoi':
        s = '<rect x="-1.100" y="-10" width="2.200" height="17" rx="1.100" fill="#a8743a"/><rect x="-10" y="6.500" width="20" height="3" rx="1.500" fill="#8a5a2c"/>' +
          '<rect x="-8.500" y="2.300" width="17" height="4" rx="2" fill="#ff7d6e"/><rect x="-6.300" y="-1.900" width="12.600" height="4" rx="2" fill="#ffd77a"/><rect x="-4" y="-6.100" width="8" height="4" rx="2" fill="#58d6bd"/>';
        break;
      case 'baguettes':  // les baguettes à calculer chinoises
        s = disque + '<path d="M-6 -5v5M-3.500 -5v5M-1 -5v5M-6.500 3.500h6M-6.500 6h6M3 -6h5M5.500 -4v6M2.500 4.500h6" stroke="' + or + '" stroke-width="1.500" stroke-linecap="round"/>';
        break;
      case 'infini':
        s = disque + '<path d="M0 0c-2-3.300-7-3.800-7 0s5 3.300 7 0 7-3.800 7 0-5 3.300-7 0Z" fill="none" stroke="' + or + '" stroke-width="1.900" stroke-linejoin="round"/>';
        break;
      case 'reglettes':  // les bâtons de Napier
        s = '<g transform="rotate(8)">' + [-8.500, -2.500, 3.500].map(function (x, i) {
          return '<rect x="' + x + '" y="-10" width="5" height="19" rx="1" fill="' + ['#f3e6c8', '#ead9b4', '#f3e6c8'][i] + '" stroke="#a8824a" stroke-width=".7"/>' +
            '<path d="M' + x + ' -5h5M' + x + ' -.500h5M' + x + ' 4h5M' + x + ' -.500l5 -4.500M' + x + ' 4l5 -4.500" stroke="#a8824a" stroke-width=".6"/>';
        }).join('') + '</g>';
        break;
      case 'pi':
        s = disque + '<path d="M-6 -3.500q1.500-1.500 3.500-1.500h8.500M-2.300 -5c0 4.500-.700 7.500-2.700 10M2.700 -5c-.200 5 .300 8 3 9.500" fill="none" stroke="' + or + '" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'fractale':   // l'ensemble de Mandelbrot
        s = disque + '<g fill="' + or + '"><path d="M-1.200 0C-1.200 -3.800 1.500 -6.200 4.300 -5.600 7.300 -4.900 8.300 -2 8.300 0S7.300 4.900 4.300 5.600C1.500 6.200 -1.200 3.800 -1.200 0Z"/>' +
          '<circle cx="-3.800" cy="0" r="2.500"/><circle cx="-7.100" cy="0" r="1.100"/><circle cx="1.300" cy="-5.900" r="1.200"/><circle cx="1.300" cy="5.900" r="1.200"/><circle cx="-3.800" cy="-3.200" r=".8"/><circle cx="-3.800" cy="3.200" r=".8"/></g>';
        break;
      case 'planeur':    // le planeur du jeu de la vie
        s = disque + '<path d="M-6.300 -6.300h12.600v12.600h-12.600ZM-2.100 -6.300v12.600M2.100 -6.300v12.600M-6.300 -2.100h12.600M-6.300 2.100h12.600" fill="none" stroke="#fff" stroke-width=".5" opacity=".3"/>' +
          '<g fill="#6fd08c"><rect x="-1.800" y="-6" width="3.600" height="3.600" rx=".7"/><rect x="2.400" y="-1.800" width="3.600" height="3.600" rx=".7"/>' +
          '<rect x="-6" y="2.400" width="3.600" height="3.600" rx=".7"/><rect x="-1.800" y="2.400" width="3.600" height="3.600" rx=".7"/><rect x="2.400" y="2.400" width="3.600" height="3.600" rx=".7"/></g>';
        break;
      case 'tasse':
        s = '<path d="M-3.500 -6.500q-1.500-2 0-4M1 -6.500q-1.500-2 0-4" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
          '<ellipse cx="-1" cy="8.300" rx="9.500" ry="1.900" fill="#d9cfbb"/>' +
          '<path d="M5 -1.500h1.800a2.900 2.900 0 0 1 0 5.800H4.500" fill="none" stroke="#fbf6ea" stroke-width="1.900" stroke-linecap="round"/>' +
          '<path d="M-7.500 -4h13v5.500a6.500 6.500 0 0 1-13 0Z" fill="#fbf6ea"/><ellipse cx="-1" cy="-4" rx="6.500" ry="1.600" fill="#6a4128"/>';
        break;
      case 'polygone':   // le polygone de Liu Hui dans son cercle
        s = disque + '<circle r="7" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/>' +
          '<path d="M7 0 3.500 6.060-3.500 6.060-7 0-3.500 -6.060 3.500 -6.060Z" fill="none" stroke="' + or + '" stroke-width="1.500" stroke-linejoin="round"/><circle r="1" fill="' + or + '"/>';
        break;
      case 'points':     // le triangle de Tartaglia
        s = disque + '<g fill="' + or + '"><circle cx="0" cy="-5.700" r="1.350"/><circle cx="-2.200" cy="-1.900" r="1.350"/><circle cx="2.200" cy="-1.900" r="1.350"/>' +
          '<circle cx="-4.400" cy="1.900" r="1.350"/><circle cx="0" cy="1.900" r="1.350"/><circle cx="4.400" cy="1.900" r="1.350"/>' +
          '<circle cx="-6.600" cy="5.700" r="1.350"/><circle cx="-2.200" cy="5.700" r="1.350"/><circle cx="2.200" cy="5.700" r="1.350"/><circle cx="6.600" cy="5.700" r="1.350"/></g>';
        break;

      /* ── les attributs des rivaux ── */
      case 'lunette':    // la lunette de Galilée
        s = '<path d="M6.500 -9.500l.9 2.100 2.100.9-2.100.9-.9 2.100-.9-2.100-2.100-.9 2.100-.9Z" fill="#fff6d6"/>' +
          '<g transform="rotate(-32)"><rect x="-11" y="-1.900" width="10" height="3.800" rx="1" fill="#8a5a2c"/><rect x="-2" y="-2.800" width="11" height="5.600" rx="1.200" fill="#a8743a"/>' +
          '<rect x="-2.600" y="-3.200" width="2" height="6.400" rx=".8" fill="#e8c15a"/><rect x="7.600" y="-3.300" width="2" height="6.600" rx=".8" fill="#e8c15a"/><rect x="-11.600" y="-2.300" width="1.600" height="4.600" rx=".7" fill="#e8c15a"/></g>';
        break;
      case 'barometre':  // le tube de mercure de Torricelli
        s = '<rect x="-2" y="-11" width="4" height="18" rx="2" fill="#e9f3f5" stroke="#9fb6bd" stroke-width=".8"/><rect x="-1.100" y="-4" width="2.200" height="11" fill="#9aa3b0"/>' +
          '<path d="M3.200 -7.500h2M3.200 -4h2M3.200 -.500h2" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M-8.500 4.500h17l-1.500 5.500h-14Z" fill="#7a5a3c"/><ellipse cx="0" cy="4.500" rx="8.500" ry="1.700" fill="#b9c1cc"/><rect x="-2" y="2" width="4" height="3" fill="#e9f3f5"/><rect x="-1.100" y="2" width="2.200" height="3" fill="#9aa3b0"/>';
        break;
      case 'pendule':    // le pendule de Huygens
        s = '<path d="M-7.500 6.500q7.500 4.500 15 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-dasharray=".1 2.600" opacity=".7"/>' +
          '<rect x="-6" y="-11" width="12" height="2.600" rx="1.300" fill="#8a5a2c"/>' +
          '<path d="M0 -9 5 5" stroke="#f3e6c8" stroke-width="1.200" stroke-linecap="round"/><circle cx="5.300" cy="5.800" r="4.200" fill="#e8c15a"/><circle cx="4.200" cy="4.700" r="1.300" fill="#fff6d6"/>';
        break;
      case 'fiole':      // le ballon à col de cygne de Pasteur
        s = '<path d="M-2.500 -3v-4.500c0-3 2.500-4 4.500-2.800s2.500 4 5 4 3-1.500 3-1.500" fill="none" stroke="#cfe6ec" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="-2.500" cy="3.200" r="7" fill="#e6f3f6" stroke="#9fc3cc" stroke-width=".9"/>' +
          '<path d="M-9.200 4.300h13.400a6.800 6.800 0 0 1-13.400 0Z" fill="#e2a94a"/><path d="M-6.500 -.500q1-2.500 3-3" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>';
        break;
      case 'eclair':
        s = '<circle r="10" fill="#ffd77a" opacity=".2"/>' +
          '<path d="M2.500 -10.500-6 1.500h5L-2.500 10.500 6.500 -2.500h-5Z" fill="#ffd77a" stroke="#b5821a" stroke-width=".9" stroke-linejoin="round"/>';
        break;
      case 'pinson':     // un pinson des Galápagos
        s = '<path d="M-1 7.500v2.500M2 7.500v2.500" stroke="#e8b84a" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M-4.500 1.500-11 4.500l5.500 1.500Z" fill="#6a4f38"/>' +
          '<ellipse cx="0" cy="2.500" rx="6.800" ry="5.300" fill="#a8845a" transform="rotate(-18 0 2.500)"/>' +
          '<path d="M-4.500 1q4-1.500 7.500 1.500-3 4-7 2Z" fill="#7a5a3c"/>' +
          '<circle cx="5" cy="-3.500" r="4.200" fill="#8f6c46"/><path d="M8.300 -5.300l4.200 1.800-4 1.900Z" fill="#e8b84a"/>' +
          '<circle cx="6.200" cy="-4.300" r=".95" fill="#2b2233"/><ellipse cx="1.500" cy="5.500" rx="3.500" ry="1.800" fill="#e6d2b0" opacity=".8"/>';
        break;
      case 'ballon':     // le ballon de chimie de Lavoisier
        s = '<rect x="-2.200" y="-10.500" width="4.400" height="8" fill="#e6f3f6" stroke="#9fc3cc" stroke-width=".9"/><rect x="-3.200" y="-11.300" width="6.400" height="2" rx="1" fill="#cfe6ec"/>' +
          '<circle cx="0" cy="3" r="7.200" fill="#e6f3f6" stroke="#9fc3cc" stroke-width=".9"/><rect x="-1.700" y="-4.200" width="3.400" height="2" fill="#e6f3f6"/>' +
          '<path d="M-6.900 4h13.800a7 7 0 0 1-13.800 0Z" fill="#58d6bd"/><circle cx="-2" cy="2" r=".9" fill="#58d6bd"/><circle cx="1.500" cy="-.500" r=".7" fill="#58d6bd"/>' +
          '<path d="M-4.500 -.500q1-2.200 3-2.700" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>';
        break;
      case 'tableau': {  // le tableau périodique
        var cases = '', teintes = ['#ff7d6e', '#ffd77a', '#58d6bd', '#9cc3e6', '#c4a8fb'], i, j;
        for (j = 0; j < 3; j++) for (i = 0; i < 4; i++) {
          if (j === 0 && (i === 1 || i === 2)) continue;
          cases += '<rect x="' + (-7.4 + i * 3.8) + '" y="' + (-5.3 + j * 3.8) + '" width="3.100" height="3.100" rx=".6" fill="' + teintes[(i + j * 2) % 5] + '"/>';
        }
        s = '<g transform="rotate(7)"><rect x="-9.500" y="-7.500" width="19" height="15" rx="2" fill="#fbf6ea" stroke="#b9ae98" stroke-width=".8"/>' + cases + '</g>';
        break;
      }
      case 'atome':
        s = disque + '<g fill="none" stroke="#9cc3e6" stroke-width="1.100"><ellipse rx="8" ry="3.100"/><ellipse rx="8" ry="3.100" transform="rotate(60)"/><ellipse rx="8" ry="3.100" transform="rotate(120)"/></g>' +
          '<circle r="2.100" fill="#ff7d6e"/><circle cx="8" cy="0" r="1.100" fill="#ffd77a"/><circle cx="-4" cy="-6.900" r="1.100" fill="#ffd77a"/><circle cx="-4" cy="6.900" r="1.100" fill="#ffd77a"/>';
        break;
      case 'galaxie':
        s = disque + '<path d="M0 0c2.500-2.500 6.500-1.500 7 2.500M0 0c-2.500 2.500-6.500 1.500-7-2.500M0 0c2.500 2.500 1.500 6-2 7M0 0c-2.500-2.500-1.500-6 2-7" fill="none" stroke="#c9d9f5" stroke-width="1.500" stroke-linecap="round"/>' +
          '<circle r="2.300" fill="#fff6d6"/><circle cx="5.500" cy="-5.500" r=".7" fill="#fff"/><circle cx="-6" cy="4.500" r=".6" fill="#fff"/><circle cx="-4.500" cy="-6" r=".5" fill="#fff"/><circle cx="5" cy="6" r=".5" fill="#fff"/>';
        break;
      case 'helice':     // la double hélice de l'ADN
        s = disque + '<path d="M-3.500 -6h7M-2.500 -3h5M-2.500 3h5M-3.500 6h7" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M-4 -8.500C-4 -4 4 -4 4 0S-4 4 -4 8.500" fill="none" stroke="#58d6bd" stroke-width="1.800" stroke-linecap="round"/>' +
          '<path d="M4 -8.500C4 -4 -4 -4 -4 0S4 4 4 8.500" fill="none" stroke="#ff9fb0" stroke-width="1.800" stroke-linecap="round"/>';
        break;
      case 'pomme':      // la pomme de Newton
        s = '<path d="M0 -4.500c-4.500-3.500-10-.5-9.500 5.500.500 5 4 8.500 6.500 8.500 1 0 2-.600 3-.600s2 .600 3 .600c2.500 0 6-3.500 6.500-8.500.5-6-5-9-9.500-5.500Z" fill="#d8402f"/>' +
          '<ellipse cx="-5" cy="0" rx="1.600" ry="2.800" fill="#ff9a88" opacity=".75" transform="rotate(18 -5 0)"/>' +
          '<path d="M0 -4.300q.300-3.500 2.300-5.200" fill="none" stroke="#5b3a27" stroke-width="1.600" stroke-linecap="round"/>' +
          '<ellipse cx="5" cy="-8.300" rx="3.300" ry="1.600" fill="#6fa858" transform="rotate(-22 5 -8.300)"/>';
        break;
      case 'radium':     // la fiole lumineuse de Marie Curie
        s = '<circle r="10.500" fill="#9dff8a" opacity=".16"/><circle r="7" fill="#9dff8a" opacity=".22"/>' +
          '<rect x="-2.300" y="-9.500" width="4.600" height="3.600" rx="1" fill="#a8824a"/>' +
          '<path d="M-3.300 -6.500h6.600v10a3.300 3.300 0 0 1-6.600 0Z" fill="#e9ffe2" stroke="#6fd08c" stroke-width=".9"/>' +
          '<path d="M-3.300 -1h6.600v4.500a3.300 3.300 0 0 1-6.600 0Z" fill="#8cf07a"/>' +
          '<path d="M-8 -5.500l1.500 1.500M8 -5.500 6.500 -4M-8.500 4l2-.800M8.500 4l-2-.800" stroke="#c9ffbf" stroke-width="1" stroke-linecap="round"/>';
        break;

      /* ── troisième promotion : les compagnons ── */
      case 'lotus':        // le lotus des problèmes de Bhaskara
        s = '<path d="M-9.500 5.500q9.500 5.500 19 0" fill="none" stroke="#6fa858" stroke-width="2.400" stroke-linecap="round"/>' +
          '<path d="M0 6.500C-9 5.500-11.500 -.500-10.500 -5c4.500.500 8.500 4.500 10.500 11.500ZM0 6.500C9 5.500 11.500 -.500 10.500 -5c-4.500.500-8.500 4.500-10.500 11.500Z" fill="#e2789c"/>' +
          '<path d="M0 6.500C-6.500 3.500-7.500 -4-5.500 -8.500c4 2.500 6.300 8 5.500 15ZM0 6.500C6.500 3.500 7.500 -4 5.500 -8.500c-4 2.500-6.300 8-5.500 15Z" fill="#f29bb8"/>' +
          '<path d="M0 6.500C-3.800 2.500-3.800 -5 0 -10.500 3.800 -5 3.800 2.500 0 6.500Z" fill="#fbd0dc"/>';
        break;
      case 'goutte':       // l'eau cachée que cherchait Al-Karaji
        s = '<path d="M0 -10.500C3.800 -5 7 -1.500 7 2.500a7 7 0 0 1-14 0C-7 -1.500-3.800 -5 0 -10.500Z" fill="#58b6e6"/>' +
          '<path d="M0 -10.500C3.800 -5 7 -1.500 7 2.500a7 7 0 0 1-7 7Z" fill="#3f96c9" opacity=".5"/>' +
          '<path d="M-4 2.500q.300 3.300 3.300 4.300" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".85"/>';
        break;
      case 'tiroirs':      // le principe des tiroirs de Dirichlet
        s = '<path d="M-7 8v2.200M7 8v2.200" stroke="#6a4420" stroke-width="2" stroke-linecap="round"/><rect x="-9" y="-9" width="18" height="17.500" rx="1.800" fill="#8a5a2c"/>' +
          [[-7.500, -7.500], [.500, -7.500], [-7.500, .200], [.500, .200]].map(function (q) {
            return '<rect x="' + q[0] + '" y="' + q[1] + '" width="7" height="6.500" rx="1" fill="#c9965a"/><circle cx="' + (q[0] + 3.5) + '" cy="' + (q[1] + 3.3) + '" r="1.100" fill="' + or + '"/>';
          }).join('');
        break;
      case 'papyrus':      // le papyrus du scribe Ahmès et son calame
        s = '<g transform="rotate(-10)"><rect x="-7.500" y="-6.500" width="15" height="13" fill="#ecd9a4"/>' +
          '<path d="M-5 -3.500h4M1 -3.500h4M-5 -.500h2.500M-.500 -.500h5.500M-5 2.500h5.500M2.500 2.500h2.500" stroke="#8a6a3c" stroke-width="1" stroke-linecap="round"/>' +
          '<rect x="-10" y="-7.500" width="3.800" height="15" rx="1.900" fill="#d2b877"/><rect x="6.200" y="-7.500" width="3.800" height="15" rx="1.900" fill="#d2b877"/>' +
          '<path d="M-8.100 -5.500v11M8.100 -5.500v11" stroke="#b39552" stroke-width=".9" stroke-linecap="round"/></g>' +
          '<path d="M9.500 -10.500 1.800 6" stroke="#6a4128" stroke-width="1.700" stroke-linecap="round"/><path d="M2.500 4.500 1.800 6" stroke="#2b2233" stroke-width="1.700" stroke-linecap="round"/>';
        break;
      case 'plusmoins':    // les signes + et − que Stifel a répandus
        s = disque + '<path d="M-7 -2.500h6.500M-3.750 -5.750v6.500M1.500 4.500h6" fill="none" stroke="' + or + '" stroke-width="2.100" stroke-linecap="round"/>';
        break;
      case 'graphique':    // le premier graphique, dessiné par Oresme
        s = disque + '<path d="M-6.500 5.500V1.500L6.500 -5.500V5.500Z" fill="' + or + '" opacity=".9"/>' +
          '<path d="M-3.250 5.500V-.250M0 5.500V-2M3.250 5.500V-3.750" stroke="#1d1838" stroke-width=".8" opacity=".7"/>' +
          '<path d="M-6.500 -7v12.500h13.500" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>';
        break;
      case 'spheres':      // les sphères emboîtées d'Eudoxe
        s = disque + '<g fill="none" stroke="#9cc3e6" stroke-width=".9" opacity=".85"><circle r="3.400"/><circle r="5.800"/><circle r="8.200"/></g>' +
          '<circle r="1.900" fill="#58d6bd"/><circle cx="2.400" cy="-2.400" r="1.100" fill="#fff6d6"/><circle cx="-5" cy="2.900" r="1.300" fill="' + or + '"/><circle cx="1.400" cy="8.100" r="1.100" fill="#ff9fb0"/>';
        break;
      case 'lunesoleil':   // le calendrier de Zu Chongzhi
        s = disque + '<path d="M-3.500 -8.800v1.600M-3.500 1.200v1.600M-9.300 -3h1.600M.700 -3h1.600M-7.600 -7.100l1.100 1.100M.600 1.100-.500 0M-7.600 1.100l1.100-1.100M.600 -7.100-.500 -6" stroke="' + or + '" stroke-width="1" stroke-linecap="round"/>' +
          '<circle cx="-3.500" cy="-3" r="3.300" fill="' + or + '"/>' +
          '<path d="M5.400 -.200A4.400 4.400 0 1 0 8.900 6.300A3.600 3.600 0 0 1 5.400 -.200Z" fill="#e9edf5"/>';
        break;
      case 'cricket':      // la batte de cricket de Hardy
        s = '<g transform="rotate(32)"><rect x="-1.100" y="-11.500" width="2.200" height="7" rx="1" fill="#3a3550"/>' +
          '<path d="M-2.700 -5h5.400v12.500a2.700 2.700 0 0 1-5.400 0Z" fill="#e6cb94" stroke="#a8824a" stroke-width=".8"/><path d="M0 -4v12" stroke="#c9a868" stroke-width=".9"/></g>' +
          '<circle cx="5.500" cy="5.500" r="3.400" fill="#c2382f"/><path d="M3.300 3.600q2.900 1.300 4.100 4.200" fill="none" stroke="#fbf6ea" stroke-width=".9" stroke-linecap="round" stroke-dasharray=".9 1"/>';
        break;
      case 'courbe':       // une équation du cinquième degré et ses cinq solutions
        s = disque + '<path d="M-8.200 0h16.400" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".5"/>' +
          '<path d="M-7.600 6.500Q-7 2.500-6.400 0Q-4.800 -8-3.200 0T0 0T3.200 0T6.400 0Q7 -2.500 7.600 -6.500" fill="none" stroke="' + or + '" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>' +
          boules([[-6.400, 0], [-3.200, 0], [0, 0], [3.200, 0], [6.400, 0]], 1, '#fff');
        break;
      case 'superellipse': // les courbes de Lamé
        s = disque + '<circle r="6.800" fill="none" stroke="#fff" stroke-width=".8" opacity=".4"/>' +
          '<rect x="-6.800" y="-6.800" width="13.600" height="13.600" rx="4.700" fill="none" stroke="' + or + '" stroke-width="1.600"/>' +
          '<path d="M0 -5Q0 0 5 0Q0 0 0 5Q0 0-5 0Q0 0 0 -5Z" fill="' + or + '"/>';
        break;
      case 'carremagique': { // le carré magique de Yang Hui : chaque pastille grossit avec son nombre
        var pastilles = '';
        [4, 9, 2, 3, 5, 7, 8, 1, 6].forEach(function (n, k) {
          pastilles += '<circle cx="' + (k % 3 - 1) * 5.6 + '" cy="' + (Math.floor(k / 3) - 1) * 5.6 + '" r="' + Math.round((0.75 + n * 0.17) * 100) / 100 + '" fill="' + (n % 2 ? '#b8402f' : '#2b2233') + '"/>';
        });
        s = '<g transform="rotate(6)"><rect x="-8.700" y="-8.700" width="17.400" height="17.400" rx="1.800" fill="#fbf6ea" stroke="#b9ae98" stroke-width=".8"/>' +
          '<path d="M-2.800 -8.700v17.400M2.800 -8.700v17.400M-8.700 -2.800h17.400M-8.700 2.800h17.400" stroke="#d9cdb4" stroke-width=".8"/>' + pastilles + '</g>';
        break;
      }
      case 'egal':         // le signe = inventé par Recorde
        s = disque + '<path d="M-6.500 -2.700h13M-6.500 2.700h13" stroke="' + or + '" stroke-width="2.300" stroke-linecap="round"/>';
        break;
      case 'cycle':        // la routine de Kaprekar tourne en rond
        s = disque + '<path d="M-5.830 -2.120A6.200 6.200 0 0 1 5.300 -3.200M5.830 2.120A6.200 6.200 0 0 1-5.300 3.200" fill="none" stroke="' + or + '" stroke-width="1.800" stroke-linecap="round"/>' +
          '<path d="M6.700 .300 7.700 -3.450 3.500 -1.950ZM-6.700 -.300-7.700 3.450-3.500 1.950Z" fill="' + or + '" stroke="' + or + '" stroke-width=".8" stroke-linejoin="round"/>';
        break;
      case 'venn':         // les ensembles de la logique de Boole
        s = disque + '<circle cx="-3" r="5.200" fill="#58d6bd" opacity=".85"/><circle cx="3" r="5.200" fill="#ff9fb0" opacity=".85"/>' +
          '<path d="M0 -4.250A5.200 5.200 0 0 1 0 4.250A5.200 5.200 0 0 1 0 -4.250Z" fill="' + or + '"/>';
        break;
      case 'ampoule':      // l'idée qui résout le problème
        s = '<circle cy="-2" r="10.300" fill="' + or + '" opacity=".16"/>' +
          '<path d="M0 -10a6.500 6.500 0 0 0-4 11.600c.800.700 1.200 1.500 1.200 2.400h5.600c0-.900.400-1.700 1.200-2.400A6.500 6.500 0 0 0 0 -10Z" fill="#ffe07a"/>' +
          '<path d="M-2 -2.500l2 2 2-2M0 -.500V4" fill="none" stroke="#c9891e" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="-2.800" y="4" width="5.600" height="4.300" rx="1.200" fill="#9aa3b0"/><path d="M-2.800 6.100h5.600" stroke="#6a7380" stroke-width=".8"/>' +
          '<path d="M-3.800 -5q.800-2.200 2.800-3" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".85"/>';
        break;
      case 'horloge':      // l'horloge en bois de Banneker
        s = '<circle r="9.800" fill="#8a5a2c"/><circle r="9.800" fill="none" stroke="#6a4420" stroke-width=".8"/><circle r="7.600" fill="#fbf6ea"/>' +
          boules([[0, -5.900], [5.900, 0], [0, 5.900], [-5.900, 0]], .8, '#8a5a2c') +
          '<path d="M0 0V-4.800M0 0l3.500 2" stroke="#2b2233" stroke-width="1.400" stroke-linecap="round"/><circle r="1.100" fill="#b8402f"/>';
        break;
      case 'pavage':       // un pavage de pentagones, comme ceux de Marjorie Rice
        s = '<g transform="translate(0 -1.200) scale(1.220)" stroke="#3a3458" stroke-width=".7" stroke-linejoin="round">' +
          '<path d="M-8 8.500h8v-3l-4-3-4 3Z" fill="#58d6bd"/><path d="M0 8.500h8v-3l-4-3-4 3Z" fill="#ffd77a"/>' +
          '<path d="M-4 -.500h8v3l-4 3-4-3Z" fill="#ff9fb0"/>' +
          '<path d="M-8 -.500h4v3l-4 3ZM8 -.500h-4v3l4 3Z" fill="#9cc3e6"/>' +
          '<path d="M-8 -.500h8v-3l-4-3-4 3Z" fill="#ffd77a"/><path d="M0 -.500h8v-3l-4-3-4 3Z" fill="#58d6bd"/></g>';
        break;
      case 'carteperforee':  // les cartes perforées des calculateurs de la NASA
        s = '<g transform="rotate(-9)"><path d="M-9.500 -6.500h15.500l3.500 3.500v9.500h-19Z" fill="#f3e6c8" stroke="#b9ae98" stroke-width=".8" stroke-linejoin="round"/>' +
          [[-7, -4.800], [-4, -4.800], [1, -4.800], [-5.500, -2], [-1, -2], [3.500, -2], [6.500, -2], [-7, .800], [-2.500, .800], [2, .800], [5, .800], [-4, 3.600], [.500, 3.600], [6.500, 3.600]].map(function (q) {
            return '<rect x="' + q[0] + '" y="' + q[1] + '" width="1.300" height="2" rx=".3" fill="#2b2233"/>';
          }).join('') + '</g>';
        break;
      case 'eclipse':      // l'éclipse de Lune expliquée par Wang Zhenyi
        s = disque + '<circle r="6.400" fill="#7a4a3a" opacity=".55"/>' +
          '<path d="M-1.500 -6.220A6.400 6.400 0 1 0 6.220 1.500A7.040 7.040 0 0 1-1.500 -6.220Z" fill="#e2894f"/>' +
          '<circle cx="-2.800" cy="-.500" r="1.300" fill="#c96f3a"/><circle cx="-.500" cy="3.800" r="1" fill="#c96f3a"/><circle cx="-4.300" cy="3" r=".7" fill="#c96f3a"/>' + boules([[-7.300, -5], [-6.500, 6.500], [6.500, 6.500]], .7, '#fff');
        break;
      case 'coxcomb': {    // le diagramme en rose de Florence Nightingale
        var rayons = [9.5, 6.5, 4.5, 5.5, 8, 6, 4, 7], secteurs = '', ks;
        var arrondi = function (x) { return Math.round(x * 100) / 100; };
        var secteur = function (k, r, teinte) {
          var a0 = (k * 45 - 90) * Math.PI / 180, a1 = ((k + 1) * 45 - 90) * Math.PI / 180;
          return '<path d="M0 0L' + arrondi(r * Math.cos(a0)) + ' ' + arrondi(r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 0 1 ' + arrondi(r * Math.cos(a1)) + ' ' + arrondi(r * Math.sin(a1)) + 'Z" fill="' + teinte + '" stroke="#fbf6ea" stroke-width=".5" stroke-linejoin="round"/>';
        };
        for (ks = 0; ks < 8; ks++) secteurs += secteur(ks, rayons[ks], '#7fb2e0') + secteur(ks, arrondi(rayons[ks] * 0.5), '#ff8fa3');
        s = '<circle r="10.300" fill="#fbf6ea"/><circle r="10.300" fill="none" stroke="#b9ae98" stroke-width=".8"/>' + secteurs;
        break;
      }
      case 'interrogation':  // « existe-t-il une méthode ? » : le dixième problème de Hilbert
        s = disque + '<path d="M-3.600 -4.300c0-2.600 1.600-4.200 3.800-4.200s3.800 1.600 3.800 3.700c0 3.400-3.800 3.300-3.800 6.800" fill="none" stroke="' + or + '" stroke-width="2.100" stroke-linecap="round"/><circle cx=".200" cy="6.300" r="1.400" fill="' + or + '"/>';
        break;
      case 'planete':      // la mécanique céleste de Mary Somerville
        s = '<g transform="rotate(-18)"><ellipse rx="10.300" ry="3.300" fill="none" stroke="#f3d9a0" stroke-width="1.600"/><circle r="5.900" fill="#e2a94a"/>' +
          '<path d="M-5.500 -2q5.500 1.500 11 0M-5.800 1.200q5.800 1.500 11.600 0" fill="none" stroke="#c98a2f" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M-10.300 0A10.300 3.300 0 0 0 10.300 0" fill="none" stroke="#f3d9a0" stroke-width="1.600"/>' +
          '<path d="M-3.500 -3.300q1.300-1.300 3.200-1.500" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/></g>';
        break;
      case 'histogramme':  // les statistiques de Blackwell
        s = disque + [1.6, 3.6, 7, 9.5, 7, 3.6, 1.6].map(function (h, k) {
          return '<rect x="' + Math.round((-7.45 + k * 2.2) * 100) / 100 + '" y="' + Math.round((5.5 - h) * 100) / 100 + '" width="1.700" height="' + h + '" rx=".4" fill="#58d6bd"/>';
        }).join('') +
          '<path d="M-8.200 5.500h16.400" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M-8.200 4.300C-3.800 4.300-3.300 -5.300 0 -5.300S3.800 4.300 8.200 4.300" fill="none" stroke="' + or + '" stroke-width="1.300" stroke-linecap="round"/>';
        break;
      case 'polyedre':     // les polyèdres du livre de Pacioli
        s = '<path d="M0 -9.500 8.200 -4.750V4.750L0 9.500-8.200 4.750V-4.750Z" fill="#9cc3e6" opacity=".3"/><path d="M0 -5 4.300 2.500H-4.300Z" fill="' + or + '" opacity=".5"/>' +
          '<path d="M0 -9.500 8.200 -4.750V4.750L0 9.500-8.200 4.750V-4.750ZM0 -5 4.300 2.500H-4.300ZM0 -9.500V-5M8.200 -4.750 0 -5M-8.200 -4.750 0 -5M4.300 2.500 8.200 -4.750M4.300 2.500 8.200 4.750M4.300 2.500 0 9.500M-4.300 2.500-8.200 -4.750M-4.300 2.500-8.200 4.750M-4.300 2.500 0 9.500" fill="none" stroke="' + or + '" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>';
        break;
      case 'pont':         // le pont de Dublin où Hamilton grava sa formule
        s = '<path d="M-10 9.300q2.500-1.500 5 0t5 0 5 0 5 0" fill="none" stroke="#58b6e6" stroke-width="1.400" stroke-linecap="round"/>' +
          '<path d="M-10.500 -1.500q10.500-5.500 21 0v8.500h-4a6.500 6.500 0 0 0-13 0h-4Z" fill="#b9b2a4"/>' +
          '<path d="M-10.500 -1.500q10.500-5.500 21 0" fill="none" stroke="#8a8478" stroke-width="1.700" stroke-linecap="round"/>' +
          '<path d="M-8.500 1.800h3M5.500 1.800h3M-9 4.700h2M7 4.700h2M-1.500 -1.300h3" stroke="#8a8478" stroke-width=".8" stroke-linecap="round"/>';
        break;
      case 'puce':         // le cœur d'un ordinateur
        s = '<path d="M-3.500 -9.300v3M0 -9.300v3M3.500 -9.300v3M-3.500 6.300v3M0 6.300v3M3.500 6.300v3M-9.300 -3.500h3M-9.300 0h3M-9.300 3.500h3M6.300 -3.500h3M6.300 0h3M6.300 3.500h3" stroke="#e8c15a" stroke-width="1.300" stroke-linecap="round"/>' +
          '<rect x="-6.500" y="-6.500" width="13" height="13" rx="2" fill="#3a3458" stroke="#9cc3e6" stroke-width=".9"/><rect x="-3" y="-3" width="6" height="6" rx="1" fill="' + or + '"/><circle cx="-4.500" cy="-4.500" r=".7" fill="#9cc3e6"/>';
        break;
      case 'incomplet':    // le cercle qui ne se referme pas : l'incomplétude de Gödel
        s = disque + '<path d="M4.600 -4.600A6.500 6.500 0 1 0 6.500 0" fill="none" stroke="' + or + '" stroke-width="2.100" stroke-linecap="round"/><circle cx="7.300" cy="-3.400" r="1.300" fill="#ff9fb0"/>';
        break;
      case 'signal':       // les bits de Shannon
        s = disque + '<path d="M-7.500 3.500h3v-7h3v7h2.500v-7h3.500v7h3" fill="none" stroke="' + or + '" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'fois':         // les multiplications éclair de Shakuntala Devi
        s = disque + '<path d="M0 -8.700v1.500M8.700 0h-1.500M0 8.700v-1.500M-8.700 0h1.500" stroke="#fff6d6" stroke-width="1" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M-4.700 -4.700 4.700 4.700M4.700 -4.700-4.700 4.700" stroke="' + or + '" stroke-width="2.400" stroke-linecap="round"/>';
        break;
      case 'hyperbolique': // un triangle de la géométrie de Lobatchevski
        s = disque + '<circle r="8.200" fill="none" stroke="#fff" stroke-width=".9" opacity=".45"/>' +
          '<path d="M0 -7Q1.300 .500 6.060 3.500Q0 1.500-6.060 3.500Q-1.300 .500 0 -7Z" fill="' + or + '" fill-opacity=".3" stroke="' + or + '" stroke-width="1.500" stroke-linejoin="round"/>';
        break;
      case 'vide':         // l'ensemble vide, un symbole inventé par Bourbaki
        s = disque + '<circle r="5.200" fill="none" stroke="' + or + '" stroke-width="1.900"/><path d="M-4.300 7 4.300 -7" stroke="' + or + '" stroke-width="1.900" stroke-linecap="round"/>';
        break;
      case 'lampe':        // la lampe à pétrole de Chen Jingrun
        s = '<circle cy="-1.500" r="8" fill="#ffe9a8" opacity=".3"/>' +
          '<path d="M-2.600 4.500C-5.500 .500-3.300 -3-2 -8.500h4C3.300 -3 5.500 .500 2.600 4.500Z" fill="#e6f3f6" fill-opacity=".85" stroke="#9fc3cc" stroke-width=".8"/>' +
          '<path d="M0 3c-2.200-1.800-1.700-4.300 0-6.800 1.700 2.500 2.200 5 0 6.800Z" fill="#ffb347"/><path d="M0 2.600c-1-.900-.800-2 0-3.200.800 1.200 1 2.300 0 3.200Z" fill="#fff6d6"/>' +
          '<rect x="-3.800" y="3.800" width="7.600" height="2" rx="1" fill="#a8781e"/><path d="M-5 5.500h10l1.500 4.500h-13Z" fill="#c9963a"/><circle cx="5.800" cy="4.800" r="1.100" fill="#a8781e"/>';
        break;

      /* ── troisième promotion : les rivaux ── */
      case 'orbite':       // l'orbite elliptique de Kepler
        s = disque + '<g transform="rotate(-20)"><ellipse rx="8.200" ry="5.300" fill="none" stroke="#9cc3e6" stroke-width="1.100"/>' +
          '<circle cx="-5" r="3.700" fill="' + or + '" opacity=".25"/><circle cx="-5" r="2.200" fill="' + or + '"/><circle cx="6.300" cy="-3.400" r="1.500" fill="#58d6bd"/></g>';
        break;
      case 'fission':      // le noyau qui se casse en deux
        s = '<circle r="10.300" fill="' + or + '" opacity=".14"/>' +
          '<path d="M-7.800 6.300l-1.300 1.300M7.800 -6.300l1.300-1.300M-9 1.600l-1.700.400M9 -1.600l1.700-.400" stroke="' + or + '" stroke-width="1.100" stroke-linecap="round"/>' +
          '<circle cx="-3.700" cy="2.300" r="4.900" fill="#ff7d6e"/><circle cx="3.700" cy="-2.300" r="4.900" fill="#ffb347"/>' +
          boules([[-5, 1], [-2.500, 3.800], [-4.800, 4.300]], 1.300, '#ffb0a4') + boules([[5, -1], [2.500, -3.800], [4.800, -4.300]], 1.300, '#ffd79a') +
          boules([[-6.500, -6.500], [6.800, 6.300], [1, 8.500]], 1.100, '#fff');
        break;
      case 'parite':       // l'expérience de Wu : le monde et son reflet ne se ressemblent pas
        s = disque + '<path d="M0 -8.500v17" stroke="#fff" stroke-width=".9" stroke-dasharray="1.600 1.600" opacity=".6"/>' +
          '<path d="M-3.100 2.600A3 3 0 1 1-2 -1.500" fill="none" stroke="' + or + '" stroke-width="1.700" stroke-linecap="round"/><path d="M-1.100 .100-.900 -3.050-3.900 -1.350Z" fill="' + or + '"/>' +
          '<path d="M3.100 2.600A3 3 0 1 0 2 -1.500" fill="none" stroke="#9cc3e6" stroke-width="1.700" stroke-linecap="round" stroke-dasharray="1.500 1.700"/><path d="M1.100 .100 .900 -3.050 3.900 -1.350Z" fill="#9cc3e6"/>';
        break;
      case 'arachide':     // le plant d'arachide de Carver
        s = '<path d="M0 1.800V-4.500M0 -4q-3-1.700-5.300-.800M0 -4q3-1.700 5.300-.800M0 -1q-2.300-.300-3.800 1" fill="none" stroke="#4f8f3f" stroke-width="1.100" stroke-linecap="round"/>' +
          '<ellipse cx="-6" cy="-5.800" rx="2.800" ry="1.800" fill="#6fa858" transform="rotate(-25 -6 -5.800)"/><ellipse cx="6" cy="-5.800" rx="2.800" ry="1.800" fill="#8fd06a" transform="rotate(25 6 -5.800)"/>' +
          '<ellipse cx="0" cy="-7.500" rx="1.900" ry="2.800" fill="#8fd06a"/><ellipse cx="-4.800" cy="-.300" rx="2.200" ry="1.400" fill="#6fa858" transform="rotate(-15 -4.800 -.300)"/>' +
          '<path d="M0 1.800v3M0 3.200q-3.200.300-4.800 2M0 3.200q3.200.300 4.800 2" fill="none" stroke="#a8824a" stroke-width=".9" stroke-linecap="round"/>' +
          '<path d="M-9.500 1.800h19" stroke="#8a5a2c" stroke-width="1.400" stroke-linecap="round"/>' +
          boules([[-5, 6], [-5, 8.700], [5, 6], [5, 8.700], [0, 6.300], [0, 9]], 2, '#dcb877') +
          '<path d="M-6.300 7.350h2.600M3.700 7.350h2.600M-1.300 7.650h2.600" stroke="#b8935a" stroke-width=".8" stroke-linecap="round"/>';
        break;
      case 'naineblanche': // la naine blanche de Chandrasekhar
        s = disque + '<circle r="6.600" fill="#9cc3e6" opacity=".22"/><circle r="4.300" fill="#d6ecff" opacity=".4"/>' +
          '<path d="M0 -9.300 1.500 -1.500 9.300 0 1.500 1.500 0 9.300-1.500 1.500-9.300 0-1.500 -1.500Z" fill="#eaf4ff"/><circle r="2.900" fill="#fff"/>' +
          boules([[6, -6.500], [-6.500, 5.500], [-5.500, -6]], .7, '#fff');
        break;
      case 'rayon':        // la lumière à travers une lentille : l'optique d'Ibn al-Haytham
        s = disque + '<path d="M-8.700 -4.500H0L8 0 0 4.500H-8.700M-9.300 0H8" fill="none" stroke="' + or + '" stroke-width="1.200" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<path d="M0 -8Q3.800 0 0 8Q-3.800 0 0 -8Z" fill="#9fe3f5" fill-opacity=".85" stroke="#d6f6ff" stroke-width=".8"/><circle cx="8" r="1.500" fill="#fff6d6"/>';
        break;
      case 'cristal':      // les cristaux de Dorothy Hodgkin
        s = '<path d="M0 -10.500 6.500 -5v10L0 10.500-6.500 5V-5Z" fill="#9fe3f5"/><path d="M0 -10.500-6.500 -5v10L0 10.500-2.500 4.500v-9Z" fill="#58c6e0"/><path d="M0 -10.500 2.500 -4.500v9L0 10.500-2.500 4.500v-9Z" fill="#d6f6ff"/>' +
          '<path d="M0 -10.500 6.500 -5v10L0 10.500-6.500 5V-5ZM-6.500 -5-2.500 -4.500 0 -10.500 2.500 -4.500 6.500 -5M-6.500 5-2.500 4.500 0 10.500 2.500 4.500 6.500 5M-2.500 -4.500v9M2.500 -4.500v9" fill="none" stroke="#2f7f95" stroke-width=".8" stroke-linejoin="round"/>' +
          '<path d="M8.500 -10l.8 1.900 1.900.8-1.900.8-.8 1.900-.8-1.900-1.900-.8 1.900-.8Z" fill="#fff"/>';
        break;
      case 'mais': {       // l'épi de maïs aux grains de toutes les couleurs
        var grains = '', gi, gj, tons = ['#f2c94c', '#f2c94c', '#7a4a9a', '#f2c94c', '#e8a33a', '#b8402f', '#f2c94c', '#7a4a9a'];
        for (gj = 0; gj < 6; gj++) for (gi = 0; gi < 3; gi++) {
          grains += '<circle cx="' + (gi - 1) * 2.4 + '" cy="' + (gj * 2.5 - 7.5) + '" r="1.150" fill="' + tons[(gi * 3 + gj * 5) % 8] + '"/>';
        }
        s = '<g transform="rotate(18)"><path d="M0 10.500C-8 7-8.500 -1-5.500 -5.500-3.500 0-2 6 0 10.500ZM0 10.500C8 7 8.500 -1 5.500 -5.500 3.500 0 2 6 0 10.500Z" fill="#6fa858"/>' +
          '<ellipse cy="-1.300" rx="4.500" ry="8.800" fill="#e8b23a"/>' + grains + '</g>';
        break;
      }
      case 'spectre':      // la lumière des étoiles, décomposée par Cecilia Payne
        s = '<path d="M0 -10.500 1.300 -6.300 5.500 -5 1.300 -3.700 0 .500-1.300 -3.700-5.500 -5-1.300 -6.300Z" fill="#fff6d6"/><circle cx="6.800" cy="-8.300" r=".7" fill="#fff"/><circle cx="-7.200" cy="-1.500" r=".6" fill="#fff"/>' +
          ['#8a6ad9', '#4f8fe0', '#58d6bd', '#ffd77a', '#ff9f4a', '#e0483e'].map(function (t, k) { return '<rect x="' + (k * 3 - 9) + '" y="2.500" width="3.100" height="6.500" fill="' + t + '"/>'; }).join('') +
          '<path d="M-5.500 2.500v6.500M-.800 2.500v6.500M1.200 2.500v6.500M5.600 2.500v6.500" stroke="#1d1838" stroke-width=".8"/>' +
          '<rect x="-9.200" y="2.300" width="18.400" height="6.900" rx="1" fill="none" stroke="#fbf6ea" stroke-width=".9"/>';
        break;
      case 'clocheverre':  // la cloche à vide de Boyle : sans air, la flamme s'éteint
        s = '<rect x="-9" y="7" width="18" height="3" rx="1.500" fill="#8a5a2c"/>' +
          '<rect x="-1.200" y="1" width="2.400" height="6" fill="#fbf6ea"/><path d="M0 .800c-1.700-1.500-1.300-3.500 0-5.300 1.300 1.800 1.700 3.800 0 5.300Z" fill="#ffb347"/>' +
          '<path d="M-7 7V-2.500a7 7 0 0 1 14 0V7Z" fill="#e6f3f6" fill-opacity=".4" stroke="#9fc3cc" stroke-width=".9"/>' +
          '<circle cy="-10.300" r="1.400" fill="#cfe6ec"/><path d="M-4.500 -3q.500-3 3-4.300" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>';
        break;
      case 'pousse':       // les jeunes arbres plantés par Wangari Maathai
        s = '<path d="M-8.500 9c0-3.500 3.800-5.500 8.500-5.500s8.500 2 8.500 5.500Z" fill="#7a5a3c"/><path d="M-4.500 6.800h2M2 7.600h2.500" stroke="#5e452e" stroke-width=".9" stroke-linecap="round"/>' +
          '<path d="M0 4.500V-5.500" stroke="#4f8f3f" stroke-width="1.700" stroke-linecap="round"/>' +
          '<path d="M0 -1.500C-5.500 -1-8 -4.500-8 -8.500-3.500 -8.500 0 -6 0 -1.500Z" fill="#6fa858"/><path d="M0 -4C5 -3.500 8 -6.500 8 -10.500 3.500 -10.500 0 -8.500 0 -4Z" fill="#8fd06a"/>' +
          '<path d="M0 -1.500q-3-4-6.500-5.800M0 -4q3-3.500 6.500-5.300" fill="none" stroke="#4f8f3f" stroke-width=".8" stroke-linecap="round"/>';
        break;
    }
    return s ? '<g transform="translate(77 84)">' + s + '</g>' : '';
  }

  var CHAPEAUX = { calotte: '#26222e', chaperon: '#b8402f', guan: '#26222e', panama: '#f4efe2', casquette: '#1f2a44', beret: '#26222e',
    mitre: '#f6efe0', bonnetlettre: '#26222e', futou: '#26222e', bonnettudor: '#26222e', melon: '#26222e', fichu: '#f8f4ea', turbancroise: '#f4eee0', gele: '#e2742f' };

  /* Le dessin d'un personnage, sans la balise <svg> (repère 0 3 100 98) */
  function dessinPerso(p) {
    var peau = PEAU[p.peau], poil = POIL[p.poil], poilBarbe = p.poilBarbe ? POIL[p.poilBarbe] : poil;
    var h = coiffure(p.coiffure, poil, p), t = tenue(p, peau), s = '';
    var teinteChapeau = p.couleurChapeau || CHAPEAUX[p.chapeau] || '#f4efe6';
    s += h.dos + (p.chapeau ? chapeauDos(p.chapeau, teinteChapeau) : '') + t.dos + cou(peau) + t.devant;
    s += tete(peau) + visage(p, peau, poil);
    if (p.barbe === 'grossemoustache') s += bouche(p) + barbe(p.barbe, poilBarbe);
    else s += (p.barbe ? barbe(p.barbe, poilBarbe) : '') + bouche(p);
    s += h.devant;
    if (p.chapeau) s += chapeau(p.chapeau, teinteChapeau, p.joyau);
    if (p.accessoire) s += accessoire(p.accessoire, p);
    if (p.objet) s += objet(p.objet);
    return s;
  }
  function portraitDe(p) {
    return '<svg class="portrait" viewBox="0 3 100 98" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + dessinPerso(p) + '</svg>';
  }
  function portrait(id) { return PERSOS[id] ? portraitDe(PERSOS[id]) : ''; }
  function gardien() { return portraitDe(GARDIEN); }

  /* ════════════ PICTOGRAMMES ════════════ */
  var TRAITS = {
    piece: '<circle cx="12" cy="12" r="9" fill="#ffd77a" stroke="#b5821a" stroke-width="1.800"/><circle cx="12" cy="12" r="5.500" fill="none" stroke="#b5821a" stroke-width="1.300" opacity=".7"/><path d="M12 9v6M10 10.500h3.200a1.500 1.500 0 0 1 0 3H10" fill="none" stroke="#8a5f0e" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>',
    carnet: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.500A1.500 1.500 0 0 1 5 18.500Z"/><path d="M5 17.500A1.500 1.500 0 0 1 6.500 16H19M9 7.500h6M9 11h4"/>',
    son: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
    muet: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',
    menu: '<path d="M4.500 7h15M4.500 12h15M4.500 17h15"/>',
    paquet: '<rect x="4" y="7" width="11" height="14" rx="2"/><path d="M8 4h9a2 2 0 0 1 2 2v11.500"/>',
    loupe: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5.500 5.500"/>',
    corde: '<path d="M5 6c4-3 10-3 14 0M5 6c0 5 14 1 14 6s-14 1-14 6c4 3 10 3 14 0"/>',
    echange: '<path d="M4 8.500h13l-3.500-3.500M20 15.500H7l3.500 3.500"/>',
    fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    de: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><circle cx="9" cy="9" r="1.100" fill="currentColor"/><circle cx="15" cy="15" r="1.100" fill="currentColor"/><circle cx="15" cy="9" r="1.100" fill="currentColor"/><circle cx="9" cy="15" r="1.100" fill="currentColor"/>',
    fiche: '<path d="M7 3h7.500L19 7.500V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M9 13l2 2 4-4.500"/>',
    sommet: '<path d="M3 20 10 7l3.500 6 2.500-3.500L21 20Z"/><path d="m8.200 10.500 1.800 1.500 1.600-1.800"/>',
    drapeau: '<path d="M6 21V4M6 5c4-2 6 2 11 0v8c-5 2-7-2-11 0"/>',
    // outils
    gomme: '<path d="m4 15 8.500-8.500a2 2 0 0 1 2.800 0l3.200 3.200a2 2 0 0 1 0 2.800L12 19H7.500Z"/><path d="m9 10.500 5.500 5.500M12 19h8"/>',
    photocopie: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
    renfort: '<path d="M12 3 5 6v5.500c0 4.500 3 8 7 9.500 4-1.500 7-5 7-9.500V6Z"/><path d="M12 8.500v6M9 11.500h6"/>',
    polissage: '<path d="M12 3.500 13.800 9.200 19.500 11l-5.700 1.800L12 18.500l-1.800-5.700L4.500 11l5.700-1.800Z"/><path d="M18.500 3.500v3M17 5h3M5.500 17.500v3M4 19h3"/>',
    cristal: '<path d="M7 4h10l4 5.500L12 21 3 9.500Z"/><path d="M3 9.500h18M9.500 4 8 9.500 12 21l4-11.500L14.500 4"/>',
    dorure: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M9.800 9.800h3.400a1.600 1.600 0 0 1 0 3.200H9.800"/>',
    // aide, disciplines des rivaux, difficultés, divers
    indice: '<path d="M9.500 17.500h5M10.300 20.500h3.400"/><path d="M12 3.500a6 6 0 0 0-3.700 10.700c.800.700 1.200 1.400 1.200 2.300v1h5v-1c0-.900.400-1.600 1.200-2.300A6 6 0 0 0 12 3.500Z"/><path d="M12 8v3"/>',
    physique: '<circle cx="12" cy="12" r="1.500" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.300" ry="3.700"/><ellipse cx="12" cy="12" rx="9.300" ry="3.700" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.300" ry="3.700" transform="rotate(120 12 12)"/>',
    astronomie: '<circle cx="12" cy="12" r="4.800"/><path d="M7.600 13.900C4.700 16.300 3.200 18.600 4 19.700c1.300 1.800 7-.300 12.400-4.700S24 6 22.700 4.300c-.700-.900-2.800-.700-5.400.500"/><path d="M4.500 4v3M3 5.500h3"/>',
    chimie: '<path d="M9 3.500h6M10.300 3.500V9l-5.100 8.700a1.900 1.900 0 0 0 1.600 2.800h10.400a1.900 1.900 0 0 0 1.600-2.800L13.700 9V3.500"/><path d="M7.500 15.500h9"/>',
    biologie: '<path d="M4.500 19.500C4.500 10.500 9.500 5 19.500 4.500 19.500 14.500 14 19.500 4.500 19.500Z"/><path d="M4.500 19.500 14 10M9 14.500v-4M9 14.500h4"/>',
    rando: '<path d="M2.500 19.500c2.500-5.500 5.500-8.500 9-8.500s7 3 10 8.500Z"/><circle cx="17" cy="6" r="2.400"/>',
    ascension: '<path d="M2.500 20 9.500 8l4 6.500 2.500-3.500 5.500 9Z"/><path d="m7.700 11 1.800 1.500 1.800-1.800"/>',
    expedition: '<path d="M2.500 20.500 10.500 5l4.500 8.500 2.300-3 4.200 10Z"/><path d="m8.300 9.300 2.200 1.900 2-2.400M10.500 5V2l3.300 1.100-3.300 1.200"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.400a2.800 2.800 0 1 1 4.300 2.300c-1 .700-1.600 1.300-1.600 2.500M12 17.300v.010"/>',
    calendrier: '<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8.300 14h2M13.700 14h2M8.300 17h2"/>',
    cadenas: '<rect x="5.500" y="10.500" width="13" height="10" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14.500v2"/>',
    etoile: '<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800Z"/>',
    trophee: '<path d="M8 4h8v5a4 4 0 0 1-8 0ZM8 5.500H5a3 3 0 0 0 3 4.500M16 5.500h3a3 3 0 0 1-3 4.500M12 13v4M8.500 20.500h7M9.500 17h5v3.500h-5Z"/>',
    boussole: '<circle cx="12" cy="12" r="9"/><path d="m15.800 8.200-2.200 5.400-5.400 2.200 2.200-5.400Z"/>',
    clavier: '<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><path d="M6.300 10h.010M10.100 10h.010M13.900 10h.010M17.700 10h.010M6.300 14h.010M17.700 14h.010M9.800 14h4.400"/>',
    duel: '<path d="M5 20.500 16.500 7M19 20.500 7.500 7"/><path d="M12.800 5.800c2.600-2 5.600-1.800 7.700.700M11.200 5.800c-2.600-2-5.600-1.800-7.700.700"/>'
  };
  function icone(nom, classe) {
    var t = TRAITS[nom];
    if (!t) return '';
    if (nom === 'piece') return '<svg class="ico ico-piece' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>';
    return '<svg class="ico' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + t + '</svg>';
  }

  /* ════════════ LES GRIMPEURS ════════════
     Un petit alpiniste en pied (profil, tourné vers la droite) : casque,
     sac à dos, écharpe, piolet. Origine (0,0) = le sol sous ses pieds.
     pose : 'marche' (défaut) | 'grimpe' (sur une pente qui monte à droite)
            | 'victoire' | 'repos' (assis sur son sac, une tasse à la main) */
  var PEAU_G = '#f4c9a8', BOTTE = '#7a4a2c', PANTALON = '#d3c2a6', ACIER = '#e6ebf2', BOIS = '#c9a26a';

  function chaud(hex) {
    var v = parseInt(hex.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
    return r > g + 45 && r > b + 60;
  }

  function teteGrimpeur(c, x, y, joie) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-4.500 .300c-1.400 1.600-1.200 3.500.400 4.300 1-1.100 1.500-2.500 1.300-4Z" fill="#6a4128"/>' +
      '<circle r="5" fill="' + PEAU_G + '"/><circle cx="4.900" cy="1.300" r="1" fill="' + PEAU_G + '"/>' +
      '<circle cx="2.100" cy="2.700" r="1.200" fill="#ff7f6e" opacity=".45"/>' +
      '<ellipse cx="2.800" cy=".500" rx=".8" ry="1.050" fill="#2b2233"/>' +
      (joie
        ? '<path d="M1.900 2.800q1.500 2.100 3 .100Z" fill="#7d3b33"/>'
        : '<path d="M2.400 3.200q1.200.900 2.200 0" fill="none" stroke="#7d3b33" stroke-width=".7" stroke-linecap="round"/>') +
      // casque
      '<path d="M-5.500 -1.400a5.600 5.600 0 0 1 10.900 -1.300l.600 1.600q-5.800-1.400-11.500-.300Z" fill="#f6efe2"/>' +
      '<path d="M-2.700 -5.100q2-1.100 4.300-.900" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>' +
      '<path d="M-5.500 -1.400q5.700-1.100 11.500.300" fill="none" stroke="' + c + '" stroke-width="1.400" stroke-linecap="round"/>' +
      '<circle cx="5.100" cy="-3.300" r="1.200" fill="#ffd77a" stroke="#b5821a" stroke-width=".4"/>' +
      '</g>';
  }

  function botte(x, y) {
    return '<path d="M' + x + ' ' + (y - 3) + 'h3.300l2.300 1.500v1.500h-5.600Z" fill="' + BOTTE + '" stroke="' + BOTTE + '" stroke-width=".7" stroke-linejoin="round"/>' +
      '<path d="M' + (x - 0.2) + ' ' + (y + 0.1) + 'h6" stroke="#2b2233" stroke-width=".9" stroke-linecap="round"/>';
  }

  function piolet(x1, y1, x2, y2) {     // manche de (x1,y1) (la tête) à (x2,y2) (la pointe)
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + BOIS + '" stroke-width="1.300" stroke-linecap="round"/>' +
      '<path d="M' + (x1 - 2.2) + ' ' + (y1 - 0.5) + 'q2.300-1.100 4.800-.200l1.300 1.500" fill="none" stroke="' + ACIER + '" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  /* Le buste : sac à dos, veste, écharpe, ceinture et corde lovée (épaules vers y = −21) */
  function busteGrimpeur(c, sac) {
    var ombre = fonce(c, 0.18), echarpe = chaud(c) ? '#58d6bd' : '#ff7d6e';
    var s = '';
    if (sac) {
      s += '<rect x="-10.400" y="-23.300" width="7.600" height="3.200" rx="1.600" fill="#8fb8e6"/><path d="M-8.300 -23.300v3.200M-5 -23.300v3.200" stroke="#4f79b5" stroke-width=".7"/>' +
        '<rect x="-10.200" y="-21" width="7.200" height="11.200" rx="2.700" fill="' + fonce(c, 0.45) + '"/>' +
        '<path d="M-10.200 -17.300v-1a2.700 2.700 0 0 1 2.700-2.700h1.800a2.700 2.700 0 0 1 2.700 2.700v1Z" fill="' + fonce(c, 0.3) + '"/>' +
        '<path d="M-8.300 -14h3.400" stroke="' + clair(c, 0.3) + '" stroke-width=".9" stroke-linecap="round" opacity=".8"/>';
    }
    s += '<path d="M-3.900 -18.300q0-3.200 3.200-3.200h1.700q3.900 0 3.900 3.900v5.900q0 2.400-2.400 2.400h-4q-2.400 0-2.400-2.400Z" fill="' + c + '"/>' +
      '<path d="M-3.900 -18.300q0-3.200 3.200-3.200h.300v12.200h-1.100q-2.400 0-2.400-2.400Z" fill="' + ombre + '"/>';
    if (sac) s += '<path d="M-1.300 -21.300q2.600 3.500 1.200 8.300" fill="none" stroke="' + fonce(c, 0.45) + '" stroke-width="1.100" stroke-linecap="round"/>';
    s += '<path d="M-3.700 -11.400h8.400" stroke="#2b2233" stroke-width="1.200" stroke-linecap="round" opacity=".55"/>' +
      '<circle cx="-1.800" cy="-9.800" r="1.700" fill="none" stroke="#f0cf9c" stroke-width="1"/>' +
      '<path d="M-2.400 -21.200q-3.200.400-4.700 2.700" fill="none" stroke="' + echarpe + '" stroke-width="1.700" stroke-linecap="round"/>' +
      '<path d="M-2.600 -21.400q3.500 1.900 6.900 .200" fill="none" stroke="' + echarpe + '" stroke-width="2.100" stroke-linecap="round"/>';
    return s;
  }

  function bras(c, d) {
    return '<path d="' + d + '" fill="none" stroke="' + fonce(c, 0.18) + '" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function main(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.450" fill="' + PEAU_G + '"/>'; }
  function jambe(d, sombre) {
    return '<path d="' + d + '" fill="none" stroke="' + (sombre ? fonce(PANTALON, 0.22) : PANTALON) + '" stroke-width="3.300" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function grimpeur(couleur, x, y, echelle, pose) {
    var c = couleur || '#e2894f', s = '';
    s += '<g class="grimpeur" transform="translate(' + (x || 0) + ' ' + (y || 0) + ') scale(' + (echelle || 1) + ')">';
    if (pose === 'victoire') {
      s += jambe('M-1 -10.500-3 -5.500-3.600 -1.500', true) + jambe('M1.300 -10.500 3.400 -5.500 3.800 -1.500') +
        botte(-6.400, 0) + botte(1.800, 0) +
        bras(c, 'M-2.600 -19.500-6 -23.500-7 -28') + main(-7.100, -28.600) +
        busteGrimpeur(c, true) +
        piolet(9, -37, 7.300, -24.500) +
        bras(c, 'M2.600 -19.500 6.300 -23.500 7.300 -28') + main(7.400, -28.600) +
        teteGrimpeur(c, .800, -25.600, true) +
        '<path d="M-11.500 -33l.7 1.700 1.700.7-1.700.7-.7 1.700-.7-1.700-1.700-.7 1.700-.7ZM14.500 -27l.6 1.300 1.300.6-1.300.6-.6 1.300-.6-1.300-1.300-.6 1.300-.6ZM-13 -22.500l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5Z" fill="#fff6d6"/>';
    } else if (pose === 'repos') {
      s += piolet(-10.500, -14, -10.500, -.300) +
        '<rect x="-7.500" y="-6" width="9" height="6" rx="2.300" fill="' + fonce(c, 0.45) + '"/><path d="M-7.500 -3.500h9" stroke="' + fonce(c, 0.3) + '" stroke-width="1"/>' +
        '<rect x="-7.800" y="-7.200" width="3.200" height="7.200" rx="1.600" fill="#8fb8e6"/>' +
        jambe('M-.500 -7 3.800 -6.600 3.600 -1.800', true) + botte(1.700, 0) +
        '<g transform="translate(-.500 3.600)">' + busteGrimpeur(c, false) + '</g>' +
        jambe('M0 -6.800 5.600 -7 5.800 -1.800') + botte(3.900, 0) +
        bras(c, 'M1.600 -15.300 4 -11.300 7 -12.600') +
        '<path d="M7.600 -17q-1-1.300 0-2.500t0-2.500" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".65"/>' +
        '<path d="M9.800 -14.300h1a1.200 1.200 0 0 1 0 2.400h-1" fill="none" stroke="#f6efe2" stroke-width=".9"/>' +
        '<rect x="6.300" y="-15.300" width="3.600" height="4" rx=".9" fill="#f6efe2"/>' + main(6.700, -12.300) +
        teteGrimpeur(c, .600, -21.800, false);
    } else {
      var g = pose === 'grimpe';
      s += jambe(g ? 'M-.800 -10.500-2.600 -5-5.800 0' : 'M-.800 -10.500-3 -5.500-5.600 -1.600', true) + botte(g ? -8.300 : -8, g ? 3 : 0) +
        jambe(g ? 'M1 -10.500 5.300 -9 5.300 -5' : 'M1 -10.500 4.700 -7.200 4.400 -3') + botte(g ? 3.300 : 2.400, g ? -3.200 : -1.200) +
        '<g transform="rotate(' + (g ? 9 : 5) + ' 0 -10)">' +
        busteGrimpeur(c, true) +
        (g ? piolet(8.300, -14, 9.300, -4.500) : piolet(8.300, -14, 10.300, -1.200)) +
        bras(c, 'M2 -19.300 5.400 -16.200 7.900 -13.900') + main(8.200, -13.600) +
        teteGrimpeur(c, 1.100, -25.600, false) +
        '</g>';
    }
    return s + '</g>';
  }

  /* La cordée du décor du titre : trois grimpeurs encordés sur l'arête
     (contenu de <g id="cordeeDecor">, dans le repère 1440 × 520 du décor). */
  function decorCordee() {
    var P = [[362, 357, '#58d6bd'], [392, 338, '#ffd77a'], [422, 319, '#e2894f']], s = '', i, a, b, d;
    for (i = 0; i < 2; i++) {
      a = P[i]; b = P[i + 1];
      d = 'M' + (a[0] + 2) + ' ' + (a[1] - 10.5) + 'Q' + ((a[0] + b[0]) / 2 + 2) + ' ' + ((a[1] + b[1]) / 2 - 4) + ' ' + (b[0] - 3) + ' ' + (b[1] - 10.5);
      s += '<path d="' + d + '" fill="none" stroke="#8a6232" stroke-width="1.600" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#f0cf9c" stroke-width="1.600" stroke-linecap="round" stroke-dasharray="1.600 2.400"/>';
    }
    P.forEach(function (q, k) {
      s += '<g>' + grimpeur(q[2], q[0], q[1], 1, 'grimpe') +
        '<animateTransform attributeName="transform" type="translate" values="0 0;0 -.9;0 0" dur="' + (1.7 + k * 0.23) + 's" begin="' + (k * 0.35) + 's" repeatCount="indefinite"/></g>';
    });
    return s;
  }

  /* ════════════ CARTE DU PARCOURS ════════════
     Les 12 étapes sur 4 montagnes de plus en plus hautes.
     rivaux (facultatif) : les 4 rivaux qui attendent aux sommets. */
  var numeroCarte = 0;
  function carteParcours(etape, rivaux) {
    var W = 520, H = 190, s = '', id = 'cp' + (++numeroCarte);
    var pics = [[70, 118], [195, 92], [325, 62], [455, 26]], base = 168;
    var teintes = ['#7a5a86', '#3f7f78', '#6a55b5', '#5b8fc9'];
    var pts = [], i;
    if (!Array.isArray(rivaux)) rivaux = null;
    s += '<svg class="carte-parcours" viewBox="0 -16 ' + W + ' ' + (H + 16) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte du parcours">';
    s += '<defs><clipPath id="' + id + '"><circle r="10.500"/></clipPath></defs>';
    // ciel : étoiles, lune, crêtes lointaines
    [[30, 22, 1], [96, 40, .8], [150, 12, 1.2], [232, 30, .9], [262, 58, .7], [372, 14, 1], [398, 44, .8], [500, 70, .9], [60, 62, .7], [12, 96, .8], [128, 74, .7], [300, -4, .9], [208, -6, .7], [510, 4, 1.1], [436, -8, .7]].forEach(function (e) {
      s += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '" fill="#fff" opacity=".6"/>';
    });
    s += '<path d="M150 10l1 2.600 2.600 1-2.600 1-1 2.600-1-2.600-2.600-1 2.600-1Z" fill="#fff" opacity=".8"/>';
    s += '<circle cx="38" cy="14" r="11" fill="#fff6d6" opacity=".9"/><circle cx="33" cy="10.500" r="2.300" fill="#e6d9b0" opacity=".6"/><circle cx="41.500" cy="18" r="1.500" fill="#e6d9b0" opacity=".6"/>';
    s += '<path d="M0 ' + base + 'V132l34-22 30 20 44-36 38 30 50-52 44 46 40-30 48 38 52-64 44 50 52-30v86Z" fill="#fff" opacity=".07"/>';
    // les quatre massifs
    pics.forEach(function (p, m) {
      var l = 78 + m * 8, h = base - p[1], x = p[0], y = p[1];
      s += '<path d="M' + (x - l) + ' ' + base + 'L' + x + ' ' + y + 'L' + (x + l) + ' ' + base + 'Z" fill="' + teintes[m] + '"/>';
      // face à l'ombre (à droite de l'arête)
      s += '<path d="M' + x + ' ' + y + 'L' + (x + l) + ' ' + base + 'H' + (x + l * 0.16) + 'L' + (x + l * 0.07) + ' ' + (y + h * 0.5) + 'Z" fill="#141127" opacity=".22"/>';
      // reliefs
      s += '<path d="M' + (x - l * 0.56) + ' ' + base + 'L' + (x - l * 0.34) + ' ' + (base - h * 0.34) + 'L' + (x - l * 0.2) + ' ' + base + 'Z" fill="#fff" opacity=".06"/>';
      // neige
      var n = 12 + m * 3, e = 9 + m * 2;
      s += '<path d="M' + x + ' ' + y + 'L' + (x - e) + ' ' + (y + n) + 'l' + (e * 0.38) + '-' + (n * 0.22) + ' ' + (e * 0.36) + ' ' + (n * 0.36) + ' ' + (e * 0.42) + '-' + (n * 0.34) + ' ' + (e * 0.4) + ' ' + (n * 0.4) + ' ' + (e * 0.42) + '-' + (n * 0.2) + 'Z" fill="#fff" opacity=".92"/>';
      s += '<path d="M' + x + ' ' + y + 'L' + (x + e * 0.96) + ' ' + (y + n) + 'l-' + (e * 0.42) + '-' + (n * 0.2) + '-' + (e * 0.4) + ' ' + (n * 0.4) + 'Z" fill="#c9d3f0" opacity=".9"/>';
      pts.push([x - l * 0.62, base - h * 0.3], [x - l * 0.3, base - h * 0.66], [x, y]);
    });
    // nuages
    s += '<path d="M252 84h42a5 5 0 0 0 0-10h-3a8 8 0 0 0-15-3 6.500 6.500 0 0 0-12 3h-12a5 5 0 0 0 0 10Z" fill="#fff" opacity=".2"/>' +
      '<path d="M378 44h34a4.500 4.500 0 0 0 0-9h-3a7 7 0 0 0-13-2 5.500 5.500 0 0 0-10 2h-8a4.500 4.500 0 0 0 0 9Z" fill="#fff" opacity=".17"/>' +
      '<path d="M108 66h28a4 4 0 0 0 0-8h-2a6 6 0 0 0-11-2 5 5 0 0 0-9 2h-6a4 4 0 0 0 0 8Z" fill="#fff" opacity=".15"/>';
    // sol et sapins
    s += '<path d="M0 ' + base + 'H' + W + 'V' + H + 'H0Z" fill="#141127"/>';
    s += '<path d="M0 ' + (base + 1) + 'q65-7 130 0t130 0 130 0 130 0V' + H + 'H0Z" fill="#1b1838"/>';
    [[10, 13], [22, 9], [134, 12], [146, 8], [262, 13], [274, 9], [252, 8], [392, 12], [404, 8], [508, 11], [496, 8]].forEach(function (a) {
      s += '<path d="M' + (a[0] - a[1] * 0.42) + ' ' + (base + 2) + 'L' + a[0] + ' ' + (base + 2 - a[1]) + 'L' + (a[0] + a[1] * 0.42) + ' ' + (base + 2) + 'Z" fill="#1f3a3a"/>';
    });
    // sentier : parcouru (plein) puis à venir (pointillé)
    function sentier(de, a) {
      var d = '';
      for (var k = de; k <= a; k++) {
        var q = k < 0 ? [8, base - 4] : pts[k];
        d += (d ? ' L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
        if (k >= 0 && k % 3 === 2 && k < a) d += ' L' + ((q[0] + pts[k + 1][0]) / 2).toFixed(1) + ' ' + (base - 6);
      }
      return d;
    }
    var ici = Math.min(etape, pts.length - 1);
    s += '<path d="' + sentier(-1, pts.length - 1) + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.200" stroke-dasharray=".1 5.500" stroke-linecap="round"/>';
    if (ici >= 0) s += '<path d="' + sentier(-1, ici) + '" fill="none" stroke="#ffd77a" stroke-opacity=".8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    // étapes, drapeaux, rivaux
    pts.forEach(function (q, k) {
      var fait = k < etape, la = k === etape, som = k % 3 === 2, m = (k - 2) / 3;
      if (som) {
        s += '<path d="M' + q[0] + ' ' + (q[1] - 1) + 'v-14" stroke="#f6efe4" stroke-width="1.600" stroke-linecap="round"/>' +
          '<path d="M' + q[0] + ' ' + (q[1] - 15) + 'q5 -1.500 9.500 1.500q-4.500 3-9.500 4.500Z" fill="' + (fait ? '#6fd08c' : (la ? '#ffd77a' : '#ff7d6e')) + '"/>';
        if (rivaux && rivaux[m] && PERSOS[rivaux[m]]) {
          var mx = q[0] + 23, my = q[1] - 3, anneau = fait ? '#6fd08c' : (la ? '#ffd77a' : '#ff7d6e');
          s += '<g transform="translate(' + mx + ' ' + my + ')">' +
            (la ? '<circle r="15" fill="#ffd77a" opacity=".2"/>' : '') +
            '<circle r="11.500" fill="#141127"/><circle r="10.500" fill="' + (fait ? '#3a3458' : '#7a2734') + '"/>' +
            '<g clip-path="url(#' + id + ')"' + (fait ? ' opacity=".45"' : '') + '><svg x="-10.500" y="-10.500" width="21" height="21" viewBox="0 3 100 98">' + dessinPerso(PERSOS[rivaux[m]]) + '</svg></g>' +
            '<circle r="10.900" fill="none" stroke="' + anneau + '" stroke-width="' + (la ? 2 : 1.5) + '"/>' +
            (fait ? '<circle cx="8" cy="8" r="4.300" fill="#6fd08c" stroke="#141127" stroke-width="1"/><path d="M6 8l1.500 1.500 2.800-3" fill="none" stroke="#141127" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
            '</g>';
        }
      }
      if (la) s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9.500" fill="#ffd77a" opacity=".22"/>';
      s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (la ? 5.6 : 4.3) + '" fill="' + (fait ? '#6fd08c' : (la ? '#ffd77a' : '#3a3458')) + '" stroke="#141127" stroke-width="1.800"/>';
      if (fait) s += '<path d="M' + (q[0] - 1.9) + ' ' + q[1] + 'l1.400 1.400 2.500-2.800" fill="none" stroke="#141127" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    // le grimpeur
    var q = pts[ici], victoire = etape >= pts.length;
    if (ici % 3 === 2) {
      // au sommet : il se tient sur l'arête, juste à gauche du drapeau
      var mq = pics[(ici - 2) / 3], pente = (base - mq[1]) / (78 + (ici - 2) / 3 * 8);
      s += grimpeur('#e2894f', q[0] - 15, q[1] - 5 + 15 * pente, 1.050, victoire ? 'victoire' : 'grimpe');
    } else {
      s += grimpeur('#e2894f', q[0] - 1, q[1] - 6, 1.050, 'grimpe');
    }
    return s + '</svg>';
  }

  /* ════════════ LE REFUGE (vignette) ════════════ */
  function refuge() {
    return '<svg class="vignette-refuge" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="14" cy="10" r=".8" fill="#fff" opacity=".8"/><circle cx="34" cy="20" r=".6" fill="#fff" opacity=".7"/><circle cx="92" cy="8" r=".8" fill="#fff" opacity=".8"/><circle cx="108" cy="24" r=".6" fill="#fff" opacity=".7"/><circle cx="70" cy="13" r=".5" fill="#fff" opacity=".7"/>' +
      '<path d="M101.310 9.010A6 6 0 1 0 106.430 17.550A5 5 0 1 1 101.310 9.010Z" fill="#fff6d6" opacity=".92"/>' +
      '<path d="M0 66 22 40l14 14 20-30 22 28 14-12 28 26v14H0Z" fill="#2a2450"/>' +
      '<path d="m56 24-7 10.500 4.500-2 3 4 3.500-4.500 3.500 2Z" fill="#fff" opacity=".85"/><path d="m22 40-5 6 3.500-1 2 2.500 2.500-3 2.500 1Z" fill="#fff" opacity=".6"/>' +
      '<path d="M0 70h120v10H0Z" fill="#17142e"/><path d="M0 70q30-3 60 0t60 0v3H0Z" fill="#fff" opacity=".1"/>' +
      '<path d="M98 70l5-17 5 17ZM106 70l4.500-14 4.500 14ZM8 70l4.500-15 4.500 15Z" fill="#1f3a3a"/>' +
      '<path d="M100.500 61.500l2.500-8.500 2.500 8.500ZM10.500 62l2-7 2 7Z" fill="#fff" opacity=".5"/>' +
      // fumée, cheminée
      '<path d="M71.500 34c-1.500-3.500 2.500-5 1-8.500s2-4.500 1-7" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.400" stroke-linecap="round"/>' +
      '<rect x="68" y="35" width="7" height="11" fill="#5a3a2a"/><rect x="67" y="34" width="9" height="2.400" rx="1" fill="#fff" opacity=".9"/>' +
      // chalet
      '<rect x="41" y="50" width="38" height="20" fill="#7a5238"/>' +
      '<path d="M41 55h38M41 60h38M41 65h38" stroke="#5e3d28" stroke-width="1"/>' +
      '<path d="M35 51 60 32.500 85 51Z" fill="#b8563a"/><path d="M41 50h38l-19-14Z" fill="#8a5a3c"/>' +
      '<path d="M35 51 60 32.500 85 51" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="44" r="2.300" fill="#ffd77a"/>' +
      '<rect x="45.500" y="54" width="10" height="9.500" rx="1.200" fill="#ffd77a"/><path d="M50.500 54v9.500M45.500 58.700h10" stroke="#7a5238" stroke-width="1.200"/>' +
      '<rect x="44.500" y="63.300" width="12" height="1.600" rx=".8" fill="#fff" opacity=".85"/>' +
      '<rect x="63.500" y="56" width="9.500" height="14" rx="1.200" fill="#4a2f20"/><circle cx="71" cy="63.500" r=".9" fill="#ffd77a"/>' +
      '<ellipse cx="50.500" cy="71" rx="13" ry="2.600" fill="#ffd77a" opacity=".2"/>' +
      // lanterne
      '<path d="M88 70V58.500" stroke="#3a2a20" stroke-width="1"/><rect x="86.500" y="55.500" width="3" height="3.600" rx=".8" fill="#ffd77a"/><circle cx="88" cy="57.300" r="4" fill="#ffd77a" opacity=".22"/>' +
      grimpeur('#58d6bd', 27, 70, 0.56, 'repos') + grimpeur('#e2894f', 97, 70, 0.56, 'marche') +
      '</svg>';
  }

  /* ════════════ LES PAQUETS DE DÉPART ════════════
     Un dos de carte et son emblème (repère 0 0 80 100). */
  var POLICE = 'font-family="Fraunces, Georgia, serif" font-weight="600" text-anchor="middle"';
  function miniCarte(x, y, r, fond, txt, couleur) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><rect x="-9" y="-12" width="18" height="24" rx="3" fill="' + fond + '" stroke="#141127" stroke-opacity=".35" stroke-width=".8"/>' +
      (txt ? '<text y="4.500" font-size="12" ' + POLICE + ' fill="' + (couleur || '#2b2233') + '">' + txt + '</text>' : '') + '</g>';
  }
  var PAQUETS_ART = {
    classique: { c: '#3d4a9a', e: '<path d="M-17 11 -4 -11l6 10 4-5.500L17 11Z" fill="#f6efe2"/><path d="M-4 -11l-4.500 7.600 3-1.300 2.200 2.800 2.300-3.300 2 1Z" fill="#9cc3e6"/><path d="M6 -6.500l-2.300 3.200 2.600.400 1.800 2 1.500-1.300Z" fill="#9cc3e6"/>' },
    troc: { c: '#2f8a80', e: '<g fill="none" stroke="#f6efe2" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"><path d="M-12 -5.500h22l-6-6M12 5.500h-22l6 6"/></g>' },
    grandemain: { c: '#7450c4', e: '' },
    premiers: { c: '#b8423f', e: '' },
    leger: { c: '#4f97c9', e: '<path d="M-10 13C-11 -2 -2 -13 12 -15 13 -2 6 9 -6 10.500Z" fill="#f6efe2"/><path d="M-12 15 8 -9M-4.500 5.500h-5M0 0h-6.500M4.500 -5.500h-5.500M-1 1.500v5.500M3.500 -4v6" fill="none" stroke="#4f97c9" stroke-width="1.500" stroke-linecap="round"/>' },
    tresor: { c: '#b9822a', e: '<g stroke="#8a5f0e" stroke-width="1"><ellipse cx="-5" cy="9" rx="9" ry="3.500" fill="#e8b84a"/><path d="M-14 5v4a9 3.500 0 0 0 18 0V5" fill="#e8b84a"/><ellipse cx="-5" cy="5" rx="9" ry="3.500" fill="#ffd77a"/><path d="M-14 1v4a9 3.500 0 0 0 18 0V1" fill="#e8b84a"/><ellipse cx="-5" cy="1" rx="9" ry="3.500" fill="#ffd77a"/>' +
      '<ellipse cx="7" cy="-3" rx="9" ry="3.500" fill="#e8b84a"/><path d="M-2 -7v4a9 3.500 0 0 0 18 0v-4" fill="#e8b84a"/><ellipse cx="7" cy="-7" rx="9" ry="3.500" fill="#ffd77a"/></g><path d="M12 -15l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1Z" fill="#fff6d6"/>' },
    guide: { c: '#3f8a5a', e: '<circle r="14.500" fill="#f6efe2"/><circle r="14.500" fill="none" stroke="#1f4a30" stroke-width="1.500"/><path d="M0 -12v2.500M0 9.500v2.500M-12 0h2.500M9.500 0h2.500" stroke="#1f4a30" stroke-width="1.500" stroke-linecap="round"/><path d="M6.500 -6.500 2.200 2.200-6.500 6.500-2.200 -2.200Z" fill="#e0483e"/><path d="M-6.500 6.500 2.200 2.200-2.200 -2.200Z" fill="#3a3458"/><circle r="1.400" fill="#f6efe2"/>' },
    cristal: { c: '#2f9fb5', e: '<path d="M-9 -13h18l7 9L0 15-16 -4Z" fill="#d6f6ff"/><path d="M-16 -4h32L0 15Z" fill="#9fe3f5"/><path d="M-9 -13-5 -4 0 15 5 -4 9 -13M-16 -4h32" fill="none" stroke="#2f7f95" stroke-width="1.200" stroke-linejoin="round"/><path d="M-9 -13h18l7 9L0 15-16 -4Z" fill="none" stroke="#2f7f95" stroke-width="1.300" stroke-linejoin="round"/><path d="M13 -16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" fill="#fff"/>' },
    carres: { c: '#d0762f', e: '<rect x="-14" y="-14" width="28" height="28" rx="2.500" fill="#f6efe2"/><path d="M-14 -4.700h28M-14 4.700h28M-4.700 -14v28M4.700 -14v28" stroke="#d0762f" stroke-width="1.300"/><rect x="-14" y="-14" width="28" height="28" rx="2.500" fill="none" stroke="#7a3f12" stroke-width="1.400"/><rect x="-4.700" y="-4.700" width="9.400" height="9.400" fill="#ffd77a" stroke="#7a3f12" stroke-width="1"/>' }
  };
  PAQUETS_ART.grandemain.e = miniCarte(-11, 3, -24, '#e6dcf7') + miniCarte(-4, -1, -8, '#f0e8fb') + miniCarte(4, -1, 8, '#f6efe2') + miniCarte(11, 3, 24, '#fffaf0', '9', '#7450c4');
  PAQUETS_ART.premiers.e = miniCarte(-6, -2, -10, '#f3d9d3', '7', '#b8423f') + miniCarte(6, 2, 8, '#fffaf0', '7', '#b8423f');

  function paquetArt(id) {
    var a = PAQUETS_ART[id] || PAQUETS_ART.classique, c = a.c, o = fonce(c, 0.35), l = clair(c, 0.28);
    return '<svg class="paquet-art" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="11" y="9" width="62" height="86" rx="8" fill="' + fonce(c, 0.55) + '"/>' +
      '<rect x="8.500" y="6.500" width="62" height="86" rx="8" fill="' + o + '"/>' +
      '<rect x="6" y="4" width="62" height="86" rx="8" fill="' + c + '"/>' +
      '<path d="M6 12a8 8 0 0 1 8-8h46a8 8 0 0 1 8 8v22C48 44 26 30 6 42Z" fill="#fff" opacity=".1"/>' +
      '<rect x="10.500" y="8.500" width="53" height="77" rx="5" fill="none" stroke="' + l + '" stroke-width="1.200" opacity=".8"/>' +
      '<path d="M37 12.500l2 3.500-2 3.500-2-3.500ZM37 74.500l2 3.500-2 3.500-2-3.500Z" fill="' + l + '" opacity=".9"/>' +
      '<path d="M16 16h13M45 16h13M16 78h13M45 78h13" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
      '<circle cx="37" cy="47" r="24" fill="' + o + '" opacity=".55"/>' +
      '<g transform="translate(37 47) scale(1.14)">' + a.e + '</g>' +
      '</svg>';
  }

  racine.CordeeDessins = {
    portrait: portrait, gardien: gardien, icone: icone, ICONES: Object.keys(TRAITS),
    grimpeur: grimpeur, decorCordee: decorCordee, carteParcours: carteParcours, refuge: refuge,
    paquetArt: paquetArt, PAQUETS_ART: Object.keys(PAQUETS_ART), PERSOS: PERSOS
  };
})(typeof window !== 'undefined' ? window : globalThis);
