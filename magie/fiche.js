/* Les feuilles de calcul littéral de 3ème : les corrections apparaissent avec un sort, les exercices terminés disparaissent. Mode d'emploi : LISEZMOI.md
   Magie({ cle, sorts, fin })   sorts : le sort de chaque exercice (cartes, etoiles, fumee, foulard, baguette, cercle) */
import { Fiche, $, $$, bouton, bloc, tex } from '../theme-commun/fiche.js'; import { sort, gerbe, suis } from './sorts.js';
const ecrit = n => String(n).replace('-','\u2212'), X = $$('.ex'), calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.classList.contains('sans-visuels');
/* « Tirer une carte » : la page donne la valeur de l'expression de départ pour le nombre tiré ; l'élève calcule la sienne et compare */
function tirage(q){
  const f = q.dataset.verif, L = [...new Set(f.match(/[a-z]/g))], g = new Function(...L,'return '+f), z = bloc('essai'), t = document.createElement('form'), dit = bloc(''); dit.setAttribute('aria-live','polite'); let vus = [];
  const C = L.map(l => { const b = bouton('tirage', l); b.setAttribute('aria-label', 'Carte '+l); b.onclick = tire; t.append(b); return b; }), b = bouton('plein', L.length>1 ? 'Tirer les cartes' : 'Tirer une carte'); b.onclick = tire; t.append(b); z.append(t, dit);
  function tire(){ const V = L.map((_, i) => { let n; do n = Math.floor(Math.random()*13)-4; while(n===0 || n===1 || n===vus[i]); return n; }); vus = V; C.forEach((c, i) => { c.textContent = ecrit(V[i]); c.className = 'tirage vu'; void c.offsetWidth; c.classList.add('verso'); });
    const a = L.map((l, i) => tex(`${l}=${V[i]}`)).join(' et '); dit.innerHTML = `<p>Pour ${a}, l'expression de départ donne <span class="val">${ecrit(g(...V))}</span>.</p><p>Remplace dans ta réponse\u00a0: si tu trouves un autre nombre, ta réponse est fausse. Si tu trouves le même, tire encore une carte pour être plus sûr.</p>`; }
  z.efface = () => { C.forEach((c, i) => { c.textContent = L[i]; c.className = 'tirage'; }); dit.textContent = ''; }; return z;
}
export function Magie({cle, sorts, fin}){
const nom = e => sorts[X.indexOf(e.closest('.ex'))], CLE = cle;
/* la correction apparaît avec le sort de l'exercice */
const montre = z => { z.classList.add('voile'); sort(nom(z), z, () => z.classList.remove('voile'), true); };
/* un exercice terminé peut disparaître : il ne reste que son titre */
let ranges = new Set(); try{ ranges = new Set(JSON.parse(localStorage.getItem(CLE+'_ranges')) || []); }catch(e){}
const garde = () => { try{ localStorage.setItem(CLE+'_ranges', JSON.stringify([...ranges])); }catch(e){} };
/* l'exercice suivant vient aussitôt en haut de l'écran, juste sous le titre replié */
function replie(x){
  const suite = [x]; for(let e=x.nextElementSibling;e;e=e.nextElementSibling) suite.push(e);
  const avant = suite.map(e => e.getBoundingClientRect().top), y = scrollY; x.classList.add('range'); ranges.add(x.id); garde();
  const but = suite.find(e => e.offsetHeight && !e.classList.contains('range')) || x, p = but.previousElementSibling, titre = p && p.classList.contains('range') ? p.offsetHeight+12 : 0;
  scrollBy({top:but.getBoundingClientRect().top-titre-64, behavior:'instant'}); suis(scrollY-y); if(calme()) return;
  suite.forEach((e, i) => { const r = e.getBoundingClientRect(), d = Math.max(-r.bottom-10,Math.min(innerHeight,avant[i]-r.top)); if(r.top<innerHeight && r.bottom>0 && Math.abs(d)>2) e.animate([{transform:`translateY(${d}px)`},{transform:'none'}], {duration:480, easing:'cubic-bezier(.2,.7,.2,1)'}); });
}
X.forEach(x => {
  const c = $('.corps', x), h = $('h2', x), z = bloc('sortilege'), b = bouton('', 'Faire disparaître cet exercice'), r = bouton('retour', 'Faire réapparaître'); z.append(b); z.hidden = true; c.append(z); h.append(r); x.classList.toggle('range', ranges.has(x.id)); let occupe = false;
  b.onclick = () => { if(occupe) return; occupe = true; sort(nom(x), c, () => { replie(x); r.focus({preventScroll:true}); occupe = false; gerbe(h.getBoundingClientRect()); }, false); };
  r.onclick = () => { if(occupe) return; occupe = true; x.classList.remove('range'); ranges.delete(x.id); garde(); c.classList.add('voile'); sort(nom(x), c, () => { c.classList.remove('voile'); occupe = false; }, true); b.focus({preventScroll:true}); };
});
$('#tout').onclick = () => { ranges.clear(); garde(); X.forEach(x => x.classList.remove('range')); scrollTo(0,0); };
/* arrivée depuis « Retravailler » sur une question d'un exercice rangé */
const vise = () => { const m = location.hash.match(/^#cq-(.+)$/), q = m && document.getElementById(decodeURIComponent(m[1])), x = q && q.closest('.ex.range'); if(x){ x.classList.remove('range'); ranges.delete(x.id); garde(); } }; vise(); addEventListener('hashchange', vise);
Fiche({ cle:CLE, montre, efface(){ ranges.clear(); garde(); X.forEach(x => x.classList.remove('range')); }, outils:q => q.dataset.verif ? [{texte:'Tirer une carte pour vérifier', zone:tirage(q)}] : [],
  suit(e){ X.forEach(x => { $('.sortilege', x).hidden = !$$('.question', x).every(q => e[q.id]); }); $('#tout').hidden = !ranges.size; }, fin });
}
