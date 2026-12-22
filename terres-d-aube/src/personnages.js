/* Sprites et portraits des personnages */
/* ---------- personnages ---------- */
const IM={};
/* Cohérence (revue du 29/11/2026) : un personnage féminin a un sprite féminin et inversement ; deux personnages qui se
   croisent (même ville) n'ont pas la même tête ; Ysée et Maman ont la leur, à elles seules. Tiny Neighbours : Voisin 4,
   5, 9, 10, 12 = filles ou femmes, 2 = grand-mère ; 1, 3, 6, 7, 11, 13, 14, 15 = garçons ou hommes. */
const CHARS={anselme:'Noble',zoe:'Voisin9b',bao:'Monk2',marchand:'Villager2',garde:'GladiatorBlue',nils:'Villager5',vieux:'OldMan',infirmiere:'Princess',malo2:'Hunter',lucas:'Child',soigneuse:'Princess',joueur:'Boy',malo:'Hunter',ysee:'OldWoman',mere:'Woman',lena:'Villager4',bastien:'Master',timeo:'Villager',pecheur:'OldMan3',habitante:'Villager3',
  soigneuse2:'Princess',ines:'FighterRed',hugo:'Monk',sentinelle:'Knight',margot:'Cavegirl2',noe:'EggBoy',infirmiere2:'Princess',marchand2:'Villager6',remi:'SamuraiBlue',yasmine:'RedGladiator',armand:'KnightGold',leo:'Inspector',sergent:'Samurai',intendant:'OldMan2',paul:'Caveman',lou:'Cavegirl',
  fermiere:'Jardiniera',poule1:'AnimalChicken',poule2:'AnimalChicken',chat1:'AnimalCat',crieur:'MonkeyBoxerBlue',fromagere:'Sultan2',musicien:'Monkey',chien:'AnimalDog',
  soldat1:'NinjaGray',soldat2:'NinjaRed',boulanger:'Sultan',chat2:'AnimalCatOrange',
  brouilleur1:'NinjaMasked',apprentie:'EggGirl',fraudeur:'MaskGoldRacoon',vesper:'NinjaDark',malo3:'Hunter',
  gardecol1:'Knight',gardecol2:'Knight',alpiniste:'CamouflageGreen',brouilleur2:'NinjaMasked',ancienne:'Eskimo',enfantgv:'NinjaEskimo',
  marchand3:'Shaman',infirmiere3:'Princess',gardegv1:'NinjaWater',gardegv2:'NinjaBlue',iris:'NinjaBlue2',medic:'Monk',guerisseuse:'Voisin2b',
  // Chapitre 4
  bucheron:'Caveman2',messager:'Tengu2',illusionniste:'NinjaMageOrange',brouilleur3:'NinjaMasked',randonneuse:'NinjaYellow',bucheronne:'CamouflageRed',
  celeste:'SorcererOrange',pecheuse:'MaskFrog',tim:'NinjaFire',mila:'Tengu',habitant4:'ShamanLion',gardeml:'GladiatorBlue',sorel:'Village6',
  infirmiere4:'Princess',marchand4:'NinjaMageBlack',reflet1:'NinjaThunder',reflet2:'NinjaRed2',herboriste:'Spirit',alba:'SorcererBlack',
  // Chapitre 5
  pecheusep:'NinjaGreen',caravanier:'LionBoy',brouilleur4:'NinjaMasked',brouilleur5:'NinjaMasked',sauveteur:'MonkeyBoxerRed',bastide:'Lion',epiciere:'Sultan2',
  marine:'RobotGrey',loup:'Caveman',nour:'LionYellow',mousse:'CaveLion2',infirmiere5:'Princess',marchand5:'Sultan',
  matelot1:'CaveLion',matelot2:'GreenPig',second:'LionOrange',coq:'Pig',coralie:'RedNinja3',
  // Tournoi de l'Aube
  heraut:'Samurai',arbitre:'Noble',malo4:'Hunter',ysee2:'OldWoman',armand2:'KnightGold',iris2:'NinjaBlue2',alba2:'SorcererBlack',coralie2:'RedNinja3',sorel2:'Village6',
  soigneuse3:'Princess',anselme2:'Noble',gardesanct:'Knight',spect1:'Villager',spect2:'Villager3',spect3:'Villager5',spect4:'Monkey',
  malo5:'Hunter',iris3:'NinjaBlue2',ysee3:'OldWoman',sorel3:'Village6',bijoutiere:'Villager4',
  // Biomes intermédiaires
  relayeur:'OldMan2',fermier:'Villager2',moissonneuse:'V3Dame',pecheur3:'OldMan3',brouilleur6:'NinjaMasked',sorciere:'V3Mage',patineur:'NinjaEskimo',glaceuse:'Eskimo',
  soigneuse4:'Princess',doyenne:'Voisin2c',maitrethe:'Monk2',hana:'Tengu',samourai:'Samurai',archeologue:'Inspector',brouilleur7:'NinjaMasked',
  // Faune et passants (Tiny Biomes, Tiny Neighbours : tools/convertir_tiny.py)
  lapin1:'Lapina',lapin2:'Lapinb',lapin3:'Lapinc',renard:'Renarda',ecureuil1:'Ecureuila',ecureuil2:'Ecureuilb',scorpion1:'Scorpiona',scorpion2:'Scorpionc',nomade:'Nomadea',
  // Habitants des maisons où l'on entre (Tiny Neighbours) et clients de l'étal de Rosalie (src/minijeux.js)
  rosalie:'Voisin5a',tom:'Voisin11b',hector:'Voisin1c',lina:'Voisin4a',iselde:'Voisin9b',chat3:'AnimalCat',
  client1:'Voisin2a',client2:'Voisin6c',client3:'Voisin7a',client4:'Voisin8b',client5:'Voisin9c',client6:'Voisin10a',client7:'Voisin13b',client8:'Voisin14c',
  // Côte (Tiny Coast : crabes ; tools/convertir_cote.py) et ferme des Champs (Tiny Farm : vaches, moutons, poules en
  // 4 directions ; cochon Ninja Adventure, de profil : voir PROFIL ; tools/convertir_ferme.py)
  crabe1:'Crabea',crabe2:'Crabeb',crabe3:'Crabec',crabe4:'Crabea',crabe5:'Crabec',
  vache1:'Vachea',vache2:'Vacheb',mouton1:'Moutona',mouton2:'Moutona',mouton3:'Moutonb',cochon1:'Cochon',cochon2:'Cochon',poule3:'Poulea',poule4:'Pouleb',poule5:'Poulec',
  // Dresseurs supplémentaires des routes et des biomes
  t_leon:'Voisin14b',t_jade:'NinjaLeaf',t_basile:'Voisin7b',t_capucine:'Voisin9a',t_mathis:'NinjaBomb',t_elsa:'Voisin12c',t_firmin:'MaskRacoon',t_noa:'Voisin14a',t_ophelie:'Voisin10c',t_victor:'Voisin1b',t_kiro:'Voisin13c',t_solveig:'Voisin4b',t_lilou:'Voisin5c',t_aiko:'Voisin8c',t_kenji:'Voisin1b',t_marin:'Voisin11a',t_ilyes:'Nomadeb',t_zelie:'Voisin12b',t_bertin:'Voisin13a',t_maelle:'Voisin9c',
  cocher_bourg:'Voisin6b',cheval_bourg:'AnimalHorse',cocher_halle:'Voisin6b',cheval_halle:'AnimalHorse',cocher_mr:'Voisin6b',cheval_mr:'AnimalHorse',cocher_gv:'Voisin6b',cheval_gv:'AnimalHorse',cocher_ml:'Voisin6b',cheval_ml:'AnimalHorse',cocher_ps:'Voisin6b',cheval_ps:'AnimalHorse',
  sbire1:'NinjaMasked',sbire2:'NinjaMasked',captive:'Princess',contremaitre:'V3Detective',gelee:'Gelee',zack:'V3Garcon2',patissiere:'Voisin12a',yann:'V3Bucheron',perliere:'Voisin10a',matelot3:'Voisin7c',nageur:'V3Enfant',mathurin:'V3Vieux',vesper4:'NinjaDark',couturiere:'V3Dame2',coiffeur:'V3Punk',octave:'Voisin1a',yuna:'Voisin8a',ewen:'Voisin11c',
  chien_berthe:'Chiena',berthe:'Jardinierb',agathe:'Voisin4c',ume:'Voisin10b',sven:'Voisin15a',juge:'Voisin6c',pecheurps:'PecheurPort'};
// Pêcheurs au travail (Tiny Coast) : planche 32 x 32, lignes bas, gauche, haut, droite ; images lancer, lancer, attente, touche.
const POSE_PECHE={pecheurps:'tc_pecheur4'},PECHE_LIGNE={down:0,left:1,up:2,right:3};
// Petits animaux dessinés de profil, tournés vers la droite : retournés quand ils vont vers la gauche.
const PROFIL={cochon1:1,cochon2:1};
const FACE={'Anselme':'anselme','Zoé':'zoe','Bao':'bao','Gaspard':'marchand','Garde':'garde','Nils':'nils','Vieil homme':'vieux','Infirmière':'infirmiere','Lucas':'lucas','Soigneuse':'soigneuse','Ysée':'ysee','Malo':'malo','Maman':'mere','Léna':'lena','Bastien':'bastien','Timéo':'timeo','Pêcheur':'pecheur','Habitante':'habitante',
  'Inès':'ines','Hugo':'hugo','Sentinelle':'sentinelle','Margot':'margot','Noé':'noe','Odile':'marchand2','Soldat Rémi':'remi','Soldate Yasmine':'yasmine','Capitaine Armand':'armand','Léo':'leo','Sergent':'sergent','Intendant':'intendant','Paul':'paul','Lou':'lou','Fermière':'fermiere','Crieur':'crieur','Fromagère':'fromagere','Musicien':'musicien','Soldat':'soldat1','Soldate':'soldat2','Boulanger':'boulanger','Brouilleur':'brouilleur1','Apprentie':'apprentie','Marchand pressé':'fraudeur','Vesper':'vesper','Alpiniste':'alpiniste','Ancienne':'ancienne','Kaya':'enfantgv','Taïga':'marchand3','Garde de givre':'gardegv1','Iris':'iris','Garde du col':'gardecol1','Infirmier':'medic','Guérisseuse':'guerisseuse',
  'Bûcheron':'bucheron','Messager du Conseil':'messager','Illusionniste':'illusionniste','Randonneuse':'randonneuse','Bûcheronne':'bucheronne','Céleste':'celeste','Pêcheuse':'pecheuse',
  'Tim':'tim','Mila':'mila','Habitant':'habitant4','Garde de Mirelac':'gardeml','Sorel':'sorel','Ninon':'marchand4','Apprenti du Jardin':'reflet1','Apprentie du Jardin':'reflet2','Herboriste':'herboriste','Alba':'alba',
  'Pêcheuse à pied':'pecheusep','Caravanier':'caravanier','Sauveteur':'sauveteur','Bastide':'bastide','Épicière':'epiciere','Gardien de la Tour':'marine',
  'Vieux loup de mer':'loup','Nour':'nour','Mousse':'mousse','Samir':'marchand5','Matelot':'matelot1','Matelote':'matelot2','Le Second':'second','Coq':'coq','Capitaine Coralie':'coralie','Héraut':'heraut','Le Faussaire':'anselme','Garde du Sanctuaire':'gardesanct','Bijoutière':'bijoutiere',
  'Relayeur':'relayeur','Fermier':'fermier','Moissonneuse':'moissonneuse','Pêcheur du marais':'pecheur3','Herboriste du marais':'sorciere','Patineur':'patineur',
  'Pêcheuse des glaces':'glaceuse','Doyenne':'doyenne','Maître de thé':'maitrethe','Hana':'hana','Samouraï':'samourai','Archéologue':'archeologue','Rosalie':'rosalie','Tom':'tom','Hector':'hector','Lina':'lina','Iselde':'iselde','Nomade':'nomade','Berthe':'berthe','Zack':'zack','Clémence':'patissiere','Yann':'yann','Pêcheuse de perles':'perliere','Marin du phare':'matelot3','Nageur':'nageur','Mathurin':'mathurin','Le Contremaître':'contremaitre','Soigneuse prisonnière':'captive','Colette':'couturiere','Max':'coiffeur','Octave':'octave','Yuna':'yuna','Ewen':'ewen','Cocher':'cocher_bourg','Léon':'t_leon','Jade':'t_jade','Basile':'t_basile','Capucine':'t_capucine','Mathis':'t_mathis','Elsa':'t_elsa','Firmin':'t_firmin','Noa':'t_noa','Ophélie':'t_ophelie','Victor':'t_victor','Kiro':'t_kiro','Solveig':'t_solveig','Lilou':'t_lilou','Aiko':'t_aiko','Kenji':'t_kenji','Marin':'t_marin','Ilyès':'t_ilyes','Zélie':'t_zelie','Bertin':'t_bertin','Maëlle':'t_maelle','Juge du concours':'juge','Agathe':'agathe','Umé':'ume','Sven':'sven','Pêcheur du port':'pecheurps'};
const DCOL={down:0,up:1,left:2,right:3};
function drawChar(id,dir,row,x,y,s){let img=IM['c_'+id];if(id==='joueur'&&typeof imgHeros==='function')img=imgHeros()||img;if(!img)return;   // héros personnalisé (src/apparence.js)
  if(POSE_PECHE[id]&&IM[POSE_PECHE[id]]){const t=(frame+hash(id.length,7,3)%4000)%7000,c=t<350?0:t<700?1:t<6000?2:3;
    ctx.drawImage(IM[POSE_PECHE[id]],c*32,PECHE_LIGNE[dir]*32,32,32,x-8,y-5,32,32);return}
  if(img.width<64){s=s||1;const fw=Math.floor(img.width/2),fh=img.height,X=x+Math.round((16-fw)*s/2),Y=y+(16-fh)*s,sx=(Math.floor(frame/320)%2)*fw;   // animaux : 2 images côte à côte
    if(PROFIL[id]&&dir==='left'){ctx.save();ctx.translate(2*X+fw*s,0);ctx.scale(-1,1);ctx.drawImage(img,sx,0,fw,fh,X,Y,fw*s,fh*s);ctx.restore()}
    else ctx.drawImage(img,sx,0,fw,fh,X,Y,fw*s,fh*s);return}
 const rows=img.height/16;s=s||1;ctx.drawImage(img,DCOL[dir]*16,(row%rows)*16,16,16,x,y,16*s,16*s)}
