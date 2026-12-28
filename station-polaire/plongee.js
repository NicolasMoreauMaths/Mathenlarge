/* Fiche n°4 : le sous-marin descend avec la page. Chaque réussite éclaire davantage la mer et fait passer un manchot ;
   un exercice entièrement réussi ajoute un manchot à l'escorte.
   Sur téléphone, le sous-marin reste en haut de la page ; une fine bande (.sonde) garde l'altitude et l'escorte sous les yeux. */
(() => {
const $ = s => document.querySelector(s), fosse = $('#fosse'), FOND = 60;
const entier = s => [...s.querySelectorAll('.question')].every(q => q.classList.contains('ok'));
const X = v => 186+v*2.9;                                    // l'axe des altitudes, de −60 à 0
let axe = '<rect x="8" y="17" width="182" height="5" rx="2.5" fill="#dbe5f1"/><rect id="plongee" y="17" height="5" rx="2.5" fill="#c0283f"/>';
for(let v=-60; v<=0; v+=20) axe += `<path d="M${X(v)} 22v5" stroke="#14233f" stroke-width="${v ? 1.2 : 3}"/><text x="${X(v)}" y="38" text-anchor="middle">${signe(v)}</text>`;
$('.sonde svg').innerHTML = axe+'<image id="mini" href="station-polaire/sousmarin.webp" x="-16" y="0" width="32" height="21"/>';
function descend(){
  const h = fosse.offsetTop+fosse.offsetHeight-innerHeight, k = Math.max(0, Math.min(1, scrollY/Math.max(1, h)));
  $('#altitude').textContent = `Altitude : ${signe(-Math.round(k*FOND))} m`; $('.sonde b').textContent = `${signe(-Math.round(k*FOND))} m`;
  const x = X(-k*FOND); $('#mini').setAttribute('transform', `translate(${x} 0) scale(-1 1)`); $('#plongee').setAttribute('x', x); $('#plongee').setAttribute('width', X(0)-x);
}
addEventListener('scroll', descend, {passive:true}); addEventListener('resize', descend); addEventListener('load', descend);
function eclaire(n){
  fosse.style.setProperty('--lum', n/document.querySelectorAll('.question').length); $('#sousmarin').classList.toggle('phare', n>0);
  document.querySelectorAll('section[id^=ex]').forEach((s, i) => ['#escorte', '.sonde span'].forEach(e => $(e).children[i].classList.toggle('la', entier(s))));
}
function passe(){
  if(calme) return;
  const m = new Image(), l = innerWidth*(innerWidth<860 ? .55 : .24); m.src = 'station-polaire/nageur.webp'; m.alt = ''; m.className = 'visiteur'; fosse.append(m);
  m.animate([{transform:'translate(-150px,60px)'}, {transform:`translate(${l}px,0)`, offset:.45}, {transform:`translate(${l}px,12px)`, offset:.6}, {transform:`translate(${l}px,16px) scaleX(-1)`, offset:.66}, {transform:'translate(-150px,90px) scaleX(-1)'}], {duration:5600, easing:'ease-in-out'}).finished.then(() => m.remove());
}
Station({
  cle: 'station-polaire-4',
  mot: q => entier(q.closest('section')) ? 'Exercice réussi : un manchot rejoint l\'escorte du sous-marin.' : 'Le phare éclaire plus loin, et un manchot vient voir.',
  gagne: (q, garde, n) => { eclaire(n); passe(); },
  perd: (q, garde, n) => eclaire(n),
  depart: (ok, garde, n) => eclaire(n),
  fin: {titre: 'Tout le fond est éclairé !', texte: 'Tu as réussi les treize questions, et toute l\'escorte est là.'},
  reste: k => `Il te reste ${k===1 ? 'une question' : k+' questions'} à réussir pour éclairer tout le fond. Refais les questions marquées « À revoir » quand tu veux.`
});
descend();
})();
