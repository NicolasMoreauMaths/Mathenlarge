const CACHE_NAME = 'mathenlarge-v440';
// Polices (Google Fonts, KaTeX, MathJax) : cache à part, gardé d'une version à l'autre.
const CACHE_POLICES = 'mathenlarge-polices';
// Pages, scripts et images déjà ouverts : cache gardé d'une version à l'autre.
// Il se remplit au fil des visites ; hors connexion, on retrouve ce qu'on a déjà ouvert.
const CACHE_PAGES = 'mathenlarge-pages';

// Mis en cache dès l'installation, à chaque nouvelle version : seulement
// l'essentiel (accueil + scripts communs), pour ne pas faire retélécharger
// tout le site sur téléphone à chaque mise à jour. Inutile d'ajouter ici
// les nouvelles pages : elles sont gardées dès leur première ouverture.
const URLS_TO_CACHE = [
  "./",
  "./index.html",
  "hors-ligne.html",
  "transfert.js",
  "classe-hors-ligne.js",
  "polices/google/nunito_fredoka-one-f0cdeaf2.css",
  "retravailler.html",
  "onglets-reviser.js",
  "margot.webp",
  "margot-animee.js",
  "deco/margot/expressions.webp",
  "brevet-mobile.js",
  "largeur-mobile.js",
  "saisie-maths.js",
  "katex/katex.min.css",
  "katex/katex.min.js",
  "katex/contrib/auto-render.min.js",
  "atelier-geo.css",
  "atelier-geo.js",
  "orientation.js",
  "data.js",
  "ateliers.js",
  "xp-ateliers.js",
  "sauvegarde-code.js",
  "garder-partie.js",
  "son-au-lancement.js",
  "ateliers.css",
  "train-du-jour/accueil/accueil.css",
  "train-du-jour/accueil/accueil.js",
  "train-du-jour/voyages.js",
  "train-du-jour/moteur.js",
  "coup-de-pouce.css",
  "ateliers-affiches.js",
  "ateliers-affiches.css",
  "imprimer.js",
  "indices.js",
  "echauffement.js",
  "echauffement.css",
  "echauffement-exemples.js",
  "sauvegarde.js",
  "reprise-serie.js",
  "navigation-fiches.js",
  "confort.js",
  "traduction.js",
  "curseur.js",
  "decos-animees.js",
  "corrections.js",
  "fiche-theme.js",
  "logo-saison.js",
  "logo/mathenlarge.svg",
  "logo/mathenlarge-entete.svg"
];

// Polices des formules : téléchargées une seule fois (seulement celles qui
// manquent), puis gardées dans CACHE_POLICES.
const POLICES_FORMULES = [
  "polices/saisie-maths-italique.woff2",
  "polices/saisie-maths-gras.woff2",
  "katex/fonts/KaTeX_AMS-Regular.woff2",
  "katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "katex/fonts/KaTeX_Main-Bold.woff2",
  "katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "katex/fonts/KaTeX_Main-Italic.woff2",
  "katex/fonts/KaTeX_Main-Regular.woff2",
  "katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "katex/fonts/KaTeX_Math-Italic.woff2",
  "katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "katex/fonts/KaTeX_Script-Regular.woff2",
  "katex/fonts/KaTeX_Size1-Regular.woff2",
  "katex/fonts/KaTeX_Size2-Regular.woff2",
  "katex/fonts/KaTeX_Size3-Regular.woff2",
  "katex/fonts/KaTeX_Size4-Regular.woff2",
  "katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_AMS-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Calligraphic-Bold.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Calligraphic-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Fraktur-Bold.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Fraktur-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Main-Bold.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Main-Italic.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Main-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Math-BoldItalic.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Math-Italic.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Math-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_SansSerif-Bold.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_SansSerif-Italic.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_SansSerif-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Script-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Size1-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Size2-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Size3-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Size4-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Typewriter-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Vector-Bold.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Vector-Regular.woff",
  "mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Zero.woff"
];

// Google Fonts.
// - fonts.gstatic.com : fichiers de police (adresses qui ne changent jamais) :
//   cache d'abord.
// - fonts.googleapis.com : feuille de style : réseau d'abord, cache hors ligne.
//   Elle est demandée en mode « cors » pour obtenir une réponse lisible (une
//   réponse opaque occuperait beaucoup de place dans le quota du navigateur).
function policeGoogle(request, url) {
  return caches.open(CACHE_POLICES).then(cache => {
    if (url.hostname === 'fonts.gstatic.com') {
      return cache.match(request).then(cached => cached || fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }));
    }
    return fetch(url.href, { mode: 'cors', credentials: 'omit' })
      .then(response => {
        if (response && response.ok) cache.put(url.href, response.clone());
        return response;
      })
      .catch(() => cache.match(url.href).then(cached => cached || fetch(request)));
  });
}

// Fichiers nécessitant une stratégie Network First
function isNetworkFirst(url) {
  return url.endsWith('.html') || url.endsWith('.js') || url.endsWith('.css') || url.includes('/classes-hors-ligne/') || url === '/r';   // /r : l'adresse des étiquettes (r.html)
}

// Installation : l'essentiel est remis à jour ; les polices des formules ne
// sont téléchargées que si elles manquent.
self.addEventListener('install', event => {
  event.waitUntil(Promise.all([
    caches.open(CACHE_NAME).then(cache => Promise.allSettled(
      URLS_TO_CACHE.map(url =>
        cache.add(url).catch(err => console.warn('Cache miss:', url, err))
      )
    )),
    caches.open(CACHE_POLICES).then(cache => Promise.allSettled(
      POLICES_FORMULES.map(url =>
        cache.match(url).then(dejaLa => dejaLa || cache.add(url))
          .catch(err => console.warn('Cache miss:', url, err))
      )
    ))
  ]));
  self.skipWaiting();
});

// Activation : on supprime les anciennes versions de l'essentiel,
// mais on garde les polices et les pages déjà ouvertes.
// On ne touche qu'aux caches « mathenlarge-… » : les jeux (Plume & Compas,
// Bureau de Contrôle) ont les leurs, nécessaires pour jouer sans connexion.
self.addEventListener('activate', event => {
  const aGarder = [CACHE_NAME, CACHE_POLICES, CACHE_PAGES];
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k.startsWith('mathenlarge-') && !aGarder.includes(k)).map(k => {
          console.log('Suppression ancien cache :', k);
          return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

function garder(request, response) {
  if (response && response.status === 200 && response.type === 'basic') {
    const clone = response.clone();
    caches.open(CACHE_PAGES).then(cache => cache.put(request, clone));
  }
  return response;
}

// Hors connexion : la dernière version vue ou téléchargée (CACHE_PAGES), d'abord à la même adresse, sinon sans « ?v=2 ».
async function enMemoire(request) {
  const pages = await caches.open(CACHE_PAGES);
  return await pages.match(request) || await pages.match(request, { ignoreSearch: true }) || caches.match(request, { ignoreSearch: true });
}

// Hors connexion, pour une ressource jamais ouverte : hors-ligne.html remplace une
// PAGE introuvable (elle l'explique et liste les pages disponibles), mais jamais un script, une feuille de style ou une image
// (du HTML servi à leur place provoquerait des erreurs incompréhensibles).
function secours(request) {
  return request.mode === 'navigate' ? caches.match('hors-ligne.html').then(r => r || caches.match('./index.html')) : Response.error();
}

// Wifi qui rame sans couper (toute une classe connectée) : si le réseau n'a pas commencé à répondre
// au bout de ATTENTE_MAX, on montre la version gardée en mémoire. La réponse du réseau, quand elle
// arrive, est rangée pour la prochaine fois. Une page jamais ouverte attend le réseau, comme avant.
const ATTENTE_MAX = 3000;
// Réseau reconnu lent : pendant 30 s, les autres fichiers de la page n'attendent presque plus
// (sinon ils ajouteraient 3 s chacun à leur tour).
const ATTENTE_COURTE = 300;
let lentJusqua = 0;

function reseauPuisMemoire(event) {
  const request = event.request;
  const reseau = fetch(request).then(response => garder(request, response));
  event.waitUntil(reseau.catch(() => {}));
  return new Promise(resolve => {
    const minuteur = setTimeout(() => {
      enMemoire(request).then(cached => {
        if (!cached) return;
        lentJusqua = Date.now() + 30000;
        resolve(cached);
      }).catch(() => {});
    }, Date.now() < lentJusqua ? ATTENTE_COURTE : ATTENTE_MAX);
    reseau.then(response => {
      clearTimeout(minuteur);
      resolve(response);
    }, () => {
      clearTimeout(minuteur);
      resolve(enMemoire(request).then(cached => cached || secours(request)));
    });
  });
}

// Fetch : Network First pour .html, .js et .css ; Cache First pour les
// polices ; pour les images et le reste, réponse immédiate depuis le cache
// puis mise à jour discrète en arrière-plan (une image remplacée sur le site
// finit donc toujours par être mise à jour).
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // « Télécharger ma classe » (classe-hors-ligne.js) range elle-même ce qu'elle reçoit.
  if (url.searchParams.has('hl')) return;

  // L'Aube enfouie (dossier terres-d-aube/) : le jeu se sert seul, sans passer par ce cache.
  // Ses peintures et ses personnages (plusieurs centaines de Mo en tout) rempliraient le cache du site,
  // et ses musiques sont lues par morceaux.
  if (url.origin === self.location.origin && url.pathname.includes('/terres-d-aube/')) return;
  // Ses images et ses sons, publiés à part (dépôt mathenlarge-aube) : pareil.
  if (url.pathname.startsWith('/mathenlarge-aube/')) return;
  // L'Aube enfouie : Le Dernier Matin (dossier terres-d-aube-5e/) : pareil.
  if (url.origin === self.location.origin && url.pathname.includes('/terres-d-aube-5e/')) return;
  // La dernière ombre (dossier la-derniere-ombre/) : pareil, ses modèles 3D et ses sons ne passent pas par ce cache.
  if (url.origin === self.location.origin && url.pathname.includes('/la-derniere-ombre/')) return;
  // La Grande Plongée (dossier grande-plongee/) : pareil, ses modèles 3D et ses sons ne passent pas par ce cache.
  if (url.origin === self.location.origin && url.pathname.includes('/grande-plongee/')) return;
  // Espresso & Équations (dossier espresso-et-equations/) : pareil, il a son propre cache.
  if (url.origin === self.location.origin && url.pathname.includes('/espresso-et-equations/')) return;
  // Plan B (dossier plan-b/) : ses modèles 3D et ses musiques sont trop lourds pour ce cache.
  if (url.origin === self.location.origin && url.pathname.includes('/plan-b/')) return;
  // Pile poil (dossier pile-poil/) : pareil que Plan B.
  if (url.origin === self.location.origin && url.pathname.includes('/pile-poil/')) return;
  // Suivez la flèche ! : ses modèles 3D et ses sons ne passent pas par ce cache.
  if (url.origin === self.location.origin && /\/suivez-la-fleche\/(modeles|sons)\//.test(url.pathname)) return;
  // Le quiz en direct (ses musiques) et le lecteur de captures de l'espace prof : pareil.
  if (url.origin === self.location.origin && /\/(quiz-direct\/sons|appreciations\/tesseract)\//.test(url.pathname)) return;
  // Bouquet final (dossier bouquet-final/) : pareil que Plan B.
  if (url.origin === self.location.origin && url.pathname.includes('/bouquet-final/')) return;
  // La ronde (dossier la-ronde/) : pareil que Plan B.
  if (url.origin === self.location.origin && url.pathname.includes('/la-ronde/')) return;
  // Press'Maths (dossier calculware/) : pareil, il a son propre cache.
  if (url.origin === self.location.origin && url.pathname.includes('/calculware/')) return;
  // BD Lab ! (dossier labo-bd/) : pareil, il a son propre cache.
  if (url.origin === self.location.origin && url.pathname.includes('/labo-bd/')) return;
  // Documentaire « Femmes de science » : la vidéo est lue par morceaux et trop lourde pour ce cache.
  if (url.origin === self.location.origin && url.pathname.includes('/documentaire-femmes-de-science/')) return;
  // Le train du jour : ses modèles 3D et ses musiques sont trop lourds pour ce cache.
  if (url.origin === self.location.origin && /\/train-du-jour\/(modeles|sons)\//.test(url.pathname)) return;
  // Face B (dossier face-b/) : ses décors 3D et ses voix sont trop lourds pour ce cache.
  if (url.origin === self.location.origin && url.pathname.includes('/face-b/')) return;
  // L'Archipel effacé : ses modèles 3D et ses musiques sont trop lourds pour ce cache.
  if (url.origin === self.location.origin && /\/archipel\/(modeles|sons)\//.test(url.pathname)) return;
  // Les musiques et bruitages de Cordée : lus par morceaux, et seulement si l'élève active le son.
  if (url.origin === self.location.origin && url.pathname.includes('/cordee/audio/')) return;
  // Pareil pour la musique et les bruits de Click'Maths.
  if (url.origin === self.location.origin && url.pathname.includes('/click-maths/sons/')) return;
  // Musiques d'ambiance (Cube, Échecs, Pause Maths, géométrie) : pareil.
  if (url.origin === self.location.origin && url.pathname.includes('/musique-ateliers/') && url.pathname.endsWith('.mp3')) return;

  // Polices Google Fonts : gardées pour que le texte garde sa police hors ligne.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(policeGoogle(event.request, url));
    return;
  }
  // Travaux en ligne des élèves (Firebase) : toujours lus directement, jamais par ce cache.
  if (url.hostname.endsWith('.googleapis.com')) return;

  if (isNetworkFirst(url.pathname)) {
    // Network First : réseau en priorité, mémoire si le réseau est coupé ou trop lent.
    event.respondWith(reseauPuisMemoire(event));
  } else if (/\.woff2?$/.test(url.pathname)) {
    // Polices locales : leur contenu ne change jamais.
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
        if (response && response.ok && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_POLICES).then(cache => cache.put(event.request, clone));
        }
        return response;
      }))
    );
  } else {
    event.respondWith(
      caches.match(event.request).then(cached => {
        const reseau = fetch(event.request).then(response => garder(event.request, response));
        if (cached) {
          event.waitUntil(reseau.catch(() => {}));
          return cached;
        }
        return reseau;
      }).catch(() => secours(event.request))
    );
  }
});
