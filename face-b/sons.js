// Lac, guitare, petits bruits. Le rembobinage est la vraie musique, passée à l'envers.
import {VOIX} from './voix.js';
let gele=false,actu='guitare',x=null,G=null,Mu=null,VB={},dit=null,nd=0,B={},M={},L={},coupe=false,env=null;const F={lac:.5,guitare:.32,choix:.34,matin:.3,doute:.26,aube:.34,foire:.24,pluie:.5,foule:.35,vent:.6,marche:.26,piano:.4};let fond='';
export const sons={
 async demarrer(){if(x){if(x.state=='suspended'&&!gele&&!document.hidden)x.resume().catch(()=>{});return}try{x=new (window.AudioContext||window.webkitAudioContext)()}catch{return}G=x.createGain();G.gain.value=coupe?0:1;G.connect(x.destination);Mu=x.createGain();Mu.connect(G);
  // D'abord les bruits et la musique du moment ; les autres musiques (8 Mo) arrivent ensuite une par une, sans retarder les décors.
  await Promise.all(['craque','claque','chute','coeur','bravo','piece','cran','arret','mouettes','mouette','plouf','grince','message','sonnette','bande','k7o','k7f','page-1','page-2','crayon-1','crayon-3','post-it'].map(n=>this.charger(n)).concat(this.boucle('lac'),this.boucle(actu),fond&&this.boucle(fond)));
  (async()=>{for(const n in F)await this.boucle(n)})()},
 async charger(n,bas){try{B[n]??=await x.decodeAudioData(await (await fetch('sons/'+n+'.mp3',bas?{priority:'low'}:{})).arrayBuffer())}catch{}},
 // une musique ou une ambiance : elle tourne sans fin, à volume nul tant qu'on ne la demande pas
 boucle(n){if(!x||!(n in F))return;return L[n]??=(async()=>{await this.charger(n,n!=actu&&n!=fond);if(!B[n]){delete L[n];return}
  const s=x.createBufferSource(),g=x.createGain();s.buffer=B[n];s.loop=true;g.gain.value=0;s.connect(g).connect(Mu);s.start();M[n]=g;
  if(n=='guitare'){const b=B.guitare,r=x.createBuffer(1,Math.min(b.length,b.sampleRate*60),b.sampleRate),a=b.getChannelData(0),d=r.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=a[d.length-1-i];B.envers=r}
  this.musique(actu,fond)})()},
 musique(n,f){if(f!=null||n!='choix')fond=f||'';actu=n;if(!x)return;this.boucle(n);if(fond)this.boucle(fond);for(const k in M)M[k].gain.setTargetAtTime(k=='lac'?(/guitare|matin/.test(n)?F.lac:n=='choix'?.3:.05):k==n||k==fond?F[k]:0,x.currentTime,1.2)},
 jouer(n,v=.7,d){if(!x||!B[n]||document.hidden)return;const s=x.createBufferSource(),g=x.createGain();s.buffer=B[n];g.gain.value=v;s.connect(g).connect(G);if(d){g.gain.setTargetAtTime(0,x.currentTime+d,.12);s.start(0,0,d+.6)}else s.start()},
 // le doublage : un fichier par chapitre, chaque réplique y est découpée au moment de la dire
 preparer(n){return VB[n]??=fetch(`voix/ch${n}.mp3`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>{VB[n]=undefined;return null})},
 async dire(k){this.taire();const v=VOIX[k],n=++nd;if(!v||!x||document.hidden)return;const b=await this.preparer(v[0]);if(!b||n!=nd)return;let a;try{a=await x.decodeAudioData(b.slice(v[1],v[1]+v[2]))}catch{return}if(n!=nd)return;const s=x.createBufferSource(),g=x.createGain();s.buffer=a;s.connect(g).connect(G);s.start();dit={s,g};Mu.gain.setTargetAtTime(.5,x.currentTime,.12);s.onended=()=>{if(n==nd)this.taire()}},
 taire(){nd++;if(!dit)return;const e=dit;dit=null;e.g.gain.setTargetAtTime(0,x.currentTime,.03);e.s.onended=null;try{e.s.stop(x.currentTime+.2)}catch{}Mu.gain.setTargetAtTime(1,x.currentTime,.9)},
 envers(o){if(!x)return;if(o&&!env&&B.envers){const s=x.createBufferSource(),g=x.createGain();s.buffer=B.envers;s.loop=true;s.playbackRate.value=2.6;const l=x.createOscillator(),lg=x.createGain();l.frequency.value=7;lg.gain.value=.35;l.connect(lg).connect(s.playbackRate);l.start();g.gain.value=0;g.gain.setTargetAtTime(.5,x.currentTime,.05);s.connect(g).connect(G);s.start(0,Math.random()*20);env={s,g,l};for(const k in M)M[k].gain.setTargetAtTime(0,x.currentTime,.05)}
  else if(!o&&env){const e=env;env=null;e.g.gain.setTargetAtTime(0,x.currentTime,.06);setTimeout(()=>{e.s.stop();e.l.stop()},500);this.musique(actu,fond)}},
 vague(s){if(!x||!B.lac)return;const a=x.createBufferSource(),g=x.createGain();a.buffer=B.lac;g.gain.value=.9;g.gain.setTargetAtTime(0,x.currentTime+s-.6,.2);a.connect(g).connect(G);a.start();a.stop(x.currentTime+s)},
 // la pause du jeu : tout le son se fige, la voix reprendra où elle en était
 geler(v){gele=v;if(x)v||document.hidden?x.suspend():x.resume()},
 couper(){coupe=!coupe;if(G)G.gain.setTargetAtTime(coupe?0:1,x.currentTime,.05);return coupe}};
document.addEventListener('visibilitychange',()=>{if(x)document.hidden||gele?x.suspend():x.resume()});
