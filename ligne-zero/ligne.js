/* ══════════ LA LIGNE ZÉRO ══════════
   Feuilles 5eme_ch6_exercice1, 2 et 3 (nombres relatifs partie 1, 5ème). Mode d'emploi : LISEZMOI.md
   La ligne de tram est la droite graduée de l'exercice : une seule droite, qui se transforme quand on arrive à l'exercice suivant.
   La gare centrale est à 0. Chaque nombre trouvé est un arrêt du tram. Dans la fiche 3, le plan de la ville est le repère :
   le tram fait le geste de l'élève avec ses pointillés (voir data-geste dans LISEZMOI.md).
   Boutons, indices, corrections et mémoire : ../station-polaire/station.js */
(() => {
const $ = s => document.querySelector(s), EXOS = [...document.querySelectorAll('.carte')], plan = $('.plan'), zone = plan || $('.bande');
document.body.classList.add('vivant');
const ecrit = v => signe(Math.round(v*100)/100).replace('.', ','), sansPlus = v => ecrit(v).replace('+', '');
const cache = () => calme || document.body.classList.contains('sans-visuels');
const cree = (e, c, t, v) => { const i = document.createElement(t ? 'i' : 'div'); i.className = c; if(typeof t==='string') i.innerHTML = t; for(const k in v) i.style.setProperty(k, v[k]); e.append(i); return i; };
const lis = q => q.dataset.arrets.split(' ').map((a, i) => { const v = a.split(',').map(Number); return {v, nom: (q.dataset.noms || '').split(' ')[i] || '', mot: (q.dataset.mots || '').split('|')[i] || v.map(plan ? sansPlus : ecrit).join(' ; ')}; });
const donnes = ex => (ex?.dataset.points || '').split(' ').filter(Boolean).map(t => { const [nom, v] = t.split(':'); return {nom, v: v.split(',').map(Number)}; });   // les points déjà placés dans l'énoncé
const meme = (p, a) => p._v.every((x, i) => Math.abs(x-a.v[i])<1e-3);
let image = 0, glisse = 0, minuterie = 0, suite = [], ici = null, garde0 = {};
const arrete = () => { cancelAnimationFrame(image); clearTimeout(minuterie); };
const anime = (ms, pas, fini, stocke) => { const t0 = performance.now(), k = t => { const f = Math.min(1, Math.max(0, (t-t0)/ms)); pas(f<.5 ? 2*f*f : 1-2*(1-f)**2); f<1 ? stocke(requestAnimationFrame(k)) : fini?.(); }; stocke(requestAnimationFrame(k)); };

/* ══ LA DROITE ══  data-droite="début fin grandes petites" : les deux bouts, puis l'écart entre deux nombres écrits et entre deux graduations */
function Droite(el){
  const q = s => el.querySelector(s), tram = q('.tram'), arrets = q('.arrets'), grad = q('.graduations'); let A = -6.5, B = 6.5, X = 0;
  const bouts = (a, b) => { A = a; B = b; el.style.setProperty('--a', a); el.style.setProperty('--b', b); };
  const pose = x => { X = x; tram.style.setProperty('--v', x); };
  const place = () => {                                          // les étiquettes trop proches montent d'un cran
    const L = [...arrets.children].sort((a, b) => a._v[0]-b._v[0]), large = q('.voie').clientWidth/(B-A), fin = [-1e9, -1e9, -1e9];
    for(const p of L){ const x = p._v[0]*large, w = p.firstChild.offsetWidth/2+2; let n = fin.findIndex(f => f<=x-w); if(n<0) n = 2; fin[n] = x+w; p.style.setProperty('--n', Math.min(n, 1)); }
  };
  return {
    pose, vide: () => arrets.replaceChildren(), points: () => [...arrets.children],
    regle(ex, doux){
      const [a, b, g, p] = ex.dataset.droite.split(' ').map(Number), N = ex.dataset.ecrits?.split(' ').map(Number), m = (b-a)*.02, de = [A, B], vers = [a-m, b+m];
      grad.replaceChildren(); const d = Math.round(1/p*1e4)/1e4;
      for(let k = Math.ceil(a/p-1e-6); k<=b/p+1e-6; k++){ const v = k*p, e = Math.abs(v/g-Math.round(v/g))<1e-6 && (!N || N.includes(Math.round(v))); cree(grad, e ? k ? 'g' : 'g z' : '', e ? `<b>${sansPlus(v)}</b>` : true, {'--v': v}); }
      cancelAnimationFrame(glisse); if(!doux){ bouts(...vers); place(); return; }
      grad.classList.remove('neuf'); void grad.offsetWidth; grad.classList.add('neuf');
      anime(650, f => bouts(de[0]+(vers[0]-de[0])*f, de[1]+(vers[1]-de[1])*f), place, i => glisse = i);
    },
    arret(a, vu){ let p = [...arrets.children].find(p => meme(p, a)); if(!p){ p = cree(arrets, 'arret '+(a.v[0]<0 ? 'neg' : a.v[0]>0 ? 'pos' : ''), `<b>${a.nom || a.mot}</b>`, {'--v': a.v[0]}); p._v = a.v; } p.classList.toggle('vu', !!vu); place(); },
    retour: () => {}, boucle(){},
    va(a, vite, fini){ const de = X, d = a.v[0]-de; anime((350+900*Math.min(1, Math.abs(d)/(B-A)*1.6))*vite, f => pose(de+d*f), fini, i => image = i); },
    place
  };
}

/* ══ LE PLAN ══  data-plan="n petites" : de −n à n, et l'écart entre deux lignes */
function Plan(el){
  const q = s => el.querySelector(s), tram = q('.tram'), arrets = q('.arrets'), traits = q('.trajets'); let E = 5.5, X = 0, Y = 0;
  const bord = e => { E = e; el.style.setProperty('--e', e); };
  const pose = (x, y = 0) => { X = x; Y = y; tram.style.setProperty('--x', x); tram.style.setProperty('--y', y); };
  const trait = (i, x0, y0, x1, y1) => { const c = v => v/E*50, h = i.classList.contains('h'); i.style.left = 50+c(Math.min(x0, x1))+'%'; i.style.top = 50-c(Math.max(y0, y1))+'%'; i.style[h ? 'width' : 'height'] = Math.abs(c(h ? x1-x0 : y1-y0))+'%'; };
  const nombre = (a, k) => { const i = cree(traits, 'nb '+(k ? 'nv' : 'nh'), `<b>${(a.mot.split(' ; ')[k] || '').replace('+', '')}</b>`, {[k ? '--y' : '--x']: a.v[k]}); return i; };
  const jambe = (x, y, vite, fini, style = '') => { const x0 = X, y0 = Y, l = cree(traits, (y===y0 ? 'h' : 'v')+style, true); tram.style.setProperty('--tour', y===y0 ? '0deg' : '90deg'); anime((350+900*Math.min(1, Math.abs(x-x0+y-y0)/E))*vite, f => { pose(x0+(x-x0)*f, y0+(y-y0)*f); trait(l, x0, y0, X, Y); }, fini, i => image = i); };
  return {
    pose, vide: () => { arrets.replaceChildren(); traits.replaceChildren(); }, points: () => [...arrets.children],
    regle(ex, doux){
      const [n, p] = ex.dataset.plan.split(' ').map(Number), L = q('.lignes'), G = q('.graduations'), de = E, vers = n+(n>3 ? .5 : .3); L.replaceChildren(); G.replaceChildren();
      for(let k = -n/p; k<=n/p; k++){ const v = k*p, c = k ? Number.isInteger(v) ? '' : ' demi' : ' ax'; cree(L, 'lv'+c, true, {'--x': v}); cree(L, 'lh'+c, true, {'--y': v}); if(k && Number.isInteger(v)) for(const c of ['', 'v']){ const b = document.createElement('b'); b.className = c; b.textContent = sansPlus(v); b.style.setProperty(c ? '--y' : '--x', v); G.append(b); } }
      const o = document.createElement('b'); o.className = 'o'; o.textContent = 'O'; G.append(o);
      cancelAnimationFrame(glisse); if(!doux || de===vers) bord(vers); else anime(650, f => bord(de+(vers-de)*f), null, i => glisse = i);
    },
    arret(a, vu){ let p = [...arrets.children].find(p => meme(p, a)); if(!p){ p = cree(arrets, 'arret'+(a.v[0]<0 ? ' g' : ''), a.nom ? `<b>${a.nom}</b>` : true, {'--x': a.v[0], '--y': a.v[1]}); p._v = a.v; } p.classList.toggle('vu', !!vu); },
    /* les pointillés du point vers les deux axes, et le nombre lu sur chaque axe */
    projette(a){ const [x, y] = a.v; traits.replaceChildren(); if(y) trait(cree(traits, 'v p', true), x, 0, x, y); if(x) trait(cree(traits, 'h p', true), 0, y, x, y); nombre(a, 0); nombre(a, 1); },
    lire(a, vite, fini){
      const [x, y] = a.v; traits.replaceChildren(); pose(x, y); tram.style.setProperty('--tour', '90deg');
      const ordonnee = () => { nombre(a, 1); fini(); }, vers = () => x ? jambe(0, y, vite, ordonnee, ' p') : ordonnee();
      const revient = () => { nombre(a, 0); minuterie = setTimeout(() => y ? anime(450*vite, f => pose(x, y*f), () => minuterie = setTimeout(vers, 200*vite), i => image = i) : vers(), 450*vite); };
      minuterie = setTimeout(() => y ? jambe(x, 0, vite, revient, ' p') : revient(), 450*vite);
    },
    placer(a, vite, fini){
      const [x, y] = a.v; traits.replaceChildren(); pose(x, 0); tram.style.setProperty('--tour', '90deg'); nombre(a, 0);
      const croise = () => { nombre(a, 1); if(!x) return fini(); const l = cree(traits, 'h p', true); anime(700*vite, f => trait(l, 0, y, x*f, y), fini, i => image = i); };
      minuterie = setTimeout(() => y ? jambe(x, y, vite, croise, ' p') : croise(), 450*vite);
    },
    retour(){ traits.replaceChildren(); pose(0); },
    va(a, vite, fini){ const [x, y] = a.v, monte = () => y ? jambe(x, y, vite, fini) : fini(); x ? jambe(x, 0, vite, monte) : monte(); },
    boucle(L){ traits.replaceChildren(); L.forEach((a, k) => { const b = L[(k+1)%L.length], dx = b.v[0]-a.v[0], dy = b.v[1]-a.v[1], c = v => v/E*50, i = cree(traits, 'b', true); i.style.left = 50+c(a.v[0])+'%'; i.style.top = 50-c(a.v[1])+'%'; i.style.width = c(Math.hypot(dx, dy))+'%'; i.style.transform = `rotate(${-Math.atan2(dy, dx)}rad)`; }); },
    place(){}
  };
}
/* sur téléphone, le repère de l'énoncé est dans l'exercice, et le trajet du tram se joue sous la question réussie */
if(plan) document.querySelectorAll('.fig').forEach(f => { const c = plan.cloneNode(true), ex = f.closest('.carte'); c.classList.add('fixe'); c.querySelector('.tram').remove(); c.querySelector('.ville').append(Object.assign(document.createElement('span'), {className: 'tram', hidden: true})); f.after(c); const P = Plan(c); P.regle(ex); donnes(ex).forEach(a => P.arret(a)); });
const maison = document.createComment('plan'); zone.before(maison);
const petit = () => plan && matchMedia('(max-width:860px) and (min-height:501px),(max-width:600px)').matches;
const installe = q => { if(q && petit()) (q.querySelector('.piece') || q.querySelector('.correction')).after(zone); else if(maison.nextSibling!==zone) maison.after(zone); };

const V = plan ? Plan(plan) : Droite(zone);
const exoDe = q => q.closest('.carte'), derniere = ex => { const id = garde0.par?.[ex.id]; return id && Q.find(q => q.id===id && q.classList.contains('ok')); };
/* la droite (ou le plan) prend la forme de l'exercice, avec les points de l'énoncé et la dernière réponse trouvée */
function passe(ex, doux){ ici = ex; titre.textContent = 'Exercice '+ex.id.slice(2); arrete(); V.vide(); V.regle(ex, doux && !cache()); donnes(ex).forEach(a => V.arret(a)); V.pose(0); }
function montre(ex, doux){ passe(ex, doux); const q = derniere(ex); if(!q) return; const L = lis(q); L.forEach(a => V.arret(a, true)); if(q.dataset.boucle) V.boucle(L); else if(plan && q.dataset.geste) V.projette(L.at(-1)); V.pose(...L.at(-1).v); }
function joue(q, vite = 1, fini = () => {}){
  const ex = exoDe(q); if(cache()){ montre(ex); return; }
  passe(ex, ici!==ex); const L = lis(q), pause = (f, ms = 380) => minuterie = setTimeout(f, ms*vite); let k = -1;
  const suivant = () => { if(++k>=L.length){ if(q.dataset.boucle) V.boucle(L); fini(); return; } const g = q.dataset.geste || 'va'; V.retour(); if(g==='lire') V.arret(L[k], true); V[g](L[k], vite, () => { V.arret(L[k], true); pause(suivant, g==='va' ? 380 : 650); }); };
  pause(suivant, 750);
}
const et = L => L.length<2 ? L[0] : L.slice(0, -1).join(', ')+' et '+L.at(-1);
function raconte(q){
  const L = lis(q);
  if(q.dataset.geste==='placer') return 'Les pointillés partent du nombre de chaque axe. Ils se croisent sur le point.';
  if(q.dataset.geste==='lire') return L.length>1 ? 'Depuis chaque point, le tram va tout droit jusqu\'à l\'axe horizontal, puis jusqu\'à l\'axe vertical. Il lit les deux nombres.' : `Depuis ${L[0].nom}, le tram va jusqu'aux deux axes. Il lit ${sansPlus(L[0].v[0])} sur l'axe horizontal et ${sansPlus(L[0].v[1])} sur l'axe vertical.`;
  if(plan && L.length===1){ const [x, y] = L[0].v, n = v => String(Math.abs(v)).replace('.', ','), T = []; if(x) T.push(`${n(x)} vers la ${x<0 ? 'gauche' : 'droite'}`); if(y) T.push(`${n(y)} vers le ${y<0 ? 'bas' : 'haut'}`); return `Le tram part de la gare O et avance de ${T.join(', puis de ')}.`; }
  return `Le tram part de la gare, à 0. ${L.length>1 ? 'Ses arrêts' : 'Son arrêt'} : ${et(L.map(a => (a.nom ? a.nom+' à ' : '')+a.mot))}.`;
}
/* l'exercice que l'élève est en train de lire */
let choisi = null, hauteur = 0;                                   // l'exercice touché par l'élève reste affiché tant qu'il ne fait pas défiler plus loin
const lu = () => {
  if(choisi && Math.abs(scrollY-hauteur)<160) return choisi; choisi = null;
  const haut = plan ? 70 : zone.getBoundingClientRect().bottom, reste = document.documentElement.scrollHeight-innerHeight-scrollY, fin = Math.max(0, 1-reste/(innerHeight*.6));   // en bas de page, les derniers exercices n'arrivent jamais en haut
  const y = haut+(innerHeight-haut)*(.22+.6*fin); return EXOS.filter(e => e.getBoundingClientRect().top<y).at(-1) || EXOS[0];
};
EXOS.forEach(e => ['pointerdown', 'focusin'].forEach(t => e.addEventListener(t, () => { choisi = e; hauteur = scrollY; if(e!==ici && !suite.length && !petit()) montre(e, true); })));
const titre = document.createElement('span'); titre.className = 'quel'; zone.append(titre);
const garde1 = g => { garde0 = g; g.par = g.par || {}; };
const Q = [...document.querySelectorAll('.question')];
Station({
  cle: document.body.dataset.cle, mot: raconte,
  gagne: (q, g) => { garde1(g); suite = []; g.par[exoDe(q).id] = q.id; installe(q); joue(q); },
  perd: (q, g) => { garde1(g); suite = []; installe(); montre(exoDe(q)); },
  depart: (ok, g) => { garde1(g); suite = []; installe(); montre(lu()); },
  fin: {titre: 'Tous les arrêts sont trouvés !', texte: plan ? 'Tu sais te repérer dans le plan. Revois tous les trajets du tram dans la ville.' : 'Tu sais te repérer sur une droite graduée. Revois tous les trajets du tram, à la suite.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à revoir. Refais-${n>1 ? 'les' : 'la'} dans ton cahier, puis choisis « J'ai réussi ».`
});
let attend = 0;
addEventListener('scroll', () => { if(attend || suite.length || petit()) return; attend = setTimeout(() => { attend = 0; const ex = lu(); if(ex!==ici && !suite.length) montre(ex, true); }, 90); }, {passive: true});
addEventListener('resize', () => { V.place(); if(plan && !petit() && zone.closest('.question')) installe(); });
$('#film').addEventListener('click', () => { suite = [...Q]; if(petit()) installe(Q.at(-1)); const k = () => { const q = suite[0]; if(q) joue(q, .45, () => { suite.shift(); k(); }); }; k(); });
})();
