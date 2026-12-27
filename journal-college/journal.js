/* ══════════ L'ÉCHO DU COLLÈGE ══════════
   Statistiques, 3ème. Chaque exercice est un article ; réussi, son titre (une phrase qui interprète le résultat) paraît à la une.
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ». La page ne défile jamais toute seule.

   Fiche({ cle, lead, fin })   cle : mémoire de la fiche ; lead : l'exercice qui a la grande photo à la une ; fin : phrase quand tout est réussi */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };

/* une liste de nombres : l'élève barre ceux qu'il a déjà comptés ou rangés. Rien n'est vérifié. */
function listes(etat, garde){
  $$('.enonce .releve').forEach((r, i) => {
    const V = $$('.val', r), tout = bouton('lien efface', 'Tout effacer'); r.after(tout);
    const pose = () => { const B = (etat.barres ??= {}); V.forEach((v, k) => { const o = !!B[i+'-'+k]; v.classList.toggle('barre-val', o); v.setAttribute('aria-pressed', o); }); tout.classList.toggle('visible', V.some((v, k) => B[i+'-'+k])); };
    V.forEach((v, k) => { v.tabIndex = 0; v.setAttribute('role', 'button'); const f = () => { const n = i+'-'+k; if(etat.barres[n]) delete etat.barres[n]; else etat.barres[n] = 1; garde(); pose(); };
      v.addEventListener('click', f); v.addEventListener('keydown', e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); f(); } }); });
    tout.addEventListener('click', () => { V.forEach((v, k) => delete etat.barres[i+'-'+k]); garde(); pose(); }); r.pose = pose; pose();
  });
}
/* la une : la place de chaque article est prête, le titre paraît quand l'exercice est réussi */
function laUne(X, lead){
  const u = $('#une'), O = [...X].sort((a, b) => (b.id===lead)-(a.id===lead));
  X.forEach(x => $('.travail', x).insertAdjacentHTML('afterend', '<p class="titre" aria-live="polite"></p>'));
  u.innerHTML = '<div class="nom">L\'Écho du collège</div><div class="colonnes">'+O.map(x => `<article data-ex="${x.id}"${x.id===lead ? ' class="lead"' : ''}><img src="${$('.photo', x).getAttribute('src')}" alt=""><h3></h3><p></p></article>`).join('')+'</div>';
  const b = bouton('plein', 'Imprimer la une'); u.append(b); b.addEventListener('click', () => { document.body.classList.add('imprime-une'); print(); }); addEventListener('afterprint', () => document.body.classList.remove('imprime-une'));
  return (x, ok) => {
    const a = $(`[data-ex=${x.id}]`, u), t = x.nextTitre ??= $('.titre', x); if(a.classList.contains('paru')===ok && t.textContent) return;
    a.classList.toggle('paru', ok); t.classList.toggle('paru', ok); $('h3', a).textContent = ok ? x.dataset.une : $('h2 span', x).textContent; $('p', a).textContent = ok ? x.dataset.chapo : '';
    t.innerHTML = ok ? '<span>À la une</span> <b></b>' : 'Le titre de cet article paraîtra ici quand l\'exercice sera réussi.'; if(ok) $('b', t).textContent = x.dataset.une; b.hidden = !$('.paru', u);
  };
}
/* téléphone : quand l'ardoise est sortie de l'écran, un bouton la montre par-dessus, sans faire défiler la page */
function enonce(){
  const b = bouton('voir-enonce', 'Relire l\'énoncé'); document.body.append(b); let X = null, ouvert = null;
  const ferme = () => { if(!ouvert) return; $('.enonce', ouvert).classList.remove('flotte'); $('.cote', ouvert).style.height = ''; ouvert = null; b.textContent = 'Relire l\'énoncé'; b.setAttribute('aria-expanded', false); };
  const regle = () => {
    X = $$('.ex').find(x => { const c = $('.cote', x).getBoundingClientRect(), t = $('.travail', x).getBoundingClientRect(); return c.bottom<130 && t.bottom>innerHeight*.35; });
    if(ouvert && ouvert!==X) ferme(); b.classList.toggle('visible', !!X && innerWidth<=900);
  };
  b.addEventListener('click', () => { if(ouvert) return ferme(); if(!X) return; ouvert = X; const c = $('.cote', X); c.style.height = c.offsetHeight+'px'; $('.enonce', X).classList.add('flotte'); b.textContent = 'Fermer l\'énoncé'; b.setAttribute('aria-expanded', true); });
  addEventListener('scroll', regle, {passive:true}); addEventListener('resize', regle); regle();
}

window.Fiche = opt => {
  const Q = $$('.question'), T = Q.length, X = $$('.ex'), une = laUne(X, opt.lead); let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  const garde = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} };
  $('#jalons').innerHTML = X.map((x, k) => `<a href="#${x.id}" aria-label="${$('h2', x).textContent.trim()}">${k+1}</a>`).join('');
  Q.forEach(q => {
    const l = $('.ligne', q), I = $$('.indice', q), act = document.createElement('div'), i = bouton('lien', 'Indice'), c = bouton('plein b-corr', 'Voir la correction');
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`); act.className = 'actions'; act.append(...(I.length ? [i] : []), c); ([...q.children].filter(e => e.matches('.defile,.retenir')).pop() || l).after(act); [i, c].forEach(b => b.setAttribute('aria-expanded', false));
    if(I.length){
      const z = document.createElement('div'); z.className = 'indices'; I[0].before(z); z.append(...I); const plus = bouton('lien', 'Encore un indice'); z.append(plus); let n = 1; const dit = () => { I.forEach((p, k) => { p.hidden = k>=n; }); plus.hidden = n>=I.length; }; dit();
      plus.addEventListener('click', () => { n++; dit(); }); i.addEventListener('click', () => { const o = z.classList.toggle('ouvert'); i.textContent = o ? 'Masquer l\'indice' : 'Indice'; i.setAttribute('aria-expanded', o); });
    }
    c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => { etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression(); }));
  });
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); }
  function progression(){
    garde(); const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; q.classList.toggle('ok', e==='ok'); q.classList.toggle('revoir', e==='revoir'); $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    X.forEach((x, k) => { const q = $$('.question', x), a = $$('#jalons a')[k]; const ok = q.every(y => etat[y.id]==='ok'); a.classList.toggle('ok', ok); une(x, ok); a.classList.toggle('revoir', q.some(y => etat[y.id]==='revoir')); });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
  }
  listes(etat, garde); enonce();
  $('#recommencer').addEventListener('click', () => { etat.barres = {}; Q.forEach(q => { delete etat[q.id]; ouvre(q, false); }); $$('.enonce .releve').forEach(d => d.pose()); progression(); scrollTo(0, 0); });
  progression();
};
})();
