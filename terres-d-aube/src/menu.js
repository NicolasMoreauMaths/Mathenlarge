/* Menu, Carnet, Carte de Gardien */
/* ---------- menu ---------- */
const DEX=Object.keys(FAM);   // ordre du Carnet : les 9 premiers, puis les familles du pack « Monsters » (stades à la suite)
const silCache={};function silhouette(id){if(silCache[id])return silCache[id];const img=IM['ff_'+id];if(!img)return null;const [c,x]=mk(img.width,img.height);x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#3a4060';x.fillRect(0,0,c.width,c.height);return silCache[id]=c}
function carnetScreen(){return new Promise(res=>{const n=DEX.length;ui={i:0,update(){if(take('left')){this.i=(this.i+n-1)%n;sfx('move')}if(take('right')){this.i=(this.i+1)%n;sfx('move')}
    if(take('up')){this.i=(this.i-4+n)%n;sfx('move')}if(take('down')){this.i=this.i+4<n?this.i+4:this.i%4;sfx('move')}
    if(take('b')||take('menu')){ui=null;res(-1);return}if(take('a')){const id=DEX[this.i];if((F.seen||[]).includes(id)){ui=null;res(this.i)}else syn('bump')}},
  draw(){const seen=F.seen||[],caught=F.caught||[];drawBox(4,4,312,232);txt('CARNET DE GARDIEN',16,13,'#c84a2a');const st='Vus '+seen.length+'/'+n+'  Liés '+caught.length;txt(st,304-tw(st),13,'#7880a0');
    // 12 Familiers par page (4 × 3) : la page suit le curseur
    const pg=Math.floor(this.i/12),np=Math.ceil(n/12);if(np>1){const t='Page '+(pg+1)+'/'+np;txt(t,304-tw(t),220,'#7880a0')}
    DEX.forEach((id,k)=>{if(Math.floor(k/12)!==pg)return;const j=k%12,cx=12+(j%4)*75,cy=26+Math.floor(j/4)*64;ctx.fillStyle=k===this.i?'#ffe9b8':'#eef2fa';ctx.fillRect(cx,cy,71,61);if(k===this.i){ctx.strokeStyle='#c84a2a';ctx.lineWidth=2;ctx.strokeRect(cx+1,cy+1,69,59)}
      const sv=seen.includes(id),img=sv?IM['ff_'+id]:silhouette(id);if(img)ctx.drawImage(img,0,0,img.width,img.height,cx+16+(40-img.width*.72)/2,cy+2+(40-img.height*.72),img.width*.72,img.height*.72);
      const nm=sv?FAM[id].name:'???';const w=tw(nm);txt(nm,cx+36-Math.min(w,68)/2,cy+46,INK);if(caught.includes(id)&&IM.ui_gem_blue)ctx.drawImage(IM.ui_gem_blue,cx+58,cy+3,8,8);
      txt(String(k+1),cx+4,cy+5,'#9aa2bc')});
    txt('A : fiche   B : retour',16,220,'#7880a0')}}})}
async function carnetLoop(){for(;;){const k=await carnetScreen();if(k<0)return;const id=DEX[k],f=makeFam(id),own=(F.caught||[]).includes(id);
  await say(FAM[id].name+' (type '+FAM[id].type+'). '+FAM[id].desc+(FAM[id].evo?' Il évolue au niveau '+FAM[id].evo.niv+'.':'')+(own?' Tu en as déjà lié un.':' Tu ne l\'as pas encore lié.'),null,()=>famCard(f,true))}}
function cardScreen(){return waitA(()=>{drawBox(16,14,288,190);ctx.fillStyle='#ffe9b8';ctx.fillRect(20,18,280,22);txt('CARTE DE GARDIEN',30,25,'#c84a2a');
    ctx.fillStyle='#e8eef8';ctx.fillRect(34,50,60,60);drawChar('joueur','down',Math.floor(frame/300)%4,40,54,3);
    const t=Math.floor((F.time||0)/60000),hh=Math.floor(t/60),mm=String(t%60).padStart(2,'0');
    [['Nom',pname],['Écus',fmtP(F.money||0)],['Vus',(F.seen||[]).length+' / '+DEX.length],['Liés',String((F.caught||[]).length)],['Temps',hh+' h '+mm]].forEach(([k,v],i)=>{txt(k,110,52+i*13,'#7880a0');txt(v,170,52+i*13)});
    txt('EMBLÈMES',30,124,'#7880a0');const got=F.badges||[];
    for(let i=0;i<8;i++){const x=40+i*32,y=142,b=BADGES[i],has=!!b&&got.includes(b.id);ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,22,22);ctx.fillStyle=has?'#e8b830':'#c8cee0';ctx.fillRect(x,y,20,20);
      if(has){if(b.sx!=null)bl(ctx,b.img,b.sx,b.sy,x+2,y+2);else if(IM[b.img])ctx.drawImage(IM[b.img],x+3,y+3)}}
    const gb=BADGES.filter(b=>got.includes(b.id));
    txt(!gb.length?'Aucun emblème pour l\'instant.':gb.length===1?gb[0].name+' ('+gb[0].ville+')':'Emblèmes : '+gb.map(b=>b.short).join(', '),30,174);txt('A : retour',30,186,'#7880a0')})}
function openMenu(){sfx('menu');run(async()=>{for(;;){const labels=['QUÊTE','ÉQUIPE'];if(F.carnet)labels.push('CARNET','TYPES','MONDE','CARTE');labels.push('SAC');if(F.hasBox)labels.push('BOÎTE');labels.push('OPTIONS','SAUVER','FERMER');
  const IC={'QUÊTE':0,'ÉQUIPE':1,'CARNET':2,'TYPES':3,'MONDE':4,'CARTE':5,'SAC':6,'BOÎTE':7,'OPTIONS':8,'SAUVER':9,'FERMER':10};   // assets/ui/menu_icones.png
  let c0=await choose(labels,{x:206,y:6,w:108,cancel:true,icons:labels.map(l=>({tile:['menu_icones',IC[l],0]}))},drawHorloge);if(c0<0)break;const lab=labels[c0];
  if(lab==='CARNET'){await carnetLoop();continue}if(lab==='TYPES'){await typeChart();continue}if(lab==='CARTE'){await cardScreen();continue}
  if(lab==='OPTIONS'){await optionsLoop();continue}if(lab==='BOÎTE'){await boxMenu();continue}
  if(lab==='QUÊTE'){await questScreen();continue}
  if(lab==='MONDE'){if(await worldMap())break;continue}
  if(lab==='ÉQUIPE'){await teamLoop();continue}
  if(lab==='SAC'){await bagLoop();continue}
  if(lab==='SAUVER'){const ok=save();if(ok)sfx('sauver');await say(ok?'Partie sauvegardée !':'Impossible de sauvegarder dans ce navigateur.');continue}
  break}})}
// Équipe : consultable depuis le menu ou directement avec la touche E.
async function teamLoop(){if(!team.length)return say('Tu n\'as pas encore de Familier.');
  for(;;){const j=await chooseTeam('ÉQUIPE',true,true);if(j<0)break;const c2=await choose(['RÉSUMÉ','EN TÊTE','RETOUR'],{cancel:true,x:206,y:120,w:108});
    if(c2===0)await say(team[j].name+(team[j].pv>0?' est prêt à combattre.':' est K.O. Va le faire soigner !'),null,()=>famCard(team[j]));
    else if(c2===1&&j>0){const f=team.splice(j,1)[0];team.unshift(f);await say(f.name+' passe en tête de l\'équipe.')}}}
function openTeam(){run(teamLoop)}
// Le SAC (catégories, objets, utilisation) est dans src/objets.js.
// Trousse de soin : 3 soins complets de toute l'équipe, hors combat ; rechargée au centre de soin.
async function useKit(){if(!F.kit)return say('La Trousse de soin est vide. Fais-la recharger dans un centre de soin.');
  if(team.every(f=>f.pv>=f.pvMax))return say('Tes Familiers sont déjà en pleine forme.');
  F.kit--;await healAnim();await say('Toute l\'équipe est soignée ! Il reste '+F.kit+' soin'+(F.kit>1?'s':'')+' dans la Trousse ('+F.kit+'/3).')}
// Boîte de Gardien : déposer ou reprendre des Familiers, depuis n'importe où.
async function boxMenu(){F.box=F.box||[];for(;;){
  const c=await choose(['DÉPOSER','REPRENDRE','RETOUR'],{cancel:true,prompt:'BOÎTE DE GARDIEN\nÉquipe : '+team.length+'/6   Dans la Boîte : '+F.box.length,x:196,y:110,w:118});
  if(c===0){if(team.length<=1){await say('Garde au moins un Familier avec toi !');continue}
    const j=await chooseTeam('Qui déposes-tu dans la Boîte ?',true,true);if(j<0)continue;const f=team.splice(j,1)[0];
    F.box.push({id:f.id,pv:f.pv,lvl:f.lvl,xp:f.xp,...(f.surnom?{surnom:f.surnom}:{})});sfx('accept');await say(f.name+' rejoint la Boîte de Gardien.');save();continue}
  if(c===1){if(!F.box.length){await say('La Boîte est vide.');continue}if(team.length>=6){await say('Ton équipe est complète (6 Familiers). Dépose d\'abord un Familier.');continue}
    let page=0;for(;;){const per=7,sl=F.box.slice(page*per,page*per+per),lab=sl.map(b=>(b.surnom||FAM[b.id].name)+'\tN.'+b.lvl);
      const more=F.box.length>(page+1)*per;if(more)lab.push('Suivants');lab.push('Retour');
      const k=await choose(lab,{cancel:true,prompt:'Qui reprends-tu ?',x:150,y:6,w:164});
      if(k<0||lab[k]==='Retour')break;if(lab[k]==='Suivants'){page++;continue}
      const b=F.box.splice(page*per+k,1)[0],f=makeFam(b.id,b.lvl);f.pv=Math.min(b.pv,f.pvMax);f.xp=b.xp||0;if(b.surnom){f.surnom=b.surnom;f.name=b.surnom}team.push(f);sfx('accept');
      await say(f.name+' rejoint ton équipe !');save();break}continue}
  break}}
// Table des types (menu TYPES, ou MENU pendant un combat).
const TYPES_ORDER=['Flamme','Onde','Sève','Roche','Vent','Éclair','Ombre','Cristal'];
function typeChart(){return waitA(()=>{drawBox(4,4,312,232);txt('TABLE DES TYPES',14,13,'#c84a2a');
  TYPES_ORDER.forEach((t,k)=>{const x=84+k*28;ctx.fillStyle=TCOL[t];ctx.fillRect(x,28,26,11);const a=t.slice(0,3).toUpperCase();txt(a,x+13-tw(a)/2,30,'#fff')});
  TYPES_ORDER.forEach((ta,r)=>{const y=46+r*19;typeTag(ta,12,y-2);
    TYPES_ORDER.forEach((td,k)=>{const m=mult(ta,td),x=84+k*28;const s=m===1?'·':multStr(m);
      if(m!==1){ctx.fillStyle=m>=2?'#d6f2d0':m===0?'#f6d2d2':'#fbe6c8';ctx.fillRect(x,y-3,26,14)}
      txt(s,x+13-tw(s)/2,y,m>=2?'#2a8a3a':m===0?'#d04040':m<1?'#b8661a':'#b0b8cc')})});
  txt('Ligne : l\'attaque.  Colonne : la défense.  · : ×1',12,199,'#7880a0');txt('2 : super efficace   ½ : peu efficace   0 : sans effet',12,210,'#7880a0');
  const pied='A : ton équipe     B : retour';txt(pied,306-tw(pied),221,'#3a6ac8')},true).then(b=>b?null:couvertureScreen())}
// Couverture de l'équipe : pour chaque type de Familier, le meilleur coup de l'équipe ; et ses faiblesses.
const TYPES_FAM=()=>TYPES_ORDER.filter(t=>Object.values(FAM).some(b=>b.type===t));
function meilleurCoup(t,eq){let b={m:-1,f:null};for(const f of eq)for(const a of f.atk){if(a.eff||!a.pow)continue;const m=mult(a.type,t);if(m>b.m)b={m,f,a}}return b}
const craignent=(t,eq)=>eq.filter(f=>mult(t,f.type)>=2);
function drawCouverture(eq,titre){drawBox(4,4,312,232);txt(titre||'TON ÉQUIPE : QUI FRAPPE FORT ?',14,13,'#c84a2a');
  const T=TYPES_FAM();let trous=0;
  T.forEach((t,r)=>{const y=32+r*17;txt('Contre',14,y+2,INK);typeTag(t,66,y);const b=meilleurCoup(t,eq);
    if(b.m>=2){ctx.fillStyle='#d6f2d0';ctx.fillRect(140,y-2,168,14);txt('×2  '+b.f.name,146,y+2,'#2a8a3a')}
    else{trous++;ctx.fillStyle=b.m<1?'#f6d2d2':'#eef0f6';ctx.fillRect(140,y-2,168,14);txt('×'+multStr(Math.max(0,b.m))+'  rien de mieux',146,y+2,b.m<1?'#d04040':'#7880a0')}});
  // le type qui menace le plus de Familiers de l'équipe
  const pire=T.map(t=>[t,craignent(t,eq).length]).sort((a,b)=>b[1]-a[1])[0];let y=32+T.length*17+4;
  const L=[[pire&&pire[1]>=2?'Attention : '+pire[1]+' de tes Familiers craignent le type '+pire[0]+'.':'Aucun type ne menace plusieurs de tes Familiers.',pire&&pire[1]>=2?'#c84a2a':'#2a8a3a'],
    [trous?'Une équipe équilibrée frappe fort (×2) contre chaque type.':'Bravo : ton équipe a une réponse ×2 à chaque type !',trous?'#7880a0':'#2a8a3a']];
  for(const [l,c] of L)for(const w of wrap(l,290)){txt(w,14,y,c);y+=11}
  txt('A : retour',236,221,'#7880a0')}
function couvertureScreen(){return waitA(()=>drawCouverture(team))}
// Avant un champion : ses Familiers (type ; nom si déjà vu) et le meilleur coup de ton équipe contre chacun.
// Rend true pour combattre, false pour revenir plus tard (le champion attend).
function drawPlan(T,foes){drawBox(4,4,312,232);txt('PLAN DE BATAILLE',14,13,'#c84a2a');
  txt(T.name+' : '+foes.length+' Familiers.',14,28,INK);
  let trous=[];foes.forEach((f,i)=>{const y=44+i*19;typeTag(f.type,14,y);const vu=(F.seen||[]).includes(f.id);txt((vu?f.name:'???')+' N'+f.lvl,84,y+2,INK);
    const b=meilleurCoup(f.type,team),ok=b.m>=2;if(!ok&&!trous.includes(f.type))trous.push(f.type);
    ctx.fillStyle=ok?'#d6f2d0':'#f6d2d2';ctx.fillRect(192,y-2,118,14);txt(ok?'×2 '+b.f.name:'×'+multStr(Math.max(0,b.m))+' seulement',196,y+2,ok?'#2a8a3a':'#d04040')});
  let y=44+foes.length*19+8;const lignes=['À droite : le meilleur coup de ton équipe contre chacun.'];
  if(team.length<3)lignes.push('Un champion use vite un Familier seul : viens à trois ou plus !');
  if(trous.length)lignes.push('Personne ne frappe fort contre : '+trous.join(', ')+'. Un Familier qui le bat t\'aiderait (BOÎTE, ou capture).');
  else lignes.push('Ton équipe a une réponse à chacun : change de Familier selon l\'adversaire.');
  for(const l of lignes)for(const w of wrap(l,288)){txt(w,14,y,'#7880a0');y+=11}
  txt('A : suite',240,221,'#7880a0')}
async function planBataille(T,foes){await waitA(()=>drawPlan(T,foes));
  const c=await choose(['Combattre !','Pas encore'],{prompt:GR('Prêt','Prête')+' à affronter '+T.name+' ?'});
  if(c===0)return true;await say('Prends ton temps. Je t\'attends ici.',T.name);return false}


// Écran QUÊTE : objectif principal (les Brouilleurs) et objectif secondaire (le Tournoi de l'Aube).
// Indices (les plus anciens d'abord : on suit l'enquête dans l'ordre), autant par page que la hauteur le permet.
const indiceH=id=>INDICES[id]?17+Math.min(4,wrap(INDICES[id].texte,276).length)*11:0;
async function questScreen(){await questPage();const pages=[];let cur=[],h=0;
  for(const id of F.indices||[]){const ih=indiceH(id);if(cur.length&&h+ih>172){pages.push(cur);cur=[];h=0}cur.push(id);h+=ih}if(cur.length)pages.push(cur);
  for(let k=0;k<pages.length;k++)await indicesPage(pages[k],k+1,pages.length)}
function indicesPage(ids,page,pages){return waitA(()=>{drawBox(8,8,304,224);txt('INDICES SUR LES BROUILLEURS',20,18,'#c84a2a');let y=36;
  for(const id of ids){const I=INDICES[id];if(!I)continue;txt(I.lieu,20,y,'#7880a0');y+=11;for(const l of wrap(I.texte,276).slice(0,4)){txt(l,20,y);y+=11}y+=6}
  txt((pages>1?'Page '+page+'/'+pages+'   ':'')+'A : '+(page<pages?'suite':'retour'),20,212,'#7880a0')})}
function questPage(){return waitA(()=>{drawBox(8,8,304,212);txt('QUÊTE',20,18,'#c84a2a');{const n=(F.indices||[]).length,t=n?'A : indices ('+n+')':'A : retour';txt(t,300-tw(t),18,n?'#c84a2a':'#7880a0')}
  txt('OBJECTIF',20,34,'#7880a0');wrap(QUESTS[F.quest]||QUESTS.reveil,276).slice(0,4).forEach((l,i)=>txt(l,20,46+i*12));
  txt('Défis des habitants : '+(F.defis||[]).length+' / '+DEFIS.length,20,100,'#2a8a3a');
  txt('TOURNOI DE L\'AUBE',20,118,'#7880a0');const got=(F.badges||[]).length;
  const TE=tournoiEmblemes();
  wrap(F.conseil?'Le Conseil l\'a avancé : '+TE+' emblèmes suffisent. Les Pierres y seront toutes réunies... et le Faussaire aussi.':'Seuls les Gardiens qui ont '+TE+' emblèmes peuvent y entrer.',276).forEach((l,i)=>txt(l,20,130+i*12));
  for(let i=0;i<TE;i++){const x=20+i*26,y=186,b=BADGES[i],has=!!b&&(F.badges||[]).includes(b.id);ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,22,22);ctx.fillStyle=has?'#e8b830':'#c8cee0';ctx.fillRect(x,y,20,20);
    if(has){if(b.sx!=null)bl(ctx,b.img,b.sx,b.sy,x+2,y+2);else if(IM[b.img])ctx.drawImage(IM[b.img],x+3,y+3)}}
  txt(got+' / '+TE,240,192)})}

/* Carte du monde (menu MONDE) : la carte dessinée avec le pack Larchrow (tools/build_monde.py ; 3 images pour
   l'animation de la mer, des drapeaux, du phare). Le curseur passe d'un lieu découvert à l'autre (flèches : le
   plus proche dans cette direction) et la carte défile pour le suivre. Repères : drapeau = ville, rond = route ou
   lieu, épingle = tu es ici, « ! » = l'objectif de l'histoire (QUETE_LIEU). Avec le laissez-passer (F.diligence),
   A sur une ville déjà visitée : la diligence nous y emmène. Renvoie true si on a voyagé (le menu se ferme). */
function mui(n,x,y,w,h){const I=IM.monde_ui;if(I)ctx.drawImage(I,MONDE_UI[n]*16,0,w||16,h||16,Math.round(x),Math.round(y),w||16,h||16)}
// Cadre parchemin du pack (9 morceaux répétés), au moins 32 × 32.
function parchemin(x,y,w,h){if(!IM.monde_ui)return drawBox(x,y,w,h);x=Math.round(x);y=Math.round(y);
  for(let yy=y+16;yy<y+h-16;yy+=16)for(let xx=x+16;xx<x+w-16;xx+=16)mui('frame_c',xx,yy,Math.min(16,x+w-16-xx),Math.min(16,y+h-16-yy));
  for(let xx=x+16;xx<x+w-16;xx+=16){const cw=Math.min(16,x+w-16-xx);mui('frame_n',xx,y,cw,16);mui('frame_s',xx,y+h-16,cw,16)}
  for(let yy=y+16;yy<y+h-16;yy+=16){const ch=Math.min(16,y+h-16-yy);mui('frame_w',x,yy,16,ch);mui('frame_e',x+w-16,yy,16,ch)}
  mui('frame_nw',x,y);mui('frame_ne',x+w-16,y);mui('frame_sw',x,y+h-16);mui('frame_se',x+w-16,y+h-16)}
// Bannière du pack, centrée en (cx, y), avec un titre.
function banniere(s,cx,y){const n=Math.max(1,Math.ceil((tw(s)+8)/16)),w=(n+2)*16,x=Math.round(cx-w/2);
  mui('banner_l',x,y);for(let i=0;i<n;i++)mui('banner_m',x+16+i*16,y);mui('banner_r',x+16+n*16,y);txt(s,Math.round(cx-tw(s)/2),y+5,'#5a2e14')}
// Taille du repère sous le curseur (une ville fait 2 × 2 cases, le château 3 × 3, la ruine 2 × 1).
const TAILLE_REPERE={montrempart:50,halle:34,givrepic:34,mirelac:34,grotte:34,portsablier:34,ruines:34};
const lieuConnu=l=>(F.vu||[]).includes(l.id)||(l.cache&&(F.indices||[]).includes('carte'));
function worldMap(){noteLieu();return new Promise(res=>{const ici=lieuDe(P.map),choix=LIEUX.filter(lieuConnu),obj=LIEUX.find(l=>l.id===QUETE_LIEU[F.quest]);
  const villeAr=l=>BADGES.find(b=>b.ville===l.nom);let msg='',msgT=0;
  const cible=id=>{const p=MONDE_POS[id];return[Math.max(0,Math.min(MONDE_W-W,p[0]-W/2)),Math.max(0,Math.min(MONDE_H-168,p[1]-88))]};
  const U={sel:(ici||choix[0]||LIEUX[0]).id,cx:0,cy:0};[U.cx,U.cy]=cible(U.sel);
  const pick=(dx,dy)=>{const a=MONDE_POS[U.sel];let best=null,bs=1e9;
    for(const l of choix){if(l.id===U.sel)continue;const b=MONDE_POS[l.id],vx=b[0]-a[0],vy=b[1]-a[1],along=vx*dx+vy*dy,perp=Math.abs(vx*dy-vy*dx);
      if(along<=0)continue;const s=along+perp*2;if(s<bs){bs=s;best=l}}
    if(best){U.sel=best.id;msg='';sfx('move')}};
  ui=Object.assign(U,{update(dt){dt=dt||16;
      if(take('left'))pick(-1,0);if(take('right'))pick(1,0);if(take('up'))pick(0,-1);if(take('down'))pick(0,1);
      const [tx,ty]=cible(U.sel),k=Math.min(1,dt/110);U.cx+=(tx-U.cx)*k;U.cy+=(ty-U.cy)*k;if(msgT>0)msgT-=dt;
      if(take('b')||take('menu')){ui=null;res(false);return}
      if(take('a')){const v=LIEUX.find(l=>l.id===U.sel);
        if(!v||!v.ville||v===ici||!F.diligence){if(v&&v.ville&&v!==ici&&!F.diligence){msg='Il te faut le laissez-passer des diligences.';msgT=2500;syn('bump')}return}
        ui=null;run(async()=>{sfx('accept');await fade(1,350);const a=v.arrivee;P.map=a.map;P.x=a.x;P.y=a.y;P.dir=a.dir;resetMover(P);wasMoving=false;music(mapMusic());
          await wait(200);await fade(0,350);await say('La diligence te dépose à '+v.nom+'.')});res(true)}},
    draw(){const cx=Math.round(U.cx),cy=Math.round(U.cy),img=IM['monde'+(Math.floor(frame/420)%3)];
      ctx.fillStyle='#1e4486';ctx.fillRect(0,0,W,H);if(img)ctx.drawImage(img,-cx,-cy);
      const at=(id,f)=>{const p=MONDE_POS[id];f(p[0]-cx,p[1]-cy)},bob=Math.round(Math.sin(frame/180)*1.5);
      if(F.quest==='sud'||F.beat_vesper4)at('baie',(x,y)=>{mui(Math.floor(frame/300)%2?'arrow_marker_f1':'arrow_marker',x+56,y+40+bob);txt('Terres du Sud',x+30,y+58,'#f4f0e4')});
      for(const l of choix)at(l.id,(x,y)=>{if(l===ici||l===obj)return;if(l.ville)mui(['flag_marker','flag_marker_f1','flag_marker_f2'][Math.floor(frame/180+l.x)%3],x-4,y-22);else mui('node_visited',x-8,y-8)});
      if(obj&&(!obj.cache||lieuConnu(obj)))at(obj.id,(x,y)=>mui(Math.floor(frame/330)%2?'quest_marker_f1':'quest_marker',x-(obj===ici?-6:8),y-30+bob));
      if(ici)at(ici.id,(x,y)=>mui('pin',x-8,y-24+bob));
      // curseur : les 4 coins de la pièce du pack, écartés autour du repère (une ville fait 2 × 2 cases, le château 3 × 3)
      at(U.sel,(x,y)=>{const c=Math.floor(frame/380)%2?'cursor_f1':'cursor',I=IM.monde_ui;if(!I)return;const s=TAILLE_REPERE[U.sel]||18,
        o=MONDE_UI[c]*16,x0=Math.round(x-s/2),y0=Math.round(y-s/2);
        for(const [dx,dy] of [[0,0],[8,0],[0,8],[8,8]])ctx.drawImage(I,o+dx,dy,8,8,x0+(dx?s-8:0),y0+(dy?s-8:0),8,8)});
      banniere('TERRES D\'AUBE',W/2,4);
      // cartouche : le lieu sous le curseur
      const v=LIEUX.find(l=>l.id===U.sel),br=v&&villeAr(v);parchemin(4,168,312,70);
      if(v){txt(v.nom,15,178,'#5a2e14');const tag=v.ville?'Ville':v.id==='baie'?'En mer':v.cache?'Île':'Lieu';txt(tag,305-tw(tag),178,'#8a6a40');
        ctx.fillStyle='rgba(90,46,20,.35)';ctx.fillRect(15,188,290,1);
        wrap(msgT>0?msg:v.desc||'',290).slice(0,2).forEach((l,i)=>txt(l,15,192+i*10,msgT>0?'#a83a2a':'#3a2a1a'));
        const etat=[];if(v===ici)etat.push('Tu es ici');if(obj===v)etat.push('Objectif');if(br)etat.push(hasBadge(br.id)?'Emblème obtenu':'Emblème à gagner');
        txt(etat.join(' · '),15,214,'#2a6a3a');
        const h=F.diligence&&v.ville&&v!==ici?'A : diligence  B : retour':'B : retour';txt(h,305-tw(h),225,'#8a6a40')}}});})}
