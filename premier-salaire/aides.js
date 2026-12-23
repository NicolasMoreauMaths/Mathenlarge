/* Premier salaire — les explications de Zip, écran par écran, et « Le point mots » qui termine chaque épisode. */
'use strict';
const AIDE_VILLE = [
  { t: 'Salut, moi c’est Zip !', x: 'Je serai ton guide. Les adultes utilisent plein de mots compliqués pour parler d’argent. Je te les explique un par un, au moment où tu en as besoin.' },
  { c: '.mois.suivant', t: 'Ton année', x: 'Chaque mois, il t’arrive quelque chose. Le mois en jaune est le prochain à jouer. Tu peux aussi cliquer sur l’étiquette jaune dans la ville.' },
  { c: '#cagnotte', t: 'Ta cagnotte', x: 'Chaque bonne réponse te rapporte de l’argent pour ton permis de conduire. Il coûte 1 500 € : garde l’œil dessus !' },
  { c: '#b-lex', t: 'Ton lexique', x: 'Il est vide pour l’instant. Chaque mot que tu apprends s’y range tout seul. Dans les textes, les mots <u class="demo">soulignés en pointillés</u> s’expliquent quand tu les touches.' }];

/* AIDES[épisode][étape] : bulles montrées à l'arrivée sur l'écran ; mots : pastilles toujours disponibles sous la consigne */
const AIDES = {
  paie: [
    { mots: ['salaire', 'contrat', 'brut'], b: [{ mot: 'salaire' }, { mot: 'contrat' }, { mot: 'brut', c: '.consigne' }] },
    { mots: ['secu', 'mutuelle'], b: [{ t: 'Une petite histoire d’abord', x: 'Avant de regarder ta paie, il faut comprendre à quoi sert ce qu’on en retire. Allons chez le médecin !' }, { mot: 'secu' }, { mot: 'mutuelle' }] },
    { mots: ['cotisations', 'retraite', 'csg', 'mutuelle'], b: [{ mot: 'cotisations' }, { mot: 'retraite', c: '.pot[data-p="0"]' }, { mot: 'csg', c: '.pot[data-p="1"]' }, { mot: 'mutuelle', court: 1, c: '.pot[data-p="2"]', x: 'Tu la connais déjà : elle complète la Sécu chez le médecin. Tu en paies une partie, et ton patron paie au moins la moitié.' }, { c: '.cent', t: 'À toi de colorier', x: 'Choisis une couleur, puis passe sur les cases. 1 case = 1 % de ton salaire brut. Les cases qui restent vertes seront pour toi.' }] },
    { mots: ['bulletin', 'brut', 'net'], b: [{ mot: 'bulletin', c: '.bulletin' }, { c: '.bulletin .l:nth-child(2)', t: 'On part du brut', x: 'Tout en haut, le salaire de ton contrat. Ensuite, on retire les cotisations ligne par ligne, en descendant.' }, { mot: 'net', c: '.bulletin .l.net' }, { c: '.main', t: 'Comment jouer ?', x: 'Glisse une étiquette dans une case. Tu peux aussi toucher l’étiquette, puis la case.' }] },
    { mots: ['pension', 'chomage', 'allocations', 'solidarite'], b: [{ mot: 'pension' }, { mot: 'chomage' }, { mot: 'allocations' }, { mot: 'solidarite' }] }],
  courrier: [
    { mots: ['facture', 'echeance', 'loyer', 'bail', 'assurance', 'attestation', 'rappel', 'virement', 'hameconnage'], b: [{ mot: 'loyer' }, { mot: 'facture', c: '.bac[data-cible="0"]' }, { mot: 'echeance', c: '.bac[data-cible="0"]' }, { c: '.bac[data-cible="1"]', t: 'Des papiers à garder', x: 'Certains papiers ne demandent pas d’argent. Mais ils prouvent quelque chose : que tu as travaillé, que tu es assuré… On les range dans un dossier.' }, { mot: 'hameconnage', c: '.bac[data-cible="2"]' }, { c: '.lettre', t: 'Ta première lettre', x: 'Pose-toi trois questions. Qui m’écrit ? Que veut-il ? Est-ce qu’il me presse ? Ensuite, glisse la lettre dans une case.' }] },
    { mots: ['kwh', 'compteur', 'abonnement'], b: [{ mot: 'compteur', c: '.facture .lf:nth-child(2)' }, { mot: 'kwh', c: '.facture .lf:nth-child(5)' }, { mot: 'abonnement', c: '.facture .lf:nth-child(6)' }] },
    { mots: ['kwh', 'abonnement'], b: [{ c: '.coupe', t: 'Comment jouer ?', x: 'Fais glisser les ciseaux sur la barre. Les boutons − et + servent à régler au plus juste.' }, { c: '.consigne', t: 'Deux morceaux', x: 'Une facture d’électricité a deux parties : l’énergie que tu as utilisée, et l’abonnement qui ne change jamais.' }] },
    { mots: ['kwh', 'abonnement'], b: [] }],
  tva: [
    { mots: ['impot', 'tva', 'etat', 'taux'], b: [{ mot: 'impot' }, { mot: 'tva' }, { mot: 'etat', x: 'Et où va la TVA ? Tu la paies à la caisse. Le magasin la met de côté, puis l’envoie à l’État.' }, { mot: 'taux', c: '.bacs' }] },
    { mots: ['ht', 'ttc', 'tva'], b: [{ mot: 'ht' }, { mot: 'ttc' }, { c: '.coupe', t: 'La barre du prix', x: 'La barre entière représente 500 €, donc 100 % du prix hors taxes. Chaque trait vaut 10 %. Coupe la part de la TVA.' }] },
    { mots: ['ht', 'ttc'], b: [{ c: '.coupe', t: 'Attention, c’est l’inverse !', x: 'Cette fois, la barre représente le prix TTC : la TVA est déjà dedans. Il faut retrouver les deux morceaux : le prix du magasin et la part de l’État.' }] },
    { mots: ['revenu', 'taux'], b: [{ mot: 'revenu', c: '.offres' }] },
    { mots: ['impot', 'tva'], b: [] }],
  compte: [
    { mots: ['compte', 'solde', 'decouvert', 'prelevement', 'charges', 'frais'], b: [{ mot: 'compte' }, { mot: 'solde', c: '.graphe' }, { c: '.graphe', t: 'Lire le graphique', x: 'De gauche à droite, les jours du mois. La ligne monte quand de l’argent arrive, elle descend quand tu paies.' }, { mot: 'decouvert', c: '.graphe' }, { mot: 'prelevement', c: '.op:nth-child(2)' }, { mot: 'charges', c: '.op:nth-child(3)', x: 'Le cadenas veut dire « obligatoire ». Tu peux changer la date avec le curseur, mais pas supprimer la dépense.' }, { c: '.op:nth-child(9)', t: 'Tes envies', x: 'Décoche une envie pour y renoncer ce mois-ci, ou change sa date.' }] },
    { mots: ['epargne', 'livret', 'interets'], b: [{ mot: 'epargne' }, { mot: 'livret' }, { mot: 'interets' }] },
    { mots: ['interets', 'inflation'], b: [] }],
  credit: [
    { mots: ['credit', 'mensualite', 'coutcredit', 'taeg'], b: [{ mot: 'credit' }, { mot: 'mensualite', c: '.offre .mens' }, { c: '.offre .mini', t: 'La durée', x: 'Ici, tu rembourses pendant 72 mois. Divise par 12 : cela fait 6 ans ! C’est écrit en tout petit, et ce n’est pas un hasard.' }, { mot: 'taeg', c: '.offre .mini' }, { mot: 'coutcredit', c: '.offres' }] },
    { mots: ['mensualite', 'interets', 'coutcredit'], b: [{ c: '.barres', t: 'Deux barres à surveiller', x: 'Bouge la durée et regarde. Quand la durée augmente, tu paies moins chaque mois… mais plus d’intérêts en tout.' }] },
    { mots: ['renouvelable', 'dette', 'interets'], b: [{ mot: 'renouvelable' }, { mot: 'dette' }] },
    { mots: ['dette', 'surendettement'], b: [{ mot: 'surendettement' }] }],
  impots: [
    { mots: ['impotrevenu', 'declaration', 'tranche', 'parlement'], b: [{ mot: 'impotrevenu', x: 'Tu te souviens de la dernière ligne de ta fiche de paie ? C’est lui.' }, { mot: 'declaration' }, { mot: 'tranche' }, { mot: 'parlement', x: 'Qui décide des taux ? Pas les agents des impôts !' }] },
    { mots: ['revenu', 'tranche', 'taux'], b: [{ c: '.escalier', t: 'Trois bassins, trois tranches', x: 'Chaque bassin est une tranche. Le premier est taxé à 0 %, le deuxième à 11 %, le troisième à 30 %. Il en existe encore deux, à 41 % et 45 %, pour les très gros revenus.' }, { c: '.escalier', t: 'La règle du jeu', x: 'On remplit toujours le premier bassin d’abord. Quand il est plein, ça déborde dans le suivant.' }, { c: '.verse', t: 'À toi !', x: 'Verse le revenu de Karim et regarde bien où il s’arrête.' }] },
    { mots: ['tranche', 'taux'], b: [{ c: '.coupe', t: 'Seulement ce bassin', x: 'La barre représente les 10 000 € du bassin à 11 %, pas tout le revenu de Karim. Chaque trait vaut 10 %.' }] },
    { mots: ['revenu', 'tranche'], b: [] },
    { mots: ['tranche', 'taux', 'progressif'], b: [{ c: '.bulletin', t: 'L’avis d’impôt', x: 'C’est la lettre qui dit combien tu dois. Ici, une ligne par bassin. Calcule l’impôt de chaque bassin, puis additionne.' }] },
    { mots: ['tranche'], b: [{ c: '.consigne', t: 'Retour à Inès', x: 'Ses deux premiers bassins ne changent pas, et leur impôt non plus. On ne regarde donc que les 2 000 € en plus.' }] },
    { mots: ['abattement', 'decote', 'impotrevenu'], b: [{ c: '.bulletin .l:nth-child(2)', t: 'Ton année', x: 'On additionne tes 12 salaires nets.' }, { mot: 'abattement', c: '.bulletin .l:nth-child(3)' }, { c: '.bulletin .l:nth-child(4)', t: 'Les bassins', x: 'On remplit tes bassins, comme pour Karim. Le résultat est ton impôt de départ.' }, { mot: 'decote', c: '.bulletin .l:nth-child(5)' }] }],
  mairie: [
    { mots: ['public', 'depenses', 'secu'], b: [{ mot: 'public' }, { t: 'L’argent public', x: 'Ici, on additionne tout ce que dépensent l’État, les villes et la Sécurité sociale. Puis on fait comme s’il y avait seulement 1 000 € : c’est plus facile à imaginer.' }, { c: '.postes', t: 'Comment jouer ?', x: 'Appuie sur + pour poser une pièce de 50 €, et sur − pour la reprendre. Donne ton avis : tu ne peux pas perdre.' }] },
    { mots: ['public', 'impot'], b: [] },
    { mots: ['recettes', 'impot'], b: [{ mot: 'recettes' }] },
    { b: [{ mot: 'budget', c: '.suivi' }, { mot: 'depenses', c: '.balance .bb:nth-child(2)' }, { mot: 'deficit', c: '.solde' }, { mot: 'dettepub', c: '.solde' }, { mot: 'excedent' }, { c: '.imp', t: 'Le curseur des impôts', x: 'Tu choisis ce que paie chaque habitant. Plus d’impôts, c’est plus de recettes… mais les gens râlent.' }, { mot: 'aide', court: 1, x: 'La ville reçoit aussi 1 000 000 € d’aide de l’État chaque année. Cette somme est déjà comptée dans les recettes.' }, { c: '.services', t: 'Les services', x: 'Fermé : il ne coûte rien. Réduit : il coûte 60 % du prix. Complet : il coûte tout son prix. Regarde la ville changer !' }, { c: '.avis', t: 'Les habitants', x: 'Ils donnent leur avis en direct. Chacun a ses priorités : Lina adore la piscine, Paul a besoin du médecin.' }] }]
};
/* Les quatre mots à retrouver en fin d'épisode */
const POINT_MOTS = { paie: ['brut', 'net', 'csg', 'mutuelle'], courrier: ['facture', 'echeance', 'hameconnage', 'kwh'], tva: ['tva', 'taux', 'ht', 'ttc'], compte: ['solde', 'decouvert', 'epargne', 'interets'], credit: ['mensualite', 'taeg', 'coutcredit', 'renouvelable'], impots: ['declaration', 'tranche', 'progressif', 'decote'], mairie: ['budget', 'deficit', 'dettepub', 'public'] };
EPISODES.forEach(ep => ep.etapes.push({ zip: true, titre: 'Le point mots', dit: 'Avant de partir, une dernière mission ! Tu te souviens des mots que tu viens de croiser ?', consigne: 'Glisse chaque mot à côté de sa définition.',
  monte(z, suite) {
    const M = melange(POINT_MOTS[ep.id]); z.insertAdjacentHTML('beforeend', `<div class="point">${M.map(k => `<div class="pm-l"><span class="trou" data-cible="${k}">?</span><span>${ty(LEX[k].c)}</span></div>`).join('')}</div>`);
    const t = {}; M.forEach(k => { t[k] = { rep: LEX[k].n, aide: v => { const x = M.find(m => LEX[m].n === v); return `« ${v} », c’est autre chose : ${LEX[x].d.charAt(0).toLowerCase() + LEX[x].d.slice(1)}`; } }; });
    etiquettes(z, { trous: t, cartes: M.map(k => LEX[k].n), fini: () => { retour(z, 'ok', 'Tu parles comme un adulte !', 'Ces mots sont dans ton lexique. Tu peux les relire quand tu veux.'); boutonSuite(z, suite, 'Terminer l’épisode'); } });
  } }));
