/* ══════════ LA STATION POLAIRE ══════════
   Feuilles 4eme_ch4_exercice1.html à 4eme_ch4_exercice4.html (nombres relatifs, 4ème).
   Ce fichier : ce qui est commun aux quatre fiches (boutons, indices, corrections, mémoire, bilan).
   Ce que chaque réussite déclenche est dans meteo.js (fiche 1), ciel.js (fiche 2), flocons.js (fiche 3) et plongee.js (fiche 4).
   Mode d'emploi : LISEZMOI.md

   Dans la page :  Station({ cle, mot, gagne, perd, depart, fin, reste })   (rend la liste des questions)
     cle       clé de la mémoire de la fiche (localStorage)
     mot       (q, n) => phrase affichée après une réussite (n : nombre de questions réussies)
     gagne     (q, garde, n) => animation quand une question vient d'être réussie
     perd      (q, garde, n) => la question n'est plus réussie
     depart    (reussies, garde, n) => état de la fiche au chargement, ou après « Recommencer »
     fin       { titre, texte } quand tout est réussi ;  reste : (n) => texte quand il reste n questions
   garde : objet mémorisé avec la fiche, où chaque thème range ce qu'il veut retrouver (dernière météo, flocons…). */
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const signe = v => (v>0 ? '+' : v<0 ? '−' : '')+Math.abs(v);
const fr = t => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1');   // espaces insécables
function Station(opt){
  'use strict';
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Q = $$('.question'), T = Q.length;
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  etat.garde = etat.garde || {};
  const retient = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} };

  $('#jalons').innerHTML = $$('section[id^=ex]').map((s, k) => '<div>'+$$('.question', s).map(q => { const t = `Exercice ${k+1}, question ${q.dataset.num}`; return `<a href="#${q.id}" id="n-${q.id}" aria-label="${t}" title="${t}"></a>`; }).join('')+'</div>').join('');

  /* Indices : jamais affichés d'office. Le deuxième s'ouvre depuis le premier. */
  $$('.indice').forEach(d => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lien b-indice'; b.textContent = 'Indice'; b.setAttribute('aria-expanded', false);
    d._bouton = b;
    if(!d.closest('.question')) d.previousElementSibling.append(' ', b);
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
  if(window.renderMathInElement) renderMathInElement(document.body, {delimiters:[{left:'\\(',right:'\\)',display:false}], throwOnError:false});
  /* une formule reste sur la même ligne que le point, la virgule ou l'unité qui la suit */
  $$('.katex').forEach(k => { const h = k.parentElement, t = h.nextSibling, m = t && t.nodeType===3 && /^(?:[\u00a0 ](?:°C|m\b|[;:?!])|[.,)])/.exec(t.data);
    if(m){ const s = document.createElement('span'); s.style.whiteSpace = 'nowrap'; h.before(s); s.append(h, m[0]); t.data = t.data.slice(m[0].length); } });
  return Q;
}
