/* messages.js — expliquer une erreur classique, sans donner la réponse. */
import { dechiffrer } from './controle.js';
import { arbreDe, afficher, lire, col, nom } from './formules.js';

const TXT = {
  egal: 'Il manque le signe = au début.', vide: 'Après le signe =, écris ton calcul.', fin: 'Ta formule s\'arrête trop tôt : il manque quelque chose à la fin.',
  ordre: 'Ta formule est mal écrite. Relis-la de gauche à droite : il y a un signe en trop, ou un signe qui manque.',
  fois: 'Dans un tableur, la multiplication s\'écrit avec une étoile : *', divise: 'Dans un tableur, la division s\'écrit avec une barre : /', carre: 'Le tableur ne connaît pas ². Écris ^2, ou multiplie la cellule par elle-même.',
  fois_oublie: 'Il manque un signe entre deux morceaux. Dans un tableur, on écrit toujours l\'étoile * de la multiplication.', point: 'Dans un nombre, écris une virgule, pas un point.',
  virgule: 'La virgule ne sert que dans les nombres décimaux. Entre deux cellules, il faut un autre signe.', dollar: 'Le $ se colle à une cellule : devant la lettre ou devant le numéro.', crochet: 'Un tableur n\'utilise que des parenthèses : ( et )',
  guillemet: 'Un texte commence et finit par des guillemets " : il en manque un.', deux_points: 'Les deux-points : servent à désigner une plage dans une fonction. Pour diviser, on écrit /', point_virgule: 'Le point-virgule ; sépare les morceaux à l\'intérieur d\'une fonction. Vérifie tes parenthèses.',
  plage: 'Une plage s\'écrit avec sa première et sa dernière cellule, séparées par deux-points.', plage_seule: 'Une plage toute seule n\'est pas un calcul. Que faut-il faire avec ces cellules ? Écris le nom d\'une fonction devant.', reference: 'Cette cellule n\'existe pas : les lignes commencent à 1.',
};
export function expliquer(d, { cellules, val, fmt, titre }) {
  const c = d.cellule, P = (t, plus = {}) => ({ textes: [].concat(t).filter(Boolean), ...plus }), raw = cellules[c], n = r => titre && titre(r) ? `${r} (${titre(r)})` : r;
  const calcul = () => { const a = arbreDe(raw); if (!a) return ''; const v = val(c), t = dechiffrer(raw, val); return t.length < 60 ? `En ${c}, ta formule calcule ${t}${typeof v === 'number' ? ' = ' + afficher(v).replace(/ /g, ' ') : ''}.` : ''; };
  switch (d.code) {
    case 'sans_egal': return P([`Le tableur a pris ${c} pour du texte.`, 'Que faut-il écrire au tout début d\'une formule ?']);
    case 'texte': return P(`La cellule ${c} contient un mot. On attend une formule.`);
    case 'valeur': return P([d.juste ? `C'est le bon nombre, mais tu as fait le calcul à la place du tableur.` : `Tu as écrit un nombre en ${c}. On attend une formule.`, d.juste ? 'Si une donnée change, ta cellule ne bougera pas. Écris une formule.' : '']);
    case 'parenthese': return P(d.info === ')' ? 'Il manque une parenthèse fermante.' : 'Il y a une parenthèse fermante de trop, ou une ouvrante oubliée.');
    case 'fonction': case 'mot': return P([d.info === 'SUM' ? 'En français, cette fonction s\'appelle SOMME.' : `Le tableur ne connaît pas « ${d.info} ».`, d.info === 'SUM' ? '' : 'Vérifie l\'orthographe du nom.' + (d.code === 'mot' ? ' Un texte se met entre guillemets.' : '')]);
    case 'fonction_parenthese': return P(`Après ${d.info}, ouvre une parenthèse.`);
    case 'arguments': return P(d.info === 'SI' ? 'SI attend trois morceaux séparés par des points-virgules : le test ; si c\'est vrai ; si c\'est faux.' : `Dans la parenthèse de ${d.info}, il n'y a pas le bon nombre de morceaux.`);
    case 'triche': return P([`N'utilise pas ${d.info} : c'est justement le résultat à retrouver.`, 'Pars des données de départ.']);
    case 'cercle': return P([`La formule de ${c} utilise la cellule ${c} elle-même : le tableur tourne en rond.`, 'Utilise seulement les autres cellules.']);
    case 'valeur_fixe': return P(['Le résultat est juste aujourd\'hui, mais tu as écrit un nombre au lieu du nom de sa cellule.'].concat(d.justeMaintenant === false ? [] : ['Regarde ce qui se passe si la donnée change.']), { demo: d.manque });
    case 'dollar': return P([`La première ligne est juste. Mais en recopiant, la formule de ${c} est allée chercher ${d.trouvee || 'une autre cellule'}${d.trouvee && (cellules[d.trouvee] === undefined || cellules[d.trouvee] === '') ? ', qui est vide' : ''}.`, 'Une cellule devait rester la même partout. Comment la bloquer ?'], { montre: d.trouvee });
    case 'dollar_trop': return P([`En ${c}, la formule utilise encore ${d.trouvee || 'la même cellule'}.`, 'Un $ bloque une cellule qui devait changer à chaque ligne.'], { montre: d.trouvee });
    case 'mot_dans_calcul': return P([d.coupable ? `La formule de ${c} calcule avec ${d.coupable}, qui contient le texte « ${cellules[d.coupable]} ».` : `La formule de ${c} calcule avec du texte.`, 'On ne calcule qu\'avec des nombres.'], { montre: d.coupable });
    case 'div0': return P(`La formule de ${c} divise par zéro, ou par une cellule vide. Vérifie la cellule après la barre /`);
    case 'sens_moins': return P([calcul(), 'Tu as soustrait dans l\'autre sens.']);
    case 'sens_divise': return P([calcul(), 'Tu as divisé dans l\'autre sens.']);
    case 'priorite': return P([calcul(), 'Le tableur fait la multiplication et la division en premier, comme en maths. Quel calcul doit passer avant ?']);
    case 'cent': return P([calcul(), 'Il y a un facteur 100 d\'écart. Regarde comment le pourcentage est écrit dans la feuille.']);
    case 'point_virgule_plage': return P([`Le point-virgule prend seulement les deux cellules écrites.`, 'Pour prendre aussi toutes celles entre les deux, quel signe faut-il ?']);
    case 'plage_courte': return P([`Ta plage oublie la cellule ${n(d.manque)}.`], { montre: d.manque });
    case 'plage_longue': return P([`Ta plage prend la cellule ${n(d.trop)} en trop.`], { montre: d.trop });
    case 'autre_fonction': return P(`${d.info} ne calcule pas ce qui est demandé.`);
    case 'seuil': return P(['Ça marche avec ces nombres-là, mais pas avec tous.', 'Que doit-il se passer juste à la limite ?']);
    case 'chance': return P(['Le résultat est juste, mais par hasard : avec d\'autres nombres, il serait faux.', calcul()]);
    case 'autre_cellule': return P([calcul(), `A-t-on besoin de ${n(d.trop)} ?`], { montre: d.trop });
    case 'manque': return P([calcul(), 'Il manque une donnée dans ton calcul.']);
    case 'operation': return P([calcul(), 'Ce n\'est pas le bon calcul : relis la question.']);
    case 'erreur': return P(`Le tableur n'arrive pas à calculer ${c}.`);
    case 'pas_decale': return P(['C\'est la formule de départ. Quand on la recopie, le tableur l\'adapte.', 'De combien de lignes ou de colonnes s\'est-on déplacé ?']);
    case 'bloque': return P('Une cellule avec des $ ne change pas quand on recopie.');
    case 'sens_recopie': return P('Vers le bas, c\'est le numéro de ligne qui change. Vers la droite, c\'est la lettre de la colonne.');
    case 'compte': return P('Compte bien les lignes et les colonnes entre la cellule de départ et celle d\'arrivée.');
    case 'graph_noms': return P('Les noms sont dans une colonne, les nombres dans l\'autre. Sélectionne-les sans la ligne des titres.');
    default: return P(TXT[d.code] || (d.code === 'signe' ? `Le tableur ne comprend pas le signe ${d.info}` : TXT.ordre));
  }
}
