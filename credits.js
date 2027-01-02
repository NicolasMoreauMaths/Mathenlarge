// ============================================
//   credits.js — Le générique des ateliers (credits.html?atelier=<affiche>)
//
//   Ouvert depuis « Paramètres » de l'accueil : c'est le seul endroit où les crédits s'affichent.
//   Une entrée par atelier, sous le nom « affiche » de ateliers.js.
//     Chaque partie : [ 'quoi', 'qui', 'licence', 'adresse' ]. Licence et adresse sont
//     facultatives : sans licence, c'est du CC0 (offert sans condition par son auteur).
//     ⚠️ Pour une licence CC BY, le nom, la licence et l'adresse sont OBLIGATOIRES.
//   detail : les fichiers complets (sources, textes des licences), repliés en bas de page.
//   comme  : reprend le générique d'un autre atelier.
//   Ajouter une ressource à un jeu : la noter dans son licences.txt, et son auteur ici.
// ============================================
(function () {
    var PHOSPHOR = ['Icônes', 'Phosphor', 'MIT', 'https://phosphoricons.com'];
    var OPENMOJI = 'https://openmoji.org/';
    var CREDITS = {
        'terres-d-aube': {
            parties: {
                'Images': [
                    ['Nature, maisons, objets et Familiers', 'Quaternius'],
                    ['Remparts, neige, navires, meubles et boutons', 'Kenney'],
                    ['Habitants et entrée de la mine', 'Kay Lousberg'],
                    ["L'Aubélion, d'après « Fox » (couleurs, crinière et gestes refaits)", 'PixelMannen, tomkranis, AsoboStudio et scurest', 'CC BY 4.0', 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox'],
                    ['Sabliers « Old Hourglass » (ouverts en deux)', 'bobjh', 'CC BY 4.0', 'https://opengameart.org/content/old-hourglass-low-poly'],
                    ['Queue-de-cheval « Ponytail Hair Chibi 3DM » (ajustée, recolorée)', 'Chloe Wolfe', 'CC BY 3.0', 'https://opengameart.org/content/ponytail-hair-chibi-3dm-collection-textured-rigged-redone'],
                    ['Autres coiffures', 'Micket et tiko479'],
                    ['Moulin, carnet, tentes, colonnes, wagonnets, poêle et pains', 'zisongbr, OsAnimate, AnyRPG, XaosXV, Loafbrr, Firefly in the Dusk et Isa Lousberg'],
                    PHOSPHOR
                ],
                'Musiques et sons': [
                    ['« Woodland Fantasy » (Route 1)', 'Matthew Pablo', 'CC BY 3.0', 'https://matthewpablo.com'],
                    ['« Rise of Spirit » (aube)', 'Alexandr Zhelanov', 'CC BY 3.0', 'https://opengameart.org/content/rise-of-spirit'],
                    ['Village, duels et grotte', 'cynicmusic'],
                    ['Titre, marché, luge et pêche', 'pauliuw, RandomMind, Centurion_of_war et Tsorthan Grove'],
                    ['Forêt et bruitages', 'TinyWorlds, rubberduck, netforge et Kenney']
                ],
                'Coulisses': [['Moteur du jeu', 'PixiJS, inkjs et PathFinding.js', 'MIT'], ['Écritures', 'Fredoka et Nunito', 'OFL']]
            },
            detail: ['terres-d-aube/CREDITS.md']
        },
        'terres-d-aube-5e': {
            parties: {
                'Images': [
                    ['Villes, port, trains, neige et machines', 'Kenney'],
                    ['Nature, robots, animaux et Familiers', 'Quaternius'],
                    ['Personnages', 'Kay Lousberg'],
                    ['Queue-de-cheval de Céleste « Ponytail Hair Chibi 3DM » (ajustée, recolorée)', 'Chloe Wolfe', 'CC BY 3.0', 'https://opengameart.org/content/ponytail-hair-chibi-3dm-collection-textured-rigged-redone'],
                    ['Matières : bois, pierre, laine et métal', 'Rob Tuytel, Dimitrios Savva, Rico Cilliers, Dario Barresi et colormass (Poly Haven)'],
                    ['Lunettes, drone, serrure, montre, cadenas et boussole', 'Scribe, NetSysFire, RayB2, JeremyWoods, AlexanderZotov et Benny Weimer'],
                    ['Poules, rats, cristaux et tarte', 'Čestmír Dammer, overactiongamestudio, rubberduck et Isa Lousberg'],
                    PHOSPHOR
                ],
                'Musiques et sons': [
                    ['Titre et fin', 'Joth'],
                    ['Zénith et cour de l\'atelier', 'cynicmusic'],
                    ['Archives et duels', 'Adiutorium et HaelDB'],
                    ['Cris des poules et du coq « Chicken Sound Effect » (raccourci)', 'imadeit', 'CC BY 3.0', 'https://opengameart.org/content/chicken-sound-effect'],
                    ['Bruitages', 'rubberduck, Cough-E, bmaczero, artificialintel, looneybits, TinyWorlds et Kenney']
                ],
                'Coulisses': [['Moteur du jeu', 'PixiJS et PathFinding.js', 'MIT'], ['Écritures', 'Fredoka et Nunito', 'OFL']]
            },
            detail: ['terres-d-aube-5e/CREDITS.md']
        },
        'la-derniere-ombre': {
            parties: {
                'Images': [
                    ['Personnages, meubles et repas', 'Kenney'],
                    ['Objets, papiers et murs du collège', 'une trentaine d\'artistes d\'OpenGameArt', '', 'https://opengameart.org'],
                    ['Sols', 'Screaming Brain Studios'],
                    PHOSPHOR
                ],
                'Sons': [['Ambiances, cris, pas et piano', 'des musiciens et des bruiteurs d\'OpenGameArt', '', 'https://opengameart.org']],
                'Coulisses': [['Moteur 3D', 'three.js', 'MIT', 'https://threejs.org'], ['Écritures', 'Rubik et Rubik Dirt', 'OFL']]
            },
            detail: ['la-derniere-ombre/licences.txt']
        },
        'la-chaise-vide': { comme: 'la-derniere-ombre' },
        'heure-de-colle': { comme: 'la-derniere-ombre' },
        'espresso-et-equations': {
            parties: {
                'Images': [['Café, meubles et rue', 'Kenney et Quaternius'], ['Pâtisseries', 'Isa Lousberg']],
                'La radio du comptoir': [
                    ['Radio Comptoir et Ipanema FM', 'congusbongus'],
                    ['Radio Pluie', 'omfgdude'],
                    ['Swing 101', 'Doge'],
                    ['Radio Prairie', 'Écrivain'],
                    ['Nuit d\'août', 'cynicmusic']
                ],
                'Bruitages': [['Caisse, tasses, vapeur et papier', 'rubberduck, StarNinjas, Spring Spring, PWL, bart, TinyWorlds, scorcher24, Luckius et Kenney']],
                'Coulisses': [['Écritures', 'Caprasimo, Caveat et Nunito Sans', 'OFL']]
            },
            detail: ['espresso-et-equations/licences.txt']
        },
        'calculware': {
            parties: {
                'Images': [
                    ['Personnages (mis en couleur)', 'Pablo Stanley, Open Peeps', '', 'https://www.openpeeps.com/'],
                    ['Objets, décors et bibelots (recolorés, assemblés)', 'OpenMoji', 'CC BY-SA 4.0', OPENMOJI],
                    ['Fronde, caisse, poids, crochet et catapulte (mis en couleur)', 'Delapouite et Heavenly Dog', 'CC BY 3.0', 'https://game-icons.net/']
                ],
                'Coulisses': [['Moteur physique', 'cannon-es', 'MIT', 'https://github.com/pmndrs/cannon-es'], ['Écritures', 'Lilita One, Baloo 2, Caveat Brush, Pangolin, Dela Gothic One, Space Grotesk, Londrina Solid, Nunito, Tilt Neon, Fredoka et Jersey', 'OFL'],
                    ['Traits de crayon', 'Rough.js', 'MIT', 'https://roughjs.com/'], ['Grain du papier', 'Poly Haven', '', 'https://polyhaven.com'], ['Couleurs du style pixels', 'ENDESGA', '', 'https://lospec.com/palette-list/endesga-32']]
            },
            detail: ['calculware/licences.txt']
        },
        'bouquet-final': {
            parties: {
                'Images': [
                    ['Bateaux, façades, quai, pont, matières et ciels', 'Poly Haven', '', 'https://polyhaven.com'],
                    ['Phare', 'Ron Kapaun', '', 'https://opengameart.org/content/3td-harbour-pack'],
                    ['Personnages', 'MadameBerry', '', 'https://opengameart.org/content/visual-novel-style-characters'],
                    ['Fumée', 'Kenney', '', 'https://opengameart.org/content/particle-pack-80-sprites'],
                    PHOSPHOR
                ],
                'Musiques et sons': [
                    ['Starlight City', 'Zane Little Music'], ['Electro Swing', 'G_P'], ['Funky House', 'Of Far Different Nature'], ['The Hope', 'TAD'],
                    ['Éclats', 'rubberduck'], ['Public', 'Nocturnal_Vanguard et eXpl0it3r'], ['Mer', 'jasinski'], ['Mèche et crépitements', 'themightyglider et AntumDeluge'], ['Boutons', 'Kenney']
                ],
                'Coulisses': [['Écritures', 'Limelight et Outfit', 'OFL'], ['Affichage 3D', 'three.js', 'MIT']]
            },
            detail: ['bouquet-final/licences.txt']
        },
        'la-ronde': {
            parties: {
                'Images': [
                    ['Personnages et meubles', 'Kenney'],
                    ['Marché : étals, maisons, fruits et légumes', 'Quaternius'],
                    ['Ballon « Basketball » (allégé)', 'Mehrus', 'CC BY 4.0', 'https://sketchfab.com/3d-models/19f76a0df81747369acf46406b36afa6'],
                    ['Robot nettoyeur (recoloré)', 'Teh_Bucket', '', 'https://opengameart.org/content/robot-enemy-pack']
                ],
                'Musiques et sons': [
                    ['Seaside Village', 'KarateStudios', '', 'https://opengameart.org/content/seaside-village'], ['Pièce', 'StarNinjas', '', 'https://opengameart.org/content/12-coin-sound-effects'],
                    ['Crayon et gomme', 'NachtmahrTV et damsur', '', 'https://opengameart.org/content/pencil-sounds']
                ],
                'Coulisses': [['Écritures', 'Cabin Sketch, Patrick Hand et Rubik', 'OFL'], ['Affichage 3D', 'three.js', 'MIT']]
            },
            detail: ['la-ronde/licences.txt']
        },
        'plan-b': {
            parties: {
                'Images': [
                    ['Robots (recolorés)', 'Quaternius', '', 'https://opengameart.org/content/animated-mech-pack'],
                    ['Machines (recolorées)', 'Teh_Bucket', '', 'https://opengameart.org/content/robot-enemy-pack'],
                    ['Ville, maisons, usines et tramway', 'Kenney'],
                    PHOSPHOR
                ],
                'Musiques et sons': [
                    ['Midnight Drive', 'Pro Sensory'], ['City Loop', 'StarTux'], ['Cyber Runner', 'ansimuz'],
                    ['Space City', 'MrAmogus'], ['Division by Zero', 'Bobjt'], ['Bruitages', 'Kenney']
                ],
                'Coulisses': [['Écritures', 'Unbounded et Figtree', 'OFL']]
            },
            detail: ['plan-b/licences.txt']
        },
        'archipel': {
            parties: {
                'Images': [
                    ['Personnages, animaux, maisons, bateaux, arbres et objets (retouchés, repeints)', 'Quaternius', 'CC0', 'https://quaternius.com'],
                    ['Matières du sol et des falaises (photos retouchées)', 'Poly Haven', 'CC0', 'https://polyhaven.com'],
                    ['Moteur 3D', 'three.js', 'MIT', 'https://threejs.org'],
                    ['Polices Cabin Sketch, Patrick Hand, Nunito', 'Google Fonts', 'OFL']
                ],
                'Musiques et sons': [
                    ['« Seaside Village »', 'KarateStudios', 'CC0', 'https://opengameart.org/content/seaside-village'],
                    ['« Pirate\'s Orchestra »', 'Dizzy Crow', 'CC0', 'https://opengameart.org/content/pirates-orchestra-208'],
                    ['« Happy Ukelele Island Surfing Theme » et « vintage hawaii »', 'Tarush Singhal', 'CC0', 'https://opengameart.org/content/happy-ukelele-island-surfing-theme'],
                    ['« Barque sur le lac » et « Pirates libertaires »', 'Komiku', 'CC0', 'https://opengameart.org/content/barque-sur-le-lac'],
                    ['Bruitages', 'fabriqués par le jeu']
                ]
            },
            detail: ['archipel/licences.txt']
        },
        'face-b': {
            parties: {
                'Images': [
                    ['Personnages (recolorés, assemblés)', 'VRoid Studio, pixiv', 'conditions VRoid', 'https://vroid.pixiv.help/hc/en-us/articles/4402614652569-Do-VRoid-Studio-s-sample-models-come-with-conditions-of-use'],
                    ['Lieux, ciels et objets (retouchés façon peinture)', 'Poly Haven', '', 'https://polyhaven.com'],
                    ['Plan dessiné', 'Kenney']
                ],
                'Musiques et sons': [['Le matin, le gymnase et le mètre ruban', 'Komiku'], ['Guitare, piano, foire et bruitages', 'des musiciens d\'OpenGameArt', '', 'https://opengameart.org']],
                'Voix': [
                    ['Voix de synthèse (retravaillées) : personne n\'a été enregistré', 'Pocket TTS, Kyutai', 'CC BY 4.0', 'https://huggingface.co/kyutai/pocket-tts'],
                    ['Timbre des personnages', 'Kokoro, hexgrad', 'Apache 2.0', 'https://huggingface.co/hexgrad/Kokoro-82M']
                ],
                'Coulisses': [['Écriture à la main', 'Kimberly Geswein', 'OFL']]
            },
            detail: ['face-b/licences.txt']
        },
        'labo-bd': {
            parties: {
                'Images': [['Ville, usine, salle d\'arcade et boutiques', 'Kenney'], ['Personnages, robot, rues et meubles', 'Quaternius'], PHOSPHOR],
                'Coulisses': [['Sons et musiques', 'fabriqués par le jeu'], ['Écritures', 'Bangers et Comic Neue', 'OFL']]
            },
            detail: ['labo-bd/licences.txt']
        },
        'plume-et-compas': {
            parties: {
                'Images': [
                    ['Monstres, objets et tampons (recolorés, transformés)', 'OpenMoji', 'CC BY-SA 4.0', OPENMOJI],
                    ['Yeux, bouches, bras et effets de combat', 'Kenney'],
                    ['Figures des questions', 'JSXGraph, université de Bayreuth', 'MIT', 'https://jsxgraph.org/']
                ],
                'Musiques et sons': [
                    ['Musiques', 'MintoDog'],
                    ['Bruitages', 'Kenney, rubberduck, AntumDeluge, artisticdude, StarNinjas, PWL, Luckius et Spring Spring']
                ],
                'Coulisses': [['Écritures mathématiques', 'KaTeX', 'MIT', 'https://katex.org/'], ['Effets', 'PixiJS', 'MIT', 'https://pixijs.com/']]
            },
            note: 'Les dessins tirés d\'OpenMoji se partagent sous la même licence, CC BY-SA 4.0.',
            detail: ['credits-sources/plume-et-compas.txt']
        },
        'geometrie': {
            parties: { 'Images': [['Affiche : bois, crayon et gomme', 'Poly Haven', 'CC0', 'https://polyhaven.com']],
                'Musique': [['« A Small Fire Will Do »', 'Trex0n (Cal McEachern)', '', 'https://opengameart.org/content/a-small-fire-will-do-calming-loop']] },
            detail: ['musique-ateliers/licences.txt']
        },
        'dossier-404': {
            parties: {
                'Images': [
                    ['Suspects, meubles et objets', 'Quaternius et Kenney'],
                    ['Indices et décors', 'une vingtaine d\'artistes d\'OpenGameArt', '', 'https://opengameart.org'],
                    ['Sols et murs', 'Flashy Feather Games, GGBotNet, Screaming Brain Studios, puccigames, starninjas, Starry Skydancer et Pamnawi']
                ]
            },
            detail: ['dossier-404/images/licences.txt']
        },
        'bureau-de-controle': {
            parties: {
                'Images': [
                    ['Ville, trains, bateaux et meubles', 'Kenney'],
                    ['Personnages et robot', 'Quaternius'],
                    ['Chats, astronaute, extraterrestres et chapeaux', 'MarshReaper, Drummyfish, zisongbr, surt et Teh_Bucket'],
                    ['Carte du globe', 'Michael Bostock, d\'après Natural Earth', 'ISC'],
                    PHOSPHOR
                ],
                'La radio du guichet': [
                    ['Bossa nova et funk', 'congusbongus'],
                    ['Ragtime', 'Tarush Singhal'],
                    ['Swing', 'G_P'],
                    ['Tango', 'Umplix'],
                    ['Lo-fi', 'TAD']
                ],
                'Bruitages': [['Tampons, papiers, crayons et imprimante', 'rubberduck, Cassie-OrbitGames, Luckius, Kresiek The Furry, PWL, AntumDeluge et Kenney']],
                'Coulisses': [['Écritures mathématiques', 'KaTeX', 'MIT', 'https://katex.org/'], ['Écritures', 'Courier Prime et Source Sans 3', 'OFL']]
            },
            detail: ['bureau-de-controle/licences.txt', 'bureau-de-controle/sons/credits.txt']
        },
        'cordee': {
            parties: {
                'Images': [
                    ['Montagnes et maisons, tirées du jeu Glitch', 'Tiny Speck, partagées par jakegamer, TheValar et anarres'],
                    ['Grimpeurs, drapeaux et étincelles', 'Kenney'],
                    ['Flammes, pièces, feutre et bois', 'rubberduck, MELLE, jbp4444 et Starry Skydancer']
                ],
                'Musiques et sons': [
                    ['Musiques de l\'ascension', 'TinyWorlds, antonioraymond71, MintoDog, Écrivain, HaelDB, cynicmusic et RandomMind'],
                    ['Cartes, jetons, vent et chocs', 'Kenney, artisticdude, rubberduck et sketchman3']
                ],
                'Coulisses': [['Effets', 'PixiJS', 'MIT', 'https://pixijs.com/']]
            },
            detail: ['credits-sources/cordee.txt', 'effets-combos/licences.txt']
        },
        'click-maths': {
            parties: {
                'Musiques et sons': [
                    ['Musiques du jour', '« Cozy Puzzle », MintoDog'],
                    ['Musiques de la nuit', 'MintoDog et Snabisch'],
                    ['Crayon, craie, pages et sonneries', 'NachtmahrTV, damsur, StarNinjas, Kenney et d\'autres bruiteurs d\'OpenGameArt', '', 'https://opengameart.org']
                ]
            },
            note: 'Toutes les images ont été faites pour le jeu.',
            detail: ['click-maths/sons/LISEZMOI.txt']
        },
        'train-du-jour': {
            parties: {
                'Images': [
                    ['Trains, rails, maisons, arbres et voyageurs', 'Kenney'],
                    ['Bois et herbe', 'Poly Haven'],
                    PHOSPHOR
                ],
                'Musiques et sons': [
                    ['« Cozy Puzzle In-Game 1 » et jingles', 'Tsorthan Grove'],
                    ['Sifflet et vapeur', 'ulf et Spring Spring'],
                    ['Bruitages', 'Kenney']
                ],
                'Coulisses': [['Moteur du jeu', 'three.js', 'MIT'], ['Écritures', 'Alfa Slab One et Barlow', 'OFL']]
            },
            detail: ['train-du-jour/licences.txt']
        },
        'pause-maths': {
            parties: { 'Musique': [['« Steller Dreams » (extrait)', 'Synth-thetic', '', 'https://opengameart.org/content/steller-dreams']] },
            detail: ['musique-ateliers/licences.txt']
        },
        'echecs': {
            parties: {
                'Images': [
                    ['Pièces dessinées « Staunty »', 'sadsnake1, pour lichess.org', 'CC BY-NC-SA 4.0', 'https://lichess.org'],
                    ['Pièces de marbre et cavaliers « A Beautiful Game » (allégés, retouchés)', 'ASWF / MaterialX et Ed Mackey, d\'après Moeen et Mujtaba Sayed', 'CC BY 4.0', 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame'],
                    ['Pièces de bois et plateau', 'rehcub et KillGorack'],
                    ['Médailles (mises en relief)', 'Lorc, Delapouite et contributeurs, game-icons.net', 'CC BY 3.0', 'https://game-icons.net'],
                    PHOSPHOR
                ],
                'Musique': [['« Bluebonnet »', 'Kistol', '', 'https://opengameart.org/content/bluebonnet']],
                'Coulisses': [['Vue en 3D', 'three.js', 'MIT', 'https://threejs.org']]
            },
            detail: ['echecs-3d/licences.txt', 'musique-ateliers/licences.txt']
        },
        'cube': {
            parties: {
                'Images': [
                    ['L\'immeuble et la ville', 'Kenney'],
                    ['Voisins « Adventurer » (expressions et couleurs choisies)', 'Lisa Wischofsky, avec DiceBear', 'CC BY 4.0', 'https://www.dicebear.com/styles/adventurer/'],
                    ['Flammes et étincelles', 'rubberduck et Kenney']
                ],
                'Musique': [['« Near and Far »', 'Joth', '', 'https://opengameart.org/content/near-and-far']],
                'Coulisses': [['Effets', 'PixiJS', 'MIT', 'https://pixijs.com/']]
            },
            detail: ['cube-histoire/licences.txt', 'effets-combos/licences.txt', 'musique-ateliers/licences.txt']
        },
        // Exerciseur et non atelier : « page » donne ce que ateliers.js donne aux autres. Adresse : credits.html?atelier=ile-aux-cercles
        'ile-aux-cercles': {
            page: { affiche: 'ile-aux-cercles', nom: 'L\'île aux cercles', url: '6eme_ch5_exerciseur1.html', image: 'ile-aux-cercles/images/carte.webp' },
            parties: {
                'Images': [
                    ['Navires, palmiers, camp, trouvailles et boutons', 'Kenney', '', 'https://opengameart.org/content/pirate-kit'],
                    ['Pinceau, Bulle, le garde et le requin', 'Quaternius', '', 'https://opengameart.org/content/textured-cute-monster-pack']
                ],
                'Musiques et sons': [
                    ['« Feel Good Island Loop »', 'Brandon Morris', '', 'https://opengameart.org/content/feel-good-island-loop'],
                    ['« Tropical Loop »', 'wipics', '', 'https://opengameart.org/content/tropical-loop'],
                    ['Voix des créatures et bruits d\'eau', 'rubberduck', '', 'https://opengameart.org/content/80-cc0-creature-sfx'],
                    ['La craie', 'sinny', '', 'https://opengameart.org/content/drawing-with-chalk'],
                    ['Pièces, verrou, porte, boutons', 'Kenney', '', 'https://opengameart.org/content/50-rpg-sound-effects']
                ]
            },
            detail: ['ile-aux-cercles/licences.txt']
        }
    };
    var LICENCES = {
        'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/deed.fr', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.fr',
        'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr', 'CC BY-NC-SA 4.0': 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr'
    };

    var page = document.getElementById('page'), LISTE = window.ATELIERS, AFF = window.AFFICHES || {};
    var ech = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var lien = function (u, t) { return '<a href="' + ech(u) + '" target="_blank" rel="noopener">' + ech(t) + '</a>'; };
    function affiche(nom, vivante) {
        var a = AFF[nom] || {};
        return '<span class="affiche at-carte' + (vivante ? ' vu' : '') + '" aria-hidden="true">' + (a.scene ? '<span class="sc sc-' + nom + '">' + a.scene + '</span>' : '<img src="' + ((CREDITS[nom] && CREDITS[nom].page || {}).image || 'ateliers-affiches/' + nom + '.webp') + '" alt="">') + '</span>';
    }

    // Les fichiers de licences, mis en forme : titres, phrases et liens lisibles au lieu du texte brut
    function mettreEnForme(texte) {
        var petit = false, sortie = [], bloc = '';
        var liens = function (t) {
            return ech(t).replace(/`/g, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
                .replace(/(^|[^"=])(https?:\/\/[^\s<>,;)]*[^\s<>,;).:])/g, function (_, av, u) { return av + '<a href="' + u + '" target="_blank" rel="noopener">' + (/opengameart\.org\/content\//.test(u) ? u.split('/content/')[1].replace(/-/g, ' ') : u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + '</a>'; });
        };
        var poser = function () { if (bloc) sortie.push(petit ? '<small><p>' + liens(bloc) + '</p></small>' : '<p>' + liens(bloc) + '</p>'); bloc = ''; };
        texte.split(/\r?\n/).forEach(function (l, i, T) {
            var t = l.trim();
            if (!t || /^[-=─|\s:]+$/.test(t)) { poser(); return; }
            if (/^(Permission |THE SOFTWARE|SIL OPEN FONT|PREAMBLE|This Font Software)/.test(t)) { poser(); petit = true; }
            var titre = t.replace(/^#+\s*|^─+\s*|\s*─+$/g, '');
            if (!petit && (/^#|^─/.test(t) || (t.length < 90 && t === t.toUpperCase() && /[A-Z]{3}/.test(t)) || (t.length < 60 && /[^.]:$/.test(t)))) { poser(); sortie.push('<h3>' + liens(titre.replace(/\s*:$/, '')) + '</h3>'); return; }
            if (t[0] === '|') { poser(); var c = t.split('|').slice(1, -1).map(function (x) { return x.trim(); }).filter(Boolean); if (c[0] !== 'Quoi') { bloc = c.join(' — '); poser(); } return; }
            if (/^[-•]\s/.test(t)) { poser(); bloc = t.replace(/^[-•]\s/, '• '); return; }
            bloc += (bloc ? ' ' : '') + t;
            if (/https?:\/\/\S+$/.test(t)) poser(); // une source par ligne
        });
        poser();
        return sortie.join('');
    }

    function montrer(a) {
        var c = CREDITS[a.affiche] || { parties: {} }; if (c.comme) c = CREDITS[c.comme];
        document.title = 'Crédits : ' + a.nom + ' | Mathenlarge';
        var retour = document.getElementById('retour'); retour.href = 'credits.html'; retour.lastElementChild.textContent = 'Tous les ateliers';
        var jouer = document.getElementById('jouer'); jouer.href = a.url; jouer.hidden = false;
        page.innerHTML = '<article class="generique">' + affiche(a.affiche, true) + '<div><header class="tete"><h1>' + ech(a.nom).replace(/ ([:!&])/g, '\u00a0$1') + '</h1><p>Un jeu imaginé par <b>Nicolas</b>, professeur de maths.</p></header>'
            + Object.keys(c.parties).map(function (p) {
                return '<section class="partie"><h2>' + ech(p) + '</h2><dl>' + c.parties[p].map(function (x) {
                    var lic = x[2] ? ' <span class="lic">' + (LICENCES[x[2]] ? lien(LICENCES[x[2]], x[2]) : ech(x[2])) + '</span>' : '';
                    return '<div><dt>' + ech(x[0]) + '</dt><dd>' + (x[3] ? lien(x[3], x[1]) : ech(x[1])) + lic + '</dd></div>';
                }).join('') + '</dl></section>';
            }).join('')
            + '<p class="merci"><b>Merci à tous ces artistes.</b> Ils partagent leur travail gratuitement, et c\'est grâce à eux que ces jeux existent. ' + ech(c.note || '') + '</p>'
            + (c.detail ? '<details><summary>Toutes les sources et les licences</summary><div class="legal" tabindex="0">Chargement…</div></details>' : '') + '</div></article>';
        var d = page.querySelector('details'); if (!d) return;
        d.addEventListener('toggle', function () {
            if (!d.open || d.dataset.lu) return; d.dataset.lu = 1;
            Promise.all(c.detail.map(function (f) { return fetch(f).then(function (r) { if (!r.ok) throw 0; return r.text(); }); })).then(function (T) {
                d.lastElementChild.innerHTML = T.map(mettreEnForme).join('');
            }).catch(function () { delete d.dataset.lu; d.lastElementChild.textContent = 'Impossible de charger la liste. Vérifie ta connexion, puis referme et rouvre ce cadre.'; });
        });
    }

    var adresse = new URLSearchParams(location.search), voulu = adresse.get('atelier'), a = LISTE.find(function (x) { return x.affiche === voulu; }) || (Object.prototype.hasOwnProperty.call(CREDITS, voulu) && CREDITS[voulu].page);
    if (a) montrer(a);
    else {
        page.innerHTML = '<header class="tete"><h1>Le générique des ateliers</h1><p>Choisis un jeu pour découvrir les artistes dont le travail a servi à le fabriquer.</p></header><ul class="liste">'
            + LISTE.map(function (x) { return '<li><a href="credits.html?atelier=' + x.affiche + '">' + affiche(x.affiche) + ech(x.nom) + '</a></li>'; }).join('') + '</ul>';
        // Les affiches ne s'animent qu'à l'écran
        var vues = window.IntersectionObserver && new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.classList.toggle('vu', e.isIntersecting); }); });
        page.querySelectorAll('.affiche').forEach(function (x) { if (vues) vues.observe(x); else x.classList.add('vu'); });
    }
})();
