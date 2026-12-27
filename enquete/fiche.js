/* Les feuilles d'équations et d'inéquations de 3ème : x est l'inconnue à identifier. Mode d'emploi : LISEZMOI.md
   Enquete({ cle, fin })
   Outils posés sur une question : data-g et data-d (les deux membres, avec x), data-ng et data-nd (leur nom),
     data-rel="<= < >= >" et data-lim : inéquation (la bande de nombres) ; data-sols="-7|7" (vide : aucune) : équation avec un carré ; data-lettre : l'inconnue si ce n'est pas x. */
import { Fiche, $, $$, bouton, bloc, tex } from '../theme-commun/fiche.js';
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.classList.contains('sans-visuels'), X = $$('.ex');
function lis(t){ const k = t.replace(/\s/g,'').replace(/[−–]/g,'-').replace(/^x=/i,'').match(/^(-?)(?:√|v|V|rac|racine)\(?(\d+)\)?$/); if(k) return (k[1] ? -1 : 1)*Math.sqrt(k[2]); const m = t.replace(/\s/g,'').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/^x=/i,'').match(/^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/); if(!m || +m[2]===0) return null; return m[2] ? m[1]/m[2] : +m[1]; }
function ecris(v){ const s = v<0 ? '-' : '', a = Math.abs(v), d = +a.toFixed(4), c = a*a; if(Math.abs(a-d)>1e-9 && Math.abs(c-Math.round(c))<1e-9) return `${s}\\sqrt{${Math.round(c)}}`; if(Math.abs(a-d)<1e-9) return s+String(d).replace('.','{,}'); for(let q=2;q<=400;q++){ const p = Math.round(a*q); if(Math.abs(p/q-a)<1e-10) return `${s}\\dfrac{${p}}{${q}}`; } return s+a.toFixed(3).replace('.','{,}'); }
/* « Interroger mon suspect » : on remplace x par la solution proposée dans les deux membres */
function essai(q, reussi){
  const z = bloc('essai'), g = new Function('x','return '+q.dataset.g), d = new Function('x','return '+q.dataset.d), f = document.createElement('form'), dit = bloc('dit'); dit.setAttribute('aria-live','polite');
  f.innerHTML = `<label>Mon suspect\u00a0: ${tex('x=')}<input autocomplete="off" autocapitalize="off" aria-label="Ta solution"></label>`; const c = $('input', f), b = bouton('plein','Interroger'); b.type = 'submit'; const a = document.createElement('p'); a.className = 'aide'; a.textContent = 'Fraction\u00a0: écris 2/3.'; f.append(b, a); z.append(f, dit);
  z.efface = () => { c.value = ''; dit.textContent = ''; }; z.pret = () => c.focus({preventScroll:true});
  f.addEventListener('submit', e => { e.preventDefault(); const v = lis(c.value); if(v===null){ dit.innerHTML = '<p>Écris un nombre\u00a0: 4, −2, 0,5 ou 2/3.</p>'; return; } const G = g(v), D = d(v), oui = Math.abs(G-D)<1e-9, x = tex('x='+ecris(v));
    dit.innerHTML = `<div class="deux-m"><div>${q.dataset.ng}<b>${tex(ecris(G))}</b></div><i>${tex(oui ? '=' : '\\neq')}</i><div>${q.dataset.nd}<b>${tex(ecris(D))}</b></div></div><p>${oui ? `<b>C'est lui\u00a0: ${x} est la solution.</b> Compare ta rédaction avec la correction.` : `<b>Ce n'est pas lui.</b> Pour ${x}, les deux nombres sont différents. Reprends ton calcul ligne par ligne.`}</p>`; if(oui) reussi(); });
  return z;
}
/* une inéquation : l'élève donne toute la bande (x ≤ 4) ; trois nombres sont interrogés, dans l'inéquation et d'après sa réponse */
const SIGNE = {'<':'<','<=':'\\le','>':'>','>=':'\\ge'}, vrai = (a, r, b) => r==='<' ? a<b-1e-9 : r==='<=' ? a<=b+1e-9 : r==='>' ? a>b+1e-9 : a>=b-1e-9;
function bande(q, reussi){
  const l = q.dataset.lettre || 'x', z = bloc('essai'), g = new Function(l,'return '+q.dataset.g), d = new Function(l,'return '+q.dataset.d), R = q.dataset.rel, V = +q.dataset.lim, f = document.createElement('form'), dit = bloc('dit'); dit.setAttribute('aria-live','polite');
  f.innerHTML = `<label>Mes suspects\u00a0: ${tex(l)}</label><select aria-label="Symbole"><option value="">?</option>${[['<','<'],['<=','≤'],['>','>'],['>=','≥']].map(([v, t]) => `<option value="${v.replace('<','&lt;')}">${t.replace('<','&lt;')}</option>`).join('')}</select><input autocomplete="off" autocapitalize="off" aria-label="Le nombre limite">`; const c = $('input', f), s = $('select', f), b = bouton('plein','Interroger'); b.type = 'submit'; f.append(b); z.append(f, dit);
  z.efface = () => { c.value = s.value = ''; dit.textContent = ''; }; z.pret = () => s.focus({preventScroll:true});
  f.addEventListener('submit', e => { e.preventDefault(); const L = lis(c.value), r = s.value; if(!r || L===null){ dit.innerHTML = '<p>Choisis un symbole, puis écris un nombre\u00a0: 4, −2, 0,5 ou 2/3.</p>'; return; }
    const N = [L-1,L,L+1], pareil = v => vrai(g(v),R,d(v))===vrai(v,r,L); if(N.every(pareil) && Math.abs(L-V)>1e-9) N.push((L+V)/2); N.sort((a, b) => a-b); const faux = N.filter(v => !pareil(v)), ok = !faux.length;
    dit.innerHTML = `<table class="temoins"><tr><th>Nombre</th><th>Dans l'inéquation</th><th>D'après ta réponse</th></tr>${N.map(v => { const a = vrai(g(v),R,d(v)), p = vrai(v,r,L); return `<tr${a===p ? '' : ' class="non"'}><td>${tex(ecris(v))}</td><td>${tex(ecris(g(v))+SIGNE[R]+ecris(d(v)))}\u00a0\u00a0${a ? 'vrai' : 'faux'}</td><td>${p ? 'solution' : 'pas solution'}</td></tr>`; }).join('')}</table><p>${ok ? `<b>Toute la bande est identifiée\u00a0: ${tex(l+SIGNE[r]+ecris(L))}.</b> Compare ta rédaction avec la correction.` : `<b>Ta réponse n'est pas la bonne.</b> Regarde ${faux.length>1 ? 'les lignes colorées' : 'la ligne colorée'}\u00a0: l'inéquation et ta réponse ne disent pas la même chose.`}</p>`; if(ok) reussi(); });
  return z;
}
/* une équation avec un carré : aucun, un ou deux suspects */
function suspects(q, reussi){
  const z = bloc('essai'), g = new Function('x','return '+q.dataset.g), d = new Function('x','return '+q.dataset.d), S = q.dataset.sols ? q.dataset.sols.split('|').map(lis) : [], f = document.createElement('form'), dit = bloc('dit'), P = bloc('petits'); dit.setAttribute('aria-live','polite');
  f.innerHTML = `<label>Mes suspects\u00a0: ${tex('x=')}<input class="large" autocomplete="off" autocapitalize="off" aria-label="Tes solutions"></label>`; const c = $('input', f), b = bouton('plein','Interroger'); b.type = 'submit';
  for(const [t, v] of [['√','√'],['ou',' ou '],['aucune solution','aucune']]){ const k = bouton('', t); k.onclick = () => { if(v==='aucune') c.value = v; else { const i = c.selectionStart ?? c.value.length; c.value = c.value.replace('aucune','').slice(0,i)+v+c.value.slice(i); } c.focus({preventScroll:true}); c.setSelectionRange(c.value.length,c.value.length); }; P.append(k); }
  f.append(P, b); z.append(f, dit); z.efface = () => { c.value = ''; dit.textContent = ''; }; z.pret = () => c.focus({preventScroll:true});
  f.addEventListener('submit', e => { e.preventDefault(); const t = c.value.trim().toLowerCase();
    if(/^aucun/.test(t)){ if(S.length) dit.innerHTML = '<p><b>L\'affaire n\'est pas classée.</b> Au moins un nombre vérifie cette équation.</p>'; else { dit.innerHTML = '<p><b>C\'est exact\u00a0: il n\'y a aucun suspect.</b> Compare ta justification avec la correction.</p>'; reussi(); } return; }
    const N = t.split(/\s+(?:ou|et)\s+|;/).filter(v => v.trim()).map(lis); if(!N.length || N.includes(null)){ dit.innerHTML = '<p>Écris un nombre, ou plusieurs séparés par «\u00a0ou\u00a0». Exemple d\'écriture\u00a0: −2 ou √3.</p>'; return; }
    const ok = v => Math.abs(g(v)-d(v))<1e-9, U = [...new Set(N)], bons = U.filter(ok), faux = U.filter(v => !ok(v)), nom = L => L.map(v => tex(ecris(v))).join(' et ');
    dit.innerHTML = `<table class="temoins"><tr><th>Suspect</th><th>${q.dataset.ng}</th><th></th><th>${q.dataset.nd}</th></tr>${U.map(v => `<tr${ok(v) ? '' : ' class="non"'}><td>${tex(ecris(v))}</td><td>${tex(ecris(+g(v).toFixed(9)))}</td><td>${tex(ok(v) ? '=' : '\\neq')}</td><td>${tex(ecris(d(v)))}</td></tr>`).join('')}</table><p>${faux.length ? `<b>${nom(faux)} ${faux.length>1 ? 'ne sont pas des solutions' : 'n\'est pas une solution'}.</b>${faux.some(v => Math.abs(g(v)-d(v))<.1) ? ' C\'est seulement une valeur approchée\u00a0: donne la valeur exacte.' : ''}` : bons.length<S.length ? `<b>${nom(bons)} est bien une solution, mais l'enquête n'est pas finie.</b> As-tu trouvé tous les suspects\u00a0?` : '<b>Tous les suspects sont identifiés.</b> Compare ta rédaction avec la correction.'}</p>`; if(!faux.length && bons.length===S.length) reussi(); });
  return z;
}
function tri(z, reussi){
  const L = new Set(z.dataset.lettres.split('|')), pile = bloc('pile'), boites = bloc('boites'), dit = document.createElement('p'); dit.className = 'dit'; dit.setAttribute('aria-live','polite'); let actif = null;
  const J = z.dataset.termes.split('|').map(t => { const b = bouton('jeton',''); b.innerHTML = tex(t); b.lettre = L.has(t); b.onclick = () => { if(b.parentNode!==pile) pile.append(b); choisis(b); }; return b; }), choisis = b => { actif = b; J.forEach(j => j.classList.toggle('actif', j===b)); };
  [['l','La boîte des lettres',true],['n','La boîte des nombres',false]].forEach(([c, t, l]) => { const d = bloc('boite '+c), p = bloc('dedans'); d.append(bouton('titre', t), p); p.lettre = l; d.onclick = e => { if(e.target.closest('.jeton') || !actif) return; p.append(actif); choisis(pile.firstChild); fini(); }; boites.append(d); });
  function fini(){ if(pile.firstChild){ dit.textContent = ''; return; } const faux = J.filter(j => j.lettre!==j.parentNode.lettre); if(!faux.length){ dit.textContent = 'Tout est bien rangé.'; reussi(); } else { pile.append(...faux); choisis(faux[0]); dit.textContent = faux.length>1 ? `${faux.length} termes n'étaient pas dans la bonne boîte\u00a0: ils sont revenus au départ.` : 'Un terme n\'était pas dans la bonne boîte\u00a0: il est revenu au départ.'; } }
  z.efface = () => { pile.append(...J); choisis(J[0]); dit.textContent = ''; }; z.append(pile, boites, dit); z.efface();
}
/* le rond rouge : un vrai tracé au feutre, qu'on peut dessiner petit à petit */
$$('.rond').forEach(r => r.insertAdjacentHTML('beforeend','<svg class="feutre" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 3C28 -1 3 10 3 31S30 58 54 57S98 46 97 27S70 1 38 5"/></svg>'));
$$('.op path:not(.t)').forEach(p => p.setAttribute('pathLength',1));
/* la correction s'écrit : une ligne, le rond, les deux flèches ensemble, la ligne suivante… */
function montre(z){
  if(calme()) return; let t = 0; const anime = (e, k, d, de=t) => e.animate(k, {duration:d, delay:de, fill:'backwards', easing:'ease-out'}), ecrit = (e, d, de) => anime(e, [{clipPath:'inset(-10px 100% -10px 0)'},{clipPath:'inset(-10px -10px -10px 0)'}], d, de), trace = (e, d, de) => anime(e, [{strokeDasharray:'1 1', strokeDashoffset:1},{strokeDasharray:'1 1', strokeDashoffset:0}], d, de);
  for(const e of z.children){ if(e.classList.contains('bilan')) continue; if(!e.classList.contains('fleches')){ ecrit(e, 320); t += 200; continue; }
    const L = [...e.children].sort((a, b) => parseInt(a.style.gridRow)-parseInt(b.style.gridRow) || a.classList.contains('op')-b.classList.contains('op')); let ligne = null;
    for(const l of L){ if(l.classList.contains('op')){ const p = $$('path', l); trace(p[0], 300); anime(p[1], [{opacity:0},{opacity:1}], 80, t+260); anime($('span', l), [{opacity:0, transform:'scale(.5)'},{opacity:1, transform:'none'}], 220, t+120); ligne = 'op'; } else { if(ligne==='op') t += 330; ecrit(l, 300); t += 280; const r = $('.feutre path', l); if(r){ trace(r, 330); t += 330; } ligne = 'eg'; } } t += 120; }
}
/* les tampons */
const tampon = (texte, classe) => { const t = document.createElement('span'); t.className = 'tampon '+classe; t.innerHTML = texte; return t; }, frappe = t => { if(!calme()) t.animate([{transform:'rotate(-7deg) scale(2.6)', opacity:0},{transform:'rotate(-7deg) scale(.94)', opacity:1, offset:.6},{transform:'rotate(-7deg) scale(1)', opacity:1}], {duration:300, easing:'cubic-bezier(.5,0,.9,.5)'}); };
function suit(e, anime){ const premier = !anime; $$('.question').forEach(q => { const ok = e[q.id]==='ok', a = $('.tampon', q); if(ok && !a){ const t = tampon(q.dataset.g ? 'Identifié' : 'Résolu', 'petit'); $(innerWidth>560 ? '.ligne' : '.actions', q).append(t); if(!premier) frappe(t); } else if(!ok && a) a.remove(); });
  X.forEach(x => { const ok = $$('.question', x).every(q => e[q.id]==='ok'), a = $('h2 .tampon', x); if(ok && !a){ const t = tampon('Affaire classée', 'grand'); $('h2', x).append(t); if(!premier) setTimeout(() => frappe(t), 260); } else if(!ok && a) a.remove(); });}
const outil = q => q.dataset.rel ? bande : 'sols' in q.dataset ? suspects : essai;
export const Enquete = ({cle, fin}) => Fiche({ cle, montre, suit, fin, outils(q, reussi){ if($('.tri', q)) tri($('.tri', q), reussi); if(!q.dataset.g) return []; const z = outil(q)(q, reussi); return [{texte:q.dataset.rel || 'sols' in q.dataset ? 'Interroger mes suspects' : 'Interroger mon suspect', zone:z, ouvert:z.pret}]; } });
