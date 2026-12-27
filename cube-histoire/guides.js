/* ══════════════════════════════════════════════════════════════
   L'IMMEUBLE QUI TOURNE — les leçons guidées
   Comme le tuto d'un jeu vidéo : une carte à l'écran, le reste du cube
   s'assombrit, et ce dont on parle est en surbrillance. Chaque leçon
   passe avant une mission : ajoute(niveau, numéro de la mission, départ, étapes).

   Une étape :
     t  titre            x  ce qu'on regarde ou ce qu'on bouge
     c  comment faire    p  pourquoi
     vise   en surbrillance (contour blanc)      but  la place à atteindre (doré)
     geste  l'élève joue ces gestes, flèche et main à l'appui (« R U R' U' »)
     demo   le cube les joue tout seul           touche  l'élève doit toucher ça
     pivot  l'élève tourne l'immeuble            etat    on repart d'un autre cube
     cam    'dessous', 'ciel', 'coin' (devant et gauche), 'arriere', 'gauche' : le point de vue se déplace
   Ce qu'on vise :
     haut, bas            une face          etage1, etage0, etage-1   un étage
     gardiens, coins, aretes, lampions, croix (les quatre arêtes du haut)
     WO, WGO              une pièce, par ses couleurs (W Y G B R O)
     WO/W                 une seule de ses fenêtres
     O                    un gardien        en:1,1,0     ce qui est à cet endroit
   Le cube rangé a le jaune en haut, le vert devant, l'orange à droite,
   le rouge à gauche, le bleu derrière.
   ══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var COINS="R U R' U'", DROITE="R U' R' U' F' U F", CROIX="F R U R' U' F'", ARETES="R U R' U R U2 R'", RONDE="U R U' L' U R' U' L", T="R' D' R D";
function envers(s){ return s.split(' ').reverse().map(function(g){ return /2$/.test(g)?g:/'$/.test(g)?g.slice(0,-1):g+"'"; }).join(' '); }
function fois(s,n){ var r=[]; while(n--) r.push(s); return r.join(' '); }
var L=[]; function ajoute(id,avant,etat,etapes){ L.push([id,avant,{t:'guide',etat:etat,etapes:etapes}]); }

/* ─────────── CHAPITRE 1 ─────────── */
ajoute('1a',0,"U U'",[
 {t:'Voici l\'immeuble', x:'C\'est lui que tu commandes. Il a <b>trois étages</b>, et il est fait de petits blocs. Pour l\'instant, je te le montre bien rangé.', c:'Lis chaque carte, puis touche « Suivant ». Quand c\'est à toi de jouer, la carte te le dit.'},
 {t:'Fais le tour', x:'On ne voit jamais tous les côtés en même temps.', c:'Pose ton doigt <b>à côté</b> du cube, dans le vide, et glisse vers la gauche ou vers la droite.', p:'L\'immeuble entier tourne, comme si tu marchais autour. Rien ne se mélange.', pivot:1},
 {t:'En haut : la terrasse', x:'Le dessus de l\'immeuble, avec son centre <b>jaune</b>, s\'appelle <b>la terrasse</b>.', p:'C\'est l\'endroit le plus haut. Quand l\'eau monte, c\'est là qu\'on est à l\'abri.', vise:['haut']},
 {t:'En bas : le jardin', x:'On se penche pour regarder dessous. Le côté <b>blanc</b> est posé sur <b>le jardin</b>.', p:'Le jardin est inondé. Une fenêtre blanche qui regarde vers le bas a les pieds dans l\'eau.', vise:['bas'], cam:'dessous'},
 {t:'Les gardiens', x:'Au centre de chaque côté, il y a <b>un gardien</b>. Il a une porte, et une seule couleur.', p:'Les gardiens ne changent jamais de place entre eux. Ce sont tes <b>repères</b> : le gardien vert dit « ici, c\'est le côté vert ».', vise:['gardiens']},
 {t:'La preuve', x:'Regarde bien : je fais tourner un côté. Tout bouge, sauf le gardien du milieu, qui tourne sur place.', p:'Donc, pour savoir où quelqu\'un habite, on regarde toujours la couleur du gardien.', vise:['O'], demo:"R R'"},
 {t:'Les voisins d\'angle', x:'Dans les coins, il y a des <b>voisins d\'angle</b>. Chacun a <b>trois fenêtres</b>, de trois couleurs.', p:'Les trois fenêtres sont au même voisin. Quand il bouge, elles bougent ensemble.', c:'Touche un voisin d\'angle.', vise:['coins'], touche:'coins', non:'Celui-là n\'est pas dans un coin. Un voisin d\'angle a <b>trois</b> fenêtres, et il brille en ce moment.'},
 {t:'Les voisins à deux fenêtres', x:'Entre deux coins, il y a un voisin qui n\'a que <b>deux fenêtres</b>, de deux couleurs.', c:'Touche un voisin à deux fenêtres.', vise:['aretes'], touche:'aretes', non:'Pas lui. Un voisin à <b>deux</b> fenêtres se trouve entre deux coins, et il brille en ce moment.'},
 {t:'Ceux qu\'on va sauver', x:'En voici un : une fenêtre <b>blanche</b> dessous, une fenêtre <b>verte</b> devant. Il a les pieds dans l\'eau.', p:'Quatre voisins ont deux fenêtres, <b>dont une blanche</b>. Ce sont eux qu\'il faut mettre à l\'abri en premier.', vise:['WG'], cam:'dessous'},
 {t:'À toi de les trouver', x:'Maintenant, l\'orage est passé : tout le monde est mélangé. Mais les couleurs d\'un voisin ne changent jamais.', c:'Cherche les quatre voisins à <b>deux fenêtres</b> qui en ont une <b>blanche</b>. Fais le tour de l\'immeuble, puis touche-les.'}
]);
ajoute('1b',0,"L'",[
 {t:'Ton premier voisin', x:'Il brille avec un <b>contour blanc</b>. Il a deux fenêtres : une blanche, une rouge.', p:'Le contour blanc montre toujours <b>qui tu dois déplacer</b>. Les autres s\'éteignent : tu peux les oublier.', vise:['WR'], cam:'coin'},
 {t:'Où regarde sa fenêtre blanche ?', x:'Sa fenêtre <b>blanche</b> est devant : elle regarde la rue.', p:'Être à l\'abri, c\'est avoir la fenêtre blanche <b>tournée vers le ciel</b>.', vise:['WR/W']},
 {t:'Où doit-il aller ?', x:'Ici, sur la terrasse, juste à côté du gardien jaune.', p:'Le doré montre toujours <b>l\'endroit où il faut arriver</b>.', vise:['WR'], but:['en:-1,1,0']},
 {t:'Fais-le monter', x:'La <b>rangée colorée</b> est celle qui va tourner. Ton voisin est dedans : elle va l\'emporter.', c:'Pose ton doigt <b>sur la rangée colorée</b> et glisse <b>vers le haut</b>, comme la main.', p:'En montant, ce qui regardait devant se retrouve tourné vers le ciel.', vise:['WR'], but:['en:-1,1,0'], geste:"L'"},
 {t:'À l\'abri !', x:'Sa fenêtre blanche regarde le ciel, et il est à côté du gardien jaune. Il est sauvé.', vise:['WR'], but:[]},
 {t:'Et si on se trompe de côté ?', etat:"L'", x:'Retour au départ. Le même voisin touche aussi le côté <b>de devant</b>. Regarde ce qui arrive si on le fait tourner.', vise:['WR'], demo:'F'},
 {t:'Raté, et voici pourquoi', x:'Il est bien monté, mais sa fenêtre blanche regarde <b>toujours la rue</b>.', p:'Quand un côté tourne, les fenêtres de ce côté restent tournées vers toi. Il faut donc tourner <b>l\'autre côté</b>, celui où est sa fenêtre qui n\'est pas blanche.', vise:['WR/W']},
 {t:'À toi', x:'Un autre voisin attend au milieu. Cette fois, <b>pas de flèche</b>.', c:'Demande-toi : où est sa fenêtre blanche ? Quel côté va la tourner vers le ciel ?'}
]);
ajoute('1b',1,"F'",[
 {t:'Tourner le côté de devant', x:'La fenêtre blanche de ce voisin regarde <b>à droite</b>. C\'est donc le côté <b>de devant</b> qui doit tourner.', vise:['WG']},
 {t:'Comment attraper le devant ?', x:'Pour tourner <b>tout le devant</b> d\'un coup, on l\'attrape par le haut.', c:'Pose ton doigt sur <b>le bord de la terrasse</b>, tout devant, et glisse <b>vers la gauche</b>.', p:'La rangée colorée tourne comme une roue face à toi, et ton voisin monte avec elle.', vise:['WG'], but:['en:0,1,1'], geste:"F'"},
 {t:'Encore un de sauvé', x:'Fenêtre blanche vers le ciel, juste à côté du gardien jaune.', p:'Tu sais maintenant tourner la droite, la gauche et le devant.', vise:['WG']}
]);
ajoute('1c',0,"L' R2 U2",[
 {t:'Déjà à l\'abri', x:'Ce voisin est sur la terrasse, fenêtre blanche vers le ciel. Il est sauvé : <b>on ne veut plus le perdre</b>.', vise:['WO']},
 {t:'Le suivant', x:'Celui-ci attend au milieu. Un seul geste suffit pour le faire monter… mais où va-t-il arriver ?', vise:['WR'], cam:'coin'},
 {t:'La place est prise', x:'Il arrivera <b>ici</b>. Et il y a déjà quelqu\'un !', vise:['WR'], but:['en:-1,1,0']},
 {t:'Regarde la catastrophe', x:'Si on le fait monter quand même…', vise:['WR','WO'], demo:"L'"},
 {t:'Il a chassé l\'autre', x:'L\'un est monté, mais l\'autre est tombé derrière l\'immeuble.', p:'Deux voisins ne tiennent pas au même endroit. Celui qui arrive <b>pousse celui qui était là</b>.', vise:['WO'], cam:'gauche'},
 {t:'D\'abord, libérer la place', etat:"L' R2 U2", x:'On recommence, dans le bon ordre. Le voisin déjà sauvé se pousse un peu.', c:'Glisse sur l\'étage du haut, <b>vers la gauche</b>.', p:'Tourner la terrasse déplace ceux qui sont en haut, mais leur fenêtre blanche regarde toujours le ciel. Ils ne risquent rien.', vise:['WO'], geste:'U'},
 {t:'La place est libre', x:'Maintenant, il peut monter.', c:'Glisse la rangée colorée <b>vers le haut</b>.', vise:['WR'], but:['en:-1,1,0'], geste:"L'"},
 {t:'Tous les deux à l\'abri', x:'Regarder si la place est libre, tourner la terrasse, puis faire monter. Toujours dans cet ordre.', vise:['WO','WR']}
]);
ajoute('1d',0,"F' R",[
 {t:'En haut, mais de travers', x:'Il est bien sur la terrasse. Mais sa fenêtre <b>blanche</b> regarde la rue, pas le ciel.', p:'Être en haut ne suffit pas. Il n\'est pas à l\'abri.', vise:['WG/W']},
 {t:'Tourner la terrasse ?', x:'Regarde sa fenêtre blanche pendant que la terrasse fait un tour complet.', vise:['WG'], demo:'U U U U'},
 {t:'Ça ne le retourne pas', x:'Il s\'est promené, mais sa fenêtre blanche regarde toujours dehors.', p:'Pour retourner quelqu\'un, il faut le faire passer par <b>l\'étage du milieu</b>.', vise:['WG/W']},
 {t:'D\'abord, redescendre', x:'On le renvoie au milieu.', c:'Glisse la rangée colorée <b>vers le bas</b>.', p:'Au milieu, il touche deux côtés : tu pourras choisir le bon pour remonter.', vise:['WG'], geste:"R'"},
 {t:'Puis remonter par l\'autre côté', x:'Sa fenêtre blanche regarde à droite. Il remonte donc avec le côté <b>de devant</b>.', c:'Attrape le bord de la terrasse, tout devant, et glisse <b>vers la gauche</b>.', vise:['WG'], but:['en:0,1,1'], geste:"F'"},
 {t:'Le voilà à l\'endroit', x:'Il est descendu par un côté, et remonté par l\'autre. C\'est ce qui l\'a retourné.', vise:['WG']}
]);

/* ─────────── CHAPITRE 2 ─────────── */
ajoute('2a',0,'R2',[
 {t:'Il veut rentrer', x:'Le jardin est sec. Ce voisin a une fenêtre blanche : il habite <b>côté jardin</b>, tout en bas.', vise:['WO']},
 {t:'Sa maison est juste en dessous', x:'Tout en bas du même côté. Il y a <b>deux étages</b> à descendre.', vise:['WO'], but:['en:1,-1,0']},
 {t:'Un demi-tour, première moitié', x:'Une descente complète s\'appelle un <b>demi-tour</b> : on fait deux fois le même geste.', c:'Glisse la rangée colorée <b>vers le haut</b>. Une première fois…', vise:['WO'], but:['en:1,-1,0'], geste:'R'},
 {t:'Deuxième moitié', x:'Il est passé derrière. Il est à mi-chemin.', c:'… et une <b>deuxième fois</b>, dans le même sens.', p:'Après un demi-tour, ce qui regardait le ciel regarde le sol.', vise:[], but:['en:1,-1,0'], geste:'R'},
 {t:'Chez lui', x:'Ses fenêtres <b>s\'allument</b> : il est rentré chez lui.', p:'Une fenêtre allumée veut toujours dire « cette personne est à sa place ».', vise:['WO']}
]);
ajoute('2b',0,'R2 U',[
 {t:'Une adresse, deux couleurs', x:'Les couleurs d\'un voisin, c\'est son <b>adresse</b>. La fenêtre <b>blanche</b> dit : « j\'habite tout en bas, côté jardin ».', vise:['WO/W']},
 {t:'La deuxième couleur', x:'L\'autre fenêtre, sur le côté, est <b>orange</b>. Elle dit : « j\'habite du côté du gardien orange ».', vise:['WO/O']},
 {t:'Trouver le gardien', x:'Le voilà : même couleur, même côté.', c:'Touche le gardien orange.', vise:['WO/O','O'], touche:'O', non:'Cherche la <b>porte</b>, au centre du côté orange.'},
 {t:'Pour l\'instant, il est mal placé', x:'Il est au-dessus du gardien <b>vert</b>. S\'il descendait ici, il arriverait chez quelqu\'un d\'autre.', vise:['WO','G']},
 {t:'Amène-le au bon endroit', x:'La terrasse tourne, jusqu\'à ce que sa fenêtre orange soit <b>au-dessus du gardien orange</b>.', c:'Glisse l\'étage du haut <b>vers la droite</b>.', p:'Les gardiens ne bougent pas : c\'est au voisin d\'aller vers le sien.', vise:['WO','O'], but:['en:1,1,0'], geste:"U'"},
 {t:'Orange sur orange', x:'La fenêtre et la porte ont la même couleur. Il peut descendre.', c:'Un demi-tour : <b>deux fois</b> le même geste.', vise:['WO'], but:['en:1,-1,0'], geste:'R R'},
 {t:'La lumière s\'allume', x:'Blanc en bas, orange du côté orange : il est chez lui.', p:'Lire l\'adresse, tourner la terrasse, descendre. C\'est tout le chapitre.', vise:['WO','O']}
]);

/* ─────────── CHAPITRE 3 ─────────── */
ajoute('3a',0,envers(COINS),[
 {t:'Un voisin d\'angle', x:'Il a <b>trois</b> fenêtres. Son adresse a donc trois couleurs.', vise:['WGO']},
 {t:'Le blanc', x:'Comme pour les autres, <b>blanc</b> veut dire : « tout en bas, côté jardin ».', vise:['WGO/W']},
 {t:'Les deux autres couleurs', x:'<b>Vert</b> et <b>orange</b>. Il touche donc le côté vert <b>et</b> le côté orange.', vise:['WGO/G','WGO/O','G','O']},
 {t:'Entre les deux gardiens', x:'Un seul angle, tout en bas, est à la fois du côté vert et du côté orange.', c:'Touche l\'angle du bas, <b>entre</b> le gardien vert et le gardien orange.', vise:['G','O'], touche:'en:1,-1,1', non:'Pars du gardien vert et du gardien orange : l\'angle cherché est entre les deux, à l\'étage <b>du bas</b>.'},
 {t:'C\'est là !', x:'Vert d\'un côté, orange de l\'autre, blanc dessous.', p:'Peu importe où il se trouve et comment il est tourné : ses trois couleurs donnent toujours la même adresse.', vise:['WGO'], but:['en:1,-1,1']}
]);
ajoute('3c',0,envers(COINS),[
 {t:'Le problème', x:'Ce voisin habite juste en dessous. Mais si on tourne tout de suite le côté droit, on <b>casse la croix</b>.', vise:['WGO'], but:['en:1,-1,1']},
 {t:'L\'idée de Sacha', x:'On <b>ouvre</b> le côté droit, on fait <b>entrer</b> le voisin, on <b>referme</b>, puis on remet la terrasse.', p:'La croix se casse quand on ouvre, et se répare quand on referme. Le voisin, lui, est entré.', vise:['WGO'], but:['en:1,-1,1']},
 {t:'Regarde-la une fois', x:'Je la joue lentement. Suis le voisin des yeux.', vise:['WGO'], demo:COINS},
 {t:'Il est rentré', x:'Quatre gestes, et la croix est intacte. Une suite de gestes comme celle-ci s\'appelle une <b>formule</b>.', c:'À toi de la jouer, geste par geste.', vise:['WGO']}
]);
ajoute('3e',0,envers(fois(COINS,3)),[
 {t:'Bien placé, mal tourné', x:'Il est au-dessus de chez lui. Regarde sa fenêtre <b>blanche</b> : elle ne regarde pas du même côté que tout à l\'heure.', vise:['WGO/W'], but:['en:1,-1,1']},
 {t:'Une formule', x:'On joue la formule en entier.', c:'Suis les flèches, <b>quatre gestes</b>.', vise:['WGO'], geste:COINS},
 {t:'De travers', x:'Il est chez lui, mais sa fenêtre blanche n\'est pas dessous. Ses fenêtres <b>restent éteintes</b>.', p:'La formule le fait entrer, et le tourne un peu à chaque passage.', vise:['WGO']},
 {t:'On recommence', x:'La formule le fait ressortir…', c:'Encore quatre gestes, jusqu\'au bout.', vise:['WGO'], geste:COINS},
 {t:'… et rentrer', x:'Il est de nouveau au-dessus, mais tourné autrement. Encore une.', c:'Quatre gestes.', vise:['WGO'], but:['en:1,-1,1'], geste:COINS},
 {t:'Allumé !', x:'Cette fois, la fenêtre blanche est dessous. C\'est le signal pour s\'arrêter.', p:'La règle : on finit <b>toujours</b> les quatre gestes, puis on regarde s\'il est allumé.', vise:['WGO']}
]);
ajoute('3f',0,envers(COINS)+' U y',[
 {t:'Lis son adresse', x:'Blanc, vert et orange. Il habite en bas, entre le gardien vert et le gardien orange.', vise:['WGO'], cam:'gauche'},
 {t:'Sa maison est à gauche', x:'La voici, entre les deux gardiens. Or la formule ne fait entrer que dans l\'angle <b>devant à droite</b>.', vise:['G','O'], but:['en:-1,-1,1'], cam:'coin'},
 {t:'1. Tourne l\'immeuble', x:'On amène la <b>maison</b> devant à droite.', c:'Glisse <b>à côté</b> du cube, <b>vers la droite</b>.', p:'L\'immeuble entier tourne : rien ne se dérange.', vise:['G','O'], but:['en:-1,-1,1'], geste:"y'"},
 {t:'2. Tourne la terrasse', x:'La maison est bien placée. On amène maintenant le <b>voisin</b> juste au-dessus.', c:'Glisse l\'étage du haut <b>vers la droite</b>.', p:'Dans l\'autre ordre, le voisin repartirait avec l\'immeuble.', vise:['WGO'], but:['en:1,1,1'], geste:"U'"},
 {t:'3. La formule', x:'Le voisin est au-dessus de chez lui, devant à droite. Tout est prêt.', c:'Les quatre gestes de la formule.', vise:['WGO'], but:['en:1,-1,1'], geste:COINS},
 {t:'L\'immeuble, la terrasse, la formule', x:'Trois étapes, toujours dans cet ordre.', vise:['WGO']}
]);

/* ─────────── CHAPITRE 4 ─────────── */
ajoute('4a',0,"U U'",[
 {t:'L\'étage du milieu', x:'Ni la terrasse, ni le jardin : juste entre les deux.', vise:['etage0']},
 {t:'Quatre voisins', x:'Les gardiens sont déjà chez eux. Il reste <b>quatre</b> voisins, aux quatre angles de cet étage. Ils n\'ont que deux fenêtres.', vise:['GO','GR','BO','BR']},
 {t:'Regarde ses couleurs', x:'Celui-ci est <b>vert</b> et <b>orange</b>. Il ne touche ni le haut, ni le bas.', p:'Cherche ce que ces quatre voisins ont en commun : ça te permettra de les reconnaître n\'importe où.', vise:['GO']}
]);
ajoute('4b',0,envers(DROITE),[
 {t:'Lire son adresse', x:'Une fenêtre <b>verte</b>, une fenêtre <b>orange</b>.', vise:['GO'], cam:'coin'},
 {t:'Entre deux gardiens', x:'Il habite là où le côté vert et le côté orange <b>se touchent</b>, à l\'étage des gardiens.', c:'Touche sa maison, entre les deux portes.', vise:['G','O'], touche:'en:1,0,1', non:'Sa maison est à la même hauteur que les portes, <b>pile entre</b> la verte et l\'orange.'},
 {t:'Trouvé', x:'Vert d\'un côté, orange de l\'autre.', vise:['GO'], but:['en:1,0,1']}
]);
ajoute('4c',0,envers(DROITE),[
 {t:'Il habite à droite', x:'Sa maison est devant, à droite.', vise:['GO'], but:['en:1,0,1']},
 {t:'Mais il attend à gauche', x:'Il est <b>le plus loin possible</b> de chez lui.', p:'La formule commence par faire tourner la terrasse vers lui. S\'il était déjà devant, elle l\'emporterait trop loin.', vise:['GO']},
 {t:'Un passager', x:'La formule va aussi faire sortir ce coin <b>blanc</b>, puis le faire rentrer avec lui.', p:'Pendant quelques gestes, le rez-de-chaussée a l\'air cassé. C\'est normal.', vise:['WGO']}
]);
ajoute('4e',0,envers(DROITE)+' U2',[
 {t:'1. Sa couleur de côté', x:'Sur le côté, il est <b>vert</b>. Son point de départ est donc au-dessus du gardien vert.', vise:['GO/G','G']},
 {t:'Amène-le au-dessus', x:'Vert au-dessus de vert.', c:'Glisse l\'étage du haut <b>vers la gauche</b>.', vise:['GO','G'], but:['en:0,1,1'], geste:'U'},
 {t:'2. Sa couleur du dessus', x:'Vers le ciel, il est <b>orange</b>. Le gardien orange est <b>à droite</b> : il habite donc à droite.', p:'La couleur de côté dit où commencer. La couleur du dessus dit de quel côté partir.', vise:['GO/O','O'], but:['en:1,0,1']},
 {t:'3. L\'élan', x:'Il habite à droite : il s\'éloigne vers la <b>gauche</b>.', c:'Glisse l\'étage du haut <b>vers la gauche</b>.', vise:['GO'], geste:'U'},
 {t:'4. La formule de droite', x:'Tu la connais. Suis les flèches encore une fois.', c:'Sept gestes.', vise:['GO'], but:['en:1,0,1'], geste:DROITE},
 {t:'Rentré', x:'Le gardien, le côté, l\'élan, la formule. S\'il avait habité à gauche, tu aurais joué la formule du miroir.', vise:['GO']}
]);

/* ─────────── CHAPITRE 5 ─────────── */
ajoute('5a',0,envers(CROIX),[
 {t:'Les quatre lampions', x:'Sur la terrasse, on regarde seulement les quatre voisins à <b>deux fenêtres</b>, autour du gardien jaune.', vise:['croix','Y'], cam:'ciel'},
 {t:'Les coins ne comptent pas', x:'Un coin jaune peut te tromper. Pour l\'instant, fais comme s\'il n\'existait pas.', vise:['coinsHaut'], cam:'ciel'},
 {t:'Ceux qui sont jaunes', x:'Ici, <b>deux</b> lampions sont tournés vers le ciel, de part et d\'autre du gardien. Avec lui, ils dessinent une <b>ligne</b>.', vise:['lampions','Y'], cam:'ciel'},
 {t:'Une autre figure', etat:envers(CROIX+' U '+CROIX), x:'Deux lampions aussi, mais côte à côte. Avec le gardien, ils dessinent un <b>L</b>.', vise:['lampions','Y'], cam:'ciel'}
]);
ajoute('5c',0,envers(CROIX)+' U',[
 {t:'Une ligne debout', x:'La ligne va du fond <b>vers toi</b>. Dans ce sens, la formule ne donnera pas la croix.', vise:['lampions','Y'], cam:'ciel'},
 {t:'On la couche', x:'Il faut un lampion à gauche et un lampion à droite.', c:'Glisse l\'étage du haut <b>vers la droite</b>.', p:'Tourner la terrasse ne change pas la figure, seulement sa position.', vise:['lampions'], but:['en:-1,1,0','en:1,1,0'], geste:"U'"},
 {t:'La formule de la croix', x:'La ligne est couchée. C\'est le moment.', c:'Six gestes.', vise:['lampions'], geste:CROIX},
 {t:'La croix jaune', x:'Les quatre lampions regardent le ciel.', p:'Regarder la figure, la placer, jouer la formule. Pour un L, la place est au fond à gauche.', vise:['croix','Y']}
]);

/* ─────────── CHAPITRE 6 ─────────── */
var PRET="U' "+envers(ARETES);
ajoute('6a',0,PRET+' U',[
 {t:'La croix est faite', x:'Vus du ciel, les quatre lampions sont jaunes. Rien à redire.', vise:['croix','Y'], cam:'ciel'},
 {t:'Mais sur les côtés…', x:'Regarde sa fenêtre <b>de côté</b>, puis la porte juste en dessous. Les couleurs ne sont pas les mêmes.', p:'Il est tourné vers le ciel, mais devant le mauvais gardien.', vise:['en:0,1,1/cote','G']},
 {t:'Tourne le manège', x:'On cherche une position où <b>deux</b> voisins ont la couleur de leur gardien.', c:'Glisse l\'étage du haut <b>vers la droite</b>.', vise:['croix'], geste:"U'"},
 {t:'En voici un', x:'Orange au-dessus d\'orange. Et le deuxième ?', vise:['YO','O']},
 {t:'Il était derrière', x:'Bleu au-dessus de bleu. Il faut toujours faire le tour pour vérifier.', vise:['YO','O','YB','B'], cam:'arriere'}
]);
ajoute('6d',0,PRET+' y',[
 {t:'Les deux bons', x:'Ils ont déjà la couleur de leur gardien, et ils sont <b>côte à côte</b> : un devant, un à droite.', vise:['YO','YB','O','B']},
 {t:'Où les mettre ?', x:'La formule veut les trouver <b>au fond</b> et <b>à droite</b>.', c:'Glisse <b>à côté</b> du cube, <b>vers la droite</b>.', p:'On tourne l\'immeuble entier : les deux bons restent devant leur gardien.', vise:['YO','YB'], but:['en:1,1,0','en:0,1,-1'], geste:"y'"},
 {t:'La formule des arêtes', x:'Le côté droit monte, descend, monte, descend. La terrasse va toujours vers la gauche.', c:'Huit gestes.', vise:['croix'], geste:ARETES},
 {t:'Un dernier tour', x:'Ils sont tous décalés du même quart de tour.', c:'Glisse l\'étage du haut <b>vers la gauche</b>.', vise:['croix'], geste:'U'},
 {t:'Chacun devant son gardien', x:'Les quatre branches ont la couleur de leur porte.', vise:['YO','YG','YR','YB','O','G']}
]);

/* ─────────── CHAPITRE 7 ─────────── */
var TORDU=fois(T,2)+' U '+fois(T,4)+" U'";
ajoute('7a',0,TORDU,[
 {t:'Un coin de travers', x:'Il est <b>jaune, vert et orange</b>. Son jaune ne regarde pas le ciel.', vise:['YGO']},
 {t:'Les gardiens autour de lui', x:'Le jaune, le vert et l\'orange. <b>Les mêmes trois couleurs !</b>', p:'Il est donc à la bonne adresse. Il est seulement mal tourné, et ça, on s\'en occupera à la fin.', vise:['YGO','Y','G','O']},
 {t:'Et celui-ci ?', etat:TORDU+' '+envers(RONDE), x:'Compare ses trois fenêtres avec les trois gardiens qui l\'entourent.', p:'Une seule couleur différente, et ce n\'est pas chez lui.', vise:['en:-1,1,1','Y','G','R']}
]);
ajoute('7d',0,TORDU+' '+envers(RONDE)+' y',[
 {t:'Celui qui est à sa place', x:'Jaune, vert, orange : il est entre ses trois gardiens. Mais il est devant <b>à gauche</b>.', vise:['YGO','G','O']},
 {t:'Devant à droite', x:'C\'est le seul endroit que la ronde ne déplace pas.', c:'Glisse <b>à côté</b> du cube, <b>vers la droite</b>.', p:'On tourne l\'immeuble, pas la terrasse : sinon, il quitterait ses gardiens.', vise:['YGO'], but:['en:1,1,1'], geste:"y'"},
 {t:'La ronde', x:'Les trois autres coins échangent leurs places.', c:'Huit gestes.', vise:['YGO'], geste:RONDE},
 {t:'Chacun dans son angle', x:'Ils sont tous à la bonne adresse, même si certains sont de travers.', vise:['coinsHaut']}
]);

/* ─────────── CHAPITRE 8 ─────────── */
var DEUX=fois(T,4)+' U '+fois(T,2)+" U'";
ajoute('8a',0,DEUX,[
 {t:'On travaille toujours ici', x:'Le coin <b>devant à droite, en haut</b>. Dans tout le chapitre, on ne redresse que celui qui est à cet endroit.', vise:['en:1,1,1']},
 {t:'Son jaune', x:'Il regarde sur le côté. On veut qu\'il regarde <b>le ciel</b>.', vise:['YGO/Y']},
 {t:'Un nouvel étage tourne', x:'La formule fait tourner la droite, et l\'étage <b>du bas</b>.', p:'Tout le bas va se mélanger. C\'est prévu : ne t\'arrête pas.', vise:['etage-1']}
]);
ajoute('8c',0,DEUX,[
 {t:'Le premier coin', x:'Il est de travers, devant à droite.', c:'La formule, <b>deux fois</b>. Regarde son jaune.', vise:['YGO'], geste:fois(T,2)},
 {t:'Il est droit', x:'Son jaune regarde le ciel : on arrête la formule ici.', p:'S\'il était encore de travers, on aurait continué.', vise:['YGO/Y']},
 {t:'Et le bas ?', x:'Il est tout mélangé. <b>On n\'y touche pas</b>, et on ne tourne pas l\'immeuble.', p:'Quand le dernier coin sera redressé, tout reviendra en place.', vise:['etage-1']},
 {t:'Le coin suivant', x:'On l\'amène <b>au même endroit</b>, devant à droite.', c:'Glisse l\'étage du haut <b>vers la gauche</b>.', p:'Seule la terrasse a le droit de tourner entre deux formules.', vise:['en:1,1,-1'], but:['en:1,1,1'], geste:'U'},
 {t:'Et on recommence', x:'La formule, jusqu\'à voir son jaune vers le ciel. Pour celui-ci, il en faudra quatre.', p:'Toujours une formule <b>entière</b>, puis on regarde.', vise:['en:1,1,1']}
]);

/* on range chaque leçon juste avant sa mission (de la fin vers le début, pour ne pas décaler les numéros) */
L.reverse().forEach(function(g){ HISTOIRE.chapitres.forEach(function(C){ C.niveaux.forEach(function(N){ if(N.id===g[0]) N.manches.splice(g[1],0,g[2]); }); }); });
})();
