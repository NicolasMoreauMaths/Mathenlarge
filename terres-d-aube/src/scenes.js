/* Scènes : caméra, monde, titre, fin */
/* ---------- scènes ---------- */
// Partie du monde visible : tout l'écran (320 × 240), ou moins quand le monde est vu de plus près (zoomMonde, src/util.js).
function camera(M){const z=zoomMonde(),vw=W/z,vh=H/z,mw=M.w*16,mh=M.h*16;const cx=mw<=vw?(mw-vw)/2:Math.min(Math.max(P.px+8-vw/2,0),mw-vw);const cy=mh<=vh?(mh-vh)/2:Math.min(Math.max(P.py+8-vh/2,0),mh-vh);return [Math.round(cx),Math.round(cy)]}
// La planche du héros, vue de dessus, dans le sens de la marche (sous le personnage, légèrement soulevé).
function drawSkate(x,y,dir){const h=dir==='left'||dir==='right';ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+8,y+15,7,2.5,0,0,7);ctx.fill();
  ctx.fillStyle='#2a1a10';if(h){ctx.fillRect(x+1,y+10,14,4);ctx.fillStyle='#c84a2a';ctx.fillRect(x+2,y+11,12,2);ctx.fillStyle='#e8e0c0';for(const wx of [x+3,x+11])ctx.fillRect(wx,y+14,2,2)}
  else{ctx.fillRect(x+5,y+4,6,12);ctx.fillStyle='#c84a2a';ctx.fillRect(x+6,y+5,4,10);ctx.fillStyle='#e8e0c0';for(const wy of [y+5,y+13])ctx.fillRect(x+4,wy,2,2),ctx.fillRect(x+10,wy,2,2)}}
// Barque du héros (coque Tiny Coast réduite, src/images.js barque_heros) : tangage, coque tournée selon la direction ;
// la voile (F.voile) est derrière le héros, qui ne montre que le haut du corps (il est assis dedans).
function drawBarqueHeros(x,y,dir){const I=IM.barque_heros;if(!I)return;const h=dir==='left'||dir==='right',b=Math.round(Math.sin(frame/380));
  ctx.save();if(dir==='left'){ctx.translate(2*x+16,0);ctx.scale(-1,1)}if(dir==='down'){ctx.translate(0,2*(y+b)+16);ctx.scale(1,-1)}
  ctx.drawImage(I,(h?0:32),0,32,32,x-8,y-8+b,32,32);ctx.restore();
  if(F.voile&&IM.voile_heros){ctx.save();if(dir==='left'){ctx.translate(2*x+16,0);ctx.scale(-1,1)}ctx.drawImage(IM.voile_heros,32,0,16,32,h?x+3:x-5,h?y-24+b:y-30+b,16,32);ctx.restore()}
  return b}
function drawEnt(e,id,cx,cy){const M=MAPS[e.map||P.map];const x=Math.round(e.px-cx),y=Math.round(e.py-cy);
  const barque=e===P&&F&&F.enBarque;
  if(barque){const b=drawBarqueHeros(x,y,e.dir),v=e.dir==='up'||e.dir==='down'?(F.voile?4:0):0;   // barque verticale à voile : le héros s'assoit à l'arrière
    ctx.save();ctx.beginPath();ctx.rect(x-4,y-24,24,y+5+b+v-(y-24));ctx.clip();drawChar(id,e.dir,0,x,y-4+b+v);ctx.restore();return}
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+8,y+14,5.5,2.5,0,0,Math.PI*2);ctx.fill()
  const skate=e===P&&typeof surSkate==='function'&&surSkate();if(skate)drawSkate(x,y,e.dir);
  const row=skate?0:e.moving?((e.step%2)*2+(e.t<.5?0:1)):0;drawChar(id,e.dir,row,x,y-(skate?5:3));
  // bulle « ? » du défi : pas quand le héros se tient juste au-dessus (elle lui cachait la tête)
  if(e!==P&&typeof defiFor==='function'&&F&&defiFor(id)&&!(P.x===e.x&&P.y===e.y-1)){const by=y-17+(Math.floor(frame/400)%2);ctx.fillStyle=OUT;ctx.fillRect(x+3,by-1,11,11);ctx.fillStyle='#ffe066';ctx.fillRect(x+4,by,9,9);txt('?',x+5,by+1,INK)}if(e.emote&&IM.exclam)ctx.drawImage(IM.exclam,x+1,y-19);
  const tx=Math.round(e.px/16),ty=Math.round(e.py/16);if(M.tall.has(tx+','+ty)&&IM.nature){const hh=PETITS.test(CHARS[id]||'')?4:9;   // petits animaux : l'herbe ne cache que leurs pattes
    if(M.ble&&M.ble.has(tx+','+ty)&&IM.ble)ctx.drawImage(IM.ble,0,16-hh,16,hh,x,y+16-hh,16,hh);else ctx.drawImage(IM.nature,5*16,10*16+16-hh,16,hh,x,y+16-hh,16,hh)}}
const PETITS=/^(Lapin|Ecureuil|Renard|Scorpion|Crabe|Animal|Gelee|Vache|Mouton|Cochon|Poule)/;
function drawWorld(){const M=MAPS[P.map];if(!M.buf)renderMap(P.map);const [cx,cy]=camera(M),z=zoomMonde();
  if(z!==1){ctx.save();ctx.scale(z,z)}   // vue rapprochée : tout le monde (décor, personnages, météo, nuit) est agrandi d'un bloc
  ctx.drawImage(M.buf,-cx,-cy);
  for(const g of GATES)if(g.map===P.map&&!F['gate_'+g.id]){const X=g.x*16-cx,Y=g.y*16-cy;if(IM.house){ctx.drawImage(IM.house,12*16,10*16,16,16,X,Y,16,16);ctx.fillStyle=OUT;ctx.fillRect(X+5,Y+7,7,7);ctx.fillStyle='#e8b830';ctx.fillRect(X+6,Y+8,5,5);ctx.fillStyle=OUT;ctx.fillRect(X+8,Y+10,1,2);ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.strokeRect(X+6.5,Y+4.5,4,4);continue}ctx.fillStyle=OUT;ctx.fillRect(X,Y+1,16,15);ctx.fillStyle='#8a6a2a';ctx.fillRect(X+1,Y+2,14,13);
    ctx.fillStyle='#d8b050';for(let i=0;i<4;i++)ctx.fillRect(X+2+i*4,Y+2,2,13);ctx.fillStyle='#5a4018';ctx.fillRect(X+1,Y+7,14,2);ctx.fillStyle='#e8e8f0';ctx.fillRect(X+6,Y+9,4,4);ctx.fillStyle=OUT;ctx.fillRect(X+7,Y+10,2,2)}
  if(MAP_DRAW[P.map])MAP_DRAW[P.map](cx,cy);
  for(const g of GROUND)if(g.map===P.map&&!F['got_'+g.id]){const X=g.x*16+8-cx,Y=g.y*16+8-cy+(Math.floor(frame/500)%2);drawGem(ctx,g.k,X,Y);const t=Math.floor(frame/90)%16;if(t<3){ctx.fillStyle='#ffffff';ctx.fillRect(X+3,Y-6+t,1,3);ctx.fillRect(X+2,Y-5+t,3,1)}}
  const ents=visibleNPCs(P.map).map(n=>[n,n.id]);ents.push([P,'joueur']);ents.sort((a,b)=>a[0].py-b[0].py);
  for(const [e,s] of ents)drawEnt(e,s,cx,cy);
  drawWeather(M,cx,cy);
  if(z!==1)ctx.restore();
  if(HUD[P.map])HUD[P.map](cx,cy)}   // affichage par-dessus la scène (chrono du parcours de skate...)
/* Météo et ambiance par carte (champ weather des fichiers de cartes) : pluie, neige, brume, sombre (grotte). */
function drawWeather(M,cx,cy){const w=M.weather;
  if(M.outdoor&&w!=='sombre'&&w!=='penombre')drawNuit(M,cx,cy); // jour et nuit (pas sous terre) (src/temps.js) ; le jour reste pâle tant que l'aube faiblit
  if(!w||OPT.weather===0)return;const t=frame;
  if(w==='pluie'){ctx.fillStyle='rgba(60,80,140,.12)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(190,210,255,.55)';ctx.lineWidth=1;ctx.beginPath();
    for(let i=0;i<70;i++){const x=(hash(i,1,7)%W+t*.05+i*7)%(W+20)-10,y=(hash(i,2,7)%H+t*.35)%(H+20)-10;ctx.moveTo(x,y);ctx.lineTo(x-3,y+8)}ctx.stroke()}
  else if(w==='neige'){ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,.9)';
    for(let i=0;i<60;i++){const x=(hash(i,3,9)%W+Math.sin(t/900+i)*12+t*.01)%W,y=(hash(i,4,9)%H+t*(.03+(i%3)*.012))%H;ctx.fillRect(x,y,i%4?1:2,i%4?1:2)}}
  else if(w==='brume'){for(let k=0;k<3;k++){const ox=((t*.006*(k+1))%(W*2))-W;ctx.fillStyle='rgba(235,240,245,'+(.1+k*.04)+')';
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(ox+i*120+(k*40)%W,60+k*60+Math.sin(t/1500+k)*8,90,22,0,0,7);ctx.fill()}}}
  else if(w==='sable'){ctx.fillStyle='rgba(230,190,120,.08)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(240,215,160,.7)';
    for(let i=0;i<50;i++){const x=(W-((hash(i,7,5)%W)+t*(.12+(i%4)*.03))%(W+20))+10,y=(hash(i,8,5)%H+Math.sin(t/500+i)*6+H)%H;ctx.fillRect(x,y,i%3?2:3,1)}}
  else if(w==='petales'){for(let i=0;i<34;i++){const x=(hash(i,9,4)%W+Math.sin(t/900+i)*18+t*.012*(1+i%3))%W,y=(hash(i,10,4)%H+t*(.018+(i%4)*.006))%H;
      ctx.fillStyle=i%3?'rgba(255,190,210,.9)':'rgba(255,230,240,.9)';ctx.fillRect(x,y,2,1);ctx.fillRect(x+1,y+1,1,1)}}
  else if(w==='lucioles'){ctx.fillStyle='rgba(10,30,20,.18)';ctx.fillRect(0,0,W,H);
    for(let i=0;i<26;i++){const x=(hash(i,5,3)%W+Math.sin(t/1300+i*1.7)*22+W)%W,y=(hash(i,6,3)%H+Math.cos(t/1700+i)*16+H)%H,a=.35+.45*Math.max(0,Math.sin(t/400+i*2.3));
      ctx.fillStyle='rgba(255,240,140,'+(a*.35)+')';ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle='rgba(255,250,190,'+a+')';ctx.fillRect(x-1,y-1,2,2)}}
  else if(w==='penombre'){const px=P.px-cx+8,py=P.py-cy+6,g=ctx.createRadialGradient(px,py,60,px,py,230);g.addColorStop(0,'rgba(8,6,18,.15)');g.addColorStop(1,'rgba(8,6,18,.7)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}   // repaire : éclairé par des braseros
  else if(w==='sombre'){const px=P.px-cx+8,py=P.py-cy+6,L=F&&F.lanterne,g=ctx.createRadialGradient(px,py,L?44:26,px,py,L?170:120);/* la Lanterne éclaire plus loin */g.addColorStop(0,'rgba(8,6,18,0)');g.addColorStop(1,'rgba(8,6,18,.88)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
// drawTitle : src/titre.js
// Intro : la même falaise que l'écran titre, de nuit (le soleil ne se lève plus) ; Ysée y attend, sa lanterne allumée.
function drawIntro(){drawDecorAube(true);const g=ctx.createRadialGradient(146,166,4,146,166,40);g.addColorStop(0,'rgba(255,200,120,.35)');g.addColorStop(1,'rgba(255,200,120,0)');
  ctx.fillStyle=g;ctx.fillRect(100,124,92,70);drawChar('ysee','down',0,130,150,2)}
function drawEnd(){const ENDTXT={grain:' a obtenu l\'Emblème du Grain. La Pierre du Grain est sauve... pour l\'instant. Les Brouilleurs filent vers Montrempart.',
    rempart:' a obtenu l\'Emblème du Rempart, mais la Pierre a été volée. Le voleur a fui vers le Col des Brumes...',
    givre:' a obtenu l\'Emblème du Givre. Le Faussaire veut les huit Pierres le jour du Tournoi...',
    maree:' a obtenu l\'Emblème des Marées. Cinq emblèmes : le Tournoi de l\'Aube l\'attend, de l\'autre côté de la mer...',
    reflet:' a obtenu l\'Emblème des Reflets. Mais Sorel, le maître verrier de Mirelac, a disparu...'};
  const L=logoTexte(ENDTXT[endKind]?'BRAVO !':'MERCI !'),lx=Math.round((W-L.lw)/2);drawDecorAube(false,[zoneLogo(L,lx,14)]);ctx.drawImage(L,lx,14,L.lw,L.lh);
  if(team[0])drawFam(team[0].id,'front',132,62);
  const lines=wrap(ENDTXT[endKind]?pname+ENDTXT[endKind]:pname+' arrive au bout du chemin pour l\'instant. La suite arrive bientôt !',280);
  panneauTitre(12,128,296,22+lines.length*13);lines.forEach((l,i)=>txt(l,24,139+i*13,'#f4e8ff'));
  const s='Merci !   A : continuer';txt(s,(W-tw(s))/2,222,'#ffe6c0')}
let endKind='';
async function endScene(k){endKind=k||'';save();await fade(1,300);scene='end';music('title');await fade(0,300);await waitA();await fade(1,300);scene='world';music(mapMusic());resetMover(P);held.length=0;await fade(0,300)}
