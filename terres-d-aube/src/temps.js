/* Le temps qui passe : horloge du jeu, jour et nuit.
   - Horloge accélérée : 2 minutes de jeu par seconde réelle (une journée = 12 minutes de jeu réel), dans le
     monde et en combat. F.heure (minutes depuis minuit) et F.jour sont sauvegardés.
   - Lié à l'histoire : tant que les Pierres d'Aube faiblissent, l'aube arrive en retard (le soleil se lève
     vers 9 h) et le jour reste pâle ; après le Rite (F.aube), les journées redeviennent normales.
   - La nuit : l'écran s'assombrit, des halos de lumière éclairent le héros, les portes des maisons et les
     lumières de chaque carte (LUMIERES[id]) ; certains Familiers sauvages ne sortent que la nuit (ou le jour) :
     5e élément d'une rencontre de carte, 'nuit' ou 'jour'.
   - Les centres de soin proposent de dormir jusqu'au matin. */
const VITESSE_TEMPS=2/1000;                       // minutes de jeu par milliseconde réelle
// LUMIERES (src/cartes.js) : sources de lumière de chaque carte, la nuit.
// Avant le choix du Familier de départ, l'horloge reste à 8 h, en pleine nuit (« pourtant, dehors, il fait encore nuit ») :
// le jour ne se lève, en retard, qu'une fois le Familier reçu.
function avancerTemps(dt){if(!F||!F.starter)return;if(F.heure===undefined)F.heure=9*60;F.heure+=dt*VITESSE_TEMPS;
  if(F.heure>=1440){F.heure-=1440;F.jour=(F.jour||1)+1}}
// Heures du lever et du coucher : [début, fin] de l'aube, [début, fin] du crépuscule.
function soleil(){return F&&F.aube?[5.5,7,19.5,21]:[8,9.5,18.5,20]}
const lever=()=>soleil()[1];
// Lumière du jour, de 0 (nuit noire) à 1 (plein jour).
function lumiere(){if(!F)return 1;const h=(F.heure===undefined?9*60:F.heure)/60,[a0,a1,c0,c1]=soleil();
  if(h<a0||h>=c1)return 0;if(h>=a1&&h<c0)return 1;return h<a1?(h-a0)/(a1-a0):1-(h-c0)/(c1-c0)}
const estNuit=()=>lumiere()<.5;
function heureStr(){const m=Math.floor(F.heure||0),h=Math.floor(m/60);return h+' h '+String(m%60).padStart(2,'0')}
// Assombrissement d'une carte extérieure (0 à 1) : nuit + pâleur du jour tant que l'aube faiblit.
function obscurite(){const l=lumiere();return (1-l)*.7+(F&&F.aube?0:(F&&F.vol?.18:.1)*l)}
let nightCv=null;
// Dessin de la nuit (cartes extérieures) : voile bleu nuit percé de halos de lumière.
function drawNuit(M,cx,cy){const a=obscurite();if(a<=.01)return;
  if(!nightCv){[nightCv]=mk(W,H)}const x=nightCv.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);
  x.fillStyle='rgba(6,10,56,'+a+')';x.fillRect(0,0,W,H);
  const l=lumiere();
  if(a>.2){x.globalCompositeOperation='destination-out';
    const halo=(px,py,r,k)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(0,0,0,'+k+')');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)};
    halo(P.px+8-cx,P.py+6-cy,F.lanterne?70:42,F.lanterne?.95:.8);
    for(const d of M.doors){const [dx,dy]=d.split(',').map(Number);halo(dx*16+8-cx,dy*16-2-cy,34,.85)}
    for(const [lx,ly,r] of LUMIERES[M.id]||[])halo(lx*16+8-cx,ly*16+8-cy,r||40,.9);
    x.globalCompositeOperation='source-over'}
  ctx.drawImage(nightCv,0,0);
  // lueurs chaudes des fenêtres et des lampes
  if(a>.25){ctx.globalCompositeOperation='lighter';
    const glow=(px,py,r)=>{const g=ctx.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,170,80,'+(.22*(1-l))+')');g.addColorStop(1,'rgba(255,170,80,0)');ctx.fillStyle=g;ctx.fillRect(px-r,py-r,r*2,r*2)};
    for(const d of M.doors){const [dx,dy]=d.split(',').map(Number);glow(dx*16+8-cx,dy*16-2-cy,22)}
    for(const [lx,ly,r] of LUMIERES[M.id]||[])glow(lx*16+8-cx,ly*16+8-cy,(r||40)*.6);
    ctx.globalCompositeOperation='source-over'}
  // aube et crépuscule : une touche orangée
  if(l>0&&l<1){ctx.fillStyle='rgba(255,140,70,'+(.13*(1-Math.abs(2*l-1)))+')';ctx.fillRect(0,0,W,H)}}
// Horloge (menu principal).
function drawHorloge(){const t='Jour '+(F.jour||1)+' · '+heureStr();drawBox(6,6,tw(t)+30,22);txt(t,24,13,INK);
  ctx.fillStyle=estNuit()?'#3a4080':'#e8b830';ctx.beginPath();ctx.arc(15,17,4,0,7);ctx.fill();if(estNuit()){ctx.fillStyle='#f2eaf1';ctx.beginPath();ctx.arc(17,16,4,0,7);ctx.fill()}}
// Rencontres sauvages selon le moment : une entrée [id, poids, min, max, 'nuit' | 'jour'] ne sort qu'à ce moment-là.
function rencontresDuMoment(list){const n=estNuit();return list.filter(w=>!w[4]||(w[4]==='nuit')===n)}
// Les infirmières proposent de dormir jusqu'au matin quand il fait nuit.
async function dormir(qui){if(!estNuit())return;
  const c=await choose(['Dormir jusqu\'au matin','Repartir'],{prompt:'Il est '+heureStr()+'. Veux-tu te reposer ici jusqu\'au matin ?'});if(c!==0)return;
  await fade(1,450);const h=lever();if(F.heure>=h*60)F.jour=(F.jour||1)+1;F.heure=h*60;await wait(400);await fade(0,450);
  await say('Tu te réveilles reposé'+GR('','e')+'. Il est '+heureStr()+'.'+(F.aube?'':' Le ciel s\'éclaircit à peine : l\'aube est encore en retard.'),qui)}
