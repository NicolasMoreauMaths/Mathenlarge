/* ══════════ LA LIGNE ZÉRO ══════════
   Feuilles 5eme_ch6_exercice1, 2 et 3 (nombres relatifs partie 1, 5ème). Mode d'emploi : LISEZMOI.md
   La gare centrale est à 0. Un nombre trouvé est l'arrêt où le tram s'arrête : négatif à gauche, positif à droite.
   Dans le plan, le tram part toujours de O : d'abord l'abscisse (à l'horizontale), puis l'ordonnée (à la verticale).
   Boutons, indices, corrections et mémoire : ../station-polaire/station.js */
(() => {
const $ = s => document.querySelector(s), plan = $('.plan'), zone = plan || $('.bande'), ARRETS = $('.arrets'), TRAITS = $('.trajets');
const ecrit = v => signe(Math.round(v*100)/100).replace('.', ','), cache = () => calme || document.body.classList.contains('sans-visuels');
const lis = q => q.dataset.arrets.split(' ').map((a, i) => ({v: a.split(',').map(Number), nom: (q.dataset.noms || '').split(' ')[i] || '', mot: (q.dataset.mots || '').split('|')[i] || a.split(',').map(x => plan ? ecrit(+x).replace('+', '') : ecrit(+x)).join(' ; ')}));
let image = 0, minuterie = 0, suite = [], X = 0, Y = 0;
const arrete = () => { cancelAnimationFrame(image); clearTimeout(minuterie); };
const plus = (e, c, t) => { const i = document.createElement('i'); i.className = c; i.innerHTML = t || ''; e.append(i); return i; };

/* ── place du tram ── (sur téléphone, la fenêtre suit le tram sans sortir du plan) */
const borne = (v, large) => { const l = $('.ville').offsetWidth || 1, m = Math.max(0, (l-large)/2/l*11); return Math.max(-m, Math.min(m, v)); };
function pose(x, y = 0){
  X = x; Y = y;
  if(plan){ for(const [k, v] of [['--px', x], ['--py', y], ['--vx', borne(x, plan.clientWidth)], ['--vy', borne(y, plan.clientHeight)]]) plan.style.setProperty(k, v.toFixed(3)); return; }
  zone.style.setProperty('--x', x.toFixed(4));
}
function va(x, y, ms, fini){
  const ligne = plan && plus(TRAITS, y===Y ? 'h' : 'v');
  const x0 = X, y0 = Y, t0 = performance.now();
  if(plan && (x!==x0 || y!==y0)) plan.style.setProperty('--tour', y!==y0 ? '90deg' : '0deg');
  const k = t => { const f = Math.min(1, Math.max(0, (t-t0)/ms)), g = f<.5 ? 2*f*f : 1-2*(1-f)**2; pose(x0+(x-x0)*g, y0+(y-y0)*g); if(ligne) trait(ligne, x0, y0, X, Y); f<1 ? image = requestAnimationFrame(k) : fini(); };
  image = requestAnimationFrame(k);
}
/* ── les graduations : data-pas (valeur d'une graduation écrite), data-sub (nombre de petits intervalles) ── */
let echelle = '';
function gradue(q){
  if(plan) return 1;
  const p = +(q?.dataset.pas || 1), s = +(q?.dataset.sub || 1), cle = p+'/'+s, N = p===10 ? 5 : 13; if(cle===echelle) return p; echelle = cle;
  const g = $('.graduations'); g.replaceChildren();
  for(let k = -N*s; k<=N*s; k++){ const e = k%s===0, i = plus(g, e ? k ? 'g' : 'g z' : '', e ? `<b>${signe(k/s*p).replace('+', '')}</b>` : ''); i.style.setProperty('--g', k/s); }
  return p;
}
function marque(a, p){
  const i = plus(ARRETS, 'arret'+(plan ? '' : a.v[0]<0 ? ' neg' : a.v[0]>0 ? ' pos' : ''), `<b>${plan ? a.nom || a.mot : (a.nom ? a.nom+' : ' : '')+a.mot}</b>`);
  if(plan){ i.style.setProperty('--ax', a.v[0]); i.style.setProperty('--ay', a.v[1]); return; }
  const g = a.v[0]/p, large = parseFloat(getComputedStyle(zone).getPropertyValue('--pas')) || 100, pris = [...ARRETS.children].slice(0, -1).filter(o => Math.abs(o._g-g)*large<(a.nom.length>2 ? 110 : 74)).map(o => o._n);
  let n = 0; while(pris.includes(n) && n<2) n++; i._g = g; i._n = n; i.style.setProperty('--g', g); i.style.setProperty('--n', n);
}
/* le trajet se dessine pendant que le tram avance : en bleu à l'horizontale, en rouge à la verticale */
function trait(i, x0, y0, x1, y1){
  const c = v => v*100/11, h = i.className==='h'; i.style.left = 50+c(Math.min(x0, x1))+'%'; i.style.top = 50-c(Math.max(y0, y1))+'%'; i.style[h ? 'width' : 'height'] = Math.abs(c(h ? x1-x0 : y1-y0))+'%';
}
function boucle(L){ L.forEach((a, k) => { const b = L[(k+1)%L.length], dx = b.v[0]-a.v[0], dy = b.v[1]-a.v[1], i = plus(TRAITS, 'b'); i.style.left = 50+a.v[0]*100/11+'%'; i.style.top = 50-a.v[1]*100/11+'%'; i.style.width = Math.hypot(dx, dy)*100/11+'%'; i.style.transform = `rotate(${-Math.atan2(dy, dx)}rad)`; }); }
const vide = () => { ARRETS.replaceChildren(); TRAITS?.replaceChildren(); };

/* l'état final d'une question, sans animation */
function montre(q){ arrete(); vide(); const p = gradue(q); if(!q){ pose(0); return; } const L = lis(q), d = L.at(-1).v; L.forEach(a => marque(a, p)); if(q.dataset.boucle) boucle(L); pose(plan ? d[0] : d[0]/p, d[1]); }
/* le tram part de la gare et va à chaque arrêt, l'un après l'autre */
function joue(q, vite = 1, fini = () => {}){
  if(cache()){ montre(q); return; }
  arrete(); vide(); const p = gradue(q), L = lis(q), dure = d => (350+Math.min(900, Math.abs(d)*(plan ? 130 : 170)))*vite, pause = f => minuterie = setTimeout(f, 420*vite); pose(0);
  let k = -1;
  const suivant = () => {
    if(++k>=L.length){ if(q.dataset.boucle) boucle(L); fini(); return; }
    const a = L[k], fait = () => { marque(a, p); pause(suivant); };
    if(!plan){ const g = a.v[0]/p; va(g, 0, dure(g-X), fait); return; }
    const [x, y] = a.v; TRAITS.replaceChildren(); pose(0);
    const monte = () => { y ? va(x, y, dure(y), fait) : fait(); };
    x ? va(x, 0, dure(x), monte) : monte();
  };
  pause(suivant);
}
const et = L => L.length<2 ? L[0] : L.slice(0, -1).join(', ')+' et '+L.at(-1);
function raconte(q){
  const L = lis(q);
  if(plan && L.length===1){ const [x, y] = L[0].v, n = v => String(Math.abs(v)).replace('.', ','), T = []; if(x) T.push(`${n(x)} vers la ${x<0 ? 'gauche' : 'droite'}`); if(y) T.push(`${n(y)} vers le ${y<0 ? 'bas' : 'haut'}`); return `Le tram part de la gare O et avance de ${T.join(', puis de ')}.`; }
  if(plan) return `Le tram part de O et va à chaque point : d'abord à gauche ou à droite, puis en haut ou en bas.`;
  return `Le tram part de la gare centrale, à 0. ${L.length>1 ? 'Ses arrêts' : 'Son arrêt'} : ${et(L.map(a => (a.nom ? a.nom+' à ' : '')+a.mot))}.`;
}
if(plan) for(let v = -5; v<=5; v++) if(v) for(const c of ['', 'v']){ const b = document.createElement('b'); b.className = c; b.textContent = signe(v).replace('+', ''); b.style.setProperty('--u', v); $('.graduations').append(b); }
const Q = Station({
  cle: document.body.dataset.cle, mot: raconte,
  gagne: (q, garde) => { suite = []; garde.dernier = q.id; joue(q); },
  perd: (q, garde) => { if(garde.dernier===q.id){ garde.dernier = ''; suite = []; montre(); } },
  depart: (ok, garde) => { suite = []; montre(ok.find(q => q.id===garde.dernier)); },
  fin: {titre: 'Tous les arrêts sont trouvés !', texte: plan ? 'Tu sais te repérer dans le plan. Revois tous les trajets du tram dans la ville.' : 'Tu sais te repérer sur une droite graduée. Revois tous les trajets du tram, à la suite.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à revoir. Refais-${n>1 ? 'les' : 'la'} dans ton cahier, puis choisis « J'ai réussi ».`
});
$('#film').addEventListener('click', () => { scrollTo(0, 0); suite = [...Q]; const k = () => { const q = suite.shift(); if(q) joue(q, .4, k); }; k(); });
})();
