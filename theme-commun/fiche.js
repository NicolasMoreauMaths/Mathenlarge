/* Ce qui est commun aux feuilles « magie » et « enquête » : indices, correction, « J'ai réussi », progression.
   Fiche({ cle, fin, montre, outils, suit, efface })
     cle : mémoire de la fiche ; fin : phrase quand tout est réussi
     montre(correction) : l'effet quand une correction s'ouvre ; suit(etat) : après chaque changement ; efface() : « Recommencer »
     outils(q, reussi) -> [{texte, zone, ouvert}] : les boutons propres au thème, à côté de « Indice ». */
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };
export const bloc = classe => { const d = document.createElement('div'); d.className = classe; return d; };
export const tex = t => katex.renderToString(t, {throwOnError:false});
export async function Fiche(opt){
  const Q = $$('.question'), T = Q.length, X = $$('.ex'); let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  $('#jalons').innerHTML = X.map((x, k) => `<a href="#${x.id}" aria-label="Exercice ${k+1}">${k+1}</a>`).join('');
  if(!window.katex) await new Promise(r => addEventListener('load', r, {once:true}));
  const reussi = q => { if(etat[q.id]!=='ok') etat[q.id] = choisit(q, etat[q.id], 'ok'); ouvre(q, true, true); progression(true); };
  Q.forEach(q => {
    const l = $('.ligne', q), I = $$('.indice', q), act = bloc('actions'), i = bouton('lien', 'Indice'), c = bouton('plein b-corr', 'Voir la correction');
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`); ($('.tri', q) || l).after(act); act.append(c);
    if(I.length){
      const z = bloc('indices'); I[0].before(z); z.append(...I); act.append(i); const plus = bouton('lien', 'Encore un indice'); z.append(plus); let n = 1; const dit = () => { I.forEach((p, k) => { p.hidden = k>=n; }); plus.hidden = n>=I.length; }; dit(); i.setAttribute('aria-expanded', false);
      plus.addEventListener('click', () => { n++; dit(); }); i.addEventListener('click', () => { const o = z.classList.toggle('ouvert'); i.setAttribute('aria-expanded', o); });
    }
    for(const {texte, zone, ouvert} of opt.outils(q, () => reussi(q))||[]){ const b = bouton('lien', texte); act.append(b); $('.correction', q).before(zone); b.setAttribute('aria-expanded', false); b.addEventListener('click', () => { const o = zone.classList.toggle('ouvert'); b.setAttribute('aria-expanded', o); if(o && ouvert) ouvert(); }); }
    c.setAttribute('aria-expanded', false); c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr'), true));
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => { etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression(true); }));
  });
  function ouvre(q, oui, anime){ const deja = q.classList.contains('montre-corr'); q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); if(oui && !deja && anime && opt.montre) opt.montre($('.correction', q)); }
  function progression(anime){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; q.classList.toggle('ok', e==='ok'); q.classList.toggle('revoir', e==='revoir'); $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    X.forEach((x, k) => { const q = $$('.question', x), a = $$('#jalons a')[k]; a.classList.toggle('ok', q.every(y => etat[y.id]==='ok')); a.classList.toggle('revoir', q.some(y => etat[y.id]==='revoir')); });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!'; $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
    if(opt.suit) opt.suit(etat, anime);
  }
  $('#recommencer').addEventListener('click', () => { Q.forEach(q => { delete etat[q.id]; ouvre(q, false); $$('.essai,.tri', q).forEach(z => z.efface && z.efface()); }); if(opt.efface) opt.efface(); progression(); scrollTo(0, 0); });
  progression();
}
