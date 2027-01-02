/* ══════════ MINI-GOLF ══════════
   Feuille 5eme_ch9_exercice1.html (additionner des nombres relatifs, 5ème). Mode d'emploi : LISEZMOI.md
   Un exercice = un trou. La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ».
   Chaque question réussie fait avancer la balle sur la piste de l'exercice ; exercice réussi, elle tombe dans le trou.

   Fiche({ cle, fin, pistes })   cle : mémoire de la fiche ; fin : phrase quand tout est réussi ;
   pistes : pour chaque exercice, le trajet de la balle [x %, y %, visible], calculé par atelier/rendu.py */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };
const calme = () => document.body.classList.contains('sans-visuels') || matchMedia('(prefers-reduced-motion:reduce)').matches;

/* la balle : elle suit son trajet de l'endroit où elle est jusqu'au nouvel endroit */
function Balle(piste, T){
  const b = document.createElement('img'); b.src = 'mini-golf/balle.webp'; b.alt = ''; b.className = 'balle'; $('div', piste).append(b); let ou = 0, course = 0;
  const pose = k => { const i = Math.min(T.length-1, Math.max(0, k*(T.length-1))), a = T[Math.floor(i)], z = T[Math.ceil(i)], f = i%1; b.style.left = a[0]+(z[0]-a[0])*f+'%'; b.style.top = a[1]+(z[1]-a[1])*f+'%'; b.style.visibility = a[2] && z[2] ? '' : 'hidden'; b.classList.toggle('dedans', k>=1); ou = k; };
  pose(0);
  return (k, vite) => { cancelAnimationFrame(course); if(vite || calme() || k===ou) return pose(k); const d = ou, t0 = performance.now(), ms = 500+1400*Math.abs(k-d);
    const pas = t => { const f = Math.min(1, Math.max(0, (t-t0)/ms)); pose(d+(k-d)*(1-(1-f)**3)); if(f<1) course = requestAnimationFrame(pas); }; course = requestAnimationFrame(pas); };
}

window.Fiche = opt => {
  const Q = $$('.question'), T = Q.length, X = $$('.trou'); let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  const garde = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} };
  const balles = X.map((x, k) => Balle($('.piste', x), opt.pistes[k]));
  $('#jalons').innerHTML = X.map((x, k) => `<a href="#${x.id}" aria-label="Exercice ${k+1}">${k+1}</a>`).join('');
  X.forEach(x => {
    const z = $('.indices', x), I = $$('p', z), i = bouton('lien b-indice', 'Indice'), plus = bouton('lien', 'Encore un indice'); $('.consigne', x).append(' ', i); z.append(plus); i.setAttribute('aria-expanded', false);
    let n = 1; const dit = () => { I.forEach((p, k) => { p.hidden = k>=n; }); plus.hidden = n>=I.length; }; dit(); plus.addEventListener('click', () => { n++; dit(); });
    i.addEventListener('click', () => { const o = z.classList.toggle('ouvert'); i.textContent = o ? 'Masquer l\'indice' : 'Indice'; i.setAttribute('aria-expanded', o); });
  });
  Q.forEach(q => {
    $('.ligne', q).insertAdjacentHTML('afterbegin', `<span class="num">${/\d/.test(q.dataset.num) ? q.dataset.num : ''}</span>`);
    const c = bouton('b-corr', 'Voir la correction'); c.setAttribute('aria-expanded', false); $('.actions', q).append(c);
    c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => { etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression(); }));
  });
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); }
  function progression(vite){
    garde(); const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; q.classList.toggle('ok', e==='ok'); q.classList.toggle('revoir', e==='revoir'); $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    const S = X.map((x, k) => { const q = $$('.question', x), r = q.filter(y => etat[y.id]==='ok').length, a = $$('#jalons a')[k]; a.classList.toggle('ok', r===q.length); a.classList.toggle('revoir', q.some(y => etat[y.id]==='revoir')); balles[k](r/q.length, vite); return [r, q.length]; });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
    $('#carte').innerHTML = `<tr><th scope="row">Exercice</th>${S.map((s, k) => `<td>${k+1}</td>`).join('')}<td>Total</td></tr><tr><th scope="row">Réussies</th>${S.map(s => `<td>${s[0]} / ${s[1]}</td>`).join('')}<td>${n} / ${T}</td></tr>`;
  }
  $('#recommencer').addEventListener('click', () => { Q.forEach(q => { delete etat[q.id]; ouvre(q, false); }); progression(true); scrollTo(0, 0); });
  addEventListener('visuels', () => progression(true));
  progression(true);
};
})();
