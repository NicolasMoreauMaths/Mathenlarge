/* DONNÉES — Lieux du monde (menu MONDE) et voyage en diligence.
   Chaque lieu : nom, petite description (cartouche de la carte), cartes du jeu qui en font partie, et, pour les
   villes, le point d'arrivée de la diligence (devant le centre de soin). Sa position sur la carte du monde est
   dans src/data/monde_lieux.js (généré par tools/build_monde.py). LIEN_LIEUX : les étapes entre lieux voisins. */
const LIEUX=[
  {id:'bourg',nom:'Bourg-Aurore',desc:'Ton village natal, là où tout commence.',ville:true,maps:['village','maison','chambre','malo','bastien','atelier'],arrivee:{map:'village',x:16,y:12,dir:'down'}},
  {id:'route1',nom:'Route 1',desc:'Le chemin de terre vers Halle-Grain.',maps:['route1']},
  {id:'champs',nom:'Champs de l\'Aube',desc:'Les champs, la ferme et ses enclos.',maps:['champs']},
  {id:'halle',nom:'Halle-Grain',desc:'La ville du marché et de la Pierre du Grain.',ville:true,maps:['halle','centre','boutique','arene','maison_hg'],arrivee:{map:'halle',x:8,y:13,dir:'down'}},
  {id:'route2',nom:'Route 2',desc:'La route de l\'est, vers le marais et la grotte.',maps:['route2']},
  {id:'marais',nom:'Marais de Gué-Noir',desc:'Brumes, joncs et pêcheurs du marais.',maps:['marais']},
  {id:'grotte',nom:'Grotte des Échos',desc:'Des galeries qui résonnent... et une fissure.',maps:['grotte','galerie']},
  {id:'montrempart',nom:'Montrempart',desc:'La forteresse du Capitaine Armand.',ville:true,maps:['montrempart','centre_mr','boutique_mr','forteresse','maison_mr'],arrivee:{map:'montrempart',x:7,y:13,dir:'down'}},
  {id:'col',nom:'Col des Brumes',desc:'Le passage entre les montagnes du nord.',maps:['route3']},
  {id:'lacgele',nom:'Lac Gelé',desc:'On y patine, on y pêche sous la glace.',maps:['lacgele']},
  {id:'givrepic',nom:'Givrepic',desc:'La ville des neiges et le Palais de Givre.',ville:true,maps:['givrepic','centre_gv','palais'],arrivee:{map:'givrepic',x:7,y:13,dir:'down'}},
  {id:'route4',nom:'Forêt des Lucioles',desc:'Les lucioles s\'allument à la nuit tombée.',maps:['route4']},
  {id:'cerisiers',nom:'Sakuraï',desc:'Le village des cerisiers et du thé.',maps:['cerisiers','maison_cerisiers']},
  {id:'mirelac',nom:'Mirelac',desc:'La ville du lac et du Jardin des Reflets.',ville:true,maps:['mirelac','centre_ml','boutique_ml','jardin','maison_ml'],arrivee:{map:'mirelac',x:29,y:18,dir:'down'}},
  {id:'route5',nom:'Côte des Dunes',desc:'Dunes, palmiers et sable chaud.',maps:['route5']},
  {id:'ruines',nom:'Vieille-Aube',desc:'La vieille cité. Que cache la ruine au toit rouge ?',maps:['ruines','repaire']},
  {id:'portsablier',nom:'Port-Sablier',desc:'Le grand port de l\'ouest.',ville:true,maps:['portsablier','centre_ps','boutique_ps','capitainerie','entrepot','navire'],arrivee:{map:'portsablier',x:25,y:7,dir:'down'}},
  {id:'baie',nom:'Baie des Brisants',desc:'Écueils, courants et le phare de Mathurin.',maps:['baie']},
  {id:'sanctuaire',nom:'Sanctuaire de l\'Aube',desc:'L\'île où l\'on garde les Pierres de l\'Aube.',cache:true,maps:['ile','sanctuaire']}
];
const LIEN_LIEUX=[['portsablier','baie'],['bourg','route1'],['route1','champs'],['champs','halle'],['halle','route2'],['route2','marais'],['marais','grotte'],['grotte','montrempart'],['montrempart','col'],['col','lacgele'],['lacgele','givrepic'],['givrepic','route4'],['route4','cerisiers'],['cerisiers','mirelac'],['mirelac','route5'],['route5','ruines'],['ruines','portsablier'],['portsablier','sanctuaire']];
// Où se trouve l'objectif de chaque étape de l'histoire (QUESTS) : le « ! » de la carte du monde.
const QUETE_LIEU={reveil:'bourg',atelier:'bourg',route1:'halle',halle:'halle',arene1:'halle',route2:'montrempart',montrempart:'montrempart',
  vol:'givrepic',givrepic:'givrepic',arene3:'givrepic',fin3:'givrepic',route4:'mirelac',mirelac:'mirelac',sorel:'mirelac',lire:'mirelac',billet:'mirelac',
  relais:'halle',route5:'portsablier',repaire:'ruines',repaire2:'portsablier',port:'portsablier',entrepot:'portsablier',coralie:'portsablier',
  expedition:'portsablier',depart:'portsablier',tournoi:'sanctuaire',rite:'sanctuaire',vesper:'baie'};
