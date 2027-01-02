/* ══════════ L'ATELIER DES CARTES ══════════
   Feuille 5eme_ch7_exercice1.html (symétrie centrale, 5ème). Mode d'emploi : LISEZMOI.md
   Les constructions et le demi-tour viennent de ../atelier-papier/ (papier.js, construire.js).
   Ici : la carte de fin de fiche, faite avec le triangle de l'élève. Elle est identique après un demi-tour. */
const CLE='atelier-cartes-5e',EXEMPLE={O:[6.5,4.3],A:[4.6,1.6],B:[9.3,3.9],C:[5.2,6.5]};
/* papier.js appelle decoupe() une fois la fiche prête */
function decoupe(){
 const hote=$('#maCarte'),fin=$('#fin'),b=$('#demiTour');let tours=0;
 const coeur='M0 34C-44 4-26-26 0-8C26-26 44 4 0 34Z';
 function dessine(){
  let p=null;try{p=JSON.parse(localStorage.getItem(CLE)).garde['q2-1'].pts}catch(e){}
  if(!p||!p.O||!p.C)p=Object.fromEntries(Object.entries(EXEMPLE).map(([k,v])=>[k,P(...v)]));
  const v=['A','B','C'].map(n=>moins(p[n],p.O)),e=Math.min(...v.map(q=>Math.min(78/Math.max(.1,Math.abs(q.x)),112/Math.max(.1,Math.abs(q.y))))),T=v.map(q=>fois(q,e)),d=s=>'M'+T.map(q=>r2(s*q.x)+' '+r2(s*q.y)).join('L')+'Z';
  const moitie=`<path d="${d(1)}" fill="#c9202f" fill-opacity=".62" stroke="#2b1216" stroke-width="3" stroke-linejoin="round"/><g fill="#c9202f"><path transform="translate(-103 -152) scale(.4)" d="${coeur}"/></g>`;
  hote.innerHTML=`<svg viewBox="-125 -180 250 360"><rect x="-124" y="-179" width="248" height="358" rx="16" fill="#fffdf8" stroke="#d8cdbb"/><rect x="-82" y="-150" width="164" height="300" fill="none" stroke="#22397f" stroke-width="2"/>${moitie}<g transform="rotate(180)">${moitie}</g></svg>`}
 b.onclick=()=>{tours++;hote.style.transform=`rotate(${tours*180}deg)`};
 new MutationObserver(dessine).observe(fin,{attributes:true});dessine()}
