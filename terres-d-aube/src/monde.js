/* Monde : déplacements, rencontres, interactions */
function gateAt(map,x,y){return GATES.find(g=>g.map===map&&g.x===x&&g.y===y&&!F['gate_'+g.id])}
function groundAt(map,x,y){return GROUND.find(g=>g.map===map&&g.x===x&&g.y===y&&!F['got_'+g.id])}
/* ---------- monde ---------- */
function tileAt(M,x,y){return tAt(M,x,y)}
function occupied(map,x,y,self){if(groundAt(map,x,y)||(typeof GATES!=='undefined'&&gateAt(map,x,y)))return true;if(self!==P&&P.map===map&&((P.x===x&&P.y===y)||(P.moving&&P.tx===x&&P.ty===y)))return true;
  return visibleNPCs(map).some(n=>n!==self&&((n.x===x&&n.y===y)||(n.moving&&n.tx===x&&n.ty===y)))}
// Obstacles qui bougent (caisses du repaire) et poussée : SOLIDE_DYN[carte](x, y), POUSSE[carte](x, y, dx, dy) -> true si poussé.
const SOLIDE_DYN={},POUSSE={};
function blocked(map,x,y,self){const M=MAPS[map];if(tAt(M,x,y)===null)return true;return M.solid[y][x]||occupied(map,x,y,self)||!!(SOLIDE_DYN[map]&&SOLIDE_DYN[map](x,y))}
function startMove(e,d,ms){const [dx,dy]=DV[d];e.dir=d;e.fx=e.x;e.fy=e.y;e.tx=e.x+dx;e.ty=e.y+dy;e.moving=true;e.t=0;e.ms=ms;e.step++}
function advance(e,dt){if(!e.moving)return false;e.t+=dt/e.ms;if(e.t>=1){e.moving=false;e.x=e.tx;e.y=e.ty;e.px=e.x*16;e.py=e.y*16;return true}
  e.px=(e.fx+(e.tx-e.fx)*e.t)*16;e.py=(e.fy+(e.ty-e.fy)*e.t)*16;return false}
let turnT=0,wasMoving=false;
// Planche à roulettes (F.skate, donnée par Zack à Halle-Grain) : dehors seulement, bien plus rapide que la course.
function surSkate(){const M=MAPS[P.map];return !!(F&&F.enSkate&&F.skate&&!F.enBarque&&M&&M.outdoor&&M.ground!=='grotte')}   // pas dans les grottes
async function basculerSkate(bavard){if(!F.skate)return;if(F.enBarque)return say('Une planche à roulettes, en mer ? Elle coulerait comme une pierre !');
  if(!F.enSkate&&(!MAPS[P.map].outdoor||MAPS[P.map].ground==='grotte'))return say('Pas de planche à roulettes à l\'intérieur ! On la reprend dehors.');
  F.enSkate=!F.enSkate;sfx(F.enSkate?'accept':'move');if(F.enSkate&&!F.skateVu){F.skateVu=true;await say('Tu montes sur ta planche. (R pour en descendre.)')}else if(bavard)await say(F.enSkate?'Tu montes sur ta planche.':'Tu descends de ta planche.')}
// Barque (F.barque, donnée par Gaspard à Port-Sablier) : sur les cartes navigables (M.navigable), A face à l'eau pour
// embarquer ; on navigue sur l'eau (W) libre ; aborder une case de terre où l'on peut marcher, c'est débarquer.
// F.voile (le gardien du phare) : la barque va plus vite. Rencontres en mer : table M.mer, comme les herbes hautes.
function eauLibre(map,x,y){const M=MAPS[map];if(tAt(M,x,y)!=='W')return false;const o=objAt(M,x,y);
  return !(o&&o.solid)&&!occupied(map,x,y,P)&&!(SOLIDE_DYN[map]&&SOLIDE_DYN[map](x,y))}
function debarquer(){F.enBarque=false;if(!F.debarqueVu){F.debarqueVu=true;run(()=>say('Tu tires la barque sur le rivage. (A face à l\'eau pour repartir.)'))}}
async function embarquer(M,tx,ty){const opts=['Prendre la barque'].concat(F.canne?['Pêcher']:[]).concat(['Rien']);
  const c=await choose(opts,{prompt:'La mer. Ta barque t\'attend au bord de l\'eau.'});
  if(opts[c]==='Pêcher')return pecher(M);if(opts[c]!=='Prendre la barque')return;
  F.enSkate=false;F.enBarque=true;sfx('accept');startMove(P,P.dir,200);await waitStill(P);
  if(!F.embarqueVu){F.embarqueVu=true;await say('Tu sautes dans la barque. Aborde une plage pour descendre.'+(F.canne?' Tu peux aussi pêcher depuis la barque.':''))}}
async function merEncounter(){const M=MAPS[P.map],L=rencontresDuMoment(M.mer);if(!L.length)return;const tot=L.reduce((a,w)=>a+w[1],0);let r=Math.random()*tot,id=L[0][0],lv=10;
  for(const [k,w,a,b2] of L){if((r-=w)<0){id=k;lv=a+Math.floor(Math.random()*(b2-a+1));break}}
  await say('Quelque chose bouge sous la barque...');const res=await battle({foe:makeFam(formeAuNiveau(id,lv),lv),wild:true});if(res==='lose')await blackout()}
function updateWorld(dt){
  if(advance(P,dt))onStep();
  for(const n of visibleNPCs(P.map)){advance(n,dt);if(!busy&&!ui&&n.wander&&!n.moving){n.timer-=dt;if(n.timer<=0){n.timer=1500+Math.random()*2500;
    const d=DIRS[Math.floor(Math.random()*4)],[dx,dy]=DV[d],nx=n.x+dx,ny=n.y+dy,[x0,y0,x1,y1]=n.wander;n.dir=d;
    if(nx>=x0&&nx<=x1&&ny>=y0&&ny<=y1&&!blocked(n.map,nx,ny,n))startMove(n,d,260)}}
    if(guetteur(n)&&!busy&&!ui&&!n.moving){n.regard=(n.regard==null?1200+Math.random()*1800:n.regard)-dt;
      if(n.regard<=0){n.regard=1500+Math.random()*1500;const ds=DIRS.filter(d=>d!==n.dir&&vueLibre(n,d)>=2);if(ds.length)n.dir=ds[Math.floor(Math.random()*ds.length)]}}}
  // un dresseur qui guette repère aussi le joueur immobile (il s'est retourné vers lui, ou on s'est arrêté juste à côté)
  if(!P.moving&&!busy&&!ui)for(const n of visibleNPCs(P.map))if(guetteur(n)&&sees(n))return run(()=>trainerEncounter(n));
  if(P.moving||busy||ui)return;
  if(take('menu'))return openMenu();
  if(take('team'))return openTeam();
  if(take('skate'))return run(basculerSkate);
  if(take('a'))return interact();
  const d=heldDir();
  if(!d){wasMoving=false;turnT=0;return}
  if(d!==P.dir&&!wasMoving){P.dir=d;turnT=90;return}
  if(turnT>0){turnT-=dt;return}
  const [dx,dy]=DV[d];P.dir=d;
  const running=F.run&&(OPT.run?!bHeld:bHeld);
  if(F.enBarque&&tAt(MAPS[P.map],P.x+dx,P.y+dy)==='W'){if(eauLibre(P.map,P.x+dx,P.y+dy)){startMove(P,d,F.voile?70:110);wasMoving=true}
    else{if(frame-lastBump>320){lastBump=frame;syn('bump')}wasMoving=false}return}
  if(!blocked(P.map,P.x+dx,P.y+dy,P)){if(F.enBarque)debarquer();startMove(P,d,surSkate()?(F.roulements?54:66):running?95:170);wasMoving=true}
  else if(POUSSE[P.map]&&POUSSE[P.map](P.x+dx,P.y+dy,dx,dy)){startMove(P,d,170);wasMoving=true}
  else{const M=MAPS[P.map];if(d==='down'&&tileAt(M,P.x,P.y)==='E'){const w=M.warps[P.x+','+P.y];if(w)return doWarp(w)}
    if(frame-lastBump>320){lastBump=frame;syn('bump')}wasMoving=false}}
let lastBump=0;
function onStep(){const M=MAPS[P.map];const w=M.warps[P.x+','+P.y];
  // Un passage peut demander un objet clé (need : drapeau de F) ; sinon on recule d'un pas.
  if(w&&w.need&&!F[w.need]){const [dx,dy]=DV[P.dir];P.x-=dx;P.y-=dy;resetMover(P);held.length=0;wasMoving=false;return run(()=>say(w.refus||'Impossible de passer par ici pour l\'instant.'))}
  if(w&&tileAt(M,P.x,P.y)!=='E')return doWarp(w);
  // Glace : on glisse dans la même direction jusqu'à un obstacle ou la fin de la glace (pas de rencontre en glissant).
  if(tileAt(M,P.x,P.y)==='i'){const [dx,dy]=DV[P.dir];if(!blocked(P.map,P.x+dx,P.y+dy,P)){startMove(P,P.dir,110);return}}
  if(P.map==='village'&&P.y<=1&&!F.carnet)return run(timeoStop);
  if(MAP_STEP[P.map]){const r=MAP_STEP[P.map](P.x,P.y);if(r)return r}
  for(const n of visibleNPCs(P.map))if(n.trainer&&!F[n.trainer.flag]&&sees(n))return run(()=>trainerEncounter(n));
  if(encensPas())return;
  if(F.enBarque&&M.mer&&!F.encens&&tileAt(M,P.x,P.y)==='W'&&firstAlive()>=0){safeSteps++;if(safeSteps>=4&&Math.random()<.08){safeSteps=0;held.length=0;wasMoving=false;return run(merEncounter)}return}
  if(M.wild&&!F.encens&&(M.wildAll||M.tall.has(P.x+','+P.y))&&firstAlive()>=0){safeSteps++;if(safeSteps>=3&&Math.random()<.13){safeSteps=0;held.length=0;wasMoving=false;return run(wildEncounter)}}}
let safeSteps=0;
// TALK_PRIO[id]() : vrai si le personnage a d'abord quelque chose d'important à dire (un cadeau, l'histoire) ;
// son dialogue passe alors avant son défi facultatif (rempli par src/monde2.js).
const TALK_PRIO={};
/* Dresseurs qui guettent : ceux qui ont une vue d'au moins 2 cases (pas les champions, à qui l'on parle, ni les gardes d'un
   passage étroit, portée 1, ni les dresseurs de mer) se tournent toutes les 1,5 à 3 s vers une autre direction dégagée,
   et remarquent qui passe juste à côté d'eux. Figés pendant les tests automatiques (window.__tests), sauf demande. */
function guetteur(n){return !!(n.trainer&&n.trainer.range>=2&&!n.trainer.reste&&!n.trainer.fixe&&!F[n.trainer.flag]&&!(window.__tests&&!window.__guetteurs))}
function vueLibre(n,d){const M=MAPS[n.map],[dx,dy]=DV[d];let k=0;for(let i=1;i<=n.trainer.range;i++){const x=n.x+dx*i,y=n.y+dy*i;if(tAt(M,x,y)===null||M.solid[y][x])break;k++}return k}
function sees(n){if(guetteur(n)&&Math.abs(P.x-n.x)+Math.abs(P.y-n.y)===1){n.dir=P.x>n.x?'right':P.x<n.x?'left':P.y>n.y?'down':'up';return true}
  const M=MAPS[n.map],[dx,dy]=DV[n.dir];for(let d=1;d<=n.trainer.range;d++){const x=n.x+dx*d,y=n.y+dy*d;if(P.x===x&&P.y===y)return true;
  if(tAt(M,x,y)===null||(M.solid[y][x]&&!(n.trainer.mer&&tAt(M,x,y)==='W'&&!(objAt(M,x,y)||{}).solid)))return false}return false}   // dresseur de mer : il voit par-dessus l'eau
function waitStill(e){return new Promise(r=>{const f=()=>{if(!e.moving)r();else requestAnimationFrame(f)};f()})}
async function trainerEncounter(n,talked){held.length=0;wasMoving=false;const T=TRAINER[n.id];
  if(!talked){n.emote=true;sfx('dresseur');await wait(800);n.emote=false;
    if(!n.trainer.reste)while(Math.abs(n.x-P.x)+Math.abs(n.y-P.y)>1){startMove(n,n.dir,200);await waitStill(n)}   // reste : il appelle de loin (sur un îlot, face à la mer)
    P.dir=OPP[n.dir]}
  await T.pre(n);const foes=T.foes();
  if((T.end||T.plan)&&!(await planBataille(T,foes)))return;   // champion : plan de bataille, on peut revenir plus tard
  const res=await battle({tid:n.id,foes,trainer:T.name,taunt:T.taunt,money:T.money,music:T.music});
  if(res==='win'){await T.post(n);if(n.show){await fade(1,250);F[n.trainer.flag]=true;await wait(150);await fade(0,250)}else F[n.trainer.flag]=true;save();if(T.end)await endScene(T.end)}else await blackout()}
async function wildEncounter(){const M=MAPS[P.map],L=rencontresDuMoment(M.wild);if(!L.length)return;const tot=L.reduce((a,w)=>a+w[1],0);let r=Math.random()*tot,id=L[0][0];
  let lv=4;for(const [k,w,a,b2] of L){if((r-=w)<0){id=k;lv=a+Math.floor(Math.random()*(b2-a+1));break}}
  const res=await battle({foe:makeFam(formeAuNiveau(id,lv),lv),wild:true});if(res==='lose')await blackout()}
async function blackout(){const h=F.heal||{map:'maison',x:2,y:5,dir:'up',who:'Maman'};await fade(1,400);P.map=h.map;P.x=h.x;P.y=h.y;P.dir=h.dir;resetMover(P);heal();music(mapMusic());await wait(300);await fade(0,400);
  if(h.who==='Maman'){await say('Te voilà ! Tes Familiers sont épuisés... je m\'en occupe.','Maman');await say('Voilà, ils sont en pleine forme !','Maman')}
  else await say('Tu as couru jusqu\'au dernier lieu de soin. Tes Familiers sont soignés.',h.who)}
function lieuDe(map){return LIEUX.find(l=>l.maps.includes(map))}
function noteLieu(){const l=lieuDe(P.map);if(l){F.vu=F.vu||[];if(!F.vu.includes(l.id))F.vu.push(l.id)}}
function doWarp(w){run(async()=>{const M2=MAPS[w.map];if(M2&&!M2.outdoor)sfx('porte');else sfx('sortie');await fade(1,180);P.map=w.map;P.x=w.x;P.y=w.y;P.dir=w.dir;resetMover(P);wasMoving=false;music(mapMusic());noteLieu();await fade(0,180);if(F.carnet)save();
  if(w.map==='atelier'&&!F.metYsee)await yseeIntro();
  if(w.map==='maison'&&!F.run)await momGift();
  if(ON_ENTER[w.map])await ON_ENTER[w.map]()})}
function interact(){const [dx,dy]=DV[P.dir],tx=P.x+dx,ty=P.y+dy;
  const n=visibleNPCs(P.map).find(n=>n.x===tx&&n.y===ty&&!n.moving);
  if(n){n.dir=OPP[P.dir];if(n.trainer&&!n.talkFirst)return run(()=>F[n.trainer.flag]?TRAINER[n.id].after(n):trainerEncounter(n,true));{const dfi=defiFor(n.id);if(dfi&&!(TALK_PRIO[n.id]&&TALK_PRIO[n.id]()))return run(()=>defiTalk(dfi))}return run(()=>TALK[n.id](n))}
  const gt=gateAt(P.map,tx,ty);if(gt)return run(()=>gateScript(gt));
  {const o0=objAt(MAPS[P.map],tx,ty);if(o0&&o0.counter){const n2=visibleNPCs(P.map).find(q=>q.x===tx+dx&&q.y===ty+dy);if(n2){n2.dir=OPP[P.dir];return run(()=>TALK[n2.id](n2))}}}
  const gi=groundAt(P.map,tx,ty);if(gi)return run(async()=>{F['got_'+gi.id]=true;items[gi.k]=(items[gi.k]||0)+gi.n;sfx('item');await say(N()+' a trouvé '+itemNom(gi.k,gi.n)+' !')});
  const M=MAPS[P.map],k=tx+','+ty;if(M.inter[k])return run(M.inter[k]);
  const o=objAt(M,tx,ty);if(o&&o.t)return run(()=>say(o.t));if(tAt(M,tx,ty)==='W'){const f=MAP_ACT[P.map]&&MAP_ACT[P.map](P.x,P.y,tx,ty,true);if(f)return run(f);
    if(F.barque&&!F.enBarque&&M.navigable&&eauLibre(P.map,tx,ty))return run(()=>embarquer(M,tx,ty));if(F.canne&&M.outdoor)return run(()=>pecher(M));if(M.waterText)return run(()=>say(M.waterText))}
  {const f=MAP_ACT[P.map]&&MAP_ACT[P.map](P.x,P.y,tx,ty);if(f)return run(f)}}
