/* Objectif passeport — réglages du moteur partagé avec « Premier salaire » */
'use strict';
window.REGLAGES = {
  /* Contre les réponses au hasard : durée (en secondes) de la pause après deux erreurs de suite ; une carte mal rangée repart à la fin */
  frein: 10,
  cle: 'mathenlarge_passeport_educfi', dossier: 'passeport-educfi/images/',
  images: ['salle-maison', 'salle-epargne', 'salle-credit', 'salle-arnaques', 'salle-controle', 'objet-cochon', 'objet-tampon', 'objet-livret', 'objet-telephone', 'objet-carte', 'perso-worker', 'perso-male-e', 'perso-female-f', 'perso-female-b-emote-yes', 'perso-male-f-emote-yes', 'perso-female-e-emote-yes'],
  heros: { a: { img: 'perso-worker' }, b: { img: 'perso-male-e' }, c: { img: 'perso-female-f' }, d: { img: 'perso-female-b' }, e: { img: 'perso-male-f' }, f: { img: 'perso-female-e' } }
};
/* Avec le code de l'élève (compte-eleve.js), la partie suit l'élève d'un ordinateur à l'autre. Son prénom, sa signature
   et l'identité écrite sur la copie restent ici : en ligne, il n'y a que le code. */
COMPTE.relier({ champ: 'passeport', donner: entier => { const o = { ...S }; if (!entier) { delete o.nom; delete o.sig; if (o.off) { o.off = { ...o.off }; delete o.off.id; } } return o; }, etat: e => window.CODE && CODE.etat(e) });
REGLAGES.lire = () => COMPTE.ici();
{ let avant = ''; REGLAGES.sauver = () => {
  if (!COMPTE.code()) return false;
  /* Un visa, une note, un test rendu : enregistré tout de suite. Le reste attend quelques secondes. */
  const x = JSON.stringify([Object.values(S.ep).map(e => [e.fait, e.et]), S.note, S.off && S.off.es]), vite = !!avant && x !== avant; avant = x; COMPTE.sauver(vite); return true;
}; }
