/* Fiche n°2 : chaque « − » fait tourner le ciel d'un demi-tour. On part du jour (positif) ;
   un nombre pair de « − » ramène le jour, un nombre impair laisse la nuit (négatif).
   La scène reste en haut de la page ; en descendant, le cadran reste visible et c'est toute la page qui passe du jour à la nuit.
   Le nombre de « − » est dans data-moins. Au-delà de 4, on ne tourne qu'une ou deux fois : seule la parité compte. */
(() => {
const $ = s => document.querySelector(s), PAS = 1500;
let tour = 0, suite = [];
const attend = (f, ms) => suite.push(setTimeout(f, ms)), n = q => +q.dataset.moins, pair = q => n(q)%2===0;
const arrete = () => { suite.forEach(clearTimeout); suite = []; };
function tourne(){ document.querySelectorAll('.roue').forEach(r => { r.style.transform = `rotate(${tour*180}deg)`; }); document.body.classList.toggle('nuit', tour%2===1); }
function legende(texte, disques = 0){ $('#texte').innerHTML = fr(texte); $('#disques').innerHTML = '<i>−</i>'.repeat(disques); }
const phrase = q => `${n(q)} « − », ${pair(q) ? 'pair : il fait jour, résultat <b class="bleu">positif</b>.' : 'impair : il fait nuit, résultat <b class="rouge">négatif</b>.'}`;
function joue(q){
  arrete(); const N = n(q), grand = N>4, demi = grand ? (pair(q) ? 2 : 1) : N;
  legende(grand ? `${N} « − » : ils s'annulent deux par deux.` : 'On part du jour.', grand ? 0 : N);
  if(calme){ tour = N%2; tourne(); $('#texte').innerHTML = fr(phrase(q)); return; }
  let t = 700; if(tour%2){ tour++; tourne(); t = PAS+300; }
  for(let k=0; k<demi; k++) attend(() => { if(!grand) $('#disques').children[k].className = 'compte'; tour++; tourne(); }, t+k*PAS);
  attend(() => { $('#texte').innerHTML = fr(phrase(q)); }, t+demi*PAS);
}
const jalon = (q, oui) => $('#n-'+q.id).classList.toggle('lune', oui && !pair(q));
Station({
  cle: 'station-polaire-2',
  mot: q => 'Regarde le ciel : '+(n(q)>4 ? 'les « − » s\'annulent deux par deux.' : n(q)===1 ? 'un seul « − », un seul demi-tour.' : `${n(q)} « − », donc ${n(q)} demi-tours.`),
  gagne: (q, garde) => { jalon(q, true); garde.dernier = q.id; joue(q); },
  perd: q => jalon(q, false),
  depart: (ok, garde) => {
    arrete(); document.querySelectorAll('.question').forEach(q => jalon(q, ok.includes(q)));
    const d = ok.find(q => q.id===garde.dernier); tour = d ? n(d)%2 : 0; tourne(); legende(d ? phrase(d) : 'Il fait jour : on part du positif.');
  },
  fin: {titre: 'Le ciel n\'a plus de secret pour toi !', texte: 'Tu as réussi les quinze questions. Un « − » retourne le résultat, deux « − » s\'annulent.'},
  reste: k => `Il te reste ${k===1 ? 'une question' : k+' questions'} à réussir. Refais les questions marquées « À revoir » quand tu veux.`
});
setTimeout(() => document.body.classList.add('anime'), 80);   // pas de demi-tour au chargement
})();
