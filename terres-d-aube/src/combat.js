/* Combat */
/* ---------- combat ---------- */
// Toute l'équipe en état de combattre gagne l'expérience (le Familier au combat comme les autres).
async function gainXPAll(g){const fs=team.filter(f=>f.pv>0);if(!fs.length)return;
  await say(fs.length>1?'Toute l\'équipe gagne '+g+' points d\'expérience !':fs[0].name+' gagne '+g+' points d\'expérience !');
  for(const f of fs){f.xp+=g;await levelUps(f)}}
async function gainXP(f,g){f.xp+=g;await say(f.name+' gagne '+g+' points d\'expérience !');await levelUps(f)}
async function levelUps(f){
  while(f.xp>=xpNext(f.lvl)){f.xp-=xpNext(f.lvl);const b=FAM[f.id],oldMax=f.pvMax,oldDef=f.def;f.lvl++;const g=pvGagne(f.lvl);f.pvMax+=g;f.pv+=g;f.def=defAt(b,f.lvl);
    if(B&&B.me===f)B.meHP=f.pv;sfx('niveau');await say(f.name+' passe au niveau '+f.lvl+' !'+(g?' PV max : '+oldMax+' + '+g+' = '+f.pvMax+'.':''));
    if(f.def>oldDef)await say('Sa Défense augmente : DÉF '+oldDef+' + 1 = '+f.def+'.');
    {const na=attAt(b,f.lvl);if(na>f.att){await say('Son Attaque augmente : ATQ '+f.att+' + 1 = '+na+'.');f.att=na}}
    if(f.lvl===LEARN2_LVL&&LEARN2[f.id]&&!f.atk.some(a=>a.name===LEARN2[f.id].name)){const L=LEARN2[f.id];f.atk.push({...L,eff:{...L.eff}});sfx('catch');
      await say(f.name+' apprend '+L.name+' ! ('+STATN[L.eff.stat]+' '+(L.eff.d>0?'+':'')+L.eff.d+(L.eff.who==='self'?' pour lui-même':' pour l\'adversaire')+', pendant tout le combat)')}
    if(f.lvl===LEARN_LVL&&LEARN[f.id]&&!f.atk.some(a=>a.name===LEARN[f.id].name)){f.atk.push({...LEARN[f.id]});sfx('catch');await say(f.name+' apprend '+LEARN[f.id].name+' ! (type '+LEARN[f.id].type+', puissance '+LEARN[f.id].pow+')')}}}
function firstAlive(){return team.findIndex(f=>f.pv>0)}
function mapMusic(){const M=MAPS[P.map];return M&&M.music||'village'}
// Le nom d'un dresseur dans une phrase : les prénoms tels quels (« Galetin d'Anselme », « contre Lucas »), les rôles
// avec leur article (« Le Brouilleur veut se battre ! », « Rocaillou de la randonneuse », « contre l'alpiniste »,
// « du Faussaire »). forme : 'sujet' (majuscule), 'de' ou rien (complément).
const ROLE_F=/^(Brouilleuse|Apprentie|Matelote|Moissonneuse|Pêcheuse|Randonneuse|Soldate|Capitaine Coralie)(?= |$)/u,
  ROLE_M=/^(Brouilleur|Apprenti|Alpiniste|Illusionniste|Caravanier|Garde|Marchand|Marin|Matelot|Nageur|Patineur|Pêcheur|Samouraï|Soldat|Capitaine)(?= |$)/u;
function nomDresseur(n,forme){let art='',reste=n;const m=n.match(/^(Le|La) (.*)$/);
  if(m){art=m[1].toLowerCase();reste=m[2]}
  else if(ROLE_F.test(n)||ROLE_M.test(n)){art=ROLE_F.test(n)?'la':'le';if(!/^Brouill/.test(n))reste=n.charAt(0).toLowerCase()+n.slice(1)}
  const voy=/^[aeiouàâéèêëîïôöûüœ]/i.test(reste);if(art&&voy)art="l'";
  if(forme==='de')return !art?(voy?"d'":'de ')+n:(art==='le'?'du ':art==='la'?'de la ':"de l'")+reste;
  const s=!art?n:art==="l'"?art+reste:art+' '+reste;return forme==='sujet'?s.charAt(0).toUpperCase()+s.slice(1):s}
function setMe(f){B.me=f;f.label=f.name;B.meHP=f.pv;B.meA=1;B.meDrop=0}
function xpFor(f,o){return Math.round((Math.round(f.pvMax/2)+vieuxNiv(f.lvl))*(o.wild?1:1.5))}
async function usePotion(f){items.potion--;const before=f.pv,add=Math.min(10,f.pvMax-f.pv);f.pv+=add;sfx('soin');
  if(B&&B.me===f){if(OPT.anim)await effet('soin',false);await tween(400,k=>B.meHP=before+add*k)}
  await say(f.name+' récupère '+fmt(add)+' PV : '+fmt(before)+' + '+fmt(add)+' = '+fmt(f.pv)+(add<10?' (PV max atteints).':'.'))}
async function battle(o){const foes=o.foes||[o.foe];let fi=0,foe=foes[0];if(o.wild)sfx('rencontre');
  for(const f of foes)f.label=o.wild?f.name+' sauvage':f.name+' '+nomDresseur(o.trainer,'de');
  const see=f=>{F.seen=F.seen||[];if(!F.seen.includes(f.id))F.seen.push(f.id)};see(foe);
  for(const f of foes){if(f.mirageMax){f.mirage=f.mirageMax;f.mirageRe=f.mirageRe0||0}if(f.tide)f.tideN=0}
  B={tid:o.tid,trX:0,showFoe:!!o.wild||!o.tid,foe,intro:1,hud:false,showMe:false,meX:0,foeX:0,meDrop:0,foeDrop:0,meA:1,foeA:1,meBlink:false,foeBlink:false,foeHP:foe.pv,fx:null,orb:null,meCrit:0,foeCrit:0,act:0};for(const f of team)f.mod={};for(const f of foes)f.mod={};setMe(team[firstAlive()]);
  music(o.music||(o.wild?'wild':'fight'));for(let i=0;i<(OPT.anim?3:1);i++){await tween(90,k=>flashA=k);await tween(90,k=>flashA=1-k)}
  await fade(1,200);scene='battle';await fade(0,150);if(OPT.anim)await tween(700,k=>B.intro=1-k);else B.intro=0;
  if(o.wild){cri(foe.id);await say('Un '+foe.name+' sauvage apparaît !')}else{await say(nomDresseur(o.trainer,'sujet')+' veut se battre !');if(!B.showFoe){await tween(300,k=>B.trX=k*130);B.showFoe=true;B.foeA=0;await tween(250,k=>B.foeA=k)}cri(foe.id);await say(nomDresseur(o.trainer,'sujet')+' envoie '+foe.name+' !')}
  B.showMe=true;cri(B.me.id);await say('Vas-y, '+B.me.name+' !');B.hud=true;
  if(o.taunt)await say(o.taunt,o.trainer);
  if(foes.some(f=>f.frost)&&!F.tipFrost){F.tipFrost=true;const n=foes.find(f=>f.frost).frost;
    await say('Ce Familier est couvert de GIVRE '+(FRAC[n]||'1/'+n)+' : il absorbe une partie de chaque coup. Le feu le fait fondre.')}
  if(foes.some(f=>f.mirageMax)&&!F.tipMirage){F.tipMirage=true;const n=foes.find(f=>f.mirageMax).mirageMax;
    await say('Ce Familier s\'entoure de MIRAGES : '+n+' reflets et un seul vrai. Ton attaque a 1 chance sur '+(n+1)+' de toucher le vrai.');
    await say('Chaque reflet touché disparaît : 1 chance sur '+n+', puis... c\'est certain !')}
  if(foes.some(f=>f.tide)&&!F.tipTide){F.tipTide=true;const k=foes.find(f=>f.tide).tide;
    await say('Attention : ce Familier a la MARÉE +'+k+'. À chacun de ses tours, ses coups montent avec la marée : +0, puis +'+k+', puis +'+2*k+', puis +'+3*k+'.');
    await say('Ensuite, la marée redescend : +'+2*k+', +'+k+', +0... et elle remonte.')}
  if(foes.some(f=>f.arm)&&!F.tipArmor){F.tipArmor=true;const n=foes.find(f=>f.arm).arm;
    await say('Attention : ce Familier porte une ARMURE '+n+' ! Si tes dégâts sont un multiple de '+n+', elle se brise. Sinon, elle retient le reste.')}
  if(!o.scripted&&!F.tipTypes){F.tipTypes=true;await say('Astuce : '+BTN.menu+' montre la table des types. Quand la jauge CRIT est pleine, ton coup fait deux fois plus de dégâts !')}
  if(o.wild&&!F.tipCatch){F.tipCatch=true;await say('Pour lier un Familier sauvage : SAC, puis un Lien. Un Lien ½ ne marche que s\'il a au plus la moitié de ses PV.')}
  let result;
  // Ordre d'attaque : le plus rapide (VIT) frappe en premier ; à égalité, au hasard.
  const foeFirst=()=>{const a=st(B.me,'vit'),b=st(foe,'vit');return b>a||(b===a&&Math.random()<.5)};
  // Tour de l'adversaire. Renvoie 'lose' si toute l'équipe est K.O.
  const foeTurn=async()=>{await attack(foe,B.me,pickFoeMove(foe,B.me),false);if(foe.tide)foe.tideN=(foe.tideN||0)+1;
    if(B.me.pv<=0){sfx('ko');await tween(400,k=>{B.meDrop=k*30;B.meA=1-k});await say(B.me.name+' est K.O. !');
      if(firstAlive()<0)return 'lose';
      const j=await pickFighter('Quel Familier envoies-tu ?',false);setMe(team[j]);B.meA=0;cri(B.me.id);await tween(250,k=>B.meA=k);await say('Vas-y, '+B.me.name+' !');return 'ko'}};
  // Adversaire K.O. : XP, Familier suivant ou victoire.
  const foeDown=async()=>{sfx('ko');await tween(400,k=>{B.foeDrop=k*30;B.foeA=1-k});await say(foe.label+' est K.O. !');await gainXPAll(xpFor(foe,o));
    // Le Familier suivant de l'adversaire arrive jauge CRIT vide (sinon il frappait souvent double d'entrée : audit du 22/12/2026).
    fi++;if(fi<foes.length){foe=foes[fi];B.foe=foe;B.foeHP=foe.pv;B.foeDrop=0;B.foeA=0;B.foeCrit=0;see(foe);cri(foe.id);await say(nomDresseur(o.trainer,'sujet')+' envoie '+foe.name+' !');await tween(300,k=>B.foeA=k);
      if(foe.arm)await say(foe.name+' porte une Armure '+foe.arm+'.');if(foe.frost)await say(foe.name+' est couvert de Givre '+(FRAC[foe.frost]||'1/'+foe.frost)+'.');
      if(foe.mirage)await say(foe.name+' s\'entoure de '+foe.mirage+' reflets : 1 chance sur '+(foe.mirage+1)+' de toucher le vrai.');
      if(foe.tide)await say('La marée de '+foe.name+' repart de zéro : +0, +'+foe.tide+', +'+2*foe.tide+', +'+3*foe.tide+', puis elle redescend.');return 'next'}
    return 'win'};
  for(;;){
    // Premières captures : quand le Familier sauvage tombe à la moitié de ses PV, on le dit, et le curseur va sur SAC.
    if(o.wild&&!F.tipLien&&(F.caught||[]).length<=1&&foe.pv>0&&foe.pv*2<=foe.pvMax&&(items.demi||0)>0){F.tipLien=true;
      await say(foe.name+' est affaibli : c\'est le moment de le lier ! Ouvre le SAC et lance un Lien ½.');B.act=1;B.sacLiens=true}
    const act=await chooseAction(o);
    if(act.t==='flee'){await say('Tu prends la fuite !');result='fled';break}
    let foeDone=false;
    if(act.t==='atk'&&foeFirst()){foeDone=true;const r=await foeTurn();if(r==='lose'){result='lose';break}if(r==='ko')continue}
    if(act.t==='atk'){await attack(B.me,foe,B.me.atk[act.i],true);
      if(foe.pv<=0){const r=await foeDown();if(r==='win'){result='win';break}continue}}
    else if(act.t==='switch'){await say(B.me.name+', reviens !');await tween(250,k=>B.meA=1-k);setMe(team[act.i]);B.meA=0;cri(B.me.id);await tween(250,k=>B.meA=k);await say('Vas-y, '+B.me.name+' !')}
    else if(act.t==='item'){const r=await useItemBattle(act.k,o);if(r==='caught'){result='caught';break}if(r===false)continue}
    if(!foeDone){const r=await foeTurn();if(r==='lose'){result='lose';break}}}
  for(const f of team)delete f.mod;
  if(result==='win'&&!o.wild){music(null);sfx('victory');await say('Tu as gagné le duel contre '+nomDresseur(o.trainer)+' !');if(o.money){F.money=(F.money||0)+o.money;sfx('coin');await say('Tu remportes '+fmtE(o.money)+' !')}}
  if(result==='win'&&o.wild){const m=5+Math.round(vieuxNiv(foe.lvl)*10);F.money=(F.money||0)+m;await say(foe.name+' a laissé tomber '+fmtE(m)+'. Tu les ramasses.')}
  if(result==='lose'){music(null);sfx('lose');await say(o.scripted?'Tu as perdu le duel...':'Tu n\'as plus de Familier en état de combattre...')}
  await fade(1,300);scene='world';B=null;music(mapMusic());await fade(0,300);return result}
function chooseAction(o){return new Promise(res=>{const opts=['ATTAQUE','SAC','ÉQUIPE','FUIR'],pos=[[200,194],[274,194],[200,214],[274,214]];
  const ok=k=>o.wild||k!==3;
  ui={i:B.act||0,update(){let i=this.i;if(take('left')||take('right')){i^=1;sfx('move')}if(take('up')||take('down')){i^=2;sfx('move')}this.i=i;take('b');
    if(take('menu')){ui=null;(async()=>{await typeChart();res(await chooseAction(o))})();return}
    if(!take('a'))return;sfx('accept');ui=null;B.act=i;
    (async()=>{if(!ok(i)){await say('Impossible de fuir un duel entre Gardiens !');return res(await chooseAction(o))}
      if(i===0){const a=await chooseAttack(B.me);if(a<0)return res(await chooseAction(o));return res({t:'atk',i:a})}
      // SAC : soins, Liens, objets de combat (src/objets.js). Utiliser un objet prend le tour.
      if(i===1){const e=await bagScreen(true,B.sacLiens?'lien':null);B.sacLiens=false;if(!e)return res(await chooseAction(o));
        if(ITEMS[e.k].cat==='lien'&&!o.wild){await say('On ne peut pas lier le Familier d\'un autre Gardien !');return res(await chooseAction(o))}
        return res({t:'item',k:e.k})}
      if(i===2){const j=await pickFighter('Qui envoies-tu au combat ?',true);if(j<0)return res(await chooseAction(o));return res({t:'switch',i:j})}
      res({t:'flee'})})()},
  draw(){textPanel();txt('Que doit faire',14,194);txt(B.me.name+' ?',14,210);drawBox(186,182,130,54);
    opts.forEach((s2,k)=>{txt(s2,pos[k][0],pos[k][1],ok(k)?INK:'#a8b0c8');if(k===this.i)cursor(pos[k][0]-10,pos[k][1])})}}})}
function chooseTeam(prompt,cancel,any){return new Promise(res=>{const n=team.length,tot=n+(cancel?1:0);
  const okI=k=>any==='ko'?team[k].pv<=0:any==='potion'?(team[k].pv>0&&team[k].pv<team[k].pvMax):any||(team[k].pv>0&&(!B||team[k]!==B.me));
  let start=0;for(let k=0;k<n;k++)if(okI(k)){start=k;break}
  // En combat, le curseur se place sur le premier Familier capable de se battre (ni K.O., ni déjà au combat).
  if(any===true&&B){for(let k=0;k<n;k++)if(team[k].pv>0&&team[k]!==B.me){start=k;break}}
  ui={i:start,msg:'',update(){if(take('up')){this.i=(this.i+tot-1)%tot;sfx('move')}if(take('down')){this.i=(this.i+1)%tot;sfx('move')}
      if(cancel&&take('b')){ui=null;res(-1);return}
      if(take('a')){if(this.i>=n){sfx('accept');ui=null;res(-1);return}
        if(!okI(this.i)){syn('bump');const f=team[this.i];this.msg=any==='ko'?f.name+' n\'est pas K.O. !':f.pv<=0?f.name+' est K.O. !':any==='potion'?f.name+' a déjà tous ses PV !':f.name+' est déjà au combat !';return}
        sfx('accept');ui=null;res(this.i)}},
    draw(){drawBox(8,6,304,172);txt(prompt,20,16,'#c84a2a');
      team.forEach((f,k)=>{const y=36+k*21,c=okI(k)||any===true?INK:'#a8b0c8';txt(f.name,32,y,c);typeTag(f.type,132,y-2);txt('N.'+f.lvl,186,y,c);
        txt(f.pv>0?'PV '+fmt(f.pv)+'/'+f.pvMax:'K.O.',226,y,f.pv>0?c:'#d04040');if(k===this.i)cursor(20,y)});
      if(cancel){const y=36+n*21;txt('Retour',32,y);if(this.i===n)cursor(20,y)}
      if(this.msg)txt(this.msg,20,164,'#d04040')}}})}
function drawOrbPx(x,X,Y,c){X=Math.round(X);Y=Math.round(Y);x.fillStyle=OUT;x.fillRect(X-3,Y-4,6,8);x.fillRect(X-4,Y-3,8,6);x.fillStyle=c;x.fillRect(X-3,Y-3,6,6);x.fillStyle='#ffffff';x.fillRect(X-2,Y-2,2,2)}
// Lien : la condition dépend du Lien (fraction des PV, PV pairs, multiple de 5 ou de 9, la nuit : ITEMS dans src/objets.js).
async function throwLien(k){items[k]--;const I=ITEMS[k];
  await say(N()+' lance '+itemNom(k,1)+' !');
  B.orb={x:90,y:130,k,sh:0};await tween(450,t=>{B.orb.x=90+(244-90)*t;B.orb.y=130+(70-130)*t-Math.sin(t*Math.PI)*46});
  sfx('accept');await tween(250,t=>B.foeA=1-t);await tween(200,t=>B.orb.y=70+18*t);await wait(150);
  const ok=I.test(B.foe);
  for(let s2=0;s2<(ok?3:1);s2++){await tween(380,t=>B.orb.sh=Math.sin(t*Math.PI*2)*3);B.orb.sh=0;await wait(260)}
  if(ok){sfx('catch');cri(B.foe.id);await say('Et hop ! '+B.foe.name+' est lié !');B.orb=null;F.caught=F.caught||[];F.caught.push(B.foe.id);const f=B.foe;
    if(team.length<6){team.push(f);await say(f.name+' rejoint ton équipe !')}else{(F.box=F.box||[]).push({id:f.id,pv:f.pv,lvl:f.lvl,xp:f.xp});await say('Ton équipe est pleine : '+f.name+' part dans ta Boîte.')}
    return true}
  B.orb=null;sfx('hit');await tween(250,t=>B.foeA=t);await say('Raté ! Le Lien se brise.');
  await say('Un '+I.nom+' ne fonctionne que si le Familier '+I.regle+'. Là, il a '+fmt(B.foe.pv)+' PV sur '+fmt(B.foe.pvMax)+'.');return false}
// Messages courts : le joueur voit le calcul de ses coups ; l'adversaire tient en une ligne.
async function attack(a,d,mv,mine){if(mine)await say(a.label+' utilise '+mv.name+' !');
  await tween(160,k=>{const v=Math.sin(k*Math.PI)*14;if(mine)B.meX=v;else B.foeX=-v});
  const ck=mine?'meCrit':'foeCrit';
  // Mirage (Mirelac) : l'adversaire relance ses reflets (pas de dégâts).
  if(mv.mirage){a.mirage=a.mirageMax;B[ck]=Math.min(CRIT_MAX,B[ck]+1);sfx('item');
    return say(a.label+' utilise Mirage : '+a.mirage+' reflets apparaissent ! (1 chance sur '+(a.mirage+1)+' de toucher le vrai)')}
  // Mirage : le coup vise une des n + 1 images. Raté : le reflet touché disparaît. Touché : tous disparaissent.
  let mir='';if(mine&&d.mirage>0&&(!mv.eff||mv.eff.who==='foe')){const n=d.mirage;
    if(Math.random()*(n+1)>=1){d.mirage=n-1;B[ck]=Math.min(CRIT_MAX,B[ck]+1);syn('bump');
      return say('C\'était un reflet ! Il se dissipe. '+(d.mirage?'Il en reste '+d.mirage+' : 1 chance sur '+(d.mirage+1)+' de toucher le vrai.':'Plus aucun reflet : le prochain coup touchera à coup sûr.'))}
    mir='Touché, le vrai ! (1 chance sur '+(n+1)+') Les reflets se dissipent. '}
  // Précision : une attaque à 90 % rate 1 fois sur 10.
  const acc=mv.acc||100;if(acc<100&&Math.random()*100>=acc){B[ck]=Math.min(CRIT_MAX,B[ck]+1);syn('bump');
    return say((mine?'':a.label+' utilise '+mv.name+'. ')+'Raté ! (précision '+acc+' %)')}
  if(mir)d.mirage=0;
  sfx(mv.eff?(mv.eff.who==='self'?'renfort':'att_magique'):SON_PHYSIQUE[mv.type]?'att_physique':'att_magique');
  if(OPT.anim){const surAdv=mine?!mv.eff||mv.eff.who==='foe':mv.eff&&mv.eff.who==='self';
    await effet(mv.eff&&mv.eff.who==='self'?'protection':FX2[mv.type]||'neutre',surAdv,()=>{const fd=FXDEF[mv.type]||FXDEF.Neutre,img=IM[fd[0]];return img&&{img,fw:fd[1],n:fd[2],cx:surAdv?244:84,cy:surAdv?74:152}})}
  // Attaque de statistique : pas de dégâts, la statistique change pour tout le combat.
  if(mv.eff){const t=mv.eff.who==='self'?a:d,k=mv.eff.stat,old=st(t,k);t.mod=t.mod||{};t.mod[k]=(t.mod[k]||0)+mv.eff.d;const nw=st(t,k);
    B[ck]=Math.min(CRIT_MAX,B[ck]+1);sfx(mv.eff.d>0?'item':'hit');
    const pre=mine?'':a.label+' utilise '+mv.name+'. ';
    if(nw===old)return say(mir+pre+'La '+STATN[k]+' de '+t.name+' ne peut pas descendre plus bas !');
    return say(mir+pre+STATN[k]+' de '+t.name+' : '+old+(mv.eff.d>0?' + ':' - ')+Math.abs(mv.eff.d)+' = '+nw+'.')}
  const {m,raw,dmg:base0}=damageOf(a,d,mv);
  // Marée +k (Port-Sablier) : bonus de dégâts qui monte puis redescend (tideBonus, src/familiers.js).
  const tb=!mine&&m!==0?tideBonus(a):0,base=base0+tb;
  const crit=B[ck]>=CRIT_MAX&&base>0;B[ck]=crit?0:Math.min(CRIT_MAX,B[ck]+1);
  const dmg0=crit?base*2:base;
  // Givre (Palais de Givre) : absorbe une fraction des dégâts ; une attaque Flamme le fait fondre.
  const fz=d.frost||0,fh=frostHit(dmg0,fz,mv.type);if(fh.melt)d.frost=0;const dmg=fh.pass;
  const arm=d.arm||0,ah=armorHit(dmg,arm),pass=ah.pass;if(arm&&dmg>0)d.arm=armorAfter(arm,ah);
  const key=mine?'foe':'me';sfx(m>=2||crit?'degats_fort':m<1?'degats_faible':'degats');B[key+'Blink']=true;await wait(380);B[key+'Blink']=false;
  const from=d.pv;d.pv=Math.max(0,d.pv-pass);await tween(450,k=>B[key+'HP']=from+(d.pv-from)*k);
  const eff=m>=2?'Super efficace ! ':m===0?'Aucun effet... ':m<1?'Peu efficace... ':'';
  const parts=[];
  if(crit)parts.push('Coup critique : '+fmt(base)+' × 2 = '+fmt(dmg0)+'.');
  if(fz&&dmg0>0)parts.push(fh.melt?'Le feu fait fondre le Givre !':'Givre '+(FRAC[fz]||'1/'+fz)+' : '+fmt(dmg0)+' - '+fmt(fh.abs)+' = '+fmt(dmg)+'.');
  if(arm&&dmg>0){if(ah.breaks)parts.push('Multiple de '+arm+' : l\'Armure se brise !');
    else parts.push('Armure '+arm+' : '+(pass>0?fmt(dmg)+' = '+arm+' × '+ah.q+' + '+fmt(ah.r)+', il passe '+fmt(pass)+'.':fmt(dmg)+' < '+arm+', rien ne passe.')+(d.arm<arm?' Armure '+arm+' - 1 = '+d.arm+'.':''))}
  if(crit||ah.breaks||fh.melt)sfx('catch');
  if(mine)await say(mir+eff+'('+mv.pow+' + '+fmt(st(a,'att'))+') × '+multStr(m)+' - '+fmt(st(d,'def'))+' = '+fmt(raw)+(m!==0&&raw<1?', soit 1':'')+'.'+(parts.length?' '+parts.join(' '):''));
  else await say(a.label+' utilise '+mv.name+' : '+eff+(m===0?'':'-'+fmt(pass)+' PV'+(tb?' (marée +'+tb+')':'')+'.')+(crit?' Coup critique !':''))}
// Le curseur reste sur la dernière attaque utilisée par ce Familier.
function chooseAttack(me){return new Promise(res=>{ui={i:Math.min(me.lastAtk||0,me.atk.length-1),update(){const n=me.atk.length;if(take('up'))this.i=(this.i+n-1)%n;if(take('down'))this.i=(this.i+1)%n;if(take('b')){ui=null;res(-1);return}
    if(take('menu')){const keep=this.i;ui=null;(async()=>{await typeChart();me.lastAtk=keep;res(await chooseAttack(me))})();return}
    if(take('a')){sfx('accept');ui=null;me.lastAtk=this.i;res(this.i)}},
  draw(){textPanel();const n=me.atk.length,sp=n<=2?14:12,y0=n<=2?191:187;me.atk.forEach((a,k)=>{txt(a.name,24,y0+k*sp);if(k===this.i)cursor(13,y0+k*sp)});
    const a=me.atk[this.i];
    const info=a.eff?STATN[a.eff.stat]+' '+(a.eff.d>0?'+':'')+a.eff.d+(a.eff.who==='self'?' (soi)':' (adv.)'):'PUISSANCE '+a.pow,prec='PRÉC. '+(a.acc||100)+' %';
    if(n<=2){txt('TYPE',168,191,'#7880a0');typeTag(a.type,210,189);txt(info,168,205);txt(prec,168,219,'#7880a0')}
    else{typeTag(a.type,168,188);txt(info,168,203);txt(prec,168,218,'#7880a0')}}}})}
// Jauge CRIT : CRIT_MAX crans ; pleine, elle clignote (le prochain coup sera critique).
function critGauge(v,x,y){const full=v>=CRIT_MAX,on=!full||Math.floor(frame/250)%2===0;ctx.fillStyle=OUT;ctx.fillRect(x-4,y-3,72,13);ctx.fillStyle='#f2eaf1';ctx.fillRect(x-3,y-2,70,11);txt('CRIT',x,y,full?'#c84a2a':'#7880a0');
  for(let i=0;i<CRIT_MAX;i++){const X=x+30+i*9;ctx.fillStyle=OUT;ctx.fillRect(X,y,8,7);ctx.fillStyle=i<v&&on?(full?'#ff7a30':'#f0c040'):'#d8dce8';ctx.fillRect(X+1,y+1,6,5)}}
function frostTag(n,x,y){const t='GIVRE '+(FRAC[n]||'1/'+n),w=tw(t)+8;ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,w+2,13);ctx.fillStyle='#5aa8d0';ctx.fillRect(x,y,w,11);txt(t,x+4,y+2,'#fff')}
function mirageTag(n,x,y){const t='MIRAGE 1/'+(n+1),w=tw(t)+8;ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,w+2,13);ctx.fillStyle='#8a5ab8';ctx.fillRect(x,y,w,11);txt(t,x+4,y+2,'#fff')}
function tideTag(f,x,y){const t='MARÉE +'+tideBonus(f),w=tw(t)+8;ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,w+2,13);ctx.fillStyle='#2a7a9a';ctx.fillRect(x,y,w,11);txt(t,x+4,y+2,'#fff')}
function armorTag(n,x,y){const t='ARMURE '+n,w=tw(t)+8;ctx.fillStyle=OUT;ctx.fillRect(x-1,y-1,w+2,13);ctx.fillStyle='#5a6a88';ctx.fillRect(x,y,w,11);txt(t,x+4,y+2,'#fff')}
function hpBox(f,x,y,hp,xpBar){drawBox(x,y,150,xpBar?60:56);txt(f.name,x+9,y+8);typeTag(f.type,x+150-tw(f.type.toUpperCase())-15,y+6);
  const r=Math.max(0,hp/f.pvMax);ctx.fillStyle=INK;ctx.fillRect(x+9,y+21,102,6);ctx.fillStyle='#d8dce8';ctx.fillRect(x+10,y+22,100,4);
  ctx.fillStyle=r>.5?'#48c060':r>.2?'#e8c030':'#e04848';ctx.fillRect(x+10,y+22,Math.round(100*r),4);const lv='N.'+(f.lvl||5);txt(lv,x+141-tw(lv),y+20);
  if(xpBar){ctx.fillStyle='#c8d0e8';ctx.fillRect(x+9,y+53,132,2);ctx.fillStyle='#3a8ae8';ctx.fillRect(x+9,y+53,Math.round(132*Math.min(1,(f.xp||0)/xpNext(f.lvl||5))),2)}
  // Statistiques en combat : vert si une attaque les a montées, rouge si elle les a baissées.
  const sc=k=>{const m=(f.mod&&f.mod[k])||0;return m>0?'#2a8a3a':m<0?'#d04040':INK};
  txt('PV '+fmt(Math.max(0,hp))+'/'+f.pvMax,x+9,y+32);const vt='VIT '+st(f,'vit');txt(vt,x+141-tw(vt),y+32,sc('vit'));
  txt('ATQ '+fmt(st(f,'att')),x+9,y+42,sc('att'));const dt='DÉF '+fmt(st(f,'def'));txt(dt,x+141-tw(dt),y+42,sc('def'))}
/* Effets d'attaque (pack Ninja Adventure, CC0 ; tools/convertir_effets.py) : une animation par type, jouée sur la
   cible ; « protection » (bouclier doré) quand un Familier se renforce, « soin » (étincelles vertes) pour les
   Potions. FXDEF : les premiers effets (Ninja Adventure aussi), si une image manque. */
// Attaques « physiques » (son de coup) ; les autres types ont le son « magique ».
const SON_PHYSIQUE={Neutre:1,Roche:1,Vent:1};
const FX2={Flamme:'flamme',Onde:'onde','Sève':'seve','Éclair':'eclair',Cristal:'cristal',Ombre:'ombre',Roche:'roche',Vent:'vent',Neutre:'neutre'};
// Effets (tools/convertir_effets.py, pack Ninja Adventure, CC0) : [largeur d'une image, agrandissement à l'écran]
const FXN={flamme:[25,2],onde:[30,2],seve:[30,2],eclair:[20,2],cristal:[32,2],roche:[60,1],ombre:[32,2],vent:[32,2],neutre:[32,2],soin:[30,2],protection:[24,2]};
async function effet(nom,surAdv,ancien){const img=IM['fx2_'+nom],d=FXN[nom];let f=null;
  if(img&&d)f={img,fw:d[0],k:d[1],n:Math.round(img.width/d[0]),f:0,cx:surAdv?244:84,cy:surAdv?72:148};else{f=ancien&&ancien();if(f)f.f=0}
  if(!f)return;B.fx=f;await tween(f.n*60,k=>f.f=Math.min(f.n-1,Math.floor(k*f.n)));B.fx=null}
const FXDEF={Flamme:['fx_flam',25,8],Onde:['fx_water',40,11],'Sève':['fx_plant',30,8],Roche:['fx_rock',30,14],'Éclair':['fx_thunder',20,8],Cristal:['fx_ice',32,9],Ombre:['fx_spirit',32,5],Neutre:['fx_arc',38,6]};
let battleBg=null;
function plat(x,cx,cy,rx,ry){x.save();x.fillStyle='rgba(30,40,10,.22)';x.beginPath();x.ellipse(cx+3,cy+4,rx,ry,0,0,7);x.fill();
  x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.clip();for(let j=-2;j<2;j++)for(let i=-5;i<5;i++)bl(x,'floor',1,8,cx+i*16,cy+j*16);
  x.fillStyle='rgba(255,230,180,.18)';x.fillRect(cx-rx,cy-ry,rx*2,ry);x.restore();
  x.lineWidth=2;x.strokeStyle='#5a3418';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.stroke();
  x.strokeStyle='#8ec850';x.beginPath();x.ellipse(cx,cy-1,rx-1,ry-1,0,Math.PI*1.05,Math.PI*1.95);x.stroke()}
function makeBattleBg(){const [c,x]=mk(W,182);
  const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#7cc8f0');g.addColorStop(1,'#dff3ff');x.fillStyle=g;x.fillRect(0,0,W,64);
  x.fillStyle='#ffffff';for(const [cx,cy,r] of [[38,16,8],[50,12,10],[63,17,7],[196,24,7],[208,19,10],[222,24,7],[290,12,6],[300,10,8]]){x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
  x.fillStyle='#a8d070';x.beginPath();x.moveTo(0,62);for(let i=0;i<=W;i+=8)x.lineTo(i,46+Math.sin(i*.025+1)*7);x.lineTo(W,64);x.lineTo(0,64);x.fill();
  for(let j=3;j<12;j++)for(let i=0;i<20;i++){const h=hash(i,j,9)%100;bl(x,'floor',h<14?1+h%4:0,12,i*16,j*16+6)}
  for(let i=-1;i<12;i++)bl(x,'nature',i%3===0?16:0,0,i*29-4,26,2,2);
  for(const [sx,sy,dx,dy] of [[1,10,6,150],[3,11,24,160],[0,11,296,96],[1,10,300,112],[6,11,150,74],[1,10,128,70]])bl(x,'nature',sx,sy,dx,dy);
  plat(x,244,94,52,13);plat(x,84,172,64,14);return c}
function makeIndoorBg(){const [c,x]=mk(W,182);x.fillStyle='#231c1a';x.fillRect(0,0,W,182);
  for(let j=2;j<12;j++)for(let i=0;i<20;i++)bl(x,'ifl',16+i%2,13+j%2,i*16,j*16+4);
  for(let i=0;i<20;i++)bl(x,'wall',3,6,i*16,24);
  bl(x,'house',3,15,26,2,2,2);bl(x,'house',5,15,262,2,2,2);bl(x,'house',3,15,170,2,2,2);bl(x,'house',5,15,118,2,2,2);
  const g=x.createLinearGradient(0,40,0,182);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.4,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,40,W,142);
  plat(x,244,94,52,13);plat(x,84,172,64,14);return c}
// Grottes et galeries (sol 'grotte') : paroi de roche sombre, sol de pierre, stalactites (au lieu de la prairie).
function makeCaveBg(){const [c,x]=mk(W,182);const g=x.createLinearGradient(0,0,0,182);g.addColorStop(0,'#1a1622');g.addColorStop(.45,'#3a3240');g.addColorStop(1,'#4a4048');x.fillStyle=g;x.fillRect(0,0,W,182);
  x.fillStyle='#2a2430';for(let i=0;i<W;i+=22){const h=10+hash(i,1,5)%26;x.beginPath();x.moveTo(i,0);x.lineTo(i+11,h);x.lineTo(i+22,0);x.fill()}   // stalactites
  x.fillStyle='#5a5060';x.beginPath();x.moveTo(0,70);for(let i=0;i<=W;i+=10)x.lineTo(i,62+Math.sin(i*.05)*5+hash(i,2,5)%4);x.lineTo(W,182);x.lineTo(0,182);x.fill();   // sol
  for(let k=0;k<40;k++){x.fillStyle=k%3?'rgba(0,0,0,.18)':'rgba(255,255,255,.07)';x.fillRect(hash(k,3,5)%W,70+hash(k,4,5)%110,2+hash(k,5,5)%5,2)}
  plat(x,244,94,52,13);plat(x,84,172,64,14);return c}
const BGS={};
/* Fond de combat selon le lieu (assets/fonds/*.png, tools/build_fonds.py) : en barque, toujours la mer ; sinon la
   carte (FOND_CARTE), puis par défaut la prairie dehors et un intérieur dedans. Les anciens fonds dessinés au vol
   (makeBattleBg...) ne servent que si une image manque. */
const FOND_CARTE={route1:'prairie',route2:'prairie',champs:'prairie',village:'prairie',halle:'prairie',montrempart:'prairie',mirelac:'prairie',jardin:'cerisiers',
  route4:'foret',cerisiers:'cerisiers',route3:'neige',lacgele:'neige',givrepic:'neige',route5:'desert',ruines:'ruines',marais:'marais',
  portsablier:'plage',ile:'plage',baie:'mer',navire:'navire',grotte:'grotte',galerie:'grotte',repaire:'grotte',
  forteresse:'forteresse',palais:'palais',arene:'arene',sanctuaire:'sanctuaire'};
function fondCombat(){const M0=MAPS[P.map];if(F.enBarque)return'mer';return FOND_CARTE[P.map]||(M0&&M0.outdoor?'prairie':'interieur')}
function drawBattle(){const M0=MAPS[P.map],fk=fondCombat(),img=IM['fond_'+fk],bk=M0&&!M0.outdoor?'in':M0&&M0.ground==='grotte'?'grotte':'out';
  if(img)ctx.drawImage(img,0,0);else{if(!BGS[bk])BGS[bk]=bk==='in'?makeIndoorBg():bk==='grotte'?makeCaveBg():makeBattleBg();ctx.drawImage(BGS[bk],0,0)}
  if(bk==='out'&&fk!=='grotte'){const a=obscurite();if(a>.01){ctx.fillStyle='rgba(10,12,44,'+(a*.75)+')';ctx.fillRect(0,0,W,182)}}   // la nuit tombe aussi sur le combat
  const ex=B.intro*170,mx=-B.intro*170;
  const blink=on=>on&&Math.floor(frame/70)%2===0;
  if(!B.showFoe)drawChar(B.tid,'down',0,220+ex+B.trX,40,3);
  else if(!blink(B.foeBlink)){const n=B.foe.mirage||0;
    // Mirage : n + 1 images identiques (on ne sait pas laquelle est la vraie).
    if(n>0){const pos=n===1?[-22,22]:[-40,0,40];ctx.globalAlpha=B.foeA*.78;for(const dx of pos)drawFam(B.foe.id,'front',216+ex+B.foeX+dx+Math.sin(frame/300+dx)*2,44+B.foeDrop);ctx.globalAlpha=1}
    else{ctx.globalAlpha=B.foeA;drawFam(B.foe.id,'front',216+ex+B.foeX,44+B.foeDrop);ctx.globalAlpha=1}}
  if(B.showMe&&!blink(B.meBlink)){ctx.globalAlpha=B.meA;drawFam(B.me.id,'back',56+mx+B.meX,120+B.meDrop);ctx.globalAlpha=1}
  else if(!B.showMe){drawChar('joueur','up',0,68+mx,138,2)}
  if(B.orb){if(GEM[B.orb.k])drawGem(ctx,B.orb.k,B.orb.x+B.orb.sh,B.orb.y);else drawItemIcon(ITEMS[B.orb.k].icon,B.orb.x+B.orb.sh-8,B.orb.y-8)}
  if(B.fx){const f=B.fx,h=f.img.height,k=f.k||2;ctx.drawImage(f.img,f.f*f.fw,0,f.fw,h,Math.round(f.cx-f.fw*k/2),Math.round(f.cy-h*k/2),f.fw*k,h*k)}
  if(B.hud){hpBox(B.foe,8,8,B.foeHP);hpBox(B.me,162,116,B.meHP,true);if(B.foe.arm)armorTag(B.foe.arm,17,68);if(B.foe.frost)frostTag(B.foe.frost,17,68);if(B.foe.mirage)mirageTag(B.foe.mirage,17,68);if(B.foe.tide)tideTag(B.foe,17,68);
    // La jauge CRIT se décale si l'étiquette (MIRAGE 1/3, MARÉE +12...) est longue.
    const tag=B.foe.mirage?'MIRAGE 1/'+(B.foe.mirage+1):B.foe.tide?'MARÉE +'+tideBonus(B.foe):'';
    critGauge(B.foeCrit,Math.max(96,tag?17+tw(tag)+20:0),70);critGauge(B.meCrit,242,105)}
  textPanel()}   // toujours, même sous une fenêtre (équipe, SAC) : sinon le bas de l'écran restait noir

// Choix d'un Familier en combat, avec la possibilité de lire son résumé avant de l'envoyer.
async function pickFighter(prompt,cancel){for(;;){const j=await chooseTeam(prompt,cancel,true);if(j<0)return -1;
  const f=team[j],opts=cancel?['ENVOYER','RÉSUMÉ','RETOUR']:['ENVOYER','RÉSUMÉ'];const c=await choose(opts,{cancel:!!cancel,x:206,y:120,w:108});
  if(c===1){await say(f.name+(f.pv<=0?' est K.O.':B&&f===B.me&&B.me.pv>0?' est au combat.':' est prêt à combattre.'),null,()=>famCard(f));continue}
  if(c!==0)continue;
  if(f.pv<=0){syn('bump');await say(f.name+' est K.O. : il ne peut pas combattre.');continue}
  if(B&&f===B.me&&B.me.pv>0){syn('bump');await say(f.name+' est déjà au combat !');continue}
  return j}}

// Choix de l'attaque adverse : au hasard, sans répéter une attaque de statistique déjà bien utilisée (±4).
const MIRAGE_MV={name:'Mirage',type:'Ombre',pow:0,mirage:true};
// Mirage : l'adversaire ne relance ses reflets que s'il lui reste des relances (f.mirageRe), 4 fois sur 10.
function pickFoeMove(f,target){if(f.mirageMax&&!f.mirage&&f.mirageRe>0&&Math.random()<.4){f.mirageRe--;return MIRAGE_MV}const ok=f.atk.filter(mv=>{if(!mv.eff)return true;const t=mv.eff.who==='self'?f:target;const m=(t.mod&&t.mod[mv.eff.stat])||0;return Math.abs(m)<4});
  const list=ok.length?ok:f.atk;return list[Math.floor(Math.random()*list.length)]}
