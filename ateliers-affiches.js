// ============================================
//   ateliers-affiches.js — Les affiches animées des ateliers (accueil)
//
//   Une entrée par atelier, sous le nom donné par « affiche » dans ateliers.js :
//     titre : (facultatif) le titre dans le style du jeu, à la place du nom simple
//     scene : le décor, posé sur toute la carte
//   Mise en forme et animations : ateliers-affiches.css. Images : ateliers-affiches/.
//   Un atelier sans entrée ici affiche simplement ateliers-affiches/<affiche>.webp.
// ============================================
(function () {
    function img(fichier, classe) {
        return '<img src="ateliers-affiches/' + fichier + '" class="' + (classe || '') + '" alt="" decoding="async" draggable="false">';
    }
    function repeter(n, f) {
        var s = '';
        for (var i = 0; i < n; i++) s += f(i);
        return s;
    }

    // Le Cube : chaque face est une grille de vignettes de couleur ; la couronne du haut tourne à part
    function face(classe, couleur, n, angle) {
        return '<span class="cu-f ' + classe + '"' + (angle === undefined ? '' : ' style="--a:' + angle + 'deg"') + '>'
            + repeter(n, function () { return '<i style="--c:' + couleur + '"></i>'; }) + '</span>';
    }
    var TOUR = ['#1fb45f', '#e0282e', '#2a6df0', '#ff8419'];
    function couronne(classe, n) {
        return TOUR.map(function (c, i) { return face(classe, c, n, i * 90); }).join('');
    }

    window.AFFICHES = {
        'plume-et-compas': {
            titre: '<span class="t-plume">Plume <em>&amp;</em> Compas</span>',
            scene: '<span class="pl-heros">' + img('plume-et-compas-heros.svg') + '</span>'
                + '<span class="pl-ennemi e1"><b class="pl-coup">−12</b>' + img('plume-et-compas-encre.svg') + '</span>'
                + '<span class="pl-ennemi e2">' + img('plume-et-compas-egalite.svg') + '</span>'
        },
        'cordee': {
            titre: '<span class="t-cordee">Cordée</span>',
            scene: ['ciel', 'loin', 'moyen', 'mont', 'avant'].map(function (p) { return img('cordee-' + p + '.webp', 'co-plan ' + p); }).join('')
                + '<span class="co-cartes"><span class="k1">' + img('cordee-carte-edelweiss.webp') + '<b>6</b></span><span class="k3">'
                + img('cordee-carte-boussole.webp') + '<b>18</b></span><span class="k2">' + img('cordee-carte-boussole.webp') + '<b>12</b></span></span>'
                + '<span class="co-groupe">' + img('cordee-grimpeurs.webp') + '</span>'
                + repeter(6, function (i) { return '<i class="co-braise" style="--i:' + i + '"></i>'; })
        },
        'terres-d-aube': {
            titre: '<span class="t-aube">L\'Aube <br>enfouie</span>',
            // La nuit, puis le jour qui se lève sur la mer : la même peinture du jeu, à deux heures différentes
            scene: '<span class="ta-cadre">' + img('terres-d-aube-nuit.webp', 'ta-nuit') + img('terres-d-aube-aube.webp', 'ta-jour') + '<i class="ta-soleil"></i></span>'
                + repeter(7, function (i) { return '<i class="ta-lueur" style="left:' + (i * 37 + 11) % 92 + '%;bottom:' + ((i * 23) % 34 + 8) + '%;--i:' + i + '"></i>'; })
                + '<span class="ta-groupe">' + img('terres-d-aube-braisot.webp', 'ta-fam f1') + img('terres-d-aube-pousselin.webp', 'ta-fam f3') + img('terres-d-aube-flotin.webp', 'ta-fam f2') + '</span>'
        },
        'terres-d-aube-5e': {
            titre: '<span class="t-aube t-matin"><small>L\'Aube enfouie</small>Le Dernier <br>Matin</span>',
            // Les Bas-Fonds la nuit, puis au dernier matin : la même peinture du jeu. Céleste et Naël, la radio entre eux.
            scene: '<span class="dm-cadre">' + img('dernier-matin-nuit.webp') + img('dernier-matin-matin.webp', 'dm-jour') + '<i class="dm-soleil"></i></span>'
                + repeter(6, function (i) { return '<i class="dm-lueur" style="left:' + (i * 41 + 9) % 90 + '%;bottom:' + ((i * 29) % 38 + 30) + '%;--i:' + i + '"></i>'; })
                + '<span class="dm-groupe">' + img('dernier-matin-celeste.webp', 'dm-perso p1') + img('dernier-matin-nael.webp', 'dm-perso p2') + img('dernier-matin-radio.webp', 'dm-radio') + '</span>'
        },
        'face-b': {
            titre: '<span class="t-faceb">Face <em>B</em></span>',
            // Alix et Sam au bord du lac ; la cassette tourne, puis tout se rembobine un instant
            scene: '<span class="fb-cadre">' + img('face-b.webp') + '</span><i class="fb-bandes"></i>'
                + '<span class="fb-retour"><i></i><i></i></span>'
                + '<span class="fb-k7"><span class="fb-etiq"><b>B</b><i></i><i></i></span><span class="fb-vitre"><i class="fb-bobine g"></i><i class="fb-ruban"></i><i class="fb-bobine d"></i></span><i class="fb-pied"></i></span>'
        },
        'la-derniere-ombre': {
            titre: '<span class="t-ombre">La dernière <br>ombre</span>',
            // 1 : au fond du couloir ; 2 : noir complet, ses yeux clignent ; 3 : la lumière revient, elle est tout près
            scene: '<span class="om-cadre">' + img('la-derniere-ombre-1.webp', 'om-1') + img('la-derniere-ombre-2.webp', 'om-2') + img('la-derniere-ombre-3.webp', 'om-3')
                + '<i class="om-lueur"></i><i class="om-oeil g"></i><i class="om-oeil d"></i></span>'
        },
        'heure-de-colle': {
            titre: '<span class="t-colle">Heure <br>de colle</span>',
            // Caché dans le casier. 1 : le couloir est vide ; 2 : il passe la tête devant la fente
            scene: '<span class="om-cadre hc-cadre">' + img('heure-de-colle-1.webp') + img('heure-de-colle-2.webp', 'hc-2') + '<i class="hc-noir"></i></span>'
        },
        'la-chaise-vide': {
            titre: '<span class="t-chaise">La chaise <br>vide</span>',
            // 1 : le collège gris, de dos ; 2 : une onde de couleur part du milieu, tout le monde se retourne
            scene: '<span class="om-cadre cv-cadre">' + img('la-chaise-vide-1.webp') + img('la-chaise-vide-2.webp', 'cv-2') + '<i class="cv-onde"></i>'
                + repeter(9, function (i) { return '<i class="cv-or" style="left:' + (i * 31 + 9) % 92 + '%;top:' + ((i * 23) % 50 + 40) + '%;--i:' + i + '"></i>'; }) + '</span>'
        },
        'espresso-et-equations': {
            titre: '<span class="t-cafe">Espresso <em>&amp;</em> Équations</span>',
            // Le café coule, la serveuse le fête, la caisse imprime la marge (les vrais prix du café au lait dans le jeu)
            scene: img('espresso-fond.webp', 'es-fond') + '<span class="es-cadre">'
                + '<span class="es-serveuse attente">' + img('espresso-serveuse-attente.webp') + '</span><span class="es-serveuse joie">' + img('espresso-serveuse-joie.webp') + '</span>'
                + img('espresso-comptoir.webp', 'es-comptoir') + '<i class="es-aiguille"></i>'
                + '<span class="es-tasse"><i class="es-jet g"></i><i class="es-jet d"></i>' + img('espresso-liquide.webp', 'es-liquide') + img('espresso-creme.webp', 'es-creme') + img('espresso-verre.webp', 'es-verre')
                + repeter(3, function (i) { return '<i class="es-vapeur" style="--i:' + i + '"></i>'; }) + '</span>'
                + '<span class="es-caisse"><span class="es-fente"><span class="es-ticket"><span>Prix<b>2,50 €</b></span><span>Coût<b>−0,40 €</b></span><span class="total">Marge<b>2,10 €</b></span></span></span>'
                + img('espresso-caisse.webp') + '<b class="es-ecran">2,10 €</b>'
                + repeter(3, function (i) { return '<i class="es-piece" style="--i:' + i + '">' + img('espresso-piece.webp') + '</i>'; }) + '</span></span>'
        },
        'calculware': {
            titre: '<span class="t-ware"><span>Press\'</span><span>Maths</span></span>',
            // Quatre manches de 2,5 s : la question tombe, la mèche brûle, la réponse claque et le forain suivant arrive
            scene: [['nitro', '8 × 7 = ?', '56'], ['lou', 'Angle droit ?', '90°'], ['sacha', '25 % de 80 ?', '20'], ['hector', '2 kg en g ?', '2 000 g']].map(function (m, i) {
                return '<span class="cw-manche ' + m[0] + '" style="--i:' + i + '"><i class="cw-fond"></i><i class="cw-rayons"></i>'
                    + '<span class="cw-qui">' + img('calculware-' + m[0] + '-1.webp', 'cw-avant') + img('calculware-' + m[0] + '-2.webp', 'cw-apres') + '</span>'
                    + '<span class="cw-carte"><b class="cw-question">' + m[1] + '</b></span><b class="cw-reponse">' + m[2] + '</b></span>';
            }).join('') + '<span class="cw-meche"><i class="cw-corde"></i><span class="cw-feu">' + img('calculware-flamme.svg') + '</span>' + img('calculware-bombe.svg', 'cw-bombe') + '</span>'
        },
        'plan-b': {
            titre: '<span class="t-planb">Plan <em>B</em></span>',
            // Vecto trace un vecteur ; le Rampant glisse jusqu'au bout de la flèche et tombe dans le trou
            scene: '<span class="pb-sol"><i class="pb-trou"></i><i class="pb-case"></i></span>'
                + '<span class="pb-bat b1">' + img('plan-b-immeuble.webp') + '</span><span class="pb-bat b2">' + img('plan-b-immeuble.webp') + '</span>'
                + '<svg class="pb-fleche" viewBox="0 0 100 40"><path pathLength="1" d="M4 30 H88"/><path class="pb-pointe" d="M80 21 L93 30 L80 39"/></svg>'
                + '<span class="pb-rampant">' + img('plan-b-rampant.webp') + '</span>'
                + '<span class="pb-vecto">' + img('plan-b-vecto.webp') + '</span>'
        },
        'archipel': {
            titre: '<span class="t-archipel">L\'Archipel <em>effacé</em></span>',
            // 1 : l'île est en papier ; 2 : la couleur part du ponton et gagne tout le reste
            scene: '<span class="om-cadre ar-cadre">' + img('archipel-papier.webp') + img('archipel-couleur.webp', 'ar-2') + '<i class="ar-onde"></i></span>'
        },
        'labo-bd': {
            titre: '<img class="t-labo" src="ateliers-affiches/labo-bd-titre.webp" alt="BD Lab !" decoding="async" draggable="false">',
            // Le Gommeur commence à effacer Pixelle ; le script s'assemble, se lance, et fait ce qu'il dit
            scene: '<span class="lb-page"><span class="lb-case haut">' + img('labo-bd-toit.webp', 'lb-toit') + '<i class="lb-rayons"></i>' + img('labo-bd-gommeur.webp', 'lb-gommeur') + '</span>'
                + '<span class="lb-case bas"><i class="lb-points"></i></span><i class="lb-trait"></i>'
                + '<span class="lb-blocs">' + repeter(3, function (i) { return img('labo-bd-bloc-' + (i + 1) + '.webp', 'b' + (i + 1)); }) + '</span>'
                + '<span class="lb-pixelle">' + ['surprise', 'gommee', 'vole', 'gagne'].map(function (p) { return img('labo-bd-' + p + '.webp', p); }).join('') + '</span>'
                + img('labo-bd-boum.webp', 'lb-boum') + '</span>'
        },
        'geometrie': {
            titre: '<span class="t-geo">L\'Atelier <em>de géométrie</em></span>',
            // La construction du triangle équilatéral : un arc depuis A, un arc depuis B, puis les côtés
            scene: '<svg class="ge" viewBox="0 0 200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
                + '<path class="ge-base" d="M58 172H142"/>'
                + '<path class="ge-arc a1" pathLength="100" d="M129 126.7A84 84 0 0 0 82 91.5"/><path class="ge-arc a2" pathLength="100" d="M71 126.7A84 84 0 0 1 118 91.5"/>'
                + '<path class="ge-tri" pathLength="100" d="M58 172L100 99.3L142 172Z"/>'
                + '<g class="ge-pts"><circle cx="58" cy="172" r="3.4"/><circle cx="142" cy="172" r="3.4"/><text x="45" y="184">A</text><text x="147" y="184">B</text></g>'
                + '<g class="ge-c"><circle cx="100" cy="99.3" r="3.4"/><text x="95" y="90">C</text></g>'
                + ['c1', 'c2'].map(function (c) {
                    return '<g class="ge-compas ' + c + '"><g><path d="M42 -52L3 -7" class="br"/><path d="M42 -52L79 -14" class="br"/><path d="M3 -7L0 0" class="po"/><path d="M78 -16L84 0" class="mi"/><path d="M23 -30H61" class="ba"/><circle cx="42" cy="-52" r="6.5" class="te"/><path d="M42 -58V-68" class="br"/></g></g>';
                }).join('') + '</svg>'
        },
        'dossier-404': {
            scene: '<span class="do-lampe"><i></i></span>'
                + '<span class="do-perso p1">' + img('dossier-404-solange-calm.webp') + img('dossier-404-solange-uneasy.webp', 'peur') + '</span>'
                + '<span class="do-perso p3">' + img('dossier-404-basile-calm.webp') + img('dossier-404-basile-uneasy.webp', 'peur') + '</span>'
                + '<span class="do-perso p2">' + img('dossier-404-detective-calm.webp') + '</span>'
        },
        'bureau-de-controle': {
            // Le chat oublie de distribuer sur le 3 ; la copie du robot est juste
            titre: '<span class="t-bureau">Bureau de Contrôle des Maths</span>',
            scene: '<span class="bu-scene">' + img('bureau-guichet.webp', 'bu-fond')
                + '<span class="bu-vitre">' + [['v1', 'chat'], ['v2', 'robot']].map(function (v) {
                    return '<span class="bu-visiteur ' + v[0] + '">' + img('bureau-' + v[1] + '-attend.webp', 'attend') + img('bureau-' + v[1] + '-reagit.webp', 'reagit') + '</span>';
                }).join('') + '</span>'
                + [['c1', '4(x + 3)', '<i></i>= 4x + 3', 'refuse'], ['c2', '5(x + 2)', '= 5x + 10', 'valide']].map(function (c) {
                    return '<span class="bu-copie ' + c[0] + '">' + img('bureau-dossier.webp', 'papier') + '<b>' + c[1] + '</b><b>' + c[2] + '</b>'
                        + img('bureau-marque-' + c[3] + '.webp', 'marque') + (c[0] === 'c1' ? img('bureau-surligneur.webp', 'feutre') : '') + '</span>';
                }).join('')
                + img('bureau-tampon-valide.webp', 'bu-tampon oui') + img('bureau-tampon-refuse.webp', 'bu-tampon non') + '</span>'
        },
        'click-maths': {
            scene: img('click-maths-jour.webp', 'cl-jour') + img('click-maths-nuit.webp', 'cl-nuit')
                + ['+7', '+42', '+56', '×2'].map(function (t, i) { return '<b class="cl-gain" style="--i:' + i + ';left:' + [16, 62, 38, 74][i] + '%">' + t + '</b>'; }).join('')
        },
        'pause-maths': {
            scene: '<i class="pa-etoiles"></i><i class="pa-etoiles bis"></i><i class="pa-filante"></i>'
                + '<svg class="pa-const" viewBox="0 0 120 60" aria-hidden="true"><path pathLength="100" d="M8 46L32 16L58 38L84 8L110 42L58 38"/>'
                + [[8, 46], [32, 16], [58, 38], [84, 8], [110, 42]].map(function (p, i) {
                    return '<path class="et" style="--i:' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"/>';
                }).join('') + '</svg>'
                + '<span class="pa-persos">' + img('pause-maths-1.png') + img('pause-maths-2.png') + img('pause-maths-3.png') + '</span>'
        },
        'echecs': {
            // Le cavalier fait vraiment échec : le roi noir est attaqué, il s'écarte d'une case
            scene: '<span class="ec-vue"><span class="ec-sol"><i class="ec-case d"></i><i class="ec-case a"></i><i class="ec-case r"></i>'
                + [['bR', 1, 0], ['bK', 4, 0], ['wQ', 1, 4], ['wK', 4, 4]].map(function (p) {
                    return '<span class="ec-piece ' + p[0] + '" style="--x:' + p[1] + ';--y:' + p[2] + '">' + img('echecs-' + p[0] + '.svg') + '</span>';
                }).join('') + '<span class="ec-piece ec-cavalier">' + img('echecs-wN.svg') + '</span></span></span>'
        },
        'cube': {
            scene: '<span class="cu-sol"><i></i></span>' + repeter(6, function (i) { return '<i class="cu-poussiere" style="--i:' + i + '"></i>'; })
                + '<i class="cu-onde"></i><i class="cu-onde bis"></i>' + repeter(8, function (i) { return '<i class="cu-eclat" style="--i:' + i + '"></i>'; })
                + '<span class="cu"><span class="cu-x"><span class="cu-y"><span class="cu-bas">' + couronne('cu-b2', 6) + face('cu-dessous', '#ffd21f', 9) + '<span class="cu-f cu-coeur"></span></span>'
                + '<span class="cu-haut">' + couronne('cu-h1', 3) + face('cu-dessus', '#f3f1ea', 9) + '<span class="cu-f cu-coeur"></span></span></span></span></span>'
        }
    };
})();
