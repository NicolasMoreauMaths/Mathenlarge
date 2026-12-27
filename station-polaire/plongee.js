/* Fiche n°4 : le sous-marin descend avec la page. Chaque réussite éclaire davantage la mer et fait passer un manchot ;
   un exercice entièrement réussi ajoute un manchot à l'escorte. */
(() => {
const $ = s => document.querySelector(s), fosse = $('#fosse'), FOND = 60;
const entier = s => [...s.querySelectorAll('.question')].every(q => q.classList.contains('ok'));
function descend(){
  const h = fosse.offsetTop+fosse.offsetHeight-innerHeight, k = Math.max(0, Math.min(1, scrollY/Math.max(1, h)));
  $('#altitude').textContent = `Altitude : ${signe(-Math.round(k*FOND))} m`;
}
addEventListener('scroll', descend, {passive:true}); addEventListener('resize', descend); addEventListener('load', descend);
function eclaire(n){
  fosse.style.setProperty('--lum', n/document.querySelectorAll('.question').length); $('#sousmarin').classList.toggle('phare', n>0);
  document.querySelectorAll('section[id^=ex]').forEach((s, i) => $('#escorte').children[i].classList.toggle('la', entier(s)));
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
