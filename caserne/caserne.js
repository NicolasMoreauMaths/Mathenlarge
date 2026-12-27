/* ══════════ LA CASERNE ══════════
   Feuilles 4eme_ch3_exercice1.html à 4eme_ch3_exercice4.html (théorème de Pythagore, 4ème).
   Ce fichier : ce qui est commun aux fiches 1, 2 et 3 (boutons, indices, corrections, mémoire, bilan).
   Ce que chaque réussite déclenche est dans descente.js (fiche 1), intervention.js (fiche 2) et tuyau.js (fiche 3).
   Mode d'emploi : LISEZMOI.md

   Dans la page :  Caserne({ cle, temoin, mot, gagne, perd, depart, fin, reste })
     cle       clé de la mémoire de la fiche (localStorage)
     temoin    (q, k) => contenu du repère de la question k dans la barre du haut
     mot       (q, n) => phrase affichée après une réussite (n : nombre de questions réussies)
     gagne     (q, n, total) => animation quand une question vient d'être réussie
     perd      (q, n, total) => la question n'est plus réussie
     depart    (reussies, n, total) => état de la fiche au chargement, ou après « Recommencer »
     fin       { titre, texte } quand tout est réussi ;  reste : (n) => texte quand il reste n questions            */
function Caserne(opt){
  'use strict';
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const maths = el => { if(window.renderMathInElement) renderMathInElement(el, {delimiters:[{left:'\\(',right:'\\)',display:false}], throwOnError:false}); };
  const Q = $$('.question'), T = Q.length;
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}

  $('#jalons').innerHTML = $$('section[id^=ex]').map((s, k) => '<div>'+$$('.question', s).map(q => { const t = `Exercice ${k+1}`+(q.dataset.num ? `, question ${q.dataset.num}` : ''); return `<a href="#${q.id}" id="n-${q.id}" aria-label="${t}" title="${t}">${opt.temoin ? opt.temoin(q, Q.indexOf(q)) : ''}</a>`; }).join('')+'</div>').join('');

  Q.forEach(q => {
    if(q.dataset.num) q.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`);
    q.querySelector('.indice').insertAdjacentHTML('beforebegin', '<div class="actions"><button type="button" class="plein b-corr" aria-expanded="false">Voir la correction</button><button type="button" class="lien b-indice" aria-expanded="false">Indice</button></div>');
    q.querySelector('.correction').insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier :</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    q.querySelector('.b-corr').addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    q.querySelector('.b-indice').addEventListener('click', e => { const o = q.classList.toggle('montre-indice'); e.target.setAttribute('aria-expanded', o); e.target.textContent = o ? 'Masquer l\'indice' : 'Indice'; });
    if(q.querySelector('.indice2')){
      q.querySelector('.indice').insertAdjacentHTML('beforeend', '<button type="button" class="lien b-indice2" aria-expanded="false">Encore un indice</button>');
      q.querySelector('.b-indice2').addEventListener('click', e => { const o = q.classList.toggle('montre-indice2'); e.target.setAttribute('aria-expanded', o); e.target.textContent = o ? 'Masquer le deuxième indice' : 'Encore un indice'; });
    }
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => {
      const avant = etat[q.id]; etat[q.id] = choisit(q, avant, b.dataset.e);
      const n = progression(), gagnee = etat[q.id]==='ok' && avant!=='ok';
      $$('.piece').forEach(p => p.remove());
      if(gagnee) q.querySelector('.correction').insertAdjacentHTML('afterend', `<div class="piece" role="status">${opt.mot(q, n)}</div>`);
      if(avant==='ok' && etat[q.id]!=='ok') opt.perd(q, n, T);
      if(etat[q.id]) releve(q, () => { ouvre(q, false); if(gagnee) opt.gagne(q, n, T); });   // l'animation part une fois la correction refermée
    }));
  });
  function ouvre(q, oui){
    q.classList.toggle('montre-corr', oui); const b = q.querySelector('.b-corr'); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui);
  }
  const reussies = () => Q.filter(q => etat[q.id]==='ok');
  function progression(){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const n = reussies().length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; [q, $('#n-'+q.id)].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); });
      $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    $('#compteur').textContent = `${n} / ${T}`;
    $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : opt.fin.titre;
    $('#finTexte').textContent = n<T ? opt.reste(T-n) : opt.fin.texte;
    return n;
  }
  $('#recommencer').addEventListener('click', () => { etat = {}; $$('.piece').forEach(p => p.remove()); Q.forEach(q => ouvre(q, false)); progression(); opt.depart([], 0, T); scrollTo(0, 0); });
  const n = progression(); opt.depart(reussies(), n, T);
  addEventListener('visuels', () => opt.depart(reussies(), reussies().length, T));   // visuels réaffichés (fiche-theme.js)
  maths(document.body);
  /* une formule reste sur la même ligne que le point, la virgule ou l'unité qui la suit */
  $$('.katex').forEach(k => { const h = k.parentElement, t = h.nextSibling, m = t && t.nodeType===3 && /^(?:\u00a0(?:cm|km|m|[;:?!])|[.,)])/.exec(t.data);
    if(m){ const s = document.createElement('span'); s.style.whiteSpace = 'nowrap'; h.before(s); s.append(h, m[0]); t.data = t.data.slice(m[0].length); } });
}
