/* Dresseurs : équipes, dialogues et récompenses */
const withDef=(f,d)=>{f.def=d;return f};
// Armure N (Montrempart) : voir armorHit dans src/familiers.js.
const withArm=(f,n)=>{f.arm=n;return f};
// Givre 1/n (Palais de Givre) : voir frostHit dans src/familiers.js.
const withFrost=(f,n)=>{f.frost=n;return f};
// Mirage n (Mirelac) : n reflets, 1 chance sur n + 1 de toucher le vrai (voir attack dans src/combat.js).
// re : nombre de fois où le Familier peut relancer ses reflets pendant le combat (0 par défaut).
const withMirage=(f,n,re)=>{f.mirage=n;f.mirageMax=n;f.mirageRe0=re||0;return f};
// Marée +k (Port-Sablier) : bonus de dégâts qui monte puis redescend (+0, +k, +2k, +3k, +2k, +k...), voir tideBonus.
const withTide=(f,k)=>{f.tide=k;f.tideN=0;return f};
const TRAINER={lucas:{name:'Lucas',money:240,
  pre:async()=>{await say('Hé, toi ! Toi aussi, tu débutes ? Mon Anguéclair a besoin d\'entraînement !','Lucas')},
  taunt:'Attention, ça va faire des étincelles !',
  foes:()=>[makeFam('angueclair',3)],
  post:async()=>{await say('Wouah... Tu te bats drôlement bien, toi.','Lucas');
    await say('Tiens, prends ça. Moi, je les rate tout le temps de toute façon.','Lucas');
    items.demi+=2;sfx('item');await say(N()+' a reçu 2 Liens ½ !')},
  after:()=>say('Les Familiers Roche ne sentent même pas l\'électricité... J\'aurais dû y penser.','Lucas')},
 malo2:{name:'Malo',money:350,
  pre:async()=>{await say('Hé, '+N()+' ! Je savais que tu passerais par ici. Avant l\'arène, on règle nos comptes !','Malo')},
  taunt:'Mon '+'premier Familier se repose, mais j\'ai lié deux nouveaux compagnons sur la Route 1. Prépare-toi !',
  foes:()=>[makeFam('astreclat',5),makeFam('brumelle',9)],
  post:async(n)=>{await say(F.fraude?'Pff... Tu progresses trop vite. Bonne chance à l\'arène.':'Pff... Tu progresses trop vite. De toute façon, l\'arène est fermée.','Malo');
    await say('Moi, je retourne m\'entraîner. À la prochaine !','Malo')},
  after:()=>{}},
 zoe:{name:'Zoé',money:210,
  pre:async()=>{await say('Bienvenue dans l\'arène ! Ici, même les Défenses ont des virgules. Voyons si tu sais compter !','Zoé')},
  foes:()=>[withDef(makeFam('carpillon',9),.5)],
  post:async()=>{await say('Bien calculé ! Pour ouvrir le portail, regarde l\'étal du marché, juste à côté.','Zoé')},
  after:()=>say('Le cadenas veut un prix exact.','Zoé')},
 bao:{name:'Bao',money:260,
  pre:async()=>{await say('Le prochain portail est plus difficile : il faut rendre la monnaie !','Bao')},
  foes:()=>[withDef(makeFam('galetin',9),1.5)],
  post:async()=>{await say('Tu as gagné. Maître Anselme t\'attend après le dernier portail.','Bao')},
  after:()=>say('Rendre la monnaie, c\'est une soustraction... mais il faut d\'abord savoir ce qu\'on a acheté !','Bao')},
 anselme:{name:'Anselme',money:850,music:'boss',end:'grain',
  pre:async()=>{if(F.anselmeVu)return say('Te revoilà, '+N()+'. Mes Défenses à virgule t\'attendent.','Anselme');F.anselmeVu=true;
    await say('Bienvenue, '+N()+'. Je suis Anselme, chef de l\'arène de Halle-Grain. Ysée m\'a fait prévenir... et tu as démasqué notre tricheur.','Anselme');
    await say('Les Brouilleurs voulaient que je quitte l\'arène pour courir après les fraudeurs. Pendant ce temps, la Pierre du Grain restait sans gardien.','Anselme');
    await say('Mes Familiers Roche ont des Défenses à virgule. Chaque coup se calcule au centième près !','Anselme')},
  taunt:'Que la balance penche du bon côté !',
  foes:()=>{const r=withDef(makeFam('rocaillou',17),3.5);r.atk.push({name:'Poing-Roc',type:'Neutre',pow:8});return [withDef(makeFam('galetin',17),2.5),r]},
  post:async()=>{await say('Quelle précision ! Tu as bien mérité ceci.','Anselme');F.badges=F.badges||[];if(!F.badges.includes('grain'))F.badges.push('grain');
    sfx('catch');await say(N()+' reçoit l\'Emblème du Grain !');
    await say('Anselme pose la main sur une pierre dorée, sous la grande balance. Elle luit faiblement, comme une braise.');
    await say('La Pierre du Grain. Elle brillait comme un soleil, autrefois. Les Brouilleurs ont commencé à en voler des éclats.','Anselme');
    await say('Leur prochaine cible est sûrement Montrempart. Va prévenir Armand. Le garde de la Route 2, au nord-est, te laissera passer.','Anselme');setQuest('route2')},
  after:()=>F.sorel?say('Des copies de Pierres d\'Aube ? Quelle horreur. Sois tranquille : au Tournoi, je veillerai moi-même sur chacune d\'elles.','Anselme')
    :say('Reviens quand tu veux réviser tes nombres à virgule.','Anselme')},
 // ---------- Les Brouilleurs ----------
 brouilleur1:{name:'Brouilleur',money:180,
  pre:async()=>{await say('Halte. Personne ne passe. Ordre du Faussaire.','Brouilleur');await say('Tu as vu la sacoche de la Soigneuse ? Moi non plus. Hé hé...','Brouilleur')},
  taunt:'Un, deux, trois... ou peut-être quatre ? Je ne sais plus compter, et toi non plus !',
  foes:()=>[makeFam('brumelle',9)],
  post:async()=>{await say('Tch... On m\'avait dit que les gamins d\'Ysée ne savaient pas se battre.','Brouilleur');
    await say('Il laisse tomber la sacoche de la Soigneuse et s\'enfuit vers Halle-Grain. Tu la ramasses, pour la lui rendre. Un billet glisse au sol.');
    await say('« Halle-Grain. Faussez les prix. Pendant qu\'ils recomptent, personne ne regardera l\'arène. — F. »');F.sacoche=true;addIndice('route1');setQuest('route1')},
  after:()=>{}},
 fraudeur:{name:'Marchand pressé',money:320,
  pre:async()=>{await say('...Tu sais compter, toi. C\'est bien dommage.','Marchand pressé');await say('Il jette son chapeau de marchand. Dessous, il porte le masque des Brouilleurs.')},
  taunt:'Les nombres, on les tord comme on veut. Toi aussi, je vais te tordre !',
  foes:()=>[makeFam('galetin',13),makeFam('brumelle',13)],
  post:async()=>{await say('Le Faussaire saura que tu fouines... Il sait toujours tout.','Marchand pressé');
    await say('Il abandonne l\'argent de ses ventes sur l\'étal et s\'enfuit vers le nord-est. Ses clients sont remboursés.');
    addIndice('halle');setQuest('arene1')},
  after:()=>{}},
 vesper:{name:'Vesper',money:900,
  pre:async()=>{await say('Tiens. La petite recrue d\'Ysée. Tu as fait du chemin depuis ton village.','Vesper');
    await say('Je suis Vesper. Ces cristaux, on les mine pour le Faussaire. Et les curieux... on s\'en occupe aussi.','Vesper')},
  taunt:'Dans le noir, les nombres se brouillent. Voyons si les tiens tiennent debout.',
  foes:()=>[makeFam('brumelle',25),makeFam('astreclat',25)],
  post:async()=>{await say('Plus coriace que prévu. Mais tu arrives trop tard, '+GR('Gardien','Gardienne')+'.','Vesper');
    await say('À Montrempart, tout est déjà en place. Le Rempart tombera... de l\'intérieur.','Vesper');
    await say('Vesper s\'enfonce dans l\'obscurité. Ses pas s\'éloignent... puis plus rien.');addIndice('grotte');setQuest('montrempart')},
  after:()=>{}},
 brouilleur2:{name:'Brouilleur',money:520,
  pre:async()=>{await say('Encore toi ? Le Faussaire avait raison : les enfants d\'Ysée ne lâchent jamais.','Brouilleur')},
  taunt:'Dans la brume, tu ne vois même pas tes propres Familiers !',
  foes:()=>[makeFam('brumelle',25),makeFam('galetin',25)],
  post:async()=>{await say('Il s\'enfuit dans la brume. Un billet, encore, reste accroché à un rocher :');
    await say('« Givrepic. Volez le bois, cachez-le sous la neige. Qu\'ils aient froid, qu\'ils se disputent, et que la championne reste enfermée. — F. »');addIndice('col');setQuest('givrepic')},
  after:()=>{}},
 alpiniste:{name:'Alpiniste',money:480,
  pre:async()=>{await say('Le col est étroit, et je ne me pousse pour personne. Sauf pour '+GR('un meilleur Gardien','une meilleure Gardienne')+' que moi !','Alpiniste')},
  foes:()=>[makeFam('rocaillou',25),makeFam('galetin',25)],
  post:async()=>{await say('Bien grimpé. Plus haut, des silhouettes masquées sont passées cette nuit, chargées comme des mulets.','Alpiniste')},
  after:()=>say('À Givrepic, on partage tout. Enfin, d\'habitude.','Alpiniste')},
 gardegv1:{name:'Garde de givre',money:500,
  pre:async()=>{await say('Les vasques sont derrière moi. Mais d\'abord, montre-moi que tu sais te battre contre la glace.','Garde de givre')},
  foes:()=>[withFrost(makeFam('carpillon',25),4),withFrost(makeFam('astreclat',25),3)],
  post:async()=>{await say('Le givre n\'aime pas le feu... et il n\'aime pas non plus les bons calculs. Passe.','Garde de givre')},
  after:()=>{}},
 gardegv2:{name:'Garde de givre',money:500,
  pre:async()=>{await say('Les miroirs ne s\'allument que dans le bon ordre. Mais tu ne les verras pas si tu ne me bats pas.','Garde de givre')},
  foes:()=>[withFrost(makeFam('galetin',25),2),withFrost(makeFam('brumelle',25),4)],
  post:async()=>{await say('Un tiers, une moitié... Ne te fie pas à la taille du nombre du bas. Passe.','Garde de givre')},
  after:()=>{}},
 iris:{name:'Iris',money:1500,music:'boss3',end:'givre',
  pre:async()=>{await say('Tu as rendu le feu à mon village, '+N()+'. Sans toi, je serais encore prisonnière de mon propre palais.','Iris');
    await say('Je garde la Pierre du Givre depuis vingt hivers. Je ne la confierai qu\'à quelqu\'un qui me bat. Montre-moi.','Iris')},
  taunt:'Que la glace juge ta valeur !',
  foes:()=>[withFrost(makeFam('brumelle',25),2),withFrost(makeFam('astreclat',25),3),withFrost(makeFam('galetin',25),3),withFrost(makeFam('carpillon',25),2),withFrost(makeFam('rocaillou',25),4)],
  post:async()=>{await say('La glace ne ment pas : tu es digne. Voici l\'Emblème du Givre.','Iris');F.badges=F.badges||[];if(!F.badges.includes('givre'))F.badges.push('givre');
    sfx('catch');await say(N()+' reçoit l\'Emblème du Givre !');await vesperScene()},
  after:()=>say('La Pierre du Givre est à l\'abri, grâce à toi. Mais le Faussaire ne renoncera pas.','Iris')},
 // ---------- Biomes intermédiaires (monde agrandi) ----------
 moissonneuse:{name:'Moissonneuse',money:220,
  pre:async()=>{await say('Hé ! Tu marches sur mon blé ! Pour la peine, un duel !','Moissonneuse')},
  foes:()=>[makeFam('galetin',5),makeFam('carpillon',5)],
  post:async()=>{await say('Bien joué. Un conseil : un seul Familier, même très fort, finit toujours par tomber sur plus fort que lui.','Moissonneuse')},
  after:()=>say('Les Familiers Sève adorent mon blé. On en voit parfois, le jour, entre les épis.','Moissonneuse')},
 pecheur3:{name:'Pêcheur du marais',money:420,
  pre:async()=>{await say('Doucement sur ma passerelle, tu vas effrayer les poissons. Bon, puisque tu es là...','Pêcheur du marais')},
  foes:()=>[makeFam('carpillon',17),makeFam('angueclair',17)],
  post:async()=>{await say('Le marais, c\'est le pays de l\'Onde et de l\'Éclair.','Pêcheur du marais')},
  after:()=>say('Il paraît qu\'un Flotin sauvage vit dans ces eaux noires. Je ne l\'ai jamais attrapé.','Pêcheur du marais')},
 brouilleur6:{name:'Brouilleur',money:460,
  pre:async()=>{await say('On ne traverse pas le marais. Ordre du Faussaire : personne ne doit voir où vont les cristaux.','Brouilleur')},
  foes:()=>[makeFam('brumelle',21),withArm(makeFam('galetin',21),3)],
  post:async()=>{await say('Tch... Les cristaux sont déjà à Montrempart. Tu arriveras trop tard.','Brouilleur')},
  after:()=>{}},
 patineur:{name:'Patineur',money:520,
  pre:async()=>{await say('Sur la glace, on ne s\'arrête qu\'au premier obstacle ! Mais d\'abord, un duel sur la terre ferme.','Patineur')},
  foes:()=>[makeFam('astreclat',25),makeFam('rocaillou',25)],
  post:async()=>{await say('Bravo. Sur le lac, regarde les rochers avant de te lancer : ce sont eux qui t\'arrêtent.','Patineur')},
  after:()=>say('La sortie est au nord-est.','Patineur')},
 samourai:{name:'Samouraï',money:640,
  pre:async()=>{await say('Le chemin de Mirelac passe par Sakuraï. Et à Sakuraï, on salue d\'un duel.','Samouraï')},
  foes:()=>[makeFam('rocaillou',29),withMirage(makeFam('astreclat',25),1),makeFam('carpillon',25)],
  post:async()=>{await say('Ton équipe est bien accordée.','Samouraï')},
  after:()=>say('La doyenne habite la maison rouge, au nord-ouest du hameau.','Samouraï')},
 brouilleur7:{name:'Brouilleur',money:680,
  pre:async()=>{await say('Ces ruines sont à nous. Le Faussaire dit que tout a commencé ici, et que tout finira au Sanctuaire.','Brouilleur')},
  foes:()=>[withTide(makeFam('brumelle',25),2),makeFam('galetin',29)],
  post:async()=>{await say('Va donc à Port-Sablier... De toute façon, la Sirène Grise aura levé l\'ancre avant toi.','Brouilleur')},
  after:()=>{}},
 // ---------- Chapitre 4 : Forêt des Lucioles (Familiers à Mirage) ----------
 illusionniste:{name:'Illusionniste',money:600,
  pre:async()=>{await say('Psst... Tu vois mon Familier ? Tu en es bien '+GR('sûr','sûre')+' ? À Mirelac, on apprend à voir double !','Illusionniste')},
  taunt:'Lequel est le vrai ? Devine... ou compte tes chances !',
  foes:()=>[withMirage(makeFam('brumelle',25),2),makeFam('astreclat',25)],
  post:async()=>{await say('Bien joué ! Avec 2 reflets, tu avais 1 chance sur 3 de toucher. Après un raté, 1 chance sur 2. Et à la fin... c\'est certain !','Illusionniste')},
  after:()=>say('Plus il y a de reflets, plus la chance de toucher le vrai est petite.','Illusionniste')},
 brouilleur3:{name:'Brouilleur',money:640,
  pre:async()=>{await say('Encore toi ! On transporte une cargaison fragile, alors du balai.','Brouilleur')},
  taunt:'Dans la forêt, mes Familiers se dédoublent. Bonne chance !',
  foes:()=>[withMirage(makeFam('brumelle',25),2),withMirage(makeFam('galetin',25),1)],
  post:async()=>{await say('Tch. Fais attention à ce que tu touches, toi. Ces caisses valent plus cher que toi.','Brouilleur');
    await say('Il s\'enfuit vers l\'ouest en serrant une caisse contre lui. Du verre tinte à l\'intérieur.')},
  after:()=>{}},
 randonneuse:{name:'Randonneuse',money:600,
  pre:async()=>{await say('Ah, '+GR('un Gardien','une Gardienne')+' ! Je descends vers Mirelac, moi aussi. Un petit échauffement ?','Randonneuse')},
  foes:()=>[makeFam('galetin',29),makeFam('carpillon',29)],
  post:async()=>{await say('Tu m\'as battue à plate couture. À Mirelac, va voir la place des Repères : chaque dalle a ses coordonnées !','Randonneuse')},
  after:()=>say('À Mirelac, la championne Alba ne se bat jamais sans ses reflets.','Randonneuse')},
 // ---------- Jardin des Reflets (Mirelac) ----------
 reflet1:{name:'Apprenti du Jardin',money:650,
  pre:async()=>{await say('Les mosaïques, c\'était l\'échauffement. Avant le canal, voyons si tu sais viser le vrai !','Apprenti du Jardin')},
  foes:()=>[withMirage(makeFam('astreclat',25),1),withMirage(makeFam('brumelle',25),2)],
  post:async()=>{await say('Passe. Au bord du canal, regarde bien ton reflet : il fait tout comme toi... mais de l\'autre côté.','Apprenti du Jardin')},
  after:()=>{}},
 reflet2:{name:'Apprentie du Jardin',money:680,
  pre:async()=>{await say('Dernière épreuve avant Alba. Personne ne passe sans me battre !','Apprentie du Jardin')},
  foes:()=>[withMirage(makeFam('carpillon',29),1),withMirage(makeFam('rocaillou',25),2)],
  post:async()=>{await say('Alba t\'attend. Elle dit toujours : « Un reflet ne ment jamais sur la distance. »','Apprentie du Jardin')},
  after:()=>{}},
 alba:{name:'Alba',money:1800,music:'boss4',end:'reflet',
  pre:async()=>{await say('Bienvenue, '+N()+'. Je suis Alba. Mosaïques, canal, lanternes : tu as compris le secret de mon jardin. Un reflet est toujours à la même distance de l\'axe.','Alba');
    await say('Mes Familiers, eux, ne montrent jamais un seul visage.','Alba')},
  taunt:'Un vrai, deux reflets. À toi de jouer !',
  foes:()=>[withMirage(makeFam('brumelle',25),2),withMirage(makeFam('astreclat',25),2,1),withMirage(makeFam('angueclair',21),1),withMirage(makeFam('braisot',25),1),withMirage(makeFam('rocaillou',25),1)],
  post:async()=>{await say('Le reflet ne ment jamais... et toi non plus. Voici l\'Emblème des Reflets.','Alba');F.badges=F.badges||[];if(!F.badges.includes('reflet'))F.badges.push('reflet');
    sfx('catch');await say(N()+' reçoit l\'Emblème des Reflets !');
    await say('J\'ai une faveur à te demander. Sorel, notre maître verrier, a disparu hier soir. Sa verrerie est fermée, son four est froid.','Alba');
    await say('Céleste, l\'astronome, l\'a vu passer en courant. Elle vit à l\'observatoire, au nord-ouest du village. Va la voir, je t\'en prie.','Alba');setQuest('sorel')},
  after:()=>say('Le Tournoi approche. Je porterai moi-même la Pierre des Reflets au Sanctuaire.','Alba')},
 // ---------- Chapitre 5 : Côte des Dunes (Familiers à Marée) ----------
 pecheusep:{name:'Pêcheuse à pied',money:640,
  pre:async()=>{await say('Ne marche pas sur mes coques ! Tiens, puisque tu es là : la mer monte, et mes Familiers avec elle !','Pêcheuse à pied')},
  taunt:'Plus le combat dure, plus la marée monte !',
  foes:()=>[withTide(makeFam('carpillon',25),2),makeFam('galetin',25)],
  post:async()=>{await say('La marée : +0, +2, +4, +6, puis elle redescend.','Pêcheuse à pied')},
  after:()=>say('À Port-Sablier, on lit l\'heure des marées sur la grande tour. Les marins ne partent jamais à marée basse.','Pêcheuse à pied')},
 caravanier:{name:'Caravanier',money:660,
  pre:async()=>{await say('Ma caravane traverse les dunes depuis trente ans. Toi, tu traverses mon chemin. Ça se paie !','Caravanier')},
  foes:()=>[makeFam('rocaillou',29),makeFam('astreclat',29)],
  post:async()=>{await say('Bien joué. Cette nuit, une charrette pleine de caisses de verre m\'a doublé à toute allure, vers le port.','Caravanier')},
  after:()=>say('Dans le désert, on compte en jours de marche. Au port, on compte en heures de marée.','Caravanier')},
 brouilleur4:{name:'Brouilleur',money:700,
  pre:async()=>{await say('Le dernier chargement est parti. Tu arrives trop tard, comme d\'habitude.','Brouilleur')},
  taunt:'Le Faussaire a tout calculé. Toi, tu ne calcules rien !',
  foes:()=>[withTide(makeFam('brumelle',25),2),withTide(makeFam('galetin',25),2)],
  post:async()=>{await say('Tch... Va donc au port. De toute façon, la Sirène Grise a déjà levé l\'ancre.','Brouilleur');
    await say('Il s\'enfuit vers les dunes.')},
  after:()=>{}},
 brouilleur5:{name:'Brouilleur',money:720,
  pre:async()=>{await say('Qui t\'a laissé entrer ? Cet entrepôt est à nous, maintenant. Dehors !','Brouilleur')},
  taunt:'La marée monte ! Et elle va te noyer !',
  foes:()=>[withTide(makeFam('astreclat',25),2),withTide(makeFam('carpillon',21),2)],
  post:async()=>{await say('Garde tes papiers, j\'m\'en fiche ! De toute façon, au Tournoi, tout sera déjà joué.','Brouilleur');
    await say('Il file par la porte en abandonnant ses papiers sur le pupitre.')},
  after:()=>{}},
 // ---------- Le navire de la Capitaine Coralie ----------
 matelot1:{name:'Matelot',money:700,
  pre:async()=>{await say('Bienvenue à bord ! Personne ne passe sur le pont avant d\'avoir goûté à la marée !','Matelot')},
  foes:()=>[withTide(makeFam('carpillon',21),2),withTide(makeFam('galetin',25),2)],
  post:async()=>{await say('Bien. Le Second veut que la cale soit pleine avant d\'ouvrir le passage.','Matelot')},
  after:()=>{}},
 matelot2:{name:'Matelote',money:720,
  pre:async()=>{await say('Pas si vite ! La grand-voile est déchirée, et c\'est moi qui garde la toile.','Matelote')},
  foes:()=>[withTide(makeFam('galetin',25),2),withTide(makeFam('astreclat',25),2)],
  post:async()=>{await say('Passe. Pour la voile, pense à ce que mesure la toile, pas à sa longueur.','Matelote')},
  after:()=>{}},
 second:{name:'Le Second',money:760,
  pre:async()=>{await say('Je suis le Second de la Capitaine. Avant de lever l\'ancre, il faut me battre... et savoir compter les tours de cabestan.','Le Second')},
  foes:()=>[withTide(makeFam('rocaillou',25),2),withTide(makeFam('carpillon',25),2)],
  post:async()=>{await say('Joli. La Capitaine t\'attend à la proue.','Le Second')},
  after:()=>{}},
 coralie:{name:'Capitaine Coralie',money:2000,music:'boss5',end:'maree',
  pre:async()=>{await say('Alors c\'est toi, '+GR('le Gardien','la Gardienne')+' qui veut suivre la Sirène Grise ? Je suis Coralie, capitaine de ce navire et championne de Port-Sablier.','Capitaine Coralie');
    await say('Mes Familiers sont des enfants de la marée : à chaque tour, ils frappent plus fort. Si tu traînes, tu coules.','Capitaine Coralie')},
  taunt:'Une vague, puis une plus grosse, puis une plus grosse encore !',
  foes:()=>[withTide(makeFam('galetin',25),2),withTide(makeFam('astreclat',25),2),withTide(makeFam('braisot',25),2),withTide(makeFam('rocaillou',25),2),withTide(makeFam('carpillon',25),2)],
  post:async()=>{await say('Tu as su finir avant que la marée ne monte trop. Voici l\'Emblème des Marées.','Capitaine Coralie');F.badges=F.badges||[];if(!F.badges.includes('maree'))F.badges.push('maree');
    sfx('catch');await say(N()+' reçoit l\'Emblème des Marées ! Cinq emblèmes : assez pour le Tournoi.');
    await say('Je t\'emmène au Sanctuaire. Mais une traversée, ça se prépare : les rations, l\'heure de la marée, la route.','Capitaine Coralie');
    await say('Va voir l\'épicière du marché, le gardien de la Tour des Marées et Bastide, à la Capitainerie. Puis reviens me voir.','Capitaine Coralie');setQuest('expedition')},
  // Après la victoire : le dialogue de départ (src/chapitre5.js).
  after:()=>TALK.coralie()},
 // ---------- Le Tournoi de l'Aube (duels lancés par le héraut, src/tournoi.js) ----------
 // Chaque adversaire mélange les mécaniques des arènes : virgules, Armure, Givre, Mirage, Marée.
 t_lucas:{name:'Lucas',money:900,music:'fight',
  foes:()=>[makeFam('angueclair',41),withArm(makeFam('rocaillou',41),4),withDef(makeFam('galetin',41),3.5)]},
 t_ines:{name:'Inès',money:1000,music:'fight',
  foes:()=>[withMirage(makeFam('brumelle',41),1),withFrost(makeFam('astreclat',41),3),withTide(makeFam('carpillon',37),2)]},
 t_malo:{name:'Malo',money:1500,music:'boss3',
  // Malo garde son tout premier Familier (celui qui bat ton starter) pour la fin.
  foes:()=>[withArm(makeFam('galetin',41),5),withFrost(makeFam('astreclat',41),4),withMirage(makeFam('brumelle',37),1),makeFam(COUNTER[F.starter]||'flotin',33)]},
 vesper3:{name:'Vesper',money:1200,music:'vesper',
  foes:()=>[withMirage(makeFam('brumelle',41),2),withFrost(makeFam('astreclat',41),3),withTide(makeFam('galetin',41),2)]},
 faussaire:{name:'Le Faussaire',money:3000,music:'final',
  foes:()=>[withDef(makeFam('galetin',45),3.5),withArm(makeFam('rocaillou',45),7),withFrost(makeFam('astreclat',45),4),withMirage(makeFam('brumelle',45),2),withTide(makeFam('carpillon',45),2)]},
 // ---------- Route 2 ----------
 ines:{name:'Inès',money:380,
  pre:async()=>{await say('Toi aussi, tu vas à Montrempart ? Là-bas, les Familiers portent des armures !','Inès')},
  taunt:'Voyons si tu as le niveau pour la forteresse !',
  foes:()=>[makeFam('brumelle',17),makeFam('astreclat',17)],
  post:async()=>{await say('Bien joué ! À Montrempart, on dit que l\'armure garde le reste pour elle... Je n\'ai jamais compris ce que ça voulait dire.','Inès')},
  after:()=>say('Le reste... d\'une division, peut-être ? Si tu trouves, reviens me le dire !','Inès')},
 hugo:{name:'Hugo',money:400,
  pre:async()=>{await say('Hé ! On ne passe pas sans un petit duel !','Hugo')},
  foes:()=>[makeFam('galetin',17),makeFam('angueclair',13)],
  post:async()=>{await say('D\'accord, d\'accord, tu as gagné. Prends ces Liens, ils me portent malheur.','Hugo');
    items.demi+=2;sfx('item');await say(N()+' a reçu 2 Liens ½ !')},
  after:()=>say('Montrempart est juste au nord.','Hugo')},
 // ---------- Grotte des Échos ----------
 paul:{name:'Paul',money:420,
  pre:async()=>{await say('Chut ! J\'explore la grotte. Mais un petit duel, ça ne se refuse pas !','Paul')},
  foes:()=>[makeFam('galetin',17),makeFam('brumelle',17)],
  post:async()=>{await say('Bien joué ! Il y a un recoin caché à l\'ouest... si tes yeux s\'habituent au noir.','Paul')},
  after:()=>say('Écoute l\'écho : la grotte répète tout, mais toujours un peu moins fort.','Paul')},
 lou:{name:'Lou',money:440,
  pre:async()=>{await say('Je cherche des cristaux pour Margot, la forgeronne. Toi, tu vas me servir d\'échauffement !','Lou')},
  foes:()=>[makeFam('astreclat',17),makeFam('rocaillou',17)],
  post:async()=>{await say('Tu m\'as eue ! Écoute... des gens masqués creusent près de la sortie nord. Ils prennent les cristaux d\'aube. Fais attention.','Lou')},
  after:()=>say('Les cristaux de cette grotte servent à forger les armures de la forteresse.','Lou')},
 // ---------- Forteresse de Montrempart (Familiers en armure) ----------
 remi:{name:'Soldat Rémi',money:450,music:'fight',
  pre:async()=>{await say('Halte ! Nos Familiers portent l\'armure de Montrempart. Voyons si tu sais la briser !','Soldat Rémi')},
  taunt:'Une Armure 3, une Armure 5... Choisis bien tes coups !',
  foes:()=>[withArm(makeFam('brumelle',25),3),withArm(makeFam('galetin',25),5)],
  post:async()=>{await say('Bien visé ! Passe. Les boucliers de cette salle ont un secret : regarde leurs chiffres...','Soldat Rémi')},
  after:()=>say('Divisible par 3 ? Additionne les chiffres : si la somme est dans la table de 3, c\'est gagné.','Soldat Rémi')},
 yasmine:{name:'Soldate Yasmine',money:480,
  pre:async()=>{await say('Une armure, ça se brise avec le bon nombre. Pas forcément le plus gros !','Soldate Yasmine')},
  foes:()=>[withArm(makeFam('astreclat',25),4),withArm(makeFam('rocaillou',25),5)],
  post:async()=>{await say('Bravo ! L\'intendant a un problème de boulets.','Soldate Yasmine')},
  after:()=>say('Un coup de 8 contre une Armure 3 ? 8 = 3 × 2 + 2 : seuls 6 dégâts passent. Un coup de 3, lui, brise tout !','Soldate Yasmine')},
 armand:{name:'Capitaine Armand',money:1200,music:'boss2',end:'rempart',
  pre:async()=>{await say('Bienvenue dans ma forteresse, '+N()+'. Je suis Armand, capitaine de Montrempart. Des Brouilleurs, ici ? Mes murs sont imprenables.','Capitaine Armand');
    await say('Mes cinq Familiers portent nos meilleures armures : 3, 5, 4, 2 et 9. Aucun Familier ne les brisera toutes à lui seul : il te faudra une vraie équipe !','Capitaine Armand')},
  taunt:'En rang... et à l\'assaut !',
  foes:()=>[withArm(makeFam('angueclair',21),3),withArm(makeFam('galetin',25),5),withArm(makeFam('braisot',25),4),withArm(makeFam('astreclat',25),2),withArm(makeFam('rocaillou',25),9)],
  post:async()=>{await say('Tu as l\'œil pour les multiples. Montrempart n\'a plus de secret pour toi !','Capitaine Armand');F.badges=F.badges||[];if(!F.badges.includes('rempart'))F.badges.push('rempart');
    sfx('catch');await say(N()+' reçoit l\'Emblème du Rempart !');
    await theftScene()},
  after:()=>say('Reviens t\'entraîner quand tu veux.','Capitaine Armand')}};

/* ---------- Dresseurs supplémentaires des routes et des biomes ----------
   [id (= personnage de NPCS), nom, rôle, écus gagnés (centimes), équipe [[Familier, niveau]...], avant le combat,
   provocation, après la victoire, quand on lui reparle ; facultatif : cadeau [objet, nombre]].
   Niveaux calés sur les Familiers sauvages de la zone ; une petite remarque chiffrée dans leurs répliques. */
const DRESSEURS2=[
  ['t_leon','Léon','Randonneur',240,[['galetin',4]],"J'ai fait le tour des Terres d'Aube à pied : 1 250 km ! Un petit combat pour la route ?","Mon Galetin a les pieds solides !","Tu marches moins que moi, mais tu calcules mieux tes attaques.","1 250 km... et 4 de plus aujourd'hui : 1 254 !"],
  ['t_jade','Jade','Écolière',240,[['brumelle',4],['astreclat',4]],"À l'école, on apprend les fractions. Moi, je préfère les combats !","La moitié de mon équipe va te battre... et l'autre moitié aussi !","Deux moitiés battues, ça fait toute mon équipe. Bravo !","Deux demis, ça fait un entier. Même pour les défaites.",['demi',1]],
  ['t_basile','Basile','Garçon de ferme',300,[['carpillon',5],['galetin',5]],"Le fermier m'a dit de garder les champs. Personne ne passe sans un combat !","En avant, mes Familiers des champs !","Bon, tu peux passer. Mais ne marche pas dans le blé !","Le fermier compte ses bottes de blé tous les soirs. Moi, je compte mes défaites."],
  ['t_capucine','Capucine','Cueilleuse',360,[['glandou',9]],"Je cueille les fleurs des champs... et je cueille aussi les Gardiens trop sûrs d'eux !","Mon Glandou pousse plus vite que le blé !","Tu as la main verte pour les combats.","Une fleur sur trois est une marguerite. Je les ai comptées !",['potion',1]],
  ['t_mathis','Mathis','Campeur',480,[['rhinono',17],['astreclat',17]],"Mon feu de camp s'est éteint. Un combat pour se réchauffer ?","Attention, ça va chauffer !","Brr... Je retourne rallumer mon feu.","Il faut 3 bûches par heure pour un feu. Pour une nuit de 10 h... beaucoup de bûches."],
  ['t_elsa','Elsa','Botaniste',540,[['brumelle',17],['carpillon',21]],"Je recense les plantes de la route : 47 espèces ! Et toi, combien de Familiers as-tu vus ?","Mes Familiers poussent bien, tu vas voir !","Je note ta victoire dans mon carnet. Entre deux fougères.","Mon carnet est un tableau : une ligne par plante, une colonne par jour.",['demi',2]],
  ['t_firmin','Firmin','Coupeur de joncs',540,[['angueclair',21],['carpillon',17]],"Les joncs du marais poussent de 2 cm par jour. En une semaine, 14 cm ! Mais d'abord, un combat.","Mes Familiers aiment l'eau trouble !","Tu m'as coupé l'herbe sous le pied.","2 cm par jour... en 30 jours, 60 cm. Le marais ne s'arrête jamais."],
  ['t_noa','Noa','Spéléologue',540,[['chauvolet',21],['galetin',21]],"Chut... L'écho répète tout. Combat ! Combat ! Combat !","Ma lampe éclaire 3 m devant moi. Mes Familiers, eux, voient dans le noir !","L'écho dit : « Bravo... bravo... bravo... »","Une goutte tombe toutes les 5 secondes. J'ai compté jusqu'à 720 : ça fait une heure.",['potion',1]],
  ['t_ophelie','Ophélie','Alpiniste',600,[['galetin',25],['piouchon',21]],"J'ai grimpé 900 m de dénivelé ce matin. Il me reste assez de souffle pour un combat !","Accroche-toi bien !","Je redescends au camp de base...","Le col est à 2 400 m. Il me reste 1 500 m à grimper : je suis partie de 900 m."],
  ['t_victor','Victor','Berger des cimes',660,[['brumelle',29]],"Mes moutons sont restés en bas, mais mon Brumelle me suit partout.","Brumelle, dans la brume, on ne te voit plus !","Mon Brumelle a besoin de repos. Et moi aussi.","Là-haut, la brume se lève vers midi. Ou vers une heure. Ça dépend des jours.",['superpotion',1]],
  ['t_kiro','Kiro','Pêcheur sur glace',600,[['carpillon',25],['angueclair',25]],"Sous la glace, les Familiers Onde dorment. Les miens, ils sont bien réveillés !","Ma glace fait 30 cm d'épaisseur : elle tiendra le choc !","La glace a craqué... mais pas sous mes pieds, heureusement.","Il faut au moins 10 cm de glace pour marcher dessus. Ici, il y en a trois fois plus."],
  ['t_solveig','Solveig','Patineuse',660,[['frimaloup',29],['brumelle',25]],"Sur la glace, on glisse jusqu'au prochain obstacle. Et l'obstacle, aujourd'hui, c'est toi !","Une pirouette, et c'est parti !","Tu as gardé l'équilibre. Pas moi.","Je fais 12 tours de lac par entraînement. Un tour fait 250 m : 3 km en tout !",['demi',2]],
  ['t_lilou','Lilou','Danseuse',720,[['braisot',33],['pousselin',33]],"Un, deux, trois... je compte les temps de ma danse. Tu danses avec moi ?","Et un, et deux, et trois !","Tu as gagné en rythme.","Ma danse a 8 temps. Je la répète 6 fois : 48 temps, sans me tromper !"],
  ['t_aiko','Aiko','Apprentie de Sakuraï',720,[['noctaile',33],['astreclat',33]],"Le maître dit que la patience est une arme. Moi, j'ai surtout mes Familiers !","Les pétales tombent... comme tes Familiers !","Je retourne méditer. Longtemps.","Les cerisiers fleurissent même sans soleil. Le maître dit que c'est une question de proportions.",['superpotion',1]],
  ['t_kenji','Kenji','Moine',720,[['rocaillou',33],['galetin',33]],"La méditation, c'est bien. Mais un combat, c'est mieux pour s'échauffer.","Calme... et fort comme la pierre.","Ta victoire est méritée. Je l'accepte avec sérénité.","Je médite 20 minutes, 3 fois par jour. Une heure de calme en tout."],
  ['t_marin','Marin','Pêcheur à la ligne',780,[['carpillon',33],['angueclair',37]],"Ça ne mord pas, aujourd'hui. Alors je pêche des combats !","Mes Familiers sortent de l'eau, attention !","Ça n'a pas mordu de ton côté non plus... enfin, si, un peu.","Au concours de Port-Sablier, il faut savoir lire une graduation. Moi, je confonds toujours 0,5 et 0,05.",['demi',2]],
  ['t_ilyes','Ilyès','Chasseur de trésors',780,[['rhinocorne',37],['hydrabraise',37]],"Ce trésor est à moi ! Enfin... dès que je l'aurai trouvé. Toi, tu me gênes !","Mes Familiers vont te faire mordre la poussière !","Garde ton trésor, je trouverai le mien.","On dit que le trésor est à 3/4 du chemin. Mais 3/4 de quel chemin ?",['superpotion',1]],
  ['t_zelie','Zélie','Archéologue stagiaire',780,[['galetin',37],['astreclat',37]],"L'archéologue dit qu'il faut tout mesurer. J'ai mesuré tes Familiers : ils ont l'air faibles !","Mesure ça !","Mes mesures étaient fausses. Je recommence.","Une colonne tous les 3,5 m... 9 colonnes, mais seulement 8 intervalles. Je me trompe toujours !"],
  ['t_bertin','Bertin','Mineur',840,[['galetin',41],['rocaillou',41]],"Ici, on creuse depuis 30 ans. Mes Familiers sont durs comme la roche !","Pioche, Familiers, pioche !","Tu as creusé plus profond que moi.","30 ans à creuser 2 m par an : 60 m de galerie. Et toujours pas de trésor.",['cristal',1]],
  ['t_maelle','Maëlle','Géologue',840,[['astreclat',41],['jappeclair',29]],"Les cristaux de la galerie brillent dans le noir. Mes Familiers aussi !","Que la lumière soit !","Tu brilles plus fort que mes cristaux.","Ce cristal pèse 250 g. Quatre comme lui : 1 kg tout rond.",['superpotion',2]]];
for(const [id,nom,role,money,eq,pre,taunt,post,after,cadeau] of DRESSEURS2)TRAINER[id]={name:role+' '+nom,money,taunt,
  pre:async()=>say(pre,nom),foes:()=>eq.map(([f,l])=>makeFam(f,l)),
  post:async()=>{await say(post,nom);if(cadeau){items[cadeau[0]]=(items[cadeau[0]]||0)+cadeau[1];sfx('item');await say(N()+' reçoit '+itemNom(cadeau[0],cadeau[1])+' !')}},
  after:()=>say(after,nom)};
