// Le sens et la taille de l'écran. Sur téléphone, on joue en paysage : le titre et le prénom acceptent les deux sens, la partie non.
//   1. Au lancement, on demande au téléphone de passer en plein écran couché (Android l'accepte, l'iPhone refuse).
//   2. S'il refuse, l'écran « Tourne ton téléphone » attend que l'élève tourne.
//   3. Si la rotation est bloquée, le bouton de secours couche la page elle-même (classe « pivote »).
// Partout ailleurs, on lit Ecran.l et Ecran.h (taille du jeu) et Ecran.point(e) (position du doigt), jamais innerWidth ni clientX.
const R=document.documentElement,$=s=>document.querySelector(s);
export const TELEPHONE='(pointer:coarse) and (max-width:600px),(pointer:coarse) and (max-height:600px)'; // même condition que dans index.html
export const Ecran={telephone:matchMedia(TELEPHONE).matches,pivote:false,secours:false,enJeu:false,attend:false,l:innerWidth,h:innerHeight,quand:()=>{},
  point(e){return this.pivote?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]},
  mesurer(){const debout=innerHeight>innerWidth;
    // Clavier du téléphone ouvert : la fenêtre rétrécit, mais le téléphone n'a pas tourné.
    if(this.telephone&&!this.enJeu&&document.activeElement?.tagName=='INPUT'&&innerWidth==this.large)return;this.large=innerWidth;
    this.pivote=this.telephone&&this.enJeu&&this.secours&&debout;[this.l,this.h]=this.pivote?[innerHeight,innerWidth]:[innerWidth,innerHeight];
    this.attend=this.telephone&&this.enJeu&&debout&&!this.pivote;
    R.classList.toggle('pivote',this.pivote);R.classList.toggle('debout',this.telephone&&debout&&!this.pivote);R.style.setProperty('--large',this.l+'px');R.style.setProperty('--haut',this.h+'px');
    $('#tourner').hidden=!this.attend;this.quand();if(!this.attend){this.pret?.();this.pret=null}},
  async verrouiller(){try{if(!document.fullscreenElement)await R.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{return}
    for(let i=0;i<12&&innerHeight>innerWidth;i++)await new Promise(r=>setTimeout(r,80))},
  // À appeler dans un geste de l'élève, juste avant la partie. Rend la main quand le jeu est couché.
  async coucher(visage){if(!this.telephone)return;$('#tourner .visage').src=visage;await this.verrouiller();this.enJeu=true;this.mesurer();if(this.attend)await new Promise(r=>this.pret=r)}
};
addEventListener('resize',()=>Ecran.mesurer());addEventListener('orientationchange',()=>setTimeout(()=>Ecran.mesurer(),250));document.addEventListener('focusout',()=>setTimeout(()=>Ecran.mesurer(),250));
$('#tourner button').onclick=async()=>{await Ecran.verrouiller();if(innerHeight>innerWidth)Ecran.secours=true;Ecran.mesurer()};
