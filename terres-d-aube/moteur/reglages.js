// Les réglages de l'élève : vitesse des dialogues, vitesse des combats, cadre des dialogues. Gardés sur l'appareil, à part de la partie.
// Choix possibles : contenu/partie.json, « reglages ».
const CLE='aube2d_reglages';let C=null,V={};try{V=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
const choix=k=>C?.[k]?.[Math.min(V[k]||0,C[k].length-1)];
export const Reglages={
  preparer(c){C=c;this.habiller()},
  get textes(){return C.textes},get cadres(){return C.cadres},get cadre(){return V.cadre||C.cadres[0][0]},
  nom:k=>choix(k)[0],
  get lettre(){return choix('dialogues')?.[1]??17},
  get combat(){return choix('combats')?.[1]||1},
  suivant(k){V[k]=((V[k]||0)+1)%C[k].length;this.garder()},
  encadrer(n){V.cadre=n;this.garder();this.habiller()},
  habiller(){document.body.dataset.cadre=this.cadre},
  garder(){try{localStorage.setItem(CLE,JSON.stringify(V))}catch{}},
  // Une attente pendant un combat : elle raccourcit avec la vitesse choisie, un peu moins quand il y a un texte à lire.
  pause:(ms,lire)=>new Promise(r=>setTimeout(r,ms/(lire?Math.sqrt(Reglages.combat):Reglages.combat)))
};
