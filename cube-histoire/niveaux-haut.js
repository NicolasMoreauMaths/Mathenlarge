/* ══════════════════════════════════════════════════════════════
   L'IMMEUBLE QUI TOURNE — chapitres 4 à 8 (l'étage du milieu et le
   dernier étage). Même format que niveaux.js ; types de manches en plus :
     formule mode:'miroir'  jouer l'image de la formule dans un miroir
     formule montre:[…]     de mémoire, mais ces gestes-là sont écrits
     serie   q:'figure'     reconnaître point, L, ligne ou croix (tours)
             q:'place'      toucher le coin qui est à sa place (tours)
     manege  tourner la terrasse, puis toucher les deux bien placés (tours)
     puzzle  remettre la formule déchirée dans l'ordre
     intrus  trouver le geste truqué par Basile (tours)
     cycle   répéter une formule jusqu'au retour, puis dire combien
   ══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var L='lou', S='sacha', D='diallo', B='berger', Z='basile';
var DROITE="R U' R' U' F' U F", GAUCHE="L' U L U F U' F'", CROIX="F R U R' U' F'", ARETES="R U R' U R U2 R'", RONDE="U R U' L' U R' U' L", TOURNE="R' D' R D";

HISTOIRE.chapitres.push(
/* ─────────── 4. L'ÉTAGE DU MILIEU ─────────── */
{id:4, nom:'L\'étage du milieu', but:'La deuxième couronne : deux étages terminés', fond:'matin',
 ouverture:[{fond:'matin', l:[
   ['','','L\'orage est repassé, mais le rez-de-chaussée a tenu bon. Une tête blonde se penche au-dessus de Lou.'],
   [Z,'joie','Hé, les bricoleurs ! Moi, c\'est Basile. J\'habite au premier. Enfin, normalement.'],
   [S,'gene','Méfie-toi de lui. L\'an dernier, il a échangé toutes les sonnettes.'],
   [Z,'sourire','C\'était de l\'art. Bon, vous nous rangez, oui ou non ?']]}],
 fermeture:[{fond:'matin', l:[
   [Z,'joie','Mon canapé ! Ma guitare ! Vous êtes des génies.'],
   [S,'sourire','Deux étages sur trois, Lou. Beaucoup de gens s\'arrêtent là toute leur vie.'],
   [L,'sourire','Pas nous. Il reste ton étage.'],
   [S,'neutre','Je me demande quand même qui a bien pu toucher à ce cube, le premier soir…'],
   [L,'gene','…']]}],
 carnet:{t:'L\'étage du milieu', figures:[['???VVVVVV','une façade, à la fin']], formules:[['Vers la droite',DROITE],['Vers la gauche (le miroir)',GAUCHE]], x:['Je cherche sur la terrasse un voisin à deux fenêtres <b>sans jaune</b>.','Je l\'amène au-dessus du gardien de sa <b>couleur de côté</b>, et je mets ce gardien devant moi.','Sa couleur <b>du dessus</b> dit s\'il habite à droite ou à gauche.','Il <b>prend son élan</b> : je l\'éloigne d\'un quart de tour de sa maison. Puis la formule de ce côté-là.','Un voisin est entré à l\'envers ? Je fais la formule sur sa maison : il ressort.']},
 niveaux:[
  {id:'4a', nom:'Ni jaune, ni blanc', regard:true,
   intro:[
    [Z,'sourire','Devinette ! Au premier étage, on ne touche ni la terrasse, ni le jardin. Alors, quelles couleurs n\'avons-nous <b>jamais</b> ?'],
    [L,'neutre','La terrasse est jaune, le jardin est blanc…']],
   manches:[{t:'trouver', etat:'milieuHaut', qui:'milieu', n:4, compteur:'Trouvés',
     consigne:'Quatre voisins à <b>deux fenêtres</b> habitent à l\'étage du milieu. Trouve-les, où qu\'ils soient, d\'après leurs couleurs.',
     aide:'Regarde toujours les <b>deux</b> couleurs d\'un voisin avant de le toucher. Celui qui a du jaune habite en haut, celui qui a du blanc habite en bas.'}],
   fin:[[Z,'joie','Gagné ! Mes voisins de palier et moi, on n\'a ni jaune, ni blanc.']]},

  {id:'4b', nom:'Quel palier ?', regard:true,
   intro:[
    [L,'neutre','Et comment on sait à quel angle tu habites ?'],
    [S,'sourire','Comme d\'habitude : ses deux couleurs, c\'est son adresse.']],
   manches:[{t:'adresse', etat:'milieuHaut', qui:'milieuEnHaut', tours:3, compteur:'Trouvés',
     consigne:'Lis les deux couleurs du voisin entouré, puis <b>touche l\'endroit exact</b> où il habite, à l\'étage du milieu.',
     aide:'Il habite entre deux gardiens. Cherche les deux portes de ses couleurs, puis l\'endroit où leurs façades se touchent.'}],
   fin:[[Z,'sourire','Troisième porte après l\'escalier, sonnez deux fois.']]},

  {id:'4c', nom:'Prendre son élan',
   intro:[
    [S,'neutre','Ce voisin habite devant, à droite. Mais regarde où il attend : <b>à gauche</b>, le plus loin possible de chez lui.'],
    [L,'surpris','Il s\'éloigne pour rentrer chez lui ?'],
    [S,'joie','Il prend son élan ! La formule est plus longue, mais elle raconte une histoire. Suis bien le voisin des yeux.']],
   manches:[
    {t:'formule', etat:'milieuD', seq:DROITE, qui:'milieuPerdu', mode:'fleches',
     dire:['<b>On ouvre</b> la façade de droite.','La terrasse tourne : le voisin <b>passe devant</b>.','<b>On referme.</b> Un coin blanc est monté sur la terrasse. Pas de panique !','La terrasse tourne encore, toujours dans le même sens.','<b>On ouvre</b> maintenant la façade de devant.','La terrasse revient : le coin et le voisin se retrouvent.','<b>On referme</b> : ils sont rentrés tous les deux !']},
    {t:'formule', etat:'milieuD', seq:DROITE, qui:'milieuPerdu', mode:'noms'}],
   fin:[[L,'joie','La façade de droite, puis celle de devant. Ouvrir, tourner, fermer, deux fois.'],[Z,'sourire','Et mon copain est rentré. Moi, j\'habite de l\'autre côté…']]},

  {id:'4d', nom:'Dans le miroir',
   intro:[
    [Z,'neutre','Votre formule range à droite. Moi, j\'habite à <b>gauche</b>. On fait comment ?'],
    [L,'sourire','Attends. Si je regarde la formule dans un miroir…'],
    [S,'surpris','La droite devient la gauche ! Mais le haut reste en haut.']],
   manches:[
    {t:'formule', etat:'milieuG', seq:GAUCHE, qui:'milieuPerdu', mode:'miroir',
     consigne:'Voici la formule <b>vers la droite</b>. Joue son <b>image dans un miroir</b>, pour ranger le voisin à gauche.'},
    {t:'formule', etat:'milieuD', seq:DROITE, qui:'milieuPerdu', mode:'memoire'},
    {t:'formule', etat:'milieuG', seq:GAUCHE, qui:'milieuPerdu', mode:'memoire'}],
   fin:[[Z,'joie','Une seule formule à retenir, et l\'autre est gratuite. J\'adore.'],[L,'sourire','C\'est une symétrie. On l\'a vue en maths.']]},

  {id:'4e', nom:'Droite ou gauche ?',
   intro:[
    [S,'neutre','Maintenant, c\'est toi qui choisis. D\'abord, amène le voisin au-dessus du gardien de sa <b>couleur de côté</b>, et mets ce gardien devant toi.'],
    [S,'neutre','Ensuite, lis sa couleur <b>du dessus</b> : elle dit de quel côté il habite. Et n\'oublie pas l\'élan.']],
   manches:[
    {t:'gestes', etat:'milieu1', qui:'milieuPerdu', but:'milieu', sur:1, compteur:'Rentré',
     consigne:'Fais rentrer ce voisin chez lui, sans déranger le rez-de-chaussée.',
     aide:'Trois questions : quel gardien pour sa couleur de côté ? Il habite à droite ou à gauche de ce gardien ? Où doit-il attendre pour prendre son élan ?'},
    {t:'gestes', etat:'milieu2', qui:'milieuPerdu', but:'milieu', sur:2, compteur:'Rentrés',
     consigne:'Deux voisins, maintenant. L\'un après l\'autre.',
     aide:'Choisis-en un seul et oublie l\'autre. Quand il est rentré, tu recommences du début avec le deuxième.'}],
   fin:[[L,'sourire','Le gardien, le côté, l\'élan, la formule.']]},

  {id:'4f', nom:'La porte à l\'envers',
   intro:[
    [Z,'gene','Euh… j\'ai voulu rentrer tout seul. Je suis au bon endroit, mais mes deux fenêtres sont <b>inversées</b>.'],
    [L,'neutre','Il n\'y a plus personne à ranger sur la terrasse. Il faut d\'abord te faire sortir.'],
    [S,'sourire','Tu te souviens du voisin d\'angle coincé en bas ?']],
   manches:[{t:'gestes', etat:'milieuRetourne', qui:'milieuPerdu', but:'milieu', sur:1, compteur:'Rentré',
     consigne:'Basile est chez lui, mais <b>à l\'envers</b>. Fais-le sortir, puis fais-le rentrer dans le bon sens.',
     aide:'Une formule fait entrer quelqu\'un dans la maison… et fait donc sortir celui qui y était. Mets Basile devant à droite et essaie.'}],
   fin:[[Z,'joie','Ah ! La vue est bien meilleure dans ce sens.']]},

  {id:'4g', nom:'Deux étages', epreuve:true,
   intro:[
    [S,'inquiet','Le tonnerre a encore frappé. Tout est mélangé, du jardin à la terrasse.'],
    [L,'neutre','Alors on reprend du début. La croix, les angles, puis le premier étage.']],
   manches:[{t:'gestes', etat:'melangeBas', qui:'deux', but:'deux', sur:12, compteur:'Rentrés',
     consigne:'L\'immeuble est entièrement mélangé. Range <b>les deux premiers étages</b>. C\'est long : tu peux quitter et revenir, ta partie est gardée.'}],
   fin:[]}
 ]},

/* ─────────── 5. LA CROIX JAUNE ─────────── */
{id:5, nom:'Les lampions', but:'La croix jaune : les quatre pièces du haut tournées vers le ciel', fond:'nuit',
 ouverture:[{fond:'nuit', l:[
   ['','','Cette nuit, il n\'y a pas un nuage. Tout le monde sort sur la terrasse.'],
   [D,'sourire','Si on accrochait des lampions, pour fêter les deux premiers étages ?'],
   [S,'neutre','Les voisins du dernier étage ont chacun un lampion <b>jaune</b>. Mais la moitié regarde la rue au lieu du ciel.'],
   [L,'neutre','On ne cherche pas encore à les ranger. On veut juste les <b>tourner vers le haut</b>.']]}],
 fermeture:[{fond:'nuit', l:[
   ['','','Les quatre lampions s\'allument autour du gardien jaune. Une <b>croix jaune</b> brille dans la nuit.'],
   [S,'joie','C\'est magnifique. Sans toi, je dormirais encore dans la loge.'],
   [L,'gene','Sacha… il faut que je te dise quelque chose.'],
   [L,'inquiet','Le premier soir, j\'étais furieuse d\'habiter ici. J\'ai trouvé ce cube, et je l\'ai tourné dans tous les sens. <b>C\'est ma faute.</b> Tout est ma faute.'],
   [S,'surpris','…'],
   [S,'inquiet','Et tu ne me le dis que maintenant ?'],
   ['','','Sacha pose le carnet sur le muret, et s\'en va.']]}],
 carnet:{t:'La croix jaune', figures:[['????Y????','le point'],['?Y?YY????','le L : au fond, à gauche'],['???YYY???','la ligne : couchée']], formules:[['La formule de la croix',CROIX]], x:['Je regarde seulement les quatre voisins <b>à deux fenêtres</b> du haut. Les coins ne comptent pas.','Le L se place <b>au fond à gauche</b>. La ligne se place <b>couchée</b>, de gauche à droite.','Point, puis L, puis ligne, puis croix : une formule à chaque fois.','La formule, c\'est celle des coins, entre un aller et un retour de la façade de devant.']},
 niveaux:[
  {id:'5a', nom:'Vu du ciel', regard:true,
   intro:[
    [S,'neutre','Vus du ciel, les lampions bien tournés dessinent toujours une de ces figures : un <b>point</b>, un <b>L</b>, une <b>ligne</b> ou une <b>croix</b>.'],
    [S,'neutre','Attention au piège : les voisins <b>d\'angle</b> ne comptent pas, même s\'ils sont jaunes.']],
   manches:[{t:'serie', q:'figure', etat:'figures', tours:4, compteur:'Reconnues à la suite',
     consigne:'Quelle figure dessinent les lampions jaunes ? Regarde le gardien et les <b>quatre voisins à deux fenêtres</b> de la terrasse. Il en faut quatre justes à la suite.',
     aide:'Cache les quatre coins dans ta tête. Il reste le centre et quatre cases autour : combien sont jaunes ? Sont-elles face à face, ou côte à côte ?'}],
   fin:[[L,'sourire','Le centre, plus zéro, deux ou quatre lampions. Jamais un, jamais trois.'],[S,'surpris','Tiens, c\'est vrai !']]},

  {id:'5b', nom:'Un air connu',
   intro:[
    [S,'sourire','La formule des lampions ? Tu la connais déjà presque toute.'],
    [S,'neutre','On ouvre la façade de devant. On joue <b>la formule des coins</b>, celle du chapitre 3. On referme la façade de devant.']],
   manches:[
    {t:'formule', etat:'lignePrete', seq:CROIX, qui:'aretesJaunes', mode:'memoire', montre:[0,5],
     consigne:'Le premier et le dernier geste sont écrits. Au milieu, joue <b>la formule des coins</b>, de mémoire.'},
    {t:'formule', etat:'LPret', seq:CROIX, qui:'aretesJaunes', mode:'memoire'}],
   fin:[[L,'joie','Six gestes, mais seulement deux nouveaux !']]},

  {id:'5c', nom:'Tourner le tableau',
   intro:[
    [L,'neutre','J\'ai refait la formule, et la ligne n\'est pas devenue une croix…'],
    [S,'neutre','La formule ne marche que si la figure est bien placée. La ligne : <b>couchée</b>, de gauche à droite. Le L : <b>au fond à gauche</b>.'],
    [S,'sourire','Comme un tableau : on le met à l\'endroit avant de l\'accrocher.']],
   manches:[
    {t:'gestes', etat:'ligneTournee', qui:'aretesJaunes', but:'croixJaune', sur:4, compteur:'Vers le ciel',
     consigne:'Place la ligne comme il faut, puis allume la croix.',
     aide:'Tourne <b>la terrasse</b> pour coucher la ligne : un lampion à gauche, un lampion à droite. Ensuite seulement, la formule.'},
    {t:'gestes', etat:'LTourne', qui:'aretesJaunes', but:'croixJaune', sur:4, compteur:'Vers le ciel',
     consigne:'Un L, cette fois. Il faudra <b>deux</b> formules : regarde bien la figure entre les deux.',
     aide:'Le L : un lampion au fond, un lampion à gauche. Une formule, et il devient une ligne. Il faut alors la replacer.'}],
   fin:[[L,'sourire','Je place, je joue, je regarde. Et je recommence.']]},

  {id:'5d', nom:'Un seul point',
   intro:[
    [D,'inquiet','Oh ! Un coup de vent. Il n\'y a plus un seul lampion vers le ciel !'],
    [L,'neutre','Un point. On ne sait pas comment le placer…'],
    [S,'sourire','Un point, c\'est pareil dans tous les sens. Essaie.']],
   manches:[{t:'gestes', etat:'point', qui:'aretesJaunes', but:'croixJaune', sur:4, compteur:'Vers le ciel',
     consigne:'Il n\'y a que le point. Va <b>jusqu\'à la croix</b>.',
     aide:'Fais une première formule sans rien placer. Une nouvelle figure apparaît : tu sais t\'en occuper.'}],
   fin:[[L,'joie','Point, L, ligne, croix. Trois formules, au maximum.']]},

  {id:'5e', nom:'La nuit des lampions', epreuve:true,
   intro:[
    [D,'joie','Tout le monde est là ! On allume ?'],
    [L,'neutre','(Après ça, je lui dis tout. Promis.)']],
   manches:[{t:'gestes', etat:'hautMele', qui:'aretesJaunes', but:'croixJaune', sur:4, compteur:'Vers le ciel',
     consigne:'Allume la <b>croix jaune</b>, sans abîmer les deux étages du dessous.'}],
   fin:[]}
 ]},

/* ─────────── 6. LES ARÊTES JAUNES À LEUR PLACE ─────────── */
{id:6, nom:'Sans Sacha', but:'Les arêtes jaunes : chaque branche de la croix devant son gardien', fond:'gris', guide:D,
 ouverture:[{fond:'gris', l:[
   ['','','Le lendemain, il fait gris. Sacha n\'est pas venu.'],
   [L,'inquiet','Il ne voudra plus jamais me parler.'],
   [D,'neutre','Tu lui as dit la vérité. C\'était le plus difficile. Laisse-lui un peu de temps.'],
   [D,'sourire','En attendant, il y a son carnet. Je t\'aide. Les quatre lampions regardent le ciel, mais est-ce que chacun est <b>du bon côté</b> ?']]}],
 fermeture:[{fond:'gris', l:[
   ['','','On frappe à la porte de la loge.'],
   [S,'neutre','La croix est rangée. Tu as continué sans moi.'],
   [L,'gene','C\'était pour toi. Pour que tu rentres chez toi. Je suis désolée, Sacha.'],
   [S,'neutre','Je le savais. Le premier soir, je t\'ai vue sortir de la loge.'],
   [L,'surpris','Tu le savais ?! Depuis le début ?'],
   [S,'sourire','J\'attendais que tu me le dises. Allez, viens : il reste les angles. Et j\'habite dans un angle.']]}],
 carnet:{t:'Les arêtes jaunes', figures:[['?V?VVVVVV','chaque branche devant son gardien']], formules:[['La formule des arêtes',ARETES]], x:['Je tourne la terrasse jusqu\'à ce que <b>deux voisins</b> aient la couleur de leur gardien.','Ils sont <b>côte à côte</b> ? Je les mets au fond et à droite. La formule, puis je tourne la terrasse.','Ils sont <b>face à face</b> ? Je fais la formule une fois, puis je cherche de nouveau.','Dans la formule, la terrasse tourne toujours <b>vers la gauche</b>.']},
 niveaux:[
  {id:'6a', nom:'Le manège',
   intro:[
    [D,'neutre','Tourne la terrasse, comme un manège. Dans toutes les positions, sauf une, il y a trop peu de monde en face de son gardien.'],
    [L,'neutre','Je cherche la position où <b>deux</b> voisins sont devant la bonne porte.']],
   manches:[{t:'manege', etat:'aretesV', qui:'aretesJaunes', tours:2, n:2, compteur:'Trouvés',
     consigne:'Tourne <b>la terrasse</b> jusqu\'à ce que <b>deux</b> voisins à deux fenêtres aient, sur le côté, la couleur de leur gardien. Puis <b>touche-les</b>.',
     aide:'Le jaune du dessus ne t\'apprend rien. Regarde la fenêtre sur le côté, et la porte juste en dessous. Pense à regarder derrière !'}],
   fin:[[D,'sourire','Deux sur quatre, c\'est un bon début. Les deux autres ont échangé leurs logements.']]},

  {id:'6b', nom:'Monte, descend',
   intro:[
    [L,'neutre','Il y a une formule dans le carnet de Sacha. Il a écrit : « la façade de droite monte, descend, monte, descend ».'],
    [D,'sourire','Et la terrasse ?'],
    [L,'neutre','« Toujours vers la gauche. »']],
   manches:[
    {t:'formule', etat:'aretesPretes', seq:ARETES, qui:'aretesJaunes', mode:'fleches',
     dire:['La façade de droite <b>monte</b>.','La terrasse, vers la gauche.','La façade de droite <b>descend</b>.','La terrasse, encore vers la gauche.','La façade <b>remonte</b>.','La terrasse, vers la gauche : <b>deux fois</b>, maintenant.','Et la deuxième.','La façade <b>redescend</b>. C\'est fini !']},
    {t:'formule', etat:'aretesPretes', seq:ARETES, qui:'aretesJaunes', mode:'noms'}],
   fin:[[L,'surpris','Oh. Une goutte est tombée sur la page…']]},

  {id:'6c', nom:'La page déchirée',
   intro:[
    [L,'inquiet','La pluie a mouillé le carnet, et la page s\'est déchirée ! La formule est en morceaux !'],
    [D,'neutre','Tu l\'as jouée deux fois. Rappelle-toi l\'histoire : monte, descend, monte, descend. Et la terrasse ?']],
   manches:[
    {t:'puzzle', etat:'aretesPretes', seq:ARETES, qui:'aretesJaunes',
     consigne:'Touche les morceaux <b>dans l\'ordre</b> pour recoller la formule des arêtes.',
     aide:'Entre deux mouvements de la façade, il y a toujours la terrasse, vers la gauche. Une fois, une fois, puis deux fois.'},
    {t:'formule', etat:'aretesPretes', seq:ARETES, qui:'aretesJaunes', mode:'memoire'}],
   fin:[[D,'joie','Une page recollée tient mieux qu\'une page neuve !']]},

  {id:'6d', nom:'Côte à côte, face à face',
   intro:[
    [D,'neutre','Les deux voisins bien placés ne doivent pas se trouver n\'importe où. Quand ils sont <b>côte à côte</b>, mets-les <b>au fond et à droite</b>.'],
    [L,'neutre','Et s\'ils sont face à face ?'],
    [D,'gene','La page dit : « une formule pour rien, et tu les retrouveras côte à côte ».']],
   manches:[
    {t:'gestes', etat:'aretesV', qui:'aretesJaunes', but:'aretesPlace', sur:4, compteur:'Devant leur gardien',
     consigne:'Mets les <b>quatre</b> branches de la croix devant leur gardien.',
     aide:'D\'abord le manège, pour trouver les deux bons. Puis tourne <b>l\'immeuble entier</b> : l\'un au fond, l\'autre à droite. La formule. Et un dernier coup de manège.'},
    {t:'gestes', etat:'aretesO', qui:'aretesJaunes', but:'aretesPlace', sur:4, compteur:'Devant leur gardien',
     consigne:'Même mission, mais regarde bien : cette fois, les deux bons sont-ils côte à côte ?',
     aide:'Ils sont face à face. Fais la formule une première fois, puis reprends la recherche depuis le début.'}],
   fin:[[L,'sourire','J\'aimerais bien montrer ça à Sacha.']]},

  {id:'6e', nom:'Sans lui', epreuve:true,
   intro:[
    [L,'neutre','Je vais ranger toute la croix. Les lampions vers le ciel, et chacun devant son gardien.'],
    [D,'sourire','Je ne dis plus rien. Tu n\'as plus besoin de moi.']],
   manches:[{t:'gestes', etat:'hautMele', qui:'aretesJaunes', but:'aretesPlace', sur:4, compteur:'Devant leur gardien',
     consigne:'Les deux premiers étages sont rangés. Fais <b>la croix jaune</b>, puis mets ses quatre branches <b>devant leur gardien</b>.'}],
   fin:[]}
 ]},

/* ─────────── 7. LES COINS JAUNES À LEUR PLACE ─────────── */
{id:7, nom:'La ronde', but:'Les coins jaunes : chacun dans son angle, même de travers', fond:'dore',
 ouverture:[{fond:'dore', l:[
   ['','','Le soleil revient, et Sacha aussi. Il ne manque plus que les quatre angles du dernier étage.'],
   [Z,'joie','Besoin d\'un coup de main ? Je peux relire votre carnet !'],
   [S,'gene','Surtout pas.'],
   [Z,'sourire','Trop tard, je l\'ai déjà relu.']]}],
 fermeture:[{fond:'dore', l:[
   [B,'sourire','Dites, Sacha est bien dans son angle ? Alors c\'est terminé !'],
   [S,'neutre','Presque. Je suis à la bonne adresse, mais j\'ai la tête en bas.'],
   [Z,'gene','Au fait… pardon pour le carnet. C\'était juste pour rire.'],
   [L,'sourire','Grâce à toi, je connais cette formule par cœur. On est quittes.'],
   ['','','Au loin, le ciel redevient noir.']]}],
 carnet:{t:'La ronde des coins', figures:[['OYBYYYVYR','à leur place, mais de travers']], formules:[['La ronde',RONDE]], x:['Un coin est <b>à sa place</b> si ses trois couleurs sont celles des trois gardiens qui l\'entourent. Même de travers !','Je le mets <b>devant à droite, en haut</b> en tournant l\'immeuble. La ronde fait tourner les trois autres.','Personne à sa place ? Je fais la ronde une fois, et je cherche de nouveau.','La terrasse : gauche, droite, gauche, droite. Les façades <b>montent toutes les deux</b>, puis redescendent.']},
 niveaux:[
  {id:'7a', nom:'De travers, mais chez soi', regard:true,
   intro:[
    [S,'neutre','On cherche un voisin d\'angle qui est déjà <b>à la bonne adresse</b>. Et tant pis s\'il est de travers : on le redressera à la fin.'],
    [L,'neutre','Donc je compare ses trois couleurs aux trois gardiens qui l\'entourent. Dans n\'importe quel ordre.']],
   manches:[{t:'serie', q:'place', etat:'ronde1', tours:3, compteur:'Trouvés à la suite',
     consigne:'Un seul coin de la terrasse est <b>à sa place</b> : ses trois couleurs sont celles des trois gardiens autour de lui. <b>Touche-le</b>. Il en faut trois à la suite.',
     aide:'Tous ont du jaune : oublie-le. Pour chaque coin, lis les <b>deux autres</b> couleurs, puis regarde les deux gardiens de part et d\'autre. Il est peut-être derrière.'}],
   fin:[[S,'joie','Tu as l\'œil. Moi, au début, je confondais « à sa place » et « bien tourné ».']]},

  {id:'7b', nom:'Tourner en rond',
   intro:[
    [S,'neutre','La formule s\'appelle <b>la ronde</b>. Le coin devant à droite ne bouge pas, et les trois autres échangent leurs places, comme dans une ronde.'],
    [S,'neutre','Pour la première fois, tes <b>deux mains</b> travaillent : la façade de droite, puis celle de gauche.']],
   manches:[
    {t:'formule', etat:'rondePrete', seq:RONDE, qui:'coinsJaunes', entoure:'place', mode:'fleches',
     dire:['La terrasse, à gauche.','La façade de <b>droite monte</b>.','La terrasse, à droite.','La façade de <b>gauche monte</b> aussi.','La terrasse, à gauche.','La façade de <b>droite redescend</b>.','La terrasse, à droite.','La façade de <b>gauche redescend</b>. La ronde est finie !']},
    {t:'formule', etat:'rondePrete', seq:RONDE, qui:'coinsJaunes', entoure:'place', mode:'noms'}],
   fin:[[L,'joie','La terrasse fait un pas à gauche, un pas à droite. Et les façades montent, montent, descendent, descendent.']]},

  {id:'7c', nom:'La blague de Basile',
   intro:[
    [L,'surpris','Bizarre. Je suis le carnet à la lettre, et ça ne marche plus.'],
    [Z,'sourire','Qui, moi ? J\'ai peut-être recopié la page. Avec <b>un seul geste</b> changé…'],
    [S,'neutre','Pas besoin de tout rejouer. Rappelle-toi comment la formule est construite, et tu trouveras l\'intrus.']],
   manches:[
    {t:'intrus', etat:'rondePrete', seq:RONDE, qui:'coinsJaunes', entoure:'place', tours:3, compteur:'Démasqués à la suite',
     consigne:'Basile a changé <b>un geste</b> de la ronde. <b>Touche le geste truqué.</b> Il en faut trois à la suite.',
     aide:'Vérifie dans l\'ordre. La terrasse : gauche, droite, gauche, droite ? Les façades : droite, gauche, droite, gauche ? Montent, montent, descendent, descendent ?'},
    {t:'formule', etat:'rondePrete', seq:RONDE, qui:'coinsJaunes', entoure:'place', mode:'memoire'}],
   fin:[[Z,'surpris','Démasqué trois fois ! Tu la connais mieux que moi.']]},

  {id:'7d', nom:'Entrez dans la ronde',
   intro:[
    [S,'neutre','À toi de tout faire : trouver celui qui est à sa place, le mettre devant à droite, et lancer la ronde.'],
    [L,'neutre','Et si personne n\'est à sa place ?'],
    [S,'sourire','Alors lance la ronde quand même, et regarde ce qui se passe.']],
   manches:[
    {t:'gestes', etat:'ronde1', qui:'coinsJaunes', but:'coinsPlace', sur:4, compteur:'À leur place',
     consigne:'Mets les <b>quatre coins</b> du dernier étage à leur place, même de travers.',
     aide:'Pour amener le bon coin devant à droite, tourne <b>l\'immeuble entier</b>, pas la terrasse. Il faut une ou deux rondes.'},
    {t:'gestes', etat:'ronde0', qui:'coinsJaunes', but:'coinsPlace', sur:4, compteur:'À leur place',
     consigne:'Cette fois, <b>personne</b> n\'est à sa place. Range-les quand même.',
     aide:'Fais une ronde, n\'importe où. Ensuite, cherche bien : quelqu\'un est arrivé chez lui.'}],
   fin:[[S,'sourire','Hé, c\'est mon angle ! Je suis chez moi. De travers, mais chez moi.']]},

  {id:'7e', nom:'Tout le monde en place', epreuve:true,
   intro:[
    [S,'inquiet','Tu entends ? Le tonnerre. Il faut tout remettre en place avant ce soir.'],
    [L,'neutre','La croix, le manège, la ronde. Dans cet ordre.']],
   manches:[{t:'gestes', etat:'hautMele', qui:'coinsJaunes', but:'coinsPlace', sur:4, compteur:'À leur place',
     consigne:'Les deux premiers étages sont rangés. Fais <b>la croix jaune</b>, mets ses branches devant leur gardien, puis chaque coin <b>dans son angle</b>.'}],
   fin:[]}
 ]},

/* ─────────── 8. LES DERNIERS COINS, ET LE GRAND RETOUR ─────────── */
{id:8, nom:'La dernière nuit', but:'Redresser les derniers coins, et résoudre le cube en entier', fond:'tempete',
 ouverture:[{fond:'tempete', l:[
   ['','','L\'orage est revenu, plus fort que le premier soir.'],
   [S,'neutre','Il ne reste qu\'à redresser les coins du dernier étage. Une formule de quatre gestes, la plus courte de toutes.'],
   [L,'sourire','Alors c\'est facile !'],
   [S,'gene','C\'est la plus courte. Mais c\'est celle qui fait le plus peur.']]}],
 fermeture:[{fond:'fete', l:[
   ['','','Le dernier étage tourne, et s\'arrête. Un déclic. Puis toutes les fenêtres s\'allument <b>en même temps</b>.'],
   [D,'joie','Le jardin est en bas !'],
   [B,'joie','Ma porte est droite !'],
   [Z,'joie','Et j\'ai rendu toutes les sonnettes !'],
   ['','','L\'orage s\'éloigne. Tout en haut, dans l\'angle, une dernière lumière s\'allume : celle de Sacha.'],
   [S,'joie','Je suis rentré, Lou. Grâce à toi.'],
   [L,'sourire','Tu sais, le premier soir, j\'ai dit que cet immeuble ressemblait à un gros cube.'],
   [S,'neutre','Et maintenant ?'],
   [L,'joie','Maintenant, je dis que c\'est <b>chez moi</b>.'],
   ['','','<b>Fin.</b> Tu viens de résoudre un Rubik\'s Cube, sans aide, du début à la fin. Et personne ne pourra te le reprendre.']]}],
 carnet:{t:'Les derniers coins', figures:[['YYYYYYYYY','la terrasse, à la fin']], formules:[['La formule des derniers coins',TOURNE]], x:['Je regarde le coin <b>devant à droite, en haut</b>. Son jaune n\'est pas vers le ciel ? Je répète la formule, 2 ou 4 fois.','Le bas se mélange : <b>c\'est normal</b>. Il se réparera au dernier coin.','Coin suivant : je tourne <b>seulement la terrasse</b>. Jamais l\'immeuble entier !','Je finis toujours la formule commencée. À la fin, un dernier tour de terrasse.']},
 niveaux:[
  {id:'8a', nom:'Panique à bord',
   intro:[
    [S,'neutre','Regarde le coin devant à droite : son jaune n\'est pas vers le ciel. On joue la formule <b>deux fois</b>, et il se redresse.'],
    [S,'inquiet','Quoi que tu voies en bas : ne t\'arrête pas.']],
   manches:[{t:'formule', etat:'torduPret', seq:TOURNE+' '+TOURNE, qui:'coinsJaunes', entoure:'ici', mode:'fleches',
     dire:['La façade de droite <b>descend</b>.','Le <b>jardin</b> tourne vers la gauche. Oui, le jardin !','La façade de droite <b>remonte</b>.','Le jardin revient. Première formule finie… mais regarde les lumières du bas.','On ne s\'arrête pas : la façade <b>descend</b>.','Le jardin, à gauche.','La façade <b>remonte</b>.','Le jardin revient. Regarde le coin entouré.']}],
   fin:[[S,'joie','Il est redressé : le jaune est vers le ciel !'],[B,'surpris','Mais… mon lit est au premier étage !'],[D,'inquiet','Et mes fleurs sont chez Basile ! Tout le bas est cassé !'],[L,'inquiet','Sacha ? Dis-moi que c\'est normal.']]},

  {id:'8b', nom:'Le secret de la formule',
   intro:[
    [S,'sourire','C\'est normal. Je vais te le prouver, sur l\'immeuble tout rangé.'],
    [S,'neutre','Répète la formule, encore et encore, sans jamais t\'arrêter au milieu. Et <b>compte</b>.']],
   manches:[{t:'cycle', etat:'range', seq:TOURNE, qui:'tout', rep:6,
     consigne:'Répète la formule jusqu\'à ce que <b>toutes les fenêtres se rallument</b>. Compte dans ta tête combien de fois tu l\'as jouée en entier.'}],
   fin:[[L,'surpris','Six fois, et tout est revenu ! Rien n\'est cassé, c\'est seulement en voyage.'],[S,'neutre','Pour redresser les coins, on joue la formule 2 ou 4 fois sur chacun. Et le total tombe toujours sur 6, ou sur 12.'],[L,'joie','Des <b>multiples de 6</b> ! Donc à la fin, le bas est forcément réparé.']]},

  {id:'8c', nom:'Garder son sang-froid',
   intro:[
    [S,'neutre','Deux règles, et tu ne te perdras jamais. Un : tu <b>finis</b> toujours la formule. Deux : pour passer au coin suivant, tu tournes <b>la terrasse</b>, jamais l\'immeuble.'],
    [L,'neutre','Finir la formule, tourner la terrasse. Et ne pas regarder en bas.']],
   manches:[
    {t:'gestes', etat:'tordus2', qui:'coinsJaunes', but:'resolu', sur:4, entoure:'ici', compteur:'Vers le ciel',
     consigne:'<b>Deux coins</b> sont de travers. Redresse-les : tout l\'immeuble se rangera avec eux.',
     aide:'Amène un coin de travers devant à droite. Répète la formule jusqu\'à voir son jaune vers le ciel. Puis tourne la terrasse pour amener l\'autre.'},
    {t:'gestes', etat:'tordus3', qui:'coinsJaunes', but:'resolu', sur:4, entoure:'ici', compteur:'Vers le ciel',
     consigne:'<b>Trois coins</b>, maintenant. Garde ton sang-froid jusqu\'au bout.',
     aide:'Un seul coin à la fois, toujours devant à droite. Tant que son jaune n\'est pas vers le ciel, la formule continue.'}],
   fin:[[B,'joie','Mon lit ! Il est revenu tout seul !'],[S,'sourire','Tu n\'as même pas tremblé.']]},

  {id:'8d', nom:'Le dernier étage', epreuve:true,
   intro:[
    [S,'neutre','Tout le dernier étage, d\'un seul coup. Quatre formules, dans l\'ordre.'],
    [L,'neutre','La croix, le manège, la ronde, les derniers coins.']],
   manches:[{t:'gestes', etat:'hautMele', qui:'coinsJaunes', but:'resolu', sur:4, compteur:'Coins vers le ciel',
     consigne:'Les deux premiers étages sont rangés. Termine <b>tout l\'immeuble</b>.'}],
   fin:[[S,'joie','Lou… tu viens de finir un cube !'],['','','À cet instant, la foudre tombe sur le toit.']]},

  {id:'8e', nom:'Le grand retour', epreuve:true,
   intro:[
    ['','','Un éclair, un grondement. Tous les étages tournent à la fois. Quand le silence revient, plus personne n\'est chez soi.'],
    [D,'inquiet','Tout est à refaire…'],
    [B,'inquiet','On ne rentrera jamais.'],
    [L,'neutre','Si. Je connais chaque étage de cet immeuble, et chacun d\'entre vous.'],
    [S,'sourire','On est tous derrière toi.']],
   manches:[{t:'gestes', etat:'melangeBas', qui:'tout', but:'tout', sur:20, compteur:'Rentrés',
     consigne:'Ramène <b>les vingt voisins</b> chez eux, du jardin à la terrasse. Prends ton temps : ta partie est gardée.'}],
   fin:[]}
 ]}
);

/* ce que dit le personnage qui aide, quand l'erreur est classique */
var X=HISTOIRE.erreurs;
X.retourne='Il est au bon endroit, mais <b>à l\'envers</b> : ses deux couleurs sont échangées. Il est parti du mauvais côté. Il faudra le faire ressortir.';
X.palier='Il est à l\'étage du milieu, mais pas entre les deux gardiens de ses couleurs. Vérifie sa couleur de côté <b>et</b> celle du dessus avant de lancer la formule.';
X.jauneMilieu='Celui que tu viens de faire entrer a du <b>jaune</b> : il habite tout en haut. À l\'étage du milieu, personne n\'a de jaune.';
X.delogeMilieu='Ta formule a fait sortir quelqu\'un qui était <b>déjà chez lui</b>. Regarde bien quelle maison est devant à droite, ou devant à gauche, avant de commencer.';
X.ouvert='Les étages du dessous sont ouverts depuis longtemps. La formule a peut-être dérapé. Le bouton « Dernier moment sûr » te ramène avant.';
X.ligneDebout='La ligne était <b>debout</b>, du fond vers toi. La formule n\'a pas pu faire la croix : il fallait d\'abord la coucher, de gauche à droite.';
X.mauvaisL='Le L n\'était pas <b>au fond à gauche</b>, alors il n\'est pas devenu une ligne. Regarde la nouvelle figure et repars de là.';
X.voisinesMal='Les deux voisins bien placés étaient côte à côte, mais pas <b>au fond et à droite</b> : la formule les a déplacés.';
X.rondeMal='Celui qui était à sa place vient d\'en partir. Avant la ronde, il doit être <b>devant à droite</b> : c\'est le seul qui ne bouge pas.';
X.pivot='Stop ! Tant que le bas est mélangé, on ne tourne <b>jamais l\'immeuble entier</b>. Pour changer de coin, tourne seulement la terrasse.';
X.lache='Ce coin n\'est pas fini : son jaune n\'est pas encore vers le ciel. Si tu l\'abandonnes maintenant, le bas ne se réparera pas.';
X.derape='Ce geste n\'est pas dans la formule. Ici, il n\'y a que deux choses à faire : finir la formule, ou tourner la terrasse.';
X.manege='Ici, on ne tourne que <b>la terrasse</b>, comme un manège, ou l\'immeuble entier pour regarder derrière.';
})();
