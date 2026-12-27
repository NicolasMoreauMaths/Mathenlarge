/* ═══════════════════════════════════════════════════════════════
   rappel-replie.js — Mathenlarge
   « Ce qu'il faut savoir » est replié à l'ouverture de la feuille :
   l'élève le déplie avec un bouton s'il en a besoin. Toujours imprimé.

   Dans la page : <section data-replie>…</section> autour du rappel, et
   <script src="rappel-replie.js"></script> à la fin du rappel, ou après lui.
   Autre texte sur le bouton : data-replie="Voir la table|Masquer la table".
   (Les feuilles à thème qui chargent fiche-theme.js n'en ont pas besoin.)
   ═══════════════════════════════════════════════════════════════ */
document.head.insertAdjacentHTML('beforeend', `<style>
  .b-rappel{display:flex;align-items:center;gap:.75rem;width:100%;box-sizing:border-box;margin:0 0 1.4rem;padding:.8rem 1.1rem;min-height:56px;font:inherit;font-size:1.08rem;font-weight:700;line-height:1.3;text-align:left;border-radius:12px;border:2px solid #1d4ed8;background:#eaf1ff;color:#12306b;cursor:pointer}
  .b-rappel:hover{background:#d8e5ff}
  .b-rappel:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}
  .b-rappel span{flex:1}
  .b-rappel svg{flex:none;width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .b-rappel svg:last-child{transition:transform .2s}
  .b-rappel[aria-expanded=true] svg:last-child{transform:rotate(180deg)}
  @media screen{[data-replie].replie{display:none!important}}
  @media print{.b-rappel{display:none!important}}
  @media (prefers-reduced-motion:reduce){.b-rappel svg:last-child{transition:none}}</style>`);
document.querySelectorAll('[data-replie]').forEach(s => {
  const b = document.createElement('button');
  const [voir, masquer] = (s.dataset.replie || 'Voir ce qu\'il faut savoir|Masquer le rappel').split('|');
  b.type = 'button'; b.className = 'b-rappel';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3 4.5V18.5C7 18.5 10 19 12 20.5C14 19 17 18.5 21 18.5V4.5C17 4.5 14 5 12 6.5ZM12 6.5V20.5"/></svg><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9L12 15L18 9"/></svg>';
  const regle = plie => {
    s.classList.toggle('replie', plie); b.setAttribute('aria-expanded', !plie);
    b.querySelector('span').textContent = plie ? voir : masquer; dispatchEvent(new Event('resize'));
  };
  s.before(b); regle(true);
  b.addEventListener('click', () => regle(!s.classList.contains('replie')));
});
