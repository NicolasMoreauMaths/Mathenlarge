/* Écran titre : l'aube se lève sur la mer, les trois Familiers de départ la regardent depuis la falaise.
   Décor fixe dessiné une fois (ciel en bandes tramées, montagnes, mer, falaise) ; par-dessus, à chaque image :
   étoiles qui scintillent, soleil et rayons qui tournent lentement, reflet qui ondule, nuages qui passent.
   Logo en Aube Pixel Titre (dégradé or, contour, ombre). Menu à droite ; sur « Continuer », la fiche de la sauvegarde. */
let _decorTitre=null,_logoTitre=null;
const BAYER4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function decorTitre(){if(_decorTitre)return _decorTitre;const [c,x]=mk(W,H),d=x.createImageData(W,H),p=d.data;
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const ciel=['#141238','#1e1a4c','#2e2462','#4a2c74','#6e3478','#9a3e74','#c8506c','#e8705e','#f89a5a','#fcc070'].map(hex),HZ=134;
  const set=(X,Y,c)=>{const i=(Y*W+X)*4;p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2];p[i+3]=255};
  for(let Y=0;Y<HZ;Y++){const f=Y/HZ*ciel.length,i=Math.min(ciel.length-1,Math.floor(f)),t=f-i;
    for(let X=0;X<W;X++)set(X,Y,i+1<ciel.length&&t>.6&&(t-.6)*2.5*16>BAYER4[Y%4][X%4]?ciel[i+1]:ciel[i])}
  // la mer : plus sombre au large, éclairée vers l'horizon
  const mer=['#e08a68','#a8607a','#6a4a82','#3e3a78','#2a2c62','#1e2250'].map(hex);
  for(let Y=HZ;Y<H;Y++){const f=Math.min(mer.length-1,(Y-HZ)/9),i=Math.floor(f),t=f-i;
    for(let X=0;X<W;X++)set(X,Y,i+1<mer.length&&t*16>BAYER4[Y%4][X%4]?mer[i+1]:mer[i])}
  x.putImageData(d,0,0);
  // montagnes lointaines (deux plans), liseré de lumière côté soleil
  const mont=(base,amp,fr,ph,col,lum)=>{for(let X=0;X<W;X++){const h=Math.round(amp*(.6*Math.abs(Math.sin(X*fr+ph))+.4*Math.abs(Math.sin(X*fr*2.7+ph*2))));
      x.fillStyle=col;x.fillRect(X,base-h,1,h);x.fillStyle=lum;x.fillRect(X,base-h,1,1)}};
  x.save();x.beginPath();x.rect(0,0,108,HZ);x.rect(212,0,108,HZ);x.clip();mont(HZ,26,.021,.6,'#5a2e66','#9a4a78');mont(HZ,14,.04,2.1,'#3e2452','#7a3a6a');x.restore();
  // falaise au premier plan, à gauche
  x.fillStyle='#1a1430';x.beginPath();x.moveTo(0,186);for(let X=0;X<=176;X+=4)x.lineTo(X,186+Math.round(Math.pow(Math.max(0,X-120)/56,2)*54)+(X%12?0:1));x.lineTo(176,H);x.lineTo(0,H);x.fill();
  x.fillStyle='#3a2a4a';for(let X=0;X<168;X++){const y=186+Math.round(Math.pow(Math.max(0,X-120)/56,2)*54);if(y<H)x.fillRect(X,y,1,1)}
  x.fillStyle='#2a2040';for(let k=0;k<26;k++){const X=(k*37)%160,Y=196+(k*23)%40;x.fillRect(X,Y,3+(k%3),1)}
  // herbes sur le bord de la falaise
  x.fillStyle='#2e2448';for(let X=2;X<120;X+=5){const h=2+(X*7)%4;x.fillRect(X,186-h,1,h);x.fillRect(X+2,186-h+1,1,h-1)}
  return _decorTitre=c}
// Titre doré : chaque lettre (glyphe net de la police) en blanc, coloriée d'un dégradé, avec contour et ombre portée.
const _logos={};
function logoTitre(){return logoTexte('TERRES D\'AUBE')}
function logoTexte(s){if(_logos[s])return _logos[s];const w=Math.ceil(tw(s,TITRE))+8,h=40;
  const [c,x]=mk(w*RES,h*RES),[m,mx]=mk(w*RES,h*RES);let X=4;
  for(const ch of s){if(ch!==' '){const g=glyphe(TITRE,'#ffffff',ch);mx.drawImage(g,X*RES,(15+g.dy)*RES)}X+=adv(TITRE,ch)}   // majuscules de y = 16 à 24
  const coul=(col)=>{const [k,kx]=mk(w*RES,h*RES);kx.drawImage(m,0,0);kx.globalCompositeOperation='source-in';kx.fillStyle=col;kx.fillRect(0,0,k.width,k.height);return k};
  const ombre=coul('#3a1630'),contour=coul('#5a2418');
  const [o,ox]=mk(w*RES,h*RES);ox.drawImage(m,0,0);ox.globalCompositeOperation='source-in';
  const g=ox.createLinearGradient(0,15*RES,0,26*RES);g.addColorStop(0,'#fff6c8');g.addColorStop(.45,'#ffd36a');g.addColorStop(.55,'#ffb040');g.addColorStop(1,'#f07a3a');ox.fillStyle=g;ox.fillRect(0,0,o.width,o.height);
  x.drawImage(ombre,0,3*RES);for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]])x.drawImage(contour,dx*RES,dy*RES);x.drawImage(o,0,0);
  c.lw=w;c.lh=h;return _logos[s]=c}
// Le décor animé de l'aube (écran titre, fin de chapitre, générique) ; de nuit (intro) : pas de soleil, ciel bleu nuit.
// caches : rectangles [x0, y0, x1, y1] où ne pas dessiner d'étoiles (derrière un titre, elles passaient pour des points).
function zoneLogo(L,x,y){return [x,y+11,x+L.lw,y+28]}
function drawDecorAube(nuit,caches){ctx.drawImage(decorTitre(),0,0);const t=frame;
  if(nuit){ctx.fillStyle='rgba(8,10,36,.66)';ctx.fillRect(0,0,W,H)}
  // étoiles
  for(let k=0;k<(nuit?60:34);k++){const X=(k*97+13)%W,Y=(k*53+7)%(nuit?120:70),on=Math.sin(t/(380+k*17)+k)>.2;if(on&&!(caches||[]).some(([a,b,c,d])=>X>=a-2&&X<=c+2&&Y>=b-2&&Y<=d+2)){ctx.fillStyle=k%5?'#fff6e0':'#ffd8a8';ctx.fillRect(X,Y,1,1);if(k%7===0){ctx.fillRect(X-1,Y,3,1);ctx.fillRect(X,Y-1,1,3)}}}
  if(nuit){ctx.fillStyle='rgba(255,160,110,.10)';ctx.fillRect(0,128,W,8);return}   // l'aube qui ne vient pas : à peine une lueur
  // soleil levant, halo et rayons
  const sx=142,sy=134;ctx.save();ctx.beginPath();ctx.rect(0,0,W,sy);ctx.clip();
  for(let r=0;r<12;r++){const a=t/9000+r*Math.PI/6;ctx.fillStyle='rgba(255,214,140,.07)';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+Math.cos(a-.06)*240,sy+Math.sin(a-.06)*240);ctx.lineTo(sx+Math.cos(a+.06)*240,sy+Math.sin(a+.06)*240);ctx.fill()}
  for(const [r,c] of [[40,'rgba(255,190,120,.18)'],[31,'rgba(255,210,140,.3)'],[24,'#ffd890'],[20,'#ffeab0'],[15,'#fff6d8']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.fill()}
  ctx.restore();
  // nuages qui passent devant le soleil
  for(const [y0,v,l,c] of [[96,0.004,46,'#e89a8a'],[112,0.007,32,'#f4b49a'],[58,0.003,60,'#8a4a7a']]){const X=((t*v)%(W+l*2))-l;ctx.fillStyle=c;ctx.fillRect(Math.round(X),y0,l,3);ctx.fillRect(Math.round(X)+6,y0-2,l-14,2);ctx.fillRect(Math.round(X)+14,y0-4,l-30,2)}
  // reflet du soleil sur la mer
  for(let k=0;k<11;k++){const Y=sy+3+k*4+(k>5?k-5:0),wd=Math.max(4,30-k*2.4)+Math.sin(t/220+k)*3,X=sx-wd/2+Math.sin(t/340+k*1.7)*2;ctx.fillStyle=k<3?'#ffe6a8':k<6?'#f8c088':'#c88a8a';ctx.fillRect(Math.round(X),Y,Math.round(wd),1)}
  for(let k=0;k<18;k++){const X=(k*71+Math.floor(t/60))%W,Y=sy+8+(k*13)%90;if(X>176||Y<sy+40){ctx.fillStyle='rgba(255,220,190,.35)';ctx.fillRect(X,Y,4+(k%3)*2,1)}}}
function drawTitle(){const t=frame,L=logoTitre(),ly=Math.round(14+Math.sin(t/900)*1.5),lx=Math.round((W-L.lw)/2),s='Les maths de la 6e',sw=tw(s),sx=Math.round((W-sw)/2);
  drawDecorAube(false,[zoneLogo(L,lx,ly),[sx,ly+40,sx+sw,ly+52]]);
  // les trois Familiers de départ, sur la falaise
  [['braisot',2],['flotin',54],['pousselin',106]].forEach(([id,X],i)=>drawFam(id,'front',X,132-(i===1?2:0)));
  // logo
  ctx.drawImage(L,lx,ly,L.lw,L.lh);
  txt(s,sx+1,ly+43,'#3a1630');txt(s,sx,ly+42,'#ffe6c0')}
// Menu du titre : panneau sombre à liseré doré, à droite ; la fiche de la partie sauvegardée au-dessus.
function panneauTitre(x,y,w,h){ctx.fillStyle='rgba(20,16,46,.86)';ctx.fillRect(x+1,y,w-2,h);ctx.fillRect(x,y+1,w,h-2);
  ctx.fillStyle='#e8b860';ctx.fillRect(x+2,y+1,w-4,1);ctx.fillRect(x+2,y+h-2,w-4,1);ctx.fillRect(x+1,y+2,1,h-4);ctx.fillRect(x+w-2,y+2,1,h-4);
  ctx.fillStyle='#7a5a3a';ctx.fillRect(x+3,y+3,w-6,1)}
function ficheSauvegarde(s,x,y){panneauTitre(x,y,124,62);const F2=s.F||{},nb=(F2.badges||[]).length,t=Math.floor((F2.time||0)/60000);
  txt(s.pname||'Gardien',x+9,y+8,'#ffe6a0');const tm=Math.floor(t/60)+' h '+String(t%60).padStart(2,'0');txt(tm,x+115-tw(tm),y+8,'#c8b8e0');
  const lieu=LIEUX.find(l=>l.maps.includes(s.P&&s.P.map));txt(lieu?lieu.nom:'',x+9,y+21,'#c8b8e0');
  txt('Emblèmes',x+9,y+34,'#f4e8ff');for(let i=0;i<5;i++){ctx.fillStyle=i<nb?'#ffd060':'#4a3e6a';ctx.fillRect(x+62+i*11,y+35,8,8);if(i<nb){ctx.fillStyle='#fff4c0';ctx.fillRect(x+63+i*11,y+36,3,2)}}
  const lies=new Set(F2.caught||[]).size;txt('Carnet : '+lies+' liés',x+9,y+47,'#f4e8ff')}
function menuTitre(opts,s){return new Promise(res=>{ui={i:0,update(){const n=opts.length;
      if(take('up')){this.i=(this.i+n-1)%n;sfx('move')}if(take('down')){this.i=(this.i+1)%n;sfx('move')}
      if(take('a')){sfx('accept');ui=null;res(this.i)}},
    draw(){const x=190,h=opts.length*15+14,y=226-h;panneauTitre(x,y,124,h);
      opts.forEach((o,k)=>{const yy=y+9+k*15,sel=k===this.i;if(sel){ctx.fillStyle='rgba(232,184,96,.22)';ctx.fillRect(x+5,yy-3,114,14);
          const b=Math.floor(frame/220)%2;ctx.fillStyle='#ffd060';ctx.fillRect(x+9+b,yy+2,2,5);ctx.fillRect(x+11+b,yy+3,1,3)}
        txt(o,x+18,yy,sel?'#ffe6a0':'#c8b8e0')});
      if(s&&opts[this.i]==='CONTINUER')ficheSauvegarde(s,x,y-68);
      txt(TACTILE()?'Croix et bouton A':'Flèches et Entrée',6,229,'rgba(255,230,200,.55)')}}})}
// Crédits, depuis le titre.
const CREDITS=['Graphismes : Ninja Adventure (Pixel-boy, AAA, CC0), Retromon (Willibab), Mighty Daemons: Monsters (The Mighty Palm), Alex\'s Assets (CC0), packs Tiny (Vryell), Pocket Food, Larchrow (carte du monde), héros de the-pixel-nook (CC BY 4.0).',
  'Musiques : HydroGene, Ninja Adventure (CC0). Bruitages : Ninja Adventure (CC0).','Polices : Ark Pixel Font (TakWolf), Press Start 2P (CodeMan38), licence OFL.'];
function creditsTitre(){return waitA(()=>{panneauTitre(14,60,292,164);txt('CRÉDITS',28,70,'#ffd060');let y=86;
  for(const p of CREDITS){for(const l of wrap(p,262)){txt(l,28,y,'#f4e8ff');y+=11}y+=5}txt('A : retour',236,210,'#c8b8e0')})}
