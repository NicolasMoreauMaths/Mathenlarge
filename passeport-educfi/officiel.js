/* Le questionnaire officiel du passeport EDUCFI (mallette Éducation nationale et Banque de France) : textes et barème repris tels quels.
   Fichier commun à l'activité des élèves et à la page de résultats du professeur (passeport-prof.html).
   Même ordre que QUIZ (quiz.js) : la question n travaille le même sujet. d: 1 = fait aussi partie de la version à 10 questions. */
'use strict';
window.OFFICIEL = (() => {
  const Q = [
    { d: 1, q: 'Quelles sont les ressources parmi les réponses proposées ci-dessous ?', o: [['Un salaire', 1], ['Un billet de banque', 0], ['Une pension de retraite', 1], ['Un revenu commercial ou agricole', 1], ['Une allocation familiale', 1]] },
    { q: 'Pour une famille, quelles sont les dépenses prioritaires parmi les suivantes ?', c: 'Choisissez-en trois qui vous paraissent prioritaires.', o: [['L’électricité', 1], ['Les sorties', 0], ['Les cadeaux', 0], ['Les jeux', 0], ['Le loyer', 1], ['Les courses alimentaires', 1]] },
    { u: 1, q: 'Que sont des dépenses fixes ?', o: [['Des dépenses régulières dont le montant peut être facilement modifié.', 0], ['Des dépenses régulières dont le montant ne peut pas être facilement modifié.', 1], ['Des dépenses associées à un revenu.', 0]] },
    { d: 1, q: 'Parmi les réponses suivantes, quelles sont les dépenses que vous pouvez faire baisser ?', o: [['Le loyer', 0], ['Les loisirs', 1], ['Les frais de téléphone et internet hors forfait', 1], ['L’assurance pour la voiture', 0]] },
    { q: 'Parmi les réponses suivantes, quelles actions peuvent vous aider à maîtriser les dépenses liées à l’alimentation ?', o: [['Comparer les prix avant d’acheter.', 1], ['Préparer à l’avance une liste des produits dont on a besoin.', 1], ['Toujours payer avec sa carte bancaire.', 0]] },
    { d: 1, q: 'Comment faire des économies d’eau ou d’énergie ?', o: [['Éteindre complètement l’ordinateur et la télévision quand on ne s’en sert pas.', 1], ['Éteindre la lumière quand on quitte une pièce.', 1], ['Prendre des douches plutôt que des bains.', 1], ['Prendre le vélo ou marcher plutôt que prendre la voiture.', 1], ['Utiliser le programme « éco » de la machine à laver ou du lave-vaisselle.', 1], ['Faire marcher la climatisation à fond en été.', 0]] },
    { d: 1, u: 1, q: 'Quelle est la température conseillée dans son logement pour maîtriser ses dépenses d’énergie ?', o: [['16 degrés', 0], ['19 degrés', 1], ['22 degrés', 0], ['24 degrés', 0]] },
    { u: 1, q: 'Si vous déposez de l’argent sur un compte bancaire, le compte est-il crédité ou débité ?', o: [['Crédité.', 1], ['Débité.', 0]] },
    { u: 1, q: 'À quoi correspond le solde d’un compte bancaire ?', o: [['Une réduction offerte par ma banque.', 0], ['La différence entre ce qui rentre sur le compte (les ressources) et ce qui sort (les dépenses).', 1], ['Le montant du salaire qui arrive sur le compte.', 0]] },
    { u: 1, q: 'Comment m’assurer que le solde de mon compte est créditeur ?', o: [['J’attends d’être payé.', 0], ['Je consulte mon relevé de compte régulièrement et je fais régulièrement mon budget.', 1], ['Je ne fais pas plus d’une dépense par jour.', 0]] },
    { d: 1, u: 1, q: 'Qu’est-ce qu’un découvert autorisé sur un compte bancaire ?', o: [['Un droit pour moi.', 0], ['Une somme d’argent offerte par ma banque.', 0], ['Une somme d’argent prêtée par ma banque avec des frais supplémentaires pour moi.', 1]] },
    { q: 'Épargner, c’est mettre de l’argent de côté pour… ?', o: [['Faire face à des dépenses imprévues.', 1], ['Gagner de l’argent grâce aux intérêts que cela rapporte.', 1], ['Préparer le financement d’un futur achat ou d’un futur projet.', 1]] },
    { d: 1, u: 1, q: 'Vous déposez 200 € le 1er janvier sur un livret d’épargne avec un taux d’intérêt de 2 %. Au bout d’un an, quelle somme sera disponible sur le livret si vous n’avez pas touché à cet argent ?', o: [['201 €', 0], ['202 €', 0], ['203 €', 0], ['204 €', 1]] },
    { d: 1, q: 'Citez au moins un signe de sécurité qui permet de reconnaître un vrai billet.', o: [['Une bande argentée réfléchissante sur le côté.', 1], ['Une puce électronique dans le billet.', 0], ['Un nombre qui change de couleur quand on incline le billet.', 1], ['Une tête qui apparait par transparence quand on tourne le billet vers la lumière et qu’on regarde à travers.', 1]] },
    { d: 1, q: 'Quelles questions devez-vous vous poser avant de souscrire un crédit ?', o: [['Ai-je vraiment besoin de ce crédit ?', 1], ['Vais-je pouvoir le rembourser jusqu’au bout ?', 1], ['Combien me coûtera en tout ce crédit ?', 1]] },
    { q: 'Comment repérer qu’un site est sécurisé pour le paiement sur Internet ?', o: [['Un « s » est ajouté après le « http » dans la barre d’adresse.', 1], ['Un cadenas verrouillé apparaît sur un côté de l’écran.', 1], ['Un code barre apparaît à l’écran.', 0], ['Le symbole € est signalé.', 0]] },
    { q: 'Quels sont les risques si je perds ma carte bancaire ?', o: [['Aucun : sans le code secret, personne ne peut l’utiliser.', 0], ['Si quelqu’un la trouve, il peut l’utiliser pour effectuer des achats en ligne.', 1], ['Si quelqu’un la trouve, il peut régler certains achats chez un commerçant avec le paiement sans contact.', 1]] },
    { u: 1, q: 'Qu’est-ce que le cryptogramme d’une carte bancaire ?', o: [['Une image', 0], ['Un numéro', 1], ['La signature du titulaire', 0]] },
    { d: 1, u: 1, c: '', q: 'Un placement financier qui peut rapporter beaucoup d’argent est risqué. Autrement dit, vous n’êtes pas sûr(e) de récupérer l’argent que vous avez placé au départ.', o: [['Vrai', 1], ['Faux', 0]] },
    { d: 1, u: 1, q: 'Vous recevez un message de votre banque qui vous demande de cliquer sur un lien et de saisir votre numéro de carte bancaire. Que faites-vous ?', o: [['Je fais ce qui est demandé.', 0], ['Je ne fais pas ce qui est demandé.', 1], ['Je ne sais pas.', 0]] }
  ];
  const consigne = q => q.c ?? (q.u ? 'Une seule réponse est possible.' : 'Plusieurs réponses sont possibles.');
  /* Les questions d'une version (10 ou 20) : leurs places dans Q */
  const version = n => Q.map((_, k) => k).filter(k => n === 20 || Q[k].d);
  /* Barème officiel : 1 point si au moins une bonne réponse est cochée et aucune mauvaise, sinon 0 */
  const juste = (q, pris) => pris.length > 0 && pris.every(i => q.o[i] && q.o[i][1]);
  /* Un essai rendu garde ses réponses en court : '02' = 1re et 3e cases cochées, '' = pas de réponse */
  const cases = r => [...new Set(String(r || ''))].map(Number).filter(i => i >= 0);
  const points = (n, r) => version(n).filter((k, i) => juste(Q[k], cases((r || [])[i]))).length;
  /* Code du jour (4 chiffres) : le professeur le lit dans son espace et le donne en classe. Un code pour chaque version. */
  const code = (n, date = new Date()) => { let h = 2166136261; for (const c of `valclair|${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}|${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; h ^= h >>> 15; const x = 1000 + (h >>> 0) % 4500; return String(n === 10 ? x + 4500 : x); };
  /* La copie voyage compressée dans l'adresse de la page du professeur */
  const b64 = u => { let s = ''; u.forEach(o => { s += String.fromCharCode(o); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  async function lien(copie, page) {
    const j = JSON.stringify(copie); if (typeof CompressionStream === 'undefined') return `${page}#j=${encodeURIComponent(j)}`;
    return `${page}#c=${b64(new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()))}`;
  }
  async function lire(texte) {
    const L = []; for (const m of String(texte).matchAll(/#(c|j)=([^\s"'<>]+)/g)) try {
      if (m[1] === 'j') { L.push(JSON.parse(decodeURIComponent(m[2]))); continue; }
      const s = atob(m[2].replace(/[^\w-]+.*$/, '').replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(s, c => c.charCodeAt(0));
      L.push(JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()));
    } catch (e) { L.push(null); }
    if (!L.length) try { const o = JSON.parse(texte); return Array.isArray(o) ? o : Array.isArray(o.copies) ? o.copies : [o]; } catch (e) {}
    return L;
  }
  return { ID: 'passeport_educfi', Q, consigne, version, juste, cases, points, code, lien, lire };
})();
