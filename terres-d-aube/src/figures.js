/* Figures des défis des habitants (champ fig de src/data/defis.js) : dessinées au-dessus du champ de réponse. */
// Un angle de 130° sur un rapporteur (Céleste).
function figRapporteur(){drawBox(8,6,304,140);txt('LA LUNETTE DE CÉLESTE',20,16,'#c84a2a');const ox=160,oy=136,R=96;
  ctx.fillStyle='#f4ecd8';ctx.beginPath();ctx.arc(ox,oy,R,Math.PI,0);ctx.fill();ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(ox,oy,R,Math.PI,0);ctx.lineTo(ox-R,oy);ctx.stroke();
  for(let d=0;d<=180;d+=5){const r=d*Math.PI/180,L=d%30===0?11:d%10===0?7:3,c=Math.cos(r),s=Math.sin(r);ctx.beginPath();ctx.moveTo(ox+c*R,oy-s*R);ctx.lineTo(ox+c*(R-L),oy-s*(R-L));ctx.stroke();
    if(d%30===0){const t=String(d);txt(t,ox+c*(R-22)-tw(t)/2,oy-s*(R-22)-4-(d%180===0?9:0),'#7880a0')}}
  ctx.lineWidth=3;ctx.strokeStyle='#2a6ab0';ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+R,oy);ctx.stroke();
  const r=130*Math.PI/180;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+Math.cos(r)*R,oy-Math.sin(r)*R);ctx.stroke();ctx.lineWidth=1;
  ctx.strokeStyle='#e04848';ctx.beginPath();ctx.arc(ox,oy,20,-r,0);ctx.stroke();ctx.fillStyle=OUT;ctx.fillRect(ox-3,oy-3,6,6)}
// Un vitrail carré (Tim) : on cherche ses axes de symétrie, sans les montrer.
function figVitrailCarre(){drawBox(8,6,304,140);txt('UN VITRAIL CARRÉ',20,16,'#c84a2a');const x=110,y=30,c=100;
  ctx.fillStyle=OUT;ctx.fillRect(x-2,y-2,c+4,c+4);const C=['#4a8ae8','#e8b830','#48a040','#e04848'];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){ctx.fillStyle=C[(Math.min(i,3-i)+Math.min(j,3-j))%4];ctx.fillRect(x+i*25,y+j*25,24,24)}
  txt('4 côtés égaux,',224,60);txt('4 angles droits.',224,74)}
// Un vitrail rectangulaire, pas carré (Tim) : 2 axes de symétrie seulement (les diagonales n'en sont pas).
function figVitrailRect(){drawBox(8,6,304,140);txt('UN VITRAIL RECTANGULAIRE',20,16,'#c84a2a');const x=70,y=40,w=150,h=84;
  ctx.fillStyle=OUT;ctx.fillRect(x-2,y-2,w+4,h+4);const C=['#4a8ae8','#e8b830','#48a040','#e04848'];
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){ctx.fillStyle=C[(Math.min(i,5-i)+Math.min(j,3-j))%4];ctx.fillRect(x+i*25,y+j*21,24,20)}
  ['Longueur :','6 carreaux','Largeur :','4 carreaux','','(ce n\'est pas','un carré)'].forEach((l,i)=>txt(l,232,42+i*12))}
// Le bassin carré et son allée (Mirelac) : aire de l'allée = grand carré - petit carré.
function figBassin(){drawBox(8,6,304,150);txt('LE BASSIN ET SON ALLÉE',20,16,'#c84a2a');const u=24,x=90,y=34;
  ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,4*u+2,4*u+2);ctx.fillStyle='#d8c8a0';ctx.fillRect(x,y,4*u,4*u);
  ctx.fillStyle='#4aa8e0';ctx.fillRect(x+u,y+u,2*u,2*u);ctx.strokeStyle=OUT;ctx.strokeRect(x+u+.5,y+u+.5,2*u-1,2*u-1);
  ctx.fillStyle='rgba(0,0,0,.15)';for(let i=1;i<4;i++){ctx.fillRect(x+i*u,y,1,4*u);ctx.fillRect(x,y+i*u,4*u,1)}
  txt('2 m',x+u+14,y+u+20,'#ffffff');txt('allée : 1 m',x+4*u+10,y+8);txt('tout autour',x+4*u+10,y+22);
  ctx.fillStyle='#c84a2a';ctx.fillRect(x,y+4*u+6,4*u,1);txt('4 m',x+4*u/2-12,y+4*u+10,'#c84a2a')}
// Un tableau à double entrée (Pêcheuse de Mirelac).
function figPeche(){drawBox(8,6,304,110);txt('CARNET DE PÊCHE',20,16,'#c84a2a');
  const rows=[['','Lundi','Mardi','Mercredi'],['Moi','4','6','3'],['Ma sœur','5','7','2']],X=[24,118,182,246];
  rows.forEach((r,i)=>r.forEach((c,j)=>{const y=34+i*24,w=j?58:88;ctx.fillStyle=OUT;ctx.fillRect(X[j]-4,y-6,w,22);ctx.fillStyle=i===0||j===0?'#e8dcc0':'#f4f6fb';ctx.fillRect(X[j]-3,y-5,w-2,20);txt(c,X[j]+(j?(50-tw(c))/2:2),y+2,INK)}))}
// Un pavé droit en perspective (spectateur du Tournoi).
function figPave(){drawBox(8,6,304,126);txt('LA CAISSE DE DRAPEAUX',20,16,'#c84a2a');const P=(x,y,z)=>[90+x*40+y*16,114-z*30-y*12];
  const poly=(pts,f)=>{ctx.fillStyle=f;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.stroke()};
  poly([P(0,0,0),P(3,0,0),P(3,0,2),P(0,0,2)],'#d8b878');poly([P(0,0,2),P(3,0,2),P(3,2,2),P(0,2,2)],'#e8cc90');poly([P(3,0,0),P(3,2,0),P(3,2,2),P(3,0,2)],'#c0a060');
  ctx.setLineDash([3,3]);ctx.strokeStyle='#7880a0';for(const [a,b] of [[P(0,2,0),P(3,2,0)],[P(0,2,0),P(0,2,2)],[P(0,2,0),P(0,0,0)]]){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}ctx.setLineDash([])}
