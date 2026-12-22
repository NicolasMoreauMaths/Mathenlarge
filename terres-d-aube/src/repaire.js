/* Le Repaire des Brouilleurs, sous les Ruines de Vieille-Aube (chapitre 5, entre la Côte des Dunes et Port-Sablier).
   Intrigue : le Brouilleur des Ruines (brouilleur7) perd un billet -> objectif « repaire » ; une dalle au masque
   s'ouvre sous la ruine au toit rouge (F.repaireOuvert) ; les Brouilleurs barrent la route de Port-Sablier tant que
   le Contremaître n'est pas battu (F.repaireFini). Énigmes :
   - salle des caisses : pousser deux caisses sur les deux plaques pour qu'elles portent 1 kg en tout (0,25 / 0,6 /
     0,75 / 0,4 kg : deux paires possibles) ; porte g14 ; un levier remet les caisses en place ;
   - salle des leviers : n'abaisser que les leviers qui valent 1/2 (3/6, 4/8, 5/10, 7/14 ; pas 2/5 ni 6/10) ; g15.
   Une soigneuse prisonnière soigne l'équipe ; le Contremaître (semi-boss, plan de bataille) cumule des mécaniques
   d'arène ; il laisse son livre de comptes (indice « comptes ») ; une échelle remonte près de la route de l'ouest.
   Carte générée par tools/build_maps.py ; accessoires Tiny Dungeon (Vryell). */
// (en quinconce : les étiquettes de deux caisses voisines ne se chevauchent pas au départ)
const CAISSES=[{id:'c1',x:6,y:12,g:250},{id:'c2',x:9,y:12,g:600},{id:'c3',x:4,y:13,g:750},{id:'c4',x:11,y:13,g:400}];
const PLAQUES=[[6,10],[9,10]];
const LEVIERS=[{x:2,n:3,d:6},{x:4,n:2,d:5},{x:6,n:4,d:8},{x:8,n:5,d:10},{x:10,n:6,d:10},{x:12,n:7,d:14}];
const kg=g=>fmtD(g/1000,3)+' kg';
function posCaisses(){if(!F.caisses){F.caisses={};for(const c of CAISSES)F.caisses[c.id]=[c.x,c.y]}return F.caisses}
function caisseA(x,y){const p=posCaisses();return CAISSES.find(c=>p[c.id][0]===x&&p[c.id][1]===y)}
// Les caisses restent dans un cadre tracé au sol (x 3 à 11, y 10 à 14) : jamais coincées contre un mur ou devant
// le levier de remise en place, qu'on peut donc toujours atteindre (pas de partie bloquée).
const CADRE=[3,10,11,14];
SOLIDE_DYN.repaire=(x,y)=>!!caisseA(x,y);
let _plaquesVu='';
POUSSE.repaire=(x,y,dx,dy)=>{const c=caisseA(x,y);if(!c)return false;const nx=x+dx,ny=y+dy,M=MAPS.repaire;
  if(nx<CADRE[0]||nx>CADRE[2]||ny<CADRE[1]||ny>CADRE[3]||M.solid[ny][nx]||occupied('repaire',nx,ny,null)||caisseA(nx,ny))return false;
  posCaisses()[c.id]=[nx,ny];sfx('move');verifierPlaques();return true};
// Les deux plaques chargées : 1 kg en tout ouvre la porte ; sinon, le calcul s'affiche (une fois par essai).
function verifierPlaques(){if(F.gate_g14)return;const sur=PLAQUES.map(([x,y])=>caisseA(x,y));if(!sur[0]||!sur[1])return;
  const tot=sur[0].g+sur[1].g,cle=sur.map(c=>c.id).sort().join();if(cle===_plaquesVu)return;_plaquesVu=cle;
  if(tot===1000){F.gate_g14=true;run(async()=>{sfx('catch');await say(kg(sur[0].g)+' + '+kg(sur[1].g)+' = 1 kg. Les deux plaques s\'enfoncent ensemble : la grille du nord se lève !');save()})}
  else run(async()=>{syn('bump');await say('Les plaques s\'enfoncent un peu : '+kg(sur[0].g)+' + '+kg(sur[1].g)+' = '+kg(tot)+'. La grille ne bouge pas : il lui faut 1 kg tout rond.')})}
PUZZLES.caisses=async g=>{if(F.gate_g14)return;
  await say('Une grille gravée : « LES DEUX PLAQUES DOIVENT PORTER 1 KG EN TOUT. » Chaque caisse porte sa masse. On peut les pousser.')};
MAPS.repaire.inter['2,15']=async()=>{const c=await choose(['Remettre les caisses','Laisser'],{prompt:'Un levier rouillé : il remet les caisses à leur place de départ.'});
  if(c!==0)return;if(CAISSES.some(k=>P.x===k.x&&P.y===k.y))return say('Écarte-toi de l\'emplacement des caisses, d\'abord.');
  F.caisses=null;_plaquesVu='';posCaisses();sfx('accept');await say('Clac ! Une trappe s\'ouvre et les caisses reviennent à leur place.')};
// Les leviers : abaisser exactement ceux qui valent 1/2.
LEVIERS.forEach((l,i)=>{MAPS.repaire.inter[l.x+',2']=async()=>{F.leviers=F.leviers||[];const bas=F.leviers.includes(i);
  if(F.gate_g15)return say('Un levier marqué '+l.n+'/'+l.d+'. Le mécanisme est ouvert.');
  if(!F.leviersVu){F.leviersVu=true;await say('Une plaque, sous les leviers : « SEULS CEUX QUI VALENT UN DEMI. »')}
  const c=await choose([bas?'Le relever':'L\'abaisser','Laisser'],{prompt:'Un levier marqué '+l.n+'/'+l.d+'. Il est '+(bas?'abaissé':'levé')+'.'});
  if(c!==0)return;if(bas)F.leviers=F.leviers.filter(k=>k!==i);else F.leviers.push(i);sfx(bas?'move':'accept')}});
PUZZLES.leviers=async g=>{F.leviers=F.leviers||[];const bons=LEVIERS.map((l,i)=>2*l.n===l.d?i:-1).filter(i=>i>=0);
  const trop=F.leviers.filter(i=>!bons.includes(i)).length,manque=bons.filter(i=>!F.leviers.includes(i)).length;
  if(!trop&&!manque){F.gate_g15=true;sfx('catch');await say('3/6, 4/8, 5/10, 7/14 : quatre façons d\'écrire un demi. La grille de l\'est se lève.');save();return}
  syn('bump');await say('Le mécanisme grince.'+(trop?' Au moins un levier abaissé ne vaut pas un demi.':'')+(manque?' Il manque au moins un levier qui vaut un demi.':''))};
// La soigneuse prisonnière : soigne l'équipe (et sert de point de retour si on perd).
TALK.captive=async()=>{
  if(!F.captiveVu){F.captiveVu=true;await say('Tu as réussi à venir jusqu\'ici ? Les Brouilleurs m\'ont enlevée sur la Côte pour soigner leurs Familiers...','Soigneuse prisonnière');
    await say('Le Contremaître est dans la salle du fond. Laisse-moi au moins soigner tes Familiers avant.','Soigneuse prisonnière')}
  await healAnim();heal();F.heal={map:'repaire',x:4,y:7,dir:'left',who:'Soigneuse prisonnière'};
  await say(F.beat_contremaitre?'Merci de m\'avoir libérée ! Je rentre à la Côte dès que j\'ai repris des forces.':'Voilà, tes Familiers sont en pleine forme. Prends soin de toi.','Soigneuse prisonnière');save()};
TALK.gelee=()=>say('Une petite gelée verte tremblote. Les Brouilleurs la nourrissent avec des miettes de verre... beurk.');
// Les deux Brouilleurs du hall et le Contremaître.
Object.assign(TRAINER,{
  sbire1:{name:'Brouilleur',money:700,pre:async()=>say('Un intrus au repaire ! Le Contremaître va être furieux.','Brouilleur'),
    foes:()=>[makeFam('galetin',33),makeFam('brumelle',33)],post:async()=>say('Les caisses de verre... tu ne les auras pas !','Brouilleur'),after:()=>say('Le Contremaître pèse tout, compte tout. Moi, je porte les caisses.','Brouilleur')},
  sbire2:{name:'Brouilleuse',money:720,pre:async()=>say('Tu as trouvé la dalle au masque ? Alors tu ne ressortiras pas par là.','Brouilleuse'),
    foes:()=>[withTide(makeFam('carpillon',33),2),makeFam('astreclat',33)],post:async()=>say('Pff... Les plaques du fond, tu n\'y arriveras jamais.','Brouilleuse'),after:()=>say('Le Faussaire paie en éclats d\'aube. Ça brille, mais ça ne fait pas lever le soleil.','Brouilleuse')},
  contremaitre:{name:'Le Contremaître',money:1600,music:'boss',plan:true,
    pre:async()=>{if(F.contreVu)return say('Alors, on se laisse compter, cette fois ?','Le Contremaître');F.contreVu=true;
      await say('Tiens, tiens. La petite recrue qui refait tous nos calculs. Le Faussaire m\'avait prévenu.','Le Contremaître');
      await say('Ici, je pèse les caisses, je compte les copies, je paie les hommes. Rien ne sort du repaire sans ma signature.','Le Contremaître');
      await say('Mes Familiers ont appris les secrets des arènes : l\'Armure, le Givre, le Mirage.','Le Contremaître')},
    taunt:'Les nombres ne mentent jamais... mais moi, je sais les faire parler.',
    // Semi-boss (node sim/sim.js) : avec deux Familiers de niveau 13-14, ~85-90 % de victoires (Coralie : ~60-70 %) ;
    // avec trois, ~100 %. Seul, c'est très dur : il faut une équipe variée, comme le dit le plan de bataille.
    foes:()=>[withArm(makeFam('rocaillou',33),3),withMirage(makeFam('brumelle',33),1),withFrost(makeFam('angueclair',33),2)],
    post:async()=>{await say('Impossible... Tu as calculé plus vite que mon livre de comptes.','Le Contremaître');
      await say('Le Contremaître s\'enfuit par un passage secret. Dans sa hâte, il laisse tomber un gros registre relié de cuir.');
      addIndice('comptes');items.superpotion=(items.superpotion||0)+2;sfx('item');
      await say(N()+' ramasse le livre de comptes des Brouilleurs, et 2 Super Potions.');
      await say('« Copies de verre, payées en éclats d\'aube. Livraison n°1 : Halle-Grain, à l\'arène. Les autres : dans la cale de la Sirène Grise. » Chaque page est contresignée « A. »...');
      F.repaireFini=true;setQuest('repaire2');
      await say('Au fond de la salle, une échelle remonte vers la surface, juste à côté de la route de Port-Sablier.')},
    after:()=>{}}});
// Le coffre du Contremaître.
MAPS.repaire.inter['26,3']=async()=>{if(F.coffreRepaire)return say('Le coffre est vide.');
  if(!F.beat_contremaitre)return say('Un coffre cerclé de fer. Le Contremaître ne le quitte pas des yeux.');
  F.coffreRepaire=true;items.cristal=(items.cristal||0)+1;items.rappel=(items.rappel||0)+1;F.money=(F.money||0)+1000;sfx('item');
  await say('Le coffre du Contremaître : un Cristal de force, un Rappel et 10 écus, la paie des Brouilleurs.');save()};
// Dessins : plaques, caisses (et leur masse), leviers, escalier, échelle, coffre, braseros animés.
MAP_DRAW.repaire=(cx,cy)=>{const C=posCaisses();
  ctx.save();ctx.strokeStyle='rgba(255,210,63,.45)';ctx.setLineDash([3,3]);ctx.strokeRect(CADRE[0]*16-cx+.5,CADRE[1]*16-cy+.5,(CADRE[2]-CADRE[0]+1)*16-1,(CADRE[3]-CADRE[1]+1)*16-1);ctx.restore();
  if(IM.tdg_plaque)for(const [x,y] of PLAQUES){const on=!!caisseA(x,y)||F.gate_g14;ctx.drawImage(IM.tdg_plaque,on?14:0,0,14,14,x*16+1-cx,y*16+1-cy,14,14)}
  if(IM.tdg_escalier)ctx.drawImage(IM.tdg_escalier,14*16-cx,22*16-cy);
  if(IM.tdg_echelle)ctx.drawImage(IM.tdg_echelle,27*16-cx,10*16-cy);
  if(IM.tdg_coffre)ctx.drawImage(IM.tdg_coffre,F.coffreRepaire?80:0,0,16,16,26*16-cx,3*16-cy,16,16);
  if(IM.tdg_levier){ctx.drawImage(IM.tdg_levier,0,0,10,16,2*16+3-cx,15*16-cy,10,16);
    // au-dessus de chaque levier, une plaque au mur : la fraction écrite en hauteur (dorée quand le levier est abaissé)
    LEVIERS.forEach((l,i)=>{const bas=F.gate_g15?2*l.n===l.d:(F.leviers||[]).includes(i),X=l.x*16-cx,Y=2*16-cy;ctx.drawImage(IM.tdg_levier,bas?10:0,0,10,16,X+3,Y,10,16);
      const n=String(l.n),d=String(l.d);ctx.fillStyle=OUT;ctx.fillRect(X-2,Y-25,20,24);ctx.fillStyle=bas?'#ffd23f':'#f2eaf1';ctx.fillRect(X-1,Y-24,18,22);
      txt(n,X+8-tw(n)/2,Y-23,INK);ctx.fillStyle=INK;ctx.fillRect(X+1,Y-14,14,1);txt(d,X+8-tw(d)/2,Y-11,INK)})}
  if(IM.tdg_caisse)for(const c of CAISSES){const [x,y]=C[c.id],X=x*16-cx,Y=y*16-cy;ctx.drawImage(IM.tdg_caisse,X,Y+1);
    const t=fmtD(c.g/1000,3),w=tw(t)+4;ctx.fillStyle=OUT;ctx.fillRect(X+8-w/2-1,Y-10,w+2,11);ctx.fillStyle='#f4ecd8';ctx.fillRect(X+8-w/2,Y-9,w,9);txt(t,X+8-w/2+2,Y-8,INK)}
  const k=Math.floor(frame/160)%4;if(IM.tcas_torches)for(const [x,y] of [[10,21],[19,21],[14,2],[27,2],[2,8]])ctx.drawImage(IM.tcas_torches,k*16,32,16,32,x*16-cx,y*16-16-cy,16,32)};
// Les Ruines : la dalle au masque (puis l'escalier), le billet du Brouilleur, le barrage de l'ouest.
const _ruDraw=MAP_DRAW.ruines;
MAP_DRAW.ruines=(cx,cy)=>{_ruDraw(cx,cy);const X=25*16-cx,Y=5*16-cy;
  if(F.repaireOuvert){if(IM.tdg_escalier)ctx.drawImage(IM.tdg_escalier,X,Y)}
  else{ctx.fillStyle='#8a7a5a';ctx.fillRect(X+1,Y+1,14,14);ctx.fillStyle='#a89870';ctx.fillRect(X+2,Y+2,12,12);ctx.fillStyle='#f4f0e4';ctx.fillRect(X+5,Y+5,6,5);ctx.fillStyle=OUT;ctx.fillRect(X+6,Y+6,1,1);ctx.fillRect(X+9,Y+6,1,1)}
  if(!F.repaireFini&&IM.tdg_caisse)for(const y of [12,13])ctx.drawImage(IM.tdg_caisse,1-cx,y*16+1-cy)};
// Tant que c'est fermé, la dalle et les caisses du barrage sont des obstacles : on s'y cogne et on lit pourquoi.
const fermeRuines=(x,y)=>(!F.repaireOuvert&&x===25&&y===5)||(!F.repaireFini&&x===0&&(y===12||y===13));
SOLIDE_DYN.ruines=fermeRuines;
POUSSE.ruines=(x,y)=>{if(fermeRuines(x,y)){held.length=0;run(()=>say(MAPS.ruines.warps[x+','+y].refus))}return false};
const _b7post=TRAINER.brouilleur7.post;
TRAINER.brouilleur7.post=async n=>{await _b7post(n);if(F.quest!=='route5'||F.repaireOuvert)return;
  await say('En fuyant, le Brouilleur laisse tomber un billet froissé.');addIndice('repaire');
  await say('« Relève de la garde au repaire, sous la ruine au toit rouge. Le Contremaître veut les caisses prêtes avant la marée. »');
  F.repaireOuvert=true;setQuest('repaire')};
// Sauvegardes plus avancées que le repaire : rien ne doit les bloquer. Billet déjà ramassé : objectif mis à jour.
ON_ENTER.ruines=async()=>{
  if(!F.repaireFini&&(F.manifeste||['port','entrepot','coralie','expedition','depart','tournoi','rite','fin'].includes(F.quest))){F.repaireFini=true;F.repaireOuvert=true}
  if(F.quest==='route5'&&F.beat_brouilleur7&&!F.repaireOuvert){F.repaireOuvert=true;setQuest('repaire')}};
const _psEnter=ON_ENTER.portsablier;
ON_ENTER.portsablier=async()=>{if(F.quest==='repaire'||F.quest==='repaire2')F.quest='route5';return _psEnter()};
