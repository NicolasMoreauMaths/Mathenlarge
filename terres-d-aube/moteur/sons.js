// Musiques et bruitages, d'après contenu/sons.json.
// L'iPhone et l'iPad ignorent le volume d'une balise <audio> : tout y sortirait à fond. Les bruits passent donc par le mélangeur du navigateur
// (Web Audio), et là-bas les musiques aussi. Ailleurs, une musique reste une simple balise, lue au fur et à mesure.
import {depot} from './depot.js';
let D,actif=true,avec={musiques:true,bruitages:true},mus=null,nomMus='',fond=null,ctx=null;const tampons={},reprise={}; // reprise : où chaque musique s'est arrêtée, pour ne pas la rejouer du début
const muet=(()=>{try{const a=new Audio();a.volume=.5;return a.volume!==.5}catch{return false}})();
const melangeur=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A()}if(ctx.state!='running')ctx.resume().catch(()=>{});return ctx};
const tampon=f=>tampons[f]??=fetch(depot('sons/'+f+'.mp3')).then(r=>r.arrayBuffer()).then(b=>new Promise((o,n)=>ctx.decodeAudioData(b,o,n))).catch(()=>{delete tampons[f];return null});
// Le navigateur n'autorise le son qu'après un geste : on le réveille au premier, et les bruits les plus courants sont alors déjà prêts.
for(const g of['pointerup','touchend','keydown'])addEventListener(g,()=>{const neuf=!ctx;if(melangeur()&&neuf&&D)for(const n of['clic','dialogue','page','juste','rate'])tampon(D.bruits[n])},{passive:true,capture:true});
// Une piste longue, dont le volume se règle partout.
function piste(f,boucle){const a=new Audio();a.crossOrigin='anonymous';a.src=depot('sons/'+f+'.mp3');a.loop=boucle;let g=null,v=0;if(muet&&melangeur())try{g=ctx.createGain();g.gain.value=0;ctx.createMediaElementSource(a).connect(g).connect(ctx.destination)}catch{g=null}
  return{jouer(){if(g)melangeur();return a.play().catch(()=>{})},pause(){a.pause()},get ou(){return a.currentTime},set ou(t){if(a.readyState)a.currentTime=t;else a.addEventListener('loadedmetadata',()=>a.currentTime=t,{once:true})},get volume(){return v},set volume(x){v=Math.max(0,Math.min(1,x));if(g)g.gain.value=v;else a.volume=v}}}
export const Sons={
  preparer(d){D=d;try{actif=localStorage.getItem('aube3d_son')!=='non';for(const k in avec)avec[k]=localStorage.getItem('aube2d_'+k)!=='non'}catch{}},
  get actif(){return actif&&(avec.musiques||avec.bruitages)},get musiques(){return actif&&avec.musiques},get bruitages(){return actif&&avec.bruitages},
  // Règle la musique ou les bruits à part (carnet). « bruitages » comprend l'ambiance de la nature.
  regler(k){const v=!this[k];if(v&&!actif){actif=true;for(const x in avec)avec[x]=false}avec[k]=v;try{localStorage.setItem('aube3d_son',actif?'oui':'non');for(const x in avec)localStorage.setItem('aube2d_'+x,avec[x]?'oui':'non')}catch{}if(!this.musiques)mus?.pause();else if(k=='musiques')this.remettre();if(!this.bruitages)fond?.pause();else this.ambiance()},
  basculer(){if(!actif||!avec.musiques&&!avec.bruitages){actif=true;avec.musiques=avec.bruitages=true;try{for(const x in avec)localStorage.setItem('aube2d_'+x,'oui')}catch{}}else actif=false;try{localStorage.setItem('aube3d_son',actif?'oui':'non')}catch{}if(!actif){mus?.pause();fond?.pause()}else{this.remettre();this.ambiance()}return actif},
  // La musique coupée repart là où elle en était ; si l'on a changé de lieu entre-temps, c'est celle du nouveau lieu.
  remettre(){if(mus){mus.volume=D.musiques[nomMus][1];mus.jouer();return}const n=nomMus;nomMus='';this.musique(n)},
  musique(n){if(n===nomMus)return;const v=mus;if(v){if(D.musiques[nomMus]?.[2]!='une_fois'&&nomMus!='combat')reprise[nomMus]=v.ou;let k=v.volume;const i=setInterval(()=>{k-=.04;if(k<=0){v.pause();clearInterval(i)}else v.volume=k},45)}mus=null;nomMus=n;const m=D.musiques[n];if(!m||!this.musiques)return;const a=mus=piste(m[0],!m[2]);if(reprise[n])a.ou=reprise[n];a.volume=0;a.jouer();let k=0;const i=setInterval(()=>{k+=m[1]/18;if(k>=m[1]||mus!==a){if(mus===a)a.volume=m[1];clearInterval(i)}else a.volume=k},50)},
  ambiance(){if(!this.bruitages)return;if(!fond){fond=piste(D.fond[0],true);fond.volume=D.fond[1]}fond.jouer()},
  // Un bruit qui arriverait trop tard (premier chargement sur un réseau lent) n'est pas joué.
  async bruit(n,vol=.55,vitesse=1){if(!this.bruitages||!D.bruits[n]||!melangeur())return;const t=performance.now(),b=await tampon(D.bruits[n]);if(!b||performance.now()-t>400)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=vitesse;g.gain.value=vol;s.connect(g).connect(ctx.destination);s.start()},
  veille(cache){if(cache){mus?.pause();fond?.pause()}else{if(this.musiques)mus?.jouer();if(this.bruitages)fond?.jouer()}}
};
