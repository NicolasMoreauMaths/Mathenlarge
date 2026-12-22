/* Démarrage et boucle de jeu */
/* ---------- démarrage ---------- */
let avertiStockage=false;
async function title(){scene='title';fadeA=0;music('title');const s=loadSave();
  if(!STOCKAGE_OK&&!avertiStockage){avertiStockage=true;await say('Ce navigateur ne garde pas les parties. Avant de partir : MENU, OPTIONS, Sauvegarde, Exporter.')}const opts=s?['CONTINUER','NOUVELLE PARTIE','OPTIONS','CRÉDITS']:['NOUVELLE PARTIE','OPTIONS','CRÉDITS'];
  let c;for(;;){c=await menuTitre(opts,s);const o=opts[c];if(o==='OPTIONS'){await optionsLoop();continue}if(o==='CRÉDITS'){await creditsTitre();continue}
    // une nouvelle partie remplacera la sauvegarde : on demande d'abord
    if(o==='NOUVELLE PARTIE'&&s&&(await choose(['Non, revenir','Oui, recommencer'],{prompt:'Recommencer ? Ta partie sauvegardée sera remplacée.'}))!==1)continue;
    break}
  await fade(1,300);
  resetNPCs();if(s&&opts[c]==='CONTINUER'){applySave(s);renderAll();noteLieu();scene='world';music(mapMusic());await fade(0,300);
    if(P.map==='sanctuaire')await repriseRite();   // page fermée pendant le Rite : il reprend là où il s'était arrêté
    return}
  newState();renderAll();scene='intro';await fade(0,300);
  await say('Depuis toujours, le soleil se lève sur les Terres d\'Aube. Personne ne se demande pourquoi.','Ysée');
  await say('Moi, je sais. Huit Pierres d\'Aube, cachées dans huit villes, tirent chaque matin le soleil au-dessus de l\'horizon.','Ysée');
  await say('Mais depuis quelques semaines, l\'aube arrive en retard. Un peu plus chaque jour. Et cette nuit... quelqu\'un est venu chez moi.','Ysée');
  const g=await choose(['Un garçon','Une fille'],{prompt:'Approche. Tu es un garçon ou une fille ?'});F.genre=g===1?'f':'g';
  await say('J\'ai besoin '+GR('d\'un nouveau Gardien','d\'une nouvelle Gardienne')+'. Comment t\'appelles-tu ?','Ysée');
  pname=await askName();
  await say(pname+'... Bientôt, toute la région connaîtra ce nom.','Ysée');
  await fade(1,400);scene='world';music('village');await fade(0,400);
  await say('Tu te réveilles dans ta chambre. Ton réveil indique 8 heures... pourtant, dehors, il fait encore nuit.');
  await say('(Le miroir de ta chambre : pour choisir ton allure.)');
  setQuest('reveil')}
function renderAll(){for(const id in MAPS)renderMap(id)}

let last=performance.now();
function loop(now){const dt=Math.min(50,now-last);last=now;frame+=dt;if(F&&(scene==='world'||scene==='battle')){F.time=(F.time||0)+dt;avancerTemps(dt)}
  for(let i=tweens.length-1;i>=0;i--){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.ms);t.fn(k);if(k>=1){tweens.splice(i,1);t.r()}}
  if(ui)ui.update(dt);
  if(scene==='world')updateWorld(dt);
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(scene==='title')drawTitle();else if(scene==='intro')drawIntro();else if(scene==='world')drawWorld();else if(scene==='battle'&&B)drawBattle();else if(scene==='end')drawEnd();
  if(ui)ui.draw();
  if(flashA>0){ctx.fillStyle='rgba(255,255,255,'+flashA+')';ctx.fillRect(0,0,W,H)}
  if(fadeA>0){ctx.fillStyle='rgba(0,0,0,'+fadeA+')';ctx.fillRect(0,0,W,H)}
  // Jeu dans le cadre d'une autre page : tant qu'on n'a pas cliqué dedans, les touches font défiler la page.
  if(DANS_CADRE&&!document.hasFocus()){ctx.fillStyle='rgba(10,12,30,.72)';ctx.fillRect(0,96,W,44);const t=TACTILE()?'Touche l\'écran pour jouer':'Clique sur l\'écran pour jouer';txt(t,Math.round((W-tw(t))/2),114,'#ffe6a0')}
  // Bandeau (objectif, indice) : visible au-dessus du monde et des dialogues, en pause pendant un écran plein cadre
  // (mosaïque, cadran, billet, figure : interface sans curseur de dialogue p ni de choix i).
  if(banner&&scene==='world'&&(!ui||ui.p!==undefined||ui.i!==undefined)){banner.t+=dt;drawBanner(banner);if(banner.t>4200)banner=bannerQ.shift()||null}
  pressed.clear();requestAnimationFrame(loop)}
// Bandeau « Nouvel objectif » en haut de l'écran, qui glisse puis disparaît.
function drawBanner(b){const a=Math.min(1,b.t/300,(4200-b.t)/400);if(a<=0)return;const lines=wrap(b.text,280).slice(0,4),h=22+lines.length*12,y=-h+(h+6)*a;
  ctx.globalAlpha=Math.max(0,a);drawBox(10,y,300,h);txt(b.title||'NOUVEL OBJECTIF',20,y+8,'#c84a2a');lines.forEach((l,i)=>txt(l,20,y+20+i*12));ctx.globalAlpha=1}
newState();resetNPCs();
let started=false;const go=()=>{if(started)return;started=true;requestAnimationFrame(loop);run(title)};
// Pendant le chargement des images : une barre de progression (sinon l'écran reste noir, longtemps sur une connexion lente).
(function attente(){if(started)return;const k=CHARGE.tot?CHARGE.n/CHARGE.tot:0;ctx.fillStyle='#14162e';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#2b3062';ctx.fillRect(80,126,160,6);ctx.fillStyle='#ff9a52';ctx.fillRect(80,126,Math.round(160*k),6);
  ctx.fillStyle='#eef0ff';ctx.font='11px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('Chargement...',160,116);ctx.textAlign='start';requestAnimationFrame(attente)})();
const fontP=(document.fonts&&document.fonts.load?Promise.all([FONT,TITRE].map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve());
Promise.all([loadImages(),Promise.race([fontP,new Promise(r=>setTimeout(r,2500))])]).then(go,go);
window.__game={get B(){return B},dbg:{run:f=>run(f),wild:()=>run(wildEncounter),items:()=>items,NPCS,mult,armorHit,damageOf},get P(){return P},get F(){return F},get scene(){return scene},get ui(){return ui},get busy(){return busy},MAPS,team:()=>team};
