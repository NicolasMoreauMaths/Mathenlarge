/* ══════════════════════════════════════════════════════════════════════
   MES APPRÉCIATIONS : appreciations-prof.html
   Aide du professeur pour écrire les appréciations des bulletins.

   1. La banque de tournures et le moteur qui les assemble (window.APPREC, essayable aussi dans Node).
   2. La page.

   Pas d'IA, rien n'est envoyé : les phrases viennent de la banque ci-dessous, que le professeur peut modifier.
   Les textes, les moyennes et les réglages restent sur son ordinateur, dans IndexedDB (jamais localStorage :
   « Changer d'appareil », transfert.js, le copie sur Internet).

   ÉCRIRE UNE TOURNURE
     (a / b / c)     au choix ; une case vide est permise : (/ encore)
     [il|elle]       accord : masculin | féminin. En accord neutre, une tournure qui en contient est écartée.
     {per}           « trimestre » ou « semestre »
     {CH} {deCH}     les chapitres choisis : « les fractions », « des fractions »
     @t2 au début    seulement à partir de la deuxième période
     @haut @bas      seulement si les résultats sont bons / fragiles
   ══════════════════════════════════════════════════════════════════════ */
(function (racine) {
'use strict';

/* « p » : phrases entières. « gn » : groupes courts, réunis deux par deux (« Un travail régulier et une participation active. »).
   « piste » : la piste concrète qui suit toujours un constat négatif. */
const BANQUE = {
  excellent: { p: `
Excellent {per} : (toutes les notions sont maîtrisées/les notions sont comprises et utilisées avec justesse/les acquis sont très solides/les raisonnements sont clairs et précis).
Résultats (excellents/remarquables)(/ dans tous les chapitres/ d’un bout à l’autre du {per}/, avec des raisonnements clairs).
Les notions du {per} sont (parfaitement/pleinement) (maîtrisées/acquises)(/, et les raisonnements sont bien menés/, et utilisées avec aisance).
Un {per} (de très grande qualité/remarquable), avec des (raisonnements clairs/acquis très solides/méthodes sûres/démarches bien menées).
Une grande aisance (en mathématiques/dans tous les chapitres du {per}/face aux notions nouvelles).
Un ensemble (remarquable/excellent) : (les raisonnements sont clairs/les méthodes sont sûres/les notions sont utilisées avec aisance).
[Il|Elle] maîtrise (parfaitement/avec aisance) les notions du {per}(/ et sait les utiliser).
Excellent[|e] élève, (à l’aise dans tous les chapitres/dont les raisonnements sont clairs et précis).` },
  tresbon: { p: `
Très bon {per} : (les notions sont bien comprises/les bases sont solides/les méthodes sont bien acquises/les démarches sont claires).
De très bons résultats(/ sur l’ensemble du {per}/ dans la plupart des chapitres/, avec des méthodes bien acquises/, avec des raisonnements clairs).
Les notions du {per} sont (très bien comprises/bien maîtrisées)(/, et les démarches sont claires/, et bien utilisées).
Un très bon ensemble : (les acquis sont solides/les méthodes sont sûres/les raisonnements sont bien construits/le cours est bien compris).
Des acquis (très solides/nombreux et solides)(/ sur l’ensemble du {per}/ dans presque tous les chapitres).
Très bon niveau(/ d’ensemble/ dans la plupart des chapitres) : (les problèmes sont abordés avec méthode/les notions sont bien utilisées/les bases sont en place).
[Il|Elle] comprend vite et (utilise bien les notions du {per}/réussit dans presque tous les chapitres).` },
  bon: { p: `
Bon {per} : (les notions essentielles sont acquises/l’ensemble est solide/les bases sont en place/les méthodes sont comprises).
De bons résultats(/ dans l’ensemble/ dans la plupart des chapitres/ sur le {per}/, avec des bases solides).
Les (notions/méthodes) du {per} sont bien comprises(/ dans l’ensemble/, et souvent bien utilisées).
Un bon ensemble : (les bases sont solides/les méthodes sont comprises/les notions importantes sont acquises/le cours est compris).
Des résultats satisfaisants(/ dans l’ensemble/ dans la plupart des chapitres), (qui montrent une bonne compréhension du cours/avec des bases solides/avec des acquis réels).
Un niveau (satisfaisant/solide)(/ dans l’ensemble) : (les notions importantes sont acquises/le cours est bien compris/les exercices classiques sont réussis).
[Il|Elle] a compris l’essentiel des notions du {per}(/ et sait les utiliser).` },
  correct: { p: `
Un {per} (correct/convenable) : (l’essentiel est compris/les bases sont là/les notions principales sont abordées avec succès).
Des résultats (corrects/convenables)(/ dans l’ensemble), (qui peuvent encore monter/avec une marge de progression/avec des bases à renforcer).
L’essentiel est compris(/ dans la plupart des chapitres), (mais les acquis restent à consolider/mais les méthodes doivent devenir plus sûres/avec encore quelques hésitations).
Un ensemble (correct/convenable), avec (une vraie marge de progression/des notions encore à consolider/des réussites à confirmer).
Des résultats moyens(/ dans l’ensemble), mais (les bases sont présentes/des chapitres sont bien compris/les exercices classiques sont souvent réussis).
Les bases sont là ; (il reste à les consolider/il reste à les rendre plus sûres/un peu plus de méthode permettra d’aller plus loin).
[Il|Elle] comprend l’essentiel du cours, (mais peut faire encore mieux/avec des acquis à consolider).` },
  irregulier: { neg: 1, p: `
Des résultats irréguliers : (certains chapitres sont réussis, d’autres restent fragiles/de vraies réussites, mais aussi des chapitres à revoir).
Des résultats (inégaux/en dents de scie)(/ au fil du {per}/ d’un chapitre à l’autre)(/, alors que de belles réussites montrent des capacités réelles).
Le {per} est inégal : (de vraies réussites côtoient des chapitres peu compris/les bonnes évaluations montrent ce qui est possible).
(De bonnes/Plusieurs) évaluations réussies, mais (l’ensemble manque de régularité/les résultats varient beaucoup d’un chapitre à l’autre).
Un {per} en dents de scie, (avec des réussites qui restent à confirmer/où le bon côtoie le fragile).
[Il|Elle] réussit certains chapitres et passe à côté d’autres.`,
    piste: `
Refaire (les exercices corrigés/un ou deux exercices corrigés) avant chaque contrôle (rendrait les résultats plus réguliers/permettrait de confirmer les réussites).
Il faut garder le rythme : (la leçon relue le soir même, les exercices faits pour le cours suivant/une révision courte après chaque cours, plus légère avant le contrôle).
Pour gagner en régularité, (relire la leçon après chaque cours/commencer les révisions trois jours avant le contrôle/refaire les exercices de la semaine).
Il faut réviser chaque chapitre avec le même soin, (en refaisant les exercices du cahier/en s’appuyant sur les exercices corrigés).` },
  fragile: { neg: 1, p: `
Un {per} (difficile/fragile) : (plusieurs notions ne sont pas encore acquises/les bases manquent de solidité/des méthodes importantes restent à apprendre).
Des résultats (encore fragiles/fragiles)(/ dans plusieurs chapitres/ dans l’ensemble)(/, avec des bases à consolider).
Les notions du {per} sont (encore fragiles/seulement en partie comprises)(/, et demandent à être revues).
Des difficultés (dans plusieurs chapitres/à utiliser les notions du cours/à retenir les méthodes)(/, qui peuvent être surmontées).
(Quelques/Certaines) notions sont comprises, mais (l’ensemble reste fragile/trop de bases manquent encore/les méthodes ne sont pas assez sûres).
Les bases sont (encore fragiles/à consolider)(/ dans plusieurs chapitres/ pour aborder la suite).
[Il|Elle] rencontre des difficultés (dans plusieurs chapitres/pour utiliser les notions du cours).`,
    piste: `
Revoir (la leçon/le cours) puis refaire (deux exercices corrigés/un exercice corrigé) chaque semaine (aidera à consolider les bases/permettra de reprendre pied).
La priorité : (connaître les leçons par cœur/savoir refaire les exercices corrigés en classe/apprendre les définitions et les formules).
Il faut s’appuyer sur les exercices corrigés(/ du cahier) : les refaire sans regarder, puis comparer.
Poser une question dès qu’un point n’est pas clair (évitera que les difficultés s’accumulent/permettra d’avancer plus vite).
Reprendre d’abord les exercices les plus simples (redonnera des bases sûres/permettra de retrouver des réussites).` },
  insuffisant: { neg: 1, p: `
Des résultats (insuffisants/trop faibles)(/ ce {per}/ dans la plupart des chapitres/ pour le moment).
Un {per} (très difficile/insuffisant) : (les notions essentielles ne sont pas acquises/trop de bases manquent encore/les méthodes ne sont pas connues).
Les (notions/méthodes) essentielles du {per} ne sont pas (encore acquises/acquises pour le moment).
De (grandes/sérieuses) difficultés(/ dans la plupart des chapitres/ ce {per}), (qu’il faut traiter sans attendre/mais rien n’est perdu/qui demandent une aide régulière).
Le niveau attendu n’est pas (encore atteint/atteint pour le moment)(/ dans la plupart des chapitres).
[Il|Elle] est en grande difficulté (dans la plupart des chapitres/ce {per}).`,
    piste: `
Une aide est nécessaire : (venir en parler ensemble permettra de fixer des objectifs simples/commençons par les bases, un chapitre à la fois).
Il faut repartir des bases : (une leçon apprise et deux exercices simples par semaine/les leçons par cœur, puis les exercices corrigés).
Premier objectif : (apprendre chaque leçon et refaire l’exemple du cours/réussir les exercices simples de chaque chapitre).
Demander de l’aide (dès le prochain chapitre/sans attendre le contrôle) et refaire les exercices corrigés (sont les deux priorités/permettra de reprendre pied).` },

  progresse: { p: `
(De réels/De nets/De beaux) progrès(/ au fil du {per}/ ces dernières semaines)(/, à poursuivre).
@t2 (De réels/De nets/De beaux) progrès depuis le {per} dernier(/, à poursuivre/ : bravo).
L’évolution est (très positive/nettement positive/encourageante)(/ au fil du {per}).
Les (dernières évaluations/derniers contrôles) (montrent de vrais progrès/sont nettement mieux réussis).
@t2 Les résultats sont en hausse (depuis le {per} dernier/par rapport au {per} dernier)(/, bravo).
@bas Les progrès sont là, même s’ils ne se voient pas encore (assez dans les notes/dans toutes les évaluations).
[Il|Elle] progresse (nettement/régulièrement)(/, bravo).` },
  baisse: { neg: 1, p: `
Les résultats (baissent/sont en baisse) (en fin de {per}/au fil du {per}).
@t2 Les résultats (baissent/sont en baisse/reculent) (par rapport au {per} dernier/depuis le {per} dernier).
La fin du {per} est (moins réussie/plus difficile/en retrait).
@haut Une légère baisse est à noter (en fin de {per}/dans les derniers chapitres).
Les derniers chapitres sont (moins bien compris/moins réussis).
@t2 [Il|Elle] peut retrouver le niveau du {per} dernier.`,
    piste: `
Pour remonter, (refaire les questions ratées des derniers contrôles/revoir un ancien chapitre par semaine) (est un bon point de départ/est la première étape).
Reprendre (les derniers contrôles/les deux derniers contrôles) et refaire les questions ratées (permettra de repartir du bon pied/aidera à remonter).
Il faut réagir dès maintenant : (relire les dernières leçons et refaire les exercices corrigés/refaire les questions ratées des derniers contrôles).
Un point sur les derniers chapitres, exercices corrigés en main, (est à faire sans attendre/aidera à retrouver un meilleur niveau).` },

  approfondi: { p: `
Le travail personnel est (remarquable/exemplaire)(/ : les exercices sont cherchés jusqu’au bout/, en classe comme à la maison).
Le travail fourni est (très approfondi/de grande qualité)(/ et toujours soigné/, tout au long du {per}).
Les exercices sont cherchés (avec rigueur et curiosité/jusqu’au bout, même les plus difficiles).
Un travail (rigoureux et approfondi/exemplaire)(/ du début à la fin du {per}/, en classe comme à la maison).`,
    gn: `
un travail (exemplaire/remarquable/rigoureux et approfondi)
un investissement (remarquable/exemplaire)
une vraie curiosité dans la recherche des exercices` },
  serieux: { p: `
Le travail est (sérieux et régulier/régulier et soigné/fait avec sérieux)(/, en classe comme à la maison/ tout au long du {per}).
Un travail (sérieux/régulier/appliqué)(/ tout au long du {per}/, en classe comme à la maison).
Les exercices sont faits (avec sérieux/régulièrement et avec soin/avec application).
Le sérieux du travail est (à souligner/un vrai point d’appui/appréciable).
Les efforts sont (réguliers/constants)(/, et ils comptent/ tout au long du {per}).
[Sérieux|Sérieuse] et [appliqué|appliquée](/ tout au long du {per}/, en classe comme à la maison).`,
    gn: `
un travail (sérieux/régulier/appliqué/soigné)
un (vrai sérieux/sérieux constant)
des efforts (réguliers/constants)
une implication (régulière/sérieuse)` },
  inegal: { neg: 1, p: `
Le travail (personnel est irrégulier/est inégal d’une semaine à l’autre/manque de régularité).
Un travail (irrégulier/inégal)(/ d’un chapitre à l’autre/ au fil du {per}).
Les exercices ne sont pas toujours (faits/terminés/cherchés jusqu’au bout).
L’investissement varie (d’une semaine à l’autre/selon les chapitres).
[Il|Elle] travaille de façon irrégulière.`,
    gn: `
un travail (irrégulier/inégal/qui manque de régularité)
un investissement (irrégulier/inégal)
des efforts trop irréguliers`,
    piste: `
Quinze minutes de travail après chaque cours, plutôt qu’une longue séance avant le contrôle, (feraient la différence/changeraient beaucoup de choses).
Relire la leçon le soir même et faire (tous les exercices demandés/les exercices demandés jusqu’au bout) (est la clé/donnera vite des résultats).
Il faut un rythme : (la leçon relue après chaque cours et les exercices faits à temps/un peu de mathématiques à chaque jour de cours).` },
  leger: { neg: 1, p: `
Le travail personnel (est insuffisant/est trop léger/ne suffit pas pour progresser).
Un travail (trop léger/insuffisant)(/ à la maison/ ce {per}).
Les leçons ne sont pas (assez apprises/apprises régulièrement).
Trop peu d’exercices sont faits (à la maison/jusqu’au bout).
[Il|Elle] ne travaille pas assez (à la maison/entre deux contrôles).`,
    gn: `
un travail (trop léger/insuffisant)
des leçons trop peu apprises
trop peu de travail à la maison`,
    piste: `
Commencer par peu, mais à chaque cours : (la leçon relue et un exercice fait/dix minutes de leçon et un exercice).
Faire les exercices demandés, même en partie, et (noter ce qui bloque/venir avec ses questions) (serait un vrai premier pas/aiderait à progresser).
Apprendre la leçon et faire (deux exercices/les exercices demandés) avant chaque cours (est indispensable/est la première étape).
Il faut s’y mettre : (dix minutes de leçon et un exercice à chaque jour de cours/la leçon apprise et un exercice refait à chaque jour de cours).
Un objectif simple : (savoir réciter la leçon et refaire l’exemple avant le cours suivant/arriver à chaque cours avec les exercices faits).` },
  nonrendu: { neg: 1, p: `
Des devoirs (n’ont pas été rendus/restent à rendre)(/ ce {per}/, et c’est dommage).
Il manque (trop de/plusieurs) travaux(/ ce {per}/ pour bien évaluer les acquis).
(Trop de/Plusieurs) travaux n’ont pas été rendus(/ ce {per}).
(Trop de/Plusieurs) devoirs manquent(/ ce {per}).
Le travail demandé n’est pas (toujours rendu/rendu à temps).`,
    gn: `
(plusieurs/trop de) devoirs non rendus
des travaux trop souvent non rendus`,
    piste: `
Rendre chaque travail à la date prévue est (la première étape/le premier objectif) : (quelques questions traitées valent mieux que rien/demander de l’aide avant la date est toujours possible).
Pour les prochains devoirs, (commencer dès le jour où ils sont donnés/faire une question par jour) (évitera les oublis/permettra de tout rendre).
Noter chaque devoir dans l’agenda et (le rendre, même incomplet, permettra d’avancer/s’y prendre deux jours avant permettra de tout rendre).
Il faut rendre chaque devoir, même incomplet : (c’est ainsi qu’on repère ce qui bloque/une copie imparfaite aide plus qu’une copie absente).` },

  active: { p: `
L’oral est (un vrai point fort/très vivant grâce à ses interventions).
De (bonnes/nombreuses) interventions en classe(/, utiles à tous).
La participation est (active/active et pertinente/régulière et utile à tous/un vrai plus pour la classe).
Les questions posées (sont pertinentes/font avancer toute la classe).
Une participation (active/riche/très appréciable)(/, qui aide toute la classe/, avec des questions pertinentes).
La prise de parole est (régulière et réfléchie/fréquente et utile).
[Il|Elle] participe (activement/avec entrain)(/ et pose de bonnes questions).`,
    gn: `
une participation (active/pertinente/très appréciable)
une (belle participation/participation régulière) à l’oral
des interventions (pertinentes/utiles à tous)` },
  discrete: { neg: 1, doux: 1, p: `
Peu de prises de parole(/ en classe/ ce {per}).
L’oral est (à développer/encore en retrait).
La participation est (discrète/encore discrète/trop rare).
La prise de parole reste (rare/timide)(/ en classe).
(Peu/Trop peu) de questions sont posées (en classe/quand un point bloque).
[Discret|Discrète] à l’oral(/ en classe entière).`,
    gn: `
une participation (encore discrète/discrète/trop rare)
une présence discrète à l’oral`,
    piste: `
Lever la main plus souvent, même avec un doute, (serait utile à tous/ferait gagner en assurance).
Proposer une réponse par séance (ferait gagner en assurance/est un objectif à tenter au prochain {per}).
(Oser/Essayer de) prendre la parole une fois par cours, même sans être sûr[|e] de la réponse, (aiderait à progresser/est un bon objectif).
Répondre ou poser une question à chaque cours, même avec un doute, (est un bon objectif/aiderait à progresser encore).
Il ne faut pas hésiter à (poser des questions/lever la main, même avec un doute) : (c’est utile à toute la classe/une erreur dite à voix haute se corrige tout de suite).
Un objectif : une question ou une réponse par cours.` },

  agreable: { p: `
Un (très bon/excellent) état d’esprit(/ en classe/, apprécié de tous).
L’attitude en classe est (très agréable/excellente/positive et agréable).
Une attitude (très agréable/positive)(/ en classe/, toujours tournée vers le travail).
La bonne humeur et la politesse sont (appréciées de tous/à souligner).
[Il|Elle] est très agréable en classe.`,
    gn: `
une attitude (positive/très agréable/excellente)
un (très bon état d’esprit/bon esprit)` },
  entraide: { p: `
Les autres peuvent compter sur son aide(/, et c’est précieux).
L’entraide est (un vrai point fort/une belle qualité)(/, à souligner).
L’aide apportée aux autres est (précieuse/à souligner/très appréciée).
Un vrai (soutien/point d’appui) pour les autres(/, et toute la classe en profite).
Le souci d’aider les autres (est à souligner/fait du bien à la classe).
[Il|Elle] aide volontiers les autres(/, et c’est précieux pour la classe).`,
    gn: `
une aide précieuse apportée aux autres
un vrai sens de l’entraide` },
  bavard: { neg: 1, p: `
Les discussions avec les camarades (prennent trop de place/font manquer des explications)(/ en classe).
Le calme en classe n’est pas (toujours au rendez-vous/encore acquis).
Les bavardages (gênent la concentration/sont trop fréquents/font perdre un temps précieux).
Trop de bavardages (en classe/pendant les explications)(/, qui font perdre des informations importantes).
L’attention est trop souvent coupée par des bavardages.
[Il|Elle] bavarde trop(/, et passe à côté d’explications importantes).`,
    gn: `
des bavardages (trop fréquents/qui gênent la concentration/à limiter)
trop de bavardages`,
    piste: `
Attendre la fin de l’explication pour parler (ferait gagner du temps/est un objectif simple et utile).
Choisir une place loin des camarades les plus proches (aiderait à rester dans le cours/est une solution à essayer).
Changer de place (peut aider/peut être une bonne solution) : (en parler ensemble dès le prochain cours/essayons au prochain chapitre).
Garder les discussions pour la récréation et écouter (chaque explication jusqu’au bout/les consignes en entier) (fera gagner du temps/est la priorité).
Il faut rester en silence pendant les explications, puis (poser ses questions à voix haute/se lancer tout de suite dans l’exercice).` },
  distrait: { neg: 1, p: `
L’écoute (est irrégulière/doit devenir plus régulière)(/ en classe).
L’attention se perd (trop vite/trop souvent)(/ pendant les explications).
L’attention (est fluctuante/baisse trop vite en cours de séance/n’est pas toujours là).
La concentration est (difficile à garder/encore fragile)(/ sur toute la séance).
Trop de moments d’inattention(/ en classe/ pendant les explications).
[Distrait|Distraite] (trop souvent/par moments)(/ pendant les explications).`,
    gn: `
une attention (fluctuante/encore irrégulière)
une concentration (encore fragile/difficile à garder)`,
    piste: `
S’installer devant et (recopier chaque exemple/noter chaque étape des corrections) (aiderait à rester dans le cours/aiderait à garder le fil).
Pour garder le fil, (noter les étapes de chaque correction/se fixer un objectif simple à chaque exercice/écrire tout de suite ce qui est demandé).
Il faut se mettre au travail dès la consigne donnée, (matériel sorti/en notant tout de suite les données de l’exercice).` },
  agite: { neg: 1, p: `
Le calme et le respect des règles (sont à retrouver/ne sont pas encore acquis).
Trop de moments d’agitation(/ en classe/ ce {per}).
Le comportement (gêne trop souvent le travail de la classe/doit changer/n’est pas toujours adapté).
L’attitude en classe (n’est pas acceptable/doit changer rapidement/gêne le travail des autres).
Les rappels à l’ordre sont trop nombreux.
[Il|Elle] perturbe trop souvent le cours.`,
    gn: `
un comportement (à revoir/trop souvent gênant pour la classe)
des rappels à l’ordre trop nombreux`,
    piste: `
Commencer chaque cours en silence, cahier ouvert, (est le premier point à tenir/changerait déjà beaucoup de choses).
Un objectif par semaine, choisi ensemble, (aidera à retrouver une attitude de travail/permettra de montrer de vrais progrès).
Un contrat simple peut aider : (lever la main, rester à sa place, avoir son matériel/une règle à tenir par semaine, dont nous ferons le point ensemble).
Lever la main, écouter les autres et se mettre au travail dès le début du cours : (voilà les trois points à tenir/trois points à tenir à chaque cours).
Il faut respecter le travail des autres : (parler à son tour et rester à sa place, à chaque cours/un point sera fait ensemble chaque semaine).` },
  absent: { neg: 1, doux: 1, p: `
Des absences (ont coupé le {per}/rendent les apprentissages plus difficiles).
Le suivi du cours a souffert (de plusieurs absences/des absences).
Les absences (rendent le suivi des chapitres difficile/ont pesé sur le {per}/compliquent les apprentissages).
Plusieurs absences (ont gêné le travail/ont compliqué le suivi du cours/ont fait manquer des explications importantes).
Le {per} a été (coupé/perturbé) par des absences.`,
    gn: `
des absences qui compliquent le suivi`,
    piste: `
Demander le cours à un camarade le jour même et (recopier la leçon/refaire l’exemple) (limitera les retards/aidera à garder le rythme).
Les leçons du site (aident à rattraper un cours manqué/permettent de reprendre un cours manqué) : (les lire, puis refaire un exercice corrigé/en recopier l’essentiel, puis refaire l’exemple).
Après chaque absence, (recopier la leçon et refaire un exercice corrigé/récupérer le cours et refaire l’exemple) (est indispensable/évitera les retards).
Il faut rattraper chaque cours manqué dans la semaine : (la leçon d’abord, puis un exercice corrigé/la leçon recopiée, puis l’exemple refait).` },

  forts: { p: `
Les acquis sont solides sur {CH}.
De (belles/vraies/bonnes) réussites sur {CH}.
{CH1} : de (belles réussites/vrais acquis/bons résultats).
La maîtrise {deCH} est (bonne/solide/réelle).
Le travail sur {CH} est (bien réussi/très réussi/à souligner).
(À noter/À souligner) : une (vraie aisance/belle réussite) sur {CH}.
L’étude {deCH} est (bien réussie/une réussite).
[Il|Elle] réussit particulièrement bien sur {CH}.` },
  reprendre: { p: `
(À reprendre/À revoir) : {CH}, (en refaisant les exercices corrigés/avec la leçon, puis les exercices corrigés/en commençant par l’exemple du cours).
Il faut (reprendre/revoir) {CH}( : refaire les exercices corrigés du cahier est le meilleur point de départ/ : la leçon d’abord, puis deux exercices corrigés/, en commençant par les exercices les plus simples).
Des efforts sont à porter sur {CH}, (en refaisant les exercices corrigés/avec l’aide de la leçon/en repartant de l’exemple du cours).
La priorité est de (consolider/reprendre) {CH}, (en refaisant deux exercices corrigés par semaine/leçon et exercices corrigés à l’appui).
Refaire les exercices corrigés sur {CH} (permettra de consolider ces notions/est le prochain objectif/aidera à combler les lacunes).
Le point à travailler : {CH}, (avec les exercices corrigés du cahier/en apprenant d’abord la leçon).` },

  c_continuer: { p: `
Les efforts doivent (continuer/se poursuivre)(/ au prochain {per}).
Bon courage pour (la suite/le prochain {per}).
Chaque effort compte(/ : il faut continuer).
Courage(/ : les efforts finiront par payer/ : chaque effort compte).
À poursuivre (ainsi/avec la même envie)(/ au prochain {per}).
La suite s’annonce (bien/très bien)(/ si l’élan est gardé).
Le {per} (est à la hauteur/donne confiance pour la suite).
(Continuer/Poursuivre) ainsi(/ au prochain {per}/, avec la même envie/, sans rien lâcher).
(C’est très bien, il faut continuer/Il faut continuer sur cette lancée)(/ au prochain {per}).
Bravo(/, et bonne continuation/ pour ce {per}/, à poursuivre).
Félicitations(/ pour ce {per}/, à confirmer au prochain {per}).
[Il|Elle] peut être [fier|fière] de ce {per}.` },
  c_approfondir: { p: `
Le prochain défi : (des problèmes à plusieurs étapes/des exercices sans question intermédiaire/trouver une deuxième méthode pour chaque problème).
Pour aller plus loin, (chercher des problèmes plus ouverts/essayer les exercices les plus difficiles de chaque feuille/chercher plusieurs méthodes pour un même problème).
Les exercices plus difficiles sont (maintenant à portée/un bon défi pour la suite) : (il faut oser s’y lancer/une belle façon d’aller plus loin).
Se lancer dans des problèmes plus difficiles (permettra d’aller encore plus loin/est le prochain défi).` },
  c_rediger: { p: `
Mieux expliquer (chaque étape/son raisonnement) (rapporterait des points/est le prochain objectif).
La rédaction est à soigner : (écrire les étapes et finir par une phrase de conclusion/justifier chaque étape en citant la propriété utilisée).
Il faut (rédiger davantage/mieux rédiger) : (écrire chaque étape du calcul/dire ce que l’on cherche, justifier, puis conclure).
Écrire toutes les étapes, et pas seulement le résultat, (rapporterait des points/rendrait les raisonnements plus clairs).
Un point à travailler : la rédaction, (en prenant modèle sur les exemples du cours/avec une phrase de conclusion à chaque réponse).` },
  c_calcul: { p: `
Gagner en aisance dans les calculs (passe par un peu d’entraînement chaque jour/est un bon objectif, cinq minutes par jour).
Les tables et les calculs simples sont à revoir (un peu chaque jour/cinq minutes par jour).
Le calcul est à entraîner : (cinq minutes de calcul mental par jour suffisent/un peu chaque jour, sans calculatrice).
S’entraîner au calcul (quelques minutes par jour/sans calculatrice, un peu chaque jour,) (donnerait plus d’aisance/éviterait des erreurs).
Refaire les Starters (sans calculatrice donnera plus d’aisance en calcul/régulièrement aidera à gagner en aisance dans les calculs).` },
  c_lecon: { p: `
Une leçon (bien apprise/sue par cœur) (évite bien des erreurs/rend les exercices plus faciles) : (il faut la réviser après chaque cours/la réciter sans le cahier est le bon test).
Récrire chaque formule de mémoire (est le meilleur moyen de la retenir/aiderait à la retenir).
Il faut apprendre les leçons (par cœur : définitions, propriétés et formules/jusqu’à savoir les réciter sans le cahier).
Mieux connaître les définitions et les formules, (en les récrivant de mémoire/en se les faisant réciter), (est la priorité/ferait gagner des points).
Savoir réciter chaque propriété avant de commencer les exercices (est le prochain objectif/changerait beaucoup de choses).` },
  c_verifier: { p: `
Une relecture (attentive/calme) en fin de contrôle (éviterait des erreurs/ferait gagner des points).
Vérifier que chaque résultat est possible (éviterait bien des erreurs/doit devenir un réflexe).
Prendre le temps de se relire et de vérifier (chaque calcul/que le résultat est possible) (éviterait des erreurs/ferait gagner des points).
Attention aux erreurs d’étourderie : (relire la consigne, puis vérifier chaque résultat/garder cinq minutes pour se relire en fin de contrôle).
Il faut se relire : (vérifier chaque calcul et l’unité du résultat/cinq minutes suffisent en fin de contrôle).` },
  c_aide: { p: `
Demander de l’aide dès la première difficulté (est un bon réflexe à prendre/fera gagner du temps).
En cas de blocage, (il faut poser la question tout de suite/un mot à la fin du cours suffit).
Il ne faut pas hésiter à demander de l’aide(/, pendant le cours ou à la fin/ dès qu’un point bloque).
Poser des questions dès qu’un exercice bloque (permettra d’avancer plus vite/évitera de prendre du retard).
Venir poser ses questions à la fin du cours (est une bonne habitude à prendre/permettra de lever les doutes).` },
  c_confiance: { p: `
Il faut (croire en ses capacités/prendre confiance/oser davantage) : (les réussites sont là/les bases sont là/les bonnes idées sont là).
Avec un peu plus de confiance, (les résultats suivront/les réussites seront plus nombreuses).
@haut Avec un peu plus de confiance, les problèmes difficiles seront à portée.
Les idées sont là : (il faut oser les écrire, même au brouillon/il faut leur faire confiance).
Essayer, même sans être certain[|e] du résultat, (permettra de prendre confiance/est la meilleure façon de progresser).
Se lancer sur son brouillon, même avec un doute, (permettra de prendre confiance/est la meilleure façon de progresser).` },

  /* Appréciation générale de la classe */
  g_tresbonne: { p: `
Très (bon/beau) {per} (pour la classe/dans l’ensemble) : (les résultats sont solides/les notions sont bien comprises par la plupart des élèves).
Une classe d’un très bon niveau, (qui progresse vite/avec des résultats solides).` },
  g_bonne: { p: `
Bon {per} pour la classe : (l’ensemble est satisfaisant/les notions essentielles sont acquises par la plupart des élèves).
Les résultats de la classe sont (satisfaisants/bons dans l’ensemble)(/, avec des bases solides).` },
  g_moyenne: { p: `
Les résultats de la classe sont (corrects/moyens) dans l’ensemble(/, avec une vraie marge de progression).
Un {per} correct pour la classe, (qui peut faire mieux/avec des acquis à consolider).` },
  g_fragile: { neg: 1, p: `
Les résultats de la classe sont (fragiles/insuffisants) (dans l’ensemble/ce {per}).
Un {per} difficile pour la classe : (trop de bases restent fragiles/les leçons ne sont pas assez apprises).`,
    piste: `
La priorité pour tous : (apprendre chaque leçon et refaire les exercices corrigés/revoir les bases, un peu à chaque cours).
Chacun doit (revoir la leçon après chaque cours et refaire un exercice corrigé/arriver en cours avec la leçon apprise).` },
  g_hetero: { p: `
Les écarts entre les élèves sont importants(/ : certains ont besoin d’aide, d’autres peuvent aller plus loin).
Le niveau est très varié(/ d’un élève à l’autre).` },
  g_progres: { p: `
La classe progresse(/ nettement/ régulièrement)(/, et c’est encourageant).
Les progrès sont (réels/visibles) (au fil du {per}/dans de nombreuses copies).` },
  g_agreable: { p: `
L’ambiance de travail est (très agréable/excellente/bonne et détendue).
C’est un plaisir de travailler avec cette classe(/ curieuse et volontaire/ dynamique).` },
  g_participe: { p: `
La participation est (active/riche et variée)(/, et les questions font avancer tout le monde).
Les élèves (participent volontiers/posent de bonnes questions).` },
  g_passive: { neg: 1, p: `
La classe est (trop silencieuse/peu active à l’oral).
Trop peu d’élèves prennent la parole.`,
    piste: `
Il faut oser répondre, même avec un doute : (l’erreur aide toute la classe/c’est ainsi que l’on progresse).
Un objectif commun : (une question ou une réponse par élève à chaque séance/que chacun prenne la parole au moins une fois par semaine).` },
  g_bavarde: { neg: 1, p: `
Les bavardages sont trop (fréquents/nombreux) et (ralentissent le travail/gênent la concentration de tous).
Le climat de classe est trop bavard(/, ce qui fait perdre du temps).`,
    piste: `
Un effort collectif est attendu : (le silence pendant les explications/se mettre au travail dès l’entrée en classe).
Il faut (retrouver le calme pendant les explications/parler chacun à son tour), (pour que tous puissent travailler/dès la prochaine séance).` },
  g_travailmoins: { neg: 1, p: `
Le travail à la maison (est insuffisant/manque de régularité)(/ pour beaucoup d’élèves).
Les leçons ne sont pas assez apprises.`,
    piste: `
Quinze minutes après chaque cours (suffisent pour relire la leçon et refaire un exemple/feraient déjà une vraie différence).
Relire la leçon le soir même et faire les exercices demandés (est la règle pour tous/profitera à chacun).` },
  g_serieuse: { p: `
Le travail est (sérieux/régulier) (dans l’ensemble/pour la grande majorité des élèves).
Une classe (sérieuse/sérieuse et volontaire)(/, sur laquelle on peut compter).` },
  g_continuer: { p: `
(Continuons/Poursuivons) ainsi(/ au prochain {per}).
Bravo à (tous/toute la classe)(/, et bonne continuation/ pour ce {per}).` }
};

/* Quand deux constats vont ensemble, une seule phrase les relie : c'est ce qui évite l'effet de liste. */
const LIENS = [
  { id: 'l_effort', a: ['fragile', 'insuffisant'], b: ['serieux', 'approfondi'], p: `
Les résultats ne (reflètent pas encore/montrent pas encore) (le sérieux du travail/les efforts fournis).
Des difficultés (réelles/dans plusieurs chapitres), mais (le travail est sérieux/les efforts sont réguliers), (ce qui est encourageant/et cela finira par payer).
Les notions restent (difficiles/fragiles), malgré (un travail sérieux/des efforts réguliers/une réelle bonne volonté).` },
  { id: 'l_merite2', a: ['excellent'], b: ['serieux', 'approfondi'], p: `
D’excellents résultats, (fruit d’un travail sérieux/qui récompensent un travail régulier/portés par un travail rigoureux).
Un excellent {per}, (fruit d’un travail régulier/construit sur un travail sérieux et soigné/à la hauteur du travail fourni).
Un travail (sérieux/rigoureux/régulier) et des résultats (excellents/remarquables).` },
  { id: 'l_merite', a: ['tresbon'], b: ['serieux', 'approfondi'], p: `
De très bons résultats, (fruit d’un travail sérieux/qui récompensent un travail régulier/portés par un travail rigoureux).
Un (très beau/très bon) {per}, (fruit d’un travail régulier/construit sur un travail sérieux et soigné/à la hauteur du travail fourni).
Un travail (sérieux/rigoureux/régulier) et des résultats (à la hauteur/qui suivent/très solides).` },
  { id: 'l_bonserieux', a: ['bon'], b: ['serieux', 'approfondi'], p: `
Un travail (sérieux/régulier/appliqué) qui (porte ses fruits/donne de bons résultats/permet de solides acquis).
De bons résultats, (soutenus par un travail régulier/grâce à un travail sérieux/qui s’appuient sur des efforts réguliers).
Le sérieux du travail (paie/porte ses fruits) : (les résultats sont bons/les bases sont solides).` },
  { id: 'l_correctserieux', a: ['correct'], b: ['serieux', 'approfondi'], p: `
Un travail (sérieux/régulier/appliqué) qui (donne des résultats encourageants/permet des résultats convenables/finira par porter tous ses fruits).
Des résultats (encourageants/convenables), (soutenus par un travail régulier/grâce à un travail sérieux/qui s’appuient sur des efforts réguliers).` },
  { id: 'l_facile', a: ['tresbon', 'bon'], b: ['inegal', 'leger'], p: `
De bons résultats, mais (le travail personnel reste trop léger/le travail manque de régularité) : (les capacités permettent de viser plus haut/une marge de progression existe).
Des (facilités/capacités) évidentes, mais un travail (trop léger/trop irrégulier) pour les exploiter pleinement.
Le {per} est réussi, mais (le travail reste trop léger/le travail manque de régularité) (pour viser plus haut/pour exploiter toutes ces capacités).` },
  { id: 'l_facile2', a: ['excellent'], b: ['inegal', 'leger'], p: `
D’excellents résultats, mais (le travail personnel reste trop léger/le travail manque de régularité) : (les capacités permettent d’aller encore plus loin/ne rien laisser au hasard serait plus sûr).
De grandes (facilités/capacités), mais un travail (trop léger/trop irrégulier) pour les exploiter pleinement.` },
  { id: 'l_manque', a: ['fragile', 'insuffisant'], b: ['inegal', 'leger'], p: `
Des résultats (fragiles/insuffisants), (liés à un travail trop léger/que davantage de travail peut améliorer/en grande partie par manque de travail).
Le manque de travail (personnel/régulier) (pèse sur les résultats/explique une bonne part des difficultés/laisse trop de notions fragiles).` }
];

const GROUPES = [
  { id: 'res', nom: 'Résultats', o: [['excellent', 'Excellents'], ['tresbon', 'Très bons'], ['bon', 'Bons'], ['correct', 'Corrects'], ['irregulier', 'Irréguliers'], ['fragile', 'Fragiles'], ['insuffisant', 'Insuffisants']] },
  { id: 'evo', nom: 'Évolution', o: [['progresse', 'En progrès'], ['baisse', 'En baisse']] },
  { id: 'tra', nom: 'Travail', o: [['approfondi', 'Approfondi'], ['serieux', 'Sérieux'], ['inegal', 'Irrégulier'], ['leger', 'Insuffisant'], ['nonrendu', 'Devoirs non rendus']] },
  { id: 'par', nom: 'Participation', o: [['active', 'Active'], ['discrete', 'Discrète']] },
  { id: 'att', nom: 'Attitude', multi: 2, o: [['agreable', 'Agréable'], ['entraide', 'Aide les autres'], ['bavard', 'Bavardages'], ['distrait', 'Inattention'], ['agite', 'Agitation'], ['absent', 'Absences']] },
  { id: 'fort', nom: 'Points forts', multi: 3, chap: 1 },
  { id: 'rep', nom: 'À reprendre', multi: 3, chap: 1 },
  { id: 'con', nom: 'Conseil', multi: 2, o: [['c_continuer', 'Continuer'], ['c_approfondir', 'Aller plus loin'], ['c_rediger', 'Rédaction'], ['c_calcul', 'Calcul'], ['c_lecon', 'Leçons'], ['c_verifier', 'Se relire'], ['c_aide', 'Demander de l’aide'], ['c_confiance', 'Confiance']] }
];
const GROUPES_CLASSE = [
  { id: 'niv', nom: 'Niveau', o: [['g_tresbonne', 'Très bon'], ['g_bonne', 'Bon'], ['g_moyenne', 'Correct'], ['g_fragile', 'Fragile']] },
  { id: 'evo', nom: 'Repères', multi: 2, o: [['g_progres', 'En progrès'], ['g_hetero', 'Grands écarts']] },
  { id: 'tra', nom: 'Travail', o: [['g_serieuse', 'Sérieux'], ['g_travailmoins', 'Insuffisant']] },
  { id: 'amb', nom: 'Ambiance', multi: 3, o: [['g_agreable', 'Agréable'], ['g_participe', 'Participation active'], ['g_passive', 'Peu de participation'], ['g_bavarde', 'Bavardages']] },
  { id: 'con', nom: 'Conseil', o: [['g_continuer', 'Continuer']] }
];

/* Les chapitres du site, dits comme dans une phrase. Un chapitre absent de cette table devient « le chapitre « … » ». */
const CHAP = {
  'Fraction et partage': 'les fractions et le partage', 'Eléments de géométrie': 'le vocabulaire de la géométrie', 'Fraction nombre': 'les fractions', 'Distance, Cercle et Disque': 'le cercle et les distances', 'Les nombres décimaux': 'les nombres décimaux', 'Médiatrice d\'un segment': 'la médiatrice d’un segment', 'Divisibilité': 'la divisibilité', 'Angles': 'les angles', 'Angles partie 2': 'les angles', 'Droite graduée': 'la droite graduée', 'Symétrie axiale': 'la symétrie axiale', 'Division décimale': 'la division décimale', 'Triangles': 'les triangles', 'Fraction quotient': 'les fractions et les quotients', 'Gestion de donnée': 'la gestion de données', 'Proportionnalité': 'la proportionnalité', 'Pourcentage et proportion': 'les pourcentages', 'Périmètres et aires': 'les périmètres et les aires',
  'Rappels de 6ème': 'les notions de 6e', 'Enchainement d\'opérations': 'les priorités de calcul', 'Multiples, diviseurs et nombres premiers': 'les multiples et les diviseurs', 'Repérage': 'le repérage', 'Symétrie centrale': 'la symétrie centrale', 'Périmètres, aires et volumes': 'les aires et les volumes', 'Nombres relatifs': 'les nombres relatifs', 'Calcul littéral': 'le calcul littéral', 'Géométrie d\'un triangle': 'la géométrie du triangle', 'Fractions': 'les fractions', 'Pourcentages, durées et échelles': 'les pourcentages et les durées', 'Conversions': 'les conversions', 'Parallélogramme': 'le parallélogramme', 'Probabilités': 'les probabilités', 'Statistiques': 'les statistiques', 'Programmation': 'la programmation',
  'Fractions partie 1': 'les fractions', 'Fractions partie 2': 'les fractions', 'Rappels calcul littéral': 'le calcul littéral', 'Théorème de Pythagore': 'le théorème de Pythagore', 'Symétrie axiale et centrale': 'les symétries', 'Calcul littéral nouveautés': 'le calcul littéral', 'Réciproque et contraposée du théorème de Pythagore': 'la réciproque de Pythagore', 'Translations': 'les translations', 'Equations': 'les équations', 'Pourcentages et vitesse': 'les pourcentages et les vitesses', 'Puissances': 'les puissances', 'Économie': 'l’économie',
  'Théorème de Thalès': 'le théorème de Thalès', 'Equations et Inequations': 'les équations et les inéquations', 'Notion de fonction partie 1': 'les fonctions', 'Notion de fonction partie 2': 'les fonctions', 'Réciproque et contraposée du théorème de Thalès': 'la réciproque de Thalès', 'Théorème': 'les théorèmes de géométrie', 'Transformations rappels': 'les transformations', 'Fonctions affines et linéaires': 'les fonctions affines', 'Trigonométrie': 'la trigonométrie', 'Transformations : Rotations et homothétie': 'les rotations et les homothéties', 'Périmètre, aire, volume et angle': 'les aires et les volumes', 'Triangles semblables': 'les triangles semblables', 'Brevet': 'les sujets de brevet',
  'Calcul numérique': 'le calcul numérique', 'Ensembles et intervalles': 'les intervalles', 'Rappels équations et inéquations': 'les équations et les inéquations', 'Repérage et distance': 'le repérage et les distances', 'Fonctions rappels': 'les fonctions', 'Proportionnalité et proportion': 'les proportions', 'Vecteurs': 'les vecteurs', 'Fonctions linéaires et affines': 'les fonctions affines', 'Droites': 'les équations de droites', 'Tableaux de signes et de variations': 'les tableaux de signes', 'Fonctions caractéristiques': 'les fonctions de référence', 'Python': 'la programmation en Python', 'Démonstrations': 'les démonstrations',
  'Suites arithmétiques': 'les suites arithmétiques', 'Suites géométriques': 'les suites géométriques', 'Second degré': 'le second degré', 'Fonction exponentielle': 'la fonction exponentielle', 'Bac': 'les sujets de bac',
  'Second degré : racines et signe': 'le second degré', 'Second degré : forme canonique et discriminant': 'la forme canonique et le discriminant', 'Suites : comment les fabriquer': 'les suites', 'Dérivation : nombre dérivé et tangente': 'le nombre dérivé', 'Suites arithmétiques et géométriques': 'les suites arithmétiques et géométriques', 'Probabilités conditionnelles et indépendance': 'les probabilités conditionnelles', 'Fonctions dérivées': 'les fonctions dérivées', 'Trigonométrie : cercle et radian': 'la trigonométrie', 'Produit scalaire : quatre façons de le calculer': 'le produit scalaire', 'Variations, extremums et optimisation': 'les variations de fonctions', 'Variables aléatoires': 'les variables aléatoires', 'Géométrie repérée et applications du produit scalaire': 'la géométrie repérée', 'Modéliser une évolution': 'les modèles d’évolution', 'Préparer l\'épreuve anticipée': 'la préparation de l’épreuve anticipée'
};
const HORS = /^(Le Starter|La Rédaction|Autre que les maths|Devoir maison|Orientation|Travailler seul|Questions flash)$/;
const dit = c => CHAP[c] || (/^(le|la|les|l’|l') ?/i.test(c) && c.length < 45 ? c[0].toLowerCase() + c.slice(1) : 'le chapitre « ' + c + ' »');
const deLe = s => s.split(' et ').map(x => /^le /.test(x) ? 'du ' + x.slice(3) : /^les /.test(x) ? 'des ' + x.slice(4) : /^(la |l’)/.test(x) ? 'de ' + x : x).join(' et ').replace(/^(?!du |des |de )/, 'de ');
const maj = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const liste = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + (L.some(x => / et /.test(x)) ? ', ainsi que ' : ' et ') + L[L.length - 1];
const listeDe = L => liste(L.map(deLe));

/* ═══ Le moteur ═══ */
const GENRE = /\[([^\]|]*)\|([^\]]*)\]/g;
const lignes = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
function lireTournure(l) { const t = {}; let s = l; for (let m; (m = /^@(t2|haut|bas)\s+/.exec(s)); s = s.slice(m[0].length)) t[m[1]] = 1; t.s = s; t.src = l; t.g = s.replace(GENRE, '').length !== s.length; return t; }
/* Une parenthèse avec « / » est un choix ; une parenthèse sans « / » reste du texte. */
function tirer(s, hasard, court) { let t = s; for (let i = 0; i < 20 && /\([^()]*\/[^()]*\)/.test(t); i++) t = t.replace(/\(([^()]*\/[^()]*)\)/, (_, x) => { const o = x.split('/'); return court && hasard() < .6 ? o.reduce((a, b) => b.length < a.length ? b : a) : o[Math.floor(hasard() * o.length)]; }); return t; }
/* Longueur de la version la plus courte d'une tournure */
const COURTE = new Map(), courte = s => { if (!COURTE.has(s)) COURTE.set(s, tirer(s, () => 0, true).length); return COURTE.get(s); };
function toutes(s) { const m = /\(([^()]*\/[^()]*)\)/.exec(s); if (!m) return [s]; return [].concat(...m[1].split('/').map(o => toutes(s.slice(0, m.index) + o + s.slice(m.index + m[0].length)))); }
const accorder = (s, g) => s.replace(GENRE, (_, m, f) => g === 'f' ? f : m);
const propre = s => maj(s.replace(/\s+([,.])/g, '$1').replace(/([,.;:!?])\1+/g, '$1').replace(/[ \u00a0]+([:;!?»])/g, '\u00a0$1').replace(/«[ \u00a0]*/g, '«\u00a0').replace(/ {2,}/g, ' ').trim());
const enPhrases = t => (String(t || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(x => x.trim()).filter(Boolean);
const norme = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* Racines à ne pas répéter dans une même appréciation */
const RACINES = ['travail', 'serieu', 'resultat', 'trimestre', 'semestre', 'effort', 'progr', 'regul', 'solid', 'lecon', 'exercice', 'corrige', 'notion', 'particip', 'methode', 'chapitre', 'base', 'fragil', 'classe', 'difficult', 'difficile', 'objectif', 'priorite', 'permet', 'ensemble', 'reussi', 'raisonnement', 'demarche', 'attitude', 'bravo', 'aid', 'il faut', 'une question', 'toute la'];
const HAUT = ['excellent', 'tresbon', 'bon'], BAS = ['fragile', 'insuffisant', 'irregulier'];
const cleDe = (B, k) => B[k] || LIENS.find(l => l.id === k);

function creer(modifs) {      // banque du site + modifications du professeur → tournures prêtes à tirer
  const T = {}; const pose = (k, x, b) => { T[k] = { neg: b.neg, doux: b.doux }; ['p', 'gn', 'piste'].forEach(q => { const m = modifs && modifs[k] && modifs[k][q]; T[k][q] = lignes(m != null ? m : b[q]).map(lireTournure); }); };
  Object.keys(BANQUE).forEach(k => pose(k, 0, BANQUE[k])); LIENS.forEach(l => pose(l.id, 0, l)); return T;
}

/* c : constats { res, evo, tra, par, att[], fort[], rep[], con[] } ; o : { accord:'n'|'m'|'f', limite, periode, per, prenom, banque, prises:Set, usage:Map, avant, hasard } */
function composer(c, o, G) {
  G = G || GROUPES; const T = o.banque; let tour = 0; const hasard = o.hasard || Math.random, classe = G === GROUPES_CLASSE;
  const val = id => [].concat(c[id] || []).filter(Boolean), haut = HAUT.includes(c.res), bas = BAS.includes(c.res);
  const permis = L => L.filter(t => (o.accord !== 'n' || !t.g) && (!t.t2 || o.periode > 1) && (!t.haut || haut) && (!t.bas || bas));
  let serre = false; const usage = o.usage || new Map(), prises = o.prises || new Set(), avant = new Set(enPhrases(o.avant).map(norme)), debutsAvant = new Set(enPhrases(o.avant).map(x => norme(x).split(' ').slice(0, 3).join(' ')));
  function pioche(L) { const P = permis(L); if (!P.length) return null; const min = Math.min(...P.map(t => usage.get(t.src) || 0)); const Q = P.filter(t => (usage.get(t.src) || 0) <= min + 2 + tour / 15); if (serre && Q.length > 1) { let x = null; for (let n = 0; n < 6; n++) { const y = Q[Math.floor(hasard() * Q.length)]; if (!x || courte(y.s) < courte(x.s)) x = y; } return x; } return Q[Math.floor(hasard() * Q.length)]; }
  function rendre(t, ch) {
    let s = tirer(t.s, hasard, serre); if (ch) s = s.replace(/\{CH1\}/g, maj(liste(ch))).replace(/\{deCH\}/g, listeDe(ch)).replace(/\{CH\}/g, liste(ch));
    return accorder(s.replace(/\{per\}/g, o.per || 'trimestre'), o.accord);
  }
  const vide = () => ({ ph: [], tpl: [], manque: [], pistes: [] });
  function essai(court) { serre = court;
    const R = vide(); const RELANCE = /effort|courag/i, suiteDe = bas => { const t = pioche(T.c_continuer.p.filter(x => RELANCE.test(x.s) === bas)) || pioche(T.c_continuer.p); if (t) { R.ph.push(propre(rendre(t))); R.tpl.push(t.src); } else R.manque.push('c_continuer'); }; const dire = (k, q, ch) => { const t = pioche(T[k][q]); if (!t) { R.manque.push(k); return false; } R.ph.push(propre(rendre(t, ch))); R.tpl.push(t.src); return true; };
    const neg = []; const note = k => { if (T[k].neg) neg.push(k); };
    let res = val(classe ? 'niv' : 'res')[0], tra = val('tra')[0], lien = null;
    if (!classe && res && tra) lien = LIENS.find(l => l.a.includes(res) && l.b.includes(tra));
    if (lien && permis(T[lien.id].p).length && hasard() < (court ? .85 : .55)) { dire(lien.id, 'p'); note(res); note(tra); res = tra = null; }
    if (res) { dire(res, 'p'); note(res); }
    val('evo').forEach(k => { dire(k, 'p'); note(k); });
    /* Travail, participation, attitude : réunis deux par deux quand c'est possible */
    const suite = [tra, ...val('par'), ...val('att'), ...val('amb')].filter(Boolean); suite.forEach(note);
    const bons = suite.filter(k => !T[k].neg), mauvais = suite.filter(k => T[k].neg);
    const L = [...bons, ...mauvais], gn = k => { const t = pioche(T[k].gn); if (!t) return null; R.tpl.push(t.src); return rendre(t); };
    while (L.length) {
      const a = L.shift(), b = L[0]; let fait = false;
      if (b && T[a].gn.length && T[b].gn.length && hasard() < (court ? .95 : .7)) {
        const x = gn(a), y = gn(b);
        if (x && y) { const contraste = !T[a].neg && T[b].neg, racineC = RACINES.some(r => norme(x).includes(r) && norme(y).includes(r)); if (!racineC) { R.ph.push(propre(x + (contraste ? ', mais ' : ' et ') + y + '.')); L.shift(); fait = true; } else R.tpl.splice(-2); }
      }
      if (!fait) dire(a, T[a].p.length && permis(T[a].p).length ? 'p' : 'gn');
    }
    const f = [...new Set(val('fort').map(dit))], r = [...new Set(val('rep').map(dit))].filter(x => !f.includes(x));
    if (f.length) dire('forts', 'p', f);
    if (r.length) dire('reprendre', 'p', r);
    const con = val('con'), suite2 = con.filter(k => k !== 'c_continuer' && k !== 'g_continuer'); suite2.forEach(k => dire(k, 'p'));
    /* La piste concrète : un chapitre à reprendre ou un conseil de travail la donne déjà pour les résultats ; le reste a la sienne. */
    const conCret = con.some(k => !['c_continuer', 'g_continuer', 'c_approfondir', 'c_confiance'].includes(k));
    let aPister = neg.filter(k => !(r.length && ['fragile', 'insuffisant', 'irregulier', 'baisse'].includes(k)) && !(conCret && ['fragile', 'insuffisant', 'irregulier', 'baisse', 'discrete', 'inegal', 'leger'].includes(k)));
    const poids = ['agite', 'nonrendu', 'leger', 'bavard', 'distrait', 'inegal', 'absent', 'insuffisant', 'fragile', 'irregulier', 'baisse', 'discrete'];
    aPister.sort((a, b) => poids.indexOf(a) - poids.indexOf(b)); if (!classe && aPister.length > 1) aPister = aPister.filter(k => k !== 'baisse' && k !== 'fragile' && k !== 'irregulier' || !aPister.some(x => ['leger', 'inegal', 'nonrendu'].includes(x)));
    R.sans = aPister.slice(court ? 1 : 3); aPister.slice(0, court ? 1 : 3).forEach(k => { const n = R.ph.length; if (dire(k, 'piste')) R.pistes.push(R.ph[n]); });
    /* Conseil « Continuer » : toujours en dernier, et sans félicitations quand un constat est négatif */
    if (suite2.length < con.length) { if (classe) dire('g_continuer', 'p'); else suiteDe(!!(neg.length || r.length)); }
    const total = R.ph.join(' ').length;
    if (!classe && !neg.length && !con.length && R.ph.length && !r.length && (HAUT.includes(c.res) || c.evo === 'progresse') && total + 45 < o.limite && hasard() < .6) suiteDe(false);
    return R;
  }
  function cout(R) {
    const texte = R.ph.join(' '), n = texte.length; let v = 0;
    v += (R.sans || []).length * 60; if (n > o.limite) v += 2000 + (n - o.limite) * 10;
    R.ph.forEach((p, i) => { const N = norme(p), D = N.split(' ').slice(0, 3).join(' '); if (prises.has(N)) v += 6000; if (avant.has(N)) v += 700; if (debutsAvant.has(D)) v += 60; if (i && N.split(' ')[0] === norme(R.ph[i - 1]).split(' ')[0]) v += 40; });
    R.tpl.forEach(t => v += (usage.get(t) || 0) * 9);
    const parPhrase = R.ph.map(norme); RACINES.forEach(r => { const k = parPhrase.filter(p => p.includes(r)).length, tot = parPhrase.join(' ').split(r).length - 1; if (k > 1) v += (k - 1) * 45; if (tot > k) v += (tot - k) * 30; });
    v += (R.ph.join(' ').split(' :').length + R.ph.join(' ').split('\u00a0:').length - 2 > 1 ? 30 : 0); v += R.ph.filter(p => p.includes('\u00a0:')).length > 1 ? 35 : 0;
    const deuxieme = (R.ph[0] || '').split(' ').slice(0, 2).join(' '); v += (usage.get('#' + deuxieme) || 0) * 7;
    return v;
  }
  let m = null, mc = 1e9;
  for (let i = 0; i < (mc >= 2000 ? 420 : 160); i++) { tour = i; const R = essai(i > 40 && mc >= 2000 || i % 4 === 3), v = cout(R); if (v < mc) { m = R; mc = v; } if (mc < 5) break; }
  const texte = m.ph.join(' ');
  return { texte, phrases: m.ph, tpl: m.tpl, piste: m.pistes, sans: m.sans || [], manque: [...new Set(m.manque)], trop: texte.length > o.limite, double: m.ph.some(p => prises.has(norme(p))) };
}
const NEG = k => !!(BANQUE[k] && BANQUE[k].neg);
racine.APPREC = { BANQUE, LIENS, GROUPES, GROUPES_CLASSE, CHAP, HORS, dit, creer, composer, toutes, lireTournure, enPhrases, norme, lignes, NEG, cleDe, accorder, propre, deLe };
if (typeof module !== 'undefined') module.exports = racine.APPREC;
})(typeof window !== 'undefined' ? window : globalThis);

/* ══════════════════════════════ LA PAGE ══════════════════════════════ */
if (typeof document !== 'undefined') (() => {
'use strict';
const A = window.APPREC, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), nid = () => 'a' + Math.random().toString(36).slice(2, 10);
const anneeSco = () => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; };
const NEUF = () => ({ version: 1, classes: [], classe: '', annee: anneeSco(), periode: (m => m >= 7 ? 1 : m < 2 ? 2 : 3)(new Date().getMonth()), reglages: { limite: 300, rythme: 'trimestre', seuils: [16.5, 14.5, 12.5, 10, 8] }, infos: {}, genres: {}, fiches: {}, generales: {}, banque: {} });
let S = NEUF(), T = A.creer(), vue = 'un', eleve = '', rang = 0, pretes = false, souci = false, D;

/* ═══ Mémoire : IndexedDB, sur cet ordinateur seulement ═══ */
const BD = new Promise((ok, non) => { const r = indexedDB.open('mel_appreciations', 1); r.onupgradeneeded = () => r.result.createObjectStore('etat'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const lireBD = () => BD.then(b => new Promise((ok, non) => { const q = b.transaction('etat').objectStore('etat').get('tout'); q.onsuccess = () => ok(q.result); q.onerror = () => non(q.error); }));
function garder() {
  return BD.then(b => new Promise((ok, non) => { const t = b.transaction('etat', 'readwrite'); t.objectStore('etat').put(JSON.parse(JSON.stringify(S)), 'tout'); t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error); }))
    .catch(() => { if (!souci) { souci = true; dire('Ce navigateur refuse d’enregistrer (navigation privée ?). Copiez vos textes avant de fermer.', 6000); } });
}
let finDire; function dire(t, ms = 2200) { const z = $('#toast'); z.textContent = t; z.classList.add('vu'); clearTimeout(finDire); finDire = setTimeout(() => z.classList.remove('vu'), ms); }

/* ═══ Classes : celles de Mon espace, sinon celles collées ici ═══ */
const HOTE = window.MelCadre && window.MelCadre.listes ? window.MelCadre : null; let DEHORS = null;
const lesClasses = () => HOTE ? [...(DEHORS || []), ...S.classes.filter(c => !(DEHORS || []).some(d => A.norme(d.nom) === A.norme(c.nom)))] : S.classes;
const nomDe = e => (e.prenom ? e.prenom + ' ' : '') + (e.nom || '') || 'Élève sans nom';
const laClasse = () => lesClasses().find(c => c.id === S.classe), eleves = () => (laClasse() || { eleves: [] }).eleves, lEleve = () => eleves().find(e => e.id === eleve);
function recevoir(C, ouverte) {
  const avant = JSON.stringify(DEHORS); DEHORS = C && C.map(c => ({ id: c.id, nom: c.nom, eleves: c.eleves.map(e => ({ id: e.id, nom: e.nom || '', prenom: e.prenom || (e.nom ? '' : 'Élève ' + e.id) })) }));
  if (!pretes || !DEHORS || JSON.stringify(DEHORS) === avant) return;
  if (!laClasse()) { S.classe = DEHORS.some(c => c.id === ouverte) ? ouverte : lesClasses()[0]?.id || ''; eleve = ''; }
  if (!/^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || '') && !$('#boite').open) rendre(); else barre();
}

/* ═══ Fiches ═══ */
const cle = (id, p = S.periode) => S.annee + '|' + p + '|' + id, fiche = (id, p) => S.fiches[cle(id, p)], uneFiche = id => S.fiches[cle(id)] || (S.fiches[cle(id)] = { c: {}, texte: '', tpl: [], phrases: [] });
const infos = () => S.infos[S.classe] || (S.infos[S.classe] = {}), per = () => S.reglages.rythme, nomPer = p => (p === 1 ? '1er' : p + 'e') + ' ' + per(), genre = id => S.genres[id] || 'n';
function niveau() {
  const i = infos(); if (i.niv && window.niveaux[i.niv]) return i.niv; const n = A.norme(laClasse()?.nom || '');
  const m = /(?:^|\D)([3-6]) ?(?:e|eme|\d|[a-z]\b|$)/.exec(n); if (m) return m[1] + 'eme'; if (/^(2|seconde)/.test(n)) return '2nde'; if (/^(1|premiere)/.test(n)) return /spe/.test(n) ? '1erespe' : '1erestc'; return '4eme';
}
const chapNiveau = () => { const vus = new Set(); return window.niveaux[niveau()].chaps.filter(c => !A.HORS.test(c) && !vus.has(A.dit(c)) && vus.add(A.dit(c))); };
const chapitres = () => { const v = (infos().vus || {})[S.annee + '|' + S.periode], T = chapNiveau(); return v && v.length ? T.filter(c => v.includes(c)) : T; };
const constats = c => Object.values(c || {}).flat().filter(Boolean), plein = f => !!(f && f.texte && f.texte.trim());
function contexte(sauf) {
  const prises = new Set(), usage = new Map(); eleves().forEach(e => { if (e.id === sauf) return; const f = fiche(e.id); if (!plein(f)) return; const P = A.enPhrases(f.texte); P.forEach(p => prises.add(A.norme(p))); (f.tpl || []).forEach(t => usage.set(t, (usage.get(t) || 0) + 1)); const d = '#' + (P[0] || '').split(' ').slice(0, 2).join(' '); usage.set(d, (usage.get(d) || 0) + 1); });
  return { prises, usage };
}
function composer(id) {
  const f = uneFiche(id); if (!constats(f.c).length) { Object.assign(f, { texte: '', tpl: [], phrases: [], sans: [], manque: [], main: 0, copie: 0 }); return f; }
  const r = A.composer(f.c, { accord: genre(id), limite: S.reglages.limite, periode: S.periode, per: per(), banque: T, avant: [f.texte, S.periode > 1 ? fiche(id, S.periode - 1)?.texte : ''].join(' '), ...contexte(id) });
  Object.assign(f, { texte: r.texte, tpl: r.tpl, phrases: r.phrases, sans: r.sans, manque: r.manque, main: 0, copie: 0 }); return f;
}
/* La moyenne propose un constat, que le professeur garde ou change. */
function proposer(id) {
  const f = uneFiche(id), m = f.moy, av = S.periode > 1 ? fiche(id, S.periode - 1)?.moy : null; f.auto = f.auto || {};
  if (!f.c.res || f.auto.res) { if (m == null) delete f.c.res; else { const k = ['excellent', 'tresbon', 'bon', 'correct', 'fragile'][S.reglages.seuils.findIndex(s => m >= s)] || 'insuffisant'; f.c.res = k; f.auto.res = 1; } }
  if (!f.c.evo || f.auto.evo) { delete f.c.evo; if (m != null && av != null && Math.abs(m - av) >= 1.5) { f.c.evo = m > av ? 'progresse' : 'baisse'; f.auto.evo = 1; } }
}
const doubles = (id, texte) => { const M = new Set(A.enPhrases(texte).map(A.norme)); if (!M.size) return null; return eleves().find(e => e.id !== id && plein(fiche(e.id)) && A.enPhrases(fiche(e.id).texte).some(p => M.has(A.norme(p)))) || null; };

/* ═══ Écran ═══ */
function barre() {
  const C = lesClasses(); $('#sClasse').innerHTML = C.map(c => `<option value="${esc(c.id)}">${esc(c.nom)}</option>`).join('') || '<option>Aucune classe</option>'; $('#sClasse').value = S.classe; $('#sClasse').disabled = !C.length;
  $('#sPer').innerHTML = Array.from({ length: per() === 'semestre' ? 2 : 3 }, (_, i) => `<option value="${i + 1}">${maj(nomPer(i + 1))}</option>`).join(''); $('#sPer').value = S.periode;
  $$('[data-vue]').forEach(b => b.setAttribute('aria-selected', b.dataset.vue === vue)); $('#bClasses').hidden = !!HOTE && !S.classes.length; ['#bMoy', '#bChap'].forEach(x => $(x).hidden = !laClasse());
}
const maj = s => s[0].toUpperCase() + s.slice(1), virg = m => String(Math.round(m * 100) / 100).replace('.', ',');
function rendre() {
  barre(); const V = $('#vue');
  if (HOTE && !DEHORS) { V.innerHTML = '<section class="vide"><p>Chargement de vos classes…</p></section>'; return; }
  if (!laClasse()) { V.innerHTML = HOTE ? '<section class="vide"><h2>Aucune classe pour le moment</h2><p>Créez-la dans l’onglet Élèves : elle apparaîtra ici toute seule.</p></section>' : '<section class="vide"><h2>Une classe, puis un élève après l’autre</h2><p>Vous touchez quelques constats, l’appréciation s’écrit, vous la retouchez si besoin. Entrée la copie et passe à l’élève suivant.</p><p>Les noms et les textes restent sur cet ordinateur.</p><button class="btn" data-a="nouvelle">Ajouter une classe</button></section>'; return; }
  if (!eleves().length) { V.innerHTML = '<section class="vide"><h2>Cette classe n’a pas encore d’élève</h2></section>'; return; }
  if (!lEleve()) eleve = (eleves().find(e => !fiche(e.id)?.copie) || eleves()[0]).id;
  if (vue === 'tous') V.innerHTML = vueTous(); else if (vue === 'gen') V.innerHTML = vueGen(); else { const L = $('.liste'), y = L ? L.scrollTop : 0; V.innerHTML = vueUn(); const N = $('.liste'); if (N) { N.scrollTop = y; const a = $('[aria-current=true]', N), p = N.getBoundingClientRect(), q = a && a.getBoundingClientRect(); if (q && q.height && (q.top < p.top || q.bottom > p.bottom)) N.scrollTop += q.top - p.top - p.height / 2; } }
}
const GU = A.GROUPES.filter(g => g.id !== 'rep').map(g => g.id === 'fort' ? { id: 'chap', nom: 'Chapitres', chap: 1, multi: 3 } : g);
const nomCourt = x => maj(A.dit(x).replace(/^(les |le |la |l’)/, '').replace(/ et (les |le |la )/, ' et '));
const LETTRES = '123456789abcdeghijklopqrstuwxyz';
function groupes(G, c, auto, chap) {
  return G.map((g, i) => {
    const f = c.fort || [], r = c.rep || [], v = g.chap ? [...f, ...r] : [].concat(c[g.id] || []), O = g.chap ? [...new Set([...chap, ...v])].map(x => [x, nomCourt(x)]) : g.o, prop = k => auto && auto[g.id] && v.includes(k);
    return `<div class="groupe${i === rang ? ' ici' : ''}" data-g="${i}"><h3 id="g${i}">${g.nom}${g.chap ? '<small>une fois : réussi<br>deux fois : à reprendre</small>' : g.multi ? `<small>${g.multi === 2 ? 'deux' : 'trois'} au plus</small>` : ''}</h3><div class="puces" role="group" aria-labelledby="g${i}">${O.map(([k, n], j) => `<button type="button" class="puce${A.NEG(k) || r.includes(k) ? ' neg' : ''}${prop(k) ? ' auto' : ''}" data-k="${esc(k)}" aria-pressed="${v.includes(k)}"${prop(k) ? ' title="Proposé d’après la moyenne"' : ''}><kbd aria-hidden="true">${(LETTRES[j] || '').toUpperCase()}</kbd><span>${esc(n)}${g.chap && v.includes(k) ? `<small>${r.includes(k) ? 'à reprendre' : 'réussi'}</small>` : ''}</span></button>`).join('')}</div></div>`;
  }).join('');
}
function compteur(t) { const n = t.length, L = S.reglages.limite; return `<span class="compte${n > L ? ' trop' : ''}">${n} / ${L}</span>`; }
function mots(f, id) {
  const M = [], n = (f.texte || '').length, L = S.reglages.limite, NOM = k => { for (const g of [...A.GROUPES, ...A.GROUPES_CLASSE]) { const o = (g.o || []).find(x => x[0] === k); if (o) return g.nom.toLowerCase() + ' «\u00a0' + o[1].toLowerCase() + '\u00a0»'; } return { forts: 'les points forts', reprendre: 'les points à reprendre' }[k] || k; };
  if (n > L) M.push(`Trop long de ${n - L} caractère${n - L > 1 ? 's' : ''} : retirez un constat ou raccourcissez le texte.`);
  if (f.sans && f.sans.length && !f.main) M.push(`Pas assez de place pour un conseil sur : ${f.sans.map(NOM).join(', ')}.`);
  if (f.manque && f.manque.length) M.push(`Aucune tournure ne convient pour : ${f.manque.map(NOM).join(', ')}. Ajoutez-en une dans « Mes tournures ».`);
  const d = id && doubles(id, f.texte || ''); if (d) M.push(`Une phrase est déjà dans l’appréciation de ${esc(nomDe(d))}.`);
  if (f.main && f.perime) M.push('Vos retouches sont gardées. <button type="button" class="lien" data-a="autre">Recomposer avec les constats</button>');
  if (f.ancien && !f.main) M.push('<button type="button" class="lien" data-a="ancien">Reprendre mon texte retouché</button>');
  return M.map(m => `<p class="mot">${m}</p>`).join('');
}
function vueUn() {
  const e = lEleve(), f = fiche(e.id) || { c: {}, texte: '' }, L = eleves(), av = S.periode > 1 && fiche(e.id, S.periode - 1), n = L.filter(x => fiche(x.id)?.copie).length;
  const etat = x => { const y = fiche(x.id); return y?.copie ? 'copie' : plein(y) ? 'pret' : ''; }, dit = { copie: 'copiée', pret: 'prête', '': 'à écrire' };
  return `<div class="un"><nav class="col" aria-label="Élèves"><p class="avance">${n} copiée${n > 1 ? 's' : ''} sur ${L.length}</p><div class="liste">${L.map(x => `<button type="button" class="eleve" data-e="${esc(x.id)}" aria-current="${x.id === e.id}"><span class="pt ${etat(x)}"></span><span>${esc(nomDe(x))}<span class="sr">, ${dit[etat(x)]}</span></span>${fiche(x.id)?.moy != null ? `<i>${virg(fiche(x.id).moy)}</i>` : ''}</button>`).join('')}</div></nav>
  <section><div class="mobile"><label class="sr" for="sEleve">Élève</label><select id="sEleve">${L.map(x => `<option value="${esc(x.id)}"${x.id === e.id ? ' selected' : ''}>${esc(nomDe(x))}${etat(x) ? ' (' + dit[etat(x)] + ')' : ''}</option>`).join('')}</select></div>
  <div class="tete"><h2>${esc(nomDe(e))}</h2><div class="accord" role="group" aria-label="Accord">${[['n', 'Neutre'], ['f', 'Elle'], ['m', 'Il']].map(([k, t]) => `<button type="button" data-accord="${k}" aria-pressed="${genre(e.id) === k}">${t}</button>`).join('')}</div><label class="moy">Moyenne <input id="moy" inputmode="decimal" autocomplete="off" value="${f.moy != null ? virg(f.moy) : ''}"></label><div class="pas"><button type="button" class="btn clair" data-a="prec" aria-label="Élève précédent">‹</button><button type="button" class="btn clair" data-a="suiv" aria-label="Élève suivant">›</button></div></div>
  ${groupes(GU, f.c, f.auto, chapitres())}
  <p class="rappel-t"><span><kbd>1</kbd> à <kbd>9</kbd> choisir</span><span><kbd>↑</kbd> <kbd>↓</kbd> changer de ligne</span><span><kbd>Espace</kbd> autre version</span><span><kbd>/</kbd> retoucher le texte</span><span><kbd>Entrée</kbd> copier et passer au suivant</span><span><kbd>←</kbd> <kbd>→</kbd> changer d’élève</span></p></section>
  <aside class="feuille"><h3>Appréciation <span id="cpt">${compteur(f.texte || '')}</span></h3><label class="sr" for="txt">Texte de l’appréciation</label><textarea id="txt" spellcheck="true" placeholder="Choisissez un premier constat : l’appréciation s’écrit ici.">${esc(f.texte)}</textarea><div class="jauge${(f.texte || '').length > S.reglages.limite ? ' trop' : ''}"><i style="width:${Math.min(100, (f.texte || '').length / S.reglages.limite * 100)}%"></i></div>
  <div class="act"><button type="button" class="btn grand" data-a="copier" ${plein(f) ? '' : 'disabled'}>Copier et passer au suivant</button><button type="button" class="btn clair" data-a="autre" ${constats(f.c).length ? '' : 'disabled'}>Autre version</button><button type="button" class="btn clair" data-a="retenir" ${f.main ? '' : 'disabled'}>Garder ma tournure</button></div><div id="mots">${mots(f, e.id)}</div>
  ${plein(av) ? `<div class="avant"><b>Au ${nomPer(S.periode - 1)}${av.moy != null ? ' (' + virg(av.moy) + ')' : ''}</b>${esc(av.texte)}</div>` : ''}</aside><div class="bas"><button type="button" class="apercu" data-a="voir">${f.texte ? esc(f.texte) : 'Choisissez un premier constat.'}</button><button type="button" class="btn grand" data-a="copier" ${plein(f) ? '' : 'disabled'}>Copier et passer au suivant</button></div></div>`;
}
function vueTous() {
  const L = eleves(), n = L.filter(e => plein(fiche(e.id))).length;
  return `<div class="outils"><p>${esc(laClasse().nom)}, ${nomPer(S.periode)} : ${n} appréciation${n > 1 ? 's' : ''} sur ${L.length}</p><button type="button" class="btn clair" data-a="tout" ${n ? '' : 'disabled'}>Tout copier pour un tableur</button><button type="button" class="btn clair" data-a="csv" ${n ? '' : 'disabled'}>Fichier CSV</button><button type="button" class="btn clair" data-a="texte" ${n ? '' : 'disabled'}>Fichier texte</button></div>
  <div class="table">${L.map(e => { const f = fiche(e.id) || { texte: '' }; return `<div class="rang" data-r="${esc(e.id)}"><div><b>${esc(nomDe(e))}</b>${f.moy != null ? `<small>Moyenne : ${virg(f.moy)}</small>` : ''}<button type="button" class="lien" data-ouvre="${esc(e.id)}">Constats</button></div><textarea aria-label="Appréciation de ${esc(nomDe(e))}" placeholder="Pas encore écrite">${esc(f.texte)}</textarea><div class="fin"><span class="cpt">${compteur(f.texte || '')}</span><button type="button" class="btn clair" data-copie="${esc(e.id)}">Copier</button><span class="copiee">${f.copie ? 'Copiée' : ''}</span></div></div>`; }).join('')}</div>`;
}
const laGen = () => S.generales[cle(S.classe)] || (S.generales[cle(S.classe)] = { c: {}, texte: '' });
function vueGen() {
  const g = laGen(), M = eleves().map(e => fiche(e.id)?.moy).filter(x => x != null).sort((a, b) => a - b), k = eleves().map(e => fiche(e.id)?.c.evo), h = M.length >> 1;
  const ch = M.length ? [[virg(Math.round(M.reduce((a, b) => a + b, 0) / M.length * 10) / 10), 'moyenne de la classe'], [virg(M.length % 2 ? M[h] : (M[h - 1] + M[h]) / 2), 'médiane'], [virg(M[0]) + ' à ' + virg(M[M.length - 1]), 'de la plus basse à la plus haute'], [k.filter(x => x === 'progresse').length, 'en progrès']] : [];
  return `<div class="gen"><section><div class="tete"><h2>${esc(laClasse().nom)}, ${nomPer(S.periode)}</h2></div>${ch.length ? `<div class="chiffres">${ch.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>` : ''}${groupes(A.GROUPES_CLASSE, g.c)}</section>
  <aside class="feuille"><h3>Appréciation de la classe <span id="cpt">${compteur(g.texte)}</span></h3><textarea id="txt" aria-label="Appréciation de la classe" placeholder="Choisissez un premier constat : le texte s’écrit ici.">${esc(g.texte)}</textarea><div class="act"><button type="button" class="btn grand" data-a="copier" ${g.texte ? '' : 'disabled'}>Copier</button><button type="button" class="btn clair" data-a="autre" ${constats(g.c).length ? '' : 'disabled'}>Autre version</button></div><div id="mots">${mots(g)}</div></aside></div>`;
}

/* ═══ Gestes ═══ */
function composerGen() { const g = laGen(); if (!constats(g.c).length) { g.texte = ''; g.main = 0; return; } const r = A.composer(g.c, { accord: 'n', limite: S.reglages.limite, periode: S.periode, per: per(), banque: T, avant: [g.texte, S.periode > 1 ? S.generales[cle(S.classe, S.periode - 1)]?.texte : ''].join(' ') }, A.GROUPES_CLASSE); Object.assign(g, { texte: r.texte, sans: r.sans, manque: r.manque, main: 0 }); }
function choisir(gi, k) {
  const gen = vue === 'gen', L = gen ? A.GROUPES_CLASSE : GU, G = L[gi], f = gen ? laGen() : uneFiche(eleve); if (f.auto) delete f.auto[G.id];
  if (G.chap) {      // rien → réussi → à reprendre → rien
    const F = f.c.fort || [], R = f.c.rep || [], etat = F.includes(k) ? 1 : R.includes(k) ? 2 : 0;
    const pose = (q, V) => { if (V.length) f.c[q] = V.slice(-3); else delete f.c[q]; };
    pose('fort', etat === 0 ? [...F, k] : F.filter(x => x !== k)); pose('rep', etat === 1 ? [...R, k] : R.filter(x => x !== k));
  } else {
    const v = [].concat(f.c[G.id] || []); if (v.includes(k)) v.splice(v.indexOf(k), 1); else { v.push(k); while (v.length > (G.multi || 1)) v.shift(); }
    if (!v.length) delete f.c[G.id]; else f.c[G.id] = G.multi ? v : v[0];
    if (!G.multi && v.length && gi < L.length - 1) gi++;
  }
  rang = gi;
  if (f.main && f.texte.trim()) f.perime = 1; else if (gen) composerGen(); else composer(eleve);
  garder(); rendre();
}
function autre() { const f = vue === 'gen' ? laGen() : uneFiche(eleve); if (!constats(f.c).length) return; if (f.main && f.texte.trim()) f.ancien = f.texte; f.perime = 0; if (vue === 'gen') composerGen(); else composer(eleve); garder(); rendre(); }
async function presse(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const z = document.createElement('textarea'); z.value = t; z.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} z.remove(); return ok; } }
function allerA(id) { eleve = id; rang = 0; rendre(); const c = document.activeElement; if (c && c !== document.body) c.blur(); }
function pas(n) { const L = eleves(), i = L.findIndex(e => e.id === eleve) + n; if (i < 0 || i >= L.length) { dire(n > 0 ? 'C’était le dernier élève de la liste.' : 'C’est le premier élève de la liste.'); return; } allerA(L[i].id); if (innerWidth <= 860) scrollTo(0, 0); }
async function copier() {
  if (vue === 'gen') { if (laGen().texte.trim() && await presse(laGen().texte.trim())) dire('Copié'); return; }
  const f = fiche(eleve); if (!plein(f)) { pas(1); return; } const nom = nomDe(lEleve()), id = eleve;
  if (!await presse(f.texte.trim())) { dire('Le navigateur refuse la copie : sélectionnez le texte et faites Ctrl + C.', 5000); return; }
  f.copie = 1; delete f.ancien; garder(); dire(nom + ' : copié'); if (eleve === id) { if (eleves()[eleves().length - 1].id === id) { rendre(); dire(nom + ' : copié. C’était le dernier élève.', 3500); } else pas(1); }
}
function ecrit(t, f, boite, id) { f.texte = t; f.main = 1; f.copie = 0; f.sans = []; f.manque = []; const c = $('#cpt', boite) || $('.cpt', boite); if (c) c.innerHTML = compteur(t); const m = $('#mots', boite); if (m) m.innerHTML = mots(f, id); clearTimeout(ecrit.t); ecrit.t = setTimeout(garder, 250); }

document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || b.closest('dialog')) return; const d = b.dataset;
  souris = ev.detail > 0; if (souris) b.blur();
  if (d.k != null) return choisir(+b.closest('.groupe').dataset.g, d.k); if (d.e) return allerA(d.e); if (d.vue) { vue = d.vue; rang = 0; rendre(); scrollTo(0, 0); return; }
  if (d.ouvre) { vue = 'un'; allerA(d.ouvre); scrollTo(0, 0); return; }
  if (d.accord) { S.genres[eleve] = d.accord; const f = fiche(eleve); if (f && !f.main && constats(f.c).length) composer(eleve); garder(); rendre(); return; }
  if (d.copie) { const f = fiche(d.copie); if (plein(f)) presse(f.texte.trim()).then(ok => { if (ok) { f.copie = 1; garder(); $('.copiee', b.parentElement).textContent = 'Copiée'; dire('Copié'); } }); return; }
  ({ prec: () => pas(-1), suiv: () => pas(1), autre, copier, voir: () => { $('.feuille').scrollIntoView({ block: 'start' }); $('#txt').focus({ preventScroll: true }); }, nouvelle: () => dlgClasse(), retenir: dlgRetenir, ancien: () => { const f = vue === 'gen' ? laGen() : fiche(eleve); f.texte = f.ancien; f.main = 1; delete f.ancien; garder(); rendre(); }, tout: () => presse(lignesExport().map(l => l.join('\t')).join('\n')).then(ok => ok && dire('Copié : collez dans votre tableur')), csv: () => fichier('appreciations.csv', '\uFEFF' + lignesExport().map(l => l.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\r\n'), 'text/csv'), texte: () => fichier('appreciations.txt', '\uFEFF' + eleves().filter(e => plein(fiche(e.id))).map(e => nomDe(e) + '\r\n' + fiche(e.id).texte.trim()).join('\r\n\r\n') + (laGen().texte ? '\r\n\r\nClasse\r\n' + laGen().texte : ''), 'text/plain') }[d.a] || (() => {}))();
});
const lignesExport = () => [['Nom', 'Prénom', 'Moyenne', 'Appréciation'], ...eleves().map(e => { const f = fiche(e.id) || {}; return [e.nom, e.prenom, f.moy != null ? virg(f.moy) : '', (f.texte || '').replace(/\s+/g, ' ').trim()]; })];
function fichier(nom, t, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: type + ';charset=utf-8' })); a.download = (laClasse() ? laClasse().nom.replace(/[^\wÀ-ÿ-]+/g, '-') + '-' : '') + nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
document.addEventListener('input', ev => {
  const t = ev.target; if (t.id === 'txt') { const f = vue === 'gen' ? laGen() : uneFiche(eleve); ecrit(t.value, f, $('.feuille'), vue === 'gen' ? null : eleve); const j = $('.jauge'); if (j) { j.classList.toggle('trop', t.value.length > S.reglages.limite); j.firstChild.style.width = Math.min(100, t.value.length / S.reglages.limite * 100) + '%'; } const r = $('[data-a=retenir]'), p = $('.apercu'); $$('[data-a=copier]').forEach(c => { c.disabled = !t.value.trim(); }); if (p) p.textContent = t.value; if (r) r.disabled = false; }
  else if (t.closest('.rang')) { const r = t.closest('.rang'); ecrit(t.value, uneFiche(r.dataset.r), r, r.dataset.r); $('.copiee', r).textContent = ''; }
});
document.addEventListener('change', ev => {
  const t = ev.target; if (t.id === 'sEleve') allerA(t.value);
  else if (t.id === 'moy') { const v = nombre(t.value), f = uneFiche(eleve); if (t.value.trim() && v == null) { dire('Une moyenne entre 0 et 20'); t.value = f.moy != null ? virg(f.moy) : ''; return; } if (v == null) delete f.moy; else f.moy = v; proposer(eleve); if (!f.main) composer(eleve); else f.perime = 1; garder(); setTimeout(rendre); }
});
const nombre = t => { const m = /^\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:\/\s*20)?\s*$/.exec(t); const v = m ? +m[1].replace(',', '.') : null; return v != null && v <= 20 ? v : null; };
document.addEventListener('keydown', ev => {
  if ($('#boite').open || ev.altKey || ev.metaKey || vue === 'tous' || !laClasse()) return; const a = document.activeElement, tag = a ? a.tagName : '';
  if (tag === 'TEXTAREA') { if (ev.key === 'Escape') { a.blur(); ev.preventDefault(); } else if (ev.ctrlKey && ev.key === 'Enter') { ev.preventDefault(); a.blur(); copier(); } return; }
  if (tag === 'INPUT') { if (ev.key === 'Enter' || ev.key === 'Escape') { a.blur(); ev.preventDefault(); } return; }
  if (tag === 'SELECT' || ev.ctrlKey) return; if (/^(BUTTON|A|SUMMARY)$/.test(tag) && (ev.key === 'Enter' || ev.key === ' ')) return;
  const G = $$('.groupe'), agir = f => { ev.preventDefault(); f(); }; if (!G.length) return;
  const ligne = n => { rang = Math.max(0, Math.min(G.length - 1, rang + n)); G.forEach((g, i) => g.classList.toggle('ici', i === rang)); G[rang].scrollIntoView({ block: 'nearest' }); };
  if (ev.key === 'Enter') return agir(copier); if (ev.key === ' ') return agir(autre); if (ev.key === 'ArrowDown') return agir(() => ligne(1)); if (ev.key === 'ArrowUp') return agir(() => ligne(-1));
  if (vue === 'un' && ev.key === 'ArrowLeft') return agir(() => pas(-1)); if (vue === 'un' && ev.key === 'ArrowRight') return agir(() => pas(1));
  if (ev.key === '/' || ev.code === 'NumpadDivide') return agir(() => { const t = $('#txt'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); });
  /* Les chiffres du haut d'un clavier français arrivent sans la touche Majuscule : on lit la touche, pas le caractère. */
  const c = /^(?:Digit|Numpad)([1-9])$/.exec(ev.code), i = c ? +c[1] - 1 : ev.key.length === 1 ? LETTRES.indexOf(ev.key.toLowerCase()) : -1; if (i < 0 || (!c && i < 9)) return;
  const b = $$('.puce', G[rang])[i]; if (b) agir(() => choisir(rang, b.dataset.k));
});
$('#sClasse').onchange = e => { S.classe = e.target.value; eleve = ''; rang = 0; garder(); rendre(); e.target.blur(); };
$('#sPer').onchange = e => { S.periode = +e.target.value; eleve = ''; rang = 0; garder(); rendre(); e.target.blur(); };

/* ═══ Boîtes ═══ */
let souris = true; D = $('#boite');
/* Ouverte à la souris, une boîte fermée ne doit pas rendre le focus à son bouton : Entrée la rouvrirait au lieu de copier. */
D.addEventListener('close', () => { if (souris && document.activeElement) document.activeElement.blur(); });
function ouvrir(h) { D.innerHTML = h; $$('[data-ferme]', D).forEach(b => b.onclick = () => D.close()); if (!D.open) D.showModal(); D.scrollTop = 0; }
const FERME = '<button type="button" class="btn clair" data-ferme>Fermer</button>', ANNULE = '<button type="button" class="btn clair" data-ferme>Annuler</button>';
$('#bClasses').onclick = () => { ouvrir(`<h2>Mes classes</h2>${S.classes.map(c => `<div class="item"><span><b>${esc(c.nom)}</b>, ${c.eleves.length} élèves</span><button type="button" class="btn clair" data-m="${c.id}">Modifier</button></div>`).join('') || '<p>Aucune classe ajoutée ici.</p>'}<div class="pied">${FERME}<button type="button" class="btn" id="nv">Ajouter une classe</button></div>`); $('#nv').onclick = () => dlgClasse(); $$('[data-m]', D).forEach(b => b.onclick = () => dlgClasse(S.classes.find(c => c.id === b.dataset.m))); };
function dlgClasse(c) {
  ouvrir(`<h2>${c ? 'Modifier la classe' : 'Ajouter une classe'}</h2><p class="muet">Ouverte depuis Mon espace, cette page prend toute seule vos classes et vos élèves.</p><label class="l" for="cn">Nom de la classe</label><input type="text" id="cn" maxlength="40" placeholder="4e B" value="${esc(c?.nom)}"><label class="l" for="ce">Les élèves, un par ligne : nom, tabulation ou point-virgule, prénom</label><textarea id="ce" placeholder="DUPONT ; Camille">${esc((c?.eleves || []).map(e => e.nom + (e.prenom ? ' ; ' + e.prenom : '')).join('\n'))}</textarea><p style="margin-top:8px"><button type="button" class="lien" id="cf">Lire un fichier CSV</button><input type="file" id="cff" accept=".csv,.txt,.tsv" hidden></p><p class="err" id="cx"></p><div class="pied">${c ? '<button type="button" class="btn danger g" id="cs">Supprimer</button>' : ''}${ANNULE}<button type="button" class="btn" id="co">Enregistrer</button></div>`);
  $('#cf').onclick = () => $('#cff').click(); $('#cff').onchange = async e => { try { const L = LISTES_CSV.lignes(await LISTES_CSV.lire(e.target.files[0])); if (!L.length) throw new Error(LISTES_CSV.VIDE(e.target.files[0].name)); $('#ce').value = L.map(x => x.entier || x.n + ' ; ' + x.p).join('\n'); if (!$('#cn').value && L[0].classe) $('#cn').value = L[0].classe; } catch (x) { $('#cx').textContent = x.message; } };
  $('#co').onclick = () => {
    const nom = $('#cn').value.trim(), libres = [...(c?.eleves || [])], E = $('#ce').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [n, p] = l.split(/\s*[;\t]\s*/), k = A.norme(l), i = libres.findIndex(e => A.norme(e.nom + ' ' + e.prenom) === k); return { id: i < 0 ? nid() : libres.splice(i, 1)[0].id, nom: (n || '').slice(0, 60), prenom: (p || '').slice(0, 60) }; });
    if (!nom || !E.length) { $('#cx').textContent = 'Il faut un nom de classe et au moins un élève.'; return; }
    if (c) { c.nom = nom; c.eleves = E; } else { c = { id: nid(), nom, eleves: E }; S.classes.push(c); } S.classe = c.id; eleve = ''; garder(); D.close(); rendre();
  };
  if (c) $('#cs').onclick = () => { if (!confirm(`Supprimer la classe ${c.nom} et ses appréciations ?`)) return; const I = new Set([...c.eleves.map(e => e.id), c.id]); ['fiches', 'generales'].forEach(q => Object.keys(S[q]).forEach(k => I.has(k.split('|')[2]) && delete S[q][k])); c.eleves.forEach(e => delete S.genres[e.id]); delete S.infos[c.id]; S.classes = S.classes.filter(x => x !== c); S.classe = lesClasses()[0]?.id || ''; eleve = ''; garder(); D.close(); rendre(); };
}
/* Moyennes collées depuis Pronote ou un tableur */
function lireMoyennes(texte) {
  const L = texte.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter(l => l.trim()), E = eleves(), R = new Map(), non = []; let col = -1;
  const cases = l => l.split(/\t|;/).map(x => x.replace(/^\s*"|"\s*$/g, '').trim());
  if (L.length && !L.some(l => /[a-zà-ÿ]/i.test(l)) && L.length === E.length) { L.forEach((l, i) => { const v = nombre(l); if (v != null) R.set(E[i].id, v); }); return { R, non, ordre: true }; }
  L.forEach((l, i) => {
    const C = cases(l); if (!i) { col = C.findIndex(x => /^moy/i.test(A.norme(x))); if (col >= 0 || C.every(x => nombre(x) == null) && C.some(x => /nom|eleve/.test(A.norme(x)))) return; }
    let v = col >= 0 ? nombre(C[col] || '') : null; if (col < 0) { for (let k = C.length - 1; k > 0 && v == null; k--) v = nombre(C[k]); if (v == null) { const m = /\s(\d{1,2}(?:[.,]\d{1,2})?)(?:\s*\/\s*20)?\s*$/.exec(l); if (m) v = nombre(m[1]); } }
    const mots = ' ' + A.norme(l) + ' ', T = E.filter(e => { const n = A.norme(e.nom), p = A.norme(e.prenom); return (n || p) && (!n || mots.includes(' ' + n + ' ')) && (!p || mots.includes(' ' + p + ' ')); });
    if (T.length > 1) T.sort((a, b) => nomDe(b).length - nomDe(a).length); if (T.length && (T.length === 1 || nomDe(T[0]).length > nomDe(T[1]).length) && v != null) R.set(T[0].id, v); else non.push(l.trim());
  });
  return { R, non };
}
$('#bMoy').onclick = () => {
  ouvrir(`<h2>Moyennes de la classe</h2><p>Copiez les colonnes « élève » et « moyenne » dans Pronote ou dans un tableur, puis collez-les ici. Chaque moyenne propose un constat, que vous pouvez changer.</p><label class="l" for="mt">Moyennes du ${nomPer(S.periode)}</label><textarea id="mt" placeholder="DUPONT Camille ; 13,5"></textarea><p style="margin-top:6px"><button type="button" class="lien" id="mf">Lire un fichier CSV</button><input type="file" id="mff" accept=".csv,.txt,.tsv" hidden></p><div id="mr"></div><div class="pied">${ANNULE}<button type="button" class="btn" id="mo" disabled>Utiliser ces moyennes</button></div>`);
  let r = null; const voir = () => { r = $('#mt').value.trim() ? lireMoyennes($('#mt').value) : null; $('#mo').disabled = !r || !r.R.size; $('#mr').innerHTML = !r ? '' : `<p><b>${r.R.size} moyenne${r.R.size > 1 ? 's' : ''} reconnue${r.R.size > 1 ? 's' : ''}</b> sur ${eleves().length} élèves${r.ordre ? ', dans l’ordre de la liste' : ''}.</p>${r.non.length ? `<p class="err">Lignes non reconnues :</p><p class="muet">${r.non.slice(0, 8).map(esc).join('<br>')}${r.non.length > 8 ? '<br>…' : ''}</p>` : ''}`; };
  $('#mt').oninput = voir; $('#mf').onclick = () => $('#mff').click(); $('#mff').onchange = async e => { try { $('#mt').value = await LISTES_CSV.lire(e.target.files[0]); voir(); } catch (x) { $('#mr').innerHTML = `<p class="err">${esc(x.message)}</p>`; } };
  $('#mo').onclick = () => { r.R.forEach((v, id) => { const f = uneFiche(id); f.moy = v; proposer(id); if (!f.main) composer(id); else f.perime = 1; }); garder(); D.close(); rendre(); dire(r.R.size + ' moyennes enregistrées'); };
};
$('#bChap').onclick = () => {
  const i = infos(), k = S.annee + '|' + S.periode, v = (i.vus || {})[k] || [];
  ouvrir(`<h2>Chapitres vus au ${nomPer(S.periode)}</h2><p class="muet">Seuls les chapitres cochés seront proposés. Sans aucune coche, tous le sont.</p><label class="l" for="hn">Niveau de la classe</label><select id="hn">${Object.keys(window.niveaux).map(n => `<option value="${n}"${n === niveau() ? ' selected' : ''}>${esc(window.niveaux[n].title || window.niveaux[n].label.split(' — ')[0])}</option>`).join('')}</select><div class="coches" id="hc" style="margin-top:12px"></div><div class="pied">${ANNULE}<button type="button" class="btn" id="ho">Enregistrer</button></div>`);
  const liste = () => { const g = i.niv; i.niv = $('#hn').value; $('#hc').innerHTML = chapNiveau().map(c => `<label><input type="checkbox" value="${esc(c)}"${v.includes(c) ? ' checked' : ''}>${esc(maj(A.dit(c)))}</label>`).join(''); if (g) i.niv = g; else delete i.niv; }; liste(); $('#hn').onchange = liste;
  $('#ho').onclick = () => { i.niv = $('#hn').value; i.vus = i.vus || {}; i.vus[k] = $$('input:checked', $('#hc')).map(x => x.value); garder(); D.close(); rendre(); };
};
/* Mes tournures */
const NOMS_K = (() => { const o = []; A.GROUPES.forEach(g => (g.o || []).forEach(x => o.push([x[0], g.nom + ' : ' + x[1].toLowerCase()]))); o.push(['forts', 'Points forts'], ['reprendre', 'Points à reprendre']); A.LIENS.forEach(l => { const n = k => (A.GROUPES.flatMap(g => g.o || []).find(x => x[0] === k) || [])[1].toLowerCase(); o.push([l.id, 'Ensemble : résultats ' + l.a.map(n).join(' ou ') + ', travail ' + l.b.map(n).join(' ou ')]); }); A.GROUPES_CLASSE.forEach(g => g.o.forEach(x => o.push([x[0], 'Classe, ' + g.nom.toLowerCase() + ' : ' + x[1].toLowerCase()]))); return o; })();
function dlgBanque(k = NOMS_K[0][0], message = '') {
  const src = A.cleDe(A.BANQUE, k), QS = [['p', 'Phrases, une par ligne'], ['gn', 'Groupes courts, réunis deux par deux (« un travail régulier »)'], ['piste', 'Conseils qui suivent ce constat']].filter(q => src[q[0]] != null), val = q => S.banque[k]?.[q] ?? src[q].trim();
  ouvrir(`<h2>Mes tournures</h2><p class="muet"><b>(a / b)</b> : au choix. <b>[il|elle]</b> : accord. <b>{per}</b> : ${per()}. ${k === 'forts' || k === 'reprendre' ? '<b>{CH}</b> : les chapitres, <b>{deCH}</b> : « des fractions ». ' : ''}Une ligne écrite simplement marche aussi.</p><label class="l" for="bk">Constat</label><select id="bk">${NOMS_K.map(([x, n]) => `<option value="${x}"${x === k ? ' selected' : ''}>${esc(n)}${S.banque[x] ? ' (modifié)' : ''}</option>`).join('')}</select>${QS.map(([q, n]) => `<label class="l" for="b-${q}">${n}</label><textarea id="b-${q}" data-q="${q}" spellcheck="true"${q === 'p' ? ' style="min-height:210px"' : ''}>${esc(val(q))}</textarea>`).join('')}<div class="exemples" id="bx"></div><p id="bm" style="margin-top:8px;font-weight:600">${message}</p><div class="pied">${S.banque[k] ? '<button type="button" class="btn clair g" id="br">Revenir aux tournures d’origine</button>' : ''}${FERME}<button type="button" class="btn" id="bo">Enregistrer</button></div>`);
  const verifier = () => {
    const E = [], ex = []; $$('textarea[data-q]', D).forEach(t => { const L = A.lignes(t.value); if (!L.length) E.push('Il faut au moins une tournure dans chaque cadre.'); L.forEach(l => { const n = c => l.split(c).length; if (n('(') !== n(')') || n('[') !== n(']') || n('{') !== n('}')) E.push('Parenthèse ou crochet non refermé : « ' + l.slice(0, 60) + ' »'); (l.match(/\{[^}]*\}/g) || []).forEach(x => { if (!/^\{(per|CH|CH1|deCH)\}$/.test(x)) E.push('Mot inconnu : ' + x); }); }); if (!L.some(l => { const u = A.lireTournure(l); return !u.g && !u.t2 && !u.haut && !u.bas; })) E.push('Il faut au moins une tournure sans accord [il|elle], pour les élèves en accord neutre.'); if (t.dataset.q === 'p' && L.length && !E.length) for (let i = 0; i < 4; i++) { const l = A.lireTournure(L[Math.floor(Math.random() * L.length)]), O = A.toutes(l.s); ex.push(A.propre(A.accorder(O[Math.floor(Math.random() * O.length)], 'f').replace(/\{per\}/g, per()).replace(/\{deCH\}/g, 'des fractions').replace(/\{CH1\}/g, 'Les fractions').replace(/\{CH\}/g, 'les fractions'))); } });
    $('#bx').innerHTML = E.length ? `<span class="err">${esc(E[0])}</span>` : `Exemples :<ul>${[...new Set(ex)].map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; $('#bo').disabled = !!E.length; return !E.length;
  };
  verifier(); $$('textarea', D).forEach(t => t.oninput = () => { $('#bm').textContent = ''; verifier(); });
  const change = () => $$('textarea[data-q]', D).some(t => t.value.trim() !== val(t.dataset.q).trim());
  $('#bk').onchange = e => { if (change() && !confirm('Quitter ce constat sans enregistrer vos changements ?')) { e.target.value = k; return; } dlgBanque(e.target.value); };
  $('#bo').onclick = () => { if (!verifier()) return; const m = {}; $$('textarea[data-q]', D).forEach(t => { if (A.lignes(t.value).join('\n') !== A.lignes(src[t.dataset.q]).join('\n')) m[t.dataset.q] = t.value.trim(); }); if (Object.keys(m).length) S.banque[k] = m; else delete S.banque[k]; T = A.creer(S.banque); garder(); dlgBanque(k, 'Enregistré.'); };
  if ($('#br')) $('#br').onclick = () => { if (!confirm('Effacer vos changements pour ce constat ?')) return; delete S.banque[k]; T = A.creer(S.banque); garder(); dlgBanque(k, 'Tournures d’origine remises.'); };
}
$('#bBanque').onclick = () => dlgBanque();
function dlgRetenir() {
  const f = fiche(eleve), P = A.enPhrases(f.texte), vues = new Set((f.phrases || []).map(A.norme)), N = P.filter(p => !vues.has(A.norme(p))); if (!N.length) { dire('Toutes ces phrases sont déjà dans vos tournures.'); return; }
  const c = constats(f.c).filter(k => NOMS_K.some(x => x[0] === k)), O = [...NOMS_K].filter(x => !/^g_|^l_/.test(x[0]) && !/^(forts|reprendre)$/.test(x[0])).sort((a, b) => c.includes(b[0]) - c.includes(a[0]));
  ouvrir(`<h2>Garder ma tournure</h2><p>Elle sera proposée pour d’autres élèves ayant le même constat. Retirez-en ce qui ne concerne que cet élève.</p><label class="l" for="rp">Phrase</label>${N.length > 1 ? `<select id="rs">${N.map((p, i) => `<option value="${i}">${esc(p.slice(0, 80))}</option>`).join('')}</select><div style="height:8px"></div>` : ''}<textarea id="rp" style="min-height:90px">${esc(N[0])}</textarea><p class="muet">Accord : écrivez [sérieux|sérieuse].</p><label class="l" for="rk">Pour le constat</label><select id="rk">${O.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('')}</select><div class="pied">${ANNULE}<button type="button" class="btn" id="ro">Garder</button></div>`);
  if ($('#rs')) $('#rs').onchange = e => { $('#rp').value = N[+e.target.value]; };
  $('#ro').onclick = () => { const k = $('#rk').value, t = $('#rp').value.replace(/\s+/g, ' ').trim(); if (!t) return; const m = S.banque[k] || (S.banque[k] = {}); m.p = (m.p ?? A.BANQUE[k].p.trim()) + '\n' + t; T = A.creer(S.banque); garder(); D.close(); dire('Tournure gardée'); };
}
$('#bReg').onclick = () => {
  const R = S.reglages, N = ['Excellents', 'Très bons', 'Bons', 'Corrects', 'Fragiles'];
  ouvrir(`<h2>Réglages</h2><div class="deux"><div><label class="l" for="rl">Caractères au plus</label><input type="number" id="rl" min="120" max="1000" value="${R.limite}"></div><div><label class="l" for="rr">Rythme des bulletins</label><select id="rr"><option value="trimestre">Trimestres</option><option value="semestre"${R.rythme === 'semestre' ? ' selected' : ''}>Semestres</option></select></div></div><label class="l" for="ra">Année scolaire</label><select id="ra">${[1, 0, -1, -2].map(d => anneeSco() + d).map(a => `<option value="${a}"${a === S.annee ? ' selected' : ''}>${a} – ${a + 1}</option>`).join('')}</select>
  <p class="l" style="font-weight:600;margin:14px 0 5px">Constat proposé à partir de cette moyenne</p><div class="cinq">${N.map((n, i) => `<label>${n}<input type="number" step="0.5" min="0" max="20" data-s="${i}" value="${R.seuils[i]}"></label>`).join('')}</div>
  <p style="margin-top:18px"><b>Où sont vos textes ?</b> Sur cet ordinateur seulement, dans ce navigateur. Rien n’est envoyé. Pour changer d’ordinateur, téléchargez une sauvegarde : elle contient des noms et des moyennes, gardez-la pour vous.</p><p><button type="button" class="btn clair" id="sx">Télécharger une sauvegarde</button> <button type="button" class="btn clair" id="si">Ouvrir une sauvegarde</button><input type="file" id="sf" accept=".json" hidden></p><p class="err" id="sr"></p><div class="pied"><button type="button" class="btn danger g" id="se">Tout effacer</button>${ANNULE}<button type="button" class="btn" id="so">Enregistrer</button></div>`);
  $('#so').onclick = () => { const l = Math.round(+$('#rl').value), s = $$('[data-s]', D).map(x => +x.value); if (!(l >= 120 && l <= 1000)) { $('#sr').textContent = 'La limite doit être comprise entre 120 et 1 000 caractères.'; return; } if (s.some((x, i) => i && x >= s[i - 1])) { $('#sr').textContent = 'Les moyennes doivent aller de la plus haute à la plus basse.'; return; } Object.assign(R, { limite: l, rythme: $('#rr').value, seuils: s }); S.annee = +$('#ra').value; if (R.rythme === 'semestre' && S.periode > 2) S.periode = 2; garder(); D.close(); rendre(); };
  $('#sx').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ appreciations: 1, etat: S })], { type: 'application/json' })); a.download = 'mes-appreciations.json'; a.click(); };
  $('#si').onclick = () => $('#sf').click(); $('#sf').onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()), n = NEUF(); if (o.appreciations !== 1 || !o.etat || typeof o.etat.fiches !== 'object' || !Array.isArray(o.etat.classes)) throw 0; if (!confirm('Remplacer tout ce qui est sur cet ordinateur par cette sauvegarde ?')) return; S = { ...n, ...o.etat, reglages: { ...n.reglages, ...o.etat.reglages } }; T = A.creer(S.banque); if (!laClasse()) S.classe = lesClasses()[0]?.id || ''; eleve = ''; garder(); D.close(); rendre(); } catch (x) { $('#sr').textContent = 'Ce fichier n’est pas une sauvegarde des appréciations.'; } };
  $('#se').onclick = () => { if (!confirm('Effacer toutes les appréciations, les moyennes, les accords et vos tournures de cet ordinateur ? Il n’y a pas de retour en arrière.')) return; S = NEUF(); T = A.creer(); S.classe = lesClasses()[0]?.id || ''; eleve = ''; garder(); D.close(); rendre(); dire('Tout est effacé.'); };
};

(async () => {
  try { const v = await lireBD(); if (v) { const n = NEUF(); S = { ...n, ...v, reglages: { ...n.reglages, ...v.reglages } }; T = A.creer(S.banque); } } catch (e) {}
  pretes = true; if (!laClasse() && (!HOTE || DEHORS)) S.classe = lesClasses()[0]?.id || ''; rendre();
})();
if (HOTE) HOTE.listes(recevoir);
})();
