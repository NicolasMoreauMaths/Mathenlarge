/* Évolutions (Familiers du pack « Monsters » : FAM[id].evo = {en, niv}).
   À la fin d'un combat qui n'est pas perdu, chaque Familier de l'équipe dont le niveau atteint celui de son
   évolution évolue (scène : la silhouette alterne entre l'ancienne et la nouvelle forme, de plus en plus vite).
   Il garde son niveau, son expérience, son surnom et la même part de ses PV ; ses statistiques et ses attaques
   deviennent celles de la nouvelle forme à ce niveau (makeFam). Les Familiers de départ n'évoluent pas. */
function peutEvoluer(f){const e=FAM[f.id]&&FAM[f.id].evo;return !!(e&&f.lvl>=e.niv)}
function drawEvolution(a,b,k,fini){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c2440');g.addColorStop(1,'#3a4a7a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<24;i++){const r=(frame/8+i*37)%170;ctx.fillStyle='rgba(255,240,200,'+(0.5-r/400)+')';ctx.fillRect(160+Math.cos(i)*r,100+Math.sin(i*1.7)*r*.7,2,2)}
  // alternance : de plus en plus rapide ; la forme montrée est une silhouette claire, sauf à la fin
  const per=Math.max(60,420-380*k),montre=fini||(Math.floor(frame/per)%2?b:a),img=IM['ff_'+montre];if(!img)return;
  const s=2,X=160-img.width*s/2,Y=104-img.height*s/2;
  if(fini)ctx.drawImage(img,X,Y,img.width*s,img.height*s);
  else{const c=silhouetteClaire(montre);if(c)ctx.drawImage(c,X,Y,img.width*s,img.height*s)}
  if(k>.85&&!fini){ctx.fillStyle='rgba(255,255,255,'+((k-.85)/.15)+')';ctx.fillRect(0,0,W,H)}}
const _silClaire={};function silhouetteClaire(id){if(_silClaire[id])return _silClaire[id];const img=IM['ff_'+id];if(!img)return null;
  const [c,x]=mk(img.width,img.height);x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#f4f0e4';x.fillRect(0,0,c.width,c.height);return _silClaire[id]=c}
async function evoluer(f){const e=FAM[f.id].evo,de=f.id,ancien=f.name,vers=FAM[e.en];
  await say('Quoi ? '+ancien+' évolue !',null,()=>drawEvolution(de,e.en,0,null));
  sfx('item');let t=0;await new Promise(res=>{ui={update(dt){t+=dt;if(t>=2600){ui=null;res()}},draw(){drawEvolution(de,e.en,Math.min(1,t/2600),null)}}});
  const ratio=f.pv/f.pvMax,n=makeFam(e.en,f.lvl);
  f.id=e.en;f.type=n.type;f.pvMax=n.pvMax;f.pv=Math.max(f.pv>0?1:0,Math.round(n.pvMax*ratio));f.def=n.def;f.att=n.att;f.vit=n.vit;f.atk=n.atk;if(!f.surnom)f.name=vers.name;
  F.seen=F.seen||[];if(!F.seen.includes(e.en))F.seen.push(e.en);F.caught=F.caught||[];if(!F.caught.includes(e.en))F.caught.push(e.en);
  sfx('evolution');setTimeout(()=>cri(e.en),900);await say(ancien+' est devenu '+vers.name+' ! (PV max '+n.pvMax+', DÉF '+n.def+', ATQ '+n.att+', VIT '+n.vit+'.)',null,()=>drawEvolution(de,e.en,1,e.en))}
async function evolutionsApresCombat(){for(const f of team)while(peutEvoluer(f))await evoluer(f)}
const _battleSansEvo=battle;
battle=async o=>{const r=await _battleSansEvo(o);if(r!=='lose'){await evolutionsApresCombat();if(typeof save==='function'&&F&&F.carnet)save()}return r};
