/* DONNÉES — Familiers, types, table des multiplicateurs, attaques apprises
   Statistiques de base (niveau 5) : pv, def (Défense), att (Attaque, notée ATQ), vit (Vitesse, VIT).
   (Les DÉF ont toutes pris +2 avec l'arrivée de l'ATQ, pour garder des combats de même durée.)
   Dégâts = (Puissance + ATQ) × multiplicateur − DÉF. Le plus rapide (VIT) attaque en premier.
   acc : précision en % (100 si absente). eff : attaque de statistique (pas de dégâts). */
const FAM={
  braisot:{name:'Braisot',type:'Flamme',pv:20,def:3,att:3,vit:6,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Flammèche',type:'Flamme',pow:9}],desc:'Puissant, mais fragile.'},
  flotin:{name:'Flotin',type:'Onde',pv:22,def:4,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Bulle',type:'Onde',pow:7}],desc:'Équilibré, il s\'adapte à tout.'},
  pousselin:{name:'Pousselin',type:'Sève',pv:24,def:5,att:1,vit:3,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Fouet-Liane',type:'Sève',pow:6}],desc:'Très solide, mais ses attaques sont plus faibles.'},
  carpillon:{name:'Carpillon',type:'Onde',pv:16,def:2,att:1,vit:6,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Bulle',type:'Onde',pow:5}],desc:'Il frétille dans les flaques et les mares.'},
  galetin:{name:'Galetin',type:'Roche',pv:20,def:4,att:1,vit:2,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Jet-Pierre',type:'Roche',pow:6}],desc:'Lent, mais dur comme un caillou.'},
  brumelle:{name:'Brumelle',type:'Ombre',pv:18,def:3,att:2,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Ombre-Vive',type:'Ombre',pow:6}],desc:'Elle ne sort que des herbes les plus sombres.'},
  astreclat:{name:'Astréclat',type:'Cristal',pv:24,def:3,att:2,vit:4,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Éclat',type:'Cristal',pow:6}],desc:'Une étoile tombée qui brille au soleil.'},
  rocaillou:{name:'Rocaillou',type:'Roche',pv:24,def:5,att:2,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:7}],desc:'Un poing de pierre qui ne recule jamais.'},
  angueclair:{name:'Anguéclair',type:'Éclair',pv:16,def:3,att:2,vit:8,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Étincelle',type:'Éclair',pow:5}],desc:'Une anguille qui crépite d\'électricité.'}
};
/* Nouveaux Familiers (pack « Monsters », style Game Boy Color : face du pack, dos = face retournée, voir
   tools/convertir_monstres.py). Neuf familles qui évoluent (evo : {en, niv}) : 1er stade faible, dernier stade au
   niveau des Familiers de départ (qui, eux, n'évoluent pas, faute d'images). Deux familles Vent (le type n'avait
   aucun Familier). Num : numéro de l'image dans le pack. */
Object.assign(FAM,{
  piouchon:{name:'Piouchon',type:'Vent',pv:16,def:2,att:1,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Rafale',type:'Vent',pow:5}],evo:{en:'plumaigle',niv:25},num:23,desc:'Un poussin qui gonfle ses plumes pour paraître plus grand.'},
  plumaigle:{name:'Plumaigle',type:'Vent',pv:20,def:3,att:2,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:6}],evo:{en:'coqtempete',niv:45},num:24,desc:'Il plane au-dessus des champs. Rien ne lui échappe.'},
  coqtempete:{name:'Coqtempête',type:'Vent',pv:24,def:4,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:7}],num:25,desc:'Son chant lève le vent... et parfois les toits.'},
  plumeau:{name:'Plumeau',type:'Vent',pv:17,def:2,att:1,vit:6,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Rafale',type:'Vent',pow:5}],evo:{en:'brisette',niv:25},num:45,desc:'Une boule de duvet qui suit la brise de la mer.'},
  brisette:{name:'Brisette',type:'Vent',pv:21,def:3,att:2,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:6}],evo:{en:'albatempete',niv:45},num:46,desc:'Elle danse au bord des falaises, les jours de vent.'},
  albatempete:{name:'Albatempête',type:'Vent',pv:25,def:4,att:3,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:7}],num:47,desc:'Ses ailes immenses annoncent l\'orage aux marins.'},
  glandou:{name:'Glandou',type:'Sève',pv:18,def:3,att:1,vit:3,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Fouet-Liane',type:'Sève',pow:5}],evo:{en:'bulbillon',niv:25},num:18,desc:'Un gland qui a décidé de marcher tout seul.'},
  bulbillon:{name:'Bulbillon',type:'Sève',pv:22,def:4,att:2,vit:3,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Fouet-Liane',type:'Sève',pow:6}],evo:{en:'chenaieul',niv:45},num:19,desc:'Il pousse d\'un centimètre par jour, même la nuit.'},
  chenaieul:{name:'Chênaïeul',type:'Sève',pv:27,def:5,att:3,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Fouet-Liane',type:'Sève',pow:7}],num:20,desc:'Un vieux chêne qui se souvient de tout.'},
  rhinono:{name:'Rhinono',type:'Roche',pv:18,def:3,att:1,vit:3,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Jet-Pierre',type:'Roche',pow:5}],evo:{en:'rhinocorne',niv:25},num:13,desc:'Il fonce sur tout ce qui bouge... puis s\'endort.'},
  rhinocorne:{name:'Rhinocorne',type:'Roche',pv:22,def:4,att:2,vit:3,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:6}],evo:{en:'mammouroc',niv:45},num:14,desc:'Sa corne d\'or brille au soleil des Ruines.'},
  mammouroc:{name:'Mammouroc',type:'Roche',pv:27,def:5,att:3,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:7}],num:15,desc:'Quand il marche, la terre tremble jusqu\'au village.'},
  givrot:{name:'Givrot',type:'Cristal',pv:17,def:2,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Éclat',type:'Cristal',pow:5}],evo:{en:'frimaloup',niv:25},num:5,desc:'Un louveteau au poil couvert de givre.'},
  frimaloup:{name:'Frimaloup',type:'Cristal',pv:21,def:3,att:2,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Éclat',type:'Cristal',pow:6}],evo:{en:'crocglace',niv:45},num:6,desc:'Il hurle à la lune, et l\'eau gèle autour de lui.'},
  crocglace:{name:'Crocglace',type:'Cristal',pv:25,def:4,att:3,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Éclat',type:'Cristal',pow:7}],num:7,desc:'Ses crocs de glace ne fondent jamais.'},
  chauvolet:{name:'Chauvolet',type:'Ombre',pv:16,def:2,att:1,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Ombre-Vive',type:'Ombre',pow:5}],evo:{en:'noctaile',niv:25},num:31,desc:'Il dort la tête en bas, au fond des grottes.'},
  noctaile:{name:'Noctaile',type:'Ombre',pv:20,def:3,att:2,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:6}],evo:{en:'vampirome',niv:45},num:32,desc:'Ses ailes ne font aucun bruit.'},
  vampirome:{name:'Vampirôme',type:'Ombre',pv:24,def:4,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:7}],num:33,desc:'Le seigneur des grottes. Même les Brouilleurs l\'évitent.'},
  etincelou:{name:'Étincelou',type:'Éclair',pv:16,def:2,att:2,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Étincelle',type:'Éclair',pow:5}],evo:{en:'jappeclair',niv:25},num:42,desc:'Un chiot dont le poil crépite quand on le caresse.'},
  jappeclair:{name:'Jappéclair',type:'Éclair',pv:20,def:3,att:2,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Étincelle',type:'Éclair',pow:6}],evo:{en:'tonnerrok',niv:45},num:43,desc:'Il aboie, et les lanternes s\'allument.'},
  tonnerrok:{name:'Tonnerrok',type:'Éclair',pv:24,def:4,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Étincelle',type:'Éclair',pow:7}],num:44,desc:'Il court plus vite que l\'éclair... et il le sait.'},
  braisillon:{name:'Braisillon',type:'Flamme',pv:17,def:2,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Flammèche',type:'Flamme',pow:6}],evo:{en:'hydrabraise',niv:33},num:16,desc:'Un ver tout chaud qui aime le sable des dunes.'},
  hydrabraise:{name:'Hydrabraise',type:'Flamme',pv:24,def:4,att:3,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Flammèche',type:'Flamme',pow:7}],num:17,desc:'Trois têtes, trois souffles de feu. Elles ne sont jamais d\'accord.'},
  nageoir:{name:'Nageoir',type:'Onde',pv:17,def:2,att:1,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Bulle',type:'Onde',pow:5}],evo:{en:'espadonde',niv:33},num:21,desc:'Il saute hors de l\'eau pour voir les bateaux.'},
  espadonde:{name:'Espadonde',type:'Onde',pv:23,def:3,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Bulle',type:'Onde',pow:7}],num:22,desc:'Son épée fend les vagues de la baie.'}
});
/* Les 33 autres monstres du pack « Monsters » : 10 familles et 10 Familiers qui n'évoluent pas. */
Object.assign(FAM,{
  taupin:{name:'Taupin',type:'Roche',pv:17,def:3,att:2,vit:4,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Jet-Pierre',type:'Roche',pow:5}],evo:{en:'massogre',niv:33},num:1,desc:'Il creuse ses galeries avec un vieux gourdin.'},
  massogre:{name:'Massogre',type:'Roche',pv:24,def:4,att:3,vit:4,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:7}],num:2,desc:'Un ogre des bois qui ne lâche jamais sa massue.'},
  feucrane:{name:'Feucrâne',type:'Flamme',pv:17,def:2,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Flammèche',type:'Flamme',pow:5}],evo:{en:'spectratre',niv:33},num:11,desc:'Un petit crâne qui flotte au-dessus des dunes, la nuit.'},
  spectratre:{name:'Spectrâtre',type:'Flamme',pv:24,def:3,att:3,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Flammèche',type:'Flamme',pow:7}],num:12,desc:'Ses longs bras de fumée brûlent sans un bruit.'},
  navinou:{name:'Navinou',type:'Sève',pv:18,def:3,att:1,vit:4,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Fouet-Liane',type:'Sève',pow:5}],evo:{en:'croquenavet',niv:33},num:27,desc:'Un navet tout sourire qui pousse dans les potagers.'},
  croquenavet:{name:'Croquenavet',type:'Sève',pv:25,def:4,att:3,vit:3,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Fouet-Liane',type:'Sève',pow:7}],num:28,desc:'Gare à ses mâchoires : il croque tout ce qui passe.'},
  corbillot:{name:'Corbillot',type:'Vent',pv:16,def:2,att:2,vit:7,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Rafale',type:'Vent',pow:5}],evo:{en:'corbourrasque',niv:33},num:29,desc:'Il vole tout ce qui brille, même les écus.'},
  corbourrasque:{name:'Corbourrasque',type:'Vent',pv:23,def:3,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:7}],num:30,desc:'Ses ailes soulèvent des tempêtes de plumes noires.'},
  brouton:{name:'Brouton',type:'Sève',pv:19,def:3,att:1,vit:3,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Fouet-Liane',type:'Sève',pow:5}],evo:{en:'yakmousse',niv:33},num:48,desc:'Un veau tranquille qui broute l\'herbe des Champs.'},
  yakmousse:{name:'Yakmousse',type:'Sève',pv:26,def:5,att:2,vit:3,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Fouet-Liane',type:'Sève',pow:7}],num:49,desc:'Son poil de mousse le protège du froid des cimes.'},
  escargoutte:{name:'Escargoutte',type:'Onde',pv:18,def:3,att:1,vit:2,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Bulle',type:'Onde',pow:5}],evo:{en:'escarcanon',niv:33},num:54,desc:'Il laisse une traînée d\'eau sur les pierres de pluie.'},
  escarcanon:{name:'Escarcanon',type:'Onde',pv:25,def:5,att:3,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Bulle',type:'Onde',pow:7}],num:55,desc:'Sa coquille lance des jets d\'eau comme un canon.'},
  citrouillot:{name:'Citrouillot',type:'Ombre',pv:17,def:2,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Ombre-Vive',type:'Ombre',pow:5}],evo:{en:'citrouillogre',niv:33},num:56,desc:'Une petite citrouille qui ricane dans le noir.'},
  citrouillogre:{name:'Citrouillogre',type:'Ombre',pv:24,def:4,att:3,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:7}],num:57,desc:'Quand il rit, les chandelles s\'éteignent.'},
  glaisou:{name:'Glaisou',type:'Roche',pv:18,def:3,att:1,vit:3,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Jet-Pierre',type:'Roche',pow:5}],evo:{en:'glaisard',niv:25},num:34,desc:'Un peu d\'argile qui a pris vie au fond d\'une grotte.'},
  glaisard:{name:'Glaisard',type:'Roche',pv:22,def:4,att:2,vit:3,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:6}],evo:{en:'colossglaise',niv:45},num:35,desc:'Il se répare tout seul avec la boue des sources.'},
  colossglaise:{name:'Colossglaise',type:'Roche',pv:27,def:5,att:3,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Jet-Pierre',type:'Roche',pow:7}],num:36,desc:'Un colosse d\'argile qui garde les vieilles galeries.'},
  larvette:{name:'Larvette',type:'Cristal',pv:16,def:2,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Éclat',type:'Cristal',pow:5}],evo:{en:'scarabrille',niv:25},num:38,desc:'Une larve aux reflets de nacre.'},
  scarabrille:{name:'Scarabrille',type:'Cristal',pv:21,def:4,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Éclat',type:'Cristal',pow:6}],evo:{en:'scaradiamant',niv:45},num:39,desc:'Sa carapace brille comme une pierre précieuse.'},
  scaradiamant:{name:'Scaradiamant',type:'Cristal',pv:25,def:5,att:3,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Éclat',type:'Cristal',pow:7}],num:40,desc:'On dit que sa corne vaut plus qu\'un trésor.'},
  frisette:{name:'Frisette',type:'Éclair',pv:17,def:2,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:4},{name:'Étincelle',type:'Éclair',pow:5}],evo:{en:'laineclair',niv:25},num:51,desc:'Sa laine crépite quand il fait sec.'},
  laineclair:{name:'Laineclair',type:'Éclair',pv:21,def:3,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Étincelle',type:'Éclair',pow:6}],evo:{en:'toisonfoudre',niv:45},num:52,desc:'Un mouton dont la toison éclaire les nuits d\'orage.'},
  toisonfoudre:{name:'Toisonfoudre',type:'Éclair',pv:25,def:4,att:3,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Étincelle',type:'Éclair',pow:7}],num:53,desc:'Sa corne attire la foudre, et il adore ça.'},
  petardon:{name:'Pétardon',type:'Flamme',pv:18,def:2,att:3,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Flammèche',type:'Flamme',pow:6}],num:3,desc:'Une petite bombe qui roule vers tout ce qui bouge.'},
  grenoflamme:{name:'Grenoflamme',type:'Flamme',pv:23,def:3,att:3,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Flammèche',type:'Flamme',pow:6}],num:4,desc:'Une grenouille au ventre de braise.'},
  capuchombre:{name:'Capuchombre',type:'Ombre',pv:21,def:4,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:6}],num:8,desc:'Personne n\'a jamais vu son visage en entier.'},
  meduselle:{name:'Méduselle',type:'Onde',pv:20,def:3,att:2,vit:5,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Bulle',type:'Onde',pow:6}],num:9,desc:'Elle dérive avec les courants de la baie.'},
  mouchaillou:{name:'Mouchaillou',type:'Vent',pv:22,def:4,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:6}],num:10,desc:'Une mouche énorme qui se repose sur son caillou préféré.'},
  dardabeille:{name:'Dardabeille',type:'Éclair',pv:19,def:3,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Étincelle',type:'Éclair',pow:6}],num:26,desc:'Son dard pique comme une décharge.'},
  dracobrise:{name:'Dracobrise',type:'Vent',pv:26,def:4,att:3,vit:8,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Rafale',type:'Vent',pow:7}],num:37,desc:'Un dragon des vents, très rare. On le voit parfois au-dessus de la forêt.'},
  tombalou:{name:'Tombalou',type:'Ombre',pv:22,def:5,att:2,vit:2,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:6}],num:41,desc:'Une pierre tombale qui grince des dents la nuit.'},
  tenebrak:{name:'Ténébrak',type:'Ombre',pv:30,def:5,att:4,vit:7,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:7}],num:50,desc:'Un dragon ancien, endormi au plus profond des galeries.'},
  araignuit:{name:'Araignuit',type:'Ombre',pv:20,def:3,att:2,vit:6,atk:[{name:'Charge',type:'Neutre',pow:5},{name:'Ombre-Vive',type:'Ombre',pow:6}],num:58,desc:'Elle tisse ses toiles entre les arbres, la nuit.'}
});
const ORDER=['braisot','flotin','pousselin'];
const COUNTER={braisot:'flotin',flotin:'pousselin',pousselin:'braisot'};
const MALO_PV={braisot:14,flotin:12,pousselin:12};
const CHART={
  Flamme:{'Sève':2,Cristal:2,Onde:.5,Roche:.5,Flamme:.5},
  Onde:{Flamme:2,Roche:2,'Sève':.5,Onde:.5},
  'Sève':{Onde:2,Roche:2,Flamme:.5,Vent:.5,'Sève':.5},
  Roche:{Flamme:2,Vent:2,Cristal:.5},
  Vent:{'Sève':2,Roche:.5,'Éclair':.5},
  'Éclair':{Onde:2,Vent:2,'Sève':.5,'Éclair':.5,Roche:0},
  Ombre:{Ombre:2,Cristal:.5},
  Cristal:{Ombre:2,Vent:2,Flamme:.5,Cristal:.5}
};
const TCOL={Flamme:'#e8702a',Onde:'#3a80d8','Sève':'#48a040',Neutre:'#8a8478',Roche:'#a0784a','Éclair':'#c8a010',Ombre:'#6a4a9a',Cristal:'#38a8b0',Vent:'#6aa8c8'};
const LEARN={braisot:{name:'Crocs-Feu',type:'Flamme',pow:11,acc:90},flotin:{name:'Vague',type:'Onde',pow:10,acc:90},pousselin:{name:'Tranch\'Herbe',type:'Sève',pow:9,acc:95},
  carpillon:{name:'Vague',type:'Onde',pow:9,acc:90},galetin:{name:'Éboulis',type:'Roche',pow:9,acc:85},brumelle:{name:'Cauchemar',type:'Ombre',pow:9,acc:90},
  astreclat:{name:'Prisme',type:'Cristal',pow:9,acc:90},angueclair:{name:'Foudre',type:'Éclair',pow:9,acc:85}};
const LEARN_LVL=13;
/* Attaques de statistiques, apprises au niveau LEARN2_LVL. eff : who ('self' = soi, 'foe' = l'adversaire),
   stat ('att', 'def' ou 'vit'), d (variation, pour tout le combat). */
const LEARN2={braisot:{name:'Danse du Feu',type:'Flamme',pow:0,eff:{who:'self',stat:'att',d:2}},
  flotin:{name:'Carapace',type:'Onde',pow:0,eff:{who:'self',stat:'def',d:2}},
  pousselin:{name:'Spores',type:'Sève',pow:0,eff:{who:'foe',stat:'att',d:-2}},
  carpillon:{name:'Éclaboussure',type:'Onde',pow:0,eff:{who:'foe',stat:'vit',d:-3}},
  galetin:{name:'Durcissement',type:'Roche',pow:0,eff:{who:'self',stat:'def',d:2}},
  rocaillou:{name:'Durcissement',type:'Roche',pow:0,eff:{who:'self',stat:'def',d:2}},
  brumelle:{name:'Regard Noir',type:'Ombre',pow:0,eff:{who:'foe',stat:'def',d:-2}},
  astreclat:{name:'Éclat Aveuglant',type:'Cristal',pow:0,eff:{who:'foe',stat:'att',d:-2}},
  angueclair:{name:'Accélération',type:'Éclair',pow:0,eff:{who:'self',stat:'vit',d:3}}};
const LEARN2_LVL=29;
// Familles du pack « Monsters » : chaque stade apprend les mêmes attaques (gardées à l'évolution).
(()=>{const L={piouchon:['Tornade','Vent',9,90,'self','vit',3,'Vent Arrière'],plumeau:['Bourrasque','Vent',9,95,'foe','att',-2,'Duvet'],
  glandou:['Racine-Fouet','Sève',9,95,'self','def',2,'Écorce'],rhinono:['Charge-Roc','Roche',9,90,'self','def',2,'Durcissement'],
  givrot:['Crocs-Givre','Cristal',9,90,'foe','vit',-3,'Frimas'],chauvolet:['Cauchemar','Ombre',9,90,'foe','def',-2,'Cri Strident'],
  etincelou:['Foudre','Éclair',9,85,'self','vit',3,'Accélération'],braisillon:['Souffle Ardent','Flamme',9,90,'self','att',2,'Danse du Feu'],
  nageoir:['Lame d\'Eau','Onde',9,90,'foe','vit',-3,'Éclaboussure'],
  taupin:['Coup de Gourdin','Roche',9,90,'foe','att',-2,'Grognement'],feucrane:['Feu Follet','Flamme',9,90,'foe','def',-2,'Ricanement'],
  navinou:['Mâchoire Verte','Sève',9,90,'self','def',2,'Enracinement'],corbillot:['Bec Tranchant','Vent',9,90,'foe','att',-2,'Croassement'],
  brouton:['Charge Herbue','Sève',9,90,'self','att',2,'Rumination'],escargoutte:['Hydrocanon','Onde',10,80,'self','def',2,'Coquille'],
  citrouillot:['Lanterne Hantée','Ombre',9,90,'foe','def',-2,'Grimace'],glaisou:['Poing d\'Argile','Roche',9,85,'self','def',2,'Durcissement'],
  larvette:['Corne Prisme','Cristal',9,90,'self','def',2,'Carapace Brillante'],frisette:['Laine Électrique','Éclair',9,90,'foe','vit',-3,'Frisottis'],
  petardon:['Explosion','Flamme',11,80,'self','vit',3,'Mèche Courte'],grenoflamme:['Langue de Feu','Flamme',9,95,'self','att',2,'Danse du Feu'],
  capuchombre:['Ombre Sournoise','Ombre',9,95,'self','def',2,'Capuche'],meduselle:['Filaments','Onde',9,95,'foe','vit',-3,'Engourdissement'],
  mouchaillou:['Vrombissement','Vent',9,90,'foe','att',-2,'Bourdonnement'],dardabeille:['Dard Électrique','Éclair',9,90,'self','vit',3,'Essaim'],
  dracobrise:['Souffle du Dragon','Vent',10,90,'self','vit',3,'Vent Arrière'],tombalou:['Pierre Hantée','Ombre',9,90,'foe','vit',-3,'Frisson'],
  tenebrak:['Ténèbres','Ombre',11,90,'foe','def',-2,'Regard Noir'],araignuit:['Toile Noire','Ombre',9,90,'foe','vit',-3,'Toile']};
  for(const [base,[n,t,p,a,who,stat,d,n2]] of Object.entries(L)){let id=base;while(id){LEARN[id]={name:n,type:t,pow:p,acc:a};LEARN2[id]={name:n2,type:t,pow:0,eff:{who,stat,d}};id=FAM[id].evo&&FAM[id].evo.en}}})();

const STATN={att:'ATQ',def:'DÉF',vit:'VIT'};
