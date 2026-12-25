// Musiques et bruitages, d'après contenu/sons.json.
let D,actif=true,avec={musiques:true,bruitages:true},mus=null,nomMus='',fond=null;const cache={};
export const Sons={
  preparer(d){D=d;try{actif=localStorage.getItem('aube3d_son')!=='non';for(const k in avec)avec[k]=localStorage.getItem('aube2d_'+k)!=='non'}catch{}},
  get actif(){return actif&&(avec.musiques||avec.bruitages)},get musiques(){return actif&&avec.musiques},get bruitages(){return actif&&avec.bruitages},
  // Règle la musique ou les bruits à part (carnet). « bruitages » comprend l'ambiance de la nature.
  regler(k){const v=!this[k];if(v&&!actif){actif=true;for(const x in avec)avec[x]=false}avec[k]=v;try{localStorage.setItem('aube3d_son',actif?'oui':'non');for(const x in avec)localStorage.setItem('aube2d_'+x,avec[x]?'oui':'non')}catch{}if(!this.musiques)mus?.pause();else if(k=='musiques'){const n=nomMus;nomMus='';this.musique(n)}if(!this.bruitages)fond?.pause();else this.ambiance()},
  basculer(){if(!actif||!avec.musiques&&!avec.bruitages){actif=true;avec.musiques=avec.bruitages=true;try{for(const x in avec)localStorage.setItem('aube2d_'+x,'oui')}catch{}}else actif=false;try{localStorage.setItem('aube3d_son',actif?'oui':'non')}catch{}if(!actif){mus?.pause();fond?.pause()}else{const n=nomMus;nomMus='';this.musique(n);this.ambiance()}return actif},
  musique(n){if(n===nomMus)return;nomMus=n;const v=mus;if(v){let k=v.volume;const i=setInterval(()=>{k-=.04;if(k<=0){v.pause();clearInterval(i)}else v.volume=k},45)}mus=null;const m=D.musiques[n];if(!m||!this.musiques)return;const a=mus=new Audio('sons/'+m[0]+'.mp3');a.loop=!m[2];a.volume=0;a.play().catch(()=>{});let k=0;const i=setInterval(()=>{k+=m[1]/18;if(k>=m[1]||mus!==a){if(mus===a)a.volume=m[1];clearInterval(i)}else a.volume=k},50)},
  ambiance(){if(!this.bruitages)return;fond??=Object.assign(new Audio('sons/'+D.fond[0]+'.mp3'),{loop:true,volume:D.fond[1]});fond.play().catch(()=>{})},
  bruit(n,vol=.55,vitesse=1){if(!this.bruitages||!D.bruits[n])return;const b=cache[n]??=new Audio('sons/'+D.bruits[n]+'.mp3');const a=b.cloneNode();a.volume=vol;a.playbackRate=vitesse;a.play().catch(()=>{})},
  veille(cache){if(cache){mus?.pause();fond?.pause()}else{if(this.musiques)mus?.play().catch(()=>{});if(this.bruitages)fond?.play().catch(()=>{})}}
};
