/* Apparence du héros : allure (coupe et tenue), couleur des cheveux, du haut et du bas.
   Personnages du « Retro RPG Character Pack » de the-pixel-nook (CC BY 4.0), convertis par tools/convertir_heros.py.
   Leurs couleurs sont en aplats : on recolore pixel par pixel les teintes des cheveux, du haut et du bas.
   F.look = {base, cheveux, haut, bas} (sauvegardé avec F) ; drawChar('joueur') utilise imgHeros().
   Le miroir de la chambre est gratuit avant le départ (tant que le Carnet n'est pas reçu) ; ensuite, la couturière
   Colette (Halle-Grain) teint les vêtements et le coiffeur Max (Montrempart) change la coupe et la couleur. */
// Allures : planche V3, teintes d'origine des cheveux, du haut, du bas (vide : rien à teindre).
const LOOKS={
  garcon:{nom:'Coupe courte',genre:'g',img:'V3Garcon',cheveux:['8f5e00'],haut:['fffdfc'],bas:['787040']},
  fille:{nom:'Longs cheveux',genre:'f',img:'V3Fille',cheveux:['dbb64e'],haut:['e44579'],bas:[]},
  fille2:{nom:'Bandeau',genre:'f',img:'V3Fille2',cheveux:['edbd34'],haut:['ff9393'],bas:[]},
  lunettes:{nom:'Lunettes rondes',genre:'g',img:'V3Lunettes',cheveux:['bc3e00'],haut:['c8c8d8'],bas:[]},
  enfant:{nom:'Mèche blonde',genre:'g',img:'V3Enfant',cheveux:['dbb64e'],haut:[],bas:['398630']},
  enfant2:{nom:'Deux couettes',genre:'f',img:'V3Enfant2',cheveux:['211607'],haut:['d75897'],bas:[]},
  fermier:{nom:'Salopette',genre:'g',img:'V3Fermier',cheveux:['9d4f29'],haut:['90c0f0'],bas:[]},
  garcon2:{nom:'Lunettes d\'aviateur',genre:'g',img:'V3Garcon2',cheveux:[],haut:['9d2222'],bas:['3570a1']}};
const LOOK_ORDRE=Object.keys(LOOKS);
const CHEVEUX=[['brun','8f5e00'],['châtain','9d4f29'],['blond','dbb64e'],['roux','bc3e00'],['noir','2c201c'],['gris','a8a8b8'],
  ['blanc','ececf2'],['bleu','3a6ec8'],['rose','e070a8'],['vert','4a9a40'],['violet','8a50c0']];
const TEINTES=[['blanc','f4f4f0'],['rouge','c83838'],['bleu','3a70c8'],['ciel','90c0f0'],['vert','48a048'],['jaune','e8c040'],
  ['orange','e88a38'],['rose','e47aa8'],['violet','8850b8'],['gris','8890a0'],['noir','3a3a48'],['kaki','787040']];
const PRIX_LOOK={haut:200,bas:200,coupe:400,cheveux:300};   // centimes ; Carte de fidélité : -10 %
for(const L of Object.values(LOOKS)){IMGS['v3_'+L.img]='assets/chars/'+L.img+'.png';   // chargées avec les autres images
  // masques des parties à recolorer (tools/build_images_derivees.py) : pas de lecture de pixels, qui échoue en file://
  for(const p of ['cheveux','haut','bas'])if(L[p].length)IMGS['m_'+L.img+'_'+p]='assets/chars/masques/'+L.img+'_'+p+'.png'}
function lookDe(F0){const L=(F0&&F0.look)||{};return {base:LOOKS[L.base]?L.base:(F0&&F0.genre==='f'?'fille':'garcon'),cheveux:L.cheveux||null,haut:L.haut||null,bas:L.bas||null}}
const _herosCache=new Map();
// Planche du héros pour une allure donnée (canvas 64 x 64, mis en cache).
function planche(look){const key=look.base+'|'+look.cheveux+'|'+look.haut+'|'+look.bas;if(_herosCache.has(key))return _herosCache.get(key);
  const L=LOOKS[look.base],src=IM['v3_'+L.img];if(!src)return null;const [c,x]=mk(src.width,src.height);x.drawImage(src,0,0);
  // chaque partie (aplat d'une seule couleur) : son masque, teint de la nouvelle couleur, posé par-dessus la planche
  for(const p of ['cheveux','haut','bas']){const v=look[p],m=IM['m_'+L.img+'_'+p];if(!v||!m)continue;
    const [c2,x2]=mk(src.width,src.height);x2.drawImage(m,0,0);x2.globalCompositeOperation='source-in';x2.fillStyle='#'+v;x2.fillRect(0,0,c2.width,c2.height);x.drawImage(c2,0,0)}
  _herosCache.set(key,c);return c}
function imgHeros(){return planche(lookDe(F))}
// Nom d'une teinte (la plus proche de la palette, pour les couleurs d'origine des planches).
const nomTeinte=(L,v)=>{const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)],a=rgb(v);let b=L[0],m=1e9;
  for(const t of L){const c=rgb(t[1]),d=(a[0]-c[0])**2+(a[1]-c[1])**2+(a[2]-c[2])**2;if(d<m){m=d;b=t}}return b[0]};
// Aperçu : le héros en grand, qui tourne sur lui-même, avec l'allure proposée.
function drawApercu(look,titre){const c=planche(look);drawBox(196,8,118,160);txt(titre||'Aperçu',206,16,'#c84a2a');
  if(c){const d=['down','left','up','right'][Math.floor(frame/700)%4],col={down:0,up:1,left:2,right:3}[d];
    ctx.fillStyle='#e8eef8';ctx.fillRect(215,34,80,80);ctx.drawImage(c,col*16,(Math.floor(frame/250)%4)*16,16,16,223,38,64,64)}
  const L=LOOKS[look.base];txt(L.nom,206,122,INK);
  if(L.cheveux.length){txt('Cheveux :',206,136,'#5a6a8a');txt(nomTeinte(CHEVEUX,look.cheveux||L.cheveux[0]),206,148,'#5a6a8a')}}
// Choisir dans une liste avec l'aperçu de chaque option ; rend l'indice ou -1.
function choisirAvecApercu(labels,prompt,lookPour,titre){return choose(labels,{cancel:true,prompt,x:6,y:8,w:186},()=>{const i=ui&&ui.i!==undefined?ui.i:0;drawApercu(lookPour(i),titre)})}
const prixLook=p=>F.fidelite?Math.round(p*.9):p;
// Une retouche : quelle partie, quelle option ; payante sauf au miroir. Rend true si l'allure a changé.
async function retouche(partie,qui,gratuit){const look=lookDe(F),L=LOOKS[look.base];
  let opts,cle;
  if(partie==='coupe'){opts=LOOK_ORDRE.filter(k=>LOOKS[k].genre===genre()).map(k=>[LOOKS[k].nom,k]);cle='base'}
  else{const src=partie==='cheveux'?L.cheveux:partie==='haut'?L.haut:L.bas;
    if(!src.length){await say(partie==='cheveux'?'Avec ces lunettes d\'aviateur, aucune teinture ne prendrait !':'Rien à teindre de ce côté-là sur cette tenue.',qui);return false}
    opts=(partie==='cheveux'?CHEVEUX:TEINTES).map(([n,h])=>[n.charAt(0).toUpperCase()+n.slice(1),h]);cle=partie}
  const essai=i=>({...look,[cle]:opts[i][1],...(cle==='base'?{cheveux:null,haut:null,bas:null}:{})});
  const prix=gratuit?0:prixLook(PRIX_LOOK[partie]);
  const i=await choisirAvecApercu(opts.map(o=>o[0]).concat(['Annuler']),gratuit?(cle==='base'?'Choisis ta coupe et ta tenue.':'Choisis une couleur.'):'Prix : '+fmtE(prix)+'. Tu as '+fmtE(F.money||0)+'.',k=>k<opts.length?essai(k):look,partie==='coupe'?'Coupe':gratuit?'Couleur':'Teinture');
  if(i<0||i>=opts.length)return false;
  const v=opts[i][1];if((cle==='base'&&look.base===v)||(cle!=='base'&&look[cle]===v)){await say('C\'est déjà ton allure actuelle !',qui);return false}
  if(prix&&(F.money||0)<prix){await say('Il te manque '+fmtE(prix-(F.money||0))+'.',qui);return false}
  if(prix){F.money-=prix;sfx('coin')}
  F.look={...essai(i)};sfx('accept');save();return true}
// Le miroir de la chambre : tout, gratuitement, avant le départ.
async function miroir(){
  if(F.carnet)return say('Le miroir te renvoie ton reflet. Pour changer d\'allure : la couturière de Halle-Grain, le coiffeur de Montrempart.');
  // seules les parties qui se teignent sur cette tenue sont proposées
  for(;;){const L=LOOKS[lookDe(F).base],P2=[['Coupe et tenue','coupe'],['Couleur des cheveux','cheveux'],['Couleur du haut','haut'],['Couleur du bas','bas']].filter(([,k])=>k==='coupe'||L[k].length);
    const c=await choisirAvecApercu(P2.map(p=>p[0]).concat(['C\'est parfait !']),'Choisis ton allure.',()=>lookDe(F),'Toi');
    if(c<0||c>=P2.length)return say('Parfait. Tu es prêt'+GR('','e')+' pour l\'aventure !');
    await retouche(P2[c][1],null,true)}}
MAPS.chambre.inter['4,2']=miroir;MAPS.chambre.inter['4,1']=miroir;
// Le miroir : un cadre de bois et une glace, avec le reflet du héros quand il est devant.
MAP_DRAW.chambre=(cx,cy)=>{const X=4*16-cx,Y=1*16-cy;ctx.fillStyle='#5a3418';ctx.fillRect(X+1,Y,14,30);ctx.fillStyle='#8a5a2a';ctx.fillRect(X+2,Y+1,12,28);
  const g=ctx.createLinearGradient(X,Y,X+16,Y+28);g.addColorStop(0,'#d8f0ff');g.addColorStop(1,'#88b8d8');ctx.fillStyle=g;ctx.fillRect(X+3,Y+2,10,24);
  if(P.map==='chambre'&&P.x===4&&P.y===3){const c=imgHeros();if(c){ctx.save();ctx.beginPath();ctx.rect(X+3,Y+2,10,24);ctx.clip();ctx.globalAlpha=.75;ctx.drawImage(c,16,0,16,16,X,Y+8,16,16);ctx.restore()}}
  ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(X+4,Y+3,2,8);ctx.fillStyle='#3a2210';ctx.fillRect(X+3,Y+29,10,2)};
// La couturière (Halle-Grain) et le coiffeur (Montrempart).
TALK.couturiere=async()=>{
  if(!F.coutureVu){F.coutureVu=true;await say('Bienvenue chez Colette ! Je teins tout, en un clin d\'œil.','Colette')}
  for(;;){const c=await choisirAvecApercu(['Teindre le haut','Teindre le bas','Merci, au revoir'],'Teinture : '+fmtE(prixLook(PRIX_LOOK.haut))+' la pièce'+(F.fidelite?' (Carte de fidélité : -10 %)':'')+'.',()=>lookDe(F),'Toi');
    if(c<0||c===2)return say('À bientôt !','Colette');
    if(await retouche(c===0?'haut':'bas','Colette',false))await say('Et voilà ! Ça te va à merveille.','Colette')}};
TALK.coiffeur=async()=>{
  if(!F.coiffeurVu){F.coiffeurVu=true;await say('Yo ! Max, coiffeur de la garnison. Une nouvelle tête ?','Max')}
  for(;;){const c=await choisirAvecApercu(['Nouvelle coupe et tenue','Couleur des cheveux','Merci, ça ira'],'Coupe : '+fmtE(prixLook(PRIX_LOOK.coupe))+'. Couleur : '+fmtE(prixLook(PRIX_LOOK.cheveux))+'.',()=>lookDe(F),'Toi');
    if(c<0||c===2)return say('Reviens quand tu veux !','Max');
    if(await retouche(c===0?'coupe':'cheveux','Max',false))await say('Stylé ! Tu vas faire tourner les têtes au Tournoi.','Max')}};
