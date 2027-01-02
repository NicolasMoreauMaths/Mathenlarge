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

    // Cordée a changé de D.A. (janvier 2027) : ce numéro oblige les téléphones à retélécharger ses images
    var V_CORDEE = '?v=carnet';

    window.AFFICHES = {
        'plume-et-compas': {
            titre: '<span class="t-plume">Plume <em>&amp;</em> Compas</span>',
            scene: '<span class="pl-heros">' + img('plume-et-compas-heros.svg') + '</span>'
                + '<span class="pl-ennemi e1"><b class="pl-coup">−12</b>' + img('plume-et-compas-encre.svg') + '</span>'
                + '<span class="pl-ennemi e2">' + img('plume-et-compas-egalite.svg') + '</span>'
        },
        'cordee': {
            titre: '<span class="t-cordee">Cordée</span>',
            scene: ['ciel', 'loin', 'moyen', 'mont', 'avant'].map(function (p) { return img('cordee-' + p + '.webp' + V_CORDEE, 'co-plan ' + p); }).join('')
                + '<span class="co-cartes"><span class="k1">' + img('cordee-carte-edelweiss.webp' + V_CORDEE) + '<b>6</b></span><span class="k3">'
                + img('cordee-carte-boussole.webp' + V_CORDEE) + '<b>18</b></span><span class="k2">' + img('cordee-carte-boussole.webp' + V_CORDEE) + '<b>12</b></span></span>'
                + '<span class="co-groupe">' + img('cordee-grimpeurs.webp') + '</span>'
                + repeter(3, function (i) { return '<i class="co-oiseau" style="--i:' + i + '"></i>'; })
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
            // Le cahier de brouillon du jeu. Quatre manches de 2,5 s, une par feuille : la question s'écrit, la mèche brûle,
            // la réponse est entourée au crayon, puis la feuille est arrachée et le forain suivant est déjà dessous.
            scene: [['nitro', '8 × 7 = ?', '56'], ['lou', 'Angle droit ?', '90°'], ['sacha', '25 % de 80 ?', '20'], ['hector', '2 kg en g ?', '2 000 g']].map(function (m, i) {
                return '<span class="cw-manche ' + m[0] + '" style="--i:' + i + '"><i class="cw-fond"></i><i class="cw-rayons"></i>'
                    + '<span class="cw-qui">' + img('press-maths-' + m[0] + '-1.webp', 'cw-avant') + img('press-maths-' + m[0] + '-2.webp', 'cw-apres') + '</span>'
                    + '<b class="cw-question">' + m[1] + '</b><b class="cw-reponse">' + m[2]
                    + '<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M150 12C90 -2 14 10 8 48C4 88 74 98 120 94C176 90 198 66 190 40C182 14 120 4 66 14"/></svg></b></span>';
            }).join('') + '<span class="cw-meche"><i class="cw-corde"></i><span class="cw-feu">' + img('press-maths-flamme.svg') + '</span>' + img('press-maths-bombe.svg', 'cw-bombe') + '</span>'
        },
        'la-ronde': {
            titre: '<span class="t-ronde">La ronde</span>',
            // Comme dans le jeu : le crayon trace la courbe, puis l'élève la suit. Il attend derrière le carton (le palier) pendant que le gardien passe.
            scene: '<span class="lr-cadre"><svg viewBox="0 0 640 740" aria-hidden="true"><path class="lr-axes" d="M66 690V300m-13 20 13-22 13 22M50 676H610m-20-13 22 13-22 13"/><path class="lr-courbe" pathLength="100" d="M66 676L236 520H396L556 350"/></svg>'
                + '<span class="lr-but">' + img('la-ronde-ballon.webp') + '</span><span class="lr-gardien"><i class="lr-lampe"></i><i class="lr-corps"></i></span>'
                + '<span class="lr-eleve"><i class="lr-corps marche"></i><i class="lr-corps repos"></i></span>' + img('la-ronde-carton.webp', 'lr-carton') + img('la-ronde-crayon.webp', 'lr-crayon') + '</span>'
        },
        'bouquet-final': {
            titre: '<span class="t-bouquet">Bouquet<br>final</span>',
            scene: '<span class="om-cadre bf-cadre">' + img('bouquet-final-port.webp', 'bf-port')
                + '<svg viewBox="0 0 640 740" aria-hidden="true"><path pathLength="1" d="M180 545Q250 315 320 315"/><path pathLength="1" d="M560 545Q515 255 470 255"/><path pathLength="1" d="M40 545Q100 365 160 365"/></svg>'
                + ['or', 'rouge', 'anneau'].map(function (n, i) { return '<span class="bf-eclat e' + i + '">' + img('bouquet-final-' + n + '.webp') + '</span><span class="bf-eclat reflet e' + i + '">' + img('bouquet-final-' + n + '.webp') + '</span>'; }).join('') + '</span>'
        },
        'plan-b': {
            titre: '<span class="t-planb">Plan <em>B</em></span>',
            // La vraie ville du jeu, photographiée en 3D. Vecto trace un vecteur ; le Rampant glisse jusqu'au bout de la flèche et tombe dans le trou
            scene: '<span class="om-cadre pb-cadre">' + img('plan-b-ville.webp', 'pb-ville')
                + '<span class="pb-case" style="left:15.78%;top:57.43%;width:17.03%">' + img('plan-b-case.webp') + '</span>'
                + '<span class="pb-fleche" style="left:24.22%;top:58.24%;width:53.75%">' + img('plan-b-fleche.webp') + '</span>'
                + '<span class="pb-piste"><span class="pb-rampant" style="left:15.94%;top:49.86%;width:16.09%">' + img('plan-b-rampant.webp') + '</span></span>'
                + '<span class="pb-vecto calme" style="left:21.56%;top:59.86%;width:35.47%">' + img('plan-b-vecto.webp') + '</span>'
                + '<span class="pb-vecto tir" style="left:28.91%;top:59.86%;width:28.44%">' + img('plan-b-vecto-tir.webp') + '</span></span>'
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
            // La construction du triangle équilatéral : un arc depuis A, un arc depuis B, puis les côtés.
            // Bureau et compas photographiés en 3D ; le compas est une planche de 24 vues (6 × 4). Le tracé suit la même perspective.
            scene: '<span class="om-cadre ge-cadre">' + img('geometrie-bureau.webp')
                + '<svg class="ge" viewBox="0 0 640 740" aria-hidden="true"><path class="ge-base" d="M177.4 578.5H462.6"/>'
                + '<path class="ge-arc a1" pathLength="100" d="M389.5 440.2L381.3 433.5L372.8 427L364 421L354.9 415.2L345.6 409.9L336 404.8L326.2 400.2L316.2 395.9L305.9 391.9L295.5 388.4L284.9 385.2L274.1 382.3L263.3 379.9L252.2 377.8L241.1 376.1L229.9 374.7"/><path class="ge-arc a2" pathLength="100" d="M250.5 440.2L258.7 433.5L267.2 427L276 421L285.1 415.2L294.4 409.9L304 404.8L313.8 400.2L323.8 395.9L334.1 391.9L344.5 388.4L355.1 385.2L365.9 382.3L376.7 379.9L387.8 377.8L398.9 376.1L410.1 374.7"/>'
                + '<path class="ge-tri" pathLength="100" d="M177.4 578.5L320 397.5L462.6 578.5Z"/>'
                + '<g class="ge-pts"><circle cx="177.4" cy="578.5" r="6"/><circle cx="462.6" cy="578.5" r="6"/><text x="143.4" y="608.5">A</text><text x="474.6" y="608.5">B</text></g>'
                + '<g class="ge-c"><circle cx="320" cy="397.5" r="6"/><text x="309" y="377.5">C</text></g></svg>'
                + '<span class="ge-compas c1"><span>' + img('geometrie-compas.webp') + '</span></span><span class="ge-compas c2"><span>' + img('geometrie-compas.webp') + '</span></span></span>'
        },
        'dossier-404': {
            // Le titre de l'accueil du jeu : l'étiquette, le 404 barré d'un fil rouge tendu entre deux punaises
            titre: '<span class="t-dossier"><small>Dossier</small> <b>404<svg viewBox="0 0 520 200" aria-hidden="true"><path class="om" d="M34 150C150 168 330 62 486 44"/><path d="M34 146C150 164 330 58 486 40"/><circle cx="34" cy="146" r="13"/><circle cx="486" cy="40" r="13"/></svg></b> <em>Contradiction</em></span>',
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
            titre: '<span class="t-pause">La Pause Maths</span>',
            // Les explorateurs du jeu, debout sur une petite lune, sous leur constellation
            scene: '<i class="pa-etoiles"></i><i class="pa-etoiles bis"></i><i class="pa-filante"></i>'
                + '<svg class="pa-const" viewBox="0 0 120 60" aria-hidden="true"><path pathLength="100" d="M8 46L32 16L58 38L84 8L110 42L58 38"/>'
                + [[8, 46], [32, 16], [58, 38], [84, 8], [110, 42]].map(function (p, i) {
                    return '<path class="et" style="--i:' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"/>';
                }).join('') + '</svg>'
                + '<span class="pa-persos">' + img('pause-maths-lune.png', 'pa-lune') + img('pause-maths-1.png') + img('pause-maths-2.png') + img('pause-maths-3.png') + '</span>'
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
