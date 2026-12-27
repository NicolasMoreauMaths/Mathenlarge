/* ══════════ LE SKATEPARK MINIATURE ══════════
   Feuilles 4eme_ch21_exercice1.html à 4eme_ch21_exercice3.html (périmètres, aires et volumes, 4ème).
   Ce fichier : ce qui est commun aux trois fiches (boutons, indices, corrections, mémoire, bilan).
   Ce que chaque réussite déclenche est dans tour.js (périmètres), peinture.js (aires) et parcours.js (volumes).
   Mode d'emploi : LISEZMOI.md

   Dans la page :  Fiche({ cle, mot, gagne, perd, depart, fin, reste })   (rend la liste des questions)
     cle       clé de la mémoire de la fiche (localStorage)
     mot       (q, n) => phrase affichée après une réussite (n : nombre de questions réussies)
     gagne     (q, garde, n) => animation quand une question vient d'être réussie
     perd      (q, garde, n) => la question n'est plus réussie
     depart    (reussies, garde, n) => état de la fiche au chargement, ou après « Recommencer »
     fin       { titre, texte } quand tout est réussi ;  reste : (n) => texte quand il reste n questions
   garde : objet mémorisé avec la fiche (le dessin du mur, l'ordre des modules…). Fiche.retient() l'enregistre.

   Panneau({ quand }) : sur petit écran, le décor (.decor) s'ouvre par-dessus la fiche, avec le bouton rond placé
   au-dessus de la calculatrice. La fiche ne défile pas : en fermant, l'élève la retrouve où il l'avait laissée. */
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nombre = (n, d = 0) => n.toLocaleString('fr-FR', {minimumFractionDigits:d, maximumFractionDigits:d});
const etroit = () => !matchMedia('(min-width:861px)').matches;
const fr = t => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1').replace(/(\d) (?=(?:cm|m)(?![a-zà-ÿ]))/g, '$1\u00a0');   // espaces insécables
function Fiche(opt){
  'use strict';
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Q = $$('.question'), T = Q.length;
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  etat.garde = etat.garde || {};
  const retient = Fiche.retient = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} };

  $('#jalons').innerHTML = $$('section[id^=ex]').map((s, k) => '<div>'+$$('.question', s).map(q => { const t = `Exercice ${k+1}, question ${q.dataset.num}`; return `<a href="#${q.id}" id="n-${q.id}" aria-label="${t}" title="${t}"></a>`; }).join('')+'</div>').join('');

  /* Indices : jamais affichés d'office. Le deuxième s'ouvre depuis le premier. */
  $$('.indice').forEach(d => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lien b-indice'; b.textContent = 'Indice'; b.setAttribute('aria-expanded', false);
    d._bouton = b;
    b.addEventListener('click', () => { const o = d.classList.toggle('ouvert'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Masquer l\'indice' : 'Indice'; });
    const d2 = d.querySelector('.indice2'), c = document.createElement('button');
    c.type = 'button'; c.className = 'lien b-indice2'; c.textContent = 'Encore un indice'; c.setAttribute('aria-expanded', false); d2.before(c);
    c.addEventListener('click', () => { const o = d2.classList.toggle('ouvert'); c.setAttribute('aria-expanded', o); c.textContent = o ? 'Masquer le deuxième indice' : 'Encore un indice'; });
  });

  Q.forEach(q => {
    const l = q.querySelector('.ligne'), i = q.querySelector('.indice');
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`);
    l.insertAdjacentHTML('beforeend', '<div class="actions"><button type="button" class="plein b-corr" aria-expanded="false">Voir la correction</button></div>');
    if(i) l.querySelector('.actions').prepend(i._bouton);
    q.querySelector('.correction').insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier :</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    q.querySelector('.b-corr').addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => {
      const avant = etat[q.id]; etat[q.id] = choisit(q, avant, b.dataset.e);
      const n = progression(), gagnee = etat[q.id]==='ok' && avant!=='ok';
      $$('.piece').forEach(p => p.remove());
      if(gagnee) q.querySelector('.correction').insertAdjacentHTML('afterend', `<p class="piece" role="status">${fr(opt.mot(q, n))}</p>`);
      if(avant==='ok' && etat[q.id]!=='ok'){ opt.perd(q, etat.garde, n); retient(); }
      if(etat[q.id]) releve(q, () => { ouvre(q, false); if(gagnee && etat[q.id]==='ok'){ opt.gagne(q, etat.garde, n); retient(); } });   // l'animation part une fois la correction refermée
    }));
  });
  function ouvre(q, oui){
    q.classList.toggle('montre-corr', oui); const b = q.querySelector('.b-corr'); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui);
  }
  const reussies = () => Q.filter(q => etat[q.id]==='ok');
  function progression(){
    retient();
    const n = reussies().length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; [q, $('#n-'+q.id)].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); });
      $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    $('#compteur').textContent = `${n} / ${T}`;
    $('#fin').classList.toggle('visible', vues===T); $('#fin').classList.toggle('tout', n===T);
    $('#finTitre').textContent = fr(n<T ? 'Fiche terminée' : opt.fin.titre);
    $('#finTexte').textContent = fr(n<T ? opt.reste(T-n) : opt.fin.texte);
    return n;
  }
  $('#recommencer').addEventListener('click', () => { etat = {garde:{}}; $$('.piece').forEach(p => p.remove()); Q.forEach(q => ouvre(q, false)); progression(); opt.depart([], etat.garde, 0); retient(); scrollTo(0, 0); });
  const n = progression(); opt.depart(reussies(), etat.garde, n); retient();
  addEventListener('visuels', () => { opt.depart(reussies(), etat.garde, reussies().length); retient(); });   // visuels réaffichés (fiche-theme.js)
  return Q;
}

function Panneau(){
  const decor = document.querySelector('.decor'), bouton = document.querySelector('#ouvre'), ferme = document.querySelector('#ferme');
  const ouvert = () => decor.classList.contains('ouvert');
  const P = {
    ouvert,
    ouvre(){ if(!etroit() || ouvert()) return; decor.classList.add('ouvert'); document.body.classList.add('panneau'); bouton.setAttribute('aria-expanded', true); ferme.focus({preventScroll:true}); },
    ferme(){ if(!ouvert()) return; const f = decor.contains(document.activeElement); decor.classList.remove('ouvert'); document.body.classList.remove('panneau'); bouton.setAttribute('aria-expanded', false); if(f) bouton.focus({preventScroll:true}); }
  };
  bouton.addEventListener('click', P.ouvre); ferme.addEventListener('click', P.ferme);
  addEventListener('keydown', e => { if(e.key==='Escape') P.ferme(); });
  matchMedia('(min-width:861px)').addEventListener('change', P.ferme);
  /* la fiche ne défile pas derrière le panneau (la liste des modules, elle, glisse encore) */
  ['wheel', 'touchmove'].forEach(e => decor.addEventListener(e, x => { if(ouvert() && !x.target.closest('#puces')) x.preventDefault(); }, {passive:false}));
  return P;
}
