// Musiques et bruitages, d'après contenu/sons.json.
let D,actif=true,mus=null,nomMus='',fond=null;const cache={};
export const Sons={
  preparer(d){D=d;try{actif=localStorage.getItem('aube3d_son')!=='non'}catch{}},
  get actif(){return actif},
  basculer(){actif=!actif;try{localStorage.setItem('aube3d_son',actif?'oui':'non')}catch{}if(!actif){mus?.pause();fond?.pause()}else{const n=nomMus;nomMus='';this.musique(n);this.ambiance()}return actif},
  musique(n){if(n===nomMus)return;nomMus=n;const v=mus;if(v){let k=v.volume;const i=setInterval(()=>{k-=.04;if(k<=0){v.pause();clearInterval(i)}else v.volume=k},45)}mus=null;const m=D.musiques[n];if(!m||!actif)return;const a=mus=new Audio('sons/'+m[0]+'.mp3');a.loop=!m[2];a.volume=0;a.play().catch(()=>{});let k=0;const i=setInterval(()=>{k+=m[1]/18;if(k>=m[1]||mus!==a){if(mus===a)a.volume=m[1];clearInterval(i)}else a.volume=k},50)},
  ambiance(){if(!actif)return;fond??=Object.assign(new Audio('sons/'+D.fond[0]+'.mp3'),{loop:true,volume:D.fond[1]});fond.play().catch(()=>{})},
  bruit(n,vol=.55,vitesse=1){if(!actif||!D.bruits[n])return;const b=cache[n]??=new Audio('sons/'+D.bruits[n]+'.mp3');const a=b.cloneNode();a.volume=vol;a.playbackRate=vitesse;a.play().catch(()=>{})},
  veille(cache){if(cache){mus?.pause();fond?.pause()}else if(actif){mus?.play().catch(()=>{});fond?.play().catch(()=>{})}}
};
