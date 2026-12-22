/* Le monde agrandi : biomes entre les villes (Champs de l'Aube, Marais de Gué-Noir, Lac Gelé, Sakuraï et le
   Bois des Cerisiers, Ruines de Vieille-Aube, Galerie profonde) et les raisons de revenir dans les anciennes
   villes, sans « CS » obligatoires :
   - l'enquête du relais de Halle-Grain (histoire, chapitre 4) : le registre des colis (conversions g / kg) ;
   - Ysée offre le troisième Familier de départ (dès 2 emblèmes) : une équipe plus variée ;
   - le pêcheur de Bourg-Aurore donne sa Canne à pêche (dès 3 emblèmes) : pêcher partout ;
   - Céleste prête sa Lanterne (après Sorel) : la Galerie profonde de la Grotte des Échos s'ouvre ;
   - Ruines de Vieille-Aube : le gué des anciens (dalles sur des sables mouvants : seules celles qui valent 3/4
     portent) mène à la balance de pierre du premier Sanctuaire, que l'archéologue récompense.
   Les dresseurs sont dans src/dresseurs.js, les personnages dans src/data/monde.js. */

/* ---------- Le relais des diligences de Halle-Grain : le registre des colis ---------- */
const REGISTRE=[['1','Tonneau de miel','24 kg','Épicerie du marché'],['2','Pierre de verre','2 400 g','Arène de Halle-Grain'],['3','Sac de farine','2,04 kg','Boulangerie'],['4','Coffret','240 g','Atelier d\'Ysée']];
function drawRegistre(){drawBox(6,6,308,138);txt('REGISTRE DU RELAIS (il y a deux lunes)',16,15,'#c84a2a');
  const X=[16,36,154,214];['N°','Colis','Masse','Pour'].forEach((h,j)=>txt(h,X[j],32,'#7880a0'));
  REGISTRE.forEach((r,i)=>{const y=48+i*20;ctx.fillStyle=i%2?'#eef2fa':'#f8f8f2';ctx.fillRect(12,y-5,296,18);r.forEach((c,j)=>txt(j===3?'???':c,X[j],y,INK))});
  txt('Le destinataire est caché par une tache d\'encre.',16,128,'#7880a0')}
async function relayeurTalk(){
  if(F.relais)return say('Le registre ne ment pas : la pierre de verre est partie pour l\'arène, signée « A. ». Je n\'en dirai pas plus.','Relayeur');
  if(!F.sorel)return say('Relais des diligences ! Tout ce qui passe ici est noté dans mon registre.','Relayeur');
  await say('Un colis du verrier de Mirelac, il y a deux lunes ? Une tache d\'encre a mangé les destinataires...','Relayeur',drawRegistre);
  await say('Sorel m\'a dit que sa pierre de verre pesait 2,4 kg. Trouve la bonne ligne, je te lirai le destinataire à la loupe.','Relayeur',drawRegistre);
  if(!(await askFig('Quel numéro de ligne correspond à la pierre de Sorel (2,4 kg) ?',drawRegistre,a=>num(a)===2,
    'Attention aux unités : 1 kg = 1 000 g.','Relayeur','La pierre de verre de Sorel pesait 2,4 kg. Les masses du registre sont en kg ou en g.')))return;
  sfx('catch');await say('Ligne 2 : 2 400 g = 2,4 kg. Les autres : 24 kg, 2,04 kg et 0,24 kg, rien à voir.','Relayeur');
  await say('Voyons, à la loupe... « Destinataire : Arène de Halle-Grain. Reçu en mains propres. Signé : A. »','Relayeur');
  await say('L\'arène, en pleine fraude du marché, quand Maître Anselme gardait les portes fermées... Bizarre, non ?','Relayeur');
  F.relais=true;addIndice('relais');setQuest('route5');save()}

/* ---------- Ysée : le troisième Familier de départ (dès 2 emblèmes) ---------- */
function troisiemeStarter(){return ORDER.find(id=>id!==F.starter&&id!==COUNTER[F.starter])}
async function yseeCadeau(){const id=troisiemeStarter(),lvl=Math.max(5,Math.round(team.reduce((s,f)=>s+f.lvl,0)/Math.max(1,team.length))-4);
  await say('Te revoilà, '+N()+' ! Déjà '+(F.badges||[]).length+' emblèmes... Je savais que tu irais loin.','Ysée');
  await say('Tu te souviens des trois Familiers de mon atelier ? Malo et toi en avez pris deux. Le troisième s\'ennuie de toi.','Ysée');
  await say('Prends-le avec toi : une équipe, ce sont des Familiers qui se complètent.','Ysée');
  const f=makeFam(id,lvl);F.cadeauYsee=true;F.seen=F.seen||[];if(!F.seen.includes(id))F.seen.push(id);F.caught=F.caught||[];F.caught.push(id);sfx('catch');
  if(team.length<6){team.push(f);await say(N()+' reçoit '+f.name+' (niveau '+lvl+') ! Il rejoint ton équipe.')}
  else{(F.box=F.box||[]).push({id:f.id,pv:f.pv,lvl:f.lvl,xp:0});await say(N()+' reçoit '+f.name+' ! Ton équipe est pleine : il part dans ta Boîte.')}
  save()}

/* ---------- Le pêcheur de Bourg-Aurore : la Canne à pêche (dès 3 emblèmes) ---------- */
async function pecheurCanne(){
  if(F.canne)return say('Alors, ça mord ? Les Familiers aquatiques sortent plus souvent la nuit, à ce qu\'on dit.','Pêcheur');
  if((F.badges||[]).length<3){await say('Chut... Tu vois les remous ? Des Familiers Onde vivent dans cet étang.','Pêcheur');
    return say('Il te faudrait une canne. J\'ai la mienne, mais je ne la prête qu\'aux vrais Gardiens : reviens avec trois emblèmes !','Pêcheur')}
  await say('Trois emblèmes ! Promesse tenue : voici ma vieille Canne à pêche.','Pêcheur');F.canne=true;sfx('catch');
  await say(N()+' reçoit la Canne à pêche ! (Face à l\'eau, appuie sur '+BTN.a+' pour pêcher.)');
  await say('Chaque étang, chaque marais a ses Familiers. Celui du Marais de Gué-Noir, dit-on, cache un Flotin sauvage.','Pêcheur');save()}

/* ---------- TALK : biomes intermédiaires ---------- */
Object.assign(TALK,{
  relayeur(){return relayeurTalk()},
  async fermier(){await say('Le blé pousse mal, sans vrai soleil. Mais il pousse ! Les Familiers Sève adorent s\'y cacher, le jour.','Fermier')},
  async soigneuse4(){await say('Sakuraï n\'a pas de centre de soin, alors je soigne tout le monde ici.','Soigneuse');
    await healAnim();F.heal={map:'cerisiers',x:26,y:14,dir:'up',who:'Soigneuse'};await say('Voilà !','Soigneuse')},
  async doyenne(){await say('Sakuraï est le plus petit village des Terres d\'Aube. Mais nos cerisiers fleurissent même sans soleil.','Doyenne');
    await say('Autrefois, les Gardiens venaient boire le thé ici avant de partir au Sanctuaire. Le chemin passait par les ruines, à l\'ouest de la côte.','Doyenne')},
  async maitrethe(){await say('Le thé, c\'est une question de proportions. Trop de feuilles, c\'est amer ; pas assez, c\'est de l\'eau chaude.','Maître de thé')},
  async enfants(){await say('Quand les pétales tombent sur l\'étang, on dirait de la neige rose ! Mais c\'est pas froid.','Hana')},
  async sorciere(){await say('Le marais garde ce qu\'on y jette. J\'y ai vu passer des hommes masqués, chargés de cristaux.','Herboriste du marais')},
  async glaceuse(){await say('Je pêche dans les trous de la glace. Et je me réchauffe dans la source chaude, avec les Familiers de feu !','Pêcheuse des glaces')},
  async lapin1(){await say('Un lapin des champs. Il remue le nez, puis retourne grignoter un épi.')},
  async lapin2(){await say('Un lapin roux te regarde... et détale entre les épis.')},
  async lapin3(){await say('Un lapin gris, immobile. Il croit sans doute qu\'on ne le voit pas.')},
  async renard(){await say('Un renard roux. Il guette les lapins du fermier, puis file entre les herbes.')},
  async ecureuil1(){await say('Un écureuil serre une noisette contre lui. Il n\'a pas l\'intention de la partager.')},
  async ecureuil2(){await say('Un écureuil fait des bonds entre les pétales tombés.')},
  async scorpion1(){await say('Un scorpion des sables ! Il agite sa queue... Mieux vaut ne pas insister.')},
  async scorpion2(){await say('Un petit scorpion se chauffe au soleil sur une pierre du vieux temple.')},
  async nomade(){await say('Le sable avale ceux qui marchent sans compter. Au gué des anciens, regarde bien ce que vaut chaque dalle.','Nomade');
    await say('Trois quarts... on peut l\'écrire de bien des façons. Le sable, lui, ne se trompe jamais.','Nomade')},
  async crabe1(){await say('Un crabe rouge file en marchant de côté... puis s\'enfouit dans le sable.')},
  async crabe2(){await say('Un crabe bleu lève ses pinces. Il défend son bout de plage !')},
  async crabe3(){await say('Un crabe doré. Il cherche des coquillages laissés par la marée.')},
  async crabe4(){await say('Un crabe rouge se promène entre les tonneaux du port.')},
  async crabe5(){await say('Un petit crabe doré. Il a l\'air de surveiller les pontons.')},
  async pecheurps(){await say('Chut... ça mord ! Ah non, c\'était une algue.','Pêcheur du port');
    await say('Pour pêcher pour de vrai, va voir le juge du concours, sur l\'autre ponton.','Pêcheur du port')},
  async vache1(){await say('Une vache rousse rumine en te regardant. « Meuh. »')},
  async vache2(){await say('Une vache. Elle chasse une mouche d\'un coup de queue.')},
  async mouton1(){await say('Un mouton tout rond. « Bêêê. »')},
  async mouton2(){await say('Un mouton. Sa laine est si épaisse qu\'on ne voit plus ses pattes.')},
  async mouton3(){await say('Un agneau. Il ne quitte pas sa mère d\'une semelle... enfin, d\'un sabot.')},
  async cochon1(){await say('Un cochon rose se roule dans la boue. Il a l\'air ravi.')},
  async cochon2(){await say('Un cochon renifle le sol à la recherche d\'une pomme oubliée.')},
  async poule3(){await say('Une poule picore des grains de blé tombés de la charrette.')},
  async poule4(){await say('Une poule. Elle caquette très fort quand tu t\'approches.')},
  async poule5(){await say('Une poule s\'est échappée jusqu\'au silo. Elle n\'a pas l\'air pressée de rentrer.')},
  async archeologue(){await say('Ces ruines sont celles du premier Sanctuaire. On y a trouvé des balances de pierre... Le Rite a toujours eu besoin d\'une balance.','Archéologue')}
});
// Personnages déjà existants qui gagnent une raison de revenir. Leur cadeau passe avant leur défi facultatif.
Object.assign(TALK_PRIO,{
  ysee:()=>!!F.starter&&!F.cadeauYsee&&(F.badges||[]).length>=2,
  pecheur:()=>!F.canne&&(F.badges||[]).length>=3,
  celeste:()=>!!F.sorel&&!F.lanterne,
  infirmiere2:()=>!!F.starter&&!F.cadeauYsee&&!F.lettreYsee&&(F.badges||[]).length>=2,
  relayeur:()=>!!F.sorel&&!F.relais});
const _ysee=TALK.ysee,_pecheur=TALK.pecheur,_celeste=TALK.celeste,_infirmiere2=TALK.infirmiere2;
Object.assign(TALK,{
  async ysee(n){if(F.starter&&!F.cadeauYsee&&(F.badges||[]).length>=2)return yseeCadeau();return _ysee(n)},
  pecheur(n){return pecheurCanne()},
  async celeste(n){if(F.sorel&&!F.lanterne){await say('Merci pour Sorel. Tiens, prends ma Lanterne : moi, je regarde les étoiles, je n\'en ai pas besoin.','Céleste');
      F.lanterne=true;sfx('catch');await say(N()+' reçoit la Lanterne ! Elle éclaire bien plus loin la nuit et dans les grottes.');
      await say('Dans la Grotte des Échos, il y a une galerie où personne ne va : trop sombre. Avec ça, tu pourras y descendre.','Céleste');save();return}
    return _celeste(n)},
  // Montrempart : une lettre d'Ysée attend le Gardien (pour l'inviter à revenir au village).
  async infirmiere2(n){if(F.starter&&!F.cadeauYsee&&!F.lettreYsee&&(F.badges||[]).length>=2){F.lettreYsee=true;
      await say('Ah, '+N()+' ! Une lettre est arrivée pour toi, de Bourg-Aurore :','Infirmière');
      await say('« Reviens me voir à l\'atelier dès que tu pourras. J\'ai quelque chose pour toi. Ysée. » (La diligence t\'y mène : MENU, MONDE.)')}
    return _infirmiere2(n)}
});

/* ---------- Ruines de Vieille-Aube : le gué des anciens ---------- */
// M.gue = {x, y, cols, rows, lab, ok} (tools/build_maps.py) : dalles de 2 cases sur des sables mouvants ('q').
// Seules les dalles qui valent 3/4 portent ; une autre s'enfonce : retour au bord, avec l'explication.
const GUE_POURQUOI={'3,4':'3,4, c\'est plus que 3 : bien plus que trois quarts.','0,34':'0,34, c\'est 34 centièmes. Trois quarts, c\'est 75 centièmes.',
  '7,5':'7,5, c\'est dix fois trop : trois quarts = 0,75.','4/3':'4/3, c\'est 4 tiers : plus qu\'une unité entière.','1/4':'1/4 = 0,25 : il manque deux quarts.',
  '34%':'34 % = 0,34. Trois quarts, c\'est 75 %.','75':'75 tout court, ce n\'est pas 75 % : c\'est 75 unités entières !','0,7':'0,7 = 0,70 : il manque 5 centièmes.',
  '3/8':'3/8, c\'est la moitié de 3/4.','7/4':'7/4 = 1,75 : plus qu\'une unité.','0,57':'0,57 : 57 centièmes, pas 75.','5/4':'5/4 = 1,25 : plus qu\'une unité.'};
function dalleAt(M,x,y){const g=M.gue;if(!g)return null;const c=Math.floor((x-g.x)/2),r=y-g.y;
  if(x<g.x||c>=g.cols||r<0||r>=g.rows)return null;return {c,r,lab:g.lab[r][c],ok:g.ok[r][c]}}
let gueBord=null,dalleCoule=null;   // dernière case sûre hors du gué ; dalle en train de s'enfoncer {c, r, t0}
MAP_STEP.ruines=(x,y)=>{const M=MAPS.ruines,d=dalleAt(M,x,y);
  if(!d){gueBord={x,y};return}
  if(d.ok)return;
  held.length=0;wasMoving=false;
  return run(async()=>{dalleCoule={c:d.c,r:d.r,t0:frame};sfx('hit');await say('La dalle « '+d.lab+' » s\'enfonce dans les sables mouvants !');
    await fade(1,350);const b=gueBord||{x:10,y:24};P.x=b.x;P.y=b.y;P.dir='right';resetMover(P);dalleCoule=null;await wait(150);await fade(0,350);
    await say((GUE_POURQUOI[d.lab]||d.lab+' ne vaut pas trois quarts.')+' Seules les dalles qui valent trois quarts portent.')})};
MAP_DRAW.ruines=(cx,cy)=>{const M=MAPS.ruines,g=M.gue;if(!g)return;
  // sables mouvants animés
  const f=Math.floor(frame/260);
  for(let r=0;r<g.rows;r++)for(let i=0;i<g.cols*2;i++)if(IM.tb_sables)ctx.drawImage(IM.tb_sables,((f+i+r)%4)*16,0,16,16,(g.x+i)*16-cx,(g.y+r)*16-cy,16,16);
  // dalles numérotées
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){let X=(g.x+c*2)*16-cx+1,Y=(g.y+r)*16-cy+1,k=1;
    if(dalleCoule&&dalleCoule.c===c&&dalleCoule.r===r){k=Math.max(0,1-(frame-dalleCoule.t0)/700);if(k<=0)continue;ctx.globalAlpha=k;Y+=Math.round((1-k)*6)}
    X+=1;Y+=1;ctx.fillStyle='#5a5048';ctx.fillRect(X,Y,28,12);ctx.fillStyle='#b8ada0';ctx.fillRect(X+1,Y+1,26,9);ctx.fillStyle='#d6cdbf';ctx.fillRect(X+1,Y+1,26,2);
    // étiquette : resserrée si elle dépasse la dalle (« 0,75 », « 9/12 »)
    const t=g.lab[r][c],w=tw(t),k2=Math.min(1,24/w);ctx.save();ctx.translate(X+14-w*k2/2,Y+2);ctx.scale(k2,1);txt(t,0,0,'#3a2e24');ctx.restore();ctx.globalAlpha=1}
  // coffre ouvert une fois la balance prise
  if(F.balance&&IM.tb_coffre)ctx.drawImage(IM.tb_coffre,80,0,16,16,30*16-cx,24*16-cy,16,16);
  // virevoltants qui roulent dans le vent
  if(IM.tb_virevoltant)for(const [y0,v,dec] of [[4.4,.045,0],[18.6,.06,900],[10.2,.05,2300]]){const span=(M.w+4)*16,x=span-((frame*v+dec)%span)-32,
    y=y0*16+Math.abs(Math.sin(frame/180+dec))*-5;ctx.drawImage(IM.tb_virevoltant,(Math.floor(frame/120)%4)*16,0,16,16,Math.round(x-cx),Math.round(y-cy),16,16)}};
// Le coffre de pierre, au bout du gué : la balance du premier Sanctuaire.
MAPS.ruines.inter['30,24']=async()=>{if(F.balance)return say('Le coffre est vide. La balance de pierre est dans ton sac.');
  sfx('catch');F.balance=true;await say(N()+' ouvre le coffre de pierre... et trouve une petite balance de pierre, très ancienne !');
  await say('Sur le socle : « Au premier Sanctuaire, chaque Pierre d\'Aube était pesée. Une Pierre qui ment ne pèse pas son poids. »');save()};
TALK_PRIO.archeologue=()=>!!F.balance&&!F.balanceRendue;
const _archeologue=TALK.archeologue;
TALK.archeologue=async function(n){
  if(F.balance&&!F.balanceRendue){F.balanceRendue=true;
    await say('La balance du premier Sanctuaire ! Tu as traversé le gué des anciens ? Sans t\'enfoncer ?','Archéologue');
    await say('Regarde : deux plateaux, et le poids gravé de chaque Pierre d\'Aube : 3 kg. Le Rite a toujours commencé par une pesée.','Archéologue');
    items.cristal=(items.cristal||0)+1;items.neuf=(items.neuf||0)+2;F.money=(F.money||0)+600;sfx('item');
    await say(N()+' reçoit un Cristal de force, 2 Liens Neuf et 6,00 écus. L\'archéologue garde la balance pour son musée.');save();return}
  if(!F.balance){await say('Le gué des anciens, au sud... Les dalles qui valent trois quarts portent. Les autres s\'enfoncent.','Archéologue');
    return say('Au bout, il y aurait un coffre du premier Sanctuaire. Je suis trop vieux pour tenter la traversée.','Archéologue')}
  return _archeologue(n)};

/* ---------- Maisons où l'on entre : habitants (cartes maison_hg, maison_mr, maison_ml) ---------- */
Object.assign(TALK,{
  async rosalie(){
    if(!F.etalVu){F.etalVu=true;await say('Bonjour ! Je suis Rosalie. Je cultive les légumes que tu vois au marché de Halle-Grain.','Rosalie');
      await say('Mon étal ne désemplit pas, et je me trompe parfois en rendant la monnaie... Tu veux bien m\'aider ?','Rosalie')}
    else await say('Tu reviens tenir l\'étal ?','Rosalie');
    const gm=(F.etalRecord||0)>=16,op=['Tenir l\'étal (5 clients)'].concat(gm?['Grand marché (8 clients)']:[],['Plus tard']);
    const c=await choose(op,{prompt:'Record : '+(F.etalRecord||0)+'/20'+(gm?', grand marché : '+(F.etalRecord2||0)+'/32':' (16 points ouvrent le grand marché)')+'. '+medTexte('etal')});
    if(c===0)return etalRosalie(false);
    if(gm&&c===1)return etalRosalie(true);
    return say('Reviens quand tu veux !','Rosalie')},
  async tom(){await say('Maman dit que je suis trop petit pour rendre la monnaie. Mais je sais que 1 écu, c\'est 100 centimes !','Tom')},
  async hector(){
    if(!F.hector){F.hector=true;await say('De la visite ! J\'ai défendu les murs de Montrempart pendant vingt-quatre ans.','Hector');
      await say('Contre une Armure, ce n\'est pas la force qui compte : c\'est le bon nombre. Prends ce petit bouclier, il m\'a sauvé plus d\'une fois.','Hector');
      items.bouclier=(items.bouclier||0)+1;sfx('item');await say(N()+' reçoit un Petit bouclier ! (Au combat : DÉF +2.)');save();return}
    if(F.vol&&!F.aube)return say('La nuit du vol, j\'ai vu une ombre filer vers le col, chargée comme un mulet. Une pierre de 3 kg, ça ne se cache pas dans une poche.','Hector');
    return say('Les murs de Montrempart n\'ont jamais cédé. Ce sont les hommes qui cèdent, parfois.','Hector')},
  async lina(){await say('Grand-père dit que je ferai une bonne sentinelle. Je compte déjà les soldats de la cour par rangs de 6 !','Lina')},
  async iselde(){
    if(F.sorel&&!F.iselde){F.iselde=true;await say('C\'est toi qui as retrouvé mon frère Sorel ? Merci... Merci du fond du cœur.','Iselde');
      await say('Il n\'aurait jamais dû tailler ces fausses Pierres. Prends ceci : une plume de héron, la plus légère du lac.','Iselde');
      items.plume=(items.plume||0)+1;sfx('item');await say(N()+' reçoit une Plume véloce ! (Au combat : VIT +3.)');save();return}
    if(F.beat_alba&&!F.sorel)return say('Mon frère Sorel a disparu hier soir... Céleste, l\'astronome, l\'a vu passer en courant.','Iselde');
    if(F.sorel)return say('Sorel a rallumé son four. Il dit qu\'il ne taillera plus jamais de copies. Moi, je tricote des écharpes pour les Gardiens !','Iselde');
    return say('Je suis Iselde, la sœur de Sorel le verrier. Il travaille trop : le four de sa verrerie ne s\'éteint jamais.','Iselde')},
  async chat3(){await say('Le chat d\'Iselde ronronne et joue avec une pelote de laine.')}
});

/* ---------- La côte (Tiny Coast) : vaguelettes, barques à quai, voilier au large ---------- */
// Vaguelettes animées sur une case d'eau sur 9 (choisie par hash ; pas sous un rocher) : images transparentes de tc_eau (ligne 6).
function drawVagues(M,cx,cy){const I=IM.tc_eau;if(!I)return;const x0=Math.max(0,Math.floor(cx/16)),y0=Math.max(0,Math.floor(cy/16));
  for(let y=y0;y<=Math.min(M.h-1,y0+H/16+1);y++)for(let x=x0;x<=Math.min(M.w-1,x0+W/16+1);x++){
    if(M.terrain[y][x]!=='W')continue;const h=hash(x,y,11);if(h%9||objAt(M,x,y))continue;
    ctx.drawImage(I,((Math.floor(frame/450)+h)%4)*16,96,16,16,x*16-cx,y*16-cy,16,16)}}
// Barque : coque 64 x 64 (c = couleur 0 à 3) et voile hissée (voile vraie) ou mât seul, en pixels d'écran.
function drawBarque(X,Y,c,voile){const B=IM.tc_barques,V=IM.tc_voiles;if(!B)return;X=Math.round(X);Y=Math.round(Y);
  ctx.drawImage(B,c*128,0,64,64,X,Y,64,64);if(V)ctx.drawImage(V,c*32,voile?0:128,32,64,X+16,Y-14,32,64)}
const _psDraw=MAP_DRAW.portsablier;
MAP_DRAW.portsablier=(cx,cy)=>{drawVagues(MAPS.portsablier,cx,cy);_psDraw(cx,cy);bl(ctx,'el',0,2,21*16-cx,24*16-cy);   // panneau du concours, sur le ponton
 
  [[10,24,0,false],[22,24,2,true],[27,25,3,false]].forEach(([x,y,c,v],i)=>drawBarque(x*16-cx,y*16-cy+Math.round(Math.sin(frame/600+i*2)),c,v))};
MAP_DRAW.route5=(cx,cy)=>{drawVagues(MAPS.route5,cx,cy);
  const L=MAPS.route5.w*16+128,X=((frame*.012)%L)-64;drawBarque(X-cx,23*16-cy+Math.round(Math.sin(frame/500)),1,true)};

/* ---------- Les cochers : la diligence vers les villes déjà visitées (sans « CS ») ----------
   Un cocher et son cheval attendent près de l'arrivée de chaque ville. On découvre chaque ville à pied, puis
   on peut y revenir en diligence : 0,40 écu par étape du chemin (route, biome ou ville traversée), gratuit avec
   le laissez-passer de la garnison (F.diligence, donné par Armand ; il permet aussi de voyager depuis MENU, MONDE). */
const COCHERS={cocher_bourg:'bourg',cocher_halle:'halle',cocher_mr:'montrempart',cocher_gv:'givrepic',cocher_ml:'mirelac',cocher_ps:'portsablier'};
const PRIX_ETAPE=40;
// Nombre d'étapes entre deux lieux de la carte (parcours en largeur sur LIEN_LIEUX).
function etapes(a,b){const vu=new Set([a]);let f=[a],n=0;
  while(f.length){if(f.includes(b))return n;const g=[];for(const x of f)for(const [u,v] of LIEN_LIEUX){const y=u===x?v:v===x?u:null;if(y&&!vu.has(y)){vu.add(y);g.push(y)}}f=g;n++}return 99}
async function cocher(ici){noteLieu();const vu=F.vu||[],dest=LIEUX.filter(l=>l.ville&&l.id!==ici&&vu.includes(l.id));
  if(!dest.length)return say('Je n\'emmène que dans les lieux que tu connais déjà : découvre d\'abord la prochaine ville à pied !','Cocher');
  const gratuit=!!F.diligence,prix=dest.map(l=>gratuit?0:PRIX_ETAPE*etapes(ici,l.id));
  const c=await choose(dest.map((l,k)=>gratuit?l.nom:l.nom+' : '+fmtE(prix[k])).concat(['Rester ici']),{cancel:true,
    prompt:gratuit?'Ton laissez-passer de la garnison ? Alors c\'est gratuit ! Où allons-nous ?':'0,40 écu par étape sur la route. Où allons-nous ? (Tu as '+fmtE(F.money||0)+'.)'});
  if(c<0||c>=dest.length)return say('Comme tu veux. Mes chevaux ne sont pas pressés.','Cocher');
  if((F.money||0)<prix[c])return say('Il te manque '+fmtE(prix[c]-(F.money||0))+' pour ce voyage.','Cocher');
  F.money=(F.money||0)-prix[c];if(prix[c])sfx('coin');const v=dest[c],a=v.arrivee;
  await fade(1,350);P.map=a.map;P.x=a.x;P.y=a.y;P.dir=a.dir;resetMover(P);wasMoving=false;music(mapMusic());noteLieu();await wait(250);await fade(0,350);
  await say('La diligence te dépose à '+v.nom+'.');save()}
for(const id in COCHERS){TALK[id]=()=>cocher(COCHERS[id]);TALK[id.replace('cocher','cheval')]=()=>say('Le cheval de la diligence. Il mâchonne son foin en attendant le départ.')}

/* ---------- Échanges de Familiers avec des habitants ----------
   Chaque habitant demande un Familier qui remplit une condition (un type, et un niveau pair, multiple de 3 ou de 4 :
   les multiples, comme les Liens Pair, Cinq et Neuf) et donne en échange un Familier d'une autre espèce, au même
   niveau, avec un surnom (f.surnom, sauvegardé). Un seul échange par habitant (F[flag]).
   Les espèces viennent de FAM (src/data/familiers.js, sprites Retromon) : quand de nouveaux Retromon y seront
   ajoutés, il suffira d'écrire leur identifiant dans « donne » (et d'ajouter d'autres habitants ici). */
const ECHANGES={
  octave:{who:'Octave',flag:'echOctave',donne:'angueclair',surnom:'Zap',desc:'un Familier de type Roche, de niveau pair',
    cond:f=>f.type==='Roche'&&f.lvl%2===0,
    pourquoi:f=>f.type!=='Roche'?f.name+' est de type '+f.type+'. Il me faut un Familier Roche.':'Niveau '+f.lvl+' : '+f.lvl+' = 2 × '+Math.floor(f.lvl/2)+' + 1, c\'est impair.',
    intro:'Je collectionne les cailloux... et les Familiers Roche ! Mon Anguéclair, Zap, rêve de voyager. Je te l\'échange contre un Familier Roche.',
    merci:'Un vrai Familier Roche, et de niveau pair ! Prends soin de Zap : il est rapide comme l\'éclair.',apres:'Ton Familier Roche se plaît bien dans ma collection. Et Zap, il va bien ?'},
  yuna:{who:'Yuna',flag:'echYuna',donne:'braisot',surnom:'Tison',desc:'un Familier dont le niveau est un multiple de 3',
    cond:f=>f.lvl%3===0,
    pourquoi:f=>'Niveau '+f.lvl+' : '+f.lvl+' = 3 × '+Math.floor(f.lvl/3)+' + '+(f.lvl%3)+'. Ce n\'est pas un multiple de 3.',
    intro:'Au hameau de Sakuraï, on dit que le chiffre 3 porte bonheur. Mon Braisot, Tison, ira à qui m\'apporte un Familier dont le niveau est un multiple de 3.',
    merci:'Un multiple de 3 ! Tison sera heureux avec toi. Il réchauffe même les nuits du Lac Gelé.',apres:'Le chiffre 3 m\'a porté chance : ton Familier est adorable.'},
  ewen:{who:'Ewen',flag:'echEwen',donne:'astreclat',surnom:'Comète',desc:'un Familier de type Onde, de niveau multiple de 4',
    cond:f=>f.type==='Onde'&&f.lvl%4===0,
    pourquoi:f=>f.type!=='Onde'?f.name+' est de type '+f.type+'. En mer, il me faut un Familier Onde.':'Niveau '+f.lvl+' : '+f.lvl+' = 4 × '+Math.floor(f.lvl/4)+' + '+(f.lvl%4)+'. Ce n\'est pas un multiple de 4.',
    intro:'Mon Astréclat, Comète, a le mal de mer. Il lui faut la terre ferme ! Moi, je veux un Familier Onde, de niveau multiple de 4 : un pour chaque point cardinal.',
    merci:'Un Familier Onde, et de niveau multiple de 4 : parfait pour mon bateau ! Comète te suivra sur la terre ferme.',apres:'Mon Familier Onde nage autour du bateau toute la journée. Merci encore !'}};
async function echange(id){const E=ECHANGES[id];
  if(F[E.flag])return say(E.apres,E.who);
  await say(E.intro,E.who);
  const c=await choose(['Proposer un Familier','Non merci'],{prompt:'Je cherche '+E.desc+'. Je donne '+FAM[E.donne].name+' « '+E.surnom+' » en échange.'});
  if(c!==0)return say('Reviens quand tu veux. L\'offre tient toujours.',E.who);
  if(team.length<2)return say('Tu n\'as qu\'un Familier : je ne vais pas te le prendre !',E.who);
  const k=await choose(team.map(f=>f.name+' N.'+f.lvl+' '+f.type),{cancel:true,prompt:'Quel Familier proposes-tu ?'});
  if(k<0)return say('Prends ton temps.',E.who);
  const f=team[k];if(!E.cond(f)){syn('bump');return say(E.pourquoi(f),E.who)}
  const ok=await choose(['Échanger','Garder '+f.name],{prompt:'Échanger '+f.name+' (niveau '+f.lvl+') contre '+FAM[E.donne].name+' « '+E.surnom+' » (niveau '+f.lvl+') ?'});
  if(ok!==0)return say('Comme tu veux. Ce Familier tient à toi, ça se voit.',E.who);
  const n=makeFam(E.donne,f.lvl);n.surnom=E.surnom;n.name=E.surnom;team[k]=n;F[E.flag]=true;
  F.seen=F.seen||[];F.caught=F.caught||[];if(!F.seen.includes(E.donne))F.seen.push(E.donne);if(!F.caught.includes(E.donne))F.caught.push(E.donne);
  sfx('catch');await say(f.name+' part avec '+E.who+'. '+E.surnom+' ('+FAM[E.donne].name+', niveau '+n.lvl+') rejoint ton équipe !');
  await say(E.merci,E.who);save()}
for(const id in ECHANGES)TALK[id]=()=>echange(id);

/* ---------- Tiny Castle et Tiny Farm : braseros, feu de camp, chien de Berthe ---------- */
// Braseros de la salle du trône (forteresse) : image animée par-dessus l'objet ; feu de camp du campeur (Route 2).
const _foDraw=MAP_DRAW.forteresse;
MAP_DRAW.forteresse=(cx,cy)=>{_foDraw(cx,cy);const k=Math.floor(frame/160)%4;if(IM.tcas_torches)for(const x of [3,7])ctx.drawImage(IM.tcas_torches,k*16,32,16,32,x*16-cx,0-cy,16,32)};
MAP_DRAW.route2=(cx,cy)=>{if(IM.tf_feu)ctx.drawImage(IM.tf_feu,(Math.floor(frame/140)%4)*16,0,16,16,4*16-cx,32*16-cy,16,16)};
TALK.chien_berthe=()=>say('Le chien de Berthe. Il surveille les moutons... et il les compte : un, deux, trois, « Ouaf » !');

/* ---------- Zack le skateur (Halle-Grain) : la planche à roulettes ----------
   Après l'Emblème du Grain, il prête sa vieille planche à qui calcule une vitesse (proportionnalité) :
   120 m en 20 s, donc 360 m en 1 minute. Ensuite : touche R (ou le SAC) pour rouler, dehors seulement. */
TALK.zack=async()=>{
  // Zack est un jeune inventeur : la planche à roulettes est SON engin (planche de chêne, roues de brouette), pas un
  // objet moderne. Il rêve des engins du Sud (annonce du monde suivant, plus avancé techniquement).
  if(F.skate){if(F.enSkate)return say('Belle glisse ! Dans les descentes, penche-toi un peu en avant.','Zack');
    return say(F.zackSud?'Alors, mon invention ? (Touche R pour monter dessus, dehors.)':
      (F.zackSud=true,'Les colporteurs du Sud racontent que là-bas, des engins roulent tout seuls, sans cheval. Un jour, j\'irai voir. En attendant, j\'améliore ma planche !'),'Zack')}
  await say('Yo ! Moi, c\'est Zack, inventeur. Regarde mon dernier engin : une planche de chêne, quatre roues de brouette et un peu de graisse d\'essieu.','Zack');
  await say('Je l\'appelle la planche à roulettes. Plus rapide que la diligence !','Zack');
  if(!(F.badges||[]).includes('grain'))return say('J\'en ai fabriqué une deuxième, mais je la réserve à '+GR('un vrai Gardien','une vraie Gardienne')+'. Reviens avec l\'Emblème du Grain !','Zack');
  await say('Mon record : 120 mètres en 20 secondes, sans poser le pied. Si tu me dis jusqu\'où j\'irais en une minute à la même vitesse, ma deuxième planche est à toi.','Zack');
  for(let essai=0;;essai++){const a=await askNumber('Combien de mètres en 1 minute ?',null,'Zack fait 120 m en 20 s, toujours à la même vitesse. Une minute, c\'est 60 secondes.');
    if(a===null)return say('Prends ton temps. La planche ne s\'envolera pas.','Zack');
    const v=parseAns(a);if(v===360)break;syn('bump');
    await say(essai?'Une minute, c\'est 3 fois 20 secondes. Alors 3 fois 120 mètres...':'Pas tout à fait. Combien de fois 20 secondes dans une minute ?','Zack')}
  F.skate=true;sfx('catch');await say('360 mètres, pile ! Tiens, elle est à toi.','Zack');
  await say(N()+' reçoit la Planche à roulettes ! '+(TACTILE()?'(Dehors : SAC, onglet CLÉS, pour monter dessus.)':'(Dehors, touche R pour monter dessus.)'));save()};

/* ---------- Ténébrak, le dragon ancien de la Galerie profonde (après l'aube) ----------
   Une fissure au fond de la Galerie (27, 6) : avant l'aube, un souffle froid ; après (F.aube), le dragon s'y
   réveille. Rencontre N20, écailles en Armure 4 (sim/sim.js : seul 0 %, à deux 82-96 %, à trois ~100 %) ;
   capturable avec les Liens ; battu sans être lié, il revient plus tard. */
MAPS.galerie.inter['27,6']=async()=>{
  if(F.tenebrak)return say('La fissure est silencieuse. Le dragon ancien voyage maintenant avec toi.');
  if(!F.aube)return say('Une fissure dans la roche. Un souffle glacé en sort... et, très loin, quelque chose respire.');
  await say('La fissure s\'élargit. Deux yeux rouges s\'ouvrent dans le noir.');
  await say('Réveillé par la lumière de l\'aube, le dragon ancien des galeries surgit de sa cachette !');
  await say('Ses écailles noires sont dures comme une armure. (Pour le lier, il faudra d\'abord l\'affaiblir... sans le mettre K.O.)');
  const r=await battle({foe:withArm(makeFam('tenebrak',65),4),wild:true,music:'boss'});
  if(r==='caught'){F.tenebrak=true;save();return}
  if(r==='lose')return blackout();
  if(r==='win')await say('Ténébrak s\'enfonce dans les profondeurs en grondant. Il reviendra dans sa fissure.')};
MAP_DRAW.galerie=(f=>(cx,cy)=>{if(f)f(cx,cy);const X=27*16-cx,Y=6*16-cy;
  ctx.fillStyle='#0e0a14';ctx.beginPath();ctx.moveTo(X+5,Y+1);ctx.lineTo(X+11,Y+2);ctx.lineTo(X+13,Y+15);ctx.lineTo(X+3,Y+15);ctx.closePath();ctx.fill();
  if(F.aube&&!F.tenebrak&&Math.floor(frame/900)%4){ctx.fillStyle='#e04040';ctx.fillRect(X+5,Y+7,2,1);ctx.fillRect(X+9,Y+7,2,1)}})(MAP_DRAW.galerie);

