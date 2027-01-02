/* jeu.js — Suivez la flèche ! : l'accueil, la pose des panneaux, le départ des animaux et les messages. */
import { MONDES, plan } from './niveaux.js';
import { lire, neuf, battre, bilan, posable, cle, DIRS } from './moteur.js';
import { creerScene, TEINTES } from './scene.js';
import { Son } from './son.js';
import { ICONES } from '../guide-robot/icones.js';

const fine = t => t.replace(/ ([!?:;])/g, '\u00a0$1');
const $ = (s, o = document) => o.querySelector(s), ic = n => `<span class="ico">${IC[n] || ICONES[n]}</span>`;
const IC = {
  etoile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2c.5 0 1 .3 1.200.8l2.300 4.900 5.300.7c1.100.1 1.500 1.500.7 2.200l-3.900 3.700 1 5.300c.2 1.100-.9 1.900-1.900 1.400L12 18.600l-4.700 2.600c-1 .5-2.100-.3-1.900-1.400l1-5.300-3.900-3.700c-.8-.7-.4-2.100.7-2.200l5.300-.7 2.300-4.900c.2-.5.7-.8 1.200-.8z"/></svg>',
  coeur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-8.500-5.200-9.800-10.400C1.200 6.600 3.800 3.500 7.200 3.500c2 0 3.700 1 4.800 2.700 1.100-1.700 2.800-2.700 4.800-2.700 3.400 0 6 3.100 5 7.100C20.500 15.800 12 21 12 21z"/></svg>',
  refaire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.600-5.900M4 3.500v4.300h4.300"/></svg>',
};
const CLE = 'mathenlarge_suivez_la_fleche', NOMS = { chick: 'Poussin', pig: 'Cochon', cow: 'Vache', dog: 'Chien', cat: 'Chat', bunny: 'Lapin', monkey: 'Singe', elephant: 'Éléphant', giraffe: 'Girafe', parrot: 'Perroquet', hog: 'Sanglier', caterpillar: 'Chenille', fish: 'Poisson', lion: 'Lion', tiger: 'Tigre' };
const PRIX = { chick: 0, pig: 0, cow: 0, dog: 5, cat: 10, bunny: 16, monkey: 22, elephant: 28, giraffe: 35, parrot: 42, hog: 49, caterpillar: 56, fish: 64, lion: 72, tiger: 80 };
const LE = { chick: 'le poussin', pig: 'le cochon', elephant: 'l\'éléphant', x: 'l\'animal' };
let sv = { e: {}, bete: 'chick', vu: {}, muet: false, vite: false };
try { sv = { ...sv, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch (e) { /* départ à neuf */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(sv)); } catch (e) { /* navigation privée */ } };
const TOUS = MONDES.flatMap((M, i) => M.niveaux.map(n => ({ ...n, monde: i }))), total = () => Object.values(sv.e).reduce((a, n) => a + n, 0);
const ouvert = i => i <= TOUS.filter(n => sv.e[n.id]).length + 1 && (i === 0 || i === 1 || !!sv.e[TOUS[i - 1].id] || !!sv.e[TOUS[i - 2].id]); // on peut garder un niveau difficile pour plus tard, pas davantage

/* Chaque nouveauté est présentée une fois, avec son image. */
const FICHES = {
  file: ['', 'Un panneau, toute la file', 'Une flèche reste par terre : tous ceux qui marchent dessus lui obéissent.'],
  deviner: ['', 'À toi de prévoir', 'Cette fois, tu ne poses rien. Trouve la maison d\'arrivée trois fois de suite. Une erreur, et le compteur repart à zéro.'],
  cogne: ['', 'Boum !', 'Un animal marche toujours tout droit. S\'il se cogne, il fait demi-tour.'],
  reparer: ['', 'Le farceur est passé', 'Un seul panneau est tourné du mauvais côté. Touche-le pour le tourner. Les autres sont bons : tu ne peux en changer qu\'un.'],
  direct: ['', 'En direct !', 'Glisse ton doigt sur une case : la flèche part dans ce sens. Trois flèches au plus : à la quatrième, la plus vieille disparaît.'],
  saut: [{ t: 'saut' }, 'Le trampoline', 'Il fait sauter par-dessus la case suivante. On retombe deux cases plus loin.'],
  baignade: ['@elephant', 'Jour de baignade', 'Aujourd\'hui, les éléphants ont droit à l\'eau. Les poussins, eux, ne savent pas nager.'],
  tri: ['', 'Aiguilleur', 'La flèche est vissée au sol : tu peux seulement la retourner. Regarde bien qui arrive.'],
  couleur: [{ t: 'couleur', e: 'chick' }, 'La flèche de couleur', 'Elle ne parle qu\'à un seul animal. Les autres marchent dessus comme si elle n\'existait pas.'],
  tigre: ['@tiger', 'Attention, tigre', 'Un tigre s\'est glissé dans la file. Il a sa tanière orange. Il ne doit pas entrer chez les autres !'],
  bascule: [{ t: 'bascule' }, 'La flèche qui bascule', 'Chaque fois qu\'un animal passe, elle se retourne. Un par ici, le suivant par là.'],
  lits: ['', 'Plus de place !', 'Une maison pleine ne laisse plus entrer personne.'],
  bouton: [{ t: 'bouton' }, 'Le bouton et la barrière', 'La barrière affiche combien de fois il faut encore marcher sur le bouton. À zéro, elle disparaît.'],
};
const RATES = {
  eau: n => [n > 1 ? `Plouf ! ${n} à l'eau` : 'Plouf !', 'Le rond rouge montre leur dernière case avant l\'eau.'],
  boucle: () => ['Ils tournent en rond !', 'À cette allure, ils y sont encore demain.'],
  interdit: () => ['Le tigre est dans le salon !', 'Tout le monde est sorti par la fenêtre.'],
  ordre: n => [`Trop tôt !`, 'Le cochon est arrivé avant le poussin. Fais-lui perdre du temps.'],
  baignade: () => ['Un éléphant dans le salon !', 'Il voulait nager. Le canapé n\'a pas tenu.'],
};

document.body.insertAdjacentHTML('afterbegin', `
<div id="accueil">
  <header class="hero"><a class="rond" href="index.html" aria-label="Retour à Mathenlarge">${ic('retour')}</a><button class="rond son" aria-label="Son">${ic('son')}</button>
    <div class="titre"><h1><span>Suivez</span> <span>la flèche&nbsp;!</span></h1><button class="go" id="jouer"></button></div><div class="place-toile"></div></header>
  <main><section id="bande"><h2>Ta bande</h2><p>Choisis qui défile. Gagne des étoiles pour en inviter d'autres.</p><div class="bande"></div></section><section id="mondes"></section>
  <p class="merci">Modèles 3D de Kenney. <a href="suivez-la-fleche/licences.txt">Crédits</a></p></main>
</div>
<div id="jeu" hidden>
  <div class="place-toile"></div><div id="etiquettes"></div>
  <div class="haut"><button class="rond" id="quitter" aria-label="Retour aux niveaux">${ic('retour')}</button><div class="consigne"><b></b><span></span></div><div class="coin"><button class="rond son" aria-label="Son">${ic('son')}</button><button class="rond" id="aide" aria-label="Coup de pouce">${ic('indice')}</button></div></div>
  <div class="suivi"></div>
  <div class="bas"><div class="reserve"></div><div class="boutons"><button class="rond" id="vider" aria-label="Enlever le panneau entouré">${ic('jette')}</button><button class="rond" id="vite" aria-label="Accélérer">${ic('vite')}</button><button class="go" id="go"></button></div></div>
  <div id="message" role="status" hidden></div><div id="main" hidden></div>
</div>
<div id="voile" hidden><div class="fiche" role="dialog" aria-modal="true"></div></div><img id="tire" alt="" hidden>`);

const son = new Son(sv.muet), S = await creerScene(), accueil = $('#accueil'), jeu = $('#jeu');
S.surFait = k => son.joue(k); son.pret();
const placer = () => { const a = !jeu.hidden, p = $('.place-toile', a ? jeu : accueil); if (S.toile.parentNode !== p) p.append(S.toile); const b = p.getBoundingClientRect(); const bas = innerHeight <= 480; S.taille(b.width, b.height, bas ? (a ? { haut: 12, bas: 6, gauche: 200, droite: Math.max(66, ...['.reserve', '.boutons'].map(q => $(q).offsetWidth + 18)) } : { haut: 74, bas: 6 }) : a ? { haut: $('.haut').offsetHeight + $('.suivi').offsetHeight + 14, bas: $('.bas').offsetHeight + 12 } : innerWidth > 800 ? { haut: 120, bas: 84 } : { haut: 190, bas: 100 }); if (a) etiqueter(); };
addEventListener('resize', placer); new ResizeObserver(() => jeu.hidden || placer()).observe($('.bas'));

/* ═════ Accueil ═════ */
const RONDE = plan({ plan: ['r...d', '.A R.', 'u...l'], files: [], tuyaux: [] });
let defile = null;
function vitrine() { // la bande tourne sans fin autour de l'îlot
  S.monter(RONDE, 'herbe', 'accueil'); const m = lire(RONDE), s = neuf(m), amis = Object.keys(PRIX).filter(k => PRIX[k] <= total()), L = [sv.bete, ...amis.filter(k => k !== sv.bete)].slice(0, 7);
  const tour = [[0, 0, 1], [0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 2], [1, 4, 2], [2, 4, 3], [2, 3, 3], [2, 2, 3], [2, 1, 3], [2, 0, 0], [1, 0, 0]];
  L.forEach((e, i) => { const [r, c, d] = tour[(12 - i) % 12]; s.betes.push({ id: i, e, r, c, d, sort: 0, etat: 'marche' }); });
  let p = 1; defile = dt => { p += dt / .5; if (p >= 1) { S.finEtape(); p = 0; S.etape(battre(m, s)); } S.avancer(p); };
}
function voirAccueil(ou) {
  N = null; S.choisir(null); jeu.hidden = true; accueil.hidden = false; $('#voile').hidden = true; vitrine(); const suite = TOUS.findIndex((n, i) => !sv.e[n.id] && ouvert(i)), i = suite < 0 ? 0 : suite, neuve = !Object.keys(sv.e).length;
  $('#jouer').innerHTML = ic('lance') + (neuve ? 'Jouer' : suite < 0 ? 'Rejouer' : 'Continuer'); $('#jouer').onclick = () => { son.demarre(); ouvrir(i); };
  const T = total();
  $('.bande').innerHTML = Object.keys(PRIX).map(k => { const a = PRIX[k] <= T; return `<button ${a ? '' : 'disabled'} data-b="${k}" aria-pressed="${sv.bete === k}"><img src="${S.portraits[k]}" alt=""><span>${a ? NOMS[k] : PRIX[k] + ic('etoile')}</span></button>`; }).join('');
  $('#bande p').innerHTML = `<b class="or">${T}${ic('etoile')}</b> Choisis qui défile. Gagne des étoiles pour inviter les autres.`;
  let n0 = 0; $('#mondes').innerHTML = MONDES.map(M => `<div class="monde ${M.sol}"><h2>${M.nom}</h2><div class="pas">${M.niveaux.map((n, j) => { const k = n0++, o = ouvert(k), e = sv.e[n.id] || 0; return `<button data-n="${k}" ${o ? '' : 'disabled'} class="${k === suite ? 'suite' : ''}"><i>${o ? j + 1 : ic('cadenas')}</i><b>${fine(n.titre).replace(/[^\s]+-[^\s]+/g, '<span class="mot">$&</span>')}</b><em aria-label="${e} étoile${e > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(q => `<u class="${q < e ? 'oui' : ''}">${ic('etoile')}</u>`).join('')}</em></button>`; }).join('')}</div></div>`).join('');
  placer(); if (ou) $(`[data-n="${ou}"]`)?.scrollIntoView({ block: 'center' }); else scrollTo(0, 0);
}
accueil.addEventListener('click', e => {
  const n = e.target.closest('[data-n]'), b = e.target.closest('[data-b]'); if (n) { son.demarre(); ouvrir(+n.dataset.n); }
  if (b) { sv.bete = b.dataset.b; garder(); document.querySelectorAll('[data-b]').forEach(q => q.setAttribute('aria-pressed', q === b)); son.cri(sv.bete); vitrine(); placer(); }
});
const majSon = () => document.querySelectorAll('.son').forEach(b => { b.innerHTML = ic(sv.muet ? 'muet' : 'son'); b.setAttribute('aria-label', sv.muet ? 'Remettre le son' : 'Couper le son'); });
document.querySelectorAll('.son').forEach(b => { b.onclick = () => { sv.muet = !sv.muet; garder(); son.couper(sv.muet); majSon(); }; }); majSon();

/* ═════ Un niveau ═════ */
let N = null; // le niveau en cours : { o, n, m, s, poses, mode, etat:'pose'|'court'|'fini' … }
const choisir = k => { N.choisi = k && N.poses[k] ? k : null; S.choisir(N.etat === 'pose' && N.mode === 'poser' ? N.choisi : null); $('#vider').disabled = N.etat !== 'pose' || !N.choisi; };
function indice(oui) { // le coup de pouce prend la place de la consigne : le terrain reste entièrement visible
  N.indice = oui; $('.consigne').classList.toggle('pouce', oui); $('.consigne b').textContent = oui ? 'Coup de pouce' : fine(N.o.titre); $('.consigne span').textContent = fine(oui ? N.o.aide : N.o.texte); $('#aide').setAttribute('aria-pressed', oui); $('#aide').setAttribute('aria-label', oui ? 'Revoir la consigne' : 'Coup de pouce'); placer();
}
const sel = () => N.stock && N.stock[N.outil];
function ouvrir(i) {
  const o = TOUS[i]; defile = null; N = { i, o, mode: o.mode, etat: 'pose', poses: {}, outil: 0, essais: 0, serie: 0, fautes: 0, p: 1 }; accueil.hidden = true; jeu.hidden = false; jeu.dataset.mode = o.mode; scrollTo(0, 0);
  $('#aide').hidden = !o.aide; $('#message').hidden = true; $('#main').hidden = true; jeu.dataset.sol = MONDES[o.monde].sol;
  if (N.mode === 'deviner') nouvelleManche(); else {
    N.n = habiller(plan(o)); N.m = S.monter(N.n, MONDES[o.monde].sol, o.id); N.s = neuf(N.m);
    if (N.mode === 'poser') N.stock = o.stock.map(q => ({ ...q, reste: q.n }));
    if (N.mode === 'reparer') { N.depart = o.depart; for (const k in o.depart) { N.poses[k] = { ...o.depart[k] }; S.poserPanneau(k, N.poses[k]); } }
    if (N.mode === 'direct') preparerDirect();
  }
  reserve(); majSuivi(); indice(false);
  const f = o.neuf && !sv.vu[o.neuf] && FICHES[o.neuf]; if (f) fiche(f, o.neuf); else apresFiche();
}
const habiller = n => { n.tuyaux.forEach(t => { t.file = t.file.map(e => e === 'x' ? sv.bete : e); }); if (n.ordre) n.ordre = n.ordre.map(e => e === 'x' ? sv.bete : e); return n; };
function fiche([img, titre, texte], k) {
  const src = typeof img === 'object' ? S.vignette(img) : img[0] === '@' ? S.portraits[img.slice(1)] : S.portraits[sv.bete];
  $('#voile').hidden = false; $('.fiche').innerHTML = `<img src="${src}" alt=""><h2>${titre}</h2><p>${texte}</p><button class="go">${ic('ok')}Compris</button>`; $('.fiche button').focus();
  $('.fiche button').onclick = () => { $('#voile').hidden = true; sv.vu[k] = 1; garder(); son.demarre(); son.joue('clic'); apresFiche(); };
}
function apresFiche() { if (!N) return; N.pret = true; if (N.o.main) montrerMain(); if (N.mode === 'direct') decompte(); }
function montrerMain() { // le tout premier geste, montré une fois
  const M = $('#main'), [r, c] = N.o.main; if (Object.keys(N.poses).length || sv.e[N.o.id]) return; const a = $('.reserve button').getBoundingClientRect(), [x, y] = S.versEcran(r, c); M.innerHTML = `<img src="${S.vignette({ t: 'fleche' })}" alt="">`; M.style.cssText = `--x0:${a.left + a.width / 2}px;--y0:${a.top + a.height / 2}px;--x1:${x}px;--y1:${y}px`; M.hidden = false;
}

/* étiquettes au-dessus des tuyaux, des maisons et des barrières */
function etiqueter() {
  const E = $('#etiquettes'); if (!N || !N.m) { E.innerHTML = ''; return; } const t = [], m = N.m, pose = (r, c, y, h, cl) => { const [a, b] = S.versEcran(r, c, y); t.push(`<div class="${cl}" data-r="${r}" data-c="${c}" style="left:${Math.min(Math.max(a, 46), innerWidth - 46)}px;top:${b}px">${h}</div>`); };
  if (N.etat === 'pose' && N.mode !== 'direct') m.tuyaux.forEach(q => { const f = q.file, pareil = f.every(e => e === f[0]), suivi = N.n.suivi; pose(q.r, q.c, .75, pareil ? `<img src="${S.portraits[f[0]]}" alt="">${f.length > 1 ? `<b>× ${f.length}</b>` : ''}` : (f.length > 6 ? f.slice(0, 4) : f).map((e, i) => `<img class="${i === suivi && f.length > 1 ? 'lui' : ''}" src="${S.portraits[e]}" alt="${NOMS[e]}">`).join('') + (f.length > 6 ? `<b>× ${f.length}</b>` : ''), 'file'); });
  for (const k in m.maisons) { const h = m.maisons[k]; if (h.n) pose(h.r, h.c, 1.2, `${[...Array(h.n)].map((_, i) => `<i class="${i < (N.s.dedans[k] || 0) ? 'pris' : ''}"></i>`).join('')}`, 'lits'); }
  for (const k in m.barrieres) { const b = m.barrieres[k], r = b.n - N.s.appuis; if (r > 0) pose(b.r + .38, b.c, 0, r, 'compte'); }
  E.innerHTML = t.join('');
  const touche = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom; };
  E.querySelectorAll('.file').forEach(q => {
    const l = q.offsetWidth / 2 + 6, g = innerHeight <= 480 ? 198 : 0; q.style.left = Math.min(Math.max(parseFloat(q.style.left), l + g), innerWidth - l) + 'px';
    const gene = () => [...E.children].some(z => z !== q && touche(q, z)) || [...Object.keys(m.fixes), ...Object.keys(N.depart || {})].some(k => { const [r, c] = k.split(',').map(Number), b = q.getBoundingClientRect(), [x0, y0] = S.versEcran(r - .4, c - .4), [x1, y1] = S.versEcran(r + .3, c + .4); return b.left < x1 && x0 < b.right && b.top < y1 && y0 < b.bottom; });
    if (gene()) { const haut = q.style.top, [, y] = S.versEcran(+q.dataset.r + .45, +q.dataset.c); q.style.top = y + q.offsetHeight + 'px'; if (gene() || y + q.offsetHeight > innerHeight - 6) q.style.top = haut; } // elle cacherait un panneau ou une barrière : on passe sous le tuyau
  });
}

/* ── la réserve ── */
function reserve() {
  const R = $('.reserve'), g = $('#go'), court = N.etat === 'court'; $('.bas').classList.toggle('efface', N.etat === 'fini'); $('#vider').hidden = N.mode !== 'poser'; choisir(N.choisi); $('#vite').hidden = N.mode === 'direct'; $('#vite').setAttribute('aria-pressed', sv.vite); g.hidden = N.mode === 'deviner' || N.mode === 'direct';
  g.innerHTML = court ? ic('arret') + 'Stop' : ic('lance') + 'C\'est parti !'; g.classList.toggle('stop', court);
  R.hidden = N.mode !== 'poser'; if (!N.stock) return;
  R.innerHTML = N.stock.map((q, i) => `<button data-o="${i}" aria-pressed="${i === N.outil}" ${q.reste && !court ? '' : 'disabled'} aria-label="${{ fleche: 'Flèche', saut: 'Trampoline', bascule: 'Flèche qui bascule', couleur: 'Flèche ' + (NOMS[q.e] || '').toLowerCase() }[q.t]}, il en reste ${q.reste}"><img src="${S.vignette(q)}" alt="" draggable="false"><b>${q.reste}</b></button>`).join('');
}
function majSuivi() {
  const B = $('.suivi'), o = N.o; let h = '';
  if (N.mode === 'deviner') h = [0, 1, 2].map(i => `<u class="${i < N.serie ? 'oui' : ''}">${ic('ok')}</u>`).join('');
  if (N.mode === 'direct') h = `<span class="jauge"><i style="width:${Math.min(100, N.rentres / o.direct.but * 100)}%"></i><b>${N.rentres} / ${o.direct.but}</b></span>` + [0, 1, 2].map(i => `<u class="coeur ${i < N.vies ? 'oui' : ''}">${ic('coeur')}</u>`).join('');
  B.innerHTML = h;
}

/* ── poser, tourner, déplacer, enlever ── */
const neufPanneau = (q, d = 1) => q.t === 'saut' ? { t: 'saut' } : q.t === 'couleur' ? { t: 'couleur', e: q.e, d } : { t: q.t, d };
const dansStock = p => N.stock.find(q => q.t === p.t && q.e === p.e);
function poser(k, p) { $('#main').hidden = true; N.poses[k] = p; const q = dansStock(p); q.reste--; S.poserPanneau(k, p); son.joue('pose'); if (!q.reste) { const a = N.stock.findIndex(z => z.reste); if (a >= 0) N.outil = a; } N.choisi = k; reserve(); }
function oter(k) { const p = N.poses[k]; if (!p) return; delete N.poses[k]; dansStock(p).reste++; N.outil = N.stock.indexOf(dansStock(p)); S.oterPanneau(k); son.joue('jette'); if (N.choisi === k || !N.poses[N.choisi]) N.choisi = Object.keys(N.poses).pop(); reserve(); }
function tourner(k, d) {
  const p = N.poses[k]; if (!p || p.t === 'saut') return;
  if (N.mode === 'reparer') for (const z in N.poses) if (z !== k && N.poses[z].d !== N.depart[z].d) { N.poses[z].d = N.depart[z].d; S.tournerPanneau(z, N.depart[z].d); dire('Un seul à changer', 'L\'autre est revenu comme avant.', 1700); }
  p.d = d ?? (p.d + 1) % 4; S.tournerPanneau(k, p.d); son.joue('tourne'); choisir(k);
}
const T = S.toile; T.style.touchAction = 'none'; let doigt = null;
const libreEn = k => k && posable(N.m, k) && !N.poses[k], sens = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
const tire = (src, e) => { const t = $('#tire'); if (!src) { t.hidden = true; return; } t.src = src; t.hidden = false; t.style.left = e.clientX + 'px'; t.style.top = e.clientY - (e.pointerType === 'mouse' ? 0 : 42) + 'px'; };
const vise = e => S.caseSous(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 42)); // au doigt, le panneau flotte au-dessus : on voit la case
$('.reserve').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-o]'); if (!b || b.disabled || N.etat !== 'pose') return; e.preventDefault(); N.outil = +b.dataset.o; son.joue('prend'); doigt = { neuf: N.stock[N.outil], x: e.clientX, y: e.clientY, id: e.pointerId };
  document.querySelectorAll('[data-o]').forEach((q, i) => q.setAttribute('aria-pressed', i === N.outil));
});
T.addEventListener('pointerdown', e => {
  if (!N || e.button > 0) return; son.demarre(); const k = S.caseSous(e.clientX, e.clientY);
  if (N.mode === 'deviner') { const h = S.maisonSous(e.clientX, e.clientY); if (h && N.etat === 'pose' && N.pret) repondre(h); else caresser(e); return; }
  if (N.mode === 'direct') { if (N.o.direct.aiguille) { if (N.etat === 'court') aiguiller(); } else if (N.etat === 'court' && k && posable(N.m, k)) { doigt = { direct: k, x: e.clientX, y: e.clientY, id: e.pointerId }; } else caresser(e); return; }
  if (N.etat !== 'pose') { caresser(e); return; }
  if (N.poses[k]) doigt = { k, x: e.clientX, y: e.clientY, id: e.pointerId }; else if (N.mode === 'poser' && libreEn(k) && sel()?.reste) doigt = { vide: k, x: e.clientX, y: e.clientY, id: e.pointerId }; else caresser(e);
});
const caresser = e => { const b = S.beteSous(e.clientX, e.clientY); if (b) son.cri(b); };
addEventListener('pointermove', e => {
  if (!N) return; if (!doigt) { if (e.pointerType === 'mouse' && e.target === T && N.etat !== 'fini' && N.mode !== 'deviner') { const k = S.caseSous(e.clientX, e.clientY); N.survol = k; const ok = libreEn(k) && (N.mode === 'direct' ? !N.o.direct.aiguille : N.etat === 'pose' && sel()?.reste); S.survoler(ok || (N.poses[k] && N.etat === 'pose') ? k : null); T.style.cursor = N.poses[k] && N.etat === 'pose' ? 'grab' : ok ? 'pointer' : ''; } return; }
  const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y; if (!doigt.loin && Math.hypot(dx, dy) < 12) return; doigt.loin = true;
  if (doigt.vide || doigt.direct) return;
  if (doigt.k && N.mode === 'reparer') return;
  if (doigt.k && !doigt.leve) { doigt.leve = N.poses[doigt.k]; S.oterPanneau(doigt.k); delete N.poses[doigt.k]; S.choisir(null); $('#vider').classList.add('vise'); }
  const p = doigt.neuf || doigt.leve; tire(S.vignette(p), e); const k = vise(e); S.survoler(k && N.m.sol[k] ? k : null, libreEn(k));
});
addEventListener('pointerup', e => {
  const d = doigt; doigt = null; tire(); $('#vider').classList.remove('vise'); if (!d || !N) return; S.survoler(null); const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (d.direct) { poserDirect(d.direct, d.loin ? sens(dx, dy) : null); return; }
  if (N.etat !== 'pose') return;
  if (d.vide) { if (sel()?.reste) poser(d.vide, neufPanneau(sel(), d.loin ? sens(dx, dy) : 1)); return; }
  if (d.neuf) { if (!d.loin) return; const k = vise(e); if (libreEn(k) && d.neuf.reste) poser(k, neufPanneau(d.neuf)); else son.joue('jette'); return; }
  if (!d.loin) { if (N.poses[d.k].t === 'saut') { son.joue('saute'); choisir(d.k); } else tourner(d.k); return; }
  if (d.leve) { const k = vise(e); if (libreEn(k)) { N.poses[k] = d.leve; S.poserPanneau(k, d.leve); son.joue('pose'); choisir(k); } else { N.poses[d.k] = d.leve; oter(d.k); } } else tourner(d.k, sens(dx, dy));
});
addEventListener('pointercancel', () => { if (doigt?.leve) { N.poses[doigt.k] = doigt.leve; S.poserPanneau(doigt.k, doigt.leve); } choisir(doigt?.k); doigt = null; tire(); $('#vider').classList.remove('vise'); S.survoler(null); });
T.addEventListener('contextmenu', e => { e.preventDefault(); if (!N || N.mode !== 'poser' || N.etat !== 'pose') return; const k = S.caseSous(e.clientX, e.clientY); if (N.poses[k]) oter(k); }); // clic droit : enlever
addEventListener('keydown', e => {
  if (!N || !$('#voile').hidden) return; const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key], k = N.survol;
  if (e.code === 'Space') { e.preventDefault(); if (N.mode === 'direct' && N.o.direct.aiguille) aiguiller(); else if (!$('#go').hidden) $('#go').click(); }
  if (e.key === 'Escape') $('#quitter').click();
  if (d != null && k) { e.preventDefault(); if (N.mode === 'direct') { if (!N.o.direct.aiguille) poserDirect(k, d); } else if (N.etat === 'pose') { if (N.poses[k]) tourner(k, d); else if (N.mode === 'poser' && libreEn(k) && sel()?.reste) poser(k, neufPanneau(sel(), d)); } }
  if ((e.key === 'Delete' || e.key === 'Backspace') && N.mode === 'poser' && N.etat === 'pose') oter(N.poses[k] ? k : N.choisi);
});
$('#quitter').onclick = () => { const i = N.i; son.joue('clic'); voirAccueil(i); };
$('#vider').onclick = () => oter(N.choisi);
$('#vite').onclick = () => { sv.vite = !sv.vite; garder(); $('#vite').setAttribute('aria-pressed', sv.vite); son.joue('clic'); };
$('#aide').onclick = () => { son.joue('clic'); indice(!N.indice); };
$('#go').onclick = () => { if (N.etat === 'court') { revenir(); return; } if (N.etat === 'pose') lacher(); };

/* ── la course ── (les lâchers « pour voir », sans rien poser, ne comptent pas comme des essais) */
function lacher() { $('#main').hidden = true; $('#message').hidden = true; if (N.mode !== 'poser' || Object.keys(N.poses).length) N.essais++; S.rejouer(); N.s = neuf(N.m, N.poses); N.etat = 'court'; N.p = 1; N.sec = {}; son.joue('depart'); reserve(); etiqueter(); }
function revenir() { S.rejouer(); for (const k in N.poses) S.tournerPanneau(k, N.poses[k].d); for (const k in N.m.fixes) S.tournerPanneau(k, N.m.fixes[k].d); N.s = neuf(N.m, N.poses); N.etat = 'pose'; N.fin = null; $('#message').hidden = true; if (N.mode === 'deviner' && N.n) S.poster(N.s.betes[N.n.suivi]); reserve(); etiqueter(); }
S.surImage = dt => {
  dt *= window.__fleche?.turbo || 1; // tests seulement
  if (defile) { defile(dt); return; } if (!N || N.etat !== 'court') return; if (N.gel > 0) { N.gel -= dt; return; } const duree = N.mode === 'direct' ? N.rythme : sv.vite ? .2 : .42; N.p += dt / duree; if (N.p < 1) { S.avancer(N.p); return; }
  S.finEtape(); N.p = 0; if (N.fin) { const f = N.fin; N.fin = null; N.etat = 'fini'; S.avancer(1); finir(f); return; }
  if (N.mode === 'direct') { battreDirect(); if (N.etat !== 'court') return; } const F = battre(N.m, N.s); S.etape(F); S.avancer(0); let mur = false;
  for (const f of F) { if (f.k === 'avance' || f.k === 'saute') { if (f.k === 'saute') son.joue('saute'); if (N.m.sol[f.de.join()]) N.sec[f.b.id] = f.de; } if (f.k === 'cogne') mur = true; if (f.k === 'etoile') son.joue('etoile'); if (f.k === 'bouton') son.joue('bouton'); if (f.k === 'plouf' && !N.n.baignade?.includes(f.b.e)) S.marquer(...N.sec[f.b.id]); }
  if (mur) son.joue('cogne'); son.pas(); if (F.some(f => f.k === 'bouton' || f.k === 'rentre')) etiqueter(); if (N.mode === 'direct') apresDirect(F); else N.fin = bilan(N.n, N.m, N.s);
};
function finir(f) {
  reserve();
  if (N.mode === 'deviner') { jugerDevinette(); return; }
  if (!f.ok) { const [a, b] = RATES[f.cause](f.n); son.joue('rate'); dire(a, b, 0, 'Réessayer'); return; }
  const dore = Object.keys(N.m.etoiles).length, e = N.mode === 'reparer' ? [[true, 'Réparé !'], [N.essais <= 2, 'En deux essais au plus'], [N.essais === 1, 'Du premier coup']]
    : [[true, 'Toute la bande est arrivée'], dore ? [Object.keys(N.s.etoiles).length === dore, 'Étoile dorée ramassée'] : [N.essais <= 5, 'En cinq essais au plus'], [N.essais <= 3, 'En trois essais au plus']];
  gagner(e);
}
function gagner(e) {
  const nb = e.filter(x => x[0]).length, avant = total(), id = N.o.id; sv.e[id] = Math.max(sv.e[id] || 0, nb); garder(); const apres = total(), nouveau = Object.keys(PRIX).filter(k => PRIX[k] > avant && PRIX[k] <= apres), i = N.i; N.etat = 'fini'; S.feter(); son.joue('gagne');
  setTimeout(() => {
    if (!N || N.i !== i || N.etat !== 'fini') return; $('#voile').hidden = false; const suite = i + 1 < TOUS.length;
    $('.fiche').innerHTML = `<div class="trois">${[0, 1, 2].map(q => `<u class="${q < nb ? 'oui' : ''}" style="--i:${q}">${ic('etoile')}</u>`).join('')}</div><h2>${nb === 3 ? 'Parfait !' : 'Bien joué !'}</h2><ul>${e.map(x => `<li class="${x[0] ? 'oui' : ''}">${ic(x[0] ? 'ok' : 'x')}${x[1]}</li>`).join('')}</ul>${nouveau.map(k => `<div class="invite"><img src="${S.portraits[k]}" alt=""><span>Nouveau dans ta bande : ${NOMS[k].toLowerCase()}</span></div>`).join('')}<div class="rang"><button class="second" data-r>${ic('refaire')}Rejouer</button><button class="go" data-s>${suite ? 'Suivant' + ic('suite') : 'Terminer'}</button></div>`;
    [0, 1, 2].slice(0, nb).forEach(q => setTimeout(() => son.joue('etoile'), 250 + q * 220)); $('[data-r]').onclick = () => { $('#voile').hidden = true; ouvrir(i); }; $('[data-s]').onclick = () => { $('#voile').hidden = true; son.joue('clic'); suite ? ouvrir(i + 1) : bouquet(); }; $('[data-s]').focus();
  }, 1900);
}
function bouquet() { voirAccueil(); $('#voile').hidden = false; $('.fiche').innerHTML = `<img src="${S.portraits[sv.bete]}" alt=""><h2>Tout le monde est rentré !</h2><p>Tu as traversé les cinq mondes avec ${total()} étoiles sur ${TOUS.length * 3}. ${total() < 90 ? 'Il en reste à trouver.' : 'Impossible de faire mieux.'}</p><button class="go">${ic('ok')}Super</button>`; $('.fiche button').onclick = () => { $('#voile').hidden = true; }; }
let minuteur;
function dire(a, b, duree, bouton) {
  const M = $('#message'); clearTimeout(minuteur); M.hidden = false; M.innerHTML = `<div><b>${a}</b><span>${b}</span></div>${bouton ? `<button class="go">${ic('refaire')}${bouton}</button>` : ''}`; M.classList.toggle('bref', !bouton);
  if (bouton) $('button', M).onclick = () => { son.joue('clic'); if (N.mode === 'direct') ouvrir(N.i); else revenir(); }; else minuteur = setTimeout(() => { M.hidden = true; }, duree);
}

/* ── deviner ── */
function nouvelleManche() { N.n = habiller(N.o.manche()); N.m = S.monter(N.n, MONDES[N.o.monde].sol, N.o.id + Math.random()); N.s = neuf(N.m); N.etat = 'pose'; S.poster(N.s.betes[N.n.suivi]); reserve(); majSuivi(); placer(); }
function repondre(k) { N.choix = k; const [r, c] = k.split(',').map(Number); lacher(); S.marquer(r, c - .0, 0xffffff); S.etincelles(c, 1.3, r, 6); }
function jugerDevinette() {
  const juste = N.choix === N.n.reponse, moi = N; if (juste) { N.serie++; son.joue('juste'); } else { N.serie = 0; N.fautes++; son.joue('rate'); } majSuivi();
  if (N.serie === 3) { gagner([[true, 'Trois de suite'], [N.fautes < 3, 'Moins de trois erreurs'], [!N.fautes, 'Aucune erreur']]); return; }
  dire(juste ? 'Exact !' : 'Raté !', juste ? 'Une autre ?' : 'Ce n\'était pas cette maison. Le compteur repart à zéro.', juste ? 1300 : 2600); setTimeout(() => { if (N === moi) nouvelleManche(); }, juste ? 1300 : 2600);
}

/* ── en direct ── */
function preparerDirect() {
  const D = N.o.direct; N.rentres = 0; N.vies = D.vies; N.ordre = []; N.tour = 0; N.rythme = D.rythme || .58; N.ou = 0; N.sec = {}; N.n.tuyaux.forEach(t => { t.file = []; });
  if (D.maison) { const [r, c] = D.maison[0], k = cle(r, c); N.n.maisons.push({ r, c, e: null }); N.m = S.monter(N.n, MONDES[N.o.monde].sol, N.o.id); N.maison = k; }
  N.s = neuf(N.m); if (D.aiguille) { const a = D.aiguille; N.s.panneaux[a.k] = { t: 'fleche', d: a.sens[0] }; S.poserPanneau(a.k, N.s.panneaux[a.k], true); }
}
function decompte() { const moi = N; let n = 3; const M = $('#message'); M.classList.add('bref'); const t = () => { if (N !== moi) return; if (!n) { M.hidden = true; N.etat = 'court'; N.p = 1; son.joue('depart'); reserve(); return; } M.hidden = false; M.innerHTML = `<div class="gros">${n}</div>`; son.joue('tic'); n--; setTimeout(t, 650); }; t(); }
function aiguiller() { const a = N.o.direct.aiguille, p = N.s.panneaux[a.k]; p.d = p.d === a.sens[0] ? a.sens[1] : a.sens[0]; S.tournerPanneau(a.k, p.d); son.joue('tourne'); }
function poserDirect(k, d) {
  const P = N.s.panneaux, D = N.o.direct; if (N.etat !== 'court' || !posable(N.m, k)) return; if (P[k]) { P[k].d = d ?? (P[k].d + 1) % 4; S.tournerPanneau(k, P[k].d); son.joue('tourne'); return; }
  if (N.ordre.length >= D.max) { const v = N.ordre.shift(); delete P[v]; S.oterPanneau(v); } P[k] = { t: 'fleche', d: d ?? 1 }; N.ordre.push(k); S.poserPanneau(k, P[k]); son.joue('pose');
}
function battreDirect() { // un nouvel animal de temps en temps
  const D = N.o.direct, s = N.s, dehors = s.betes.filter(b => b.etat === 'marche').length; if (N.tour % D.ecart === 0 && dehors < 7) { const L = N.m.tuyaux, t = L[N.lance = ((N.lance ?? -1) + 1) % L.length], f = D.espece, e = f.length > 1 ? f[Math.floor(Math.random() * f.length)] : f[0] === 'x' ? sv.bete : f[0]; s.betes.push({ id: N.num = (N.num || 0) + 1, e, r: t.r, c: t.c, d: t.d, sort: 0, etat: 'marche' }); } N.tour++; s.t += 1;
}
function apresDirect(F) {
  const D = N.o.direct; let change = false;
  for (const f of F) {
    if (f.k === 'rentre') { N.rentres++; change = true; } if (f.k === 'plouf') { N.vies--; change = true; }
    if (f.k === 'cogne' && f.b.e && N.m.maisons[cle(f.b.r + DIRS[(f.b.d + 2) % 4][0], f.b.c + DIRS[(f.b.d + 2) % 4][1])]?.e) { N.vies--; change = true; f.b.etat = 'parti'; const id = f.b.id; setTimeout(() => S.enlever(id), 420); dire('Pas chez toi !', 'Il s\'est trompé de maison.', 1100); son.joue('rate'); }
  }
  if (!change) return; majSuivi(); if (D.accelere) N.rythme = .58 - .24 * N.rentres / D.but; else N.rythme = (D.rythme || .58) - .1 * N.rentres / D.but;
  if (N.vies <= 0) { N.etat = 'fini'; son.joue('rate'); dire('Plus de cœurs !', `${N.rentres} sur ${D.but}. Regarde plus loin devant eux.`, 0, 'Réessayer'); return; }
  if (N.rentres >= D.but) { S.finEtape(); gagner([[true, `${D.but} à la maison`], [N.vies >= 2, 'Deux cœurs ou plus'], [N.vies === 3, 'Aucun cœur perdu']]); return; }
  if (D.maison && Math.floor(N.rentres / D.tous) > N.ou) demenager();
}
function demenager() {
  const D = N.o.direct; N.ou++; N.gel = 1.6; // tout le monde s'arrête un instant pour la regarder passer
  let q = N.ou, k; do { k = cle(...D.maison[q++ % D.maison.length]); } while (k === N.maison || N.s.betes.some(b => b.etat === 'marche' && cle(b.r, b.c) === k)); const a = N.m.maisons[N.maison], [r, c] = k.split(',').map(Number);
  if (N.s.panneaux[k]) { delete N.s.panneaux[k]; N.ordre = N.ordre.filter(z => z !== k); S.oterPanneau(k); } delete N.m.maisons[N.maison]; N.m.maisons[k] = { ...a, r, c }; S.deplacerMaison(N.maison, k); N.maison = k; son.joue('demenage');
}

document.addEventListener('visibilitychange', () => son.pause(document.hidden));
addEventListener('pointerdown', () => son.demarre(), { once: true }); window.mlSonAuLancement?.(() => son.demarre());
window.__fleche = { get N() { return N; }, S, ouvrir, TOUS, poser, lacher, sv, repondre, poserDirect, aiguiller, tourner }; // pour tests/
voirAccueil();
document.fonts?.ready.then(placer);
