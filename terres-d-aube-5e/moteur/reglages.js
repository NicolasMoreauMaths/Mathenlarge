// Les réglages de l'élève, gardés sur l'appareil. Choix possibles : contenu/partie.json, « reglages ».
const CLE='aube5_reglages';let C=null,V={};try{V=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
const choix=k=>C?.[k]?.[Math.min(V[k]||0,C[k].length-1)];
export const Reglages={preparer(c){C=c},get textes(){return C.textes},nom:k=>choix(k)[0],get lettre(){return choix('dialogues')?.[1]??17},get chrono(){return choix('chrono')?.[1]??45},
  suivant(k){V[k]=((V[k]||0)+1)%C[k].length;try{localStorage.setItem(CLE,JSON.stringify(V))}catch{}}};
