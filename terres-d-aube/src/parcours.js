/* Le parcours de Zack (Halle-Grain) : une course chronométrée en planche à roulettes, dans les rues de la ville.
   Départ à côté de Zack (24, 19) ; 4 drapeaux à franchir dans l'ordre (une « porte » = une ligne de cases en
   travers de la rue : sud, ouest, nord, est), puis l'arrivée (repasser la ligne x = 25 entre y = 15 et 19).
   Maths : la première fois, la longueur du parcours d'après le plan de Zack (1,6 hm + 45 m + 0,9 dam + 0,086 km =
   300 m : conversions de longueurs) ; après chaque course, l'avance ou le retard sur le record de Zack
   (soustraction de décimaux au dixième : 12,3 − 10,4 = 1,9). Chrono affiché par HUD.halle ; record F.parcoursRecord
   (en dixièmes de seconde). Médailles (src/minijeux.js) au temps : bronze, argent, or (or : les Roulements d'or,
   F.roulements, la planche va encore plus vite). Course annulée au-delà de 2 minutes ou si l'on quitte la ville. */
const PORTES=[{nom:'Sud',r:[16,23,16,27]},{nom:'Ouest',r:[2,14,9,14]},{nom:'Nord',r:[14,2,14,3]},{nom:'Est',r:[27,13,31,13]},{nom:'Arrivée',r:[25,15,25,19]}];
const ZACK_RECORD=104;                       // dixièmes de seconde (10,4 s)
const PARCOURS_TEMPS={bronze:160,argent:125,or:100};   // dixièmes ; mesurés sur un tour parfait (tests/parcours.js)
const parcours={actif:false,k:0,t0:0,fin:0};
const dans=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
const dixiemes=ms=>Math.round(ms/100);
const fmtS=d=>fmtD(d/10,1)+' s';
MAP_STEP.halle=(x,y)=>{if(!parcours.actif)return;
  if(performance.now()-parcours.t0>120000){parcours.actif=false;run(()=>say('Plus de deux minutes... Zack a rangé son chronomètre. Reviens le voir pour un nouvel essai.'));return true}
  const p=PORTES[parcours.k];if(!dans(p.r,x,y))return;
  parcours.k++;sfx('accept');
  if(parcours.k===PORTES.length){parcours.actif=false;parcours.fin=dixiemes(performance.now()-parcours.t0);held.length=0;wasMoving=false;run(finParcours);return true}};
// Quitter la ville annule la course (le chrono ne tourne que dans Halle-Grain).
const _doWarpParcours=doWarp;
doWarp=w=>{if(parcours.actif&&w.map!=='halle')parcours.actif=false;return _doWarpParcours(w)};
// Drapeaux (pendant la course) et chrono.
function drawDrapeau(X,Y,n,etat){ctx.fillStyle=OUT;ctx.fillRect(X+7,Y-14,2,22);
  const c=etat==='fait'?'#8a9aa8':etat==='suivant'?(Math.floor(frame/250)%2?'#ffd23f':'#e04040'):'#e04040';
  ctx.fillStyle=OUT;ctx.beginPath();ctx.moveTo(X+9,Y-15);ctx.lineTo(X+21,Y-10);ctx.lineTo(X+9,Y-4);ctx.fill();
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X+9,Y-14);ctx.lineTo(X+19,Y-10);ctx.lineTo(X+9,Y-6);ctx.fill();txt(String(n),X+10,Y-13,INK)}
MAP_DRAW.halle=(f=>(cx,cy)=>{if(f)f(cx,cy);if(!parcours.actif)return;
  PORTES.forEach((p,i)=>{const [x0,y0,x1,y1]=p.r,etat=i<parcours.k?'fait':i===parcours.k?'suivant':'';
    if(i===parcours.k){ctx.fillStyle='rgba(255,210,63,.28)';ctx.fillRect(x0*16-cx,y0*16-cy,(x1-x0+1)*16,(y1-y0+1)*16)}
    for(const [x,y] of [[x0,y0],[x1,y1]])drawDrapeau(x*16-cx,y*16-cy,i<PORTES.length-1?i+1:'A',etat)})})(MAP_DRAW.halle);
HUD.halle=()=>{if(!parcours.actif)return;const d=dixiemes(performance.now()-parcours.t0),p=PORTES[parcours.k];
  const t=fmtS(d),s=(parcours.k<PORTES.length-1?'Drapeau '+(parcours.k+1)+' : '+p.nom:'Retour chez Zack !');
  drawBox(W-170,4,166,34);txt(t,W-160,11,'#c84a2a');txt(s,W-160,24,INK)};
// Fin de course : le temps, l'écart avec le record de Zack (à calculer), les médailles.
async function finParcours(){const t=parcours.fin,ancien=F.parcoursRecord||0;
  sfx('catch');await say('Arrivée ! Ton temps : '+fmtS(t)+'.','Zack');
  if(t!==ZACK_RECORD){const avance=t<ZACK_RECORD,ecart=Math.abs(t-ZACK_RECORD),mot=avance?'d\'avance':'de retard';
    for(let essai=0;essai<2;essai++){const a=await askNumber('Combien de secondes '+mot+' sur le record de Zack ?',null,'Ton temps : '+fmtS(t)+'. Record de Zack : '+fmtS(ZACK_RECORD)+'.');
      if(a===null)break;const v=parseAns(a);
      if(v!==null&&Math.round(v*10)===ecart){sfx('accept');F.money=(F.money||0)+50;await say('Exact : '+fmtS(ecart)+' '+mot+' ! Tiens, 0,50 écu pour le calcul.','Zack');break}
      syn('bump');await say(essai?'C\'était '+fmtS(Math.max(t,ZACK_RECORD))+' − '+fmtS(Math.min(t,ZACK_RECORD))+' = '+fmtS(ecart)+'.':
        'Pas tout à fait. Pose la soustraction : le plus grand temps moins le plus petit, en alignant les virgules.','Zack')}}
  else await say('Pile mon record, au dixième près ! Incroyable.','Zack');
  if(!ancien||t<ancien){F.parcoursRecord=t;await say((ancien?'Nouveau record personnel ! (avant : '+fmtS(ancien)+')':'Premier record personnel : '+fmtS(t)+'.')+(t<ZACK_RECORD?' Et tu as battu le mien !':''),'Zack')}
  const pts=t<=PARCOURS_TEMPS.or?3:t<=PARCOURS_TEMPS.argent?2:t<=PARCOURS_TEMPS.bronze?1:0;
  if(!pts)await say('Pour la médaille de bronze, il faut moins de '+fmtS(PARCOURS_TEMPS.bronze)+'.','Zack');
  await medailles('skate',pts,false);await medailles('skate',pts,true);save()}
MEDAILLES.skate={qui:'Zack',bronze:[1,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[2,'deux Plumes véloces',()=>{items.plume=(items.plume||0)+2}],
  or:[3,'les Roulements d\'or : ta planche ira encore plus vite !',()=>{F.roulements=true}]};
// Zack propose le parcours une fois la planche donnée (son dialogue d'avant reste celui de src/monde2.js).
const _zackTalk=TALK.zack;
TALK.zack=async(n)=>{if(!F.skate)return _zackTalk(n);
  if(parcours.actif)return say('Le chrono tourne ! File au drapeau '+(parcours.k+1)+' !','Zack');
  if(!F.parcoursVu){F.parcoursVu=true;await say('J\'ai tracé un parcours dans les rues de Halle-Grain : 4 drapeaux à passer dans l\'ordre, puis retour ici. Mon record : '+fmtS(ZACK_RECORD)+'.','Zack')}
  const c=await choose(['Faire le parcours','Discuter','Pas maintenant'],{prompt:'Record : '+(F.parcoursRecord?fmtS(F.parcoursRecord):'aucun')+'. '+medTexte('skate')});
  if(c===1)return _zackTalk(n);if(c!==0)return say('Quand tu veux ! La planche est prête.','Zack');
  if(!F.parcoursLongueur){
    await say('D\'abord, le plan : sud, ouest, nord, est. J\'ai mesuré chaque morceau avec un instrument différent...','Zack');
    for(let essai=0;;essai++){const a=await askNumber('Quelle est la longueur du parcours, en mètres ?',null,'Le plan de Zack : 1,6 hm + 45 m + 0,9 dam + 0,086 km.');
      if(a===null)return say('Reviens quand tu veux.','Zack');const v=parseAns(a);if(v===300)break;syn('bump');
      await say(essai?'1,6 hm = 160 m ; 0,9 dam = 9 m ; 0,086 km = 86 m. Et 160 + 45 + 9 + 86 ?':'Mets tout en mètres d\'abord : 1 hm = 100 m, 1 dam = 10 m, 1 km = 1 000 m.','Zack')}
    F.parcoursLongueur=true;sfx('accept');await say('300 mètres, pile !','Zack')}
  await fade(1,250);P.x=24;P.y=19;P.dir='down';resetMover(P);F.enSkate=true;F.enBarque=false;await fade(0,250);
  await say('Sur ta planche ! Le chrono part quand tu fermes cette bulle. '+GR('Prêt','Prête')+'... Partez !','Zack');
  parcours.actif=true;parcours.k=0;parcours.t0=performance.now()};
