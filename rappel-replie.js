/* ═══════════════════════════════════════════════════════════════
   rappel-replie.js — Mathenlarge
   « Ce qu'il faut savoir » est replié à l'ouverture de la feuille :
   l'élève le déplie avec un bouton s'il en a besoin. Toujours imprimé.

   Dans la page : <section data-replie>…</section> autour du rappel, puis
   <script src="rappel-replie.js"></script> après lui.
   (Les feuilles à thème qui chargent fiche-theme.js n'en ont pas besoin.)
   ═══════════════════════════════════════════════════════════════ */
document.head.insertAdjacentHTML('beforeend', `<style>
  .b-rappel{display:block;margin:0 0 1.2rem;font:inherit;font-size:1rem;font-weight:700;line-height:1.3;min-height:44px;padding:.5rem 1rem;border-radius:9px;border:2px solid #1c2b45;background:#fff;color:#1c2b45;cursor:pointer}
  .b-rappel:hover{background:#e9eef7}
  @media screen{[data-replie].replie{display:none!important}}
  @media print{.b-rappel{display:none!important}}</style>`);
document.querySelectorAll('[data-replie]').forEach(s => {
  const b = document.createElement('button');
  const regle = plie => {
    s.classList.toggle('replie', plie); b.setAttribute('aria-expanded', !plie);
    b.textContent = plie ? 'Voir ce qu\'il faut savoir' : 'Masquer le rappel'; dispatchEvent(new Event('resize'));
  };
  b.type = 'button'; b.className = 'b-rappel'; s.before(b); regle(true);
  b.addEventListener('click', () => regle(!s.classList.contains('replie')));
});
