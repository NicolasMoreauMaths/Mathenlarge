/* ═══════════════════════════════════════════════════════════════
   fiche-theme.js — Mathenlarge
   Ce qui est commun aux feuilles d'exercices à thème (ville grise,
   chantier de la cabane, parc d'attractions…), après « J'ai réussi »
   ou « À revoir » :

   • choisit(q, avant, clic)  rend le nouvel état de la question
     ('ok', 'revoir' ou undefined si l'élève annule son choix) et tient à
     jour la page « Retravailler » (révision espacée : voir corrections.js).
   • releve(q, fin)  relève la correction en douceur, puis appelle fin()
     (elle doit retirer la classe « montre-corr »). La question reste sous
     les yeux de l'élève : si besoin, la page défile en même temps, pour
     montrer la question et l'image de récompense (.piece, placée juste
     après .correction).
   • Arrivée depuis « Retravailler » (adresse en #cq-q1-1) : la question
     est montrée, avec une phrase qui dit quoi faire.

   Dans la page : <body data-cq="non">, puis avant le script de la fiche
   <script src="fiche-theme.js"></script> et, en fin de page,
   <script src="corrections.js" defer></script> (pour la mémoire commune).
   ═══════════════════════════════════════════════════════════════ */

(function () {
'use strict';
/* L'énoncé en une ligne, pour la page « Retravailler » (les formules restent en LaTeX) */
function resume(q) {
  const c = q.cloneNode(true);
  c.querySelectorAll('.num,.indice,.indice2,.correction,.actions,.piece,.refais,table,svg,canvas,button,style,script,.scratch,.aide-graphe').forEach(x => x.remove());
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

function releve(q, fin) {
  const c = q.querySelector('.correction'), html = document.documentElement, bouton = q.querySelector('.b-corr');
  if (!c || c.dataset.releve || !c.offsetHeight) return;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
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

Object.assign(window, {choisit, releve});
})();
