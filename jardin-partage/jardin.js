/* ══════════ LE JARDIN PARTAGÉ ══════════
   Feuilles 3eme_ch24_exercice1.html et 3eme_ch24_exercice2.html (fractions, 3ème).
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ».
   Au-dessus de certains énoncés, une scène 3D (scenes.js) montre les fractions : l'élève peut la partager en parts égales.
   Elle est facultative : « Masquer les visuels » les enlève tous, et ce choix, commun à toutes les fiches, est retenu.
   La page ne défile jamais toute seule. Mode d'emploi : LISEZMOI.md

   Dans la page :
     <div class="parcelle" data-scene="lait"></div>   une scène, décrite dans SCENES ci-dessous
     Fiche({ cle, fin })   cle : mémoire de la fiche (localStorage) ; fin : phrase quand tout est réussi */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };

/* ── LES SCÈNES ──
   c : les choix (calculs A à D), sinon un seul ; chacun donne [scène, options, description] ;
   pas : les réglages (un, ou deux pour le tissu) ;  q : ce que chaque question réussie fait bouger : [choix, étape] */
const SCENES = {
  calculs:{c:{
    A:['planches', {rangs:[['Lettuce',3/4,1],['Carrot',5/6,1]]}, 'Une planche plantée de salades aux trois quarts, une autre de carottes aux cinq sixièmes'],
    B:['planches', {rangs:[['Tomato',7/3,3],['Lettuce',1/2,1]]}, 'Sept tiers de planche en tomates, une demi-planche en salades'],
    C:['planches', {rangs:[['Carrot',1,1],['Flower',2/7,1]]}, 'Une planche entière de carottes, une autre plantée de fleurs aux deux septièmes'],
    D:['planches', {rangs:[['Tomato',5/6,1],['Carrot',1/4,1],['Lettuce',1/3,1]]}, 'Trois planches : cinq sixièmes de tomates, un quart de carottes, un tiers de salades']},
    q:{'q2-1':['A','a'], 'q2-2':['B','a'], 'q2-3':['C','a'], 'q2-4':['D','a']}},
  lait:{verre:1, c:{'':['verres', {v:[1/4,2/3], noms:['crêpes','gâteau','1 litre'], c:['#fffdf4','#fffdf4','#fffdf4']}, 'Trois verres d\'un litre : le lait des crêpes, le lait du gâteau et un verre vide']}, q:{'q3-1':['','a']}},
  tablette:{c:{'':['tablette', {q:['a','b']}, 'Une tablette de chocolat : la part de Tom, la part de Léa et le reste']}, q:{'q4-1':['','a'], 'q4-3':['','b']}},
  jardinier:{c:{'':['terrain', {q:['a','b'], zones:[['Tomato',2/5,'a'],['Lettuce',1/4,'a'],['Flower',7/20,'b']]}, 'Un terrain : des tomates, des salades et une partie encore vide']}, q:{'q5-1':['','a'], 'q5-2':['','b']}},
  tissu:{cote:1, pas:['Longueur', 'Largeur'], dit:'Pour t\'aider à voir : partage chaque mètre.', c:{'':['tissu', {q:['b']}, 'Une pièce de tissu rouge posée sur deux carrés d\'un mètre de côté']}, q:{'q4-2':['','b']}},
  jus:{verre:1, c:{'':['verres', {q:['a','b'], v:[1/3,1/4], petits:2, cap:7/24, noms:['orange','pomme','mélange'], c:['#ffc414','#d3e27a','#ecd53f']}, 'Trois verres d\'un litre : le jus d\'orange, le jus de pomme et un verre vide pour le mélange']}, q:{'q5-1':['','a'], 'q5-2':['','b']}},
  terrain:{cote:1, c:{'':['terrain', {r:27/16, q:['a','b'], zones:[['Carrot',1/4,'a'],['Tomato',1/3,'a'],['Flower',5/12,'b']]}, 'Un terrain rectangulaire : des carottes, des tomates et une partie encore vide']}, q:{'q6-1':['','a'], 'q6-2':['','b']}}
};
const MAX = 24, liens = {}, remises = [];                  // liens : question → fonction qui fait bouger sa scène

function installe(d, etat){
  const D = SCENES[d.dataset.scene], cles = Object.keys(D.c), J = {}, C = {}, n = {}, attente = {}, noms = D.pas || [''];
  let cle = cles[0], pret = false, vu = false;
  const cadre = document.createElement('div'), outil = document.createElement('div'), avis = document.createElement('p'); cadre.className = 'vue'; outil.className = 'outil'; avis.className = 'avis'; avis.setAttribute('role', 'status');
  cles.forEach(k => {
    const [scene, options, alt] = D.c[k], c = C[k] = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', alt);
    cadre.append(c); J[k] = Jardin(c, scene, options); n[k] = noms.map(() => 1);
  });
  const choix = cles.length>1 && document.createElement('div');
  if(choix){ choix.className = 'choix'; cles.forEach(k => { const b = bouton('', k); b.setAttribute('aria-label', 'Montrer le calcul '+k); b.addEventListener('click', () => { cle = k; montre(); }); choix.append(b); }); outil.append(choix); }
  const pas = noms.map((nom, i) => {
    const p = document.createElement('div'), moins = bouton('', '−'), plus = bouton('', '+'), s = document.createElement('output'), de = nom ? `, ${nom.toLowerCase()}` : '';
    p.className = 'pas'; moins.setAttribute('aria-label', 'Une part de moins'+de); plus.setAttribute('aria-label', 'Une part de plus'+de);
    if(nom) p.insertAdjacentHTML('beforeend', `<span class="axe">${nom}</span>`);
    p.append(moins, s, plus); outil.append(p);
    [[moins,-1],[plus,1]].forEach(([b, e]) => b.addEventListener('click', () => { n[cle] = n[cle].map((x, j) => j===i ? Math.max(1, Math.min(MAX, x+e)) : x); J[cle].coupe(n[cle]); dit(); }));
    return {moins, plus, s};
  });
  const cache = bouton('lien', 'Masquer les visuels'); cache.addEventListener('click', () => change(d.nextElementSibling || d.parentElement));
  outil.append(avis, cache); d.append(cadre, outil);

  function dit(){
    const k = n[cle], L = J[cle].juste(k), t = L.filter(Boolean).length, touche = k.some(x => x>1);
    pas.forEach((p, i) => { p.s.textContent = k[i]===1 ? 'non partagé' : k[i]+' parts'; p.moins.disabled = k[i]===1; p.plus.disabled = k[i]===MAX; });
    avis.classList.toggle('juste', touche && t===L.length);
    avis.textContent = !touche ? D.dit || (D.verre ? 'Pour t\'aider à voir : gradue les verres.' : 'Pour t\'aider à voir : partage en parts égales.')
      : t===L.length ? 'Ça tombe juste partout\u00a0!'
      : D.pas ? (k.some((x, i) => x>1 && !L[i]) ? 'Pas encore\u00a0: les parts en orange sont entamées.' : 'Ça tombe juste d\'un côté. Partage aussi l\'autre.')
      : t ? `${t===1 ? 'Une seule fraction tombe' : 'Deux fractions tombent'} juste, pas ${t===L.length-1 ? 'l\'autre' : 'les autres'}.` : 'Pas encore\u00a0: les parts en orange sont entamées.';
  }
  function joue(){ if(!vu || !pret || !attente[cle] || !J[cle].prete()) return; const a = attente[cle]; delete attente[cle]; for(const e in a) J[cle].pousse(e, a[e]); }
  function montre(){
    cles.forEach(k => C[k].hidden = k!==cle);
    if(choix) $$('button', choix).forEach((b, i) => b.setAttribute('aria-pressed', cles[i]===cle));
    if(pret) J[cle].monte().then(joue, () => d.remove());                                         // pas de 3D sur cet appareil : la fiche reste complète sans
    dit(); joue();
  }
  for(const q in D.q){
    const [k, e] = D.q[q]; if(etat[q]==='ok') J[k].pousse(e, true);
    liens[q] = oui => { (attente[k] ??= {})[e] = oui; if(cle!==k){ cle = k; montre(); } else joue(); };     // la scène attend d'être à l'écran pour bouger : la page, elle, ne bouge pas
  }
  remises.push(() => { cles.forEach(k => { n[k] = noms.map(() => 1); J[k].coupe(n[k]); delete attente[k]; }); for(const q in D.q) J[D.q[q][0]].pousse(D.q[q][1], false); cle = cles[0]; montre(); });
  const proche = new IntersectionObserver(L => { if(!L.some(e => e.isIntersecting)) return; proche.disconnect(); pret = true; montre(); }, {rootMargin:'250px'}); proche.observe(cadre);
  new IntersectionObserver(L => { vu = L[L.length-1].intersectionRatio>=.6; joue(); }, {threshold:[0,.6]}).observe(cadre);
  montre();
}

/* ── MASQUER OU AFFICHER LES VISUELS (choix retenu, commun à toutes les fiches : voir fiche-theme.js) ── */
const CLE_VISUELS = 'mel_visuels';
function visuels(oui){
  document.body.classList.toggle('sans-visuels', !oui);
  $$('.bascule').forEach(b => b.textContent = oui ? 'Masquer les visuels' : 'Afficher les visuels');
  try{ localStorage.setItem(CLE_VISUELS, oui ? 'oui' : 'non'); }catch(e){}
}
const change = b => enDouceur(() => visuels(document.body.classList.contains('sans-visuels')), b);   // fondu, sans saut (fiche-theme.js)

window.Fiche = opt => {
  const Q = $$('.question'), T = Q.length;
  let etat = {}, voir = 'oui'; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; voir = localStorage.getItem(CLE_VISUELS) || 'oui'; }catch(e){}
  /* une butte de terre par question : jeune pousse si elle est à revoir, plante mûre si elle est réussie */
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
    /* la correction reste ouverte et la page ne défile pas (choix de Nicolas) : l'élève la referme quand il veut */
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => {
      const avant = etat[q.id]; etat[q.id] = choisit(q, avant, b.dataset.e); progression();
      if(liens[q.id] && (avant==='ok') !== (etat[q.id]==='ok')) liens[q.id](etat[q.id]==='ok');
    }));
  });
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); }
  function progression(){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach((q, k) => { const e = etat[q.id], a = $('#n-'+q.id); [q, a].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); });
      a.style.backgroundPositionX = (e==='ok' ? 2+k*5%6 : e ? 1 : 0)/7*100+'%';
      $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    $('#compteur').textContent = `${n} / ${T}`;
    $('#fin').classList.toggle('visible', vues===T);
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
  }
  $('#recommencer').addEventListener('click', () => { etat = {}; Q.forEach(q => ouvre(q, false)); progression(); remises.forEach(f => f()); scrollTo(0, 0); });
  progression();

  const P = $$('.parcelle'); if(!P.length) return;
  P.forEach(d => { const b = bouton('lien bascule', ''); b.addEventListener('click', () => change(b)); const a = document.createElement('p'); a.className = 'rouvre'; a.append(b); d.before(a); });
  $('#visuels').addEventListener('click', () => change($('#visuels')));
  visuels(voir!=='non');
  Promise.race([document.fonts.load('20px "Bree Serif"'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => P.forEach(d => installe(d, etat)));   // les étiquettes des scènes sont écrites avec cette police
};
})();
