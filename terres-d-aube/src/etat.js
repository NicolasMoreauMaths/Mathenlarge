/* État de la partie */
/* ---------- état ---------- */
let F,items,team,pname,P,scene='boot',ui=null,busy=false,fadeA=0,flashA=0,B=null;
function orbTaken(id){if(!F||!F.starter)return false;return id===F.starter||(F.maloPick&&id===COUNTER[F.starter])}
function newState(){F={heure:8*60,jour:1,run:false,starter:null,maloPick:false,metYsee:false,battleDone:false,won:false,carnet:false,secret:false};items={demi:0,quart:0,potion:0};team=[];pname='Alex';
  P={map:'chambre',x:3,y:4,dir:'down'};resetMover(P)}
/* Genre du héros, demandé par Ysée au début : F.genre = 'g' ou 'f' (ancienne sauvegarde sans F.genre : déduit de
   l'allure). GR('prêt', 'prête') rend la forme qui convient au héros, pour accorder les dialogues. */
function genre(){if(F&&F.genre)return F.genre;const L=F&&F.look&&typeof LOOKS!=='undefined'&&LOOKS[F.look.base];return L?L.genre:'g'}
const GR=(m,f)=>genre()==='f'?f:m;
function resetMover(e){e.px=e.x*16;e.py=e.y*16;e.moving=false;e.t=0;e.step=e.step||0;
  // le héros posé sur la terre (porte, voyage, retour au centre de soin) n'est plus dans sa barque
  if(typeof P!=='undefined'&&e===P&&typeof F!=='undefined'&&F&&F.enBarque&&typeof MAPS!=='undefined'&&MAPS[P.map]&&tAt(MAPS[P.map],P.x,P.y)!=='W')F.enBarque=false}
const NPC0=NPCS.map(n=>({...n}));
function resetNPCs(){NPCS.forEach((n,i)=>{Object.assign(n,NPC0[i]);resetMover(n);n.timer=1000+Math.random()*2000})}
function visibleNPCs(map){return NPCS.filter(n=>n.map===map&&(!n.show||n.show()))}
