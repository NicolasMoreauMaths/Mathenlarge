/* ══════════ LE PLATEAU TÉLÉ ══════════
   Feuilles 4eme_ch16_exercice1.html à 4eme_ch16_exercice3.html (probabilités, 4ème).
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ».
   À côté de chaque énoncé, une petite scène 3D (essais.js) sert à faire des essais, si l'élève en a envie.
   Mode d'emploi : LISEZMOI.md

   Dans la page :
     <aside class="essai" data-essai="billes"><canvas …></canvas></aside>   la scène, décrite dans ESSAIS ci-dessous
     <div class="tableau" id="t1">…</div>                                   un tableau à remplir (« Vérifier », « Afficher »)
     Fiche({ cle, fin, reste })   cle : mémoire de la fiche (localStorage) ; fin : phrase quand tout est réussi */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };

/* ── LES ESSAIS ──
   scene : dans essais.js ;  b : le bouton ;  t : le tirage (mêmes effectifs que l'énoncé) ;  d : la phrase du résultat ;
   v : ce qu'on note dans le bilan des essais ;  l : la liste des résultats à compter (sans l : les derniers résultats) */
const hasard = L => L[Math.floor(Math.random()*L.length)], fois = (n, x) => Array(n).fill(x), maj = t => t[0].toUpperCase()+t.slice(1);
const SIX = [1,2,3,4,5,6], HUIT = [...SIX,7,8], PF = ['P','F'], NOM = {P:'Pile', F:'Face'};
const SAC = [...fois(4,'rouge'), ...fois(3,'verte'), ...fois(5,'jaune')];
const PAQUET = [...fois(8,'fraise'), ...fois(5,'citron'), ...fois(4,'menthe'), ...fois(3,'caramel')];
const CARTES = Array.from({length:15}, (_, i) => i+1);
const TRUQUEE = [...fois(5,'rouge'), ...fois(2,'bleu'), ...fois(3,'vert')];
const TOMBOLA = [...fois(1,'gros lot'), ...fois(9,'lot moyen'), ...fois(40,'petit lot'), ...fois(150,'perdant')];
const ESSAIS = {
  de:{scene:'de', b:'Lancer le dé', t:() => hasard(SIX), d:c => 'Tu obtiens '+c, l:SIX},
  billes:{scene:'billes', b:'Tirer une bille', t:() => hasard(SAC), d:c => 'Bille '+c, l:['rouge','verte','jaune']},
  roue8:{scene:'roue', o:{p:fois(8,1/8), c:['tomate','creme','canard','mout','tomate','creme','canard','mout'], n:1, cas:HUIT}, b:'Tourner la roue', t:() => hasard(HUIT), d:c => 'Secteur '+c, l:HUIT},
  bonbons:{scene:'bonbons', b:'Tirer un bonbon', t:() => hasard(PAQUET), d:c => ({fraise:'À la fraise', citron:'Au citron', menthe:'À la menthe', caramel:'Au caramel'})[c], l:['fraise','citron','menthe','caramel']},
  cartes:{scene:'cartes', b:'Tirer une carte', t:() => hasard(CARTES), d:c => 'Carte '+c},
  loterie:{scene:'loterie', b:'Gratter un ticket', t:() => hasard([...fois(7,'gagné'), ...fois(13,'perdu')]), d:maj, l:['gagné','perdu']},
  jetons:{scene:'jetons', b:'Tirer un jeton', t:() => hasard([...fois(7,'gagnant'), ...fois(43,'perdant')]), d:c => 'Jeton '+c, l:['gagnant','perdant']},
  truquee:{scene:'roue', o:{p:[.5,.2,.3], c:['rouge','bleu','vert'], cas:['rouge','bleu','vert']}, b:'Tourner la roue', t:() => hasard(TRUQUEE), d:maj, l:['rouge','bleu','vert']},
  tombola:{scene:'tombola', b:'Tirer un billet', t:() => hasard(TOMBOLA), d:maj, l:['gros lot','lot moyen','petit lot','perdant']},
  pieces:{scene:'pieces', b:'Lancer les pièces', t:() => [hasard(PF), hasard(PF)], d:c => NOM[c[0]]+' et '+NOM[c[1]], v:c => c.join('-')},
  piecede:{scene:'piecede', b:'Lancer les deux', t:() => [hasard(PF), hasard(SIX)], d:c => NOM[c[0]]+' et '+c[1], v:c => c.join('')},
  somme:{scene:'deux', b:'Lancer les dés', t:() => [hasard(SIX), hasard(SIX)], d:c => `${c[0]} + ${c[1]} = ${c[0]+c[1]}`, v:c => c[0]+c[1]},
  tenue:{scene:'tenue', b:'Choisir une tenue', t:() => [hasard(['rouge','vert','bleu']), hasard(['noir','gris'])], d:c => maj(c[0])+' et '+c[1], v:c => c.join('-')},
  doubles:{scene:'deux', b:'Lancer les dés', t:() => [hasard(SIX), hasard(SIX)], d:c => `${c[0]} et ${c[1]} : ${c[0]===c[1] ? 'gagné' : 'perdu'}`, v:c => c[0]===c[1] ? 'gagné' : 'perdu', l:['gagné','perdu']}
};
function essais(){
  const voit = new IntersectionObserver(L => L.forEach(e => { if(!e.isIntersecting) return; voit.unobserve(e.target);
    try{ e.target.scene.monte(); }catch(x){ e.target.hidden = true; } }), {rootMargin:'300px'});            // pas de 3D sur cet appareil : la fiche reste complète sans
  $$('.essai').forEach(a => {
    const D = ESSAIS[a.dataset.essai], vus = [];
    a.scene = Essai($('canvas', a), D.scene, D.o); voit.observe(a);
    a.insertAdjacentHTML('beforeend', '<div><span class="resultat" role="status">Pour faire un essai</span><span class="essais"></span></div>');
    const b = bouton('', D.b), r = $('.resultat', a), h = $('.essais', a); r.before(b);
    b.addEventListener('click', async () => {
      if(b.getAttribute('aria-disabled')==='true') return;
      b.setAttribute('aria-disabled', true); r.textContent = '…';
      const c = D.t();
      try{ await a.scene.tire(c); }catch(x){ a.hidden = true; return; }
      vus.push(D.v ? D.v(c) : c); r.textContent = D.d(c);
      h.textContent = `${vus.length} essai${vus.length>1 ? 's' : ''}\u00a0: `+(D.l ? D.l.filter(x => vus.includes(x)).map(x => `${x}\u00a0×\u00a0${vus.filter(y => y===x).length}`).join(', ') : (vus.length>8 ? '… ' : '')+vus.slice(-8).join(', '));
      b.setAttribute('aria-disabled', false);
    });
  });
}

/* ── LES TABLEAUX À REMPLIR (fiche n°3) ── */
const simple = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s;,\-_.]/g, '');         // sans accents, espaces ni séparateurs
function tableaux(){
  $$('.tableau').forEach(t => {
    const I = $$('input', t), v = bouton('plein', 'Vérifier'), a = bouton('plein clair', 'Afficher'), d = document.createElement('div');
    d.className = 'actions'; d.append(v, a); t.append(d);
    const note = (i, c) => i.parentNode.className = c;
    v.addEventListener('click', () => I.forEach(i => note(i, !simple(i.value) ? '' : simple(i.value)===simple(i.dataset.answer) ? 'juste' : 'faux')));
    a.addEventListener('click', () => I.forEach(i => { i.value = i.dataset.answer; note(i, 'juste'); }));
    I.forEach(i => i.addEventListener('input', () => note(i, '')));
  });
}

window.Fiche = opt => {
  const Q = $$('.question'), T = Q.length;
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  $('#jalons').innerHTML = $$('section[id^=ex]').map((s, k) => '<div>'+$$('.question', s).map(q => { const t = `Exercice ${k+1}, question ${q.dataset.num}`; return `<a href="#${q.id}" id="n-${q.id}" aria-label="${t}" title="${t}"></a>`; }).join('')+'</div>').join('');

  Q.forEach(q => {
    const l = $('.ligne', q), d = $('.indice', q), d2 = $('.indice2', q);
    l.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`);
    const act = document.createElement('div'), i = bouton('lien b-indice', 'Indice'), c = bouton('plein b-corr', 'Voir la correction'), i2 = bouton('lien b-indice2', 'Encore un indice');
    act.className = 'actions'; act.append(i, c); l.append(act); d2.before(i2);
    [i, i2, c].forEach(b => b.setAttribute('aria-expanded', false));
    i.addEventListener('click', () => { const o = d.classList.toggle('ouvert'); i.setAttribute('aria-expanded', o); i.textContent = o ? 'Masquer l\'indice' : 'Indice'; });
    i2.addEventListener('click', () => { const o = d2.classList.toggle('ouvert'); i2.setAttribute('aria-expanded', o); i2.textContent = o ? 'Masquer le deuxième indice' : 'Encore un indice'; });
    c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => {
      etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression();
      if(etat[q.id]) releve(q, () => ouvre(q, false));
    }));
  });
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); }
  function progression(){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; [q, $('#n-'+q.id)].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); });
      $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    $('#compteur').textContent = `${n} / ${T}`;
    $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir : refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis « J'ai réussi ».`.replace(/ ([:»])/g, '\u00a0$1').replace('« ', '«\u00a0') : opt.fin;
  }
  $('#recommencer').addEventListener('click', () => { etat = {}; Q.forEach(q => ouvre(q, false)); $$('.tableau input').forEach(i => { i.value = ''; i.parentNode.className = ''; }); progression(); scrollTo(0, 0); });
  progression(); tableaux();
  Promise.race([document.fonts.load('40px Righteous'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(essais);   // les nombres des dés, cartes et roues sont écrits avec cette police
};
})();
