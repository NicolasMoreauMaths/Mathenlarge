/* L'atelier de papier, feuille 3eme_ch6_exercice4.html : (a + b)(a − b) = a² − b².
   1 : le carré qu'on découpe ; 2 à 5 : des étiquettes à choisir ; 6 : un programme de calcul à essayer. Après papier.js. */
function maths(e){window.renderMathInElement&&renderMathInElement(e,{delimiters:[{left:'\\(',right:'\\)',display:false}],throwOnError:false})}
const decoupe=()=>{};

/* ── Exercice 1 : couper, tourner, coller ── */
(()=>{const R=bloc({id:'q1-1',fond:'fond1.webp'}),a=7,b=3,x=1.4,y=1.3;let k=0;
 const T=(X,Y,t,c='#0c3b32')=>`<text x="${X}" y="${Y}" font-size=".8" fill="${c}" text-anchor="middle" dominant-baseline="central">${t}</text>`,
  C=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#0c3b32" stroke-width=".06" marker-start="url(#bout)" marker-end="url(#bout)"/>`;
 R.scene.style.setProperty('--r',1.35);R.scene.innerHTML=`<div class="feuille"><svg viewBox="0 0 13 9.6" role="img" aria-label="Un carré de côté a auquel il manque un petit carré de côté b dans un coin"><defs><marker id="bout" viewBox="-1 -1 2 2" markerWidth="4" markerHeight="4"><path d="M0-1V1" stroke="#0c3b32" stroke-width=".35"/></marker><filter id="omb" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx=".06" dy=".1" stdDeviation=".08" flood-opacity=".4"/></filter></defs>
  <rect class="trou" x="${x+a-b}" y="${y}" width="${b}" height="${b}" fill="none" stroke="#9db3ad" stroke-width=".05" stroke-dasharray=".2 .16"/>
  <g filter="url(#omb)"><rect x="${x}" y="${y+b}" width="${a}" height="${a-b}" fill="#f2563f"/></g>
  <g class="morceau" filter="url(#omb)"><rect x="${x}" y="${y}" width="${a-b}" height="${b}" fill="#f2563f"/></g>
  <path class="ciseaux" d="M${x} ${y+b}H${x+a-b}" stroke="#fff" stroke-width=".07" stroke-dasharray=".22 .16"/><g class="cotes"></g></svg></div>`;
 const m=$('.morceau',R.scene),cotes=$('.cotes',R.scene);m.style.transformOrigin=`${x}px ${y}px`;
 const E=[
  ['Coupe le long des pointillés blancs.','Couper','',C(x-.5,y,x-.5,y+a)+T(x-.95,y+a/2,'a')+C(x,y+a+.5,x+a,y+a+.5)+T(x+a/2,y+a+.95,'a')+C(x+a-b,y-.4,x+a,y-.4)+T(x+a-b/2,y-.85,'b')+C(x+a+.5,y,x+a+.5,y+b)+T(x+a+.95,y+b/2,'b')],
  ['Deux morceaux. Fais tourner le petit d\'un quart de tour.','Tourner','translate(0,-.5px)',''],
  ['Colle-le à droite du grand morceau.','Coller',`translate(${a+b+.9}px,${b-1.2}px) rotate(90deg)`,''],
  ['Un rectangle ! Réponds maintenant aux trois questions.','Recommencer',`translate(${a+b}px,${b}px) rotate(90deg)`,C(x,y+a+.5,x+a,y+a+.5)+T(x+a/2,y+a+.95,'a')+C(x+a,y+a+.5,x+a+b,y+a+.5)+T(x+a+b/2,y+a+.95,'b')+C(x+a+b+.35,y+b,x+a+b+.35,y+a)+T(x+a+b+.85,y+b+(a-b)/2,'?')]];
 const va=n=>{k=n%4;const e=E[k];R.dit(e[0],k===3?'oui':'');m.style.transform=e[2]||'none';cotes.innerHTML=e[3];$('.ciseaux',R.scene).style.display=k?'none':'';$('.trou',R.scene).style.display=k===3?'none':'';bt.textContent=e[1];bt.className=k===3?'':'fort'};
 const bt=document.createElement('button');bt.type='button';R.outils.append(bt);bt.onclick=()=>va(k+1);R.efface=()=>va(0);va(0)})();

/* ── Étiquettes : une question à la fois, chaque erreur est expliquée ── */
function etiquettes(id,fond,L,fin){const R=bloc({id,fond});R.scene.className='papiers';let i=0;
 const montre=()=>{const q=L[i];R.dit(q.dit);R.scene.innerHTML=`<div class="carton">\\(${q.e}\\)</div><div class="choix">${q.c.map((x,j)=>`<button type="button" data-j="${j}">${/^[A-ZÉ]/.test(x[0])?x[0]:`\\(${x[0]}\\)`}</button>`).join('')}</div><div class="rang" aria-hidden="true">${L.map((_,j)=>`<i class="${j<i?'ok':''}"></i>`).join('')}</div>`;maths(R.scene)};
 R.scene.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const c=L[i].c[b.dataset.j];if(c[1]){R.dit(c[1],'non');b.disabled=true;maths($('.dit',R.q));return}
  for(const x of R.scene.querySelectorAll('button'))x.disabled=true;b.setAttribute('aria-pressed',true);R.dit(L[i].oui||'Oui !','oui');maths($('.dit',R.q));await attend(1300);i++;
  if(i<L.length)montre();else{R.scene.querySelector('.choix').innerHTML='';$('.rang',R.scene).lastChild.className='ok';$('.carton',R.scene).innerHTML=fin;maths($('.carton',R.scene));R.dit('À toi : rédige les calculs dans ton cahier, puis compare avec la correction.','oui');recom()}});
 const recom=()=>{const b=document.createElement('button');b.type='button';b.textContent='Recommencer';b.onclick=()=>R.efface();R.outils.replaceChildren(b)};
 R.efface=()=>{i=0;R.outils.innerHTML='';montre()};montre();addEventListener('load',()=>maths(R.scene))}
etiquettes('q2-1','fond2.webp',[
 {e:'(x + 5)(x - 5)',dit:'Qui joue le rôle de a ?',c:[['5','5 change de signe : c\'est b.'],['x',0],['x^2','C\'est a², pas a.']]},
 {e:'(3x + 2)(3x - 2)',dit:'Qui joue le rôle de a ?',c:[['x','Regarde tout le terme, avec le nombre devant x.'],['3','3 est seulement une partie du terme.'],['3x',0]]},
 {e:'(3x)^2',dit:'Combien vaut le carré de 3x ?',oui:'Oui : 3x × 3x, le 3 aussi est au carré.',c:[['3x^2','Le 3 est dans la parenthèse : il est au carré aussi.'],['9x^2',0],['6x^2','Un carré, ce n\'est pas un double.']]},
 {e:'(7 - x)(7 + x)',dit:'Qui joue le rôle de a ?',oui:'Oui : 7 garde le même signe dans les deux parenthèses.',c:[['x','x change de signe : c\'est b.'],['7',0],['-x','Cherche le terme qui garde le même signe.']]}],'\\((a + b)(a - b) = a^2 - b^2\\)');
etiquettes('q3-1','fond3.webp',[
 {e:'x^2 - 49',dit:'49 est le carré de quel nombre ?',c:[['24{,}5','C\'est la moitié de 49.'],['7',0],['9','9 × 9 = 81.']]},
 {e:'4x^2 - 25',dit:'4x² est le carré de quoi ?',oui:'Oui : 2x × 2x = 4x².',c:[['4x','4x × 4x = 16x².'],['2x^2','Le carré de x, c\'est déjà x².'],['2x',0]]},
 {e:'36 - x^2',dit:'Qui joue le rôle de a ?',oui:'Oui : on part du carré de 6.',c:[['6',0],['x','x² est le terme qu\'on enlève : x joue le rôle de b.'],['36','36, c\'est a². Et a ?']]}],'\\(a^2 - b^2 = (a + b)(a - b)\\)');
etiquettes('q4-1','fond1.webp',[
 {e:'103 \\times 97',dit:'Quel nombre rond est au milieu ?',c:[['100',0],['103','Cherche un nombre rond entre 97 et 103.'],['90','97 et 103 ne sont pas à la même distance de 90.']]},
 {e:'52 \\times 48',dit:'Comment écrire ces deux facteurs ?',c:[['(50 + 2)(50 + 2)','50 + 2 ne donne pas 48.'],['(50 + 2)(50 - 2)',0],['(40 + 12)(40 + 8)','C\'est vrai, mais l\'identité ne marche pas : 12 et 8 sont différents.']]},
 {e:'101^2 - 99^2',dit:'Comment écrire cette différence ?',c:[['(101 - 99)^2','Ce n\'est pas un carré : il faut une somme et une différence.'],['(101 + 99)(101 - 99)',0],['2^2','On ne peut pas soustraire avant de mettre au carré.']]}],'\\((a + b)(a - b) = a^2 - b^2\\)');
etiquettes('q5-1','fond2.webp',[
 {e:'(2x + 3)(2x - 3) = 2x^2 - 9',dit:'Teste avec x = 1. Que trouves-tu ?',oui:'Oui : −5 à gauche, −7 à droite. L\'égalité est fausse.',c:[['Égalité vérifiée','À gauche : 5 × (−1). À droite : 2 − 9.'],['Égalité fausse',0]]},
 {e:'(x - 4)^2 = x^2 - 16',dit:'Teste avec x = 1. Que trouves-tu ?',oui:'Oui : 9 à gauche, −15 à droite. L\'égalité est fausse.',c:[['Égalité vérifiée','À gauche : (−3) × (−3). À droite : 1 − 16.'],['Égalité fausse',0]]},
 {e:'x^2 - 81 = (x + 9)(x - 9)',dit:'Teste avec x = 10. Que trouves-tu ?',oui:'Oui : 19 des deux côtés. Un seul essai ne prouve rien : il faut le justifier.',c:[['Égalité vérifiée',0],['Égalité fausse','À gauche : 100 − 81. À droite : 19 × 1.']]}],'Corrige les deux erreurs');

/* ── Exercice 6 : essayer le programme de calcul ── */
(()=>{const R=bloc({id:'q6-1',fond:'fond3.webp'});R.scene.className='papiers';let vus=[];
 const montre=()=>{const n=vus[vus.length-1];R.scene.innerHTML=`<div class="carton">${n==null?'\\(n\\)':`\\(${n+1} \\times ${n-1} + 1 = ${n*n}\\)`}</div><div class="choix">${[3,5,8,10,20].map(x=>`<button type="button" data-n="${x}" aria-pressed="${x===n}">${x}</button>`).join('')}</div>`;maths(R.scene);R.dit(vus.length<3?'Choisis un nombre de départ.':'Compare les nombres de départ et les résultats. Que remarques-tu ?')};
 R.scene.addEventListener('click',e=>{const b=e.target.closest('button');if(b){vus.push(+b.dataset.n);montre()}});R.efface=()=>{vus=[];montre()};montre();addEventListener('load',()=>maths(R.scene))})();
