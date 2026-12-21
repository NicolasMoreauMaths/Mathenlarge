/* ═══════════════════════════════════════════════════════════════
   Mission CV — modèles de CV, lettre de motivation et portraits
   Tout est rendu en HTML à partir des mêmes données :
     MCV.renderCV(cv, idModele)   → page A4 (794 × 1123 px)
     MCV.renderLettre(lettre)     → page A4
     MCV.avatar(avatar)           → portrait SVG d'un personnage
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const nl = s => esc(s).replace(/\n/g, '<br>');
  const vide = s => !String(s == null ? '' : s).trim();
  const liste = a => (a || []).map(x => String(x || '').trim()).filter(Boolean);

  /* ───────────────────────── Portraits SVG ───────────────────────── */
  function assombrir(hex, k) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function avatar(av, fond) {
    av = av || {};
    const peau = av.peau || '#E0AC69', ch = av.cheveux || '#3B2A1E', tenue = av.tenue || '#4F7CAC';
    const ombre = assombrir(peau, 0.82), chO = assombrir(ch, 0.8);
    const bg = fond || '#E8EEF5';
    const c = av.coiffure || 'courts';
    let derriere = '', devant = '';
    switch (c) {
      case 'longs':
        derriere = `<path d="M58 78 Q56 40 100 36 Q144 40 142 78 L148 150 Q100 162 52 150 Z" fill="${ch}"/>`;
        devant = `<path d="M62 82 Q64 46 100 44 Q136 46 138 82 Q124 62 100 60 Q80 62 62 82 Z" fill="${ch}"/>`;
        break;
      case 'carre':
        derriere = `<path d="M60 80 Q58 40 100 38 Q142 40 140 80 L142 122 Q100 128 58 122 Z" fill="${ch}"/>`;
        devant = `<path d="M62 84 Q62 46 100 44 Q138 46 138 84 L136 70 Q118 56 82 60 Q68 66 62 84 Z" fill="${ch}"/>`;
        break;
      case 'chignon':
        derriere = `<circle cx="100" cy="30" r="17" fill="${ch}"/>`;
        devant = `<path d="M63 82 Q62 44 100 42 Q138 44 137 82 Q128 58 100 56 Q72 58 63 82 Z" fill="${ch}"/>`;
        break;
      case 'queue':
        derriere = `<path d="M128 60 Q160 70 150 120 Q142 96 132 84 Z" fill="${ch}"/>`;
        devant = `<path d="M63 82 Q62 44 100 42 Q138 44 137 82 Q126 58 100 57 Q74 58 63 82 Z" fill="${ch}"/>`;
        break;
      case 'boucles':
        derriere = [[66, 62], [80, 46], [100, 40], [120, 46], [134, 62], [140, 82], [60, 82], [62, 104], [138, 104]]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${ch}"/>`).join('');
        devant = [[76, 56], [92, 50], [108, 50], [124, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${chO}"/>`).join('');
        break;
      case 'afro':
        derriere = `<circle cx="100" cy="66" r="50" fill="${ch}"/>`;
        devant = `<path d="M66 74 Q70 52 100 50 Q130 52 134 74 Q118 64 100 64 Q82 64 66 74 Z" fill="${chO}"/>`;
        break;
      case 'meches':
        devant = `<path d="M62 84 Q58 42 102 40 Q140 42 138 80 Q126 62 108 60 Q118 74 96 66 Q80 62 62 84 Z" fill="${ch}"/>`;
        break;
      case 'rase':
        devant = `<path d="M65 76 Q66 46 100 44 Q134 46 135 76 Q120 60 100 59 Q80 60 65 76 Z" fill="${ch}" opacity=".55"/>`;
        break;
      case 'chauve':
        devant = `<path d="M63 92 Q62 80 66 76 L68 96 Z M137 92 Q138 80 134 76 L132 96 Z" fill="${ch}"/>`;
        break;
      default: // courts
        devant = `<path d="M63 82 Q60 44 100 42 Q140 44 137 82 Q132 62 118 58 Q100 66 82 58 Q68 62 63 82 Z" fill="${ch}"/>`;
    }
    const barbe = av.barbe
      ? `<path d="M70 98 Q72 136 100 140 Q128 136 130 98 Q124 118 100 120 Q76 118 70 98 Z" fill="${ch}" opacity=".9"/>` : '';
    const lunettes = av.lunettes
      ? `<g fill="none" stroke="#1F2937" stroke-width="3"><circle cx="85" cy="92" r="10"/><circle cx="115" cy="92" r="10"/><path d="M95 92 H105"/></g>` : '';
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portrait">
<rect width="200" height="200" fill="${bg}"/>
${derriere}
<path d="M30 200 Q34 150 100 146 Q166 150 170 200 Z" fill="${tenue}"/>
<path d="M86 132 L114 132 L112 152 Q100 160 88 152 Z" fill="${ombre}"/>
<ellipse cx="100" cy="90" rx="37" ry="44" fill="${peau}"/>
<ellipse cx="63" cy="94" rx="6" ry="9" fill="${ombre}"/><ellipse cx="137" cy="94" rx="6" ry="9" fill="${ombre}"/>
${devant}
<circle cx="85" cy="92" r="3.6" fill="#1F2937"/><circle cx="115" cy="92" r="3.6" fill="#1F2937"/>
<path d="M78 80 Q85 76 92 80 M108 80 Q115 76 122 80" stroke="${chO}" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M98 98 Q100 106 104 104" stroke="${ombre}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M88 114 Q100 122 112 114" stroke="#8B3A3A" stroke-width="3" fill="none" stroke-linecap="round"/>
${barbe}${lunettes}
</svg>`;
  }

  /* ───────────────────────── Modèles ─────────────────────────
     layout : lateral | bandeau | classique | chrono | blocs | marge | arc
     puce   : point | pastille | tiret | carre | fleche
  */
  const MODELES = [
    { id: 'm01', icones: true, nom: 'Horizon',     tags: ['Moderne'],           layout: 'lateral',   cote: 'g', c1: '#1E3A5F', c2: '#3FA7D6', fT: 'Montserrat',        fB: 'Open Sans',       photo: 'rond',    puce: 'pastille' },
    { id: 'm02', nomMaj: true, nom: 'Sobriété',    tags: ['Sobre'],             layout: 'classique', c1: '#222222', c2: '#555555', fT: 'Lora',              fB: 'Source Sans 3',  photo: 'carre',   puce: 'tiret' },
    { id: 'm03', icones: true, nom: 'Agrume',      tags: ['Coloré'],            layout: 'bandeau',   c1: '#F26B38', c2: '#FFB347', fT: 'Poppins',           fB: 'Nunito Sans',    photo: 'rond',    puce: 'pastille' },
    { id: 'm04', icones: true, nom: 'Fil du temps',tags: ['Moderne'],           layout: 'chrono',    c1: '#0E8C80', c2: '#7FD1C7', fT: 'Raleway',           fB: 'Open Sans',       photo: 'rond',    puce: 'point' },
    { id: 'm05', nom: 'Mosaïque',    tags: ['Créatif', 'Coloré'], layout: 'blocs',     c1: '#6C4AB6', c2: '#B9A3F5', fT: 'Quicksand',         fB: 'Nunito Sans',    photo: 'arrondi', puce: 'pastille' },
    { id: 'm06', nomMaj: true, nom: 'Marge',       tags: ['Sobre', 'Élégant'],  layout: 'marge',     c1: '#2F3E46', c2: '#84A98C', fT: 'DM Serif Display',  fB: 'Work Sans',      photo: 'carre',   puce: 'tiret' },
    { id: 'm07', nom: 'Arc-en-ciel', tags: ['Créatif', 'Coloré'], layout: 'arc',       c1: '#E63973', c2: '#FFC145', fT: 'Fredoka',           fB: 'Nunito Sans',    photo: 'rond',    puce: 'pastille' },
    { id: 'm08', nomMaj: true, icones: true, nom: 'Ardoise',     tags: ['Moderne', 'Sobre'],  layout: 'lateral',   cote: 'd', c1: '#37474F', c2: '#FF8A65', fT: 'Oswald',     fB: 'Roboto',         photo: 'carre',   puce: 'carre' },
    { id: 'm09', icones: true, nom: 'Prairie',     tags: ['Coloré'],            layout: 'lateral',   cote: 'g', c1: '#3B7D4F', c2: '#C5E1A5', fT: 'Josefin Sans',     fB: 'Nunito Sans',    photo: 'rond',    puce: 'fleche' },
    { id: 'm10', nomMaj: true, nom: 'Gazette',     tags: ['Élégant'],           layout: 'classique', c1: '#7A1F2B', c2: '#C9A227', fT: 'Playfair Display',  fB: 'Merriweather',   photo: 'rond',    puce: 'point' },
    { id: 'm11', icones: true, nom: 'Océan',       tags: ['Moderne', 'Coloré'], layout: 'bandeau',   c1: '#0B5394', c2: '#5DADE2', fT: 'Montserrat',        fB: 'Open Sans',       photo: 'arrondi', puce: 'fleche' },
    { id: 'm12', nom: 'Atelier',     tags: ['Créatif'],           layout: 'blocs',     c1: '#B5651D', c2: '#F3D9B1', fT: 'Roboto Slab',       fB: 'Roboto',         photo: 'carre',   puce: 'carre' },
    { id: 'm13', icones: true, nom: 'Minuit',      tags: ['Moderne', 'Élégant'],layout: 'lateral',   cote: 'g', c1: '#141B2D', c2: '#E0B354', fT: 'Playfair Display', fB: 'Work Sans',     photo: 'rond',    puce: 'tiret' },
    { id: 'm14', nomMaj: true, nom: 'Étapes',      tags: ['Sobre'],             layout: 'chrono',    c1: '#4A4E69', c2: '#C9ADA7', fT: 'Work Sans',         fB: 'Source Sans 3',  photo: 'carre',   puce: 'tiret' },
    { id: 'm15', nom: 'Corail',      tags: ['Coloré', 'Créatif'], layout: 'arc',       c1: '#FF6F61', c2: '#2EC4B6', fT: 'Poppins',           fB: 'Nunito Sans',    photo: 'arrondi', puce: 'pastille' },
    { id: 'm16', nom: 'Papier kraft',tags: ['Élégant', 'Créatif'],layout: 'marge',     c1: '#5D4037', c2: '#D7A86E', fT: 'Bitter',            fB: 'Lora',           photo: 'rond',    puce: 'fleche' },
    { id: 'm17', icones: true, nom: 'Lagune',      tags: ['Moderne'],           layout: 'lateral',   cote: 'd', c1: '#00838F', c2: '#B2EBF2', fT: 'Raleway',    fB: 'Open Sans',       photo: 'rond',    puce: 'pastille' },
    { id: 'm18', nomMaj: true, nom: 'Bleu marine', tags: ['Sobre', 'Élégant'],  layout: 'bandeau',   c1: '#1B2A49', c2: '#8FA6CB', fT: 'Merriweather',      fB: 'Source Sans 3',  photo: 'carre',   puce: 'point' },
    { id: 'm19', icones: true, nom: 'Néon',        tags: ['Créatif', 'Moderne'],layout: 'blocs',     c1: '#1A1A2E', c2: '#00D1B2', fT: 'Space Grotesk',     fB: 'Work Sans',      photo: 'rond',    puce: 'carre' },
    { id: 'm20', nom: 'Lavande',     tags: ['Élégant', 'Coloré'], layout: 'chrono',    c1: '#7B5EA7', c2: '#E2D4F0', fT: 'Josefin Sans',      fB: 'Lora',           photo: 'arrondi', puce: 'pastille' }
  ];

  const POLICES = ['Montserrat:wght@400;600;700;800', 'Open Sans:wght@400;600;700', 'Lora:wght@400;600;700',
    'Source Sans 3:wght@400;600;700', 'Poppins:wght@400;600;700', 'Nunito Sans:wght@400;600;700;800',
    'Raleway:wght@400;600;700;800', 'Quicksand:wght@500;600;700', 'DM Serif Display', 'Work Sans:wght@400;500;600;700',
    'Fredoka:wght@500;600;700', 'Oswald:wght@500;600;700', 'Roboto:wght@400;500;700', 'Josefin Sans:wght@400;600;700',
    'Playfair Display:wght@600;700;800', 'Merriweather:wght@400;700', 'Roboto Slab:wght@500;700', 'Space Grotesk:wght@500;600;700',
    'Bitter:wght@500;700'];
  // Polices hébergées sur le site (scripts/polices_locales.py). Si la liste ci-dessus change,
  // remettre ici l'adresse Google correspondante et relancer le script.
  const urlPolices = 'polices/google/montserrat_open-sans_lora-358f8028.css';

  /* ───────────── Briques communes ───────────── */
  const ICO = {
    adresse: '<svg viewBox="0 0 24 24"><path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    tel: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    email: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    permis: '<svg viewBox="0 0 24 24"><path d="M5 16l1.5-5h11L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="20" r="1"/><circle cx="16.5" cy="20" r="1"/></svg>',
    age: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    dispo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };
  // Icônes des titres de section (modèles « icones: true »)
  const ICO_S = {
    'Profil': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    'Contact': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'Expériences professionnelles': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    'Formation': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
    'Compétences': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    'Qualités': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'Langues': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    'Informatique': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    'Centres d’intérêt': '<path d="M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11z"/>'
  };

  function photoHTML(cv, m, taille) {
    if (cv.sansPhoto) return '';
    const forme = m.photo === 'rond' ? '50%' : m.photo === 'arrondi' ? '18%' : '4px';
    const style = `width:${taille}px;height:${taille}px;border-radius:${forme}`;
    const fond = cv.photoFond ? `;background:${esc(cv.photoFond)}` : '';
    if (cv.photoURL) return `<div class="cv-photo" style="${style}${fond}"><img src="${esc(cv.photoURL)}" alt=""></div>`;
    if (cv.photoSVG) return `<div class="cv-photo" style="${style}">${cv.photoSVG}</div>`;
    return `<div class="cv-photo cv-photo-vide" style="${style}"><span>Photo</span></div>`;
  }

  function contacts(cv, cls) {
    const l = [];
    const adr = [cv.adresse, [cv.cp, cv.ville].filter(x => !vide(x)).join(' ')].filter(x => !vide(x)).join(', ');
    if (!vide(adr)) l.push(['adresse', adr]);
    if (!vide(cv.tel)) l.push(['tel', cv.tel]);
    if (!vide(cv.email)) l.push(['email', cv.email]);
    if (!vide(cv.age)) l.push(['age', cv.age]);
    if (!vide(cv.permis)) l.push(['permis', cv.permis]);
    if (!vide(cv.dispo)) l.push(['dispo', cv.dispo]);
    if (!l.length) return '';
    return `<ul class="cv-contacts ${cls || ''}">` + l.map(([k, v]) => `<li><i>${ICO[k]}</i><span>${esc(v)}</span></li>`).join('') + '</ul>';
  }

  function titreSection(t, m, cle) {
    cle = cle || t;
    const ic = m && m.icones && ICO_S[cle] ? `<i class="cv-hi"><svg viewBox="0 0 24 24">${ICO_S[cle]}</svg></i>` : '';
    return `<h3 class="cv-h">${ic}<span>${esc(t)}</span></h3>`;
  }

  /* Langues : « Anglais : intermédiaire » → nom + jauge de niveau (5 points) */
  const sansAccents = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function niveauLangue(t) {
    const n = sansAccents(t);
    if (/matern|natal|bilingue|\bc2\b/.test(n)) return 5;
    if (/courant|\bc1\b|tres bon|excellent/.test(n)) return 4;
    if (/intermediaire|\bb[12]\b|bon niveau/.test(n)) return 3;
    if (/scolaire|\ba2\b|moyen/.test(n)) return 2;
    if (/notion|debutant|\ba1\b|base/.test(n)) return 1;
    return 0;
  }
  function langues(a) {
    a = liste(a);
    if (!a.length) return '';
    return '<ul class="cv-langues">' + a.map(x => {
      const i = x.search(/\s[:–-]\s|\s?:|\s\(/);
      const nom = i > 0 ? x.slice(0, i).trim() : x;
      const niv = i > 0 ? x.slice(i).replace(/^\s*[:–(-]\s*/, '').replace(/\)\s*$/, '').trim() : '';
      const k = niv ? niveauLangue(niv) : 0;
      if (!k) return `<li><span class="cv-lg">${esc(x)}</span></li>`;
      const pts = [1, 2, 3, 4, 5].map(j => `<b class="${j <= k ? 'on' : ''}"></b>`).join('');
      return `<li><span class="cv-lg">${esc(nom)}<small>${esc(niv)}</small></span><span class="cv-niv" aria-label="${esc(niv)}">${pts}</span></li>`;
    }).join('') + '</ul>';
  }

  function listePuces(a, cls) {
    a = liste(a);
    if (!a.length) return '';
    return `<ul class="cv-puces ${cls || ''}">` + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  }

  function missions(t) {
    if (vide(t)) return '';
    const l = String(t).split(/\n|;|•/).map(x => x.trim().replace(/^[-–·*]\s*/, '')).filter(Boolean);
    if (l.length < 2) return `<div class="cv-details">${esc(l[0] || '')}</div>`;
    return `<ul class="cv-missions">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  }

  function experiences(cv, chrono) {
    const xs = (cv.experiences || []).filter(e => !vide(e.poste) || !vide(e.employeur) || !vide(e.dates) || !vide(e.details));
    if (!xs.length) return '';
    return xs.map(e => `<div class="cv-item${chrono ? ' cv-chrono' : ''}">
      <div class="cv-dates">${esc(e.dates)}</div>
      <div class="cv-corps"><div class="cv-poste">${esc(e.poste)}</div>
      <div class="cv-lieu">${esc([e.employeur, e.ville].filter(x => !vide(x)).join(' — '))}</div>
      ${missions(e.details)}</div></div>`).join('');
  }

  function formations(cv, chrono) {
    const xs = (cv.formations || []).filter(f => !vide(f.diplome) || !vide(f.etablissement) || !vide(f.dates));
    if (!xs.length) return '';
    return xs.map(f => `<div class="cv-item${chrono ? ' cv-chrono' : ''}">
      <div class="cv-dates">${esc(f.dates)}</div>
      <div class="cv-corps"><div class="cv-poste">${esc(f.diplome)}</div>
      <div class="cv-lieu">${esc([f.etablissement, f.ville].filter(x => !vide(x)).join(' — '))}</div></div></div>`).join('');
  }

  // Sections « courtes » (barre latérale ou colonne secondaire)
  function sectionsCourtes(cv, m, opts) {
    opts = opts || {};
    const s = [];
    const ajoute = (titre, a, pastille) => {
      const h = listePuces(a, pastille && m.puce === 'pastille' ? 'cv-pastilles' : '');
      if (h) s.push(`<section>${titreSection(titre, m)}${h}</section>`);
    };
    ajoute('Compétences', cv.competences, true);
    ajoute('Qualités', cv.qualites, true);
    const lg = langues(cv.langues);
    if (lg) s.push(`<section>${titreSection('Langues', m)}${lg}</section>`);
    ajoute('Informatique', cv.informatique);
    ajoute('Centres d’intérêt', cv.loisirs);
    return s.join('');
  }

  function sectionsLongues(cv, m, chrono) {
    const s = [];
    if (!vide(cv.accroche)) s.push(`<section class="cv-profil">${titreSection('Profil', m)}<p>${nl(cv.accroche)}</p></section>`);
    const ex = experiences(cv, chrono);
    if (ex) s.push(`<section>${titreSection(cv.titreExp || 'Expériences professionnelles', m, 'Expériences professionnelles')}<div class="cv-liste">${ex}</div></section>`);
    const fo = formations(cv, chrono);
    if (fo) s.push(`<section>${titreSection('Formation', m)}<div class="cv-liste">${fo}</div></section>`);
    return s.join('');
  }

  function identite(cv, cls) {
    const nom = vide(cv.prenom) && vide(cv.nom) ? 'Prénom <span class="cv-nomf">Nom</span>'
      : [esc(cv.prenom), vide(cv.nom) ? '' : `<span class="cv-nomf">${esc(cv.nom)}</span>`].filter(Boolean).join(' ');
    return `<div class="cv-identite ${cls || ''}"><h1 class="cv-nom">${nom}</h1>
      <div class="cv-titre">${esc(cv.titre || 'Intitulé du poste')}</div></div>`;
  }

  /* ───────────── Mises en page ───────────── */
  const LAYOUTS = {
    lateral(cv, m) {
      const barre = `<aside class="cv-barre">${photoHTML(cv, m, 150)}
        <section>${titreSection('Contact', m)}${contacts(cv)}</section>${sectionsCourtes(cv, m)}</aside>`;
      const main = `<main class="cv-main">${identite(cv)}${sectionsLongues(cv, m)}</main>`;
      return `<div class="cv-l-lateral ${m.cote === 'd' ? 'cv-droite' : ''}">${m.cote === 'd' ? main + barre : barre + main}</div>`;
    },
    bandeau(cv, m) {
      return `<div class="cv-l-bandeau"><header class="cv-bandeau">${photoHTML(cv, m, 130)}${identite(cv)}</header>
        <div class="cv-contact-ligne">${contacts(cv, 'cv-ligne')}</div>
        <div class="cv-cols"><main class="cv-main">${sectionsLongues(cv, m)}</main>
        <aside class="cv-second">${sectionsCourtes(cv, m)}</aside></div></div>`;
    },
    classique(cv, m) {
      return `<div class="cv-l-classique"><header class="cv-entete">${photoHTML(cv, m, 96)}${identite(cv)}
        ${contacts(cv, 'cv-ligne')}</header>
        <div class="cv-main">${sectionsLongues(cv, m)}</div>
        <div class="cv-grille">${sectionsCourtes(cv, m)}</div></div>`;
    },
    chrono(cv, m) {
      return `<div class="cv-l-chrono"><header class="cv-entete">${identite(cv)}${photoHTML(cv, m, 120)}</header>
        <div class="cv-cols"><aside class="cv-second"><section>${titreSection('Contact', m)}${contacts(cv)}</section>${sectionsCourtes(cv, m)}</aside>
        <main class="cv-main">${sectionsLongues(cv, m, true)}</main></div></div>`;
    },
    blocs(cv, m) {
      return `<div class="cv-l-blocs"><header class="cv-bloc cv-entete">${photoHTML(cv, m, 120)}<div>${identite(cv)}${contacts(cv, 'cv-ligne')}</div></header>
        <div class="cv-cols"><main class="cv-main">${sectionsLongues(cv, m).replace(/<section/g, '<section class="cv-bloc"').replace(/class="cv-bloc" class="/g, 'class="cv-bloc ')}</main>
        <aside class="cv-second">${sectionsCourtes(cv, m).replace(/<section>/g, '<section class="cv-bloc">')}</aside></div></div>`;
    },
    marge(cv, m) {
      // Titres de section dans une marge à gauche
      const lignes = [];
      const ajoute = (t, h) => { if (h) lignes.push(`<div class="cv-rang"><div class="cv-rang-t">${esc(t)}</div><div class="cv-rang-c">${h}</div></div>`); };
      ajoute('Contact', contacts(cv));
      ajoute('Profil', vide(cv.accroche) ? '' : `<p>${nl(cv.accroche)}</p>`);
      ajoute(cv.titreExp ? 'Activités' : 'Expériences', experiences(cv));
      ajoute('Formation', formations(cv));
      ajoute('Compétences', listePuces(cv.competences));
      ajoute('Qualités', listePuces(cv.qualites));
      ajoute('Langues', langues(cv.langues));
      ajoute('Informatique', listePuces(cv.informatique));
      ajoute('Centres d’intérêt', listePuces(cv.loisirs));
      return `<div class="cv-l-marge"><header class="cv-entete">${identite(cv)}${photoHTML(cv, m, 115)}</header>${lignes.join('')}</div>`;
    },
    arc(cv, m) {
      return `<div class="cv-l-arc"><div class="cv-deco1"></div><div class="cv-deco2"></div>
        <header class="cv-entete">${photoHTML(cv, m, 140)}${identite(cv)}</header>
        <div class="cv-cols"><aside class="cv-second"><section>${titreSection('Contact', m)}${contacts(cv)}</section>${sectionsCourtes(cv, m)}</aside>
        <main class="cv-main">${sectionsLongues(cv, m)}</main></div></div>`;
    }
  };

  /* ───────────── Feuille de style des CV (une seule fois) ───────────── */
  const CSS = `
.cvp{width:794px;height:1123px;overflow:hidden;position:relative;background:#fff;color:#2A2F36;
  font-family:var(--fB),'Segoe UI',Arial,sans-serif;font-size:13.5px;line-height:1.5;box-sizing:border-box;text-align:left}
.cvp *{box-sizing:border-box;margin:0;padding:0}
.cvp h1,.cvp h3,.cvp .cv-titre{font-family:var(--fT),Georgia,serif}
.cvp ul{list-style:none}
.cvp section{margin-bottom:calc(18px * var(--air,1));break-inside:avoid}
.cvp .cv-nom{font-size:34px;line-height:1.1;font-weight:800;color:var(--c1);letter-spacing:.2px;overflow-wrap:anywhere}
.cvp .cv-titre{font-size:17px;font-weight:600;color:var(--c2d);margin-top:6px;text-transform:uppercase;letter-spacing:1.6px}
.cvp .cv-h{font-size:14.5px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;color:var(--c1);
  margin-bottom:9px;padding-bottom:5px;border-bottom:2px solid var(--c2)}
.cvp .cv-photo{overflow:hidden;flex-shrink:0;background:#eef1f5;border:4px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.cvp .cv-photo img,.cvp .cv-photo svg{width:100%;height:100%;object-fit:cover;display:block}
.cvp .cv-photo-vide{display:flex;align-items:center;justify-content:center;color:#9AA4B2;font-size:13px;border:2px dashed #C8CFD8}
.cvp .cv-contacts li{display:flex;gap:8px;align-items:flex-start;margin-bottom:6px;overflow-wrap:anywhere}
.cvp .cv-contacts i{width:16px;height:16px;flex-shrink:0;margin-top:1px}
.cvp .cv-contacts svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cvp .cv-contacts.cv-ligne{display:flex;flex-wrap:wrap;gap:4px 18px}
.cvp .cv-contacts.cv-ligne li{margin:0}
.cvp .cv-puces li{position:relative;padding-left:16px;margin-bottom:4px;overflow-wrap:anywhere}
.cvp .cv-puces li::before{content:'';position:absolute;left:2px;top:7px;width:6px;height:6px;border-radius:50%;background:var(--c2)}
.cvp[data-puce="tiret"] .cv-puces li::before{border-radius:0;height:2px;top:9px;width:8px}
.cvp[data-puce="carre"] .cv-puces li::before{border-radius:1px;transform:rotate(45deg)}
.cvp[data-puce="fleche"] .cv-puces li::before{content:'›';background:none;width:auto;height:auto;top:-2px;font-size:17px;font-weight:700;color:var(--c2d)}
.cvp .cv-pastilles{display:flex;flex-wrap:wrap;gap:6px}
.cvp .cv-pastilles li{padding:3px 10px;margin:0;border-radius:8px;background:var(--c2l);color:var(--c1);font-weight:600;font-size:12px}
.cvp .cv-pastilles li::before{display:none}
.cvp .cv-item{display:grid;grid-template-columns:105px 1fr;gap:12px;margin-bottom:calc(11px * var(--air,1))}
.cvp .cv-dates{font-weight:700;color:var(--c2d);font-size:12px;padding-top:1px}
.cvp .cv-poste{font-weight:700;font-size:13.5px;color:#1F2430}
.cvp .cv-lieu{font-style:italic;color:#5C6573;font-size:12.5px}
.cvp .cv-details{margin-top:3px;font-size:12.5px;color:#3A4150}
.cvp .cv-missions{margin-top:4px}
.cvp .cv-missions li{position:relative;padding-left:13px;font-size:12.5px;color:#3A4150;margin-bottom:1px}
.cvp .cv-missions li::before{content:'';position:absolute;left:2px;top:8px;width:4px;height:4px;border-radius:50%;background:var(--c2d)}
.cvp .cv-profil p{font-size:13px;color:#3A4150;overflow-wrap:anywhere}
.cvp[data-nommaj] .cv-nomf{text-transform:uppercase;letter-spacing:.06em}
.cvp .cv-h{display:flex;align-items:center;gap:8px}
.cvp .cv-hi{display:inline-flex;width:18px;height:18px;flex-shrink:0;color:var(--c2d)}
.cvp .cv-hi svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cvp .cv-l-classique .cv-h{justify-content:center}
.cvp .cv-langues li{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}
.cvp .cv-lg{overflow-wrap:anywhere;line-height:1.25}
.cvp .cv-lg small{display:block;font-size:11px;opacity:.75;font-style:italic}
.cvp .cv-niv{display:inline-flex;gap:3px;flex-shrink:0}
.cvp .cv-niv b{width:8px;height:8px;border-radius:50%;background:#D7DCE3}
.cvp .cv-niv b.on{background:var(--c2d)}
.cvp .cv-l-lateral .cv-barre .cv-niv b{background:rgba(255,255,255,.22)}
.cvp .cv-l-lateral .cv-barre .cv-niv b.on{background:var(--c2)}
.cvp .cv-l-lateral .cv-barre .cv-hi{color:var(--c2)}
.cvp .cv-l-marge .cv-langues,.cvp .cv-l-classique .cv-langues{display:flex;flex-wrap:wrap;gap:4px 26px}
.cvp .cv-l-marge .cv-langues li,.cvp .cv-l-classique .cv-langues li{margin:0;justify-content:flex-start}
/* latéral */
.cvp .cv-l-lateral{display:grid;grid-template-columns:270px 1fr;height:100%}
.cvp .cv-l-lateral.cv-droite{grid-template-columns:1fr 270px}
.cvp .cv-l-lateral .cv-barre{background:var(--c1);color:#fff;padding:40px 26px;display:flex;flex-direction:column;align-items:stretch}
.cvp .cv-l-lateral .cv-barre .cv-photo{align-self:center;margin-bottom:28px;border-color:var(--c2)}
.cvp .cv-l-lateral .cv-barre .cv-h{color:#fff;border-color:var(--c2)}
.cvp .cv-l-lateral .cv-barre .cv-pastilles li{background:rgba(255,255,255,.14);color:#fff}
.cvp .cv-l-lateral .cv-barre .cv-contacts i{color:var(--c2)}
.cvp .cv-l-lateral .cv-main{padding:48px 38px}
.cvp .cv-l-lateral .cv-identite{margin-bottom:calc(30px * var(--air,1))}
/* bandeau */
.cvp .cv-l-bandeau .cv-bandeau{background:var(--c1);color:#fff;display:flex;align-items:center;gap:30px;padding:36px 44px}
.cvp .cv-l-bandeau .cv-bandeau .cv-nom{color:#fff}
.cvp .cv-l-bandeau .cv-bandeau .cv-titre{color:var(--c2)}
.cvp .cv-l-bandeau .cv-contact-ligne{background:var(--c2l);padding:12px 44px;color:var(--c1);font-weight:600;font-size:12.5px}
.cvp .cv-l-bandeau .cv-cols{display:grid;grid-template-columns:1fr 230px;gap:34px;padding:30px 44px}
/* classique */
.cvp .cv-l-classique{padding:40px 54px}
.cvp .cv-l-classique section{margin-bottom:calc(14px * var(--air,1))}
.cvp .cv-l-classique .cv-entete{text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;
  padding-bottom:16px;margin-bottom:18px;border-bottom:3px double var(--c1)}
.cvp .cv-l-classique .cv-contacts.cv-ligne{justify-content:center;color:#4A5260;font-size:12.5px}
.cvp .cv-l-classique .cv-h{text-align:center;border-bottom:1px solid var(--c2);letter-spacing:3px}
.cvp .cv-l-classique .cv-grille{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 28px}
/* chrono */
.cvp .cv-l-chrono{display:flex;flex-direction:column;height:100%}
.cvp .cv-l-chrono .cv-entete{display:flex;justify-content:space-between;align-items:center;padding:40px 46px 26px;border-bottom:6px solid var(--c1)}
.cvp .cv-l-chrono .cv-cols{display:grid;grid-template-columns:225px 1fr;flex:1}
.cvp .cv-l-chrono .cv-second{background:var(--c2l);padding:28px 22px}
.cvp .cv-l-chrono .cv-main{padding:28px 40px}
.cvp .cv-chrono{grid-template-columns:1fr;gap:2px;padding-left:22px;position:relative;border-left:2px solid var(--c2);margin-left:6px;padding-bottom:4px}
.cvp .cv-chrono::before{content:'';position:absolute;left:-8px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid var(--c1)}
/* blocs */
.cvp .cv-l-blocs{background:var(--c2l);height:100%;padding:28px}
.cvp .cv-l-blocs .cv-bloc{background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 2px 8px rgba(0,0,0,.05);margin-bottom:calc(16px * var(--air,1))}
.cvp .cv-l-blocs .cv-entete{display:flex;gap:26px;align-items:center;background:var(--c1);color:#fff}
.cvp .cv-l-blocs .cv-entete .cv-nom{color:#fff}.cvp .cv-l-blocs .cv-entete .cv-titre{color:var(--c2);margin-bottom:12px}
.cvp .cv-l-blocs .cv-cols{display:grid;grid-template-columns:1fr 235px;gap:16px}
.cvp .cv-l-blocs .cv-h{border:none;padding:0}
/* marge */
.cvp .cv-l-marge{padding:42px 52px}
.cvp .cv-l-marge .cv-puces,.cvp .cv-l-marge .cv-contacts{display:flex;flex-wrap:wrap;gap:4px 18px}
.cvp .cv-l-marge .cv-puces li,.cvp .cv-l-marge .cv-contacts li{margin:0}
.cvp .cv-l-marge .cv-entete{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid #D9DDE3}
.cvp .cv-l-marge .cv-nom{font-weight:400;font-size:38px}
.cvp .cv-rang{display:grid;grid-template-columns:140px 1fr;gap:22px;margin-bottom:calc(13px * var(--air,1));break-inside:avoid}
.cvp .cv-rang-t{font-family:var(--fT),serif;color:var(--c1);font-size:13px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;
  border-top:3px solid var(--c2);padding-top:6px}
.cvp .cv-rang-c{padding-top:7px}
.cvp .cv-l-marge .cv-item{grid-template-columns:95px 1fr}
/* arc */
.cvp .cv-l-arc{position:relative;height:100%;padding:0}
.cvp .cv-l-arc .cv-deco1{position:absolute;top:-190px;left:-160px;width:1120px;height:400px;border-radius:50%;background:var(--c1)}
.cvp .cv-l-arc .cv-deco2{position:absolute;bottom:-90px;right:-90px;width:260px;height:260px;border-radius:50%;background:var(--c2);opacity:.35}
.cvp .cv-l-arc .cv-entete{position:relative;display:flex;align-items:center;gap:26px;padding:34px 44px 30px}
.cvp .cv-l-arc .cv-entete .cv-nom{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.2)}
.cvp .cv-l-arc .cv-entete .cv-titre{color:#fff;opacity:.95}
.cvp .cv-l-arc .cv-cols{position:relative;display:grid;grid-template-columns:230px 1fr;gap:30px;padding:26px 44px}
.cvp .cv-l-arc .cv-h{border-bottom-style:dotted;border-width:3px}
/* Lettre */
.lmp{width:794px;height:1123px;overflow:hidden;background:#fff;color:#22262E;font-family:'Source Sans 3','Segoe UI',Arial,sans-serif;
  font-size:14.5px;line-height:1.55;padding:66px 76px;box-sizing:border-box;text-align:left}
.lmp *{box-sizing:border-box;margin:0;padding:0}
.lmp .lm-exp{margin-bottom:26px}
.lmp .lm-dest{margin-left:auto;width:52%;margin-bottom:26px}
.lmp .lm-date{text-align:right;margin-bottom:22px}
.lmp .lm-objet{margin-bottom:22px}.lmp .lm-objet b{text-decoration:underline}
.lmp .lm-p{margin-bottom:13px;text-align:justify;text-indent:28px;overflow-wrap:anywhere}
.lmp .lm-appel{margin-bottom:13px}
.lmp .lm-sign{margin-top:26px;margin-left:auto;width:45%;text-align:center}
.lmp .lm-manque{color:#B0B7C3;font-style:italic}
`;

  function teinte(hex, k) { // mélange avec du blanc (k = part de blanc)
    const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
    const n = parseInt(m[1], 16);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
  }

  function installer() {
    if (document.getElementById('mcv-css')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = urlPolices; document.head.appendChild(l);
    const s = document.createElement('style'); s.id = 'mcv-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function renderCV(cv, idModele) {
    installer();
    const m = MODELES.find(x => x.id === idModele) || MODELES[0];
    const vars = `--c1:${m.c1};--c2:${m.c2};--c2l:${teinte(m.c2, .78)};--c2d:${assombrir(m.c2, .72)};` +
      `--fT:'${m.fT}';--fB:'${m.fB}'`;
    return `<div class="cvp" data-modele="${m.id}" data-puce="${m.puce}"${m.nomMaj ? ' data-nommaj="1"' : ''} style="${vars}">${LAYOUTS[m.layout](cv || {}, m)}</div>`;
  }

  /* ───────────── Lettre de motivation ───────────── */
  function renderLettre(L) {
    installer();
    L = L || {};
    const ou = (v, ph) => vide(v) ? `<span class="lm-manque">${esc(ph)}</span>` : nl(v);
    const paras = ['vous', 'moi', 'nous', 'conclusion']
      .map(k => vide(L[k]) ? '' : `<p class="lm-p">${nl(L[k])}</p>`).join('');
    return `<div class="lmp">
      <div class="lm-exp">${ou(L.expediteur, 'Tes coordonnées (prénom, nom, adresse, téléphone, e-mail)')}</div>
      <div class="lm-dest">${ou(L.destinataire, 'Coordonnées de l’entreprise')}</div>
      <div class="lm-date">${ou(L.lieuDate, 'Lieu, le date')}</div>
      <div class="lm-objet"><b>Objet :</b> ${ou(L.objet, 'objet de la lettre')}</div>
      <div class="lm-appel">${ou(L.appel, 'Formule d’appel')}</div>
      ${paras || '<p class="lm-p lm-manque">Le corps de la lettre apparaîtra ici.</p>'}
      ${vide(L.politesse) ? '' : `<p class="lm-p">${nl(L.politesse)}</p>`}
      <div class="lm-sign">${ou(L.signature, 'Signature')}</div>
    </div>`;
  }

  /* Données d'exemple pour les vignettes */
  const EXEMPLE = {
    prenom: 'Alex', nom: 'Martin', titre: 'Vendeur conseil',
    accroche: 'Vendeur souriant et organisé, deux ans d’expérience en boutique. Je souhaite mettre mon sens du contact et mon goût du travail bien fait au service de vos clients.',
    adresse: '5 rue des Lilas', cp: '75011', ville: 'Paris', tel: '06 39 98 00 00', email: 'alex.martin@exemple.fr', permis: 'Permis B',
    dispo: 'Disponible immédiatement',
    experiences: [
      { dates: '2024 – 2026', poste: 'Vendeur conseil', employeur: 'Boutique Le Comptoir', ville: 'Paris', details: 'Accueil et conseil des clients\nMise en rayon et gestion des stocks\nEncaissement et fidélisation' },
      { dates: '2023 – 2024', poste: 'Vendeur en alternance', employeur: 'Supermarché Le Marché Frais', ville: 'Paris', details: 'Réception des livraisons\nÉtiquetage et facing des rayons\nRenfort en caisse le samedi' },
      { dates: 'Été 2023', poste: 'Équipier polyvalent', employeur: 'Camping Les Pins', ville: 'Vannes', details: 'Accueil des vacanciers\nEntretien des espaces communs' }],
    formations: [{ dates: '2024', diplome: 'Bac pro Métiers du commerce et de la vente', etablissement: 'Lycée Jean Moulin', ville: 'Paris' },
      { dates: '2021', diplome: 'Diplôme national du brevet', etablissement: 'Collège Victor Hugo', ville: 'Paris' }],
    competences: ['Accueil client', 'Conseil et vente', 'Encaissement', 'Gestion des stocks', 'Mise en rayon'], qualites: ['Ponctuel', 'Souriant', 'Organisé', 'Esprit d’équipe'],
    langues: ['Anglais : intermédiaire', 'Espagnol : notions'], informatique: ['Logiciel de caisse', 'Traitement de texte'], loisirs: ['Football en club depuis 8 ans', 'Photographie'],
    photoURL: 'mission-cv-portraits/exemple.svg', photoFond: '#DCE6F2'
  };

  /* Ajuste une page rendue (déjà dans le document) pour qu'elle tienne sur une feuille A4.
     Réduit progressivement l'échelle du contenu (propriété zoom) ; renvoie
     { zoom, deborde } : deborde = true si même réduit au minimum, ça ne tient pas. */
  const ZOOM_MIN = 0.7, ZOOM_MAX = 1.12, AIR_MAX = 2.2;
  function basContenu(page, inner) {
    const pr = page.getBoundingClientRect();
    const k = pr.height / 1123 || 1; // échelle d'affichage (aperçu réduit)
    let max = 0;
    // on ne mesure que les « feuilles » (texte, images) : les colonnes colorées
    // occupent toute la hauteur par construction et ne comptent pas.
    inner.querySelectorAll('*').forEach(e => {
      if (e.children.length && !(e instanceof SVGElement) && e.tagName !== 'LI' && e.tagName !== 'P') return;
      if (e.closest && e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return;
      if (e.classList.contains('cv-deco1') || e.classList.contains('cv-deco2')) return;
      const r = e.getBoundingClientRect();
      if (r.height > 0) max = Math.max(max, r.bottom - pr.top);
    });
    return max / k;
  }
  function ajuster(page) {
    if (!page || !page.firstElementChild) return { zoom: 1, deborde: false };
    const inner = page.firstElementChild;
    const H = 1123, W = 794, marge = page.classList.contains('lmp') ? 60 : 8;
    const poser = z => { inner.style.zoom = z === 1 ? '' : z; inner.style.width = z === 1 ? '' : (W / z) + 'px'; inner.style.height = z === 1 ? '' : (H / z) + 'px'; };
    poser(1);
    if (page.classList.contains('lmp')) { // la lettre : on réduit la taille du texte
      page.style.fontSize = '';
      let f = 14.5;
      while (page.scrollHeight > H + 1 && f > 11) { f -= 0.5; page.style.fontSize = f + 'px'; }
      const d = page.scrollHeight > H + 1;
      page.dataset.zoom = (f / 14.5).toFixed(2); page.dataset.deborde = d ? '1' : '';
      return { zoom: f / 14.5, deborde: d };
    }
    let z = 1, air = 1;
    page.style.removeProperty('--air');
    while (basContenu(page, inner) > H - marge && z > ZOOM_MIN + 1e-6) { z = Math.round((z - 0.03) * 100) / 100; poser(z); }
    const deborde = basContenu(page, inner) > H - marge;
    // CV court : on aère (espacements plus grands) pour qu'il occupe la page comme un vrai CV,
    // en gardant une marge basse confortable.
    if (z === 1 && !deborde) {
      const cible = H - 50;
      // d'abord un texte un peu plus grand (lisibilité), puis des espacements plus grands
      while (z < ZOOM_MAX - 1e-6) {
        const zs = Math.round((z + 0.03) * 100) / 100; poser(zs);
        if (basContenu(page, inner) > cible) { poser(z); break; }
        z = zs;
      }
      while (air < AIR_MAX - 1e-6) {
        const suivant = Math.round((air + 0.1) * 10) / 10;
        page.style.setProperty('--air', suivant);
        if (basContenu(page, inner) > cible) { page.style.setProperty('--air', air); break; }
        air = suivant;
      }
      if (air === 1) page.style.removeProperty('--air');
    }
    page.dataset.zoom = z.toFixed(2); page.dataset.deborde = deborde ? '1' : ''; page.dataset.air = air;
    return { zoom: z, deborde, air };
  }

  /* Niveaux de maîtrise des compétences (évaluation sans note) */
  const NIVEAUX = [
    { id: 'MI',  t: 'Maîtrise insuffisante',  court: 'Insuffisante', c: '#E5484D', f: '#fff' },
    { id: 'MF',  t: 'Maîtrise fragile',       court: 'Fragile',      c: '#F5C518', f: '#3A2E00' },
    { id: 'MS',  t: 'Maîtrise satisfaisante', court: 'Satisfaisante', c: '#2BA36B', f: '#fff' },
    { id: 'TBM', t: 'Très bonne maîtrise',    court: 'Très bonne',   c: '#2D6BE0', f: '#fff' }
  ];
  const niveau = id => NIVEAUX.find(n => n.id === id) || null;
  window.MCV = { MODELES, renderCV, renderLettre, avatar, esc, EXEMPLE, installer, ajuster, NIVEAUX, niveau };
})();
