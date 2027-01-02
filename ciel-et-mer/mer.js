/* ══════════ ENTRE CIEL ET MER ══════════
   Feuille 5eme_ch9_exercice1.html (additionner des nombres relatifs, 5ème). Mode d'emploi : LISEZMOI.md
   Un nombre relatif est une altitude : + au-dessus de la mer, − en dessous. Additionner, c'est se déplacer.
   Chaque calcul réussi est rejoué par la cabine : elle part du premier nombre, fait chaque déplacement, et s'arrête au résultat.
   La page entière suit : ciel en haut, eau qui monte près de 0, profondeurs en dessous.
   data-pas : les altitudes successives du calcul, la dernière est le résultat. Boutons, indices et mémoire : ../station-polaire/station.js */
(() => {
const $ = s => document.querySelector(s), page = document.documentElement.style, HAUT = 40, BAS = -26;
const m = v => signe(Math.round(v*10)/10).replace('.', ',')+'\u00a0m', pas = q => q.dataset.pas.split(' ').map(Number), arrivee = q => pas(q).at(-1);
const haut = v => (HAUT-v)/(HAUT-BAS)*100;                       // place d'une altitude dans la coupe, en %
$('.regle').innerHTML = Array.from({length:13}, (_, i) => 35-5*i).map(v => `<i class="${v ? v>0 ? 'plus' : 'moins' : 'zero'}" style="top:${haut(v)}%">${signe(v)}</i>`).join('');

const TEINTES = [[-26,[7,34,70]],[-14,[14,66,112]],[-5,[34,122,160]],[-.5,[96,188,206]],[3,[214,236,247]],[14,[170,214,243]],[38,[92,160,224]]];
const teinte = a => { let i = 1; while(i<TEINTES.length-1 && a>TEINTES[i][0]) i++; const [p, c] = TEINTES[i-1], [q, d] = TEINTES[i], f = Math.max(0, Math.min(1, (a-p)/(q-p))); return `rgb(${c.map((x, k) => Math.round(x+(d[k]-x)*f))})`; };
let A = 20, course = 0, minuteries = [], film = [];
const coupe = () => { film.forEach(clearTimeout); film = []; };
function pose(a){                                               // a : l'altitude de la cabine, même pendant le trajet
  A = a; page.setProperty('--a', a.toFixed(3)); page.setProperty('--ciel', teinte(Math.max(3, a))); page.setProperty('--eau', teinte(Math.min(-.5, a)));
  page.setProperty('--niveau', Math.max(0, Math.min(1, (3.5-a)/7)).toFixed(3)); $('.altitude').textContent = m(a);
}
const arrete = () => { cancelAnimationFrame(course); minuteries.forEach(clearTimeout); minuteries = []; };
function trait(de, a){                                          // le déplacement, en bleu s'il monte, en rouge s'il descend
  const t = $('.trajet'); t.className = 'trajet '+(a>de ? 'monte' : 'descend'); t.style.top = haut(Math.max(de, a))+'%'; t.style.height = Math.abs(haut(de)-haut(a))+'%'; t.hidden = de===a;
}
function va(de, a, ms, suite, marque){
  const t0 = performance.now(), k = t => { const f = Math.min(1, Math.max(0, (t-t0)/ms)), x = de+(a-de)*(f<.5 ? 2*f*f : 1-2*(1-f)**2); pose(x); if(marque) trait(de, x); f<1 ? course = requestAnimationFrame(k) : suite?.(); };
  course = requestAnimationFrame(k);
}
/* la cabine va au premier nombre, puis fait chaque déplacement l'un après l'autre */
function joue(P, vite = 1){
  arrete(); $('.trajet').hidden = true;
  if(calme || document.body.classList.contains('sans-visuels')){ pose(P.at(-1)); return; }
  const duree = (x, y) => (700+Math.min(1500, Math.abs(x-y)*70))*vite; let i = 0;
  const suite = () => { if(++i<P.length) minuteries.push(setTimeout(() => va(P[i-1], P[i], duree(P[i-1], P[i]), suite, true), 550*vite)); };
  va(A, P[0], duree(A, P[0]), suite);
}
const lieu = v => v<=-18 ? 'on aperçoit le coffre, tout au fond' : v<=-11 ? 'juste devant l\'épave' : v<=-5 ? 'au milieu des poissons' : v<0 ? 'juste sous la surface' : v<3 ? 'au ras des vagues' : v<12 ? 'à hauteur de la plateforme' : v<24 ? 'à hauteur du fanion' : 'tout en haut du phare';
const nb = x => String(Math.round(Math.abs(x)*10)/10).replace('.', ',');
function raconte(q){
  const P = pas(q), D = P.slice(1).map((v, i) => v-P[i]), fois = q.dataset.double, L = D.map((d, i) => fois && i===D.length-1 ? 'double son altitude' : (d>0 ? 'monte' : 'descend')+` de ${nb(d)}\u00a0m`);
  return `La cabine part de ${m(P[0])}, ${L.join(', ')} et arrive à ${m(P.at(-1))} : ${lieu(P.at(-1))}.`;
}
function jalon(q, oui){ const j = $('#n-'+q.id), v = arrivee(q); j.textContent = oui ? signe(v).replace('.', ',') : ''; j.classList.toggle('neg', oui && v<0); }
const Q = Station({
  cle: 'ciel-et-mer-5e',
  mot: raconte,
  gagne: (q, garde) => { coupe(); jalon(q, true); garde.dernier = q.id; joue(pas(q)); },
  perd: (q, garde) => { jalon(q, false); if(garde.dernier===q.id) garde.dernier = ''; },
  depart: (ok, garde) => { coupe(); arrete(); $('.trajet').hidden = true; document.querySelectorAll('.question').forEach(q => jalon(q, ok.includes(q))); const d = ok.find(q => q.id===garde.dernier); pose(d ? arrivee(d) : 20); },
  fin: {titre: 'Tous les trajets sont faits !', texte: 'Tu sais additionner des nombres relatifs. Revois tous les trajets de la cabine, à la suite.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à revoir. Refais-${n>1 ? 'les' : 'la'} dans ton cahier, puis choisis « J'ai réussi ».`
});
$('#film').addEventListener('click', () => { coupe(); scrollTo(0, 0); let t = 700; Q.forEach(q => { const P = pas(q); film.push(setTimeout(joue, t, P, .3)); t += 500+P.length*700; }); });

/* les bulles, seulement quand la cabine est sous l'eau */
const c = $('.bulles'), x = c.getContext('2d'), B = Array.from({length:46}, () => [Math.random(), Math.random(), Math.random()]); let av = 0;
if(!calme){ const k = t => { requestAnimationFrame(k); const dt = Math.min(.05, (t-av)/1000); av = t; if(A>0){ if(c.width>1) c.width = 1; return; } if(!c.clientWidth) return; if(c.width!==c.clientWidth || c.height!==c.clientHeight){ c.width = c.clientWidth; c.height = c.clientHeight; } x.clearRect(0, 0, c.width, c.height); x.strokeStyle = '#ffffff90'; x.lineWidth = 1.5;
  for(const b of B){ b[1] -= dt*(.05+.09*b[2]); if(b[1]<-.05){ b[1] = 1.05; b[0] = Math.random(); } x.beginPath(); x.arc(b[0]*c.width+6*Math.sin(t/700+b[2]*9), b[1]*c.height, 2+7*b[2], 0, 7); x.stroke(); } }; requestAnimationFrame(k); }
})();
