/* ══════════ LA SÉANCE ══════════
   Feuilles 4eme_ch8_exercice1.html, 2 et 3 (théorème de Thalès, 3ème). Mode d'emploi : LISEZMOI.md
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ».
   Chaque exercice commence par le repérage des deux triangles : petit en vert, grand en rouge, dans le cahier ou avec les feutres sous la figure.
   Une fois les triangles repérés, un curseur agrandit le petit jusqu'au grand.
   Chaque exercice réussi donne un plan d'un film muet, visible sous sa dernière question. La page ne défile jamais toute seule.

   Fiche({ cle, episode, fin, plans })   cle : mémoire de la fiche (localStorage) ; episode : numéro des images et des vidéos ;
                                         fin : phrase quand tout est réussi ; plans : un [carton, description] par exercice */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bouton = (classe, texte) => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texte; return b; };

/* ── LES FEUTRES : l'élève trace le contour des deux triangles en touchant leurs sommets, puis revient au départ ──
   data-points : les points de la figure ; data-droites : les points alignés, dans l'ordre (un trait n'existe que sur ces droites) */
const NOM = {petit:'petit', grand:'grand'}, AUTRE = {petit:'grand', grand:'petit'}, cle = s => [...s].sort().join('');
function feutres(s, garde, change){
  const P = Object.fromEntries(s.dataset.points.split(' ').map(x => { const [n, c] = x.split(':'); return [n, c.split(',').map(Number)]; })), D = s.dataset.droites.split(' '), but = {petit:s.dataset.petit, grand:s.dataset.grand};
  const svg = $('svg', s), g = $('.traces', s), papillon = +s.dataset.centre.split(',')[2]<0, droite = (a, b) => D.find(d => d.includes(a) && d.includes(b));
  let f = garde.petit && !garde.grand ? 'grand' : 'petit', L = [], faux = null, montre = false;
  const z = document.createElement('div'), mot = document.createElement('p'), B = {}; z.className = 'feutres'; mot.className = 'mot'; mot.setAttribute('role', 'status');
  for(const c of ['petit', 'grand']){ const b = B[c] = bouton('f '+c, ''); b.innerHTML = `<img src="seance/feutre-${c==='petit' ? 'vert' : 'rouge'}.webp" alt="Feutre ${c==='petit' ? 'vert' : 'rouge'}" width="300" height="54"><span></span>`; b.addEventListener('click', () => { f = c; L = []; faux = null; dit(); dessine(); }); z.append(b); }
  const gomme = bouton('gomme', 'Effacer'); gomme.addEventListener('click', () => { L = []; faux = null; delete garde.petit; delete garde.grand; f = 'petit'; dit(); dessine(); change(); }); z.append(gomme); s.append(z, mot);
  const cibles = Object.entries(P).map(([n, [x, y]]) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for(const [k, v] of Object.entries({class:'cible', cx:x, cy:y, r:15, tabindex:0, role:'button', 'aria-label':'Point '+n})) c.setAttribute(k, v); c.dataset.n = n; svg.append(c); c.addEventListener('keydown', e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); touche(n); } }); return c; });
  svg.addEventListener('click', e => { const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); const [d, n] = Object.entries(P).map(([n, [x, y]]) => [Math.hypot(m.x-x, m.y-y), n]).sort((a, b) => a[0]-b[0])[0]; if(d<44) touche(n); });

  function touche(n){
    faux = null;
    if(!L.length){ L = [n]; dit(`Départ en ${n}. Touche le sommet suivant.`); return dessine(); }
    const fin = L[L.length-1];
    if(n===fin){ if(L.length===1){ L = []; dit(); } return dessine(); }
    if(!droite(fin, n)){ dit(`Il n'y a pas de trait entre ${fin} et ${n} sur la figure. Suis les traits.`, 'non'); return dessine(); }
    if(n!==L[0] && L.includes(n)){ dit(`Tu es déjà passé par ${n}. Pour fermer, reviens en ${L[0]}.`, 'non'); return dessine(); }
    if(n!==L[0]){ L.push(n); dit(L.length>2 ? `Pour fermer le contour, reviens en ${L[0]}.` : 'Touche le sommet suivant.'); return dessine(); }
    ferme();
  }
  /* un contour est fermé : on enlève les points placés au milieu d'un côté, puis on regarde ce qui reste */
  function ferme(){
    const S = L.filter((n, i) => { const a = L[(i+L.length-1)%L.length], b = L[(i+1)%L.length]; return !D.some(d => d.includes(a) && d.includes(n) && d.includes(b)); }), nom = S.join(''), c = cle(nom);
    if(c===cle(but[f])){
      garde[f] = 1; const reste = !garde[AUTRE[f]]; L = [];
      if(reste){ dit(`Oui, ${but[f]} est le ${NOM[f]} triangle. Trace maintenant le ${NOM[AUTRE[f]]}, en ${f==='petit' ? 'rouge' : 'vert'}.`, 'oui'); f = AUTRE[f]; } else dit('Les deux triangles sont repérés. Garde ces couleurs pour écrire l\'égalité de Thalès.', 'oui');
      dessine(); return change();
    }
    faux = [L, f];
    if(c===cle(but[AUTRE[f]])) dit(`${nom} est bien un des deux triangles, mais c'est le ${NOM[AUTRE[f]]}. Le feutre ${f==='petit' ? 'vert est pour le petit' : 'rouge est pour le grand'}.`, 'non');
    else if(S.length<3) dit(`${L.join(', ')} sont sur la même droite : cela ne fait pas un triangle. Il faut trois côtés.`, 'non');
    else if(papillon) dit(`Tu as suivi les deux triangles d'un seul coup : ${nom} passe par quatre points. Les deux triangles se touchent là où les droites se coupent. Arrête-toi à ce point pour n'en tracer qu'un.`, 'non');
    else dit(f==='grand' ? `${nom} a quatre côtés, ce n'est donc pas un triangle. C'est ce qui reste du grand triangle quand on enlève le petit. Or le grand triangle contient le petit : il va jusqu'au point où les deux droites se coupent.` : `${nom} a quatre côtés, ce n'est donc pas un triangle. Le petit triangle part du point où les deux droites se coupent et s'arrête à la première parallèle.`, 'non');
    L = []; dessine();
  }
  function dit(t, c){ mot.className = 'mot'+(c ? ' '+c : ''); mot.textContent = t || (garde.petit && garde.grand ? 'Les deux triangles sont repérés.' : `Touche les sommets du ${NOM[f]} triangle, un par un, puis reviens au départ.`); }
  function dessine(){
    const pts = L => L.map(n => P[n].join(',')).join(' '), t = (c, L, plus = '', ferme = true) => `<${ferme ? 'polygon' : 'polyline'} class="t ${c}${plus}" points="${pts(L)}"/>`; let h = '';
    for(const c of ['grand', 'petit']){ if(garde[c] || montre) h += t(c, [...but[c]]); if(faux && faux[1]===c) h += t(c, faux[0], ' faux'); if(L.length>1 && f===c) h += t(c, L, '', false); }
    g.innerHTML = h; cibles.forEach(c => c.setAttribute('class', 'cible'+(L.includes(c.dataset.n) ? ' depart '+f : '')));
    for(const c in B){ B[c].setAttribute('aria-pressed', c===f && !(garde.petit && garde.grand)); $('span', B[c]).textContent = (garde[c] ? '✓ ' : '')+(c==='petit' ? 'Petit triangle' : 'Grand triangle'); }
    s.classList.toggle('trouve', !!(garde.petit && garde.grand || montre)); gomme.disabled = !(garde.petit || garde.grand || L.length || faux);
  }
  dit(); dessine(); return {montre: oui => { montre = oui; if(oui && faux){ faux = null; dit(); } dessine(); }, efface: () => { L = []; faux = null; montre = false; delete garde.petit; delete garde.grand; f = 'petit'; dit(); dessine(); }};
}

/* ── LE CURSEUR, une fois les triangles repérés : la lumière part du petit triangle et grandit depuis le sommet commun ; en papillon, elle fait d'abord demi-tour ── */
function projo(s){
  const [x, y, k] = s.dataset.centre.split(',').map(Number), t = $('.lumiere', s), d = document.createElement('div');
  d.className = 'projo'; d.innerHTML = '<label>Agrandir le petit triangle<input type="range" min="0" max="100" value="0"></label><p role="status"></p>'; s.append(d);
  const c = $('input', d), p = $('p', d);
  function regle(){
    let v = c.value/100; if(v>.965) v = 1;
    const tour = k<0 ? Math.min(1, v/.45) : 0, w = k<0 ? Math.max(0, (v-.45)/.55) : v, e = 1+(Math.abs(k)-1)*w;
    t.setAttribute('transform', `translate(${x} ${y}) rotate(${180*tour}) scale(${e}) translate(${-x} ${-y})`); t.style.strokeWidth = 2/e;
    s.classList.toggle('actif', v>0); s.classList.toggle('juste', v===1);
    p.textContent = v===1 ? 'Il recouvre exactement le grand triangle.' : v===0 ? '' : k<0 && w===0 ? 'Il fait demi-tour autour du sommet commun…' : 'Il grandit sans se déformer…';
  }
  c.addEventListener('input', regle); regle(); return () => { c.value = 0; regle(); };
}

window.Fiche = opt => {
  const Q = $$('.question[id^=q]'), T = Q.length, X = $$('section[id^=ex]');
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}
  const garde = () => { try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){} }, F = X.map(s => feutres($('.salle', s), (etat.figures ??= {})[s.id] ??= {}, garde)), remises = $$('.salle').map(projo);
  $('#jalons').innerHTML = X.map((s, k) => $$('.question[id^=q]', s).map(q => { const t = `Exercice ${k+1}, question ${q.dataset.num}`; return `<a href="#${q.id}" id="n-${q.id}" aria-label="${t}" title="${t}"></a>`; }).join('')).join('<span class="coupe"></span>');

  $('#jalons').style.cssText = `--images:url(${new URL(`seance/images${opt.episode}.webp`, document.baseURI).href});--n:${T}`;
  Q.forEach((q, k) => { $('#n-'+q.id).style.backgroundPositionX = k/(T-1)*100+'%'; });
  $$('.question').forEach(q => {
    const figure = q.id[0]==='f';
    const l = $('.ligne', q), d = $('.indice', q), d2 = $('.indice2', q); l.insertAdjacentHTML('afterbegin', `<span class="num">${figure ? '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 19L20 19L14 3Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>' : q.dataset.num}</span>`);
    const act = document.createElement('div'), i = bouton('lien', 'Indice'), c = bouton('plein b-corr', 'Voir la correction'), i2 = bouton('lien', 'Encore un indice');
    act.className = 'actions'; act.append(i, c); l.append(act); d2.before(i2); [i, i2, c].forEach(b => b.setAttribute('aria-expanded', false));
    i.addEventListener('click', () => { const o = d.classList.toggle('ouvert'); i.setAttribute('aria-expanded', o); i.textContent = o ? 'Masquer l\'indice' : 'Indice'; });
    i2.addEventListener('click', () => { const o = d2.classList.toggle('ouvert'); i2.setAttribute('aria-expanded', o); i2.textContent = o ? 'Masquer le deuxième indice' : 'Encore un indice'; });
    c.addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    if(figure) return;                                     // on repère les triangles : ni « J'ai réussi », ni point dans la progression
    $('.correction', q).insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier\u00a0:</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => { etat[q.id] = choisit(q, etat[q.id], b.dataset.e); progression(true); }));
  });
  X.forEach((s, k) => {
    const [titre, texte] = opt.plans[k], d = document.createElement('div'); d.className = 'plan';
    d.innerHTML = `<video muted playsinline preload="none" poster="seance/plan${opt.episode}-${k+1}.webp" src="seance/plan${opt.episode}-${k+1}.mp4" aria-label="${texte}"></video><div><strong>${titre}</strong></div>`;
    const b = bouton('', 'Revoir le plan'); b.addEventListener('click', () => joue(d)); d.lastChild.append(b); $('.travail', s).append(d);
  });
  const joue = d => { const v = $('video', d); v.currentTime = 0; v.play().catch(() => {}); };
  function ouvre(q, oui){ q.classList.toggle('montre-corr', oui); const b = $('.b-corr', q); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui); if(q.id[0]==='f') F[q.id.slice(1)-1].montre(oui); }
  function progression(clic){
    garde();
    const n = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length;
    Q.forEach(q => { const e = etat[q.id]; [q, $('#n-'+q.id)].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); }); $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    X.forEach(s => { const d = $('.plan', s), g = $$('.question[id^=q]', s).every(q => etat[q.id]==='ok'), neuf = g && !d.classList.contains('gagne'); d.classList.toggle('gagne', g); if(neuf && clic && !document.body.classList.contains('sans-visuels')) joue(d); });
    $('#compteur').textContent = `${n} / ${T}`; $('#fin').classList.toggle('visible', vues===T); $('#film').hidden = n<T;
    $('#finTitre').textContent = n<T ? 'Fiche terminée' : 'Bravo, tout est réussi\u00a0!';
    $('#finTexte').textContent = n<T ? `Il reste ${T-n} question${T-n>1 ? 's' : ''} à revoir\u00a0: refais-${T-n>1 ? 'les' : 'la'} dans ton cahier, puis choisis «\u00a0J'ai réussi\u00a0».` : opt.fin;
  }
  $('#recommencer').addEventListener('click', () => { const figures = etat.figures; etat = {figures}; $$('.question').forEach(q => ouvre(q, false)); F.forEach(f => f.efface()); $('#film').pause(); progression(); remises.forEach(f => f()); scrollTo(0, 0); });
  progression();
};
})();
