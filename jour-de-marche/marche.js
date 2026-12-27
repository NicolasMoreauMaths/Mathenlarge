/* ══════════ JOUR DE MARCHÉ ══════════
   Feuilles 3eme_ch7_exercice1.html à 4 (proportionnalité, 3ème). Mode d'emploi : LISEZMOI.md
   Chapitre difficile, donc habillage discret : ni récompense, ni animation. L'énoncé, sur une ardoise, reste à côté des questions.
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ». La page ne défile jamais toute seule.

   Fiche({ cle, fin })   cle : mémoire de la fiche (localStorage) ; fin : phrase quand tout est réussi */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };

/* l'élève entoure à la craie les données qu'il veut garder : rien n'est vérifié */
function donnees(etat, garde){
  $$('.ex').forEach(x => $$('.don', x).forEach((d, k) => {
    const n = x.id+'-'+k, pose = () => { const o = !!(etat.craie ??= {})[n]; d.classList.toggle('garde', o); d.setAttribute('aria-pressed', o); };
    d.tabIndex = 0; d.setAttribute('role', 'button'); const f = () => { if(etat.craie[n]) delete etat.craie[n]; else etat.craie[n] = 1; garde(); pose(); };
    d.addEventListener('click', f); d.addEventListener('keydown', e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); f(); } }); d.pose = pose; pose();
  }));
}
/* téléphone : quand l'ardoise est sortie de l'écran, un bouton la montre par-dessus, sans faire défiler la page */
function enonce(){
  const b = bouton('voir-enonce', 'Relire l\'énoncé'); document.body.append(b); let X = null, ouvert = null;
  const ferme = () => { if(!ouvert) return; $('.ardoise', ouvert).classList.remove('flotte'); $('.cote', ouvert).style.height = ''; ouvert = null; b.textContent = 'Relire l\'énoncé'; b.setAttribute('aria-expanded', false); };
  const regle = () => {
    X = $$('.ex').find(x => { const c = $('.cote', x).getBoundingClientRect(), t = $('.travail', x).getBoundingClientRect(); return c.bottom<130 && t.bottom>innerHeight*.35; });
    if(ouvert && ouvert!==X) ferme(); b.classList.toggle('visible', !!X && innerWidth<=900);
  };
  b.addEventListener('click', () => { if(ouvert) return ferme(); if(!X) return; ouvert = X; const c = $('.cote', X); c.style.height = c.offsetHeight+'px'; $('.ardoise', X).classList.add('flotte'); b.textContent = 'Fermer l\'énoncé'; b.setAttribute('aria-expanded', true); });
  addEventListener('scroll', regle, {passive:true}); addEventListener('resize', regle); regle();
}

window.Fiche = opt => {
  const Q = $$('.question'), T = Q.length, X = $$('.ex'); let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  const garde = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} };
  $('#jalons').innerHTML = X.map((x, k) => `<a href="#${x.id}" aria-label="${$('h2', x).textContent}">${k+1}</a>`).join('');
  Q.forEach(q => {
    const l = $('.ligne', q), I = $$('.indice', q), act = document.createElement('div'), i = bouton('lien', 'Indice'), c = bouton('plein b-corr', 'Voir la correction');
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`); act.className = 'actions'; act.append(...(I.length ? [i] : []), c); $('.graphes', q) ? $('.graphes', q).after(act) : l.after(act); [i, c].forEach(b => b.setAttribute('aria-expanded', false));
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
    X.forEach((x, k) => { const q = $$('.question', x), a = $$('#jalons a')[k]; a.classList.toggle('ok', q.every(y => etat[y.id]==='ok')); a.classList.toggle('revoir', q.some(y => etat[y.id]==='revoir')); });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
  }
  donnees(etat, garde); enonce();
  $('#recommencer').addEventListener('click', () => { etat = Object.assign(etat, {craie:{}}); Q.forEach(q => { delete etat[q.id]; ouvre(q, false); }); $$('.don').forEach(d => d.pose()); progression(); scrollTo(0, 0); });
  progression();
};
})();
