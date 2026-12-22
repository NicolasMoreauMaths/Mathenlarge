/* La mer : la barque de Yann (Port-Sablier) et la Baie des Brisants (carte `baie`, générée par tools/build_maps.py).
   - Yann, charpentier de marine, donne la barque contre un calcul (3,6 − 1,25 − 1,8 = 0,55 m). Moteur : src/monde.js
     (embarquer, naviguer, débarquer, rencontres en mer) ; dessin : src/scenes.js (drawBarqueHeros).
   - Les Brisants : 4 rangées de récifs, 3 passes chacune, marquées de bouées ; la bonne passe est celle du PLUS GRAND
     nombre (2,5 > 2,15 > 2,09...). Une mauvaise passe : un courant ramène la barque à l'entrée, avec l'explication.
   - Le phare de l'île aux Mouettes : Mathurin, le gardien, ne lit plus son rapporteur. Lire deux angles (piège de la
     double graduation), puis tourner le faisceau à 75° : le phare se rallume, Mathurin donne une voile (barque plus
     rapide) ; ensuite, les courants des mauvaises passes se voient.
   - Après l'aube (F.aube) : Vesper campe sur le Rocher du Corbeau ; battue, elle file vers le sud et laisse sa carte des
     Terres du Sud (indice « sud ») : l'annonce du monde suivant, plus avancé techniquement. */

/* ---------- Port-Sablier : le navire de Coralie et les barques à quai ne se traversent pas en barque ---------- */
SOLIDE_DYN.portsablier=(x,y)=>(x>=1&&x<=5&&y>=8&&y<=20)||(y>=24&&y<=26&&((x>=10&&x<=13)||(x>=22&&x<=25)))||(y>=25&&y<=27&&x>=27&&x<=30);   // coque et voile

/* ---------- Yann, charpentier de marine : la barque ---------- */
TALK.yann=async()=>{
  if(F.barque)return say(F.voile?'Une voile sur ma barque ! Mathurin t\'a '+GR('gâté','gâtée')+'. Elle file comme une mouette, maintenant.':
    F.brisants?'Tu as franchi les Brisants ? Alors le phare de l\'île aux Mouettes... Mathurin doit être content de voir quelqu\'un.':
    'Au sud du port, la Baie des Brisants. Le vieux pilote balisait la passe avec des bouées numérotées : prends toujours la plus grande !','Yann');
  if(!F.yannVu){F.yannVu=true;await say('Ohé ! Yann, charpentier de marine. Cette barque, je l\'ai retapée de la quille au bordage.','Yann');
    await say('Un Gardien qui ne va pas sur l\'eau, à Port-Sablier, c\'est comme un pêcheur sans canne. Elle sera pour toi... dès qu\'elle sera finie.','Yann')}
  await say('Il me manque la dernière planche du bord. Le bord fait 3,6 m de long. J\'ai déjà posé une planche de 1,25 m et une de 1,8 m.','Yann');
  for(let essai=0;;){const a=await askNumber('Combien de mètres doit mesurer la dernière planche ?',null,'Le bord : 3,6 m. Déjà posées : 1,25 m et 1,8 m.');
    if(a===null)return say('Reviens quand tu veux.','Yann');
    const v=parseAns(a);if(v!==null&&Math.abs(v-0.55)<1e-9)break;syn('bump');
    if(v!==null&&Math.abs(v-55)<1e-9){await say('55... centimètres, oui ! Mais je t\'ai demandé des mètres. 55 cm, c\'est combien de mètres ?','Yann');continue}
    await say(essai++?'1,25 + 1,80 = 3,05 m déjà posés. Et 3,60 − 3,05 ?':'Pas tout à fait. Ajoute d\'abord ce qui est posé, en alignant les virgules : 1,8 = 1,80.','Yann')}
  sfx('catch');await say('0,55 m, soit 55 cm : je la scie tout de suite... Et voilà, la barque est finie ! Elle est à toi.','Yann');
  F.barque=true;sfx('item');await say(N()+' reçoit la Barque de Yann ! (Face à l\'eau, au bord de la mer : A, puis « Prendre la barque ».)');
  await say('Au sud du port, la Baie des Brisants. Et sur l\'île aux Mouettes, le phare est éteint depuis la grande tempête... Bonne mer !','Yann');save()};

/* ---------- La Baie des Brisants ---------- */
const BRISANTS=[{y:11,passes:[[9,'2,15'],[22,'2,5'],[35,'2,09']]},{y:15,passes:[[6,'0,7'],[19,'0,68'],[33,'0,072']]},
  {y:19,passes:[[12,'3,399'],[25,'3,04'],[38,'3,4']]},{y:23,passes:[[8,'5,06'],[21,'5,6'],[31,'5,59']]}];
const valD=v=>Number(v.replace(',','.'));
const bonnePasse=r=>r.passes.reduce((m,p)=>valD(p[1])>valD(m[1])?p:m);
// Pourquoi une passe n'était pas la bonne (comparaison des décimaux, chiffre par chiffre).
const POURQUOI={'2,15':'2,15 < 2,5 : même partie entière ; on compare les dixièmes : 1 < 5.','2,09':'2,09 < 2,5 : 0 dixième, contre 5 dixièmes.',
  '0,68':'0,68 < 0,7 : 6 dixièmes, contre 7 (0,7 = 0,70).','0,072':'0,072 < 0,7 : 0 dixième, contre 7 dixièmes.',
  '3,399':'3,399 < 3,4 : 3 dixièmes, contre 4. Plus de chiffres ne veut pas dire plus grand !','3,04':'3,04 < 3,4 : 0 dixième, contre 4 dixièmes.',
  '5,06':'5,06 < 5,6 : 0 dixième, contre 6 dixièmes.','5,59':'5,59 < 5,6 : 5,6 = 5,60, et 59 centièmes < 60 centièmes.'};
let tourbillonIci=null;   // {x, y} : la barque prise dans un courant (dessin)
for(const r of BRISANTS)for(const [x,v] of r.passes)MAPS.baie.inter[(x-1)+','+r.y]=async()=>say('Une bouée rouge et blanche, marquée '+v+'.');
MAP_STEP.baie=(x,y)=>{const r=BRISANTS.find(q=>q.y===y);if(!r)return;const p=r.passes.find(q=>q[0]===x);if(!p)return;
  const b=bonnePasse(r);
  if(p===b){if(r===BRISANTS[BRISANTS.length-1]&&!F.brisants){F.brisants=true;run(async()=>{sfx('catch');await say('Tu as franchi les Brisants ! Droit devant, l\'île aux Mouettes et son phare.');save()})}return}
  held.length=0;wasMoving=false;
  run(async()=>{tourbillonIci={x,y};syn('bump');await wait(700);
    await say('Un courant attrape la barque et la fait tourner ! La bonne passe était celle de '+b[1]+'. '+POURQUOI[p[1]]);
    await fade(1,250);tourbillonIci=null;P.x=22;P.y=9;P.dir='down';resetMover(P);await fade(0,250);
    await say('Le courant t\'a '+GR('ramené','ramenée')+' à l\'entrée des Brisants.')});
  return true};
// Le phare (base en 21-22, 30-31), dessiné : tour rayée, lanterne allumée si F.phare (et qui éclaire la nuit).
function drawPhare(cx,cy){const X=21*16-cx,Y=32*16-cy,w=26,h=78,x0=X+3,y0=Y-h;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(X+16,Y-2,18,5,0,0,7);ctx.fill();
  ctx.fillStyle=OUT;ctx.fillRect(x0-1,y0+16,w+2,h-16);
  for(let k=0;k<5;k++){ctx.fillStyle=k%2?'#c84a2a':'#f4f0e4';const yy=y0+17+k*(h-17)/5;ctx.fillRect(x0,yy,w,(h-17)/5+1)}
  ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(x0+w-6,y0+17,6,h-17);
  ctx.fillStyle='#5a3418';ctx.fillRect(X+12,Y-12,8,12);   // porte
  ctx.fillStyle=OUT;ctx.fillRect(x0-4,y0+13,w+8,4);ctx.fillRect(x0+2,y0+1,w-4,13);
  const on=!!F.phare,g=on?(0.75+0.25*Math.sin(frame/200)):0;
  ctx.fillStyle=on?'rgba(255,230,120,'+g+')':'#4a5a6a';ctx.fillRect(x0+4,y0+3,w-8,9);
  ctx.fillStyle='#c84a2a';ctx.beginPath();ctx.moveTo(x0,y0+2);ctx.lineTo(X+16,y0-8);ctx.lineTo(x0+w,y0+2);ctx.fill();
  LUMIERES.baie=on?[[21.5,27,90]]:[]}   // la nuit, la lanterne rallumée éclaire autour du phare (src/temps.js)
// Tente noire et feu de camp du Rocher du Corbeau.
function drawCamp(cx,cy){const X=38*16-cx,Y=30*16-cy;ctx.fillStyle=OUT;ctx.beginPath();ctx.moveTo(X-1,Y+31);ctx.lineTo(X+16,Y+1);ctx.lineTo(X+33,Y+31);ctx.fill();
  ctx.fillStyle='#3a3248';ctx.beginPath();ctx.moveTo(X+1,Y+30);ctx.lineTo(X+16,Y+3);ctx.lineTo(X+31,Y+30);ctx.fill();ctx.fillStyle='#1c1828';ctx.beginPath();ctx.moveTo(X+11,Y+30);ctx.lineTo(X+16,Y+16);ctx.lineTo(X+21,Y+30);ctx.fill();
  ctx.fillStyle='#f4f0e4';ctx.fillRect(X+14,Y+8,4,3);
  const fx=40*16-cx,fy=33*16-cy;ctx.fillStyle='#5a3418';ctx.fillRect(fx+2,fy+11,12,3);
  if(F.aube&&!F.beat_vesper4&&IM.tf_feu)ctx.drawImage(IM.tf_feu,(Math.floor(frame/140)%4)*16,0,16,16,fx,fy,16,16)}
MAP_DRAW.baie=(cx,cy)=>{drawVagues(MAPS.baie,cx,cy);
  // les bouées et leurs nombres
  for(const r of BRISANTS)for(const [x,v] of r.passes){const X=(x-1)*16-cx,Y=r.y*16-cy,b=Math.round(Math.sin(frame/300+x));
    if(X<-40||X>W+40||Y<-30||Y>H+20)continue;
    ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(X+8,Y+9+b,6,0,7);ctx.fill();ctx.fillStyle='#e04040';ctx.beginPath();ctx.arc(X+8,Y+9+b,5,Math.PI,0);ctx.fill();
    ctx.fillStyle='#f4f0e4';ctx.beginPath();ctx.arc(X+8,Y+9+b,5,0,Math.PI);ctx.fill();ctx.fillStyle=OUT;ctx.fillRect(X+7,Y+b-2,2,6);
    const w=tw(v)+4;ctx.fillStyle=OUT;ctx.fillRect(X+8-w/2-1,Y-13+b,w+2,11);ctx.fillStyle='#ffe066';ctx.fillRect(X+8-w/2,Y-12+b,w,9);txt(v,X+8-w/2+2,Y-11+b,INK)}
  // les courants : visibles une fois le phare rallumé, et sous la barque prise dans un courant
  const I=IM.tc_tourbillon,k=Math.floor(frame/120)%4;
  if(I){if(F.phare)for(const r of BRISANTS){const b=bonnePasse(r);for(const p of r.passes)if(p!==b){ctx.globalAlpha=.7;ctx.drawImage(I,k*16,0,16,16,p[0]*16-cx,r.y*16-cy,16,16);ctx.globalAlpha=1}}
    if(tourbillonIci)ctx.drawImage(I,k*16,0,16,16,tourbillonIci.x*16-cx,tourbillonIci.y*16-cy,16,16)}
  drawPhare(cx,cy);drawCamp(cx,cy);
  // des mouettes
  for(let i=0;i<4;i++){const gx=((frame*.02*(1+i*.3)+i*170)%(MAPS.baie.w*16+80))-40-cx,gy=(60+i*140+Math.sin(frame/700+i)*20)-cy;
    ctx.fillStyle='#f4f0e4';ctx.fillRect(gx,gy,3,1);ctx.fillRect(gx+4,gy,3,1);ctx.fillRect(gx+2,gy+1,3,1)}};
// Textes des objets dessinés par ce fichier.
MAPS.baie.inter['21,30']=MAPS.baie.inter['22,30']=MAPS.baie.inter['21,31']=MAPS.baie.inter['22,31']=async()=>say(F.phare?'Le phare de l\'île aux Mouettes brille de nouveau. La nuit, son faisceau balaie les Brisants.':'Le phare de l\'île aux Mouettes. La lanterne est éteinte.');
MAPS.baie.inter['38,30']=MAPS.baie.inter['39,30']=MAPS.baie.inter['38,31']=MAPS.baie.inter['39,31']=async()=>say(F.beat_vesper4?'La tente est vide. Vesper n\'a rien laissé... sauf l\'odeur de la fumée.':F.aube?'Une tente noire. On entend quelqu\'un fouiller dedans.':'Une tente noire, fermée. Un camp des Brouilleurs ? Personne en vue.');
MAPS.baie.inter['40,33']=async()=>say(F.aube&&!F.beat_vesper4?'Un feu de camp. Les braises sont encore vives.':'Un feu de camp éteint, plein de cendres froides.');
MAPS.baie.inter['5,31']=async()=>{if(F.coffreNaufrage)return say('Le coffre est vide.');F.coffreNaufrage=true;
  items.superpotion=(items.superpotion||0)+2;items.rappel=(items.rappel||0)+1;F.money=(F.money||0)+800;sfx('item');
  await say('Dans le coffre de l\'épave : 2 Super Potions, un Rappel et 8 écus, un peu verts de sel.');save()};

/* ---------- Dresseurs de la baie (sur les îlots : ils appellent la barque de loin) ----------
   Niveaux mesurés avec sim/sim.js (chapitre 5, équipes N13-14) : chacun gêne une autre équipe (Anguéclair contre un
   Flotin seul, Galetin contre Carpillon + Braisot...), aucun n'est plus dur que Coralie ; à trois Familiers : 100 %.
   Vesper (après la fin) : à trois Familiers N14-17, 90-98 % ; à quatre, 100 % ; à deux, perdu d'avance. */
Object.assign(TRAINER,{
  perliere:{name:'Pêcheuse de perles',money:760,pre:async()=>say('Ohé, la barque ! Tu passes sur mon banc de perles ? Alors on se mesure !','Pêcheuse de perles'),
    foes:()=>[withTide(makeFam('carpillon',33),2),makeFam('galetin',33)],post:async()=>say('Tu rames aussi bien que tu te bats !','Pêcheuse de perles'),
    after:()=>say('Avant les Brisants, lis bien les bouées.','Pêcheuse de perles')},
  matelot3:{name:'Marin du phare',money:780,pre:async()=>say('Une barque qui a franchi les Brisants ? Montre-moi ce que valent tes Familiers !','Marin du phare'),
    foes:()=>[makeFam('galetin',37),withTide(makeFam('angueclair',33),2)],post:async()=>say('Bon. Mathurin, le gardien, a besoin d\'aide avec son phare. Va le voir.','Marin du phare'),
    after:()=>say('Le phare guidait toutes les barques. Sans lui, la baie est dangereuse la nuit.','Marin du phare')},
  nageur:{name:'Nageur',money:740,pre:async()=>say('Hé ! Je fais le tour de l\'îlot à la nage tous les matins. Et toi, tu te bats aussi bien que tu rames ?','Nageur'),
    foes:()=>[withTide(makeFam('carpillon',33),1),makeFam('rocaillou',33)],post:async()=>say('Pfiou. Je retourne nager.','Nageur'),
    after:()=>say('L\'épave ? Une barque qui a raté la passe, l\'hiver dernier. Le coffre est toujours là-bas.','Nageur')},
  // Épilogue : Vesper, sur le Rocher du Corbeau (après l'aube). Plan de bataille, comme un champion.
  vesper4:{name:'Vesper',money:2400,music:'vesper',plan:true,
    pre:async()=>{if(F.vesper4Vu)return say('Encore toi.','Vesper');F.vesper4Vu=true;
      await say('Tiens... '+GR('le Porteur','la Porteuse')+'. Tu as fait lever le soleil, bravo. Et tu crois que c\'est fini ?','Vesper');
      await say('Anselme voulait les Pierres pour décider du lever du soleil. Moi, je voulais ce qu\'on me promettait au Sud.','Vesper');
      await say('Là-bas, personne n\'attend l\'aube : les lanternes s\'allument toutes seules. Mais avant de partir, une dernière partie !','Vesper')},
    taunt:'Tu as appris les nombres. Moi, j\'ai appris à les cacher.',
    foes:()=>[withMirage(makeFam('brumelle',53),2),withFrost(makeFam('astreclat',53),3),withTide(makeFam('galetin',53),2),withArm(makeFam('rocaillou',57),4)],
    post:async()=>{await say('Battue... encore. Tu progresses vite, '+GR('Gardien','Gardienne')+'.','Vesper');
      await say('Vesper saute dans une barque à la voile noire, qui file vers le sud. Dans sa hâte, elle laisse tomber une carte roulée.');
      addIndice('sud');sfx('item');
      await say('« LES TERRES DU SUD ». Des villes dessinées avec des tours de métal, des roues dentées, des routes droites... Un nom est entouré : « Cité-Rouage ».');
      await say('On dirait que l\'aventure continuera là-bas, un jour.');
      setQuest('sud');save()},
    after:()=>{}}});

/* ---------- Le phare : Mathurin et son rapporteur ---------- */
// Rapporteur à double graduation. Angles d'écran comptés depuis la demi-droite de DROITE (0°), vers le haut.
// ref : 'd' (la jetée, à droite) ou 'g' (la côte, à gauche) ; beam : angle du faisceau (depuis la droite).
function drawRapporteur(o){drawBox(8,6,304,150);txt(o.titre||'LE RAPPORTEUR DU PHARE',20,14,'#c84a2a');
  const cx=160,cy=140,R=88,P2=Math.PI/180;
  ctx.fillStyle='#f4f0e4';ctx.beginPath();ctx.arc(cx,cy,R,Math.PI,0);ctx.closePath();ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='rgba(200,74,42,.08)';ctx.beginPath();ctx.arc(cx,cy,R-24,Math.PI,0);ctx.closePath();ctx.fill();
  for(let a=0;a<=180;a+=5){const t=a*P2,l=a%30===0?10:a%10===0?7:4,x1=cx+Math.cos(t)*R,y1=cy-Math.sin(t)*R,x2=cx+Math.cos(t)*(R-l),y2=cy-Math.sin(t)*(R-l);
    ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  // nombres : graduation rouge (0 à gauche) à l'extérieur, bleue (0 à droite) à l'intérieur ; ceux des bords, au-dessus de la ligne
  for(let a=0;a<=180;a+=30){const t=a*P2,ext=String(180-a),int=String(a),dy=(a===0||a===180)?-12:-4;
    txt(ext,cx+Math.cos(t)*(R+12)-tw(ext)/2,cy-Math.sin(t)*(R+10)+dy,'#c84a2a');
    txt(int,cx+Math.cos(t)*(R-22)-tw(int)/2,cy-Math.sin(t)*(R-20)+dy,'#2a5a9a')}
  // la demi-droite de référence, puis le faisceau
  const ref=o.ref==='g'?180:0,lab=o.ref==='g'?'côte':'jetée';ctx.strokeStyle='#5a3418';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ref*P2)*(R+28),cy);ctx.stroke();
  txt(lab,o.ref==='g'?cx-R-28:cx+R+28-tw(lab),cy+4,'#5a3418');
  const t=o.beam*P2;ctx.strokeStyle='#e8b830';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(t)*(R+22),cy-Math.sin(t)*(R+22));ctx.stroke();ctx.lineWidth=1;
  ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(cx,cy,3,0,7);ctx.fill();
  if(o.info)txt(o.info,20,26,INK)}
// Tourner le faisceau aux flèches (pas de 5°) ; rend l'angle depuis la droite, ou null (B).
function tournerFaisceau(consigne){return new Promise(res=>{let a=30;
  ui={update(){if(take('left')||take('up')){a=Math.min(180,a+5);sfx('move')}if(take('right')||take('down')){a=Math.max(0,a-5);sfx('move')}
      if(take('a')){sfx('accept');ui=null;res(a)}else if(take('b')){ui=null;res(null)}},
    draw(){drawRapporteur({ref:'d',beam:a,titre:'TOURNE LE FAISCEAU'});textPanel();wrap(consigne,290).slice(0,2).forEach((l,k)=>txt(l,14,192+k*14));txt('← → : tourner     A : valider',14,220,'#5a6a8a')}}})}
TALK.mathurin=async()=>{const Q='Mathurin';
  if(F.phare)return say(F.voile?'Le phare veille sur la baie. Et ta voile te ramènera vite au port.':'Merci encore, '+N()+'.',Q);
  if(!F.mathurinVu){F.mathurinVu=true;await say('Un visiteur ! Ça faisait longtemps. Je suis Mathurin, gardien du phare.',Q);
    await say('Depuis la grande tempête, la lentille est déréglée : le faisceau n\'éclaire plus la passe, et les barques se perdent sur les Brisants.',Q);
    await say('Pour la régler, il faut lire le rapporteur de la lanterne. Mais mes yeux... Tu veux bien lire pour moi ?',Q)}
  const f1=()=>drawRapporteur({ref:'d',beam:130,info:'Angle entre la jetée et le faisceau ?'});
  await say('Le rapporteur a deux graduations : une qui part de la droite, une qui part de la gauche.',Q,f1);
  for(let e=0;;e++){const a=await askNumber('Quelle est la mesure de l\'angle entre la jetée et le faisceau (en degrés) ?',f1,'La jetée est à droite.');if(a===null)return say('Reviens quand tu veux.',Q);
    const v=parseAns(a);if(v===130)break;syn('bump');
    await say(v===50?'50, c\'est l\'autre graduation : celle dont le 0 est à gauche. Ici, on part de la jetée, à droite.':e?'Pars du 0 de la jetée (graduation bleue) et compte : 30, 60, 90, 120... puis encore un trait de 10.':'Pas tout à fait. Sur quelle graduation le 0 est-il sur la jetée ?',Q,f1)}
  sfx('accept');await say('130°, c\'est ça ! Un angle obtus : plus grand qu\'un angle droit.',Q);
  const f2=()=>drawRapporteur({ref:'g',beam:140,info:'Angle entre la côte et le faisceau ?'});
  await say('Maintenant, depuis la côte : elle est à GAUCHE.',Q,f2);
  for(let e=0;;e++){const a=await askNumber('Quelle est la mesure de l\'angle entre la côte et le faisceau (en degrés) ?',f2,'La côte est à gauche.');if(a===null)return say('Reviens quand tu veux.',Q);
    const v=parseAns(a);if(v===40)break;syn('bump');
    await say(v===140?'140 se lit sur la graduation qui part de la droite. Ici, le 0 qui compte est à gauche, sur la côte. Et l\'angle est aigu !':e?'Graduation rouge, depuis la côte : 0, 30... puis un trait de 10.':'Pas tout à fait. L\'angle est-il aigu ou obtus ? Choisis la graduation qui commence sur la côte.',Q,f2)}
  sfx('accept');await say('40°, bravo ! Un angle aigu.',Q);
  await say('Dernière chose : la passe des Brisants est à 75° de la jetée. Tourne le faisceau à 75°, et je bloque la lentille.',Q);
  for(;;){const a=await tournerFaisceau('Place le faisceau à 75° de la jetée (à droite).');if(a===null)return say('Reviens quand tu veux.',Q);
    if(a===75)break;syn('bump');await say('Là, le faisceau fait '+a+'° avec la jetée (et '+(180-a)+'° avec la côte). Il faut 75° depuis la jetée.',Q)}
  F.phare=true;sfx('catch');await fade(1,300);await wait(300);await fade(0,300);
  await say('Clac ! La lentille est bloquée, la lanterne s\'allume. Le phare de l\'île aux Mouettes brille de nouveau !');
  await say('Merci, '+N()+'. Tiens, prends cette voile : avec elle, ta barque filera comme une mouette.',Q);
  F.voile=true;sfx('item');await say(N()+' reçoit une Voile pour sa barque !');
  await say('Et regarde les Brisants : avec le faisceau, on voit les tourbillons des mauvaises passes. Plus personne ne s\'y perdra.',Q);save()};

/* ---------- Épilogue : Vesper dans la baie (après l'aube) ---------- */
// Coralie, sur l'île de l'Aube, ramène le héros à Port-Sablier et donne la piste de Vesper.
const _coralie2=TALK.coralie2;
TALK.coralie2=async(n)=>{if(!F.aube)return _coralie2(n);
  await say(F.beat_vesper4?'Vesper file vers les Terres du Sud... Un jour, il faudra bien aller voir ce qu\'il y a là-bas.':
    'Vesper a filé sur une barque. Mes vigies l\'ont vue doubler les Brisants, au sud de Port-Sablier, vers le Rocher du Corbeau.','Capitaine Coralie');
  if(F.quest==='fin')setQuest('vesper');
  const c=await choose(['Oui, en route !','Pas encore'],{prompt:'Je rentre à Port-Sablier. Je t\'emmène ?'});
  if(c!==0)return say('Le navire part quand tu veux. Je suis patiente.','Capitaine Coralie');
  await fade(1,400);P.map='portsablier';P.x=7;P.y=14;P.dir='right';resetMover(P);wasMoving=false;music(mapMusic());noteLieu();await wait(200);await fade(0,400);
  await say('Te voilà à Port-Sablier. Pour la baie, il te faut une barque : Yann, le charpentier du quai sud, en a une pour toi.','Capitaine Coralie')};
// Si l'on rentre autrement (diligence) : un matelot du port donne la même piste.
const _psEnterMer=ON_ENTER.portsablier;
ON_ENTER.portsablier=async()=>{await _psEnterMer();
  if(F.aube&&F.quest==='fin'){setQuest('vesper');await say('Un matelot accourt : « On a vu Vesper ! Sa barque a doublé les Brisants, au sud du port, vers le Rocher du Corbeau. »')}};
