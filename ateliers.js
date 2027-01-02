// ============================================
//   ateliers.js — La liste des ateliers de l'accueil
//
//   AJOUTER UN ATELIER : ajouter une ligne dans ATELIERS, à la place voulue
//   (l'ordre de la liste est l'ordre d'affichage), et déposer son image dans
//   ateliers-affiches/ (640 × 740 px, .webp, le sujet plutôt vers le bas : le
//   titre se pose en haut). Pour une affiche animée, voir ateliers-affiches.js.
//
//   nom, phrase  : ce que l'élève lit sur la carte
//   url          : la page du jeu
//   affiche      : le nom de l'image, sans « .webp », ou de l'affiche animée
//   classes      : les classes concernées ; TOUTES si le jeu va à tout le monde
//   special      : (facultatif) étiquette dorée, ex. 'Spécial 3e'
//   coeur        : (facultatif) true pour un coup de cœur : grande affiche, en
//                  tête de l'étagère. En garder deux ou trois au plus.
//   devant       : (facultatif) true : une fois la classe choisie, passe juste
//                  après les coups de cœur ; sinon, garde sa place dans la liste
//   nouveau      : (facultatif) true pour l'étiquette « Nouveau »
//   ailleurs     : (facultatif) true pour un jeu sans carte ici, parce qu'il a déjà sa
//                  place sur l'accueil (le train du jour, sur le titre) ; Margot et les crédits le gardent
//   apresChoix   : (facultatif) true : visible seulement une fois la classe
//                  choisie (jeu d'horreur : pas de 6e qui tombe dessus)
//
//   Un jeu lié à un chapitre n'est PAS un atelier : il se range dans data.js.
// ============================================
(function () {
    var TOUTES = ['6eme', '5eme', '4eme', '3eme', '2nde', '1erestc', '1erespe'];
    var COLLEGE = ['6eme', '5eme', '4eme', '3eme'];

    window.ATELIERS = [
        // Ordre voulu par Nicolas (28/12/2026 ; La ronde puis Bouquet final après Espresso, 02/01/2027). Les deux derniers jeux lancés par l'élève passent toujours devant (voir mlAteliers.pour).
        // Les coups de cœur
        { nom: 'Plume & Compas', phrase: 'Le grand jeu de cartes : réponds juste pour frapper plus fort.', url: 'plume-et-compas/index.html', affiche: 'plume-et-compas', classes: ['5eme', '4eme', '3eme'], coeur: true },
        { nom: 'Cordée', phrase: 'Encorde multiples, diviseurs et nombres premiers.', url: 'jeu_cordee.html', affiche: 'cordee', classes: COLLEGE, coeur: true },
        // Les grands jeux
        { nom: "Press'Maths", phrase: 'Des micro-jeux de quelques secondes : réponds avant que la bombe explose.', url: 'calculware/', affiche: 'calculware', classes: COLLEGE, nouveau: true },
        { nom: 'BD Lab !', phrase: 'Enquête, assemble tes blocs et sauve la ville, case après case.', url: 'labo-bd/', affiche: 'labo-bd', classes: COLLEGE, nouveau: true },
        { nom: 'Bureau de Contrôle des Maths', phrase: 'Trouve l\'erreur dans chaque copie et sors ton tampon.', url: 'bureau-de-controle/index.html', affiche: 'bureau-de-controle', classes: ['5eme', '4eme', '3eme'], nouveau: true },
        { nom: 'Plan B', phrase: 'Des robots, une ville, zéro arme : bats les machines avec la géométrie.', url: 'plan-b/', affiche: 'plan-b', classes: COLLEGE, nouveau: true },
        { nom: "L'Archipel effacé", phrase: 'Mesure, calcule et fais renaître une île entière.', url: 'archipel/', affiche: 'archipel', classes: ['4eme', '3eme'], nouveau: true },
        { nom: 'Espresso & Équations', phrase: 'Tiens ton café : fixe tes prix, engage ton équipe et fais parler les chiffres.', url: 'espresso-et-equations/', affiche: 'espresso-et-equations', classes: COLLEGE, nouveau: true },
        { nom: 'La ronde', phrase: 'Trace ta courbe : ton personnage la suit dans le collège, la nuit. Ne te fais pas voir !', url: 'la-ronde/', affiche: 'la-ronde', classes: ['4eme', '3eme'], nouveau: true },
        { nom: 'Bouquet final', phrase: 'Tire le feu d\'artifice du port : chaque fusée suit la parabole que tu écris.', url: 'bouquet-final/', affiche: 'bouquet-final', classes: ['1erestc', '1erespe'], nouveau: true },
        // L'aventure de la classe : juste après les coups de cœur en 6e ou en 5e, ici quand on voit toutes les classes
        { nom: "L'Aube enfouie", phrase: "Lie-toi à des Familiers et ramène l'aube.", url: 'terres-d-aube/', affiche: 'terres-d-aube', classes: ['6eme'], special: 'Spécial 6e', devant: true },
        { nom: "L'Aube enfouie : Le Dernier Matin", phrase: 'Deux enfants, deux mondes, une radio. Ramène le matin.', url: 'terres-d-aube-5e/', affiche: 'terres-d-aube-5e', classes: ['5eme'], special: 'Spécial 5e', nouveau: true, devant: true },
        { nom: 'Dossier 404 : Contradiction', phrase: 'Interroge les suspects et prouve par le calcul qui ment.', url: 'dossier-404/index.html', affiche: 'dossier-404', classes: COLLEGE, nouveau: true },
        { nom: 'Face B', phrase: 'Un vieux baladeur, un secret, et le temps qui se rembobine.', url: 'face-b/', affiche: 'face-b', classes: ['4eme', '3eme'], nouveau: true },
        { nom: 'Le train du jour', phrase: 'Un voyage différent chaque jour : trace la voie, répare le pont, trie les wagons, croise l’autre train.', url: 'train-du-jour/', affiche: 'train-du-jour', classes: COLLEGE, ailleurs: true },
        // Les jeux d'horreur : trois histoires. Les 3e les choisissent toutes dans La dernière ombre.
        { nom: 'La dernière ombre', phrase: 'Une nuit au collège, trois histoires à choisir.', url: 'la-derniere-ombre/', affiche: 'la-derniere-ombre', classes: ['3eme'], special: 'Spécial 3e', apresChoix: true },
        { nom: 'La chaise vide', phrase: 'Un collège gris, une place vide. Fais revenir les couleurs.', url: 'la-derniere-ombre/chaise-vide.html', affiche: 'la-chaise-vide', classes: ['4eme'], special: 'Spécial 4e', apresChoix: true },
        { nom: 'Heure de colle', phrase: 'Trouve sa règle, puis cache-toi avant que M. Malice arrive.', url: 'la-derniere-ombre/heure-de-colle.html', affiche: 'heure-de-colle', classes: ['4eme'], special: 'Spécial 4e', apresChoix: true, nouveau: true },
        // Les classiques
        { nom: "Click'Maths", phrase: 'Clique, calcule juste et passe en classe supérieure.', url: 'click-maths.html', affiche: 'click-maths', classes: COLLEGE },
        { nom: 'Le Cube', phrase: 'Un mode histoire pour vraiment apprendre à le résoudre.', url: 'jeu_cube.html', affiche: 'cube', classes: TOUTES },
        { nom: 'Échecs', phrase: 'Des leçons pour débuter et 20 niveaux.', url: 'jeu_echecs.html', affiche: 'echecs', classes: TOUTES },
        { nom: 'La Pause Maths', phrase: 'Relève les défis et allume les étoiles de ton ciel.', url: 'pause-maths-defis.html', affiche: 'pause-maths', classes: ['4eme', '3eme'] },
        { nom: 'L\'Atelier de géométrie', phrase: 'Règle, équerre, compas et rapporteur, comme sur ta table.', url: 'ateliers_geometrie.html', affiche: 'geometrie', classes: COLLEGE }
    ];

    // ============================================
    //   Classe choisie par l'élève
    //   <html data-classe="3eme"> : ateliers.css n'affiche plus que ce niveau.
    //   <html data-vue="ateliers"> : la salle des ateliers (adresse #ateliers).
    //   Ce fichier est lu dans le <head> : la page s'affiche directement au bon niveau.
    //   Lien direct pour une classe : mathenlarge.fr/?classe=3e
    // ============================================
    var CLE = 'mathenlarge_classe';
    var COURTS = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e', '2nde': '2de', '1erestc': '1re TC', '1erespe': '1re spé' };
    var racine = document.documentElement;

    function normaliser(texte) {
        var t = String(texte || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
        var m = /^([3-6])e(me)?$/.exec(t);
        if (m) return m[1] + 'eme';
        if (/^2n?de?$/.test(t)) return '2nde';
        if (/^1(re|ere)?(spe|respe|erespe|specialite)$/.test(t)) return '1erespe';
        if (/^1(re|ere|erestc|retc)$/.test(t)) return '1erestc';
        return '';
    }
    function poser(niv) {
        if (COURTS[niv]) racine.setAttribute('data-classe', niv);
        else racine.removeAttribute('data-classe');
    }
    function poserVue() {
        if (location.hash === '#ateliers') racine.setAttribute('data-vue', 'ateliers');
        else racine.removeAttribute('data-vue');
    }

    window.mlClasse = {
        cle: CLE,
        courts: COURTS,
        actuelle: function () { return racine.getAttribute('data-classe') || ''; },
        poser: poser,
        poserVue: poserVue,
        // Retenue le temps de la visite seulement : voir retourDansLeSite()
        retenir: function (niv) {
            try { if (COURTS[niv]) sessionStorage.setItem(CLE, niv); else sessionStorage.removeItem(CLE); } catch (e) {}
        }
    };

    // ============================================
    //   Ateliers déjà lancés sur cet appareil : { adresse: date du dernier lancement }
    //   Les derniers passent en tête avec « Continuer » (chaque jeu garde lui-même la partie).
    // ============================================
    var CLE_LANCES = 'mathenlarge_ateliers_lances';
    // Même jeu, avec ou sans « index.html » au bout de l'adresse
    function nette(url) { return url.replace(/index\.html$/, ''); }
    function lances() {
        var l = {};
        try {
            var brut = JSON.parse(localStorage.getItem(CLE_LANCES)) || {};
            Object.keys(brut).forEach(function (u) { l[nette(u)] = Math.max(l[nette(u)] || 0, brut[u]); });
        } catch (e) {}
        return l;
    }
    window.mlAteliers = {
        noter: function (url) { window.mlXpAteliers.noter(nette(url)); },   // xp-ateliers.js, chargé juste avant
        // Les ateliers d'une classe ('' = tout voir), dans l'ordre d'affichage :
        // les deux derniers lancés, les coups de cœur, l'aventure de la classe, puis la liste
        pour: function (niv) {
            var l = lances();
            var liste = window.ATELIERS.filter(function (a) { return !a.ailleurs && (niv ? a.classes.indexOf(niv) >= 0 : !a.apresChoix); });
            var repris = liste.filter(function (a) { return l[nette(a.url)]; })
                .sort(function (a, b) { return l[nette(b.url)] - l[nette(a.url)]; }).slice(0, 2);
            var autres = liste.filter(function (a) { return repris.indexOf(a) < 0; });
            var rang = function (a) { return a.coeur ? 0 : niv && a.devant ? 1 : 2; };
            return repris.map(function (a) { return { atelier: a, repris: true }; })
                .concat([0, 1, 2].map(function (r) { return autres.filter(function (a) { return rang(a) === r; }); }).flat())
                .map(function (x) { return x.atelier ? x : { atelier: x, repris: false }; });
        }
    };

    // Par défaut, l'accueil montre toutes les classes. La classe choisie n'est gardée
    // que si l'élève revient d'une page du site (un jeu, un exercice…), pas s'il ouvre
    // ou recharge l'accueil.
    function retourDansLeSite() {
        var nav = performance.getEntriesByType('navigation')[0];
        var type = nav ? nav.type : 'navigate';
        return type === 'back_forward' || (type === 'navigate' && document.referrer.indexOf(location.origin + '/') === 0);
    }

    var demandee = '';
    try {
        var params = new URLSearchParams(location.search);
        if (params.has('classe')) {
            demandee = normaliser(params.get('classe'));
            params.delete('classe');
            var reste = params.toString();
            history.replaceState(null, '', location.pathname + (reste ? '?' + reste : '') + location.hash);
            if (demandee) window.mlClasse.retenir(demandee);
        }
        localStorage.removeItem(CLE);   // ancienne version : la classe restait d'une visite à l'autre
        if (!demandee && retourDansLeSite()) demandee = normaliser(sessionStorage.getItem(CLE));
        if (!demandee) window.mlClasse.retenir('');
    } catch (e) {}
    poser(demandee);
    poserVue();
})();
