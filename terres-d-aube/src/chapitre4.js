/* Chapitre 4 : Forêt des Lucioles, Mirelac et le Jardin des Reflets.
   Notions : symétrie axiale (compléter une figure, symétrique d'un point, axe oblique), médiatrice,
   angles (rapporteur, somme des angles d'un triangle), repérage (coordonnées, déplacements absolus et relatifs),
   probabilités (mécanique de combat Mirage, voir src/combat.js).
   Histoire : le Conseil avance le Tournoi « à la demande d'Anselme » ; Sorel, le verrier, a taillé de fausses
   Pierres d'Aube pour « F. » (indice 'verrier'). Dresseurs dans src/dresseurs.js, données dans src/data/. */

/* ---------- Givrepic : l'annonce du Conseil (en sortant du palais après Vesper) ---------- */
ON_ENTER.givrepic=async()=>{if(F.quest==='fin3'&&!F.conseil)await conseilScene()};
async function conseilScene(){await wait(250);
  await say('Devant le palais, un messager couvert de neige attend, une lettre scellée à la main. Malo est là, lui aussi.');
  await say('Message du Conseil des Champions, pour tous les Gardiens des Terres d\'Aube.','Messager du Conseil');
  await say('« Après les vols, le Conseil, réuni à la demande de Maître Anselme, avance le Tournoi de l\'Aube à la prochaine lune. »','Messager du Conseil');
  await say('« Chaque champion apportera sa Pierre au Sanctuaire, sous bonne garde, et le Rite sera fait sans attendre. Cette fois, cinq emblèmes suffiront pour concourir. »','Messager du Conseil');
  await say('Toutes les Pierres au même endroit, le même jour... C\'est exactement ce qu\'écrivait le Faussaire sur sa carte !','Malo');
  await say('Le Conseil a pensé à tout. Les champions garderont eux-mêmes leurs Pierres, jour et nuit.','Messager du Conseil');
  await say('Le messager repart aussitôt vers le col. Malo le regarde s\'éloigner, les sourcils froncés.');
  await say('Le Faussaire sait toujours tout à l\'avance. Et là, tout le monde fait exactement ce qu\'il veut. Ça ne me plaît pas.','Malo');
  await say('Il te manque deux emblèmes, '+N()+'. À l\'ouest, la Forêt des Lucioles descend jusqu\'à Mirelac, la ville du lac. Alba y garde la Pierre des Reflets.','Malo');
  await say('Moi, je reste ici : Iris m\'a demandé de l\'aider à garder la Pierre du Givre jusqu\'au départ. On se retrouve au Tournoi !','Malo');
  F.conseil=true;addIndice('conseil');setQuest('route4');save()}

/* ---------- Route 4 : le pont de bois sur le ruisseau ---------- */
MAP_DRAW.route4=(cx,cy)=>{const X=17*16-cx,Y=8*16-cy;ctx.fillStyle='#5a3418';ctx.fillRect(X-2,Y-3,36,38);ctx.fillStyle='#a8743a';ctx.fillRect(X-2,Y,36,32);
  ctx.fillStyle='#8a5a2a';for(let i=0;i<9;i++)ctx.fillRect(X-1+i*4,Y,1,32);ctx.fillStyle='#6a4020';ctx.fillRect(X-2,Y-3,36,3);ctx.fillRect(X-2,Y+32,36,3)};

/* ---------- TALK : personnages du chapitre 4 ---------- */
Object.assign(TALK,{
  async bucheron(){if(F.quest==='fin3'&&!F.conseil)return conseilScene();   // sauvegarde faite dehors, juste après Vesper
    await say('Le sentier de l\'ouest descend vers la Forêt des Lucioles. La neige l\'a enseveli cette nuit.','Bûcheron');
    await say('Je le dégage dès que j\'ai des nouvelles du palais. Avec ces Brouilleurs partout, je préfère attendre.','Bûcheron')},
  async bucheronne(){await say('Je ramasse le bois mort pour Givrepic. Avec ce qu\'ils ont vécu, ils en auront besoin tout l\'hiver !','Bûcheronne');
    await say('Cette nuit, des hommes masqués sont passés avec des caisses. Ça tintait comme de la vaisselle.','Bûcheronne')},
  async celeste(){
    if(!F.beat_alba){await say('Bonsoir... ou bonjour ? Sans soleil, je ne sais plus. Avec ma lunette, je mesure la hauteur des étoiles, en degrés.','Céleste');
      return say('Tu es '+GR('un Gardien','une Gardienne')+' ? Alors va d\'abord voir Alba, au Jardin des Reflets, sur l\'île du lac.','Céleste')}
    if(!F.billet){await say('Tu viens pour Sorel ? Hier soir, il est passé ici en courant, poursuivi par des hommes masqués.','Céleste');
      await say('En passant, il m\'a glissé ce billet dans la main, sans un mot. Le voici.','Céleste');
      F.billet=true;sfx('item');await waitA(()=>drawBillet(false));
      await say('Je n\'arrive pas à le lire. C\'est écrit la tête en bas... et retourner la feuille ne marche pas : les lettres restent à l\'envers !','Céleste');
      await say('Sorel répète toujours : « Pour lire un verrier, regarde son reflet. »','Céleste');setQuest('lire');save();return}
    if(!F.billetLu)return say('Le billet de Sorel ? « Pour lire un verrier, regarde son reflet. » Essaie au bord du lac.','Céleste');
    if(!F.sorel)return say('Tu as pu le lire ? Alors vite, suis ses indications. Les coordonnées de la place sont gravées sur les bords.','Céleste');
    await say('Sorel est sauf, grâce à toi. Ce soir, je pointerai ma lunette vers l\'ouest, vers la mer. On ne sait jamais.','Céleste')},
  async pecheuse(){await say('Le lac est si calme que je vois deux bouchons : le vrai, et son reflet la tête en bas !','Pêcheuse');
    if(!F.beat_alba)await say('Le Jardin des Reflets est sur l\'île, au bout de la jetée. Alba y garde la Pierre des Reflets.','Pêcheuse')},
  async tim(){if(F.sorel)return say('Le maître est revenu ! Il dit qu\'il ne taillera plus jamais une pierre pour un inconnu.','Tim');
    await say('Je suis Tim, l\'apprenti de Sorel. Il a disparu hier soir... Le four est froid, l\'atelier est fermé à clé.','Tim');
    await say('Tu as vu le vitrail, sur la façade ? C\'est lui qui l\'a fait : un triangle de verre, avec les angles gravés dessus.','Tim')},
  async mila(){await say('Tu sais quoi ? Quand je lève la main droite devant le lac, mon reflet lève... aussi la main droite ! Mais la tête en bas !','Mila')},
  async habitant4(){await say('Mirelac est la plus vieille ville des Terres d\'Aube. On raconte que le tout premier Rite a eu lieu ici, sur l\'île.','Habitant');
    await say('Le Sanctuaire n\'a été bâti qu\'après, loin à l\'ouest, de l\'autre côté de la mer.','Habitant')},
  async gardeml(){if(F.sorel&&!F.relais)return say('Sorel est sauf, mais Alba veut savoir qui a reçu sa première pierre. Va voir le relais des diligences de Halle-Grain avant de partir vers l\'ouest.','Garde de Mirelac');
    await say('La route de l\'ouest est fermée. Des hommes masqués y rôdent la nuit, avec des charrettes.','Garde de Mirelac');
    await say('Alba a demandé qu\'on ne laisse passer personne tant qu\'on ne sait pas ce qu\'ils transportent.','Garde de Mirelac')},
  async sorel(){await say('Merci, '+GR('Gardien','Gardienne')+'. Va à Port-Sablier, par la route de l\'ouest.','Sorel');
    await say('Et souviens-toi : mon verre est plus léger que la pierre d\'aube. Sur une balance, une fausse Pierre se trahit toujours.','Sorel')},
  async infirmiere4(){await say('Bienvenue au centre de soin de Mirelac. Ici, même le silence soigne.','Infirmière');
    await centreHeal({map:'centre_ml',x:4,y:4,dir:'up'},'Infirmière','Voilà, tes Familiers sont en pleine forme.')},
  marchand4(){return shop('Ninon','Bienvenue chez Ninon ! Mes Potions sont si claires qu\'on se voit dedans.')},
  async herboriste(){await say('Les reflets fatiguent les Familiers : ils voient double toute la journée. Laisse-moi les soigner avant Alba.','Herboriste');
    await healAnim();await say('Voilà. Bonne chance contre Alba.','Herboriste')}
});

/* ---------- Jardin des Reflets : 1. les mosaïques (compléter une figure par symétrie) ---------- */
// Chaque mosaïque : 6 × 6 cases. '.' = case à compléter ; 0 vide, 1 verre bleu, 2 verre doré.
// axe 'v' (vertical, entre les colonnes 3 et 4), 'h' (horizontal, entre les lignes 3 et 4), 'd' (diagonale).
const MOSAIQUES=[
  {axe:'v',g:['001...','012...','122...','012...','001...','200...']},
  {axe:'h',g:['200001','021100','002210','......','......','......']},
  {axe:'d',g:['2.....','10....','021...','0102..','20101.','002100']}];
const mosTiles={};   // tuiles posées par le joueur (gardées si on quitte la mosaïque)
function mosSol(m,r,c){const v=(rr,cc)=>+m.g[rr][cc];return m.axe==='v'?v(r,5-c):m.axe==='h'?v(5-r,c):v(c,r)}
function mosaicScreen(k){return new Promise(res=>{const m=MOSAIQUES[k],fixed=(r,c)=>m.g[r][c]!=='.';
  const t=mosTiles[k]=mosTiles[k]||m.g.map(row=>[...row].map(ch=>ch==='.'?0:+ch));
  let r=0,c=m.axe==='d'?1:m.axe==='v'?3:0;if(m.axe==='h')r=3;let done=0;
  const solved=()=>t.every((row,rr)=>row.every((v,cc)=>fixed(rr,cc)||v===mosSol(m,rr,cc)));
  ui={update(dt){if(done){done+=dt;if(done>900){ui=null;res(true)}return}
      if(take('up')){r=(r+5)%6;sfx('move')}if(take('down')){r=(r+1)%6;sfx('move')}if(take('left')){c=(c+5)%6;sfx('move')}if(take('right')){c=(c+1)%6;sfx('move')}
      if(take('b')||take('menu')){ui=null;res(false);return}
      if(take('a')){if(fixed(r,c)){syn('bump');return}t[r][c]=(t[r][c]+1)%3;sfx('accept');if(solved()){done=1;sfx('catch')}}},
    draw(){drawBox(8,6,304,228);txt('MOSAÏQUE '+(k+1)+' / 3',20,16,'#c84a2a');
      const x0=100,y0=34,cs=20,COL=['#f4f6fb','#4a8ae8','#e8b830'];
      for(let rr=0;rr<6;rr++)for(let cc=0;cc<6;cc++){const X=x0+cc*cs,Y=y0+rr*cs,v=t[rr][cc];
        ctx.fillStyle=OUT;ctx.fillRect(X,Y,cs,cs);ctx.fillStyle=fixed(rr,cc)?(v?COL[v]:'#c8cee0'):COL[v];ctx.fillRect(X+1,Y+1,cs-2,cs-2);
        if(v){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(X+3,Y+3,5,3)}
        if(fixed(rr,cc)){ctx.fillStyle='rgba(40,48,72,.35)';ctx.fillRect(X+cs-5,Y+cs-5,3,3)}}
      // l'axe de symétrie
      ctx.strokeStyle=done&&Math.floor(frame/150)%2?'#ffd23f':'#e04848';ctx.lineWidth=3;ctx.beginPath();
      if(m.axe==='v'){ctx.moveTo(x0+60,y0-6);ctx.lineTo(x0+60,y0+126)}else if(m.axe==='h'){ctx.moveTo(x0-6,y0+60);ctx.lineTo(x0+126,y0+60)}else{ctx.moveTo(x0-5,y0-5);ctx.lineTo(x0+125,y0+125)}
      ctx.stroke();ctx.lineWidth=1;
      if(!done&&Math.floor(frame/250)%2===0){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(x0+c*cs+1,y0+r*cs+1,cs-2,cs-2);ctx.lineWidth=1}
      wrap(done?'Symétrique ! Chaque tuile a son reflet, à la même distance de l\'axe.':'La ligne rouge doit devenir un axe de symétrie. Les cases à point sont déjà posées.',284).forEach((l,i)=>txt(l,18,168+i*12,done?'#2a8a3a':INK));
      txt('Flèches : bouger  A : couleur  B : quitter',18,212,'#7880a0')}}})}
PUZZLES.mosaique=async g=>{F.mos=F.mos||0;
  if(!F.mosIntro){F.mosIntro=true;await say('Une table de verre, devant le portail de haie. Trois mosaïques à moitié faites, et une plaque :');
    await say('« Complète chaque mosaïque pour que la ligne rouge soit un axe de symétrie. Chaque tuile a son reflet, de l\'autre côté, à la même distance. »')}
  while(F.mos<3){const ok=await mosaicScreen(F.mos);if(!ok)return say('Tu laisses la mosaïque. Tes tuiles restent en place. (Serrures : '+F.mos+' / 3)');
    F.mos++;sfx('catch');await say('La mosaïque est symétrique : une serrure s\'ouvre ! ('+F.mos+' / 3)');
    if(F.mos===3)await say('Même avec un axe en biais, ça marche : la tuile de la ligne 4, colonne 2 a son reflet à la ligne 2, colonne 4.')}
  F.gate_g8=true;await say('Les trois serrures sont ouvertes : le portail de haie s\'écarte.');save()};

/* ---------- Jardin des Reflets : 2. le canal (symétrique d'un point) ---------- */
// Axe : le milieu du canal (colonne 14). Le reflet de la case (x, y) est la case (28 - x, y).
const RUNES=[{x:17,y:22},{x:20,y:18},{x:24,y:21}];
const STATUES_CANAL=[[3,18],[7,20],[10,17],[11,23],[2,23],[6,23]];   // mêmes positions que dans src/cartes/jardin.js
const inCanal=(x,y)=>y>=16&&y<=24&&x<=13,inLant=(x,y)=>y>=5&&y<=14;
PUZZLES.reflets=async g=>{if((F.runes||[]).length>=3){F.gate_g9=true;return}
  await say('Un portail de haie, sans serrure. Une plaque : « Allume les trois runes de l\'autre rive. Toi, tu ne peux pas traverser le canal... mais ton reflet, si. »')};
/* ---------- Jardin des Reflets : 3. les lanternes (médiatrice) ---------- */
const TOUR_A={x:8,y:9},TOUR_B={x:12,y:11};
const d2=(x,y,T)=>(x-T.x)**2+(y-T.y)**2,dStr=v=>fmt(Math.round(Math.sqrt(v)*10)/10);
PUZZLES.lanternes=async g=>{if(F.mediatrice){F.gate_g10=true;return}
  await say('Une barrière de lumière ferme l\'estrade d\'Alba. Une plaque : « Allume trois lanternes, chacune à égale distance des deux tours. »')};
MAP_STEP.jardin=(x,y)=>{
  if(F.gate_g8&&!F.canalIntro&&inCanal(x,y)){F.canalIntro=true;run(async()=>{await say('Au bord du canal, ton reflet apparaît sur l\'autre rive.');
    await say('Sur l\'autre rive, trois runes éteintes. Ton reflet, lui, peut marcher dessus.')});return true}
  if(F.gate_g8&&!F.gate_g9&&inCanal(x,y)){const i=RUNES.findIndex(r=>r.x===28-x&&r.y===y);
    if(i>=0&&!(F.runes||[]).includes(i)){F.runes=(F.runes||[]).concat(i);run(async()=>{sfx('catch');
      await say('Ton reflet se pose sur une rune : elle s\'allume ! ('+F.runes.length+' / 3)');
      if(F.runes.length===1)await say('Tu es à '+(14-x)+' cases du milieu du canal ; ton reflet aussi, de l\'autre côté. Le reflet d\'un point est toujours à la même distance de l\'axe.');
      if(F.runes.length===3){F.gate_g9=true;sfx('accept');await say('Les trois runes brillent ensemble. Au nord-ouest, le portail de haie s\'ouvre.');save()}});return true}}
  if(F.gate_g9&&!F.lantIntro&&inLant(x,y)&&!F.mediatrice){F.lantIntro=true;run(async()=>{await say('Deux tours, A et B, reliées à ta ceinture par des cordes. Les cordes mesurent ta distance à chaque tour.');
    await say('Une plaque : « Allume trois lanternes, chacune exactement à la même distance des deux tours. » Appuie sur A là où tu veux poser une lanterne.')});return true}};
MAP_ACT.jardin=(x,y,tx,ty,eau)=>{if(eau||!F.gate_g9||F.mediatrice||!inLant(x,y))return;
  return async()=>{const a=d2(x,y,TOUR_A),b=d2(x,y,TOUR_B);F.lant=F.lant||[];
    const c=await choose(['Poser une lanterne','Laisser'],{prompt:'Ici : tour A à '+dStr(a)+' m, tour B à '+dStr(b)+' m.'});if(c!==0)return;
    if(F.lant.includes(x+','+y))return say('Il y a déjà une lanterne ici.');
    if(a!==b){syn('bump');F.lantRate=(F.lantRate||0)+1;await say('La flamme vacille et s\'éteint : '+dStr(a)+' m d\'un côté, '+dStr(b)+' m de l\'autre. Il faut exactement la même distance.');
      if(F.lantRate===3)await say('Astuce : commence par le point qui est pile au milieu, entre les deux tours.');return}
    F.lant.push(x+','+y);sfx('catch');await say('La lanterne s\'allume : '+dStr(a)+' m de chaque tour ! ('+F.lant.length+' / 3)');
    if(F.lant.length<3)return;
    F.mediatrice=true;F.gate_g10=true;sfx('accept');
    await say('Regarde : tes trois lanternes sont alignées ! Tous les points à égale distance des deux tours forment une droite : la MÉDIATRICE du segment qui les relie.');
    await say('Elle coupe ce segment en son milieu, et à angle droit. Devant l\'estrade, la barrière de lumière s\'efface.');save()}};
MAP_DRAW.jardin=(cx,cy)=>{
  // zone 1 : mosaïque décorative au sol (symétrique par rapport à l'axe vertical)
  const PAT=['011110','122221','120021','122221','011110'];
  PAT.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='0')return;const X=(18+i)*16-cx,Y=(27+j)*16-cy;ctx.fillStyle=OUT;ctx.fillRect(X+2,Y+2,12,12);ctx.fillStyle=v==='1'?'#4a8ae8':'#e8b830';ctx.fillRect(X+3,Y+3,10,10)}));
  // zone 2 : axe du canal, runes, reflet du joueur
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(14*16+8-cx,16*16-cy);ctx.lineTo(14*16+8-cx,25*16-cy);ctx.stroke();ctx.setLineDash([]);
  // reflets des statues de la rive ouest, de l'autre côté du canal
  ctx.globalAlpha=.35;for(const [sx,sy] of STATUES_CANAL)bl(ctx,'house',4,15,(28-sx)*16-cx,sy*16-cy);ctx.globalAlpha=1;
  const lit=F.runes||[];RUNES.forEach((r,i)=>{const X=r.x*16-cx,Y=r.y*16-cy,on=lit.includes(i)||F.gate_g9;
    if(on){ctx.globalAlpha=.55+.3*Math.sin(frame/200+i);ctx.fillStyle='#ffd23f';ctx.fillRect(X-3,Y-3,22,22);ctx.globalAlpha=1}
    ctx.fillStyle=OUT;ctx.beginPath();ctx.moveTo(X+8,Y+1);ctx.lineTo(X+15,Y+8);ctx.lineTo(X+8,Y+15);ctx.lineTo(X+1,Y+8);ctx.fill();
    ctx.fillStyle=on?'#fff6c0':'#7880a0';ctx.beginPath();ctx.moveTo(X+8,Y+3);ctx.lineTo(X+13,Y+8);ctx.lineTo(X+8,Y+13);ctx.lineTo(X+3,Y+8);ctx.fill()});
  if(P.map==='jardin'&&inCanal(Math.round(P.px/16),Math.round(P.py/16))){const row=P.moving?((P.step%2)*2+(P.t<.5?0:1)):0,d=P.dir==='left'?'right':P.dir==='right'?'left':P.dir;
    ctx.globalAlpha=.5;drawChar('joueur',d,row,448-P.px-cx,P.py-cy-3);ctx.globalAlpha=1}
  // zone 3 : lanternes, cordes, médiatrice
  const ctr=T=>[T.x*16+8-cx,T.y*16+8-cy];
  for(const k of F.lant||[]){const [lx,ly]=k.split(',').map(Number),X=lx*16-cx,Y=ly*16-cy;ctx.globalAlpha=.35+.15*Math.sin(frame/180+lx);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(X+8,Y+8,11,0,7);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle=OUT;ctx.fillRect(X+5,Y+3,6,10);ctx.fillStyle='#ffe066';ctx.fillRect(X+6,Y+4,4,8);ctx.fillStyle='#fff6c0';ctx.fillRect(X+7,Y+6,2,3)}
  if(F.mediatrice){const [ax,ay]=ctr(TOUR_A),[bx,by]=ctr(TOUR_B),mx=(ax+bx)/2,my=(ay+by)/2;
    ctx.strokeStyle='rgba(255,230,120,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mx+2.75*16,my-5.5*16);ctx.lineTo(mx-2.25*16,my+4.5*16);ctx.stroke();   // limitée à la zone des lanternes
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.setLineDash([])}
  else if(F.gate_g9&&P.map==='jardin'&&inLant(0,Math.round(P.py/16))){const px=P.px+8-cx,py=P.py+6-cy;
    ctx.strokeStyle='rgba(120,70,30,.85)';ctx.lineWidth=1;for(const T of [TOUR_A,TOUR_B]){const [x,y]=ctr(T);ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(px,py);ctx.stroke()}
    const x=Math.round(P.px/16),y=Math.round(P.py/16),t='A : '+dStr(d2(x,y,TOUR_A))+' m   B : '+dStr(d2(x,y,TOUR_B))+' m';drawBox(4,4,tw(t)+20,22);txt(t,14,11,INK)}
  for(const [T,n] of [[TOUR_A,'A'],[TOUR_B,'B']]){const [x,y]=ctr(T);ctx.fillStyle=OUT;ctx.fillRect(x-5,y-30,11,11);ctx.fillStyle='#f2eaf1';ctx.fillRect(x-4,y-29,9,9);txt(n,x-3,y-28,INK)}};

/* ---------- Mirelac : la place des Repères, le vitrail, le billet de Sorel, le cadran ---------- */
// Place des Repères : la case (X ; Y) est la tuile (2 + X, 21 - Y) ; X de 1 à 8 (vers l'est), Y de 1 à 6 (vers le nord).
const placeXY=(x,y)=>x>=3&&x<=10&&y>=15&&y<=20?[x-2,21-y]:null;
const SOREL_XY=[6,4];   // fontaine (3 ; 2), 3 pas vers l'est → (6 ; 2), tourner à gauche (vers le nord), 2 pas → (6 ; 4)
MAP_DRAW.mirelac=(cx,cy)=>{
  ctx.strokeStyle='rgba(60,40,20,.28)';ctx.lineWidth=1;
  for(let i=0;i<=8;i++){const X=(3+i)*16-cx;ctx.beginPath();ctx.moveTo(X,15*16-cy);ctx.lineTo(X,21*16-cy);ctx.stroke()}
  for(let j=0;j<=6;j++){const Y=(15+j)*16-cy;ctx.beginPath();ctx.moveTo(3*16-cx,Y);ctx.lineTo(11*16-cx,Y);ctx.stroke()}
  const lab=(t,X,Y)=>{ctx.fillStyle=OUT;ctx.fillRect(X+3,Y+3,10,10);ctx.fillStyle='#f2eaf1';ctx.fillRect(X+4,Y+4,8,8);txt(t,X+5,Y+5,INK)};
  for(let i=1;i<=8;i++)lab(String(i),(2+i)*16-cx,21*16-cy);
  for(let j=1;j<=6;j++)lab(String(j),2*16-cx,(21-j)*16-cy);
  // fontaine
  {const X=5*16-cx,Y=19*16-cy;ctx.fillStyle=OUT;ctx.fillRect(X+1,Y+3,14,12);ctx.fillStyle='#a8b0c0';ctx.fillRect(X+2,Y+4,12,10);ctx.fillStyle='#4aa8e0';ctx.fillRect(X+4,Y+6,8,6);
    const k=Math.floor(frame/200)%3;ctx.fillStyle='#d8f0ff';ctx.fillRect(X+7,Y+1-k,2,4+k);ctx.fillRect(X+5+k,Y+8,2,1)}
  // vitrail de la verrerie (façade)
  {const X=15*16-cx,Y=16*16-cy;ctx.fillStyle=OUT;ctx.beginPath();ctx.moveTo(X+8,Y-1);ctx.lineTo(X+16,Y+14);ctx.lineTo(X,Y+14);ctx.fill();
    ctx.fillStyle='#4a8ae8';ctx.beginPath();ctx.moveTo(X+8,Y+2);ctx.lineTo(X+14,Y+13);ctx.lineTo(X+2,Y+13);ctx.fill();ctx.fillStyle='#e8b830';ctx.fillRect(X+6,Y+8,4,4)}
  if(F.sorel){const X=8*16-cx,Y=17*16-cy;ctx.fillStyle=OUT;ctx.fillRect(X+2,Y+2,12,12);ctx.fillStyle='#3a2a1a';ctx.fillRect(X+3,Y+3,10,10)}};
// Le vitrail : un triangle dont deux angles sont gravés (50° et 60°) ; le troisième se calcule (70°).
function drawVitrail(){drawBox(8,6,304,190);txt('LE VITRAIL DE SOREL',20,16,'#c84a2a');
  // Triangle à l'échelle : BC = 120, angles 60° en B et 70° en C, donc AB = 120 × sin 70° / sin 50°.
  const B=[56,180],C=[176,180],AB=120*Math.sin(70*Math.PI/180)/Math.sin(50*Math.PI/180),A=[B[0]+AB*Math.cos(Math.PI/3),B[1]-AB*Math.sin(Math.PI/3)];
  ctx.fillStyle='rgba(74,138,232,.35)';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.lineTo(...C);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineWidth=1;
  txt('50°',A[0]-11,A[1]+20,'#c84a2a');txt('60°',B[0]+14,B[1]-13,'#c84a2a');txt('?',C[0]-20,C[1]-13,'#c84a2a');
  ['Un triangle','de verre.','','Deux angles','sont gravés :','50° et 60°.','','Le troisième,','non.'].forEach((l,i)=>txt(l,200,44+i*13))}
MAPS.mirelac.inter['15,17']=async()=>{await waitA(drawVitrail);
  if(!F.billetLu)return say('Le vitrail de la verrerie. La forme est parfaite, mais il manque une mesure.');
  await say('Le cadran de la trappe demande « les trois angles du vitrail » : celui du haut, celui d\'en bas à gauche, celui d\'en bas à droite.')};
// Le billet est écrit symétriquement par rapport à un axe horizontal : on le lit dans le reflet du lac.
const BILLET=['Si tu lis ceci, tu sais lire les','reflets. Je me cache sous la','place des Repères. Départ : la','fontaine, en (3 ; 2). Fais 3 pas','vers l\'est, tourne à gauche, puis','fais encore 2 pas. Le cadran','s\'ouvre avec les trois angles du','vitrail de mon atelier.   Sorel'];
function drawBillet(reflet){const paper=(y,flip)=>{drawBox(14,y,292,98);ctx.save();if(flip){ctx.translate(0,2*y+98);ctx.scale(1,-1)}
    wrap(BILLET.join(' ').replace(/ +Sorel$/,''),268).concat(['Sorel']).forEach((l,i,a)=>txt(l,i===a.length-1?296-tw(l):24,y+8+i*11,'#3a2a5a'));ctx.restore()};
  if(!reflet){paper(40,true);txt('(écrit la tête en bas, et les lettres à l\'envers)',16,150,'#fff');return}
  paper(6,true);ctx.fillStyle='#2a5a8a';ctx.fillRect(0,110,W,130);paper(122,false);
  ctx.fillStyle='rgba(120,190,240,.25)';for(let i=0;i<9;i++){const y=124+i*11+Math.sin(frame/300+i)*1;ctx.fillRect(14,y,292,1)}}
MAP_ACT.mirelac=(x,y,tx,ty,eau)=>{
  if(eau&&F.billet&&!F.billetLu)return async()=>{await say(N()+' tient le billet au-dessus de l\'eau immobile...');await waitA(()=>drawBillet(true));
    F.billetLu=true;sfx('catch');await say('Dans le reflet, l\'écriture se remet à l\'endroit ! Le lac fait miroir : ce qui est au-dessus se retrouve en dessous, à la même distance.');
    setQuest('billet');save()};
  if(eau)return;
  const p=placeXY(x,y);if(!p||!F.billetLu||F.sorel)return;
  if(p[0]!==SOREL_XY[0]||p[1]!==SOREL_XY[1])return ()=>say('Cette dalle est bien scellée. Tu es en ('+p[0]+' ; '+p[1]+'). Relis le billet : depuis la fontaine, en (3 ; 2)...');
  return async()=>{await say('Une dalle sonne creux sous tes pieds. Dessous : une trappe, fermée par un cadran à trois aiguilles.');
    if(!F.cadranIntro){F.cadranIntro=true;await say('Sur le cadran : « Les trois angles du vitrail, dans l\'ordre : en haut, en bas à gauche, en bas à droite. »')}
    if(await cadranScreen())await sorelScene();else await say('Tu laisses le cadran. Les aiguilles retombent à 0°.')}};
// Cadran : un rapporteur et une aiguille à placer (pas de valeur affichée : on lit la graduation).
function cadranScreen(){return new Promise(res=>{const target=[50,60,70],NOMS=['en haut','en bas à gauche','en bas à droite'];let k=0,a=0,msg='',fails=0;
  ui={update(){if(take('left')){a=Math.min(180,a+5);sfx('move')}if(take('right')){a=Math.max(0,a-5);sfx('move')}if(take('up')){a=Math.min(180,a+1);sfx('move')}if(take('down')){a=Math.max(0,a-1);sfx('move')}
      if(take('b')||take('menu')){ui=null;res(false);return}
      if(take('a')){if(a===target[k]){sfx('accept');k++;a=0;msg='';if(k===3){sfx('catch');ui=null;res(true)}}
        else{syn('bump');a=0;if(k===2)fails++;msg=k===2&&fails>=1?'Dans un triangle, les trois angles font 180° en tout.':'L\'aiguille retombe : ce n\'est pas l\'angle du vitrail.'}}},
    draw(){drawBox(8,6,304,228);txt('CADRAN DE LA TRAPPE',20,16,'#c84a2a');txt('Aiguille '+(k+1)+' : l\'angle '+NOMS[Math.min(k,2)],20,30);
      const ox=160,oy=166,R=104;ctx.fillStyle='#f4ecd8';ctx.beginPath();ctx.arc(ox,oy,R,Math.PI,0);ctx.fill();ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(ox,oy,R,Math.PI,0);ctx.lineTo(ox-R,oy);ctx.stroke();
      for(let d=0;d<=180;d+=5){const r=d*Math.PI/180,L=d%30===0?12:d%10===0?8:4,c=Math.cos(r),s=Math.sin(r);ctx.beginPath();ctx.moveTo(ox+c*R,oy-s*R);ctx.lineTo(ox+c*(R-L),oy-s*(R-L));ctx.stroke();
        if(d%30===0){const t=String(d);txt(t,ox+c*(R-24)-tw(t)/2,oy-s*(R-24)-4-(d%180===0?9:0),'#7880a0')}}
      ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+R,oy);ctx.stroke();   // côté fixe (0°)
      for(let i=0;i<k;i++){const r=target[i]*Math.PI/180;ctx.strokeStyle='#48a040';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+Math.cos(r)*(R-6),oy-Math.sin(r)*(R-6));ctx.stroke()}
      if(k<3){const r=a*Math.PI/180;ctx.strokeStyle='#e04848';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+Math.cos(r)*(R-4),oy-Math.sin(r)*(R-4));ctx.stroke();
        ctx.lineWidth=1;ctx.strokeStyle='#e04848';ctx.beginPath();ctx.arc(ox,oy,22,-r,0);ctx.stroke()}
      ctx.lineWidth=1;ctx.fillStyle=OUT;ctx.fillRect(ox-3,oy-3,6,6);
      if(msg)wrap(msg,284).forEach((l,i)=>txt(l,18,184+i*12,'#d04040'));
      txt('Gauche/droite : 5°   Haut/bas : 1°',18,204,'#7880a0');txt('A : valider   B : quitter',18,216,'#7880a0')}}})}
async function sorelScene(){sfx('catch');await say('Clac ! Les trois aiguilles s\'alignent et la trappe s\'ouvre. Une échelle descend dans le noir...');
  await fade(1,300);F.sorel=true;await wait(350);await fade(0,300);
  await say('« Ne me faites pas de mal ! » Un homme aux mains couvertes de petites cicatrices remonte de la cave. C\'est Sorel, le maître verrier.');
  await say('Tu as lu mon billet dans le lac... Alors tu n\'es pas l\'un d\'eux. Pardon, j\'ai cru qu\'ils revenaient.','Sorel');
  await say('Il y a deux lunes, un client m\'a commandé huit pierres de verre doré, sur des plans parfaits.','Sorel');
  await say('Il signait « F. », d\'une écriture fine et régulière. J\'ai livré la première pierre au relais de Halle-Grain, sans poser de questions.','Sorel');
  await say('Hier seulement, j\'ai compris : ces pierres ont exactement la forme des Pierres d\'Aube. Des copies ! J\'ai refusé de livrer les autres.','Sorel');
  await say('Cette nuit, des hommes masqués ont tout emporté. Je les ai entendus : les caisses partent par bateau, de Port-Sablier, à l\'ouest.','Sorel');
  await say('Si une de mes copies a déjà pris la place d\'une vraie Pierre... personne ne l\'a remarqué. Elle brille moins, c\'est tout. On la croirait ternie.','Sorel');
  await say('Mais écoute bien : mon verre est plus léger que la pierre d\'aube. Sur une balance, une fausse Pierre se trahit toujours.','Sorel');
  await say('Le relais des diligences de Halle-Grain tient un registre de tous les colis. Lui saura qui a reçu ma première pierre.','Sorel');
  addIndice('verrier');setQuest('relais');save()}
