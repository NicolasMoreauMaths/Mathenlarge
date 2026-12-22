/* Textes et scripts des personnages */
/* ---------- textes et scripts ---------- */
const N=()=>pname;
// Objectif de la quête principale : change F.quest et affiche le bandeau « Nouvel objectif ».
// Bandeaux (objectif, indice) : s'ils arrivent ensemble, ils s'affichent l'un après l'autre.
let banner=null;const bannerQ=[];
function showBanner(b){if(banner)bannerQ.push(b);else banner=b}
function setQuest(id){if(F.quest===id)return;F.quest=id;showBanner({title:'NOUVEL OBJECTIF',text:QUESTS[id],t:0});sfx('item')}
// Indice sur les Brouilleurs : noté une seule fois, bandeau « Nouvel indice », relu dans QUÊTE.
function addIndice(id){F.indices=F.indices||[];if(F.indices.includes(id))return;F.indices.push(id);showBanner({title:'NOUVEL INDICE',text:INDICES[id].lieu+' : noté dans QUÊTE.',t:0})}
function heal(){team.forEach(f=>f.pv=f.pvMax)}
/* Animation de soin : les Familiers de l'équipe s'affichent et leurs PV remontent jusqu'au maximum. */
async function healAnim(){const from=team.map(f=>f.pv);let k=0;sfx('item');
  ui={update(){},draw(){const n=team.length,w=Math.min(300,Math.max(tw('SOINS EN COURS...')+24,24+n*48)),x0=Math.round((W-w)/2),fx=Math.round(x0+(w-n*48+8)/2);drawBox(x0,40,w,96);txt('SOINS EN COURS...',x0+12,50,'#c84a2a');
    team.forEach((f,i)=>{const x=fx+i*48,img=IM['ff_'+f.id];if(img){const s=34/Math.max(img.width,img.height);ctx.drawImage(img,x+(40-img.width*s)/2,64+(36-img.height*s),img.width*s,img.height*s)}
      const pv=from[i]+(f.pvMax-from[i])*k,r=pv/f.pvMax;ctx.fillStyle=INK;ctx.fillRect(x,106,40,5);ctx.fillStyle='#d8dce8';ctx.fillRect(x+1,107,38,3);ctx.fillStyle=r>.5?'#48c060':r>.2?'#e8c030':'#e04848';ctx.fillRect(x+1,107,Math.round(38*r),3);
      for(let h=0;h<3;h++){const t=(k*2+h/3)%1;ctx.globalAlpha=1-t;ctx.fillStyle='#ff7aa8';const hx=x+8+h*11,hy=100-t*40;ctx.fillRect(hx,hy,2,2);ctx.fillRect(hx+3,hy,2,2);ctx.fillRect(hx-1,hy+1,7,2);ctx.fillRect(hx,hy+3,5,1);ctx.fillRect(hx+1,hy+4,3,1);ctx.globalAlpha=1}});
    txt('PV',x0+12,120,'#7880a0')}};
  await tween(1600,t=>k=t);heal();await wait(250);ui=null;sfx('catch')}
// Centres de soin : soigne avec l'animation et recharge la Trousse de soin.
// Soin au centre : animation, point de retour, Trousse rechargée, message de fin, puis (la nuit) dormir.
async function centreHeal(where,who,fin){await healAnim();F.heal={...where,who};
  if(F.hasKit&&F.kit<3){F.kit=3;await say('Ta Trousse de soin est rechargée (3/3).',who)}
  if(fin)await say(fin,who);await dormir(who)}
function famCard(f,dex){drawBox(40,6,240,152);ctx.fillStyle='#dfe8f4';ctx.fillRect(50,14,80,78);drawFam(f.id,'front',62,24);
  txt(f.name,140,20);typeTag(f.type,140,34);if(!dex)txt('NIV. '+(f.lvl||5),210,36);txt((dex?'PV de base ':'PV  ')+fmt(f.pv)+(dex?'':'/'+f.pvMax),140,52);txt('ATQ '+fmt(f.att||0)+'  DÉF '+fmt(f.def),140,64);txt('VIT '+(f.vit||0),140,76);if(!dex)txt('XP  '+(f.xp||0)+'/'+xpNext(f.lvl||5),210,76,'#3a6ad0');
  txt('ATTAQUES',54,92,'#7880a0');f.atk.forEach((a,i)=>{const y=103+i*11;txt(a.name,54,y);typeTag(a.type,152,y-2);txt(a.eff?STATN[a.eff.stat]+(a.eff.d>0?' +':' ')+a.eff.d:'PUIS. '+a.pow+((a.acc||100)<100?' '+a.acc+'%':''),206,y)})}
function formulaCard(){drawBox(16,46,288,80);txt('Dégâts =',30,58);txt('(Puissance + Attaque)',30,74,'#c84a2a');txt('× multiplicateur',30,90,'#c84a2a');txt('- Défense de l\'adversaire',30,106,'#3a6ad0')}
Object.assign(MAPS.village.inter,{
  '4,16':async()=>{if(F.secret)return say('Il n\'y a plus rien ici.');F.secret=true;items.quart++;await say(N()+' fouille dans l\'herbe...');sfx('item');await say(N()+' a trouvé un Lien ¼ !')}
});
for(let i=0;i<3;i++)MAPS.atelier.inter[(4+i)+',3']=()=>pickStarter(i);

const TALK={
  async mere(){if(!F.run)return momGift();if(!F.starter){await say('Ysée t\'attend à son atelier, au sud-est du village. Fais attention à toi.','Maman')}
    else{const tired=team.some(f=>f.pv<f.pvMax);heal();F.heal=null;
      await say(tired?'Oh, ton Familier a l\'air épuisé... Voilà, il est en pleine forme !':'Ton '+team[0].name+' est adorable ! Prends bien soin de lui.','Maman');
      if(F.carnet)await say('Fais bien attention sur la Route 1.','Maman')}},
  async lena(){if(!F.starter){await say('Salut ! Mon frère est déjà parti chez Ysée. Il était debout avant le soleil !','Léna');
      await say(TACTILE()?'(La croix pour marcher, A pour parler, MENU pour le menu.)':'(Flèches ou ZQSD pour marcher, Espace pour parler, Échap pour le menu.)','Léna')}
    else if(F.won)await say('Malo a perdu contre toi ? Il va bouder toute la journée !','Léna');
    else await say('Malo n\'arrête pas de se vanter de sa victoire... Prends ta revanche sur la Route 1 !','Léna')},
  async bastien(){await say('Ah, la jeunesse... Dans le temps, je pêchais des Familiers dans l\'étang avec mon père.','Bastien');
    if(!F.secret)await say('Quelqu\'un a perdu quelque chose derrière ma maison, côté couchant. Mes vieilles jambes ne m\'y emmènent plus...','Bastien');
    else await say('Tu l\'as trouvé ? Garde-le, il te sera plus utile qu\'à moi.','Bastien')},
  async ysee(){if(!F.starter)return say('Approche-toi de la table et choisis le Familier qui te ressemble le plus.','Ysée');
    if(F.quest==='route1'||F.quest==='halle'){await say('Halle-Grain est au bout de la Route 1. Anselme doit savoir ce qui se prépare.','Ysée');return}
    const tips=['Un Lien ½ ne fonctionne que si le Familier sauvage a au plus la moitié de ses PV. Affaiblis-le d\'abord !',
      'Les Brouilleurs comptent sur ta paresse. Quand un nombre te semble trop beau, refais le calcul.',
      'Avant d\'attaquer, regarde le type de ton adversaire. Le bon multiplicateur change tout.',
      'Remplis ton Carnet : chaque Familier rencontré y est noté.'];
    await say(tips[Math.floor(Math.random()*tips.length)],'Ysée')},
  async malo(){if(!F.starter)await say('Tu en as mis du temps ! Choisis vite, que je puisse prendre le mien !','Malo')},
  async timeo(){if(!F.carnet)await say('Les herbes hautes, au nord, c\'est plein de Familiers sauvages ! Sans Familier à toi, n\'y va surtout pas.','Timéo');
    else await say('Tu as un Familier ! Trop bien... Moi aussi, un jour, je partirai sur la Route 1.','Timéo')},
  async pecheur(){await say('Chut... Tu vois les remous ? Des Familiers Onde vivent dans cet étang.','Pêcheur');await say('Il faudra une canne à pêche pour les attraper. Reviens quand tu en auras une !','Pêcheur')},
  async soigneuse(){if(!F.metSoin){F.metSoin=true;await say('Bonjour... Je soigne les Familiers des Gardiens qui passent par la Route 1.','Soigneuse');
      if(!F.sacoche)await say('Cette nuit, un homme masqué m\'a volé ma sacoche de Liens. Il est parti vers le nord, vers Halle-Grain.','Soigneuse')}
    if(F.sacoche&&!F.sacocheRendue){F.sacocheRendue=true;await say('Ma sacoche ! Tu l\'as retrouvée ! Garde ces Liens, tu en feras meilleur usage que ce voleur.','Soigneuse');items.demi+=3;sfx('item');await say(N()+' a reçu 3 Liens ½ !')}
    await healAnim();F.heal={map:'route1',x:10,y:36,dir:'down',who:'Soigneuse'};await say('Voilà, tes Familiers sont en pleine forme.','Soigneuse')},
  async soigneuse2(){if(!F.metSoin2){F.metSoin2=true;await say('Oh, '+GR('un Gardien','une Gardienne')+' ! Je suis la sœur de la Soigneuse de la Route 1.','Soigneuse')}
    await healAnim();F.heal={map:'route2',x:6,y:35,dir:'left',who:'Soigneuse'};await say('Voilà ! Tes Familiers sont prêts pour Montrempart.','Soigneuse');
    if(!F.hasKit){await say('Tiens, prends ma Trousse de soin : trois soins pour toute ton équipe, où que tu sois.','Soigneuse');
      F.hasKit=true;F.kit=3;sfx('catch');await say(N()+' reçoit la Trousse de soin (3/3) !');
      await say('Les centres de soin la rechargent. Elle est dans ton SAC.','Soigneuse');save()}},
  async lucas(n){if(!F.beat_lucas)return trainerEncounter(n);await say('Les Familiers Roche ne sentent même pas l\'électricité... J\'aurais dû y penser.','Lucas')},
  async infirmiere(){await say('Bienvenue au centre de soin de Halle-Grain ! Je m\'occupe de tes Familiers.','Infirmière');
    await centreHeal({map:'centre',x:4,y:4,dir:'up'},'Infirmière','Voilà, ils sont en pleine forme. À bientôt !')},
  async leo(){if(!F.hasBox){await say('Salut ! Je suis Léo, l\'assistant d\'Ysée. Elle m\'a demandé de te donner ceci.','Léo');
      F.hasBox=true;F.box=F.box||[];sfx('catch');await say(N()+' reçoit la Boîte de Gardien !');
      await say('Ranges-y tes Familiers et reprends-les où que tu sois (MENU, BOÎTE).','Léo');save();return}
    await say('Ta Boîte de Gardien contient '+F.box.length+' Familier'+(F.box.length>1?'s':'')+'.','Léo')},
  marchand(){return shop('Gaspard','Bienvenue chez Gaspard ! Ici, tout est au juste prix... ou presque.')},
  marchand2(){return shop('Odile','Bienvenue chez Odile ! À Montrempart, on achète tout par paquets.')},
  sergent(){return puzzleRangs()},
  async brouilleur1(){},
  async apprentie(){await say('L\'arène est fermée. Des clients se font voler au marché, et Maître Anselme refuse de combattre tant que le tricheur court.','Apprentie');
    await say('Les marchands disent que le coupable vend des « affaires » incroyables. Mais une affaire trop belle...','Apprentie');if(F.quest==='route1')setQuest('halle')},
  async fraudeur(n){if(F.fraudeProuvee){await say('Encore toi ! Cette fois, je ne me laisserai pas faire.','Marchand pressé');return trainerEncounter(n,true)}
    await say('Approchez ! Lot de 5 pommes : 2,50 écus seulement ! Bien moins cher qu\'au détail, foi de marchand !','Marchand pressé');
    if(F.quest==='route1')setQuest('halle');
    const c=await choose(['Vérifier son prix','Partir'],{prompt:'Lot de 5 pommes : 2,50 écus. Une affaire ?'});if(c!==0)return;
    const a=await askNumber('Combien coûtent 5 pommes achetées une par une à l\'étal de fruits ? (en écus)',null,'Le marchand vend un lot de 5 pommes à 2,50 écus. Le prix d\'une pomme seule est affiché à l\'étal de fruits et légumes.');if(a===null)return;const v=parseAns(a);
    if(v===null||Math.round(v*100)!==225)return say('Le prix d\'une pomme est affiché à l\'étal de fruits et légumes. Refais le calcul.');
    await say('5 × 0,45 = 2,25 écus à l\'étal. Son « affaire » coûte 0,25 écu de plus ! Ce marchand vole ses clients.');F.fraudeProuvee=true;
    await trainerEncounter(n,true)},
  async vesper(){},
  async gardecol1(){await say('Le Col des Brumes est fermé, par ordre du capitaine. Trop de silhouettes masquées rôdent là-haut.','Garde du col')},
  gardecol2(){return TALK.gardecol1()},
  async alpiniste(){},async brouilleur2(){},async gardegv1(){},async gardegv2(){},
  async ancienne(){if(F.bois)return say('Le feu brûle de nouveau. Merci, '+GR('Gardien','Gardienne')+'. Givrepic n\'oublie jamais ceux qui l\'ont réchauffé.','Ancienne');
    if(F.boisTrouve)return say('Tu as retrouvé notre bois ! Partage-le entre les 4 familles, chacune dans son igloo. Que personne n\'en ait plus que les autres.','Ancienne');
    await say('Des hommes masqués ont emporté tout le bois du village cette nuit. Sans feu, on ne tiendra pas longtemps.','Ancienne');
    await say('Et ils ont gelé la porte du palais : notre championne Iris est enfermée dedans. La petite Kaya dit les avoir vus filer derrière le grand igloo, à l\'est.','Ancienne');
    if(F.quest==='vol')setQuest('givrepic')},
  async enfantgv(){await say('Mon papa dit qu\'avant, il y avait du soleil le matin. Même ici, dans la neige. C\'est vrai ?','Kaya')},
  marchand3(){return shop('Taïga','Bienvenue ! Je vends ce que je peux porter sur mon dos.')},
  async infirmiere3(){await say('Bienvenue au centre de soin de Givrepic. Venez vous réchauffer, vous et vos Familiers.','Infirmière');
    await centreHeal({map:'centre_gv',x:4,y:4,dir:'up'},'Infirmière','Voilà. Ils sont en pleine forme, et bien au chaud.')},
  async iris(){},
  // Soigneurs placés juste avant les chefs (pas de retour au centre de soin entre deux combats).
  async medic(){await say('Infirmier de la garnison. Le capitaine n\'aime pas qu\'on se présente devant lui en mauvais état.','Infirmier');
    await healAnim();await say('Voilà. Que la balance penche de ton côté !','Infirmier')},
  async guerisseuse(){await say('Le froid du palais épuise les Familiers. Laisse-moi les réchauffer avant que tu affrontes Iris.','Guérisseuse');
    await healAnim();await say('Ils sont prêts. Iris ne fait pas de cadeau.','Guérisseuse')},
  async malo3(){await say('Ils sont passés juste sous mon nez. Cette fois, '+N()+', on les retrouve ensemble.','Malo')},
  async fermiere(){await say('Bonjour ! Mes poules pondent chacune un œuf par jour. Avec deux poules, ça fait 14 œufs par semaine !','Fermière');
    await say('Ysée dit que ses Familiers Sève aiment picorer mes graines. Moi, je dis qu\'ils mangent tout !','Fermière')},
  async poule1(){sfx('blip');await say('Cot cot ! La poule te regarde de travers.')},
  async poule2(){sfx('blip');await say('Cot ! Elle picore un grain de maïs... puis un autre... puis un autre.')},
  async chat1(){await say('Le chat s\'étire au soleil. Il n\'a visiblement aucune intention de bouger.')},
  async crieur(){await say('Approchez, approchez ! Aujourd\'hui, tout est au juste prix au marché de Halle-Grain !','Crieur');
    await say('Enfin... presque tout. Gaspard vend ses lots un peu cher, mais chut, je n\'ai rien dit !','Crieur')},
  async fromagere(){await say('Mon fromage est le meilleur de la région. 3,15 écus la meule, et pas un centime de moins !','Fromagère');
    await say('Les gens de l\'arène viennent souvent ici pour vérifier leurs comptes. Bizarre, non ?','Fromagère')},
  async musicien(){await say('♪ Un, deux, trois... un, deux, trois... ♪ Ma musique a trois temps, comme la valse !','Musicien');
    await say('Si je joue 12 temps, ça fait 4 mesures. Les musiciens aussi comptent par paquets !','Musicien')},
  async chien(){sfx('blip');await say('Ouaf ! Le chien remue la queue. Il aimerait bien un bout de fromage.')},
  async soldat1(){await say('Hop, hop ! On s\'entraîne pour défiler. Le sergent veut toujours des rangs parfaits.','Soldat')},
  async soldat2(){await say('Mon armure pèse lourd... Margot dit qu\'elle laisse passer seulement les paquets de dégâts. Le reste, elle le garde !','Soldate')},
  async boulanger(){await say('Je fais 48 pains chaque matin, rangés par plaques de 6. Ça fait 8 plaques, pile ce qu\'il faut pour mon four.','Boulanger');
    await say('Si j\'en faisais 50, il m\'en resterait 2 sur le côté. Je déteste les restes !','Boulanger')},
  async chat2(){await say('Un chat roux. Il surveille les remparts... ou peut-être juste les souris.')},
  intendant(){return puzzleMonte()},
  async infirmiere2(){await say('Bienvenue au centre de soin de Montrempart ! Même les Familiers en armure ont besoin de repos.','Infirmière');
    await centreHeal({map:'centre_mr',x:4,y:4,dir:'up'},'Infirmière','Voilà, ils sont en pleine forme. Courage pour la forteresse !')},
  async sentinelle(){await say('Bienvenue à Montrempart, la ville forteresse ! Ici, tout se range : par rangs, par piles, par paquets.','Sentinelle');
    await say('Le Capitaine Armand t\'attend dans la forteresse, tout au nord. Ses portes ne s\'ouvrent qu\'à ceux qui savent compter juste.','Sentinelle')},
  async margot(){await say('Je suis Margot, la forgeronne. Je forge les armures des Familiers de la forteresse !','Margot');
    await say('Une Armure 5 ne laisse passer que des paquets de 5 dégâts. Le reste, elle le garde pour elle.','Margot');
    await say('Mais si tes dégâts tombent pile sur un multiple... crac ! L\'armure se brise. Le plus gros coup n\'est pas toujours le meilleur.','Margot')},
  async noe(){if(F.noeDone)return say('Les diviseurs de 24, je les connais par cœur maintenant : 1, 2, 3, 4, 6, 8, 12 et 24 !','Noé');
    await say('J\'ai 24 billes. Je veux les ranger en paquets tous pareils, sans qu\'il en reste une seule.','Noé');
    await say('Paquets de 1, paquets de 24... Combien de tailles de paquets différentes je peux faire ?','Noé');
    const a=await askNumber('Combien de tailles de paquets possibles pour 24 billes (sans reste) ?',null,'Noé a 24 billes. Il veut les ranger en paquets tous pareils, sans qu\'il en reste une seule. Paquets de 1, paquets de 24... combien de tailles différentes ?');if(a===null)return say('Reviens quand tu veux, je ne bouge pas !','Noé');
    if(parseAns(a)===8){F.noeDone=true;items.quart++;sfx('catch');await say('Oui, 8 ! Tiens, c\'est pour toi.','Noé');await say(N()+' a reçu un Lien ¼ !');save()}
    else await say('Hmm, je ne crois pas. Essaie : paquets de 1, de 2, de 3, de 4... lesquels tombent juste ?','Noé')},
  async nils(){if(!F.giftCarp){await say('Salut ! J\'ai un Carpillon, mais il s\'ennuie avec moi : je n\'ai pas le temps de m\'entraîner...','Nils');
      const c=await choose(['Je m\'en occupe !','Non merci'],{prompt:'Tu veux bien t\'occuper de mon Carpillon ?'});
      if(c===0){F.giftCarp=true;const f=makeFam('carpillon',13);F.seen=F.seen||[];F.caught=F.caught||[];if(!F.seen.includes('carpillon'))F.seen.push('carpillon');F.caught.push('carpillon');
        sfx('catch');if(team.length<6){team.push(f);await say(N()+' reçoit Carpillon (niveau '+f.lvl+') ! Il rejoint ton équipe.')}else{(F.box=F.box||[]).push({id:f.id,pv:f.pv,lvl:f.lvl,xp:0});await say(N()+' reçoit Carpillon ! Ton équipe est pleine : il part à l\'atelier d\'Ysée.')}
        await say('Merci ! Les Familiers Onde sont très forts contre les Roche, tu sais.','Nils');save();return}
      return say('D\'accord. Si tu changes d\'avis, je reste dans le coin !','Nils')}
    await say('Dans l\'arène, les portails ne s\'ouvrent qu\'avec le bon prix. Les étals, à l\'intérieur, donnent tous les prix !','Nils')},
  async vieux(){await say('Maître Anselme ? Ses Familiers Roche encaissent tout. Il paraît que l\'eau et les plantes en viennent à bout...','Vieil homme')},
  async garde(){await say('Halte ! La Route 2 est fermée pour travaux. Reviens plus tard, '+GR('Gardien','Gardienne')+'.','Garde')},
  async habitante(){await say('Ces fleurs poussent si bien depuis qu\'Ysée s\'est installée au village. Les Familiers Sève y sont peut-être pour quelque chose...','Habitante')}
};
async function gateScript(g){if(g.puzzle)return PUZZLES[g.puzzle](g);
  await say('Un portail fermé par un cadenas à chiffres. Une plaque indique :');await say('« '+g.q+' »');
  const a=await askNumber(g.q,null,g.ctx);if(a===null)return;const v=g.int?parseAns(a):centimes(a,parseAns(a));
  // g.int : réponse entière (forteresse) ; sinon un prix en écus, comparé au centime près (ans en centimes).
  const ok=v!==null&&(g.int?v===g.ans:Math.round(v*100)===g.ans);
  if(ok){F['gate_'+g.id]=true;sfx('catch');await say('Clic ! Le cadenas s\'ouvre : '+(g.int?String(g.ans):fmtP(g.ans))+' était la bonne réponse.');save()}
  else{syn('bump');await say(g.hint||'Le cadenas reste bloqué. Relis les prix sur l\'étal.')}}
// Réponse tapée → nombre. Accepte la virgule, les espaces (17 000), une fraction (5/4), une unité ou un mot à la fin
// (écus, cm, kg, L, °, %, boîtes, œufs, km/h...) et un point ou un « ! » final. Renvoie null si ce n'est pas un nombre.
// L'unité n'est pas vérifiée (sauf les centimes pour un prix : centimes()).
function lireAns(a){const t=String(a).toLowerCase().replace(/\s/g,'').replace(/,/g,'.').replace(/^=+/,'').replace(/[.!?;)]+$/,'');
  return t.match(/^(\d*\.?\d+)(?:\/(\d*\.?\d+))?((?:[\p{L}²³°%€'][\p{L}²³°%€'\/.]*)?)$/u)}
function parseAns(a){const m=lireAns(a);if(!m)return null;
  let v=Number(m[1]);if(m[2]!==undefined){const d=Number(m[2]);if(!d)return null;v=v/d}return v}
// Un prix en écus tapé en centimes (« 90 centimes », « 90 c ») : en écus.
function centimes(a,v){const m=lireAns(a);return v!==null&&m&&/^(c|cts?|centimes?)$/.test(m[3])?v/100:v}
// Comparaison d'une réponse à la valeur attendue (exacte, aux arrondis de calcul près : 5/4 = 1,25 ; 1/6 tapé « 1/6 »).
const same=(v,ans)=>v!==null&&Math.abs(v-ans)<1e-6;
// Durée tapée → minutes : « 11 h 25 », « 11h25min », « 11:25 », « 3 h ». Renvoie null sinon.
function parseDuree(a){const t=String(a).toLowerCase().replace(/\s/g,'');let m=t.match(/^(\d+)(?:h|:)(\d{1,2})?(?:min|mn|m)?$/);
  if(m)return Number(m[1])*60+Number(m[2]||0);m=t.match(/^(\d+)(?:min|mn|m)$/);if(m)return Number(m[1]);return null}
// Champ de réponse. fig (facultatif) : dessin affiché au-dessus du champ (figure, tableau, rapporteur...) ;
// le champ se place alors en bas de l'écran pour laisser la figure visible. ctx (facultatif) : l'énoncé
// (les données du problème), affiché au-dessus de la question pour qu'on n'ait pas à s'en souvenir.
// libre : réponse en texte, lue par l'appelant (askTexte) ; sinon, une réponse vide ou qui n'est pas un nombre (ni une
// durée) est redemandée sans compter d'erreur (« 9 boîtes » se lit 9, « neuf » non).
function askNumber(q,fig,ctx,libre){return new Promise(res=>{const f=document.getElementById('ansForm'),i=document.getElementById('ans'),no=document.getElementById('ansNo');
  const c=document.getElementById('ansCtx');c.textContent=ctx||'';c.hidden=!ctx;
  // « (ex. : 1 h 15) » dans la question : l'exemple du champ est le même
  const ph=i.placeholder,ex=/\(ex\. : ([^)]+)\)/.exec(q);if(ex)i.placeholder='ex. : '+ex[1];
  const lab=document.getElementById('ansQ');lab.textContent=q;lab.classList.remove('incompris');f.hidden=false;f.classList.toggle('low',!!fig);i.value='';setTimeout(()=>i.focus(),50);
  const keep=ui;if(fig)ui={update(){},draw:fig};
  const done=v=>{f.hidden=true;i.placeholder=ph;if(fig)ui=keep;cv.focus();held.length=0;pressed.clear();f.onsubmit=null;no.onclick=null;i.onkeydown=null;res(v)};
  f.onsubmit=e=>{e.preventDefault();const v=i.value.trim();
    if(!libre&&(!v||parseAns(v)===null&&parseDuree(v)===null)){if(v){lab.textContent='Je n\'ai pas compris : écris un nombre. '+q;lab.classList.add('incompris');syn('bump')}i.focus();i.select();return}
    done(v)};no.onclick=()=>done(null);i.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();done(null)}}})}
async function momGift(){const m=NPCS.find(n=>n.id==='mere');m.dir='right';
  await say('Ah, '+N()+', te voilà debout. Tu as vu le ciel ? Le soleil ne s\'est pas levé. Les coqs n\'ont même pas chanté.','Maman');
  await say('Ysée est passée tout à l\'heure. Elle avait l\'air bouleversée. Elle veut te voir à son atelier, au sud-est du village.','Maman');
  await say('Je sens que tu vas partir loin. Tiens, prends ça avec toi.','Maman');
  F.run=true;F.money=(F.money||0)+300;sfx('item');await say(N()+' a reçu les Baskets de course et 3 écus d\'argent de poche !');
  await say(OPT.run?'Avec ces baskets, tu cours tout le temps. Maintiens '+BTN.b+' pour marcher tranquillement.':'Maintiens '+(TACTILE()?'B':'X (ou Maj)')+' pour courir.','Maman');
  setQuest('atelier')}
async function yseeIntro(){F.metYsee=true;const y=NPCS.find(n=>n.id==='ysee');y.dir='down';
  await say('Te voilà, '+N()+'. Regarde autour de toi : mes registres déchirés, mes tiroirs retournés. Cette nuit, on est entré ici.','Ysée');
  await say('Ils ont laissé ça sur la table. Des chiffres partout, griffonnés, raturés... et un masque. Les Brouilleurs.','Ysée');
  addIndice('atelier');
  await say('Ils truquent les nombres pour semer la confusion, et pendant qu\'on recompte, ils volent. Cette fois, ils cherchaient la carte des Pierres d\'Aube.','Ysée');
  await say('Chaque Pierre est gardée par un champion d\'arène. Si les Brouilleurs les prennent toutes... le soleil ne se lèvera plus jamais.','Ysée');
  await say('Je suis trop vieille pour les poursuivre. Malo et toi, vous allez devenir Gardiens. Aujourd\'hui. Sur cette table, trois Familiers attendent.','Ysée');
  await say('Approche-toi et choisis celui qui te ressemble le plus.','Ysée')}
async function timeoStop(){await say('Hé ! Attends ! Ne va pas dans les herbes hautes sans Familier ! C\'est dangereux !','Timéo');
  P.dir='down';const sy=P.y;await tween(170,k=>{P.py=(sy+k)*16});P.y=sy+1;resetMover(P);wasMoving=false;held.length=0}
async function pickStarter(i){const id=ORDER[i];
  if(F.starter){return say(orbTaken(id)?'Il n\'y a plus rien ici.':'Ce Familier attend un autre Gardien.')}
  const b=FAM[id],card=()=>famCard(makeFam(id));
  await say(b.name+', le Familier '+b.type+' ! '+b.desc,null,card);
  const c=await choose(['Je le choisis !','Je regarde encore'],{prompt:'Tu choisis '+b.name+' ?'},card);
  if(c!==0)return;
  F.starter=id;team=[makeFam(id)];F.seen=[id];F.caught=[id];renderMap('atelier');
  sfx('item');await say(N()+' a reçu '+b.name+' !');
  const m=NPCS.find(n=>n.id==='malo'),mid=COUNTER[id];m.dir='left';
  await say('Alors moi, je prends '+FAM[mid].name+' !','Malo');F.maloPick=true;renderMap('atelier');
  await say('Viens, on les essaie tout de suite ! Je te défie !','Malo');
  await say('Un premier duel ? D\'accord. Mais d\'abord, la formule des dégâts.','Ysée',formulaCard);
  await say('Le multiplicateur dépend des types : ×2 si c\'est super efficace, ×½ si ça l\'est peu. Charge, une attaque Neutre, compte toujours ×1.','Ysée',formulaCard);
  const fm=makeFam(COUNTER[id]);fm.pvMax=fm.pv=MALO_PV[id];fm.atk=[fm.atk[0]];
  const won=(await battle({tid:'malo',foe:fm,trainer:'Malo',scripted:true,taunt:'Mon '+fm.name+' ne connaît que Charge pour l\'instant... mais ça suffira !'}))==='win';F.won=won;
  if(won){await say('Quoi ?! J\'ai perdu ?!','Malo');await say('Garde tes Brouilleurs. Moi, je vais gagner le Tournoi de l\'Aube, et là, tout le monde verra qui est le vrai Gardien.','Malo')}
  else{await say('Ha ! Trop facile !','Malo');await say('Les Brouilleurs ? Je m\'en occupe tout seul. Toi, tu ferais mieux de t\'entraîner. À plus !','Malo')}
  await fade(1,250);F.battleDone=true;heal();await wait(200);await fade(0,250);
  if(!won)await say('Perdre fait partie de l\'apprentissage. Repense aux nombres : quelle attaque faisait vraiment le plus de dégâts ?','Ysée');
  await say('Écoute-moi bien maintenant. Va à Halle-Grain, au nord. Préviens Anselme, le champion de l\'arène : il garde la Pierre du Grain.','Ysée');
  await say('Les Brouilleurs sont plus forts que toi. Pour les arrêter, il faudra battre les arènes, une à une... jusqu\'au Tournoi de l\'Aube.','Ysée');
  F.carnet=true;items.demi+=3;sfx('item');await say('Ysée te donne son Carnet de Gardien et 3 Liens ½ pour tes premières captures. Vos Familiers sont soignés.');
  await say('La Route 1 commence au nord du village. Fais bien attention. Et méfie-toi des nombres trop beaux pour être vrais.','Ysée');setQuest('route1');save()}

/* Boutique (Gaspard à Halle-Grain, Odile à Montrempart) : mêmes offres, mêmes prix. */
async function shop(name,hello){await say(hello,name);
    const OFF=BOUTIQUES[name]||BOUTIQUES.Gaspard;   // chaque ville a ses offres (src/objets.js)
    const mb=()=>{const t=fmtP(F.money||0)+' écus';drawBox(W-tw(t)-44,6,tw(t)+38,24);if(IM.ui_moneybag)ctx.drawImage(IM.ui_moneybag,W-tw(t)-36,10);txt(t,W-tw(t)-16,14)};
    const OIC=OFF.map(o=>ITEMS[Object.keys(o[2])[0]].icon).concat([null]);
    const prix=p=>F.fidelite?Math.round(p*.9):p;   // Carte de fidélité (médaille d'or de l'étal) : -10 %
    for(;;){const lab=OFF.map(([n,p])=>n+'\t'+fmtP(prix(p)));lab.push('Quitter');
      const c=await choose(lab,{cancel:true,prompt:'Que veux-tu acheter ?'+(F.fidelite?' (Carte de fidélité : -10 %)':''),x:6,y:34,icons:OIC},mb);if(c<0||c>=OFF.length)break;const [n,p0,g]=OFF[c],p=prix(p0);
      if((F.money||0)<p){await say('Tu n\'as pas assez d\'écus pour ça. Tu as '+fmtE(F.money||0)+'.',name,mb);continue}
      F.money-=p;for(const k in g)items[k]=(items[k]||0)+g[k];sfx('coin');await say('Et voilà : '+n+' ! Merci bien.',name,mb)}
    await say('À bientôt !',name)}

/* ---------- Forteresse de Montrempart : énigmes à manipuler ---------- */
// Cour : 36 soldats en rangs égaux. 3 serrures = 3 façons différentes (au moins 2 rangs, au moins 2 soldats par rang).
const RANGS_N=36;
function drawRanks(r){const q=Math.floor(RANGS_N/r),rest=RANGS_N-r*q,cw=Math.min(14,Math.floor(270/Math.max(q,1))),ch=Math.min(14,Math.floor(120/r));
  drawBox(10,8,300,166);txt(r+' rang'+(r>1?'s':'')+' de '+q+' soldats'+(rest?', reste '+rest:''),22,18,rest?'#d04040':'#2a8a3a');
  const x0=160-q*cw/2,y0=34;const sol=(x,y,c)=>{ctx.fillStyle=OUT;ctx.fillRect(x,y,8,9);ctx.fillStyle=c;ctx.fillRect(x+1,y+1,6,4);ctx.fillStyle='#f2c9a0';ctx.fillRect(x+2,y+4,4,2);ctx.fillStyle='#5a6a88';ctx.fillRect(x+1,y+6,6,2)};
  for(let i=0;i<r;i++)for(let j=0;j<q;j++)sol(x0+j*cw,y0+i*ch,'#a8b4c8');
  for(let k=0;k<rest;k++)sol(x0+k*cw,y0+r*ch+6,'#e04848');
  txt('A : continuer',196,160,'#7880a0')}
async function puzzleRangs(g){F.rangs=F.rangs||[];if(F.gate_g3)return say('Le portail de la cour est ouvert.');
  if(!F.rangsIntro){F.rangsIntro=true;await say('Garde-à-vous ! Mes 36 soldats doivent défiler en rangs égaux, sans qu\'il en reste un seul.','Sergent');
    await say('Ce portail a trois serrures. Chacune s\'ouvre quand on range les soldats d\'une nouvelle façon : au moins 2 rangs, au moins 2 soldats par rang.','Sergent')}
  for(;;){const a=await askNumber('En combien de rangs égaux ranges-tu les 36 soldats ? (serrures : '+F.rangs.length+'/3)',null,'36 soldats, en rangs égaux, sans qu\'il en reste un seul. Au moins 2 rangs, au moins 2 soldats par rang. Chaque serrure demande une façon nouvelle.'+(F.rangs.length?' Déjà faits : '+F.rangs.join(', ')+' rangs.':''));if(a===null)return;
    const r=parseAns(a);if(r===null||r!==Math.floor(r)||r<2||r>18){await say('Il faut au moins 2 rangs et au moins 2 soldats par rang : entre 2 et 18 rangs.','Sergent');continue}
    const q=Math.floor(RANGS_N/r),rest=RANGS_N-r*q;sfx('accept');await waitA(()=>drawRanks(r));
    if(rest){syn('bump');await say('36 = '+r+' × '+q+' + '+rest+' : il reste '+rest+' soldat'+(rest>1?'s':'')+' sans rang ! Les rangs ne sont pas égaux.','Sergent');continue}
    if(F.rangs.includes(r)){await say(r+' rangs de '+q+' : on l\'a déjà fait ! Il me faut une autre façon.','Sergent');continue}
    F.rangs.push(r);sfx('catch');await say('36 = '+r+' × '+q+' : '+r+' rangs de '+q+' soldats, parfait ! Une serrure s\'ouvre. ('+F.rangs.length+'/3)','Sergent');
    if(F.rangs.length>=3){F.gate_g3=true;await say('Les trois serrures sont ouvertes : le portail de la cour s\'ouvre !');save();return}}}
// Salle des blasons : allumer exactement les boucliers divisibles par 3.
const BLASONS=[{x:12,y:10,n:123},{x:14,y:10,n:214},{x:18,y:10,n:351},{x:20,y:10,n:404},{x:13,y:16,n:512},{x:19,y:16,n:627}];
BLASONS.forEach((b,i)=>{MAPS.forteresse.inter[b.x+','+b.y]=async()=>{F.lit=F.lit||[];const on=F.lit.includes(i);
  if(F.gate_g4)return say('Un bouclier marqué '+b.n+'.');
  const c=await choose([on?'L\'éteindre':'L\'allumer','Laisser'],{prompt:'Un bouclier marqué '+b.n+'. Il est '+(on?'allumé':'éteint')+'.'});
  if(c!==0)return;if(on)F.lit=F.lit.filter(k=>k!==i);else F.lit.push(i);sfx(on?'move':'accept')}});
MAP_DRAW.forteresse=(cx,cy)=>{const lit=F.lit||[];BLASONS.forEach((b,i)=>{const X=b.x*16-cx,Y=b.y*16-cy,on=lit.includes(i)||F.gate_g4;
  if(on){ctx.globalAlpha=.7+.25*Math.sin(frame/200);ctx.fillStyle='#ffd23f';ctx.fillRect(X-4,Y-4,24,24);ctx.fillStyle='#fff6c0';ctx.fillRect(X-1,Y-1,18,18);ctx.globalAlpha=1;bl(ctx,'items',1,4,X,Y)}
  const t=String(b.n),w=tw(t)+4,ty=b.y===10?Y-11:Y+17;ctx.fillStyle=OUT;ctx.fillRect(X+8-w/2-1,ty-1,w+2,11);ctx.fillStyle=on?'#ffd23f':'#f2eaf1';ctx.fillRect(X+8-w/2,ty,w,9);txt(t,X+8-w/2+2,ty+1,INK)})};
async function puzzleBlasons(g){F.lit=F.lit||[];
  if(!F.blasonsIntro){F.blasonsIntro=true;await say('Une plaque sur la porte : « Je ne m\'ouvre que si tous les boucliers divisibles par 3 sont allumés... et eux seuls. »')}
  const good=BLASONS.map((b,i)=>b.n%3===0?i:-1).filter(i=>i>=0),extra=F.lit.filter(i=>!good.includes(i)).length,miss=good.filter(i=>!F.lit.includes(i)).length;
  if(!extra&&!miss){F.gate_g4=true;sfx('catch');await say('Clac ! Tous les bons boucliers brillent : la porte s\'ouvre.');save();return}
  syn('bump');await say('Le mécanisme grince.'+(extra?' Au moins un bouclier allumé n\'est pas divisible par 3.':'')+(miss?' Il manque au moins un bouclier divisible par 3.':''))}
// Monte-charge : 100 boulets, 7 par voyage. Combien de voyages ? (le piège : 14, il reste 2 boulets en bas)
async function puzzleMonte(g){if(F.gate_g5)return say('Le passage vers la salle du trône est ouvert.');
  await say('Tous ces boulets doivent monter sur les remparts avant la nuit. 100 boulets, et le monte-charge n\'en prend que 7 à la fois.','Intendant');
  const a=await askNumber('Combien de voyages faut-il pour monter les 100 boulets ?',null,'100 boulets doivent monter sur les remparts. Le monte-charge n\'en prend que 7 à la fois.');if(a===null)return;const v=parseAns(a);
  if(v===15){F.gate_g5=true;sfx('catch');await say('Exactement : 14 voyages pleins (14 × 7 = 98 boulets) et un 15e voyage pour les 2 derniers !','Intendant');
    await say('Je t\'ouvre la salle du trône. Le capitaine t\'attend.','Intendant');save();return}
  if(v===null||v!==Math.floor(v)||v<1)return say('Il me faut un nombre de voyages.','Intendant');
  syn('bump');if(v*7<100)return say(v+' voyages : '+v+' × 7 = '+v*7+' boulets montés. Il en reste '+(100-v*7)+' en bas !','Intendant');
  return say(v+' voyages ? On peut en faire moins : '+(v-1)+' × 7 = '+(v-1)*7+', c\'est déjà assez pour tout monter.','Intendant')}
const PUZZLES={rangs:puzzleRangs,blasons:puzzleBlasons,monte:puzzleMonte};

/* Scène : vol de la Pierre du Rempart, juste après la victoire contre Armand (fin de la démo). */
async function theftScene(){await wait(300);sfx('hit');await tween(120,k=>flashA=k);await tween(300,k=>flashA=1-k);
  await say('Un fracas résonne au fond de la salle du trône. Puis un silence de plomb.');
  await say('Le socle derrière le trône... il est vide. Ma Pierre ! La Pierre du Rempart a disparu !','Capitaine Armand');
  await say('Pendant notre combat. Ils attendaient que je baisse ma garde, et j\'ai regardé ailleurs.','Capitaine Armand');
  await fade(1,300);F.vol=true;await wait(250);await fade(0,300);sfx('accept');
  await say(N()+' ! J\'ai vu une silhouette masquée filer par les remparts, vers le nord. Elle portait une pierre qui brillait !','Malo');
  await say('Sur le socle vide, un billet a été laissé, d\'une écriture fine et régulière :');
  await say('« Les nombres ne mentent jamais. Les hommes, si. Nous nous reverrons au Tournoi de l\'Aube. — Le Faussaire »');
  await say('Le Tournoi... Toutes les Pierres y sont réunies pour le Rite. S\'il les vole toutes là-bas, l\'aube ne reviendra jamais.','Capitaine Armand');
  await say('Alors on devient plus forts. On bat toutes les arènes, et on l\'attend au Tournoi. Cette fois, on fait équipe.','Malo');
  await say('Prends ce laissez-passer. Les diligences de la garnison t\'emmèneront dans toutes les villes que tu connais.','Capitaine Armand');
  F.diligence=true;sfx('item');await say(N()+' reçoit le Laissez-passer des diligences ! (MENU, puis MONDE)');
  addIndice('rempart');setQuest('vol')}

/* ---------- Givrepic et Palais de Givre : énigmes sur les fractions ---------- */
async function puzzlePorteGel(g){return say(F.bois?'La glace a fondu.':'La porte du palais est prise dans une épaisse couche de glace. Il faudrait un grand feu pour la faire fondre... mais le village n\'a plus de bois.')}
// Alcôve des vasques : remplir chaque vasque de 12 seaux jusqu'à sa marque (1/2, 2/3, 3/4).
const VASQUES=[{x:2,y:2,num:1,den:2},{x:4,y:2,num:2,den:3},{x:6,y:2,num:3,den:4}],VAS_MAX=12;
VASQUES.forEach((v,i)=>{MAPS.palais.inter[v.x+','+v.y]=async()=>{F.vas=F.vas||[0,0,0];const target=VAS_MAX*v.num/v.den;
  if(F.vasques)return say('L\'eau de la vasque a gelé à la bonne hauteur.');
  if(!F.vasIntro){F.vasIntro=true;await say('Une plaque : « Chaque vasque contient 12 seaux. Remplis-la jusqu\'à sa marque, ni plus ni moins. »')}
  const a=await askNumber('Combien de seaux verses-tu dans la vasque marquée '+v.num+'/'+v.den+' ? (elle en contient 12)');if(a===null)return;const n=parseAns(a);
  if(n===null||n!==Math.floor(n)||n<0||n>VAS_MAX)return say('La vasque contient 12 seaux : il faut un nombre entier entre 0 et 12.');
  F.vas[i]=n;sfx('accept');
  if(n===target){sfx('catch');await say(v.num+'/'+v.den+' de 12, c\'est '+target+' seaux : l\'eau s\'arrête pile sur la marque et gèle aussitôt.')}
  else await say(n<target?'L\'eau reste sous la marque '+v.num+'/'+v.den+'. La vasque se vide lentement par une fissure.':'L\'eau dépasse la marque '+v.num+'/'+v.den+' et déborde. La vasque se vide.');
  if(n!==target)F.vas[i]=0;
  if(VASQUES.every((w,k)=>F.vas[k]===VAS_MAX*w.num/w.den)){F.vasques=true;await say('Les trois vasques sont gelées à la bonne hauteur. Au fond du palais, un premier verrou de glace se brise.');save()}}});
// Alcôve des miroirs : allumer les miroirs de la plus petite fraction à la plus grande.
const MIROIRS=[{x:13,y:2,n:3,d:4},{x:15,y:4,n:1,d:3},{x:17,y:2,n:2,d:3},{x:17,y:5,n:1,d:2}];
MIROIRS.forEach((m,i)=>{MAPS.palais.inter[m.x+','+m.y]=async()=>{F.mir=F.mir||[];
  if(F.miroirs)return say('Le miroir brille d\'une lumière froide.');
  if(!F.mirIntro){F.mirIntro=true;await say('Une plaque : « Allume les miroirs du plus petit au plus grand. Une seule erreur, et la lumière se brise. »')}
  if(F.mir.includes(i))return say('Ce miroir est déjà allumé : '+m.n+'/'+m.d+'.');
  const rest=MIROIRS.map((x,k)=>k).filter(k=>!F.mir.includes(k)),min=rest.reduce((a,k)=>MIROIRS[k].n/MIROIRS[k].d<MIROIRS[a].n/MIROIRS[a].d?k:a,rest[0]);
  if(i!==min){syn('bump');F.mir=[];return say('Le miroir '+m.n+'/'+m.d+' s\'allume... puis toute la lumière se brise. Il restait une fraction plus petite.')}
  F.mir.push(i);sfx('accept');await say('Le miroir '+m.n+'/'+m.d+' s\'allume.');
  if(F.mir.length===MIROIRS.length){F.miroirs=true;sfx('catch');await say('1/3, 1/2, 2/3, 3/4 : les quatre miroirs brillent ensemble. Un second verrou de glace se brise.');save()}}});
MAP_DRAW.palais=(cx,cy)=>{F.vas=F.vas||[0,0,0];const lab=(t,X,Y,c)=>{const w=tw(t)+4;ctx.fillStyle=OUT;ctx.fillRect(X+8-w/2-1,Y-1,w+2,11);ctx.fillStyle=c;ctx.fillRect(X+8-w/2,Y,w,9);txt(t,X+8-w/2+2,Y+1,INK)};
  VASQUES.forEach((v,i)=>{const X=v.x*16-cx,Y=v.y*16-cy,lv=F.vasques?v.num/v.den:(F.vas[i]||0)/VAS_MAX;
    ctx.fillStyle=OUT;ctx.fillRect(X+17,Y,4,16);ctx.fillStyle='#d8e8f4';ctx.fillRect(X+18,Y+1,2,14);ctx.fillStyle='#4aa8e0';ctx.fillRect(X+18,Y+15-Math.round(14*lv),2,Math.round(14*lv));
    ctx.fillStyle='#e04848';ctx.fillRect(X+16,Y+15-Math.round(14*v.num/v.den),6,1);lab(v.num+'/'+v.den,X,Y-11,F.vasques?'#bfe6ff':'#f2eaf1')});
  MIROIRS.forEach((m,i)=>{const X=m.x*16-cx,Y=m.y*16-cy,on=F.miroirs||(F.mir||[]).includes(i);
    if(on){ctx.globalAlpha=.6+.25*Math.sin(frame/220);ctx.fillStyle='#bfe6ff';ctx.fillRect(X-3,Y-3,22,22);ctx.globalAlpha=1;bl(ctx,'nature',1,16,X,Y)}
    lab(m.n+'/'+m.d,X,Y+17,on?'#bfe6ff':'#f2eaf1')})};
async function puzzleTrone(g){if(F.vasques&&F.miroirs){F.gate_g7=true;sfx('catch');await say('Les deux verrous de glace sont brisés : le passage vers le trône s\'ouvre.');save();return}
  await say('Un mur de glace bloque le passage. Deux verrous y sont pris : un du côté des vasques'+(F.vasques?' (brisé)':'')+', un du côté des miroirs'+(F.miroirs?' (brisé)':'')+'.')}
PUZZLES.portegel=puzzlePorteGel;PUZZLES.trone=puzzleTrone;
/* Scène : Vesper tente de voler la Pierre du Givre (fin de la démo, chapitre 3). */
async function vesperScene(){await wait(300);sfx('hit');await tween(120,k=>flashA=k);await tween(300,k=>flashA=1-k);
  await say('Le froid tombe d\'un coup. Une silhouette sombre se détache derrière le trône.');
  await say('Cette fois, pas de diversion, pas de faux marchand. Écarte-toi, '+GR('Gardien','Gardienne')+'. La Pierre du Givre vient avec moi.','Vesper');
  await say('Pas si vite ! J\'ai suivi tes traces depuis Montrempart, Vesper. Vas-y, '+N()+', je couvre la sortie !','Malo');
  const r=await battle({tid:'vesper',foes:[makeFam('brumelle',25),makeFam('astreclat',25),makeFam('galetin',25)],trainer:'Vesper',music:'vesper',money:1000,
    taunt:'Le Faussaire a vu des milliers de Gardiens comme toi. Aucun n\'a tenu jusqu\'au Tournoi.'});
  if(r!=='win'){heal();await say('Tes Familiers s\'effondrent... mais Iris et Malo s\'interposent. Vesper recule.')}
  await say('Tch. Garde ta Pierre. Une de plus ou de moins... le Tournoi décidera de tout.','Vesper');
  await say('En s\'enfuyant, Vesper laisse tomber un morceau de parchemin. Une carte, à moitié brûlée.');
  await say('On y lit : « SANCTUAIRE DE L\'AUBE — TOURNOI — LES HUIT PIERRES, LE MÊME JOUR, AU MÊME ENDROIT. »');
  await say('Il ne veut pas voler les Pierres une à une. Il veut les prendre toutes, le jour du Rite.','Iris');
  await say('Alors on sera là. Avec huit emblèmes, et des Familiers capables de le battre.','Malo');
  addIndice('carte');setQuest('fin3')}

/* ---------- Défis des habitants (src/data/defis.js) ---------- */
function defiFor(npc){return DEFIS.find(d=>d.npc===npc&&!(F.defis||[]).includes(d.id)&&(!d.needs||F[d.needs]))}
// d.fig : nom d'une fonction de dessin (src/figures.js), affichée pendant le défi au-dessus du champ de réponse.
async function defiTalk(d){const fig=d.fig&&window[d.fig]?window[d.fig]:null;await say(d.intro,d.who,fig);
  const c=await choose(['Relever le défi','Plus tard'],{prompt:'Défi : '+d.ask},fig);if(c!==0)return say('Reviens quand tu veux, le défi ne bouge pas !',d.who);
  const a=await askNumber(d.ask,fig,d.intro);if(a===null)return;const v=d.cents?centimes(a,parseAns(a)):parseAns(a);
  // Au centime près pour les prix (cents), sinon au millième près (fractions acceptées : 5/4 = 1,25).
  const ok=v!==null&&(d.cents?Math.round(v*100)===Math.round(d.ans*100):same(v,d.ans));
  if(!ok){syn('bump');return say('Hmm, ce n\'est pas ça. '+d.hint,d.who,fig)}
  F.defis=F.defis||[];F.defis.push(d.id);sfx('catch');await say(d.ok,d.who);
  const r=d.reward;if(r.k==='money'){F.money=(F.money||0)+r.n;sfx('coin');await say(N()+' reçoit '+fmtE(r.n)+' !')}
  else{items[r.k]=(items[r.k]||0)+r.n;sfx('item');await say(N()+' reçoit '+itemNom(r.k,r.n)+' !')}
  const done=F.defis.length;if(done===DEFIS.length)await say('Tu as relevé tous les défis des habitants des Terres d\'Aube. Bravo !');save()}

/* ---------- Givrepic : retrouver le bois volé, puis le partager équitablement entre les 4 familles ---------- */
const BOIS_N=36,FAMILLES=[{nom:'Nanouk',x:3,y:16,w:3},{nom:'Aput',x:10,y:17,w:2},{nom:'Ivalu',x:22,y:16,w:3},{nom:'Siku',x:25,y:10,w:3}];
MAPS.givrepic.inter['28,12']=async()=>{if(F.boisTrouve)return say('La cachette est vide.');
  await say('Sous une bâche couverte de neige : des bûches, empilées en vitesse. Le bois du village !');
  F.boisTrouve=true;F.boisR=BOIS_N;F.boisFam=[0,0,0,0];sfx('catch');await say(N()+' récupère les '+BOIS_N+' bûches volées.');
  await say('Il faut maintenant les rendre aux 4 familles, à parts égales.');if(F.quest==='vol')setQuest('givrepic');save()};
FAMILLES.forEach((f,k)=>{for(let i=0;i<f.w;i++)for(let j=0;j<3;j++)MAPS.givrepic.inter[(f.x+i)+','+(f.y+j)]=()=>deposeBois(k)});
async function deposeBois(k){const f=FAMILLES[k];
  if(F.bois)return say('La famille '+f.nom+' se réchauffe près du feu. Ça sent la soupe chaude.');
  if(!F.boisTrouve)return say('L\'igloo de la famille '+f.nom+'. Il y fait presque aussi froid que dehors : il n\'y a plus de bois.');
  if(!F.boisR)return say('Tu n\'as plus de bûches à donner.');
  const a=await askNumber('Combien de bûches déposes-tu chez la famille '+f.nom+' ? (il t\'en reste '+F.boisR+')');if(a===null)return;const v=parseAns(a);
  if(v===null||v!==Math.floor(v)||v<0||v>F.boisR)return say('Tu as '+F.boisR+' bûches : tu peux en déposer entre 0 et '+F.boisR+'.');
  F.boisFam[k]+=v;F.boisR-=v;sfx('accept');await say('La famille '+f.nom+' a maintenant '+F.boisFam[k]+' bûche'+(F.boisFam[k]>1?'s':'')+'. Il t\'en reste '+F.boisR+'.');
  if(F.boisR>0)return;
  const mx=Math.max(...F.boisFam),mn=Math.min(...F.boisFam);
  if(mx!==mn){const a1=FAMILLES[F.boisFam.indexOf(mx)].nom,b1=FAMILLES[F.boisFam.indexOf(mn)].nom;syn('bump');
    await say('La famille '+b1+' n\'a que '+mn+' bûches, et la famille '+a1+' en a '+mx+' ! Ce n\'est pas juste.','Ancienne');
    await say('Les familles se disputent, et finissent par te rendre tout le bois. Il faut recommencer le partage.');F.boisR=BOIS_N;F.boisFam=[0,0,0,0];return}
  sfx('catch');await say('Chaque famille a '+mx+' bûches : 4 × '+mx+' = '+BOIS_N+'. Personne n\'a plus que les autres !');
  await say('Les familles mettent chacune deux bûches de côté et allument un grand feu devant le palais. La glace de la porte fond lentement...');
  F.bois=true;F.gate_g6=true;setQuest('arene3');save()}
MAP_DRAW.givrepic=(cx,cy)=>{if(!F.boisTrouve||F.bois)return;
  FAMILLES.forEach((f,k)=>{const X=(f.x+f.w/2)*16-cx,Y=f.y*16-cy-12,t=String(F.boisFam[k]),w=tw(t)+22;ctx.fillStyle=OUT;ctx.fillRect(X-w/2-1,Y-1,w+2,14);ctx.fillStyle='#f2eaf1';ctx.fillRect(X-w/2,Y,w,12);
    bl(ctx,'items',6,6,X-w/2+1,Y-2);txt(t,X-w/2+18,Y+2,INK)});
  const t='Bûches : '+F.boisR;drawBox(4,4,tw(t)+20,22);txt(t,14,11,INK)};
