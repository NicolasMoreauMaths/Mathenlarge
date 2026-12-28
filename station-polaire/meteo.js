/* Fiche n°1 : chaque résultat trouvé est la température du relevé, et la météo de la station change.
   La scène reste en haut de la page ; en descendant, le thermomètre reste visible et c'est toute la page qui refroidit ou se réchauffe (.meteo).
   Le résultat est dans data-t. Au-dessus de 0 la colonne est bleue, en dessous elle est rouge : ce sont les couleurs de la leçon. */
(() => {
const $ = s => document.querySelector(s), page = document.documentElement.style, Y = v => 300-v*24, X = v => 160+v*12;
let g = '<rect x="4" y="4" width="86" height="632" rx="43" fill="#fff"/><rect x="50" y="34" width="22" height="572" rx="11" fill="#dbe5f1"/><rect id="colonne" x="50" width="22" y="300" height="0"/>';
for(let v=-12; v<=10; v++) g += `<path d="M${v%2 ? 42 : 38} ${Y(v)}H50" stroke="#14233f" stroke-width="${v ? 1.6 : 4}"/>`+(v%2 ? '' : `<text x="33" y="${Y(v)+5}" text-anchor="end"${v ? '' : ' class="zero"'}>${signe(v)}</text>`);
$('.debout').innerHTML = g+'<path id="repere" d="M44 300H78" stroke="#f0641e" stroke-width="6" stroke-linecap="round"/>';
/* Sur téléphone, le thermomètre est couché : négatifs à gauche, positifs à droite, comme sur une droite graduée. */
g = '<rect x="8" y="5" width="284" height="12" rx="6" fill="#dbe5f1"/><rect id="colonneH" y="5" height="12" x="160" width="0"/>';
for(let v=-12; v<=10; v++) g += `<path d="M${X(v)} 17v${v ? v%2 ? 4 : 6 : 8}" stroke="#14233f" stroke-width="${v ? 1.2 : 3}"/>`+(v%2 ? '' : `<text x="${X(v)}" y="37" text-anchor="middle"${v ? '' : ' class="zero"'}>${signe(v)}</text>`);
$('.couche').innerHTML = g+'<path id="repereH" d="M160 2V20" stroke="#f0641e" stroke-width="5" stroke-linecap="round"/>';

let T = 0, anim, film = [];
const borne = x => Math.max(0, Math.min(1, x));
const FROID = [166,200,236], ZERO = [214,229,244], CHAUD = [255,231,186];      // la couleur de la page à −10, 0 et +8
const teinte = t => { const f = borne(t<0 ? -t/10 : t/8), b = t<0 ? FROID : CHAUD; return `rgb(${ZERO.map((c, i) => Math.round(c+(b[i]-c)*f))})`; };
function pose(t){                                             // t : la température affichée, même entre deux relevés
  T = t; const y = Y(t), c = $('#colonne');
  c.setAttribute('y', Math.min(300, y)); c.setAttribute('height', Math.abs(y-300)); c.setAttribute('fill', t>=0 ? '#1d5fa8' : '#c0283f');
  $('#repere').setAttribute('transform', `translate(0 ${y-300})`);
  const x = X(t), h = $('#colonneH');
  h.setAttribute('x', Math.min(160, x)); h.setAttribute('width', Math.abs(x-160)); h.setAttribute('fill', t>=0 ? '#1d5fa8' : '#c0283f');
  $('#repereH').setAttribute('transform', `translate(${x-160} 0)`);
  page.setProperty('--teinte', teinte(t)); page.setProperty('--gel', borne(-t/9).toFixed(3)); page.setProperty('--chaleur', borne(t/6).toFixed(3));
  const d = borne(t), doux = d*d*(3-2*d);
  page.setProperty('--doux', doux.toFixed(3)); page.setProperty('--soleil', borne((t-1)/3).toFixed(3)); page.setProperty('--neige', borne((3-t)/11).toFixed(3));
  page.setProperty('--voile', (t>0 ? Math.max(0, .62-t*.13)*d : 0).toFixed(3));
  document.querySelectorAll('.degres').forEach(e => { e.textContent = signe(Math.round(t))+' °C'; });
}
const dit = v => v<=-8 ? 'Blizzard ! Tout le monde rentre.' : v<=-4 ? 'Grand froid sur la station.' : v<0 ? 'Il neige un peu.' : v<=2 ? 'Le soleil perce les nuages.' : v<=4 ? 'La neige commence à fondre.' : 'C\'est le redoux : on sort la chaise longue !';
function va(v, duree = 1900){
  $('#mot').textContent = fr(dit(v)); cancelAnimationFrame(anim);
  if(calme) return pose(v);
  const de = T; let t0;
  const pas = t => { t0 = t0 || t; const f = Math.min(1, (t-t0)/duree), k = 1-Math.pow(1-f, 3); pose(de+(v-de)*k); if(f<1) anim = requestAnimationFrame(pas); };
  anim = requestAnimationFrame(pas);
}
const arrete = () => { film.forEach(clearTimeout); film = []; };

/* Neige : plus il fait froid, plus elle tombe, et plus le vent souffle. Dans la scène et derrière les exercices. */
if(!calme) document.querySelectorAll('.flocons').forEach(c => {
  const x = c.getContext('2d'); let W, H, av = 0;
  const F = Array.from({length:240}, () => [Math.random(), Math.random(), Math.random()]);
  new ResizeObserver(() => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; }).observe(c);
  const tombe = t => {
    const dt = Math.min(.05, (t-av)/1000), n = borne((1-T)/11); av = t; requestAnimationFrame(tombe);
    if(!W || c.getBoundingClientRect().bottom<0) return;                 // scène sortie de l'écran, ou visuels masqués
    x.clearRect(0, 0, W, H); x.fillStyle = '#fff';
    for(let i=0, N = n*240*(W<700 ? .6 : 1); i<N; i++){
      const f = F[i]; f[1] += dt*(.1+.12*f[2])*(1+n*1.6); f[0] += dt*n*n*.55*(.6+f[2]);
      if(f[1]>1){ f[1] = 0; f[0] = Math.random(); }
      if(f[0]>1) f[0] = 0;
      x.globalAlpha = .5+.5*f[2]; x.beginPath(); x.arc(f[0]*W, f[1]*H, 1.4+2.8*f[2], 0, 7); x.fill();
    }
  };
  requestAnimationFrame(tombe);
});

const t = q => +q.dataset.t, repos = () => { $('#mot').textContent = 'En attente du premier relevé.'; };
function jalon(q, oui){ const j = $('#n-'+q.id); j.textContent = oui ? signe(t(q)) : ''; j.classList.toggle('neg', oui && t(q)<0); }
const Q = Station({
  cle: 'station-polaire-1',
  mot: q => `Relevé noté : ${signe(t(q))} °C. ${dit(t(q))}`,
  gagne: (q, garde) => { arrete(); jalon(q, true); garde.dernier = q.id; va(t(q)); },
  perd: (q, garde) => {
    jalon(q, false); if(garde.dernier!==q.id) return;
    const r = document.querySelectorAll('.question.ok'), d = r[r.length-1]; arrete(); garde.dernier = d ? d.id : '';
    if(d) va(t(d)); else { va(0); repos(); }
  },
  depart: (ok, garde) => {
    arrete(); cancelAnimationFrame(anim); document.querySelectorAll('.question').forEach(q => jalon(q, ok.includes(q)));
    const d = ok.find(q => q.id===garde.dernier) || ok[ok.length-1];
    if(d){ pose(t(d)); $('#mot').textContent = fr(dit(t(d))); } else { pose(0); repos(); }
  },
  fin: {titre: 'Tous les relevés sont faits !', texte: 'Tu as réussi les quinze calculs. Revois toute la journée de la station en accéléré.'},
  reste: n => `Il manque encore ${n===1 ? 'un relevé' : n+' relevés'}. Refais les questions marquées « À revoir » quand tu veux.`
});
$('#film').addEventListener('click', () => { arrete(); scrollTo(0, 0); film = Q.map((q, i) => setTimeout(va, 900+i*1300, t(q), 900)); });
})();
