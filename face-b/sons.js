// Lac, guitare, petits bruits. Le rembobinage est la vraie musique, passée à l'envers.
let actu='guitare',x=null,G=null,B={},M={},coupe=false,env=null;const F={lac:.5,guitare:.32,choix:.34,matin:.3,doute:.26,aube:.34,foire:.24,pluie:.5,foule:.35};let fond='';
export const sons={
 async demarrer(){if(x)return;try{x=new (window.AudioContext||window.webkitAudioContext)()}catch{return}G=x.createGain();G.gain.value=coupe?0:1;G.connect(x.destination);
  await Promise.all(['lac','guitare','choix','matin','doute','aube','foire','pluie','foule','piece','cran','arret','mouettes','mouette','plouf','grince','message','sonnette','bande','k7o','k7f','page-1','page-2','crayon-1','crayon-3','post-it'].map(async n=>{try{B[n]=await x.decodeAudioData(await (await fetch('sons/'+n+'.mp3')).arrayBuffer())}catch{}}));
  for(const n in F)if(B[n]){const s=x.createBufferSource(),g=x.createGain();s.buffer=B[n];s.loop=true;g.gain.value=0;s.connect(g).connect(G);s.start();M[n]=g}
  if(B.guitare){const b=B.guitare,r=x.createBuffer(1,Math.min(b.length,b.sampleRate*60),b.sampleRate),a=b.getChannelData(0),d=r.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=a[d.length-1-i];B.envers=r}
  this.musique(actu,fond)},
 musique(n,f){if(f!=null||n!='choix')fond=f||'';actu=n;if(!x)return;for(const k in M)M[k].gain.setTargetAtTime(k=='lac'?(/guitare|matin/.test(n)?F.lac:n=='choix'?.3:.05):k==n||k==fond?F[k]:0,x.currentTime,1.2)},
 jouer(n,v=.7){if(!x||!B[n]||document.hidden)return;const s=x.createBufferSource(),g=x.createGain();s.buffer=B[n];g.gain.value=v;s.connect(g).connect(G);s.start()},
 envers(o){if(!x)return;if(o&&!env&&B.envers){const s=x.createBufferSource(),g=x.createGain();s.buffer=B.envers;s.loop=true;s.playbackRate.value=2.6;const l=x.createOscillator(),lg=x.createGain();l.frequency.value=7;lg.gain.value=.35;l.connect(lg).connect(s.playbackRate);l.start();g.gain.value=0;g.gain.setTargetAtTime(.5,x.currentTime,.05);s.connect(g).connect(G);s.start(0,Math.random()*20);env={s,g,l};for(const k in M)M[k].gain.setTargetAtTime(0,x.currentTime,.05)}
  else if(!o&&env){const e=env;env=null;e.g.gain.setTargetAtTime(0,x.currentTime,.06);setTimeout(()=>{e.s.stop();e.l.stop()},500);this.musique(actu,fond)}},
 vague(s){if(!x||!B.lac)return;const a=x.createBufferSource(),g=x.createGain();a.buffer=B.lac;g.gain.value=.9;g.gain.setTargetAtTime(0,x.currentTime+s-.6,.2);a.connect(g).connect(G);a.start();a.stop(x.currentTime+s)},
 couper(){coupe=!coupe;if(G)G.gain.setTargetAtTime(coupe?0:1,x.currentTime,.05);return coupe}};
document.addEventListener('visibilitychange',()=>{if(x)document.hidden?x.suspend():x.resume()});
