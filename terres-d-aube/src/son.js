/* Son et options */
/* ---------- son ---------- */
// Musiques, toutes en CC0 : HydroGene (« High Quality 8-bit Musics », assets/audio/hydrogene/, les 18 utilisées) et
// Ninja Adventure (assets/audio/*.mp3 et assets/audio/ninja/ : village, Halle-Grain, mer ; depuis le 29/11/2026, à la
// place de xDeviruchi, sous CC BY-SA : Route 2 road, grotte the_cave, Givrepic lost_village, Iris fight, forteresse
// tension, Mirelac chill, jardin sunny, port good_time, Tournoi ascension, fin end_theme). Le pack Ninja Adventure a
// 41 morceaux (Part_01 à 03, Audio/Musics) : les autres restent disponibles.
const AFILES={town:'assets/audio/town.mp3',arena:'assets/audio/hydrogene/perilous_dungeon.mp3',boss:'assets/audio/hydrogene/boss_battle.mp3',coin:'assets/audio/coin.mp3',route:'assets/audio/hydrogene/space_adventure.mp3',wild:'assets/audio/hydrogene/monstervania_1.mp3',victory:'assets/audio/victory.mp3',catch:'assets/audio/catch.mp3',lose:'assets/audio/lose.mp3',village:'assets/audio/village.mp3',fight:'assets/audio/hydrogene/slay_the_evil.mp3',title:'assets/audio/hydrogene/last_mission.mp3',
  route2:'assets/audio/ninja/road.mp3',cave:'assets/audio/ninja/the_cave.mp3',route3:'assets/audio/hydrogene/the_quiet_spy.mp3',snow:'assets/audio/ninja/lost_village.mp3',ice:'assets/audio/hydrogene/rush_point.mp3',boss3:'assets/audio/ninja/fight.mp3',vesper:'assets/audio/hydrogene/infinite_darkness.mp3',fort:'assets/audio/hydrogene/mechanical_complex.mp3',fortress:'assets/audio/ninja/tension.mp3',boss2:'assets/audio/hydrogene/strong_boss.mp3',
  route4:'assets/audio/hydrogene/unknown_planet.mp3',mirelac:'assets/audio/ninja/chill.mp3',jardin:'assets/audio/ninja/sunny.mp3',boss4:'assets/audio/hydrogene/jester_battle.mp3',
  route5:'assets/audio/hydrogene/monstervania_2.mp3',port:'assets/audio/ninja/good_time.mp3',mer:'assets/audio/ninja/boat.mp3',navire:'assets/audio/hydrogene/jester_theme.mp3',boss5:'assets/audio/hydrogene/boss_battle.mp3',
  champs:'assets/audio/hydrogene/i_am_not_clumsy.mp3',  tournoi:'assets/audio/ninja/ascension.mp3',rite:'assets/audio/hydrogene/truth.mp3',final:'assets/audio/hydrogene/crisis.mp3',fin:'assets/audio/ninja/end_theme.mp3',move:'assets/audio/ninja/bruitages/curseur.mp3',accept:'assets/audio/ninja/bruitages/valider.mp3',hit:'assets/audio/ninja/bruitages/coup.mp3',item:'assets/audio/ninja/bruitages/objet.mp3',
  // Bruitages d'interface et de combat : Ninja Adventure (CC0, tools/convertir_sons_ninja.py). Cris des Familiers : synthétisés par tools/build_cris.py.
  annuler:'assets/audio/ninja/bruitages/annuler.mp3',menu:'assets/audio/ninja/bruitages/menu.mp3',sauver:'assets/audio/ninja/bruitages/sauver.mp3',porte:'assets/audio/ninja/bruitages/porte.mp3',
  sortie:'assets/audio/ninja/bruitages/sortie.mp3',rencontre:'assets/audio/ninja/bruitages/rencontre.mp3',dresseur:'assets/audio/ninja/bruitages/dresseur.mp3',niveau:'assets/audio/ninja/bruitages/niveau.mp3',
  non:'assets/audio/ninja/bruitages/non.mp3',dialogue:'assets/audio/ninja/bruitages/dialogue.mp3',demarrage:'assets/audio/ninja/bruitages/demarrage.mp3',soin:'assets/audio/ninja/bruitages/soin.mp3',
  evolution:'assets/audio/ninja/bruitages/evolution.mp3',
  cri_chat:'assets/audio/cris/chat.mp3',cri_chien:'assets/audio/cris/chien.mp3',cri_poisson:'assets/audio/cris/poisson.mp3',
  cri_robot:'assets/audio/cris/robot.mp3',cri_legende:'assets/audio/cris/legende.mp3',att_physique:'assets/audio/ninja/bruitages/att_physique.mp3',
  att_magique:'assets/audio/ninja/bruitages/att_magique.mp3',degats:'assets/audio/ninja/bruitages/degats.mp3',degats_fort:'assets/audio/ninja/bruitages/degats_fort.mp3',
  degats_faible:'assets/audio/ninja/bruitages/degats_faible.mp3',renfort:'assets/audio/ninja/bruitages/renfort.mp3',ko:'assets/audio/ninja/bruitages/ko.mp3'};
const AUD={};let soundOn=true,unlocked=false,curMus=null,musName=null;
try{soundOn=localStorage.getItem('ta-son')!=='off'}catch(e){}
function getA(k){if(!AUD[k]){const a=new Audio(AFILES[k]);a.preload='auto';AUD[k]=a}return AUD[k]}
const OPT={text:1,music:3,sfx:3,anim:1,run:0,weather:1};
try{Object.assign(OPT,JSON.parse(localStorage.getItem('ta-options')||'{}'))}catch(e){}
function saveOpt(){try{localStorage.setItem('ta-options',JSON.stringify(OPT))}catch(e){}}
const TEXTSP=[.025,.05,.11,999];
function applyVol(){if(curMus){if(!OPT.music)curMus.pause();else{volMusique(curMus,.08*OPT.music);if(curMus.paused&&soundOn)curMus.play().catch(()=>{})}}else if(OPT.music){const n=musName;musName=null;music(n)}}
let AC=null;function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
/* iPhone et iPad fixent le volume d'un élément audio à 1 : la musique passe alors par un gain Web Audio (sinon elle
   jouait à plein volume, et le réglage Musique ne servait qu'à la couper). */
const VOL_FIGE=window.__volFige||(()=>{try{const a=document.createElement('audio');a.volume=.5;return a.volume===1}catch(e){return false}})();
function volMusique(a,v){if(VOL_FIGE&&location.protocol!=='file:'){const c=ac();if(c&&!a._gain){try{const s=c.createMediaElementSource(a);a._gain=c.createGain();s.connect(a._gain);a._gain.connect(c.destination)}catch(e){}}
    if(a._gain){a._gain.gain.value=v;return}}
  a.volume=v}
/* Bruitages et cris par Web Audio, décodés une fois (au premier appui) : volume respecté partout, iPhone compris, et pas de
   nouvel élément audio à chaque son. En file:// (lecture de fichier interdite) ou avant la fin du décodage : élément audio. */
const BUF={};   // k -> AudioBuffer, 1 (en cours), 2 (échec)
function chargeSon(k){if(BUF[k]||location.protocol==='file:'||!window.fetch)return;const c=ac();if(!c)return;BUF[k]=1;
  fetch(AFILES[k]).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>c.decodeAudioData(b,ok,ko))).then(d=>{BUF[k]=d},()=>{BUF[k]=2})}
function joueSon(k,vol,vitesse){const b=BUF[k],c=AC;if(!b||typeof b==='number'||!c)return false;if(c.state!=='running'){const r=c.resume();if(r&&r.catch)r.catch(()=>{})}
  try{const s=c.createBufferSource(),g=c.createGain();s.buffer=b;if(vitesse)s.playbackRate.value=vitesse;g.gain.value=vol;s.connect(g);g.connect(c.destination);s.start();return true}catch(e){return false}}
const SYN={blip:[[988,.035]],door:[[523,.05,'triangle'],[392,.05,'triangle'],[262,.09,'triangle']],bump:[[110,.08,'triangle']]};
// Les bips d'origine (synthétisés) sont remplacés par des bruitages Ninja Adventure quand il y en a un.
const SYN_SON={blip:'dialogue',bump:'non'};
function syn(k){if(SYN_SON[k])return sfx(SYN_SON[k]);if(!unlocked||!soundOn||!OPT.sfx)return;const c=ac();if(!c)return;if(c.state==='suspended')c.resume();let t=c.currentTime+.005;const vol=.035*OPT.sfx;
  for(const [f,d,type] of SYN[k]){const o=c.createOscillator(),g=c.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02);t+=d*.85}}
function optionsMenu(){return new Promise(res=>{const lv=n=>n?n+' / 5':'Coupé';
  const rows=[['Vitesse du texte',()=>['Lente','Normale','Rapide','Immédiate'][OPT.text],d=>{OPT.text=(OPT.text+d+4)%4}],
    ['Musique',()=>lv(OPT.music),d=>{OPT.music=Math.max(0,Math.min(5,OPT.music+d));applyVol()}],
    ['Bruitages',()=>lv(OPT.sfx),d=>{OPT.sfx=Math.max(0,Math.min(5,OPT.sfx+d));syn('blip')}],
    ['Anim. combat',()=>OPT.anim?'Oui':'Non',()=>{OPT.anim=1-OPT.anim}],
    ['Course',()=>OPT.run?'Automatique':'Maintenir B',()=>{OPT.run=1-OPT.run}],
    ['Météo',()=>OPT.weather===0?'Non':'Oui',()=>{OPT.weather=OPT.weather===0?1:0}],
    ['Sauvegarde',()=>'Fichier',null,'fichier'],
    ['Commandes',()=>'Voir',null,'cmd'],
    ['Retour',()=>'',null]];
  // Petit écran (téléphone tenu en hauteur) : le monde est vu de près ; on peut revenir à la vue large (src/util.js, zoomMonde).
  if(PETIT_ECRAN)rows.splice(6,0,['Vue du monde',()=>OPT.vue===0?'Large':'Rapprochée',()=>{OPT.vue=OPT.vue===0?1:0}]);
  const bas=36+rows.length*14;
  ui={i:0,update(){if(take('up')){this.i=(this.i+rows.length-1)%rows.length;sfx('move')}if(take('down')){this.i=(this.i+1)%rows.length;sfx('move')}
      const r=rows[this.i];
      if(r[2]){if(take('left')){r[2](-1);saveOpt();sfx('move')}else if(take('right')||take('a')){r[2](1);saveOpt();sfx('move')}}
      else if(take('a')){sfx('accept');ui=null;res(r[3]);return}
      if(take('b')||take('menu')){ui=null;res()}},
    draw(){drawBox(8,8,304,bas+10);txt('OPTIONS',22,20,'#c84a2a');
      rows.forEach((r,k)=>{const y=36+k*14;txt(r[0],32,y);const v=r[1]();if(v){const w=tw(v);txt(v,248-w/2,y);if(k===this.i&&r[2]){txt('<',248-w/2-16,y,'#c84a2a');txt('>',248+w/2+8,y,'#c84a2a')}}if(k===this.i)cursor(20,y)});
      txt('Gauche / Droite : modifier',22,bas+1,'#7880a0')}}})}
function music(name){if(curMus&&musName===name&&!curMus.paused)return;if(curMus)curMus.pause();musName=name;curMus=null;
  if(!name||!unlocked||!soundOn||!OPT.music)return;const a=getA(name);a.loop=true;volMusique(a,.08*OPT.music);try{a.currentTime=0}catch(e){}curMus=a;a.play().catch(()=>{})}
/* Bruitages Ninja Adventure (assets/audio/ninja/bruitages/, tools/convertir_sons_ninja.py) : déjà ramenés au volume des
   anciens bruitages Dokimon, réglage compris. GAIN_SON[k] < 1 baisserait un son trop présent. */
const GAIN_SON={};
function sfx(k){if(!unlocked||!soundOn||!OPT.sfx)return;const v=Math.min(1,.12*OPT.sfx*(GAIN_SON[k]||1));if(joueSon(k,v))return;chargeSon(k);
  try{const a=getA(k).cloneNode();a.volume=v;a.play().catch(()=>{})}catch(e){}}
/* Cri d'un Familier : un cri synthétisé (tools/build_cris.py) selon son type (le cri légendaire pour l'Ombre et les deux rares),
   joué à une hauteur propre à l'espèce (de 0,85 à 1,3), plus grave d'un dixième à chaque stade d'évolution. */
const CRI_TYPE={Onde:'cri_poisson','Éclair':'cri_robot',Cristal:'cri_robot',Ombre:'cri_legende',Roche:'cri_chien','Sève':'cri_chien',Flamme:'cri_chat',Vent:'cri_chat',Neutre:'cri_chat'};
function stadeEvo(id){let n=0,x=id;for(;;){const avant=Object.keys(FAM).find(k=>FAM[k].evo&&FAM[k].evo.en===x);if(!avant)return n;n++;x=avant}}
function hauteurCri(id){let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))%997;return (0.85+(h%46)/100)*(1-0.1*stadeEvo(id))}
function cri(id){const b=FAM[id];if(!b||!unlocked||!soundOn||!OPT.sfx)return;const k=id==='tenebrak'||id==='dracobrise'?'cri_legende':CRI_TYPE[b.type]||'cri_chat';
  const v=Math.min(1,.12*OPT.sfx);if(joueSon(k,v,hauteurCri(id)))return;chargeSon(k);
  try{const a=getA(k).cloneNode();a.volume=v;a.preservesPitch=false;a.mozPreservesPitch=false;a.webkitPreservesPitch=false;a.playbackRate=hauteurCri(id);a.play().catch(()=>{})}catch(e){}}
function ouvrirSon(){if(unlocked)return;unlocked=true;const c=ac();if(c&&c.state==='suspended')c.resume();music(musName);
  for(const k in AFILES)if(/\/(bruitages|cris)\//.test(AFILES[k]))chargeSon(k)}
let premierAppui=true;
function unlock(){ouvrirSon();if(!premierAppui)return;premierAppui=false;if(scene==='title')sfx('demarrage')}   // jingle de démarrage au premier appui sur l'écran titre
addEventListener('keydown',unlock);addEventListener('pointerdown',unlock);
if(window.mlSonAuLancement)mlSonAuLancement(ouvrirSon);   // la musique dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
// iPhone : le son ne s'ouvre qu'à la fin d'un toucher ; on relance le contexte audio s'il s'est endormi.
for(const ev of ['touchend','click','keydown'])addEventListener(ev,()=>{if(AC&&AC.state!=='running'){const r=AC.resume();if(r&&r.catch)r.catch(()=>{})}},{passive:true});
// Onglet caché ou page quittée : la musique s'arrête, et reprend au retour.
document.addEventListener('visibilitychange',()=>{if(!curMus)return;if(document.hidden)curMus.pause();else if(soundOn&&OPT.music)curMus.play().catch(()=>{})});
const sndBtn=document.getElementById('snd');
function sndLabel(){sndBtn.textContent=soundOn?'Son : activé':'Son : coupé';sndBtn.setAttribute('aria-pressed',String(soundOn))}
sndBtn.addEventListener('click',()=>{soundOn=!soundOn;try{localStorage.setItem('ta-son',soundOn?'on':'off')}catch(e){}sndLabel();
  if(!soundOn&&curMus)curMus.pause();else{unlocked=true;const n=musName;curMus=null;music(n)}cv.focus()});
sndLabel();

// Options, avec l'écran des commandes (qui remplace l'ancien rappel sous l'écran de jeu).
async function optionsLoop(){for(;;){const r=await optionsMenu();if(r==='cmd')await controlsScreen();else if(r==='fichier')await sauvegardeFichier();else return}}
function controlsScreen(){return waitA(()=>{drawBox(8,8,304,190);txt('COMMANDES',22,20,'#c84a2a');
  [['Se déplacer','Flèches ou ZQSD'],['Parler, valider','Espace ou Entrée'],['Retour','X ou Maj'],['Courir','maintenir X ou Maj'],['Menu','Échap ou M'],['Voir son équipe','E'],['Table des types','MENU en combat'],['Skate','R (ou SAC)'],['Téléphone','croix, A, B, MENU']]
    .forEach(([a,b],k)=>{const y=40+k*15;txt(a,22,y,'#7880a0');txt(b,150,y)});
  txt('Clique sur l\'écran si les touches',22,174,'#7880a0');txt('ne répondent pas.   A : retour',22,186,'#7880a0')})}
