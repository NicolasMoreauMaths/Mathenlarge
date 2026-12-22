/* Les tartes de Clémence (Halle-Grain, étal à droite du marché) : mini-jeu des fractions-partages.
   5 clients. Chacun demande une part de tarte (la moitié, les trois quarts, 2/3, 5/6, puis « en 8 parts, les trois
   quarts ») : on coupe la tarte en parts égales (← →, de 2 à 12) et on choisit combien de parts servir (↑ ↓), puis A.
   Juste si parts servies / parts coupées = la fraction demandée (une fraction égale convient : 6/8 pour 3/4), sauf
   quand le client impose le nombre de parts. Deux essais (2 points, puis 1) ; 0,25 écu par point ; record
   F.tartesRecord ; médailles (src/minijeux.js) : bronze 6 points, argent 10. Décor de l'étal : icônes Pocket Food
   (tools/convertir_patisseries.py). */
IMGS.patisseries='assets/items/patisseries.png';
const TARTES=[
  {a:1,b:2,dit:'La moitié d\'une tarte aux pommes, s\'il te plaît !'},
  {a:3,b:4,dit:'Les trois quarts d\'une tarte, pour mes trois enfants... et un peu pour moi.'},
  {a:2,b:3,dit:'Deux tiers de tarte aux prunes, merci !'},
  {a:5,b:6,dit:'Cinq sixièmes de tarte. Oui, oui : 5/6. Mon mari a très faim.'},
  {a:3,b:4,n:8,dit:'Coupe-la en 8 parts égales, et donne-m\'en les trois quarts.'}];
let tarteEtat=null;   // {o, n, m, k} : commande en cours (lue par les tests)
function drawTarte(cx,cy,R,n,m,parfum){
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(cx,cy+R*.95,R*1.05,R*.25,0,0,7);ctx.fill();
  ctx.fillStyle='#e8e0d0';ctx.beginPath();ctx.arc(cx,cy,R+5,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.stroke();   // le plat
  for(let i=0;i<n;i++){const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+2*Math.PI/n,am=(a0+a1)/2,sel=i<m,d=sel?5:0,X=cx+Math.cos(am)*d,Y=cy+Math.sin(am)*d;
    ctx.fillStyle='#c8843c';ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,R,a0,a1);ctx.closePath();ctx.fill();          // pâte
    ctx.fillStyle=sel?'#ffd23f':parfum;ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,R-5,a0,a1);ctx.closePath();ctx.fill(); // garniture
    ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,R,a0,a1);ctx.closePath();ctx.stroke()}}
function drawEtalTartes(o){drawBox(6,6,308,150);txt('L\'ÉTAL DE CLÉMENCE',18,14,'#c84a2a');
  if(IM.patisseries)for(let k=0;k<6;k++)ctx.drawImage(IM.patisseries,k*16,0,16,16,18+k*18,26,16,16);
  if(!o)return;drawChar(o.qui,'down',0,240,18,4);
  // la commande, sous le client
  const l=['Veut :',o.a+'/'+o.b].concat(o.n?['en '+o.n+' parts']:[]),h=10+l.length*11;ctx.fillStyle=OUT;ctx.fillRect(225,88,84,h+2);ctx.fillStyle='#fff6d8';ctx.fillRect(226,89,82,h);
  l.forEach((t,k)=>txt(t,267-tw(t)/2,94+k*11,k===1?'#c84a2a':INK))}
// Couper et servir (← → : nombre de parts ; ↑ ↓ : parts servies ; A : servir ; B : abandonner) -> {n, m} ou null.
function couperTarte(o){return new Promise(res=>{const t=tarteEtat;t.n=t.n||4;t.m=Math.min(t.m||0,t.n);
  ui={update(){if(take('right')){t.n=Math.min(12,t.n+1);sfx('move')}if(take('left')){t.n=Math.max(2,t.n-1);t.m=Math.min(t.m,t.n);sfx('move')}
      if(take('up')){t.m=Math.min(t.n,t.m+1);sfx('move')}if(take('down')){t.m=Math.max(0,t.m-1);sfx('move')}
      if(take('a')){sfx('accept');ui=null;res({n:t.n,m:t.m})}else if(take('b')){ui=null;res(null)}},
    draw(){drawEtalTartes(o);drawTarte(86,98,44,t.n,t.m,o.parfum);
      // ce que l'on sert : la fraction, en grand (parts servies / parts égales)
      txt('Parts : '+t.n,146,54,INK);txt('Servies : '+t.m,146,68,INK);const f=t.m+'/'+t.n;txt(f,184-tw(f,BIG)/2,94,'#c84a2a',BIG);
      textPanel();txt(o.dit.length>40?o.a+'/'+o.b+(o.n?' (en '+o.n+' parts)':'')+' de tarte.':o.dit,14,192);
      txt('← → : couper   ↑ ↓ : parts à servir',14,206,'#5a6a8a');txt('A : servir     B : arrêter',14,220,'#5a6a8a')}}})}
async function tartesClemence(){const N=TARTES.length,MAX=2*N,parfums=['#d04848','#e8c040','#8a4a9a','#d87830','#c84a6a'];
  await say('Mes tartes partent comme des petits pains ! Chaque client veut une part bien précise : coupe la tarte en parts ÉGALES, puis sers le bon nombre de parts.','Clémence',()=>drawEtalTartes(null));
  let pts=0;
  for(let k=0;k<N;k++){const o={...TARTES[k],qui:CLIENTS[(k*3+1)%CLIENTS.length],parfum:parfums[k%parfums.length]};tarteEtat={o,n:4,m:0,k};
    await say(o.dit,'Client',()=>drawEtalTartes(o));let gagne=0;
    for(let essai=0;essai<2;essai++){const r=await couperTarte(o);if(!r){tarteEtat=null;return finTartes(pts,MAX,true)}
      const ok=o.n?(r.n===o.n&&r.m*o.b===o.a*r.n):(r.m*o.b===o.a*r.n);
      if(ok){sfx('catch');gagne=essai?1:2;await say(r.n===o.b?'Parfait : '+r.m+' parts sur '+r.n+', c\'est bien '+o.a+'/'+o.b+' !':
        'Parfait : '+r.m+'/'+r.n+' = '+o.a+'/'+o.b+'. Une fraction égale, c\'est la même part de tarte !','Client',()=>drawEtalTartes(o));break}
      syn('bump');tarteEtat.m=r.m;tarteEtat.n=r.n;
      const indice=o.n&&r.n!==o.n?'Le client veut des parts de 1/'+o.n+' : coupe la tarte en '+o.n+' parts, d\'abord.':
        o.n?'En '+o.n+' parts, chaque part vaut 1/'+o.n+'. Les trois quarts de 8 parts : 8 ÷ 4 = 2, puis 3 × 2 = 6 parts.':
        'Tu as servi '+r.m+'/'+r.n+' de la tarte. Pour '+o.a+'/'+o.b+', coupe-la en '+o.b+' parts égales et sers-en '+o.a+'.';
      if(essai===0)await say(indice,'Clémence',()=>drawEtalTartes(o));
      else await say('Ce n\'était pas la bonne part : il fallait '+(o.n?(o.n*o.a/o.b)+' parts sur '+o.n:o.a+' parts sur '+o.b)+'. Client suivant !','Clémence',()=>drawEtalTartes(o))}
    pts+=gagne}
  tarteEtat=null;return finTartes(pts,MAX,false)}
async function finTartes(pts,MAX,arret){const gain=pts*25,ancien=F.tartesRecord||0;F.money=(F.money||0)+gain;F.tartesRecord=Math.max(ancien,pts);
  await say((arret?'On s\'arrête là. ':'Plus une tarte ! ')+'Tu as marqué '+pts+' points sur '+MAX+'. Voici ta part : '+fmtP(gain)+' écus.'+(pts>ancien?' Nouveau record !':' Ton record : '+ancien+' points.'),'Clémence');
  await medailles('tartes',pts,false);save()}
MEDAILLES.tartes={qui:'Clémence',bronze:[6,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[10,'deux Super Potions et un Remède',()=>{items.superpotion=(items.superpotion||0)+2;items.remede=(items.remede||0)+1}],or:[99,'',()=>{}]};
TALK.patissiere=async()=>{
  if(!F.clemenceVu){F.clemenceVu=true;await say('Bonjour ! Je suis Clémence, pâtissière. Mes tartes sont rondes, mes parts sont justes... quand j\'ai de l\'aide pour les couper !','Clémence')}
  const c=await choose(['Servir les clients (5)','Pas maintenant'],{prompt:'Record : '+(F.tartesRecord||0)+'/10. '+medTexte('tartes')});
  if(c===0)return tartesClemence();
  return say('Reviens quand tu veux.','Clémence')};
