/* Objets : catalogue, sac, utilisation, boutiques.
   Les Liens ont des conditions mathématiques (fraction des PV, PV pairs, multiples de 5 ou de 9, la nuit) :
   on choisit le bon Lien selon les PV du Familier sauvage. Catégories du sac : soin, lien, combat, utile, clé.
   items[k] = quantité (sauvegardé). Objets clés : F.hasBox, F.hasKit, F.diligence, F.canne, F.lanterne, F.hamecon (concours de pêche). */
const ITEMS={
  // ---- soins
  potion:{nom:'Potion',art:'une',cat:'soin',desc:'Rend 10 PV à un Familier.',icon:{img:'ui_lifepot'},soin:f=>10},
  superpotion:{nom:'Super Potion',art:'une',cat:'soin',desc:'Rend 25 PV à un Familier.',icon:{sheet:[1,8]},soin:f=>25},
  potiondemi:{nom:'Potion ½',art:'une',cat:'soin',desc:'Rend la moitié de ses PV max à un Familier.',icon:{sheet:[0,8]},soin:f=>f.pvMax/2,calc:f=>'la moitié de '+fmt(f.pvMax)+', c\'est '+fmt(f.pvMax/2)},
  remede:{nom:'Remède 25 %',art:'un',cat:'soin',desc:'Rend 25 % de ses PV max à chaque Familier de l\'équipe.',icon:{sheet:[2,8]},equipe:true,soin:f=>f.pvMax/4},
  rappel:{nom:'Rappel',art:'un',cat:'soin',desc:'Réveille un Familier K.O. avec la moitié de ses PV max.',icon:{sheet:[6,8]},ko:true},
  // ---- Liens (capture) : regle = condition à remplir, test(f) = vrai si le Lien fonctionne
  demi:{nom:'Lien ½',art:'un',cat:'lien',desc:'Lie un Familier sauvage qui a au plus la moitié de ses PV max.',icon:{gem:'#3a80d8',t:'½'},regle:'a au plus la moitié de ses PV max',test:f=>f.pv<=f.pvMax/2+1e-9},
  tiers:{nom:'Lien ⅓',art:'un',cat:'lien',desc:'Lie un Familier sauvage qui a au plus le tiers de ses PV max.',icon:{gem:'#48a040',t:'⅓'},regle:'a au plus le tiers de ses PV max',test:f=>f.pv<=f.pvMax/3+1e-9},
  quart:{nom:'Lien ¼',art:'un',cat:'lien',desc:'Lie un Familier sauvage qui a au plus le quart de ses PV max.',icon:{gem:'#8a5ab8',t:'¼'},regle:'a au plus le quart de ses PV max',test:f=>f.pv<=f.pvMax/4+1e-9},
  pair:{nom:'Lien Pair',art:'un',cat:'lien',desc:'Lie un Familier blessé dont les PV restants sont un nombre pair.',icon:{gem:'#e04848',t:'2'},regle:'est blessé et a un nombre pair de PV (chiffre des unités 0, 2, 4, 6 ou 8)',test:f=>f.pv<f.pvMax&&f.pv%2===0},
  cinq:{nom:'Lien Cinq',art:'un',cat:'lien',desc:'Lie un Familier blessé dont les PV restants sont un multiple de 5.',icon:{gem:'#e88a20',t:'5'},regle:'est blessé et a un multiple de 5 PV (chiffre des unités 0 ou 5)',test:f=>f.pv<f.pvMax&&f.pv%5===0},
  neuf:{nom:'Lien Neuf',art:'un',cat:'lien',desc:'Lie un Familier blessé dont les PV restants sont un multiple de 9.',icon:{gem:'#2a9a9a',t:'9'},regle:'est blessé et a un multiple de 9 PV (la somme de ses chiffres est dans la table de 9)',test:f=>f.pv<f.pvMax&&f.pv%9===0},
  nuit:{nom:'Lien de Nuit',art:'un',cat:'lien',desc:'La nuit seulement : lie un Familier qui a au plus les trois quarts de ses PV max.',icon:{gem:'#30305a',t:'☾'},regle:'est lancé de nuit sur un Familier qui a au plus les trois quarts de ses PV max',test:f=>estNuit()&&f.pv<=f.pvMax*3/4+1e-9},
  // ---- combat : statistiques du Familier au combat, pour tout le combat
  cristal:{nom:'Cristal de force',art:'un',cat:'combat',desc:'Au combat : ATQ +2 pour tout le combat.',icon:{gem:'#d03030',t:'+'},eff:{stat:'att',d:2}},
  bouclier:{nom:'Petit bouclier',art:'un',cat:'combat',desc:'Au combat : DÉF +2 pour tout le combat.',icon:{sheet:[2,4]},eff:{stat:'def',d:2}},
  plume:{nom:'Plume véloce',art:'une',cat:'combat',desc:'Au combat : VIT +3 pour tout le combat.',icon:{sheet:[7,8]},eff:{stat:'vit',d:3}},
  // ---- utiles, hors combat
  encens:{nom:'Encens',art:'un',cat:'utile',desc:'Éloigne les Familiers sauvages pendant 100 pas.',icon:{sheet:[5,8]}},
  corde:{nom:'Corde',art:'une',cat:'utile',desc:'Te ramène au dernier lieu de soin (grotte, forêt, route...).',icon:{draw:'corde'}}
};
// Objets clés (pas de quantité) : visibles si leur drapeau est vrai.
const CLES=[{f:'hasBox',nom:'Boîte de Gardien',desc:'Ranger et reprendre ses Familiers, n\'importe où (MENU, BOÎTE).',icon:{draw:'boite'}},
  {f:'hasKit',nom:'Trousse de soin',desc:'Soigne toute l\'équipe, 3 fois, hors combat. Rechargée dans les centres de soin.',icon:{img:'ui_lifepot'},use:()=>useKit(),info:()=>F.kit+'/3'},
  {f:'diligence',nom:'Laissez-passer',desc:'Voyager en diligence vers une ville déjà visitée (MENU, MONDE).',icon:{draw:'billet'}},
  {f:'canne',nom:'Canne à pêche',get desc(){return 'Face à l\'eau, appuie sur '+BTN.a+' pour pêcher des Familiers aquatiques.'},icon:{sheet:[5,1]}},
  {f:'lanterne',nom:'Lanterne',desc:'Éclaire bien plus loin la nuit et dans les grottes.',icon:{draw:'lanterne'}},
  {f:'skate',nom:'Planche à roulettes',get desc(){return 'L\'invention de Zack : chêne et roues de brouette. Dehors, '+(TACTILE()?'choisis-la ici':'touche R (ou ici)')+' pour monter ou descendre.'},icon:{draw:'skate'},use:()=>basculerSkate(true),info:()=>F.enSkate?'dessus':''},
  {f:'barque',nom:'Barque',desc:'La barque de Yann. Au bord de la mer, face à l\'eau : A, puis « Prendre la barque ».',icon:{draw:'barque'},info:()=>F.voile?'à voile':''},
  {f:'fidelite',nom:'Carte de fidélité',desc:'Médaille d\'or de l\'étal de Rosalie : −10 % dans toutes les boutiques.',icon:{draw:'billet'}},
  {f:'hamecon',nom:'Hameçon doré',desc:'Trophée du concours de pêche de Port-Sablier : avec la Canne, ça mord à tous les coups.',icon:{tile:['tc_appats',3,0]},info:()=>Object.keys(F.carnetPeche||{}).length+'/'+POISSONS.length+' espèces'}];
const CATS=[['soin','SOINS'],['lien','LIENS'],['combat','COMBAT'],['utile','UTILES'],['cle','CLÉS']];
const itemNom=(k,n)=>{const I=ITEMS[k];if(!I)return k;if(n===undefined)return I.nom;return n>1?n+' '+plurielItem(I.nom):I.art+' '+I.nom};
const plurielItem=nom=>nom.replace(/^(Potion|Super Potion|Lien|Remède|Rappel|Cristal|Petit bouclier|Plume|Encens|Corde)/,m=>({'Potion':'Potions','Super Potion':'Super Potions','Lien':'Liens','Remède':'Remèdes','Rappel':'Rappels','Cristal':'Cristaux','Petit bouclier':'Petits boucliers','Plume':'Plumes','Encens':'Encens','Corde':'Cordes'})[m]);

/* ---------- Icônes ---------- */
function drawItemIcon(icon,X,Y){if(!icon)return;
  if(icon.img){const i=IM[icon.img];if(i)ctx.drawImage(i,Math.round(X+8-i.width/2),Math.round(Y+8-i.height/2));return}
  if(icon.sheet){bl(ctx,'items',icon.sheet[0],icon.sheet[1],X,Y);return}
  if(icon.tile){bl(ctx,icon.tile[0],icon.tile[1],icon.tile[2],X,Y);return}
  if(icon.gem){ctx.fillStyle=OUT;ctx.beginPath();ctx.moveTo(X+8,Y+1);ctx.lineTo(X+15,Y+7);ctx.lineTo(X+8,Y+15);ctx.lineTo(X+1,Y+7);ctx.fill();
    ctx.fillStyle=icon.gem;ctx.beginPath();ctx.moveTo(X+8,Y+3);ctx.lineTo(X+13,Y+7);ctx.lineTo(X+8,Y+13);ctx.lineTo(X+3,Y+7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(X+6,Y+5,2,2);return}
  if(icon.draw==='corde'){ctx.strokeStyle='#8a5a2a';ctx.lineWidth=2;for(let r=6;r>1;r-=2){ctx.beginPath();ctx.arc(X+8,Y+8,r,0,7);ctx.stroke()}ctx.lineWidth=1;return}
  if(icon.draw==='lanterne'){ctx.fillStyle=OUT;ctx.fillRect(X+4,Y+3,8,12);ctx.fillStyle='#ffe066';ctx.fillRect(X+5,Y+5,6,8);ctx.fillStyle='#fff6c0';ctx.fillRect(X+7,Y+7,2,3);ctx.fillStyle=OUT;ctx.fillRect(X+6,Y+1,4,2);return}
  if(icon.draw==='boite'){ctx.fillStyle=OUT;ctx.fillRect(X+2,Y+4,12,10);ctx.fillStyle='#c84a2a';ctx.fillRect(X+3,Y+5,10,8);ctx.fillStyle='#e8b830';ctx.fillRect(X+3,Y+8,10,2);return}
  if(icon.draw==='barque'){if(IM.barque_heros)ctx.drawImage(IM.barque_heros,0,0,32,32,X-2,Y-3,20,20);return}
  if(icon.draw==='skate'){ctx.fillStyle=OUT;ctx.fillRect(X+1,Y+6,14,5);ctx.fillStyle='#c84a2a';ctx.fillRect(X+2,Y+7,12,3);ctx.fillStyle='#e8e0c0';ctx.fillRect(X+3,Y+11,3,3);ctx.fillRect(X+10,Y+11,3,3);return}
  if(icon.draw==='billet'){ctx.fillStyle=OUT;ctx.fillRect(X+1,Y+4,14,9);ctx.fillStyle='#f4ecd8';ctx.fillRect(X+2,Y+5,12,7);ctx.fillStyle='#c84a2a';ctx.fillRect(X+4,Y+7,8,1);ctx.fillRect(X+4,Y+9,6,1)}}

/* ---------- Le sac : catégories (gauche/droite), objets (haut/bas), description ---------- */
// enCombat : seuls les soins, les Liens et les objets de combat ; renvoie la clé choisie (ou null).
function bagEntries(cat,enCombat){if(cat==='cle')return enCombat?[]:CLES.filter(c=>F[c.f]).map(c=>({cle:c}));
  return Object.keys(ITEMS).filter(k=>ITEMS[k].cat===cat&&(items[k]||0)>0).map(k=>({k}))}
function bagScreen(enCombat,cat0){return new Promise(res=>{const cats=CATS.filter(([c])=>!enCombat||['soin','lien','combat'].includes(c));
  let ci=Math.max(0,cats.findIndex(([c])=>bagEntries(c,enCombat).length)),i=0;
  if(cat0&&bagEntries(cat0,enCombat).length)ci=Math.max(0,cats.findIndex(([c])=>c===cat0));   // tutoriel de capture : ouvert sur les LIENS
  ui={bag:true,get cat(){return cats[ci][0]},set cat(v){ci=Math.max(0,cats.findIndex(([c])=>c===v));i=0},get i(){return i},set i(v){i=v},
    update(){const L=bagEntries(cats[ci][0],enCombat);
      if(take('left')){ci=(ci+cats.length-1)%cats.length;i=0;sfx('move')}if(take('right')){ci=(ci+1)%cats.length;i=0;sfx('move')}
      if(L.length){if(take('up')){i=(i+L.length-1)%L.length;sfx('move')}if(take('down')){i=(i+1)%L.length;sfx('move')}}
      if(take('b')||take('menu')){ui=null;res(null);return}
      if(take('a')){if(!L.length){syn('bump');return}sfx('accept');ui=null;res(L[Math.min(i,L.length-1)])}},
    draw(){drawBox(6,6,308,228);txt('SAC',18,14,'#c84a2a');const m='Écus : '+fmtP(F.money||0);txt(m,302-tw(m),14,'#7880a0');
      let x=18;cats.forEach(([c,n],k)=>{const w=tw(n)+10;ctx.fillStyle=k===ci?'#ffe9b8':'#e4e8f2';ctx.fillRect(x-4,26,w,14);if(k===ci){ctx.strokeStyle='#c84a2a';ctx.strokeRect(x-3.5,26.5,w-1,13)}txt(n,x+1,29,k===ci?'#7a3a1a':'#7880a0');x+=w+4});
      const L=bagEntries(cats[ci][0],enCombat);
      if(!L.length)txt(enCombat?'Rien d\'utilisable ici.':'Vide.',30,60,'#a8b0c8');
      const top=Math.max(0,Math.min(i-6,L.length-8));
      L.slice(top,top+8).forEach((e,k)=>{const y=50+k*17,sel=top+k===i;if(sel){ctx.fillStyle='#ffe9b8';ctx.fillRect(12,y-3,296,16)}
        if(e.cle){drawItemIcon(e.cle.icon,18,y-4);txt(e.cle.nom,40,y);if(e.cle.info)txt(e.cle.info(),300-tw(e.cle.info()),y,'#7880a0')}
        else{drawItemIcon(ITEMS[e.k].icon,18,y-4);txt(ITEMS[e.k].nom,40,y);const q='×'+items[e.k];txt(q,300-tw(q),y,'#7880a0')}
        if(sel)cursor(10,y)});
      const e=L[Math.min(i,L.length-1)];if(e){const d=e.cle?e.cle.desc:ITEMS[e.k].desc;ctx.fillStyle='#eef2fa';ctx.fillRect(12,186,296,36);wrap(d,288).slice(0,3).forEach((l,k)=>txt(l,16,189+k*11))}
      txt('B : retour',52,14,'#a8b0c8')}}})}

/* ---------- Utiliser un objet hors combat ---------- */
async function bagLoop(){for(;;){const e=await bagScreen(false);if(!e)return;
  if(e.cle){if(e.cle.use)await e.cle.use();else await say(e.cle.desc);continue}
  const I=ITEMS[e.k];
  if(I.cat==='soin'){await useSoin(e.k);continue}
  if(I.cat==='lien')await say('On lance un Lien pendant un combat contre un Familier sauvage. Il lie le Familier s\'il '+I.regle+'.');
  else if(I.cat==='combat')await say('Cet objet s\'utilise pendant un combat, depuis le SAC.');
  else if(e.k==='encens'){items.encens--;F.encens=100;sfx('item');await say('L\'Encens se répand. Les Familiers sauvages s\'éloignent pendant 100 pas.');return}
  else if(e.k==='corde'){const h=F.heal;if(!h)return say('Il n\'y a pas encore de lieu de soin où revenir.');
    items.corde--;sfx('accept');await fade(1,350);P.map=h.map;P.x=h.x;P.y=h.y;P.dir=h.dir;resetMover(P);wasMoving=false;music(mapMusic());noteLieu();await wait(200);await fade(0,350);
    return say('La Corde te ramène auprès de : '+(h.who||'ton dernier lieu de soin')+'.')}}}
// Soin : choix du Familier (sauf Remède, qui soigne toute l'équipe). Renvoie true si l'objet a servi.
async function useSoin(k,enCombat){const I=ITEMS[k];
  if(I.equipe){const blesses=team.filter(f=>f.pv>0&&f.pv<f.pvMax);if(!blesses.length){await say('Personne n\'a besoin de soins.');return false}
    items[k]--;sfx('item');for(const f of blesses){const add=Math.min(I.soin(f),f.pvMax-f.pv);f.pv+=add;if(B&&B.me===f)B.meHP=f.pv}
    await say('Toute l\'équipe récupère 25 % de ses PV max : le quart de chaque total de PV.');return true}
  const j=await chooseTeam('Sur quel Familier ?',true,I.ko?'ko':'potion');if(j<0)return false;const f=team[j];
  if(I.ko){items[k]--;f.pv=f.pvMax/2;sfx('catch');await say(f.name+' se réveille avec '+fmt(f.pv)+' PV : la moitié de '+fmt(f.pvMax)+'.');return true}
  items[k]--;const before=f.pv,add=Math.min(I.soin(f),f.pvMax-f.pv);f.pv+=add;sfx('item');
  if(B&&B.me===f)await tween(400,t=>B.meHP=before+add*t);
  await say(f.name+' récupère '+fmt(add)+' PV'+(I.calc?' ('+I.calc(f)+')':'')+' : '+fmt(before)+' + '+fmt(add)+' = '+fmt(f.pv)+(f.pv>=f.pvMax?' (PV max).':'.'));return true}
/* ---------- Utiliser un objet en combat (prend le tour) : renvoie 'caught', true (utilisé) ou false ---------- */
async function useItemBattle(k,o){const I=ITEMS[k];
  if(I.cat==='soin')return useSoin(k,true);
  if(I.cat==='lien'){if(!o.wild){await say('On ne peut pas lier le Familier d\'un autre Gardien !');return false}return (await throwLien(k))?'caught':true}
  if(I.cat==='combat'){items[k]--;const f=B.me,old=st(f,I.eff.stat);f.mod=f.mod||{};f.mod[I.eff.stat]=(f.mod[I.eff.stat]||0)+I.eff.d;sfx('item');
    await say(f.name+' utilise '+itemNom(k,1)+' : '+STATN[I.eff.stat]+' '+old+' + '+I.eff.d+' = '+st(f,I.eff.stat)+'.');return true}
  return false}

/* ---------- Encens : compte les pas ---------- */
function encensPas(){if(!F.encens)return false;F.encens--;if(F.encens===0){run(()=>say('L\'Encens s\'est dissipé. Les Familiers sauvages reviennent.'));return true}return false}

/* ---------- Pêche (Canne à pêche) : face à l'eau ---------- */
const PECHE_DEF=[['carpillon',45,0,0],['angueclair',25,0,0],['nageoir',30,0,0]];
async function pecher(M){sfx('accept');await say(N()+' lance sa ligne dans l\'eau...');await wait(500+Math.random()*900);
  if(!F.hamecon&&Math.random()<.3)return say('Rien ne mord. Les Familiers aquatiques sont plus nombreux... à certaines heures ?');
  const L=rencontresDuMoment(M.peche||PECHE_DEF),tot=L.reduce((a,w)=>a+w[1],0);let r=Math.random()*tot,c=L[0];for(const w of L){if((r-=w[1])<0){c=w;break}}
  const lvl=c[2]||Math.max(3,Math.round((team.reduce((s,f)=>s+f.lvl,0)/Math.max(1,team.length))-8));sfx('hit');await say('Ça mord !');
  const nv=c[3]?c[2]+Math.floor(Math.random()*(c[3]-c[2]+1)):lvl,res=await battle({foe:makeFam(formeAuNiveau(c[0],nv),nv),wild:true});if(res==='lose')await blackout()}

/* ---------- Boutiques : chaque ville a ses offres (et ses lots : sont-ils vraiment moins chers ?) ---------- */
// [libellé, prix en centimes, {objet: quantité}]
const BOUTIQUES={
  Gaspard:[['Lien ½',120,{demi:1}],['Lot de 5 Liens ½',550,{demi:5}],['Lien ¼',85,{quart:1}],['Potion',90,{potion:1}],['Lot de 3 Potions',249,{potion:3}],['Encens',150,{encens:1}]],
  Odile:[['Lien ½',120,{demi:1}],['Lien Pair',140,{pair:1}],['Lot de 4 Liens Pair',600,{pair:4}],['Potion',90,{potion:1}],['Super Potion',200,{superpotion:1}],['Petit bouclier',300,{bouclier:1}]],
  'Taïga':[['Lien ⅓',110,{tiers:1}],['Lien ½',120,{demi:1}],['Potion',90,{potion:1}],['Potion ½',180,{potiondemi:1}],['Rappel',350,{rappel:1}],['Corde',120,{corde:1}]],
  Ninon:[['Lien de Nuit',160,{nuit:1}],['Lien Cinq',140,{cinq:1}],['Super Potion',200,{superpotion:1}],['Lot de 3 Super Potions',630,{superpotion:3}],['Remède 25 %',400,{remede:1}],['Plume véloce',300,{plume:1}]],
  Samir:[['Lien Neuf',150,{neuf:1}],['Lien Cinq',140,{cinq:1}],['Super Potion',200,{superpotion:1}],['Rappel',350,{rappel:1}],['Cristal de force',320,{cristal:1}],['Encens',150,{encens:1}]]
};
