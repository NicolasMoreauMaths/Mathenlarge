/* Les feuilles de calcul littéral de 3ème. L'élève travaille dans son cahier ; chaque question réussie ajoute une pièce à la machine.
   Fiche({ cle, machine, deFace, pieces, noms, cotes, marche, complet, fin })
     cle : mémoire de la fiche ; machine : planetaire ou horloge ; pieces : ce que monte chaque exercice ; noms, cotes : voir etiquettes.js
     marche : texte du bouton qui met en marche ; complet : texte sous la machine terminée ; fin : phrase quand tout est réussi
   « Vérifier » (questions avec data-verif) donne la valeur de l'expression de départ pour le nombre choisi : l'élève calcule sa réponse avec ce nombre et compare. */
import { Atelier } from './atelier.js';
import { etiquettes } from './etiquettes.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };
const ecrit = n => String(n).replace('-', '\u2212');

function verif(q){
  const f = q.dataset.verif, L = [...new Set(f.match(/[a-z]/g))], v = Object.fromEntries(L.map((l, i) => [l, 3+2*i])), z = document.createElement('div'); z.className = 'verif';
  const calcule = new Function(...L, 'return '+f), dit = document.createElement('div'), choix = document.createElement('div'); choix.className = 'choix'; dit.setAttribute('aria-live', 'polite');
  const montre = () => { const r = ecrit(calcule(...L.map(l => v[l]))), a = L.map(l => `<i>${l}</i>\u00a0=\u00a0${ecrit(v[l])}`).join(' et '); dit.innerHTML = `<p>Pour ${a}, l'expression de départ vaut\u00a0<b>${r}</b>.</p><p>Calcule maintenant ta réponse pour ${a}\u00a0: tu dois trouver le même nombre. Fais un deuxième essai avec ${L.length>1 ? 'd\'autres nombres' : 'un autre nombre'} pour être plus sûr.</p>`; };
  L.forEach(l => { const g = document.createElement('div'), m = bouton('', '\u2212'), p = bouton('', '+'), o = document.createElement('span'); g.className = 'pas'; m.setAttribute('aria-label', `Diminuer ${l}`); p.setAttribute('aria-label', `Augmenter ${l}`);
    const pose = () => { o.innerHTML = `<i>${l}</i> = ${ecrit(v[l])}`; m.disabled = v[l]<=-10; p.disabled = v[l]>=10; montre(); }; m.onclick = () => { v[l]--; pose(); }; p.onclick = () => { v[l]++; pose(); }; g.append(m, o, p); choix.append(g); pose(); });
  z.append(choix, dit); return z;
}

export function Fiche(opt){
  const Q = $$('.question'), T = Q.length, X = $$('.ex'), M = Atelier(opt.machine, opt.deFace); let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  if(M) $$('.vue').forEach(v => { const s = v.closest('.scene'); M.vue(v, s && etiquettes(s, opt.noms, opt.cotes)); }); else document.body.classList.add('sans-machine');
  $('#jalons').innerHTML = X.map((x, k) => `<a href="#${x.id}" aria-label="${$('h2', x).textContent.trim()}">${k+1}</a>`).join('');
  Q.forEach(q => {
    const l = $('.ligne', q), I = $$('.indice', q), act = document.createElement('div'), i = bouton('lien', 'Indice'), c = bouton('plein b-corr', 'Voir la correction');
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`); act.className = 'actions'; l.after(act); if(I.length) act.append(i);
    if(I.length){
      const z = document.createElement('div'); z.className = 'indices'; I[0].before(z); z.append(...I); const plus = bouton('lien', 'Encore un indice'); z.append(plus); let n = 1; const dit = () => { I.forEach((p, k) => { p.hidden = k>=n; }); plus.hidden = n>=I.length; }; dit(); i.setAttribute('aria-expanded', false);
      plus.addEventListener('click', () => { n++; dit(); }); i.addEventListener('click', () => { const o = z.classList.toggle('ouvert'); i.setAttribute('aria-expanded', o); });
    }
    if(q.dataset.verif){ const z = verif(q), b = bouton('lien', 'Vérifier'); act.append(b); $('.correction', q).before(z); b.setAttribute('aria-expanded', false); b.addEventListener('click', () => { const o = z.classList.toggle('ouvert'); b.setAttribute('aria-expanded', o); }); }
    act.append(c); c.setAttribute('aria-expanded', false); c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => { etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression(true); }));
  });
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); }
  let avant = 0; const pieces = () => X.map(x => { const q = $$('.question', x); return Math.ceil(q.filter(y => etat[y.id]==='ok').length/q.length*4); });
  function progression(anime){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; q.classList.toggle('ok', e==='ok'); q.classList.toggle('revoir', e==='revoir'); $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    X.forEach((x, k) => { const q = $$('.question', x), a = $$('#jalons a')[k]; a.classList.toggle('ok', q.every(y => etat[y.id]==='ok')); a.classList.toggle('revoir', q.some(y => etat[y.id]==='revoir')); });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T);
    const N = pieces(), k = N.findIndex(p => p<4), m = N.filter(p => p===4).length; $('#piece').textContent = k<0 ? opt.complet : `En montage\u00a0: ${opt.pieces[k]} (exercice ${k+1})`; $$('.tourner').forEach(b => { b.hidden = !m; });
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!'; $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
    if(M && !document.body.classList.contains('sans-visuels')){ M.monte(N, anime); if(anime && m>avant) M.tourne(n===T ? 12 : 5); } avant = m; bouge();
  }
  let minuteur = 0; const bouge = () => { clearTimeout(minuteur); const t = M && M.marche; $$('.tourner').forEach(b => { b.textContent = t ? 'Arrêter' : opt.marche; }); if(t) minuteur = setTimeout(bouge, 400); };
  $$('.tourner').forEach(b => b.addEventListener('click', () => { M.marche ? M.arrete() : M.tourne(60, true); bouge(); }));
  addEventListener('visuels', () => progression());
  $('#recommencer').addEventListener('click', () => { Q.forEach(q => { delete etat[q.id]; ouvre(q, false); }); progression(); scrollTo(0, 0); });
  progression();
}
