// Les six nuits. Chaque nuit : un lieu, un objet à rapporter, une seule nouveauté, trois passages.
// gardes : leur courbe ; caches : où se cacher ; cle : casier où rester 2 s ; grince : plancher à passer à 1 m par seconde au plus ;
// portes : ouvertes entre ces secondes ; droite : chariot, une seule vitesse ; ami : sa courbe, et la table du rendez-vous ;
// noir : on ne voit pas les gardiens avant de se lancer ; releve : il faut d'abord tracer la ronde soi-même ; limite : temps maximum.
export const NUITS = [
  { lieu: 'couloir', nom: 'Le couloir', objet: 'Ton sac', P: [
    { depart: 0, but: 10, cle: 4, t: 'Prends la clé, puis va à la porte.', p: 'La clé est dans le casier, à 4 m : il te faut 2 s sur place. La porte est à 10 m.',
      b: ['La porte s’ouvre.', 'Au casier, ton trait était plat : le temps passe, la distance ne change pas. Donc tu ne bouges pas.'], i: 'Quand tu ne bouges pas, le temps continue d’avancer, mais ta distance reste la même.' },
    { depart: 0, but: 10, caches: [3, 7], gardes: [{ C: [[0, 10], [1, 10], [11, 0], [12, 0]] }], ronde: ['Regarde le gardien.', 'Sa courbe se trace pendant qu’il marche. Elle descend : il revient vers l’entrée.'], t: 'Va à la porte sans être vu.', p: 'Le gardien éclaire 4 m devant lui. Il ne te voit pas si tu es arrêté entre deux meubles, à 3 m ou à 7 m.',
      b: ['Tu récupères ton sac.', 'Là où les deux courbes se coupent, vous étiez au même endroit, au même moment. Heureusement, tu étais caché.'], i: 'Cherche à quel moment il passe devant la cachette des 3 m. Tu dois y être avant, et repartir après.' },
    { depart: 10, but: 0, caches: [3, 7], noir: 1, gardes: [{ C: [[0, 0], [4, 6], [8, 2], [12, 10]] }], t: 'Tu as ton sac. Reviens à l’entrée.', p: 'Cette fois, tu ne vois plus le gardien : tu n’as que sa courbe. Les cachettes sont à 3 m et à 7 m.',
      b: ['Tu es sorti, avec ton sac !', 'Ta courbe descend : tu te rapproches de l’entrée. Plus elle est raide, plus tu vas vite.'], i: 'De 4 s à 8 s, il te tourne le dos et redescend. Tu peux le suivre, sans le rattraper.' } ] },
  { lieu: 'cdi', nom: 'Le CDI', objet: 'Ton carnet', P: [
    { depart: 0, but: 10, grince: [[3, 7]], limite: 7, t: 'Le vieux plancher grince.', p: 'Entre 3 m et 7 m, fais au plus 1 m par seconde. Arrive au fond en 7 s au plus : le CDI ferme.',
      b: ['Pas un bruit.', 'Sur le plancher, ton trait montait peu : tu marchais lentement. Ailleurs, il était plus raide : tu allais plus vite.'], i: 'Pour 4 m de plancher, il faut au moins 4 s. Combien de temps te reste-t-il pour les 6 autres mètres ?' },
    { depart: 0, but: 10, caches: [2, 8], grince: [[4, 7]], gardes: [{ C: [[0, 10], [5, 0], [7, 0], [12, 10]] }], ronde: ['Regarde le gardien.', 'Il va plus vite que l’autre nuit : son trait est plus raide.'], t: 'Traverse le CDI.', p: 'Le plancher grince entre 4 m et 7 m : 1 m par seconde au plus. Les cachettes sont à 2 m et à 8 m.',
      b: ['Tu retrouves ton carnet.', 'Tu as changé de vitesse plusieurs fois, et chaque changement se voit : le trait se casse.'], i: 'Il passe à 2 m une première fois. Juste après, tu as de l’avance sur lui.' },
    { depart: 10, but: 0, caches: [5], grince: [[1, 4]], noir: 1, gardes: [{ C: [[0, 0], [3, 0], [8, 10], [12, 10]] }], t: 'Ressors avec ton carnet.', p: 'Le plancher grince entre 1 m et 4 m. Une seule cachette, à 5 m. Le gardien est dans le noir : lis sa courbe.',
      b: ['Dehors !', 'Pour descendre de 3 m sans bruit, il te fallait au moins 3 s. Tu devais donc quitter ta cachette assez tôt.'], i: 'Calcule l’heure à laquelle il passe à 5 m. Puis compte le temps qu’il te faut pour finir.' } ] },
  { lieu: 'gymnase', nom: 'Le gymnase', objet: 'Ton ballon', P: [
    { depart: 0, but: 10, droite: 1, portes: [{ d: 4, ouvert: [[5, 6]] }, { d: 8, ouvert: [[7, 8]] }], t: 'Le chariot n’a pas de frein.', p: 'Une fois lancé, il garde la même vitesse : ton trait est tout droit. La grille des 4 m est ouverte de 5 s à 6 s, celle des 8 m de 7 s à 8 s.',
      b: ['Ça passe !', 'Même vitesse du début à la fin : la courbe est une droite. Tu as choisi l’heure du départ et la pente.'], i: 'Place deux points sur le papier : un où la première grille est ouverte, un où la deuxième est ouverte. Ta droite passe par là.' },
    { depart: 0, but: 10, droite: 1, portes: [{ d: 5, ouvert: [[6, 7], [9, 10]] }], gardes: [{ C: [[0, 1], [3, 1], [9, 10]], sort: 1, elle: 1 }], ronde: ['Regarde la gardienne.', 'Elle traverse le gymnase, puis elle sort par le fond à 9 s.'], t: 'Passe derrière elle.', p: 'Elle ne voit que devant elle. La grille des 5 m est ouverte de 6 s à 7 s, puis de 9 s à 10 s. Une seule vitesse !',
      b: ['Tu récupères ton ballon.', 'Ta droite est restée sous la sienne : tu ne l’as jamais rattrapée.'], i: 'Ta droite doit rester sous sa courbe jusqu’à 9 s.' },
    { depart: 10, but: 0, droite: 1, noir: 1, portes: [{ d: 3, ouvert: [[3, 5], [9, 10]] }], gardes: [{ C: [[0, 9], [1, 9], [7, 0]], sort: 1, elle: 1 }], t: 'Retour en chariot.', p: 'La grille des 3 m est ouverte de 3 s à 5 s, puis de 9 s à 10 s. La gardienne est dans le noir et sort par l’entrée à 7 s.',
      b: ['Quel virage !', 'Ta droite descend, sans jamais croiser la sienne. Deux droites, deux vitesses.'], i: 'Elle est devant toi. Si ta droite croise la sienne, tu la rattrapes.' } ] },
  { lieu: 'cantine', nom: 'La cantine', objet: 'Ton enceinte', P: [
    { depart: 0, but: 10, ami: { C: [[0, 10], [4, 10], [8, 2], [12, 2]], d: 4 }, t: 'Lina a la clé du fond.', p: 'Elle passe à la table des 4 m sans s’arrêter. Sois à la table en même temps qu’elle, puis va au fond.',
      b: ['Elle t’a donné la clé.', 'Cette fois, tu voulais que les courbes se coupent : même endroit, même moment.'], i: 'Cherche 4 m sur l’axe des distances, va jusqu’à la courbe de Lina, puis descends lire l’heure.' },
    { depart: 0, but: 10, caches: [3], ami: { C: [[0, 10], [6, 10], [10, 4], [12, 4]] }, gardes: [{ C: [[0, 10], [1, 10], [7, 0]], sort: 1 }], ronde: ['Deux courbes à lire.', 'En rouge, le gardien. En bleu, Lina, qui part plus tard.'], t: 'Évite l’un, retrouve l’autre.', p: 'Croise Lina où tu veux : elle te donne la clé du fond. Mais évite le gardien. Il y a une cachette à 3 m.',
      b: ['Tu retrouves ton enceinte.', 'Deux courbes se coupaient avec la tienne : une fois caché, une fois exprès.'], i: 'Règle d’abord le problème du gardien. Lina arrive après lui.' },
    { depart: 10, but: 0, limite: 10, caches: [6], noir: 1, ami: { C: [[0, 0], [3, 3], [7, 3], [10, 6]], d: 3 }, gardes: [{ C: [[0, 0], [2, 0], [7, 10]], sort: 1 }], t: 'Rends-lui la clé.', p: 'Lina s’arrête à la table des 3 m. Retrouve-la pendant qu’elle y est, puis sors en 10 s au plus. Cachette à 6 m.',
      b: ['Mission finie pour Lina aussi.', 'Son palier te disait combien de temps elle t’attendait.'], i: 'Le gardien passe à 6 m à 5 s. Lina quitte la table à 7 s.' } ] },
  { lieu: 'labo', nom: 'Le labo', objet: 'La mascotte de la classe', P: [
    { depart: 0, but: 10, releve: 1, caches: [5], gardes: [{ C: [[0, 10], [2, 10], [7, 0], [12, 0]] }], t: 'Traverse le labo.', p: 'Tu connais sa ronde : c’est toi qui l’as tracée. La cachette est à 5 m.',
      b: ['Bien observé.', 'Tu as fait le chemin dans l’autre sens : de ce que tu vois jusqu’à la courbe.'], i: 'Il part à 2 s. À quelle heure passe-t-il à 5 m ?' },
    { depart: 0, but: 10, releve: 1, caches: [2, 6], gardes: [{ C: [[0, 4], [3, 4], [5, 8], [7, 8], [11, 0], [12, 0]] }], t: 'Attrape la mascotte.', p: 'Il s’arrête, repart, fait demi-tour : tout est sur ta courbe. Les cachettes sont à 2 m et à 6 m.',
      b: ['Tu as la mascotte.', 'Chaque arrêt est un palier, chaque demi-tour est une pointe.'], i: 'Au début, il regarde vers le fond : il ne voit pas derrière lui.' },
    { depart: 10, but: 0, releve: 1, caches: [3, 7], gardes: [{ C: [[0, 0], [1, 0], [6, 10]], sort: 1 }, { C: [[5, 10], [10, 0]], elle: 1, connu: 1, sort: 1 }], t: 'Deux rondes à la fois.', p: 'En rouge, lui. En violet, elle : elle entre par le fond à 5 s. Les cachettes sont à 3 m et à 7 m.',
      b: ['Sorti entre les deux !', 'Tu as lu deux courbes en même temps que la tienne.'], i: 'Dès qu’il est passé devant ta cachette, regarde l’heure : combien de temps avant qu’elle arrive ?' } ] },
  { lieu: 'bureau', nom: 'La dernière nuit', objet: 'Le coffre confisqué', P: [
    { depart: 0, but: 10, caches: [3, 6], grince: [[7, 9]], gardes: [{ C: [[0, 10], [4, 2], [6, 2], [10, 10]], sort: 1 }], ronde: ['Regarde bien.', 'Il fait demi-tour deux fois. Repère les pointes.'], t: 'Va jusqu’au bureau.', p: 'Cachettes à 3 m et à 6 m. Le plancher grince entre 7 m et 9 m.',
      b: ['Tu y es presque.', 'Arrêt, vitesse, demi-tour : tu lis tout ça d’un coup d’œil, maintenant.'], i: 'Il repasse une deuxième fois. Attends qu’il soit devant toi, puis suis-le de loin.' },
    { depart: 0, but: 10, noir: 1, caches: [5], portes: [{ d: 7, ouvert: [[3, 4], [8, 10]] }], ami: { C: [[6, 0], [10, 8], [12, 8]] }, gardes: [{ C: [[0, 10], [2, 10], [7, 0]], sort: 1 }], t: 'Lina a le code du coffre.', p: 'Elle entre à 6 s. Croise-la avant le fond. La grille des 7 m est ouverte de 3 s à 4 s, puis de 8 s à 10 s. Cachette à 5 m.',
      b: ['Le coffre est ouvert !', 'Gardien, grille, rendez-vous : une seule courbe a tout réglé.'], i: 'Attends Lina dans la cachette : elle va te rattraper.' },
    { depart: 10, but: 0, noir: 1, caches: [2, 5, 8], gardes: [{ C: [[0, 0], [5, 10], [7, 10], [12, 0]] }, { C: [[0, 4], [2, 4], [4, 0], [7, 0], [12, 10]], elle: 1 }], t: 'Rapporte tout.', p: 'Deux gardiens, deux courbes, et personne à voir. Les cachettes sont à 2 m, à 5 m et à 8 m.',
      b: ['Tout le monde retrouve ses affaires.', 'Une simple ligne t’a fait traverser tout le collège.'], i: 'Avance de cachette en cachette. À chaque fois, cherche les deux courbes à cette hauteur.' } ] },
];

// Une nuit au hasard : on tire des rondes jusqu'à en trouver une faisable, mais pas d'un seul trait.
export function auHasard(resoudre) {
  const de = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = L => L[de(0, L.length - 1)];
  const ronde = (d0, t0) => { const C = [[t0, d0]]; let t = t0, d = d0; if (Math.random() < .6) { t += de(1, 2); C.push([t, d]); } while (t < 12) { const e = de(0, 10), dt = Math.max(1, Math.ceil(Math.abs(e - d) / un([1, 1.5, 2]))); if (Math.abs(e - d) < 3) continue; t = Math.min(12, t + dt); d = t === 12 ? Math.round((C.at(-1)[1] + (e - C.at(-1)[1]) * (12 - C.at(-1)[0]) / dt) * 2) / 2 : e; C.push([t, d]); } return C; };
  for (let k = 0; k < 400; k++) {
    const retour = Math.random() < .5, N = { depart: retour ? 10 : 0, but: retour ? 0 : 10, caches: un([[3, 7], [2, 5, 8], [4, 8], [2, 6], [5]]), noir: 1, hasard: 1, gardes: [{ C: ronde(retour ? de(0, 4) : de(6, 10), 0) }] };
    if (Math.random() < .4) N.gardes.push({ C: ronde(un([0, 10]), de(3, 6)), elle: 1 }); const s = Math.random(); if (s < .35) { const a = un([1, 3, 6]); N.grince = [[a, a + 2]]; if (N.caches.some(c => c > a && c < a + 2)) delete N.grince; } else if (s < .6) { const h = de(3, 8); N.portes = [{ d: un([1, 9]), ouvert: [[h, h + 2]] }]; }
    const r = resoudre(N); if (r.min < 3 || r.min > 6) continue;
    N.t = retour ? 'Reviens à l’entrée.' : 'Va jusqu’au fond.'; N.p = `Cachettes à ${N.caches.join(' m, à ')} m.`.replace(/, (?=à \d+ m\.$)/, ' et ') + (N.grince ? ` Le plancher grince entre ${N.grince[0][0]} m et ${N.grince[0][1]} m : 1 m par seconde au plus.` : '') + (N.portes ? ` La grille des ${N.portes[0].d} m est ouverte de ${N.portes[0].ouvert[0][0]} s à ${N.portes[0].ouvert[0][1]} s.` : '');
    N.b = ['Bien joué !', 'Cette nuit-là n’existait pas avant toi. La prochaine sera différente.']; N.i = 'Pour chaque cachette, cherche à quel moment une courbe de gardien passe à cette hauteur.'; N.sol = r.C; return N;
  }
  return null;
}
