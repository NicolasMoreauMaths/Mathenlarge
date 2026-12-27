/* ══════════ LA SÉANCE ══════════
   Feuilles 4eme_ch8_exercice1.html, 2 et 3 (théorème de Thalès, 3ème). Mode d'emploi : LISEZMOI.md
   La fiche se fait dans le cahier : indice, correction, puis « J'ai réussi » ou « À revoir ».
   Chaque exercice commence par le repérage des deux triangles : petit en vert, grand en rouge, dans le cahier ou avec les feutres sous la figure.
   Une longueur du texte se place sur la figure : on la touche, puis on touche les deux extrémités du segment.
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
  const cibles = Object.entries(P).map(([n, [x, y]]) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for(const [k, v] of Object.entries({class:'cible', cx:x, cy:y, r:15, tabindex:0, role:'button', 'aria-label':'Point '+n})) c.setAttribute(k, v); c.dataset.n = n; svg.append(c); c.addEventListener('keydown', e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); (s.pose || touche)(n); } }); return c; });
  svg.addEventListener('click', e => { const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); const [d, n] = Object.entries(P).map(([n, [x, y]]) => [Math.hypot(m.x-x, m.y-y), n]).sort((a, b) => a[0]-b[0])[0]; if(d<44) (s.pose || touche)(n); });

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

/* ── LES LONGUEURS : l'élève touche une longueur du texte, puis les deux extrémités du segment sur la figure ; elle s'y inscrit ──
   Elles sont trouvées toutes seules dans l'énoncé, les questions et les conclusions (« AB = 5 cm », « AB mesure 5 cm »).
   data-deja : les longueurs déjà écrites sur la figure ; <text data-l="BC">?</text> : à remplacer quand BC est placée */
const NBSP = '\u00a0', mm = (a, b) => cle(a)===cle(b);
function longueurs(ex, garde, change){
  const s = $('.salle', ex), svg = $('svg', s), P = Object.fromEntries(s.dataset.points.split(' ').map(x => { const [n, c] = x.split(':'); return [n, c.split(',').map(Number)]; })), D = s.dataset.droites.split(' '), deja = (s.dataset.deja || '').split(' ');
  const droite = l => D.find(d => d.includes(l[0]) && d.includes(l[1])), entre = l => { const d = droite(l), [i, j] = [d.indexOf(l[0]), d.indexOf(l[1])].sort((a, b) => a-b); return d.slice(i+1, j); };
  const L = {}, M = [];                                     // L : les longueurs (nom -> texte) ; M : les mots à toucher
  $$('.enonce,.ligne,.concl', ex).forEach(z => {
    const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT), T = []; while(w.nextNode()) T.push(w.currentNode);
    T.forEach(t => {
      const R = /([A-Z])([A-Z])[ \u00a0](=|mesure(?: environ)?)[ \u00a0](\d+(?:,\d+)?)(?:[ \u00a0](c?m)(?![a-zà-ü]))?/g, f = document.createDocumentFragment(); let m, i = 0;
      while(m = R.exec(t.data)){
        const l = m[1]+m[2]; if(!P[m[1]] || !P[m[2]] || !droite(l) || deja.some(d => mm(d, l))) continue;
        const nom = Object.keys(L).find(k => mm(k, l)) || l; L[nom] ??= (m[3].includes('environ') ? '≈'+NBSP : '')+m[4]+(m[5] ? NBSP+m[5] : '');
        const b = document.createElement('span'); b.className = 'lg'; b.tabIndex = 0; b.setAttribute('role', 'button'); b.dataset.l = nom; b.textContent = m[0].replace(/ /g, NBSP); M.push(b);
        f.append(t.data.slice(i, m.index), b); i = m.index+m[0].length;
      }
      if(i){ f.append(t.data.slice(i)); t.replaceWith(f); }
    });
  });
  if(!M.length) return () => {};
  if(M.some(b => !b.closest('.concl'))) $('.enonce', ex).insertAdjacentHTML('beforeend', '<p class="aide-lg">Touche une longueur soulignée pour la placer sur la figure.</p>');

  /* où écrire chaque longueur : on essaie des places de chaque côté du segment et on garde la plus dégagée.
     Un segment coupé par un point de la figure reçoit une double flèche, pour qu'on voie d'où à où il va. */
  const nb = (e, a) => +e.getAttribute(a), V = svg.viewBox.baseVal, C = Object.values(P).reduce((a, p) => [a[0]+p[0]/Object.keys(P).length, a[1]+p[1]/Object.keys(P).length], [0, 0]);
  const boite = (x, y, w, h) => [x-w/2, y-h/2, x+w/2, y+h/2], large = t => t.length*9.2+6;
  const pris = $$('text', svg).filter(t => !t.dataset.l).map(t => boite(nb(t, 'x'), nb(t, 'y')-6, large(t.textContent), 19));
  $$('.ang', svg).forEach(a => { const b = a.getBBox(); pris.push([b.x, b.y, b.x+b.width, b.y+b.height]); });
  const traits = $$('line', svg).map(l => [nb(l, 'x1'), nb(l, 'y1'), nb(l, 'x2'), nb(l, 'y2')]);
  const croise = (a, b) => Math.max(0, Math.min(a[2], b[2])-Math.max(a[0], b[0]))*Math.max(0, Math.min(a[3], b[3])-Math.max(a[1], b[1]));
  const dans = (t, b, m = 0) => { let n = 0; const k = Math.ceil(Math.hypot(t[2]-t[0], t[3]-t[1])/4); for(let i = 0; i<=k; i++){ const x = t[0]+(t[2]-t[0])*i/k, y = t[1]+(t[3]-t[1])*i/k; if(x>b[0]-m && x<b[2]+m && y>b[1]-m && y<b[3]+m) n++; } return n; };
  const place = {}, cotes = [], hors = [V.x, V.y, V.x+V.width, V.y+V.height];
  Object.keys(L).sort((a, b) => entre(a).length-entre(b).length).forEach(l => {
    const [a, b] = [...l].map(n => P[n]), dx = b[0]-a[0], dy = b[1]-a[1], N = Math.hypot(dx, dy), n = [-dy/N, dx/N], w = large(L[l]), demi = Math.abs(n[0])*w/2+Math.abs(n[1])*9, coupe = entre(l).length>0; let mieux = null;
    for(const c of [1, -1]) for(const e of coupe ? [22, 28, 34, 40, 48, 56, 64, 72] : [0, 6, 12, 20]) for(const k of [.5, .42, .58, .34, .66, .26, .74]){
      const d = coupe ? e : 0, o = coupe ? e+demi+3 : e+demi+8, x = a[0]+dx*k+n[0]*c*o, y = a[1]+dy*k+n[1]*c*o, r = boite(x, y, w, 19), q = [a[0]+n[0]*c*d, a[1]+n[1]*c*d, b[0]+n[0]*c*d, b[1]+n[1]*c*d];
      let v = e*(coupe ? .6 : 1)+Math.abs(k-.5)*30-(((x-C[0])*n[0]+(y-C[1])*n[1])*c>0 ? 8 : 0);
      for(const p of pris) v += croise(r, p)*2; for(const t of traits) v += dans(t, r, 5)*25; for(const t of cotes) v += dans(t, r, 2)*25;
      v += Math.max(0, hors[0]-r[0], hors[1]-r[1], r[2]-hors[2], r[3]-hors[3])*1.5;
      if(coupe){ if(Object.values(P).some(p => ((p[0]-a[0])*n[0]+(p[1]-a[1])*n[1])*c>4)) v += 900;       // la double flèche reste à l'extérieur du triangle
        for(const p of pris) v += dans(q, p, 4)*30; for(const t of traits) for(let i = 1; i<8; i++) if(Math.abs((q[0]+(q[2]-q[0])*i/8-t[0])*(t[3]-t[1])-(q[1]+(q[3]-q[1])*i/8-t[1])*(t[2]-t[0]))/Math.hypot(t[2]-t[0], t[3]-t[1])<10 && dans(t, boite(q[0]+(q[2]-q[0])*i/8, q[1]+(q[3]-q[1])*i/8, 16, 16))) v += 6; v += Math.max(0, hors[0]-Math.min(q[0], q[2])+6, hors[1]-Math.min(q[1], q[3])+6, Math.max(q[0], q[2])+6-hors[2], Math.max(q[1], q[3])+6-hors[3])*1.5; }
      if(!mieux || v<mieux.v) mieux = {v, x, y, r, q};
    }
    place[l] = mieux; pris.push(mieux.r); if(coupe) cotes.push(mieux.q);
    const t = mieux.r, q = coupe ? mieux.q : [t[0], t[1], t[2], t[3]]; hors[0] = Math.min(hors[0], t[0]-4, q[0]-6, q[2]-6); hors[1] = Math.min(hors[1], t[1]-4, q[1]-6, q[3]-6); hors[2] = Math.max(hors[2], t[2]+4, q[0]+6, q[2]+6); hors[3] = Math.max(hors[3], t[3]+4, q[1]+6, q[3]+6);
  });
  svg.setAttribute('viewBox', [hors[0], hors[1], hors[2]-hors[0], hors[3]-hors[1]].map(v => v.toFixed(1)).join(' '));

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'longueurs'); $('.traces', svg).after(g);
  const ecran = $('.ecran', s), lieu = document.createElement('div'), cadre = document.createElement('div'), z = document.createElement('div'), mot = document.createElement('p'), stop = bouton('', 'Annuler'); lieu.className = 'lieu'; cadre.className = 'cadre'; z.className = 'pose'; mot.setAttribute('role', 'status'); z.append(mot, stop); ecran.before(lieu); cadre.append(ecran, z); lieu.append(cadre);
  let choix = null, A = null, minuteur = 0; const G = () => garde.l ??= {};
  const nomme = l => `<b>${l} = ${L[l]}</b>`;
  function dit(t, c = ''){ z.className = 'pose visible '+c; mot.innerHTML = t; stop.textContent = choix ? 'Annuler' : 'Fermer'; }
  function finit(){ clearTimeout(minuteur); choix = A = null; s.pose = null; z.className = 'pose'; cadre.classList.remove('flotte'); lieu.style.height = ''; dessine(); }
  /* sur téléphone, la figure peut être hors de l'écran : elle vient se poser en haut le temps de placer la longueur, sans faire défiler la page */
  function montre(){ if(cadre.classList.contains('flotte')) return; const r = ecran.getBoundingClientRect(); if(r.top>=50 && r.bottom<=innerHeight-90) return; lieu.style.height = lieu.offsetHeight+'px'; cadre.classList.add('flotte'); }
  function choisitLongueur(l){
    clearTimeout(minuteur); document.dispatchEvent(new CustomEvent('longueur', {detail:s}));
    if(G()[l]){ delete garde.l[l]; change(); finit(); return; }
    if(choix===l) return finit();
    choix = l; A = null; s.pose = touche; montre(); dit(`${nomme(l)}. Touche les deux extrémités du segment sur la figure.`); dessine();
  }
  function touche(n){
    if(!A){ A = n; dit(`${nomme(choix)}. Départ en ${n}, touche l'autre extrémité.`); return dessine(); }
    if(n===A){ A = null; dit(`${nomme(choix)}. Touche les deux extrémités du segment sur la figure.`); return dessine(); }
    const v = A+n, l = choix, d = droite(v); A = null;
    if(mm(v, l)){ G()[l] = L[l]; change(); choix = null; s.pose = null; dit(`${nomme(l)} est sur la figure.`, 'oui'); clearTimeout(minuteur); minuteur = setTimeout(finit, 2500); return dessine(); }
    const memes = d && d===droite(l), x = memes && entre(l), y = memes && entre(v);
    if(!d) dit(`Il n'y a pas de trait entre ${v[0]} et ${v[1]} sur la figure. La longueur à placer est ${l}.`, 'non');
    else if(memes && [...v].every(c => l.includes(c) || x.includes(c))) dit(`[${v}] n'est qu'un morceau de [${l}]. Une longueur va d'une lettre de son nom jusqu'à l'autre.`, 'non');
    else if(memes && [...l].every(c => v.includes(c) || y.includes(c))) dit(`[${v}] est plus long que [${l}]. Une longueur va d'une lettre de son nom jusqu'à l'autre.`, 'non');
    else dit(`Tu as touché le segment [${v}], mais la longueur à placer est ${l}. Ses deux lettres sont ses extrémités.`, 'non');
    dessine();
  }
  function dessine(){
    let h = A ? `<circle class="bout" cx="${P[A][0]}" cy="${P[A][1]}" r="15"/>` : '';
    for(const l of Object.keys(garde.l || {})){ const p = place[l]; if(!p) continue;
      if(entre(l).length){ const [x1, y1, x2, y2] = p.q, a = Math.atan2(y2-y1, x2-x1), f = (x, y, s) => `M${x+s*9*Math.cos(a-.45)} ${y+s*9*Math.sin(a-.45)}L${x} ${y}L${x+s*9*Math.cos(a+.45)} ${y+s*9*Math.sin(a+.45)}`; h += `<path d="M${x1} ${y1}L${x2} ${y2}${f(x1, y1, 1)}${f(x2, y2, -1)}"/>`; }
      h += `<text x="${p.x}" y="${p.y+6}" text-anchor="middle">${L[l]}</text>`; }
    g.innerHTML = h; $$('text[data-l]', svg).forEach(t => t.toggleAttribute('hidden', Object.keys(garde.l || {}).some(l => mm(l, t.dataset.l))));
    M.forEach(b => { const oui = !!(garde.l || {})[b.dataset.l]; b.classList.toggle('mise', oui); b.classList.toggle('choisie', b.dataset.l===choix); b.setAttribute('aria-pressed', oui); b.title = oui ? 'Enlever de la figure' : 'Placer sur la figure'; });
  }
  M.forEach(b => { b.addEventListener('click', () => choisitLongueur(b.dataset.l)); b.addEventListener('keydown', e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); choisitLongueur(b.dataset.l); } }); });
  stop.addEventListener('click', finit); document.addEventListener('keydown', e => { if(e.key==='Escape') finit(); }); document.addEventListener('longueur', e => { if(e.detail!==s && z.classList.contains('visible')) finit(); }); $$('.feutres button', s).forEach(b => b.addEventListener('click', () => { if(choix) finit(); }));
  dessine(); return () => { delete garde.l; finit(); };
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
  X.forEach(s => remises.push(longueurs(s, etat.figures[s.id], garde)));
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
  $('#recommencer').addEventListener('click', () => { const figures = etat.figures; etat = {figures}; $$('.question').forEach(q => ouvre(q, false)); F.forEach(f => f.efface()); $('#film').pause(); remises.forEach(f => f()); progression(); scrollTo(0, 0); });
  progression();
};
})();
