/* Premier salaire — les mots de l'argent. Chaque mot : n (nom), ic (icône), d (définition simple), ex (exemple concret),
   f (formes à repérer dans les textes), c (définition courte pour « Le point mots »). Un mot entre dans le lexique de l'élève quand il le rencontre. */
'use strict';
const MOTS = {
  paie: {
    salaire: { n: 'Salaire', ic: '💶', d: 'L’argent que tu reçois en échange de ton travail, en général une fois par mois.', ex: 'Une boulangère, un maçon ou un professeur reçoivent un salaire. Un élève, non !', f: 'salaires?' },
    contrat: { n: 'Contrat de travail', ic: '✍️', d: 'Un accord écrit et signé entre toi et ton patron. Il dit ton métier, tes horaires et ton salaire.', ex: 'Si le contrat dit 35 heures par semaine, ton patron ne peut pas t’en demander 50 au même prix.', f: 'contrat de travail|contrat' },
    brut: { n: 'Salaire brut', ic: '📃', d: 'Le salaire écrit sur le contrat, avant qu’on en retire quoi que ce soit.', ex: 'C’est comme un colis avec son emballage : il y a encore des choses à enlever.', f: 'salaire brut|brut', c: 'Le salaire écrit sur le contrat, avant de retirer les cotisations' },
    net: { n: 'Salaire net', ic: '👛', d: 'Ce qui reste du salaire brut quand on a retiré les cotisations.', ex: 'Pour un salaire brut de 2 000 €, il reste environ 1 560 € net.', f: 'salaire net|net', c: 'Ce qui reste du salaire une fois les cotisations retirées' },
    cotisations: { n: 'Cotisations', ic: '🤲', d: 'Une petite part du salaire, mise dans un grand pot commun. Ce pot paie les soins, les retraites et les aides de tout le monde.', ex: 'Dans une classe, si chacun met 2 € dans une boîte, la boîte peut aider celui qui en a besoin. Ici, c’est pareil, mais avec des millions de personnes.', f: 'cotisations?(?: sociales)?' },
    secu: { n: 'Sécurité sociale', ic: '🏥', d: 'L’organisme qui garde une grande partie du pot commun. Il rembourse les soins, verse les allocations familiales et les pensions de retraite. On dit souvent « la Sécu ».', ex: 'Ta carte Vitale (ou celle de tes parents) sert à prévenir la Sécu que tu as vu un médecin.', f: 'Sécurité sociale|Sécu' },
    mutuelle: { n: 'Mutuelle', ic: '🩹', d: 'Une assurance pour la santé. La Sécu ne rembourse pas tout : la mutuelle paie une grande partie de ce qui reste.', ex: 'Pour des lunettes, la Sécu rembourse très peu. C’est surtout la mutuelle qui paie.', f: 'mutuelles?', c: 'Elle complète ce que la Sécu ne rembourse pas quand tu te soignes' },
    csg: { n: 'CSG', ic: '🧡', d: 'Trois lettres pour <b>contribution sociale généralisée</b>. Contribution : on participe. Sociale : c’est pour aider les gens. Généralisée : presque tout le monde la paie.', ex: 'Les salariés la paient, mais aussi beaucoup de retraités. Elle sert surtout à payer les soins, les aides aux familles et une partie du chômage.', f: 'CSG', c: 'Une part prise sur presque tous les revenus, pour la santé, la famille et le chômage' },
    retraite: { n: 'Retraite', ic: '👵', d: 'La période de la vie où l’on s’arrête de travailler parce qu’on est âgé. On reçoit alors une pension chaque mois.', ex: 'Tes cotisations d’aujourd’hui paient la pension des retraités d’aujourd’hui. Plus tard, d’autres paieront la tienne.', f: 'retraites?' },
    pension: { n: 'Pension', ic: '📬', d: 'L’argent versé chaque mois à une personne à la retraite.', ex: 'Un grand-père ne reçoit plus de salaire : il reçoit une pension.', f: 'pensions?' },
    chomage: { n: 'Chômage', ic: '🔎', d: 'Être au chômage, c’est ne pas avoir de travail et en chercher un. Si on a déjà assez travaillé, on reçoit une aide pendant un temps limité.', ex: 'L’usine d’Hugo ferme. Il reçoit une aide pendant qu’il cherche un nouvel emploi.', f: 'chômage|chômeurs?' },
    allocations: { n: 'Allocations familiales', ic: '👨‍👩‍👧‍👦', d: 'Une aide versée chaque mois aux familles qui ont au moins deux enfants.', ex: 'Elle aide à payer les vêtements, la cantine, les fournitures…', f: 'allocations(?: familiales)?' },
    bulletin: { n: 'Fiche de paie', ic: '🧾', d: 'Le papier que ton patron te donne chaque mois. Il explique, ligne par ligne, comment on passe du brut au net. On dit aussi « bulletin de paie ».', ex: 'On la garde jusqu’à la retraite : elle prouve que tu as travaillé et cotisé.', f: 'fiches? de paie|bulletins? de paie' },
    solidarite: { n: 'Solidarité', ic: '🤝', d: 'S’aider les uns les autres : chacun donne un peu, et celui qui en a besoin reçoit.', ex: 'Tu peux cotiser des années sans être malade. Et le jour où tu te casses la jambe, les autres paient avec toi.', f: 'solidarité' },
    impotrevenu: { n: 'Impôt sur le revenu', ic: '🏛️', d: 'Un impôt calculé sur ce que tu gagnes dans l’année. Il est retiré chaque mois, directement sur ta paie.', ex: 'Quand on gagne peu, on n’en paie pas du tout. On verra comment il se calcule en avril.', f: 'impôt sur le revenu' }
  },
  courrier: {
    facture: { n: 'Facture', ic: '🧾', d: 'Un papier (ou un mail) qui dit ce que tu dois payer, à qui, pourquoi et avant quelle date.', ex: 'Une facture de téléphone, d’eau, de plombier…', f: 'factures?', c: 'Un document qui dit combien tu dois payer, à qui et avant quelle date' },
    echeance: { n: 'Échéance', ic: '📅', d: 'La date limite pour payer.', ex: 'Échéance le 10 octobre : le 11, tu es en retard et on peut te demander des frais.', f: 'échéances?', c: 'La date limite pour payer' },
    loyer: { n: 'Loyer', ic: '🔑', d: 'La somme que tu paies chaque mois pour habiter un logement qui n’est pas à toi.', ex: 'Le logement appartient au propriétaire. Toi, tu es le locataire.', f: 'loyers?' },
    locataire: { n: 'Locataire', ic: '🏠', d: 'La personne qui habite un logement et paie un loyer à son propriétaire.', ex: 'Tu es locataire de ton appartement à Valclair.', f: 'locataires?' },
    bail: { n: 'Bail', ic: '📜', d: 'Le contrat signé avec le propriétaire. Il dit le prix du loyer et les règles du logement.', ex: 'Le numéro écrit sur ton bail doit être le même que sur ton avis de loyer.', f: 'bail' },
    assurance: { n: 'Assurance', ic: '🛡️', d: 'Tu paies une petite somme régulièrement. En échange, l’assurance paie les gros dégâts en cas d’accident.', ex: 'Ta machine à laver inonde le voisin : c’est l’assurance qui paie les réparations.', f: 'assurances?' },
    attestation: { n: 'Attestation', ic: '📄', d: 'Un papier qui prouve quelque chose.', ex: 'Une attestation d’assurance prouve que tu es bien assuré.', f: 'attestations?' },
    rappel: { n: 'Rappel', ic: '⏰', d: 'Une lettre envoyée quand une facture n’a pas été payée à temps.', ex: 'Au bout de plusieurs rappels, on peut te couper internet et te demander des frais.', f: 'rappels?' },
    hameconnage: { n: 'Hameçonnage', ic: '🎣', d: 'Un faux message qui imite ta banque, un livreur ou l’État, pour te voler tes codes ou ton numéro de carte.', ex: 'Comme à la pêche : le message est l’appât, et le poisson… c’est toi !', f: 'hameçonnage', c: 'Un faux message qui imite une banque ou l’État pour te voler' },
    virement: { n: 'Virement', ic: '➡️', d: 'De l’argent envoyé directement d’un compte en banque à un autre.', ex: 'Ton patron te paie par virement : pas besoin de billets.', f: 'virements?' },
    kwh: { n: 'Kilowattheure (kWh)', ic: '⚡', d: 'L’unité qui mesure l’électricité utilisée, comme le litre mesure l’eau.', ex: 'Avec 1 kWh, une ampoule LED de 10 W peut rester allumée pendant 100 heures.', f: 'kWh', c: 'L’unité qui sert à compter l’électricité utilisée' },
    compteur: { n: 'Compteur', ic: '🔢', d: 'Le boîtier qui compte l’électricité que tu utilises. Son nombre ne fait que monter.', ex: 'Pour savoir ce que tu as utilisé en un mois, tu fais : nombre de la fin − nombre du début.', f: 'compteurs?' },
    abonnement: { n: 'Abonnement', ic: '🔁', d: 'Une somme fixe à payer chaque mois, même si tu n’utilises rien.', ex: 'Comme un abonnement à une plateforme de films : tu paies même le mois où tu ne regardes rien.', f: 'abonnements?' }
  },
  tva: {
    impot: { n: 'Impôt', ic: '🏛️', d: 'De l’argent que chacun verse à l’État ou à sa ville, pour payer ce qui sert à tous. C’est obligatoire.', ex: 'Les impôts paient l’école, les routes, les policiers, les pompiers…', f: 'impôts?|taxes?' },
    etat: { n: 'L’État', ic: '🇫🇷', d: 'L’organisation qui dirige le pays : le gouvernement, le Parlement, les ministères et leurs services.', ex: 'Ton professeur est payé par l’État.', f: 'l’État' },
    tva: { n: 'TVA', ic: '🛒', d: 'Trois lettres pour <b>taxe sur la valeur ajoutée</b>. C’est un impôt caché dans le prix de presque tout ce que tu achètes.', ex: 'Sur un paquet de bonbons à 1,20 €, il y a 0,20 € de TVA pour l’État.', f: 'TVA', c: 'L’impôt compris dans le prix de presque tout ce qu’on achète' },
    taux: { n: 'Taux', ic: '％', d: 'Un pourcentage qui dit quelle part on prend.', ex: 'Un taux de 20 %, c’est 20 € pour 100 €. Donc 40 € pour 200 €.', f: 'taux', c: 'Le pourcentage qui dit quelle part on prend' },
    ht: { n: 'Prix hors taxes (HT)', ic: '📦', d: 'Le prix sans la TVA. C’est la part qui reste au magasin.', ex: 'Le magasin veut 100 € pour un casque : 100 € est le prix HT.', f: 'prix hors taxes|hors taxes|HT', c: 'Le prix sans la TVA' },
    ttc: { n: 'Prix toutes taxes comprises (TTC)', ic: '🏷️', d: 'Le prix avec la TVA. C’est celui qui est affiché et que tu paies à la caisse.', ex: 'Casque à 100 € HT + 20 € de TVA = 120 € TTC.', f: 'toutes taxes comprises|TTC', c: 'Le prix avec la TVA, celui que tu paies à la caisse' },
    revenu: { n: 'Revenu', ic: '💰', d: 'Tout l’argent qu’une personne reçoit : salaire, pension, aides, loyers…', ex: 'Le revenu de Paul, c’est sa pension. Celui de Marc, c’est ce que lui rapporte son entreprise.', f: 'revenus?' }
  },
  compte: {
    compte: { n: 'Compte en banque', ic: '🏦', d: 'La banque garde ton argent et note tout ce qui entre et tout ce qui sort. On dit aussi « compte bancaire ».', ex: 'Ton salaire entre, ton loyer sort. Tu peux suivre tout cela sur ton téléphone.', f: 'compte en banque|compte bancaire' },
    solde: { n: 'Solde', ic: '⚖️', d: 'L’argent qu’il y a sur ton compte à un moment donné.', ex: 'Tu as 300 €, tu paies 50 € : ton solde passe à 250 €. Rien à voir avec les soldes des magasins !', f: 'solde', c: 'L’argent qu’il y a sur ton compte à un moment donné' },
    decouvert: { n: 'Découvert', ic: '🔴', d: 'Ton compte passe sous 0 € : tu as dépensé plus que ce que tu avais. On dit aussi « être dans le rouge ».', ex: 'La banque t’avance l’argent, mais elle peut te demander des frais.', f: 'découvert|dans le rouge', c: 'Quand le compte passe sous 0 €' },
    prelevement: { n: 'Prélèvement', ic: '📤', d: 'Tu autorises une entreprise à prendre elle-même l’argent sur ton compte, à une date connue.', ex: 'Le téléphone et l’électricité sont souvent payés ainsi : tu n’oublies jamais, mais il faut avoir l’argent ce jour-là.', f: 'prélèvements?' },
    charges: { n: 'Dépenses obligatoires', ic: '🔒', d: 'Ce que tu dois payer chaque mois, sans pouvoir y échapper : loyer, électricité, assurance…', ex: 'Un concert, c’est une envie. Le loyer, c’est obligatoire.', f: 'charges|dépenses obligatoires' },
    frais: { n: 'Frais', ic: '💸', d: 'Une somme en plus, demandée pour un service ou à cause d’un retard.', ex: 'Payer en retard peut coûter 10 € de frais.', f: 'frais' },
    epargne: { n: 'Épargne', ic: '🐷', d: 'L’argent que tu mets de côté au lieu de le dépenser.', ex: 'Si ta machine à laver tombe en panne, ton épargne te sauve la mise.', f: 'épargne|épargner', c: 'L’argent mis de côté' },
    livret: { n: 'Livret', ic: '📗', d: 'Un compte spécial pour l’épargne. L’argent y grandit un peu chaque année et tu peux le reprendre quand tu veux.', ex: 'Le plus connu est le Livret A. On peut en avoir un dès la naissance.', f: 'livrets?' },
    interets: { n: 'Intérêts', ic: '🌱', d: 'Le prix de l’argent prêté. Quand tu épargnes, c’est la banque qui t’en verse. Quand tu empruntes, c’est toi qui en paies.', ex: 'Tu places 1 000 € à 2 % : au bout d’un an, tu reçois 20 € d’intérêts.', f: 'intérêts?', c: 'Tu en reçois quand tu épargnes, tu en paies quand tu empruntes' },
    inflation: { n: 'Inflation', ic: '🎈', d: 'Les prix montent peu à peu. Avec la même somme, on achète donc un peu moins.', ex: 'Une baguette coûte 1 €. Dix ans plus tard, elle coûte 1,20 € : c’est l’inflation.', f: 'inflation' }
  },
  credit: {
    credit: { n: 'Crédit', ic: '🤝', d: 'De l’argent que la banque te prête. Tu dois le rembourser, avec des intérêts en plus.', ex: 'Presque tout le monde prend un crédit pour acheter une maison.', f: 'crédits?|emprunts?' },
    mensualite: { n: 'Mensualité', ic: '🗓️', d: 'La somme que tu rembourses chaque mois.', ex: 'Avec 93 € pendant 36 mois, la mensualité est de 93 €.', f: 'mensualités?', c: 'La somme remboursée chaque mois' },
    coutcredit: { n: 'Coût du crédit', ic: '🧮', d: 'Ce que tu paies en plus de la somme empruntée.', ex: 'Tu empruntes 3 000 € et tu rembourses 3 348 € en tout : le crédit te coûte 348 €.', f: 'coût total|coût du crédit', c: 'Ce que tu paies en plus de la somme empruntée' },
    taeg: { n: 'TAEG', ic: '🔍', d: 'Quatre lettres pour <b>taux annuel effectif global</b>. C’est le pourcentage qui compte tout : les intérêts et les frais.', ex: 'Pour comparer deux crédits de même durée, compare leurs TAEG : le plus petit est le moins cher.', f: 'TAEG', c: 'Le taux qui compte tout, intérêts et frais, pour comparer les crédits' },
    renouvelable: { n: 'Crédit renouvelable', ic: '♻️', d: 'Une réserve d’argent toujours disponible, souvent liée à une carte de magasin. Son taux est en général très élevé.', ex: 'On rembourse peu chaque mois, alors la dette dure des années.', f: 'crédit renouvelable', c: 'Une réserve d’argent facile à utiliser, mais souvent très chère' },
    dette: { n: 'Dette', ic: '⛓️', d: 'L’argent que tu dois encore à quelqu’un.', ex: 'Tu as emprunté 1 000 € et remboursé 400 € : ta dette est de 600 €, sans compter les intérêts.', f: 'dettes?' },
    surendettement: { n: 'Surendettement', ic: '🆘', d: 'Avoir tellement de dettes qu’on n’arrive plus à les rembourser.', ex: 'La Banque de France aide gratuitement les personnes dans cette situation.', f: 'surendettement' }
  },
  impots: {
    declaration: { n: 'Déclaration de revenus', ic: '📝', d: 'Une fois par an, tu dis à l’État combien tu as gagné. Il calcule alors ton impôt.', ex: 'Elle se fait au printemps, sur impots.gouv.fr. Souvent, elle est déjà remplie : il faut surtout la vérifier.', f: 'déclaration(?: de revenus)?', c: 'Le document où l’on indique ce qu’on a gagné dans l’année' },
    tranche: { n: 'Tranche', ic: '🪜', d: 'On découpe ton revenu en morceaux, comme des marches d’escalier. Chaque morceau a son propre taux.', ex: 'Le premier morceau, jusqu’à 11 600 €, est taxé à 0 % : tout le monde y a droit.', f: 'tranches?(?! l[ae] )', c: 'Un morceau du revenu, avec son propre taux d’impôt' },
    progressif: { n: 'Impôt progressif', ic: '📈', d: 'Plus on gagne, plus la part donnée est grande.', ex: 'Karim donne environ 5 % de son revenu, Nadia environ 16 %. La TVA, elle, a le même taux pour tous.', f: 'progressif', c: 'Se dit d’un impôt dont la part augmente quand le revenu augmente' },
    abattement: { n: 'Déduction de 10 %', ic: '🚌', d: 'L’État sait que travailler coûte de l’argent. Il retire donc 10 % de ton revenu avant de calculer l’impôt.', ex: 'C’est pour tes trajets, tes repas au travail, tes vêtements de chantier…', f: 'frais de travail' },
    decote: { n: 'Décote', ic: '🎁', d: 'Une réduction automatique pour ceux qui ont un petit impôt.', ex: 'Awa devrait payer 577 €. Grâce à la décote, elle ne paie rien.', f: 'décote', c: 'Une réduction pour les petits impôts' },
    parlement: { n: 'Parlement', ic: '🗳️', d: 'Les députés et les sénateurs. Chaque année, ils votent les impôts et les dépenses du pays.', ex: 'Quand tu voteras aux élections législatives, tu choisiras ton député.', f: 'Parlement' }
  },
  mairie: {
    budget: { n: 'Budget', ic: '📊', d: 'Un tableau à deux côtés : l’argent qui entre et l’argent qui sort.', ex: 'Une ville a un budget, un pays aussi. Et toi, même avec ton argent de poche !', f: 'budgets?', c: 'La liste de l’argent qui entre et de l’argent qui sort' },
    recettes: { n: 'Recettes', ic: '📥', d: 'L’argent qui entre.', ex: 'Pour une ville : les impôts, l’aide de l’État, les entrées à la piscine… Rien à voir avec la cuisine !', f: 'recettes?' },
    depenses: { n: 'Dépenses', ic: '📤', d: 'L’argent qui sort.', ex: 'Pour une ville : les salaires, le chauffage de l’école, la réparation des routes…', f: 'dépenses?(?!-)' },
    public: { n: 'Service public', ic: '🚒', d: 'Un service ouvert à tous et payé par tous, surtout avec les impôts et les cotisations.', ex: 'L’école, l’hôpital, les pompiers, la bibliothèque, le bus de ville…', f: 'services? publics?', c: 'Un service pour tous, payé par tous : école, pompiers…' },
    deficit: { n: 'Déficit', ic: '📉', d: 'Quand on dépense plus que ce qu’on reçoit dans l’année. Il faut alors emprunter la différence.', ex: 'Recettes : 4 millions. Dépenses : 4 millions et demi. Le déficit est d’un demi-million.', f: 'déficits?', c: 'Quand on dépense plus que ce qu’on reçoit dans l’année' },
    excedent: { n: 'Excédent', ic: '✅', d: 'Quand on reçoit plus que ce qu’on dépense. Le contraire du déficit.', ex: 'Avec un excédent, une ville peut rembourser sa dette ou mettre de côté.', f: 'excédents?' },
    dettepub: { n: 'Dette publique', ic: '🏗️', d: 'Tout ce que l’État, les villes et la Sécurité sociale ont emprunté et doivent encore rembourser.', ex: 'Chaque déficit s’ajoute à la dette. C’est comme un seau qui se remplit un peu plus chaque année.', f: 'dette publique', c: 'Tout ce que l’État et les villes doivent encore rembourser' },
    aide: { n: 'Aide de l’État à la ville', ic: '🎫', d: 'De l’argent que l’État donne chaque année aux villes pour les aider à fonctionner.', ex: 'À Valclair, elle est de 1 000 000 € par an.', f: 'aide de l’État' }
  }
};
const LEX = {}; Object.entries(MOTS).forEach(([ep, m]) => Object.entries(m).forEach(([k, e]) => { LEX[k] = Object.assign(e, { k, ep }); }));
const TOTAL_MOTS = Object.keys(LEX).length;
/* Espaces insécables : « 2 000 € », « ? », « ! » ne se séparent jamais */
const ty = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=[€%])/g, '$1\u00a0').replace(/ (?=[?!:;»](?![a-z]))/g, '\u00a0').replace(/« /g, '«\u00a0');

/* ── Le lexique de l'élève ── */
const connu = k => S.libre || S.mots.includes(k);
function badge() { const n = S.mots.length; $('#lex-n').textContent = n; $('#lex-n').hidden = !n; }
function apprendre(k, depuis) { /* renvoie true si le mot est nouveau ; une petite carte s'envole vers le lexique */
  if (S.mots.includes(k)) return false; S.mots.push(k); S.neufs.push(k); sauver(); badge(); bip(740, 990);
  const b = $('#b-lex'); b.classList.remove('saute'); void b.offsetWidth; b.classList.add('saute');
  if (!calme() && depuis) { const a = depuis.getBoundingClientRect(), z = b.getBoundingClientRect(), v = document.createElement('div'); v.className = 'mot-vole'; v.textContent = `${LEX[k].ic} ${LEX[k].n}`; v.style.left = a.left + 'px'; v.style.top = a.top + 'px'; document.body.append(v); setTimeout(() => { v.style.transform = `translate(${z.left - a.left}px,${z.top - a.top}px) scale(.3)`; v.style.opacity = '.15'; }, 40); setTimeout(() => v.remove(), 850); }
  return true;
}
const ficheMot = (k, petit) => { const e = LEX[k]; return `<p class="def">${ty(e.d)}</p><p class="exe"><b>Exemple</b> ${ty(e.ex)}</p>`; };

/* Fenêtre du lexique : les mots rencontrés, rangés par épisode ; les autres restent à découvrir */
$('#b-lex').onclick = () => {
  const vus = Object.keys(LEX).filter(connu).length, neufs = S.neufs.slice(); S.neufs = []; sauver();
  const { boite } = fenetre('Ton lexique de l’argent', `<div class="lex-tete">${img('perso-robot')}<div><p>${vus ? `Tu connais <b>${vus} mot${vus > 1 ? 's' : ''} sur ${TOTAL_MOTS}</b>. ${vus < TOTAL_MOTS ? 'Les autres arrivent en jouant, ou quand tu touches un mot en pointillés.' : 'Tu les as tous, bravo&nbsp;!'}` : 'Il est encore vide. Il va se remplir au fil du jeu&nbsp;!'}</p><div class="jauge"><i style="width:${vus / TOTAL_MOTS * 100}%"></i></div></div></div><input type="search" placeholder="Chercher un mot" aria-label="Chercher un mot"><div class="lex-l"></div>`);
  const n = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const maj = q => {
    $('.lex-l', boite).innerHTML = EPISODES.map(ep => {
      const M = Object.keys(MOTS[ep.id]), v = M.filter(k => connu(k) && n(LEX[k].n + ' ' + LEX[k].d).includes(n(q))), r = M.filter(k => !connu(k)).length;
      if (!v.length && q) return ''; return `<section style="--ep:${ep.c};--epc:${ep.cc}"><h3>${ep.e} ${ep.mois}</h3>${v.map(k => `<details${q || neufs.includes(k) ? ' open' : ''}><summary><span>${LEX[k].ic}</span>${LEX[k].n}${neufs.includes(k) ? '<em>nouveau</em>' : ''}</summary>${ficheMot(k)}</details>`).join('')}${r && !q ? `<p class="lex-r">🔒 ${r} mot${r > 1 ? 's' : ''} à découvrir</p>` : ''}</section>`;
    }).join('') || '<p>Aucun mot trouvé dans ton lexique.</p>';
  };
  maj(''); $('input', boite).oninput = e => maj(e.target.value.trim());
};

/* ── Mots cliquables dans les textes : pointillés, une bulle s'ouvre au toucher ── */
const FORMES = Object.values(LEX).flatMap(e => e.f.split('|').map(f => [f, e.k])).sort((a, b) => b[0].length - a[0].length);
const RE_MOTS = new RegExp('(?<![\\p{L}\\d-])(?:' + FORMES.map(f => '(' + f[0].replace(/ /g, '[ \\u00a0]') .replace(/\((?!\?)/g, '(?:') + ')').join('|') + ')(?![\\p{L}\\d])', 'u');
const RE_MIN = new RegExp(RE_MOTS.source, 'iu'), SIGLES = /^(HT|TVA|TTC|CSG|TAEG)$/;
const ZONES = '.consigne,.bulle,.retour,.retenir,.q,.evt p,.bulletin .l,.regie>p,.diplome p,.bilan-l,.solde';
function lierMots(racine) {
  const Z = racine.matches && racine.matches(ZONES) ? [racine] : []; $$(ZONES, racine).forEach(z => Z.push(z));
  Z.forEach(z => {
    if (z.dataset.lie) return; z.dataset.lie = 1; const deja = new Set();
    const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest('button,label,table,.t,.trou,h1,h2,h3,.qui') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), T = []; while (w.nextNode()) T.push(w.currentNode);
    T.forEach(function lie(t) {
      let reste = t.data, dec = 0, m; while ((m = RE_MIN.exec(reste.slice(dec)))) {
        const i = m.slice(1).findIndex(Boolean), k = FORMES[i][1], p = dec + m.index; if (deja.has(k) || (SIGLES.test(FORMES[i][0]) && m[0] !== FORMES[i][0])) { dec = p + m[0].length; continue; }
        deja.add(k); const s = t.splitText(p), apres = s.splitText(m[0].length), b = document.createElement('button'); b.type = 'button'; b.className = 'mot'; b.dataset.mot = k; b.textContent = s.data; s.replaceWith(b); return lie(apres);
      }
    });
  });
}
new MutationObserver(L => L.forEach(m => { const c = m.target.nodeType === 1 && m.target.closest('.retour,.bilan-l,.solde'); if (c && !c.querySelector('.mot')) { delete c.dataset.lie; lierMots(c); } m.addedNodes.forEach(n => n.nodeType === 1 && lierMots(n)); })).observe($('#scene'), { childList: true, subtree: true });
document.addEventListener('click', e => { const b = e.target.closest('[data-mot]'); if (b) { e.preventDefault(); e.stopPropagation(); bulleMot(b.dataset.mot, b); } }, true);
function bulleMot(k, el) {
  const v = $('.info-mot'); if (v) { const meme = v._el === el; v._ferme(); if (meme) return; }
  const e = LEX[k], b = document.createElement('div'); b.className = 'info-mot'; b._el = el; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', e.n);
  b.innerHTML = `<div class="h"><b>${e.ic} ${e.n}</b><button type="button" aria-label="Fermer">✕</button></div>${ficheMot(k)}`; document.body.append(b); apprendre(k, el); placer(b, el);
  const f = b._ferme = () => { b.remove(); removeEventListener('scroll', f); removeEventListener('resize', f); document.removeEventListener('pointerdown', hors); document.removeEventListener('keydown', esc); }, hors = x => { if (!b.contains(x.target) && !(x.target.closest && x.target.closest('[data-mot]'))) f(); }, esc = x => { if (x.key === 'Escape') { f(); el.focus(); } };
  $('button', b).onclick = () => { f(); el.isConnected && el.focus(); }; document.addEventListener('pointerdown', hors); document.addEventListener('keydown', esc); setTimeout(() => addEventListener('scroll', f, { once: true, passive: true }), 200); addEventListener('resize', f);
  $('button', b).focus({ preventScroll: true }); dire(`${e.n}. ${e.d} Exemple : ${e.ex}`);
}
/* Place une bulle sous sa cible, ou au-dessus, sans jamais sortir de l'écran */
function placer(b, el) {
  const r = el.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, m = 12, haut = r.bottom + m + h <= innerHeight - 6 ? r.bottom + m : r.top - m - h >= 60 ? r.top - m - h : r.top + r.height / 2 > innerHeight / 2 ? 60 : Math.max(60, innerHeight - h - 10);
  b.style.top = haut + 'px'; b.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
}

/* ── Les bulles de tutoriel de Zip : une idée à la fois, l'élément concerné éclairé ──
   pas : { c: sélecteur éclairé, mot: clé du lexique, t: titre, x: texte } */
let tutoFerme = null;
function tuto(pas, fin) {
  if (tutoFerme) tutoFerme(); const P = pas.map(p => typeof p === 'function' ? p() : p).filter(p => !p.c || p.sinon || $(p.c)); if (!P.length) return fin && fin();
  const T = document.createElement('div'); T.className = 'tuto'; T.innerHTML = '<div class="spot"></div><div class="zip" role="dialog" aria-modal="true" aria-live="polite"></div>'; document.body.append(T); document.body.classList.add('en-tuto'); let i = 0; const spot = $('.spot', T), Z = $('.zip', T);
  const pose = () => { const c = P[i].c && $(P[i].c), H = innerHeight; if (!c || !c.offsetParent && getComputedStyle(c).position !== 'fixed' && !c.closest('.barre')) { spot.className = 'spot rien'; Z.style.left = Math.max(10, (innerWidth - Z.offsetWidth) / 2) + 'px'; Z.style.top = Math.max(62, (H - Z.offsetHeight) / 2) + 'px'; return; }
    const r = c.getBoundingClientRect(), g = 7; spot.className = 'spot'; Object.assign(spot.style, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + 2 * g + 'px', height: r.height + 2 * g + 'px' }); placer(Z, { getBoundingClientRect: () => ({ left: r.left, width: r.width, top: r.top - g, bottom: r.bottom + g }) }); };
  const montre = () => {
    const p = P[i], e = p.mot && LEX[p.mot], neuf = e && !S.mots.includes(p.mot), c = p.c && $(p.c);
    Z.innerHTML = `<div class="zip-h">${img(neuf ? 'perso-robot-emote-yes' : 'perso-robot')}<div>${neuf ? '<em>Nouveau mot</em>' : ''}<b>${ty(p.t || `${e.ic} ${e.n}`)}</b></div></div>${p.x ? `<p>${ty(val(p.x))}</p>` : ''}${e && !p.court ? ficheMot(p.mot) : ''}
      <div class="zip-p">${P.length > 1 ? `<button type="button" class="passe">${i < P.length - 1 ? 'Passer' : ''}</button><span aria-label="${i + 1} sur ${P.length}">${P.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span>` : '<span></span>'}<button type="button" class="btn petit suiv">${i < P.length - 1 ? 'Suivant' : 'Compris !'}</button></div>`;
    if (!P[i + 1] && $('.passe', Z)) $('.passe', Z).disabled = true; else if ($('.passe', Z)) $('.passe', Z).onclick = () => { P.slice(i).forEach(q => q.mot && !S.mots.includes(q.mot) && (S.mots.push(q.mot), S.neufs.push(q.mot))); sauver(); badge(); ferme(); };
    $('.suiv', Z).onclick = () => { if (p.mot) apprendre(p.mot, $('.zip-h b', Z)); if (++i < P.length) { bip(620); montre(); } else ferme(); };
    if (c && !c.closest('.barre')) { const r = c.getBoundingClientRect(), H = Z.offsetHeight + 30; if (r.top < 70 || r.bottom + H > innerHeight) scrollBy(0, r.height + H + 70 > innerHeight ? r.top - 75 : r.bottom + H - innerHeight); }
    pose(); $('.suiv', Z).focus({ preventScroll: true });
  };
  const touche = e => { if (e.key === 'Escape') { const b = $('.passe', Z); b && !b.disabled ? b.click() : $('.suiv', Z).click(); } else if (e.key === 'Tab') { const B = $$('button:not(:disabled)', Z), k = B.indexOf(document.activeElement); e.preventDefault(); B[(k + (e.shiftKey ? B.length - 1 : 1)) % B.length].focus(); } };
  const ferme = () => { T.remove(); document.body.classList.remove('en-tuto'); removeEventListener('resize', pose); removeEventListener('scroll', pose); document.removeEventListener('keydown', touche); tutoFerme = null; const h = $('h1,h2', $('#scene')); h && h.focus({ preventScroll: true }); fin && fin(); };
  tutoFerme = () => { T.remove(); document.body.classList.remove('en-tuto'); removeEventListener('resize', pose); removeEventListener('scroll', pose); document.removeEventListener('keydown', touche); tutoFerme = null; };
  addEventListener('resize', pose); addEventListener('scroll', pose, { passive: true }); document.addEventListener('keydown', touche); montre();
}
