/* Logo de saison — Mathenlarge
   Le logo affiché dans l'onglet du navigateur et dans l'en-tête change tout seul
   à certaines dates (Noël, Halloween, journée de π…). Les dessins sont dans le
   dossier logo/, en deux versions :
     logo/<id>.svg         avec sa tuile de fond, pour l'onglet du navigateur ;
     logo/<id>-entete.svg  sans fond, pour l'en-tête sombre du site (il se pose
                           sur le décor choisi par l'élève).
   Le reste de l'année, c'est logo/mathenlarge.svg et logo/mathenlarge-entete.svg.

   L'icône installée sur un téléphone ne change jamais (manifest.json) : les
   téléphones ne la remettent pas à jour de façon fiable.

   Pour voir une version sans attendre sa date, ajouter ?logo=… à l'adresse :
   index.html?logo=halloween
   (noel, nouvel-an, galette, pi, poisson, paques, ete, rentree, halloween, classique)

   Ajouter une saison : déposer logo/<id>.svg et logo/<id>-entete.svg, puis
   ajouter une ligne à SAISONS. */
(function () {
    'use strict';

    var DOSSIER = 'logo/';

    // Dimanche de Pâques d'une année (calendrier grégorien) → [mois, jour]
    function paques(annee) {
        var a = annee % 19, b = Math.floor(annee / 100), c = annee % 100;
        var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
        var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
        var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
        var m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
        return [Math.floor(n / 31), (n % 31) + 1];
    }

    // Du Vendredi saint au lundi de Pâques
    function weekEndDePaques(m, j, annee) {
        var p = paques(annee);
        var ecart = Math.round((new Date(annee, m - 1, j) - new Date(annee, p[0] - 1, p[1])) / 86400000);
        return ecart >= -2 && ecart <= 1;
    }

    // m = mois (1 à 12), j = jour, a = année.
    // L'ordre compte : la première période qui contient la date l'emporte.
    // Noël et Halloween suivent les mêmes dates que les décors de saison du site.
    var SAISONS = [
        { id: 'poisson',   mot: 'Poisson d’avril !',                     quand: function (m, j) { return m === 4 && j === 1; } },
        { id: 'pi',        mot: '14 mars : c’est la journée de π (3,14…)', quand: function (m, j) { return m === 3 && j === 14; } },
        { id: 'paques',    mot: 'Chasse aux œufs !',                     quand: weekEndDePaques },
        { id: 'nouvel-an', mot: 'Bonne année !',                         quand: function (m, j) { return m === 1 && j <= 2; } },
        { id: 'galette',   mot: 'Galette des rois : qui aura la fève ?', quand: function (m, j) { return m === 1 && j >= 3 && j <= 9; } },
        { id: 'ete',       mot: 'Bonnes vacances !',                     quand: function (m, j) { return (m === 7 && j >= 5) || m === 8; } },
        { id: 'rentree',   mot: 'Bonne rentrée !',                       quand: function (m, j) { return m === 9 && j <= 10; } },
        { id: 'halloween', mot: 'Joyeux Halloween !',                    quand: function (m, j) { return (m === 10 && j >= 15) || (m === 11 && j <= 2); } },
        { id: 'noel',      mot: 'Joyeuses fêtes !',                      quand: function (m, j) { return m === 12; } }
    ];

    function saisonDu(date) {
        var m = date.getMonth() + 1, j = date.getDate(), a = date.getFullYear();
        for (var i = 0; i < SAISONS.length; i++) {
            if (SAISONS[i].quand(m, j, a)) return SAISONS[i];
        }
        return null;
    }

    // ?logo=… dans l'adresse : aperçu d'une version précise (« classique » = logo habituel)
    function saisonDemandee() {
        var demande = null;
        try { demande = new URLSearchParams(location.search).get('logo'); } catch (e) {}
        if (!demande) return undefined;
        if (demande === 'classique') return null;
        for (var i = 0; i < SAISONS.length; i++) {
            if (SAISONS[i].id === demande) return SAISONS[i];
        }
        return undefined;
    }

    var demandee = saisonDemandee();
    var saison = demandee !== undefined ? demandee : saisonDu(new Date());

    // Onglet du navigateur : on remplace l'icône seulement s'il y a une saison en cours
    if (saison) {
        var anciens = document.querySelectorAll('link[rel~="icon"]');
        for (var i = 0; i < anciens.length; i++) anciens[i].parentNode.removeChild(anciens[i]);
        var lien = document.createElement('link');
        lien.rel = 'icon';
        lien.type = 'image/svg+xml';
        lien.href = DOSSIER + saison.id + '.svg';
        document.head.appendChild(lien);
    }

    // En-tête : appelée juste après la balise <img> du logo
    window.mlLogoSaison = function (img) {
        if (!img || !saison) return;
        img.src = DOSSIER + saison.id + '-entete.svg';
        img.title = saison.mot;
    };
    window.mlLogoSaison.saison = saison ? saison.id : null;
    window.mlLogoSaison.saisonDu = function (date) { var s = saisonDu(date); return s ? s.id : null; };
})();
