/* DONNÉES — Histoire : objectifs de la quête principale (F.quest) et Tournoi de l'Aube.
   L'intrigue complète est résumée dans CLAUDE.md (section « Histoire »). */
const QUESTS={
  reveil:'Descendre voir Maman. Dehors, le soleil ne s\'est pas levé.',
  atelier:'Rejoindre Ysée à son atelier, au sud-est de Bourg-Aurore.',
  route1:'Suivre la Route 1 jusqu\'à Halle-Grain et prévenir Anselme, le champion qui garde la Pierre du Grain.',
  halle:'Halle-Grain : l\'arène est fermée. Trouver qui triche sur les prix du marché.',
  arene1:'Le fraudeur est démasqué. Défier Anselme dans l\'arène de Halle-Grain.',
  route2:'Suivre la piste des Brouilleurs vers Montrempart, par la Route 2 et la Grotte des Échos.',
  montrempart:'Prévenir le Capitaine Armand : les Brouilleurs visent la Pierre du Rempart.',
  vol:'La Pierre du Rempart a été volée. Le voleur a fui vers le nord : franchir le Col des Brumes jusqu\'à Givrepic.',
  givrepic:'Givrepic : les Brouilleurs ont caché le bois du village. Le retrouver, puis le partager entre les 4 familles.',
  arene3:'Le feu a fait fondre la porte du Palais de Givre. Réussir ses épreuves et défier Iris.',
  fin3:'Vesper a fui en laissant une carte du Sanctuaire de l\'Aube. Sortir du Palais de Givre : Malo t\'attend dehors.',
  // Chapitre 4 : Mirelac
  route4:'Le Tournoi est avancé : 5 emblèmes suffisent. Rejoindre Mirelac par la Route 4, à l\'ouest de Givrepic.',
  mirelac:'Mirelac : affronter Alba, la championne du Jardin des Reflets (le pavillon sur l\'île du lac).',
  sorel:'Sorel, le maître verrier, a disparu. Céleste l\'a vu s\'enfuir : aller la voir à l\'observatoire (nord-ouest).',
  lire:'Le billet de Sorel est écrit à l\'envers. « Pour lire un verrier, regarde son reflet. » Le lac, peut-être ?',
  billet:'Billet de Sorel : depuis la fontaine (3 ; 2), 3 pas vers l\'est, tourne à gauche, 2 pas. Le cadran : les angles du vitrail.',
  relais:'La première copie a été livrée au relais des diligences de Halle-Grain. Y retourner (MENU, MONDE) et lire son registre.',
  route5:'Les fausses Pierres partent par bateau de Port-Sablier. Y aller par la Route 5, à l\'ouest de Mirelac.',
  repaire:'Un Brouilleur a laissé tomber un billet : leur repaire est sous la ruine au toit rouge, dans les Ruines. Ils barrent la route de Port-Sablier.',
  repaire2:'Le Contremaître est battu, la route de l\'ouest est libre : rejoindre Port-Sablier (l\'échelle du repaire remonte tout près).',
  // Chapitre 5 : Port-Sablier
  port:'Port-Sablier : demander au maître de port, à la Capitainerie, où est partie la cargaison de verre.',
  entrepot:'Une partie de la cargaison des Brouilleurs dort encore à l\'entrepôt du port, au sud. Aller voir.',
  coralie:'Suivre la Sirène Grise au Sanctuaire : la Capitaine Coralie n\'embarque que ceux qui la battent sur son navire.',
  expedition:'Préparer l\'expédition : les rations (l\'épicière), l\'heure du départ (la Tour des Marées), la route (la Capitainerie).',
  depart:'Tout est prêt ! Rejoindre la Capitaine Coralie sur son navire et larguer les amarres.',
  // Le Tournoi de l'Aube
  tournoi:'Le Tournoi de l\'Aube ! Se présenter au héraut, au bord de l\'arène. Et garder l\'œil ouvert : le Faussaire est sur l\'île.',
  rite:'Vainqueur du Tournoi ! Rejoindre Anselme au Sanctuaire et peser les Pierres sur la Grande Balance avant le Rite.',
  fin:'L\'aube s\'est levée sur les Terres d\'Aube. Merci ! (Fin de la 6e : les défis des habitants t\'attendent encore.)',
  vesper:'Vesper a fui sur une barque. Coralie l\'a vue doubler les Brisants, au sud de Port-Sablier, vers le Rocher du Corbeau. (Une barque : Yann, quai sud.)',
  sud:'Vesper a filé vers les Terres du Sud, avec sa carte de « Cité-Rouage ». L\'aventure continuera là-bas... (Les défis des habitants t\'attendent encore.)',
};
// Le Tournoi demande 8 emblèmes... jusqu'à ce que le Conseil des Champions l'avance (F.conseil, chapitre 4).
const tournoiEmblemes=()=>F&&F.conseil?5:8;
/* Indices sur les Brouilleurs et le Faussaire, notés au fil de l'histoire (F.indices) et relus dans QUÊTE.
   Ils préparent la révélation de l'identité du Faussaire (chapitre 4). */
const INDICES={
  repaire:{lieu:'Ruines de Vieille-Aube',texte:'Billet d\'un Brouilleur : « Relève de la garde au repaire, sous la ruine au toit rouge. Le Contremaître veut les caisses prêtes avant la marée. »'},
  comptes:{lieu:'Repaire des Brouilleurs',texte:'Livre de comptes du Contremaître : « Copies de verre, payées en éclats d\'aube. Livraison n°1 : Halle-Grain, à l\'arène. Les autres : dans la cale de la Sirène Grise. » Chaque page est contresignée « A. », d\'une écriture fine et régulière.'},
  sud:{lieu:'Baie des Brisants',texte:'Carte de Vesper : « Les Terres du Sud ». Des villes aux tours de métal et aux roues dentées, des routes toutes droites ; un nom entouré : « Cité-Rouage ».'},
  atelier:{lieu:'Atelier d\'Ysée',texte:'Des chiffres raturés sur tous les registres, et un masque blanc laissé sur la table.'},
  route1:{lieu:'Route 1',texte:'« Halle-Grain. Faussez les prix. Pendant qu\'ils recomptent, personne ne regardera l\'arène. — F. »'},
  halle:{lieu:'Halle-Grain',texte:'Le faux marchand : « Le Faussaire sait toujours tout. » Comment peut-il tout savoir ?'},
  grotte:{lieu:'Grotte des Échos',texte:'Vesper fait miner des cristaux d\'aube. Pour qui ? Pour quoi faire ?'},
  rempart:{lieu:'Montrempart',texte:'« Les nombres ne mentent jamais. Les hommes, si. Nous nous reverrons au Tournoi de l\'Aube. » Une écriture fine et régulière.'},
  col:{lieu:'Col des Brumes',texte:'« Volez le bois, cachez-le sous la neige. Qu\'ils aient froid, qu\'ils se disputent. — F. »'},
  carte:{lieu:'Palais de Givre',texte:'Une carte à moitié brûlée : « Sanctuaire de l\'Aube. Les huit Pierres, le même jour, au même endroit. »'},
  conseil:{lieu:'Givrepic',texte:'Le Tournoi est avancé « à la demande de Maître Anselme ». Les Pierres au même endroit... comme le voulait le Faussaire.'},
  balance:{lieu:'Sanctuaire',texte:'La Pierre du Grain pèse 2,4 kg au lieu de 3 kg : une pierre de verre de Sorel. Anselme est le Faussaire.'},
  relais:{lieu:'Halle-Grain',texte:'Registre du relais : le colis de Sorel (2 400 g) a été livré à « l\'Arène de Halle-Grain ». Signé : « A. ».'},
  manifeste:{lieu:'Port-Sablier',texte:'7 copies sur la Sirène Grise, + 1 à Halle-Grain = 8. « J\'échangerai les Pierres moi-même, sur la Grande Balance. — F. »'},
  verrier:{lieu:'Mirelac',texte:'Sorel a taillé des Pierres d\'Aube en verre pour « F. ». Plans d\'une écriture fine et régulière. La 1re, livrée à Halle-Grain.'}
};
