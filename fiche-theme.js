/* ═══════════════════════════════════════════════════════════════
   fiche-theme.js — Mathenlarge
   Ce qui est commun aux feuilles d'exercices à thème (ville grise,
   chantier de la cabane, parc d'attractions…), après « J'ai réussi »
   ou « À revoir » :

   • choisit(q, avant, clic)  rend le nouvel état de la question
     ('ok', 'revoir' ou undefined si l'élève annule son choix) et tient à
     jour la page « Retravailler » (révision espacée : voir corrections.js).
   • releve(q, fin)  (appelée ici à chaque choix, sauf si le thème s'en charge) relève la correction en douceur, puis appelle fin()
     (elle doit retirer la classe « montre-corr »). La question reste sous
     les yeux de l'élève : si besoin, la page défile en même temps, pour
     montrer la question et l'image de récompense (.piece, placée juste
     après .correction).
   • Arrivée depuis « Retravailler » (adresse en #cq-q1-1) : la question
     est montrée, avec une phrase qui dit quoi faire.

   • « Masquer les visuels »  pour l'élève qui veut seulement faire ses exercices.
     <body data-visuels="#ciel,.piece"> donne la liste des décors à cacher (jamais
     une figure utile à l'énoncé) ; le bouton se place avant l'exercice 1. Une fois masqués : plus de décor, plus d'animation : la correction
     se referme d'un coup. Le choix est retenu et
     vaut pour toutes les fiches (localStorage mel_visuels). Le passage se fait en
     fondu, sans recharger la page (enDouceur) ; au retour, l'événement « visuels »
     demande au thème de redessiner son décor avec toutes les réussites. La classe .sans-visuels sur <body> sert à
     la mise en page de chaque thème.

   • « Ce qu'il faut savoir »  la première section avant l'exercice 1 est repliée à
     l'ouverture de la page ; un bouton la déplie. Elle est toujours imprimée.

   Dans la page : <body data-cq="non">, puis avant le script de la fiche
   <script src="fiche-theme.js"></script> et, en fin de page,
   <script src="corrections.js" defer></script> (pour la mémoire commune).
   ═══════════════════════════════════════════════════════════════ */

(function () {
'use strict';
/* L'énoncé en une ligne, pour la page « Retravailler » (les formules restent en LaTeX) */
function resume(q) {
  const c = q.cloneNode(true);
  c.querySelectorAll('.num,.indice,.indice2,.correction,.actions,.piece,.refais,table,svg,canvas,button,style,script,.scratch,.aide-graphe,.tampon,.essai,.tri,.verif,.sortilege').forEach(x => x.remove());
  c.querySelectorAll('.katex').forEach(k => { const t = k.querySelector('annotation'); k.replaceWith(t ? '\\('+t.textContent+'\\)' : k.textContent); });
  c.querySelectorAll('ol.abc').forEach(ol => [...ol.children].forEach((li, i) => li.prepend('abcdefgh'[i]+') ')));
  c.querySelectorAll('p,li,div,td,h3,figcaption,br').forEach(e => e.after(' '));
  return c.textContent.replace(/\s+/g, ' ').trim();
}
function fichePour(q) {
  const s = q.closest('section[id^=ex]'), n = q.dataset.num;
  return {cle: q.id, info: {ex: s ? +s.id.slice(2) : 1, n: /^\d+$/.test(n) ? 'Q'+n : n, texte: MelRetravailler.coupe(resume(q))}};
}
function choisit(q, avant, clic) {
  const R = window.MelRetravailler, due = R && R.due(q.id);
  if (clic === avant && !due) {                            // même bouton une deuxième fois : l'élève annule
    if (R && clic === 'revoir') R.memorise({cle: q.id});
    return undefined;
  }
  if (R) R.memorise(fichePour(q), clic);                   // une question à refaire aujourd'hui compte, même déjà réussie
  return clic;
}

/* Arrivée depuis « Retravailler » */
function vise() {
  const m = location.hash.match(/^#cq-(.+)$/), q = m && document.getElementById(decodeURIComponent(m[1]));
  if (!q || !q.querySelector('.actions')) return;
  document.querySelectorAll('.refais').forEach(e => e.remove());
  const r = document.createElement('p'); r.className = 'refais'; r.textContent = 'Refais cette question dans ton cahier, puis ouvre la correction pour comparer.';
  r.style.cssText = 'background:#fff3c4;color:#5c3a00;border-left:5px solid #e0a100;border-radius:6px;padding:.6rem 1rem;margin:.9rem 0 0;font-weight:600;width:fit-content;max-width:44rem';
  q.querySelector('.actions').before(r);
  q.querySelector('.b-corr').addEventListener('click', () => r.remove(), {once: true});
  setTimeout(() => q.scrollIntoView({block: 'start'}), 80);
}
document.head.insertAdjacentHTML('beforeend', '<style>@media print{.refais{display:none!important}}html.mel-print .refais{display:none!important}</style>');
addEventListener('load', vise); addEventListener('hashchange', vise);

/* ── Les boutons placés avant l'exercice 1 ── */
const ex1 = document.getElementById('ex1');
const savoir = ex1 && [...document.querySelectorAll('.savoir,.rappel,.rappel2,section')].find(s => s !== ex1 && !s.contains(ex1) && !s.closest('.decor') && ex1.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING);
function ajouteBouton(b) {
  let z = document.querySelector('.outils-fiche');
  if (!z) {
    z = document.createElement('div'); z.className = 'outils-fiche';
    const toit = savoir && savoir.closest('.batiment') && document.querySelector('.entete');   // la caserne : pas de bouton entre le toit et l'étage
    if (toit) toit.append(z); else (savoir || ex1).before(z);
    document.head.insertAdjacentHTML('beforeend', `<style>.outils-fiche{display:flex;flex-wrap:wrap;gap:.6rem;margin:0 0 1.4rem;position:relative;z-index:2}.entete>.outils-fiche{margin:1.4rem 0 0}
      .outils-fiche button{font-family:inherit;font-size:1rem;font-weight:700;line-height:1.3;min-height:44px;padding:.5rem 1rem;border-radius:9px;border:2px solid #1c2b45;background:#fff;color:#1c2b45;cursor:pointer}
      .outils-fiche button:hover{background:#e9eef7}@media(max-width:480px){.outils-fiche{gap:.45rem}.outils-fiche button{font-size:.88rem;padding:.5rem .6rem;white-space:nowrap}}@media screen{.savoir-replie{display:none!important}}@media print{.outils-fiche{display:none!important}}</style>`);
  }
  b.type = 'button'; z.append(b);
}
/* « Ce qu'il faut savoir » : replié au départ, l'élève le déplie s'il en a besoin */
if (savoir) {
  const b = document.createElement('button'), regle = plie => {
    savoir.classList.toggle('savoir-replie', plie); b.setAttribute('aria-expanded', !plie);
    b.textContent = plie ? 'Voir ce qu\'il faut savoir' : 'Masquer le rappel'; dispatchEvent(new Event('resize'));
  };
  ajouteBouton(b); regle(true);
  b.addEventListener('click', () => regle(!savoir.classList.contains('savoir-replie')));
}
/* Passe d'un affichage à l'autre en douceur : le texte glisse à sa nouvelle place, le décor apparaît en fondu.
   repere (le bouton touché) reste sous le doigt, sauf en haut de page, où l'on voit arriver l'en-tête. Sans animation si l'appareil le demande ou si le navigateur ne sait pas faire. */
let fondu = null;
function enDouceur(change, repere) {
  const applique = () => {
    const html = document.documentElement, y = repere.getBoundingClientRect().top, haut = scrollY < 5; html.style.overflowAnchor = 'none';
    change(); dispatchEvent(new Event('resize')); scrollTo({top: haut ? 0 : scrollY + repere.getBoundingClientRect().top - y, behavior: 'instant'}); html.style.overflowAnchor = '';
  };
  if (fondu) fondu.skipTransition();
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return applique();
  let noms = [];
  const oublie = () => { noms.forEach(e => { e.style.viewTransitionName = ''; }); noms = []; };
  const blocs = [...document.querySelectorAll('.barre,.outils-fiche,.savoir,.mode,.bascule,.question,.enonce,.ardoise,h1,h2'), ...[...document.body.children].filter(e => getComputedStyle(e).position === 'fixed')];   // les boutons flottants restent devant
  const nomme = L => { L.forEach(e => { const r = e.getBoundingClientRect(); if (r.height && r.bottom > 0 && r.top < innerHeight && !noms.some(n => n.contains(e))) { e.style.viewTransitionName = 'bloc-' + blocs.indexOf(e); noms.push(e); } }); };
  nomme(blocs);
  const f = fondu = document.startViewTransition(async () => {
    oublie(); applique(); nomme(blocs);
    const vues = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight; });
    await Promise.race([Promise.all(vues.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 400))]);   // les images sont prêtes avant de paraître
  });
  f.ready.catch(() => {}); f.finished.finally(() => { if (fondu === f) { fondu = null; oublie(); } });
}
document.head.insertAdjacentHTML('beforeend', '<style>::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-duration:.45s;animation-timing-function:cubic-bezier(.3,0,.2,1)}::view-transition-old(*),::view-transition-new(*){width:100%;height:100%;object-fit:none;object-position:left top}</style>');
/* Masquer ou afficher les visuels */
const masques = () => document.body.classList.contains('sans-visuels');
(function () {
  const liste = document.body.dataset.visuels; if (!liste) return;
  const CLE = 'mel_visuels', lit = () => { try { return localStorage.getItem(CLE); } catch (e) { return null; } };
  document.head.insertAdjacentHTML('beforeend', `<style>.sans-visuels :is(${liste},.piece){display:none!important}</style>`);
  document.body.classList.toggle('sans-visuels', lit() === 'non');
  const b = document.createElement('button'), dit = () => { b.textContent = masques() ? 'Afficher les visuels' : 'Masquer les visuels'; };
  ajouteBouton(b); dit(); b.className = 'b-visuels';
  b.addEventListener('click', () => {
    const cache = !masques(); try { localStorage.setItem(CLE, cache ? 'non' : 'oui'); } catch (e) {}
    enDouceur(() => { document.body.classList.toggle('sans-visuels', cache); dit(); if (!cache) { document.querySelectorAll('.piece').forEach(p => p.remove()); dispatchEvent(new Event('visuels')); } }, b);   // « visuels » : le thème redessine son décor avec toutes les réussites
  });
})();

function releve(q, fin) {
  const c = q.querySelector('.correction'), html = document.documentElement, bouton = q.querySelector('.b-corr');
  if (!c || c.dataset.releve || !c.offsetHeight) return;
  const calme = masques() || matchMedia('(prefers-reduced-motion:reduce)').matches;   // sans animation
  c.dataset.releve = '1';
  setTimeout(() => {                                       // le temps de voir le bouton choisi
    if (!q.classList.contains('montre-corr')) { delete c.dataset.releve; return; }   // refermée à la main entre-temps
    const y0 = scrollY, s = getComputedStyle(c), de = {height: c.offsetHeight, marginTop: parseFloat(s.marginTop), paddingTop: parseFloat(s.paddingTop), borderTopWidth: parseFloat(s.borderTopWidth)};
    html.style.overflowAnchor = 'none';
    const va = y => scrollTo({top: y, behavior: 'instant'});

    /* Où sera la page une fois la correction relevée ? */
    c.style.display = 'none';
    const place = e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; };
    const haut = (parseFloat(getComputedStyle(html).scrollPaddingTop) || 0), bas = innerHeight - 18, piece = q.querySelector('.piece'), actions = q.querySelector('.actions');
    const [debut] = place(q), fond = place(piece || actions)[1], [repere] = place(actions), max = html.scrollHeight - innerHeight;
    c.style.display = ''; va(y0);
    let y1 = y0;
    if (fond - y1 > bas) y1 = fond - bas;
    if (debut - y1 < haut) y1 = fond - debut <= bas - haut ? debut - haut : Math.min(y1, repere - haut);
    y1 = Math.max(0, Math.min(y1, max));

    const finit = () => {
      ['height', 'marginTop', 'paddingTop', 'borderTopWidth', 'overflow', 'boxSizing', 'opacity'].forEach(p => c.style[p] = '');
      const aLeFocus = c.contains(document.activeElement);
      delete c.dataset.releve; fin(); if (libre) va(y1);
      if (aLeFocus) bouton.focus({preventScroll: true});
      html.style.overflowAnchor = '';
      ['wheel', 'touchmove'].forEach(e => removeEventListener(e, lache));
    };
    let libre = true; const lache = () => { libre = false; };   // l'élève fait défiler lui-même : on n'insiste pas
    ['wheel', 'touchmove'].forEach(e => addEventListener(e, lache, {passive: true}));
    if (calme) return finit();
    c.style.overflow = 'hidden'; c.style.boxSizing = 'border-box';
    const t0 = performance.now(), duree = Math.min(650, 380 + de.height * .25);
    const pas = t => {
      const f = Math.min(1, Math.max(0, (t - t0) / duree)), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(2 - 2 * f, 3) / 2;
      if (f >= 1 || !q.classList.contains('montre-corr')) return finit();
      for (const p in de) c.style[p] = de[p] * (1 - e) + 'px';
      c.style.opacity = 1 - e * .6; if (libre) va(y0 + (y1 - y0) * e);
      requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }, calme ? 0 : 280);
}

/* « J'ai réussi » et « À revoir » referment la correction sur toutes les feuilles, même si le thème n'appelle pas releve() */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.bilan button[data-e]'), q = b && b.closest('.question'), c = q && q.querySelector('.b-corr');
  if (!c || b.getAttribute('aria-pressed') !== 'true') return;   // l'élève vient d'annuler son choix
  releve(q, () => { if (q.classList.contains('montre-corr')) c.click(); });
});

Object.assign(window, {choisit, releve, enDouceur});
})();
