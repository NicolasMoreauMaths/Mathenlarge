/* ══════════════════════════════════════════════════════════════
   L'IMMEUBLE QUI TOURNE — les textes et les niveaux
   Le mode histoire du Cube. Une étape de la méthode = un chapitre.
   Le moteur est dans histoire.js ; ici, seulement ce que l'élève lit
   et fait. Voir LISEZMOI.md avant de modifier.

   Une réplique : [personnage, humeur, texte].
   Une manche   : { t:type, etat:départ du cube, … }
     trouver  toucher des voisins            (qui, n, faux)
     gardien  toucher le bon centre          (tours)
     adresse  toucher la maison d'un coin    (tours)
     gestes   amener le cube quelque part    (but, sur, dit)
     casse    essayer, et voir la croix se casser
     formule  jouer une formule              (mode : fleches, noms, memoire)
   « etat » : une suite de gestes jouée depuis l'immeuble rangé, jaune
   en haut et vert devant, ou une fonction qui fabrique un mélange.
   ══════════════════════════════════════════════════════════════ */
var HISTOIRE = (function(){
'use strict';
var L='lou', S='sacha', D='diallo', B='berger', Z='basile';
var FORMULE="R U R' U'";
return {
 prologue:[
  {fond:'orage', l:[
   ['','','Lou, 12 ans, a emménagé ce matin. Nouvelle ville, nouveau collège, aucun ami. Et maintenant, l\'orage.'],
   [L,'gene','Je déteste cet immeuble. On dirait un gros cube.'],
   ['','','Cette nuit-là, à minuit pile, un grondement secoue les murs. Les étages se mettent à <b>pivoter</b>.'],
   [L,'surpris','Qu\'est-ce qui se passe ?!']]},
  {fond:'inonde', l:[
   ['','','Au matin, le jardin est sous l\'eau. Et plus personne n\'habite au bon endroit.'],
   [D,'surpris','Ma fenêtre donnait sur le jardin ! Pourquoi je suis au deuxième étage ?'],
   [B,'inquiet','Et moi, qui a mis ma porte de travers ?']]},
  {fond:'loge', l:[
   ['','','Lou se réfugie dans la loge du gardien. Un garçon est déjà là, trempé.'],
   [S,'neutre','Salut. Moi, c\'est Sacha. J\'habitais tout en haut, dans un angle. Enfin… avant cette nuit.'],
   [L,'neutre','Lou. C\'est quoi, ce petit cube sur la table ?'],
   [S,'surpris','Regarde : il a les mêmes couleurs que l\'immeuble. Fais tourner un côté, pour voir…'],
   ['','','<i>Crac.</i> Dehors, tout un pan de l\'immeuble vient de tourner.'],
   [L,'surpris','C\'est ce cube qui commande tout !'],
   [L,'gene','(Il ne faut surtout pas que je lui dise que je l\'ai déjà touché, hier soir…)'],
   [S,'sourire','Alors on peut ramener tout le monde à la maison. Étage par étage. Tu m\'aides ?']]}
 ],

 chapitres:[
 /* ─────────── 1. LA MARGUERITE ─────────── */
 {id:1, nom:'Le jardin inondé', but:'La marguerite : quatre pièces blanches autour du centre jaune', fond:'inonde',
  ouverture:[{fond:'inonde', l:[
    [S,'inquiet','L\'eau monte dans le jardin. Quatre voisins y ont les pieds : il faut les mettre à l\'abri.'],
    [L,'neutre','À l\'abri où ?'],
    [S,'sourire','Le plus haut possible : sur la <b>terrasse</b>, tout en haut. C\'est le côté jaune.']]}],
  fermeture:[{fond:'terrasse', l:[
    [D,'joie','Au sec ! Merci, vous deux !'],
    [L,'sourire','Regarde d\'en haut : le gardien jaune au milieu, et quatre voisins blancs autour…'],
    [S,'joie','On dirait une <b>marguerite</b>. D\'ailleurs, les joueurs de cube l\'appellent comme ça.'],
    [L,'neutre','(Premier jour, et je connais déjà cinq personnes.)']]}],
  carnet:{t:'La marguerite', dessin:'?W?WYW?W?', x:['But : les quatre voisins <b>blancs à deux façades</b> autour du gardien jaune, le blanc vers le haut.','Avant de faire monter quelqu\'un, je vérifie que <b>sa place est libre</b>. Sinon, je tourne la terrasse.','Un voisin en haut, mais le blanc sur le côté ? Je le <b>redescends au milieu</b> avant de le remonter.']},
  niveaux:[
   {id:'1a', nom:'Qui est qui ?', regard:true,
    intro:[
     [S,'neutre','D\'abord, les règles de l\'immeuble. Au milieu de chaque façade, il y a un <b>gardien</b>, avec sa porte. Les gardiens ne changent jamais de place entre eux.'],
     [S,'neutre','Les autres sont des <b>voisins</b>. Dans les angles, ils ont <b>trois</b> façades. Entre deux angles, ils n\'en ont que <b>deux</b>.'],
     [L,'neutre','Et les quatre qui ont les pieds dans le jardin ?'],
     [S,'sourire','Ils ont <b>deux façades, dont une blanche</b>. Trouve-les !']],
    manches:[{t:'trouver', etat:'melangeBas', qui:'aretesBlanches', n:4,
      consigne:'Touche les <b>quatre voisins</b> qui ont <b>deux façades, dont une blanche</b>. Ils ne sont pas tous de ce côté : glisse ton doigt à côté du cube pour faire le tour de l\'immeuble.',
      aide:'Regarde les fenêtres qui ne sont ni au centre, ni dans un angle. Un voisin à deux façades se voit de deux côtés : l\'un des deux doit être blanc.',
      compteur:'Trouvés'}],
    fin:[[S,'joie','C\'est eux ! Maintenant, on les fait monter.']]},

   {id:'1b', nom:'Premier sauvetage',
    intro:[
     [S,'neutre','Commence par un seul voisin. Il est coincé au milieu, entre deux étages.'],
     [S,'neutre','Je te l\'ai entouré. Les autres, oublie-les pour l\'instant : leurs façades sont éteintes.']],
    manches:[
     {t:'gestes', etat:"R U'", qui:'WO', but:'terrasse', sur:1, compteur:'À l\'abri',
      consigne:'Fais monter le voisin entouré sur la <b>terrasse</b>, à côté du gardien jaune, avec <b>le blanc vers le haut</b>.',
      aide:'Il touche deux façades. Une seule des deux, en tournant, met son blanc vers le haut. Essaie : tu peux toujours annuler.'},
     {t:'gestes', etat:'F', qui:'WG', but:'terrasse', sur:1, compteur:'À l\'abri',
      consigne:'Même mission, mais cette fois c\'est la façade <b>de devant</b> qui doit tourner. Pour la prendre, glisse sur <b>le bord de la terrasse</b> le plus proche de toi.',
      aide:'De quel côté est son blanc ? C\'est <b>l\'autre</b> façade qu\'il faut tourner : le blanc monte alors vers le haut.'},
     {t:'gestes', etat:'B U', qui:'WB', but:'terrasse', sur:1, compteur:'À l\'abri',
      consigne:'Le dernier est passé <b>derrière</b> l\'immeuble. À toi de le trouver, puis de le faire monter.',
      aide:'Glisse ton doigt à côté du cube, vers la gauche ou vers la droite : l\'immeuble entier tourne.'}],
    fin:[[L,'joie','Un seul geste, et hop, au sec !'],[S,'neutre','Oui, tant qu\'il n\'y a personne là-haut…']]},

   {id:'1c', nom:'La place est prise',
    intro:[
     [S,'neutre','Un voisin est déjà à l\'abri : sa fenêtre est allumée. Il en reste un à faire monter.'],
     [L,'sourire','Facile. Comme tout à l\'heure !']],
    manches:[
     {t:'gestes', etat:'R L2 U2', qui:'WO WR', but:'terrasse', sur:2, compteur:'À l\'abri',
      consigne:'Mets les <b>deux</b> voisins à l\'abri en même temps.',
      aide:'Repère l\'endroit où le voisin va arriver. S\'il y a déjà quelqu\'un, fais tourner <b>la terrasse</b> pour libérer la place avant de le faire monter.'},
     {t:'gestes', etat:"F L2 B2 U", qui:'WG WR WB', but:'terrasse', sur:3, compteur:'À l\'abri',
      consigne:'Trois voisins, maintenant. Ne perds personne en route !',
      aide:'Avant chaque montée, demande-toi : où va-t-il arriver ? La place est-elle libre ?'}],
    fin:[[L,'sourire','Donc : d\'abord je regarde si la place est libre, ensuite je fais monter.'],[S,'sourire','Exactement. Note-le dans ton carnet.']]},

   {id:'1d', nom:'La tête en bas',
    intro:[
     [B,'inquiet','Et moi ? Je suis bien arrivé tout en haut, mais c\'est mon côté blanc qui regarde la rue !'],
     [S,'gene','Aïe. Être en haut ne suffit pas : le blanc doit être vers le ciel.']],
    manches:[
     {t:'gestes', etat:"F L'", qui:'WG', but:'terrasse', sur:1, compteur:'À l\'abri',
      consigne:'Ce voisin est en haut, mais <b>de travers</b>. Remets-le le blanc vers le ciel.',
      aide:'Tourner la terrasse ne le retournera jamais. Fais-le d\'abord <b>redescendre au milieu</b>. Ensuite, tu sais faire.'},
     {t:'gestes', etat:'F L', qui:'WG', but:'terrasse', sur:1, compteur:'À l\'abri',
      consigne:'Celui-ci est tout en bas, de travers lui aussi. Sauve-le.',
      aide:'Même idée : il passe d\'abord par l\'étage du milieu.'},
     {t:'gestes', etat:'R U', qui:'WG WO', but:'terrasse', sur:2, compteur:'À l\'abri',
      consigne:'Deux voisins : l\'un au milieu, l\'autre tout en bas, le blanc vers le sol. À toi !',
      aide:'Quand le blanc regarde le sol, un <b>demi-tour</b> de sa façade (deux fois le même geste) l\'envoie directement vers le ciel.'}],
    fin:[[B,'joie','Ah ! J\'y vois plus clair !']]},

   {id:'1e', nom:'L\'eau monte', epreuve:true,
    intro:[
     [S,'surpris','L\'eau arrive aux fenêtres ! Les quatre, d\'un coup, et tout l\'immeuble est mélangé !'],
     [L,'neutre','Je m\'en occupe. Toute seule.']],
    manches:[{t:'gestes', etat:'melangeBas', qui:'aretesBlanches', but:'terrasse', sur:4, compteur:'À l\'abri',
      consigne:'Amène les <b>quatre</b> voisins blancs à deux façades sur la terrasse, le blanc vers le ciel. Prends ton temps : il n\'y a pas de chrono.'}],
    fin:[]}
  ]},

 /* ─────────── 2. LA CROIX BLANCHE ─────────── */
 {id:2, nom:'Chacun sa façade', but:'La croix blanche : quatre pièces rangées en bas', fond:'jardin',
  ouverture:[{fond:'jardin', l:[
    ['','','Le lendemain, le soleil est revenu. Le jardin est sec.'],
    [D,'sourire','La terrasse, c\'est joli. Mais j\'aimerais bien rentrer chez moi !'],
    [S,'neutre','Pour redescendre du ciel jusqu\'au jardin, un <b>demi-tour</b> de façade suffit.']]}],
  fermeture:[{fond:'jardin', l:[
    [D,'joie','Mon jardin ! Mes fleurs ! Vous viendrez goûter ?'],
    [L,'sourire','Avec plaisir, madame Diallo.'],
    [S,'sourire','Vu d\'en dessous, les quatre voisins et le gardien du jardin forment une <b>croix blanche</b>.'],
    [L,'gene','(Elle est gentille. Si elle savait que tout est ma faute…)']]}],
  carnet:{t:'La croix blanche', dessin:'?W?WWW?W?', legende:'l\'immeuble vu d\'en dessous', x:['Chaque voisin de la terrasse a une <b>deuxième couleur</b>, sur le côté : c\'est la façade où il habite.','Je tourne <b>la terrasse</b> jusqu\'à le mettre au-dessus du gardien de cette couleur. Puis un <b>demi-tour</b> de la façade.','Tous les blancs sont en bas ? Je vérifie quand même les côtés : deux voisins ont pu échanger leurs logements.']},
  niveaux:[
   {id:'2a', nom:'Au hasard', manches:[
     {t:'gestes', etat:'F2 R2 B2 L2 U', qui:'aretesBlanches', but:'unEnBas', sur:1, compteur:'Descendus',
      consigne:'Fais descendre le voisin <b>de devant</b> jusqu\'au jardin : un demi-tour de sa façade, c\'est-à-dire deux fois le même geste.',
      aide:'Pour prendre la façade de devant, glisse sur le bord de la terrasse le plus proche de toi. Fais-le deux fois, dans le même sens.'}],
    intro:[[L,'sourire','Un demi-tour et c\'est réglé ? Alors allons-y.']],
    fin:'hasard'},

   {id:'2b', nom:'Lire l\'adresse',
    intro:[
     [S,'neutre','Chaque voisin a deux couleurs. Le blanc dit : « j\'habite côté jardin ». L\'<b>autre couleur</b> dit sur quelle façade.'],
     [L,'neutre','Donc un voisin blanc et bleu habite en bas, sous le gardien bleu ?'],
     [S,'joie','Voilà !']],
    manches:[
     {t:'gardien', etat:'marguerite', tours:3, compteur:'Trouvés',
      consigne:'Regarde le voisin entouré. <b>Touche le gardien</b> de la façade où il habite.',
      aide:'Le blanc est vers le ciel. Quelle est sa couleur sur le côté ? Cherche le gardien (la porte, au centre) de la même couleur.'},
     {t:'gestes', etat:'marguerite', qui:'aretesBlanches', but:'maison', sur:1, compteur:'Rentrés',
      consigne:'Fais rentrer <b>un</b> voisin chez lui : le blanc côté jardin, et l\'autre couleur sous le bon gardien.',
      aide:'Tourne seulement <b>la terrasse</b> jusqu\'à ce qu\'un voisin soit au-dessus du gardien de sa couleur. Ensuite, demi-tour de cette façade.'},
     {t:'gestes', etat:'marguerite', qui:'aretesBlanches', but:'maison', sur:4, compteur:'Rentrés',
      consigne:'Tous les quatre, l\'un après l\'autre.',
      aide:'Occupe-toi d\'un seul voisin à la fois. Quand tu tournes la terrasse, ceux qui sont déjà rentrés ne bougent pas.'}],
    fin:[[S,'joie','Quatre fenêtres allumées, côté jardin !']]},

   {id:'2c', nom:'Les deux imposteurs',
    intro:[
     [L,'neutre','Bizarre. Tous les blancs sont en bas, mais deux voisins se plaignent.'],
     [S,'neutre','On a coupé le courant : pas de lumière pour t\'aider. Fais le tour, et regarde sur les côtés.']],
    manches:[
     {t:'trouver', etat:'imposteurs', qui:'malRanges', n:2, noir:true, compteur:'Démasqués',
      consigne:'Tous les voisins blancs à deux façades sont en bas, mais <b>deux se sont trompés de logement</b>. Touche-les.',
      aide:'Pour chaque voisin du bas, au milieu d\'une façade, compare sa couleur avec celle du gardien juste au-dessus.'},
     {t:'gestes', etat:null, qui:'aretesBlanches', but:'maison', sur:4, compteur:'Rentrés',
      consigne:'Le courant est revenu. Remets ces deux-là à leur place, sans déloger les autres.',
      aide:'Fais remonter un imposteur sur la terrasse avec un demi-tour. Amène-le ensuite au-dessus de son vrai gardien.'}],
    fin:[[L,'sourire','Le blanc en bas, ça ne suffit pas. Il faut aussi la bonne façade.']]},

   {id:'2d', nom:'Du chaos à la croix', epreuve:true,
    intro:[[S,'inquiet','Oh non. Le vent a refait tourner l\'immeuble, tout est à recommencer.'],[L,'neutre','La terrasse d\'abord, le jardin ensuite. Je sais faire.']],
    manches:[{t:'gestes', etat:'melangeBas', qui:'aretesBlanches', but:'maison', sur:4, compteur:'Rentrés',
      consigne:'L\'immeuble est entièrement mélangé. Fais rentrer les <b>quatre</b> voisins blancs à deux façades <b>chez eux</b>, côté jardin.'}],
    fin:[]}
  ]},

 /* ─────────── 3. LES COINS BLANCS ─────────── */
 {id:3, nom:'Les voisins d\'angle', but:'Les coins blancs : tout le rez-de-chaussée', fond:'soir',
  ouverture:[{fond:'jardin', l:[
    [B,'inquiet','Et nous, les voisins d\'angle ? On dort toujours dans l\'escalier !'],
    [S,'neutre','Il en manque quatre au rez-de-chaussée. Mais les angles, c\'est une autre histoire…']]}],
  fermeture:[{fond:'soir', l:[
    ['','','Ce soir-là, pour la première fois depuis l\'orage, tout le rez-de-chaussée s\'allume.'],
    [B,'joie','De la lumière ! De la soupe ! Un vrai lit !'],
    [D,'joie','Un goûter pour tout le monde dans le jardin !'],
    [S,'sourire','Tu sais, Lou, tu viens de ranger <b>tout un étage</b> d\'un Rubik\'s Cube. Et ça marche sur un vrai cube.'],
    [L,'sourire','Il reste deux étages. Et toi, tu habites tout en haut…'],
    [S,'neutre','J\'attendrai. Je serai le dernier, ce n\'est pas grave.'],
    [L,'gene','(Il faut que je lui dise la vérité. Bientôt.)']]}],
  carnet:{t:'Les voisins d\'angle', dessin:'WWWWWWWWW', legende:'l\'immeuble vu d\'en dessous', formule:FORMULE, x:['Un coin a trois couleurs. Le blanc dit « en bas », les deux autres disent <b>entre quels gardiens</b>.','Je mets sa maison <b>devant à droite</b>, et le coin <b>juste au-dessus</b>, sur la terrasse.','Puis je répète la formule <b>jusqu\'à ce que le blanc soit dessous</b>.','Un coin coincé en bas, de travers ? Une fois la formule, et il ressort.']},
  niveaux:[
   {id:'3a', nom:'Trois couleurs, une adresse', regard:true,
    intro:[
     [S,'neutre','Un voisin d\'angle a <b>trois</b> couleurs. Son blanc dit : « j\'habite côté jardin ». Les deux autres donnent les deux façades de son angle.'],
     [L,'neutre','Donc il habite <b>entre deux gardiens</b>.']],
    manches:[{t:'adresse', etat:'croix', tours:3, compteur:'Trouvées',
      consigne:'Lis les trois couleurs du voisin entouré, puis <b>touche l\'angle du rez-de-chaussée</b> où il habite. Fais le tour de l\'immeuble si besoin.',
      aide:'Oublie le blanc. Il reste deux couleurs : cherche l\'angle qui est entre les deux gardiens de ces couleurs, puis regarde tout en bas.'}],
    fin:[[S,'joie','Tu lis les adresses mieux que le facteur !']]},

   {id:'3b', nom:'Par la force',
    intro:[
     [S,'neutre','Ce voisin est juste au-dessus de chez lui. Il n\'a plus qu\'à descendre d\'un ou deux étages.'],
     [L,'sourire','Un quart de tour de la façade et il y est, non ?']],
    manches:[{t:'casse', etat:'coin1', compteur:'Essai',
      consigne:'Essaie de faire descendre le voisin d\'angle entouré jusque <b>chez lui</b>, juste en dessous.',
      aide:'Fais ce qui te paraît le plus simple. On apprend aussi en se trompant !'}],
    fin:'force'},

   {id:'3c', nom:'La formule de Sacha',
    intro:[
     [S,'neutre','Il faut être plus malin. On <b>ouvre</b> la façade, on fait <b>glisser</b> le voisin au-dessus, on <b>referme</b>. Quand on referme, la croix revient.'],
     [L,'surpris','On casse la croix, mais seulement pour un instant ?'],
     [S,'joie','Exactement ! Quatre gestes. Suis les flèches sur le cube, et regarde bien ce qui bouge.']],
    manches:[
     {t:'formule', etat:'coin1', seq:FORMULE, mode:'fleches',
      dire:['<b>On ouvre.</b> La façade de droite monte : la maison du voisin arrive en haut.','<b>On fait entrer.</b> La terrasse glisse vers la gauche : le voisin passe au-dessus de chez lui.','<b>On referme.</b> La façade redescend, avec le voisin dedans. La croix est réparée !','<b>On remet la terrasse.</b> Elle revient comme avant.']},
     {t:'formule', etat:'coin1', seq:FORMULE, mode:'fleches', tour:1,
      dire:['On ouvre…','…on fait entrer…','…on referme…','…et on remet la terrasse.']}],
    fin:[[L,'joie','D ↑, H ←, D ↓, H →. Je la note !'],[S,'sourire','« D » pour la façade de <b>D</b>roite, « H » pour le <b>H</b>aut. Et tu as vu ? Les deux derniers gestes sont les contraires des deux premiers.']]},

   {id:'3d', nom:'Dans les doigts',
    intro:[[S,'neutre','Une formule, ça se retient avec les doigts. Plus de flèches sur le cube : d\'abord avec la notice, puis de mémoire.']],
    manches:[
     {t:'formule', etat:'coin1', seq:FORMULE, mode:'noms', tour:2},
     {t:'formule', etat:'coin1', seq:FORMULE, mode:'memoire', tour:3},
     {t:'formule', etat:'coin1', seq:FORMULE, mode:'memoire', tour:0}],
    fin:[[L,'sourire','Je ne regarde même plus mon carnet !']]},

   {id:'3e', nom:'Encore un tour',
    intro:[
     [B,'gene','Je suis rentré chez moi, mais… j\'ai la porte au plafond.'],
     [S,'neutre','Selon la façon dont il est tourné au départ, le voisin arrive parfois de travers. Pas grave : on <b>recommence la formule en entier</b>, autant de fois qu\'il faut.'],
     [L,'neutre','Et je m\'arrête quand ?'],
     [S,'sourire','Quand sa fenêtre s\'allume : le <b>blanc est dessous</b>, et les couleurs des côtés sont les bonnes.']],
    manches:[
     {t:'gestes', etat:'coin3', qui:'coin', but:'coins', sur:1, bloc:'formule', compteur:'Rentré', croix:true,
      consigne:'Répète la formule, <b>toujours en entier</b>, jusqu\'à ce que le voisin soit bien chez lui.',
      aide:'La formule, c\'est quatre gestes. Au bout de quatre, regarde : s\'il n\'est pas allumé, recommence depuis le début.'},
     {t:'gestes', etat:'coin5', qui:'coin', but:'coins', sur:1, bloc:'formule', compteur:'Rentré', croix:true,
      consigne:'Celui-ci demande de la patience. Ne t\'arrête pas au milieu d\'une formule !',
      aide:'Il peut falloir jusqu\'à cinq formules. C\'est normal : continue.'}],
    fin:[[L,'joie','Une, trois ou cinq fois, mais ça finit toujours par marcher.']]},

   {id:'3f', nom:'Juste au-dessus',
    intro:[
     [S,'neutre','Jusqu\'ici, le voisin attendait pile au bon endroit. Maintenant, c\'est à toi de le placer.'],
     [S,'neutre','La formule ne marche que d\'un côté : la maison doit être <b>devant à droite</b>, et le voisin <b>juste au-dessus</b>.']],
    manches:[
     {t:'gestes', etat:'coinU', qui:'coin', but:'coins', sur:1, compteur:'Rentré', croix:true,
      consigne:'Place le voisin au-dessus de chez lui, puis fais-le entrer avec la formule.',
      aide:'Trouve sa maison (entre quels gardiens ?). Tourne <b>la terrasse</b> pour l\'amener au-dessus. Puis la formule.'},
     {t:'gestes', etat:'coinUY', qui:'coin', but:'coins', sur:1, compteur:'Rentré', croix:true,
      consigne:'Cette fois, sa maison n\'est pas devant à droite. Débrouille-toi !',
      aide:'Tourne <b>l\'immeuble entier</b> pour amener la maison devant à droite. Ensuite seulement, tourne la terrasse.'}],
    fin:[[L,'sourire','L\'immeuble d\'abord, la terrasse ensuite, la formule à la fin.']]},

   {id:'3g', nom:'Coincé en bas',
    intro:[
     [B,'inquiet','Au secours ! Je suis rentré de travers et je suis coincé !'],
     [L,'neutre','Il est déjà en bas. Comment on le sort de là ?'],
     [S,'sourire','Que se passe-t-il si tu fais la formule sur sa maison ?']],
    manches:[
     {t:'gestes', etat:'coinTordu', qui:'coin', but:'coins', sur:1, compteur:'Rentré', croix:true,
      consigne:'Ce voisin est à la bonne adresse, mais <b>de travers</b>. Fais-le rentrer correctement.',
      aide:'Mets-le devant à droite et fais la formule une fois : il remonte sur la terrasse. Ensuite, tu connais la suite.'},
     {t:'gestes', etat:'coinsMeles', qui:'coinsBlancs', but:'coins', sur:4, compteur:'Rentrés', croix:true,
      consigne:'Dernier entraînement : les <b>quatre</b> voisins d\'angle, l\'un après l\'autre.',
      aide:'Commence par un coin blanc qui est sur la terrasse. S\'il n\'y en a plus et qu\'il manque quelqu\'un, c\'est qu\'il est coincé en bas.'}],
    fin:[[B,'joie','Enfin droit dans mes pantoufles !']]},

   {id:'3h', nom:'Tout le rez-de-chaussée', epreuve:true,
    intro:[
     [S,'neutre','L\'orage revient cette nuit. Si le rez-de-chaussée est bien rangé avant, il tiendra bon.'],
     [L,'sourire','La terrasse, la croix, puis les angles. J\'ai tout dans la tête.']],
    manches:[{t:'gestes', etat:'melangeBas', qui:'rdc', but:'rdc', sur:8, compteur:'Rentrés',
      consigne:'L\'immeuble est entièrement mélangé. Range <b>tout le rez-de-chaussée</b> : les quatre voisins à deux façades, puis les quatre voisins d\'angle. Tu peux quitter et revenir : ta partie est gardée.'}],
    fin:[]}
  ]}
 ],

 /* Ce que dit le jeu après un niveau dont la fin dépend de ce que l'élève a fait. */
 fins:{
  hasard:{
   rate:[[D,'surpris','Euh… je suis bien en bas, mais ce n\'est pas ma façade !'],[L,'gene','Mince. Elle est descendue sous le mauvais gardien.'],[S,'neutre','On l\'a envoyée au hasard. Avant de faire descendre quelqu\'un, il faut <b>lire son adresse</b>.']],
   reussi:[[D,'joie','Chez moi, et du premier coup !'],[L,'sourire','J\'ai d\'abord tourné la terrasse, pour la mettre au bon endroit.'],[S,'surpris','Tu as déjà trouvé le secret : <b>lire l\'adresse</b> avant de descendre.']]},
  force:{
   rate:[[L,'surpris','Oh non ! La croix est cassée !'],[D,'inquiet','Hé ! Qui a délogé mon voisin ?'],[S,'neutre','C\'est le piège des angles : en tournant une façade, on emporte aussi ceux qui étaient déjà bien rangés.'],[S,'sourire','J\'ai une formule pour ça.']],
   reussi:[[S,'surpris','Tu connais déjà la formule ?!'],[L,'sourire','Un peu. Mais montre-moi quand même comment elle marche.']]}
 },

 /* Les erreurs classiques : Sacha explique pourquoi, sans donner le geste. */
 erreurs:{
  chasse:'Quelqu\'un vient de perdre sa place à l\'abri : le voisin que tu as fait monter est arrivé <b>là où il était</b>. Avant une montée, regarde si la place est libre.',
  envers:'Il est bien en haut, mais son blanc regarde la rue. Il est arrivé par <b>la mauvaise façade</b>. Tourner la terrasse n\'y changera rien.',
  facade:'Il est en bas, le blanc côté jardin, mais sa deuxième couleur <b>n\'est pas celle du gardien</b> au-dessus de lui. Il est chez quelqu\'un d\'autre.',
  deloge:'Tu viens de faire sortir un voisin qui était <b>déjà rentré chez lui</b>. Les façades du bas ne sont plus libres : regarde ce que ton geste emporte.',
  tordu:'Il est à la bonne adresse, mais <b>de travers</b> : son blanc n\'est pas dessous. Recommence la formule en entier.',
  angle:'Il est en bas, mais pas dans le bon angle : ses couleurs ne sont pas celles des deux gardiens qui l\'entourent.',
  croix:'La croix est ouverte depuis plusieurs gestes. La formule s\'est peut-être arrêtée <b>en plein milieu</b>. Le bouton « Dernier moment sûr » te ramène avant.',
  gardien:'Ça, ça déplace les <b>gardiens</b>, et ils ne quittent jamais leur poste. Tourne plutôt une rangée du bord.',
  couche:'Un immeuble, ça ne se couche pas : la terrasse reste toujours en haut !',
  regarde:'Pas besoin de tourner les façades ici : fais seulement le tour de l\'immeuble, puis touche.'
 }
};
})();
