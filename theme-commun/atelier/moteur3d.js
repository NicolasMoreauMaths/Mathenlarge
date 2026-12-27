/* ══════════ LE MOTEUR 3D DES FICHES ══════════
   Commun au plateau télé (probabilités) et au jardin partagé (fractions). Il entre dans essais.js et scenes.js à la construction.
   Pensé pour les téléphones modestes, sans rien changer à l'aspect des scènes :
   - une scène se prépare par petites étapes, quand le téléphone a un moment libre, l'une après l'autre ;
   - pendant une animation, on montre directement le canvas du moteur (une seule recopie, à la fin) ;
   - si les images arrivent trop lentement, la finesse baisse un peu pendant le mouvement (écrans très fins seulement) ; l'image d'arrivée est toujours nette. */
import {WebGLRenderer,PMREMGenerator,PCFSoftShadowMap,LinearToneMapping} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R=null,env=null,file=Promise.resolve(),finesse=1,montre=null,enCours=0;
const libre=()=>new Promise(ok=>window.requestIdleCallback?requestIdleCallback(ok,{timeout:400}):setTimeout(ok,40)),image=()=>new Promise(requestAnimationFrame);
async function moteur(expo){
  if(!R){R=new WebGLRenderer({antialias:true,alpha:true});R.shadowMap.enabled=true;R.shadowMap.type=PCFSoftShadowMap;R.toneMapping=LinearToneMapping;R.toneMappingExposure=expo;R.setPixelRatio(1);await libre()}
  if(!env){const p=new PMREMGenerator(R);env=p.fromScene(new RoomEnvironment(),.04).texture;await libre()}
}
/* construit(env) prépare la scène ; à lancer une seule fois par scène. Rend une promesse, refusée si l'appareil n'a pas de 3D */
export function prepare(expo,construit){const p=file.then(libre).then(()=>moteur(expo)).then(()=>construit(env));file=p.catch(()=>{});return p}
/* les matières se compilent sans bloquer la page (3 s au plus : ensuite, on dessine quand même) */
export const compile=(S,cam)=>Promise.race([R.compileAsync(S,cam),new Promise(ok=>setTimeout(ok,3000))]);
function rend(S,cam,l,h,q){const w=Math.round(l*q),v=Math.round(h*q);if(R.domElement.width!==w||R.domElement.height!==v)R.setSize(w,v,false);R.render(S,cam)}
/* une image, recopiée dans le canvas de la page */
export function dessine(cv,S,cam,q=1){rend(S,cam,cv.width,cv.height,q);const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(R.domElement,0,0,cv.width,cv.height)}
function pose(cv){const c=R.domElement,s=c.style;c.setAttribute('aria-hidden',true);s.cssText=`position:absolute;margin:0;pointer-events:none;left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cv.offsetWidth}px;height:${cv.offsetHeight}px;border-radius:${getComputedStyle(cv).borderRadius}`;cv.after(c);cv.style.visibility='hidden'}
function retire(){if(!montre)return;montre.cv.style.visibility='';R.domElement.remove();montre=null}
/* joue f(k), k de 0 à 1, pendant ms */
export async function anime(cv,S,cam,ms,f){
  if(calme){f(1);dessine(cv,S,cam);return}
  const net=()=>Math.max(finesse,Math.min(1,cv.offsetWidth/cv.width));                                        // jamais moins d'un point par pixel de la page
  const moi={cv},seul=!montre&&!enCours;enCours++;
  try{
    f(0);await compile(S,cam);dessine(cv,S,cam,net());
    if(seul&&!montre&&enCours===1&&cv.offsetParent===cv.parentElement){montre=moi;pose(cv)}else retire();        // deux scènes à la fois : chacune se recopie
    let t0=0,avant=0,lent=0;
    for(;;){const t=await image();if(!t0)t0=avant=t;const e=t-avant;avant=t;if(e>90)t0+=e-50;                    // un accroc : l'animation attend, elle ne saute pas
      if(e>30){if(++lent>=5&&finesse>.5){finesse=finesse>.8?.7:.5;lent=0}}else if(e&&lent)lent--;
      const k=Math.min(1,(t-t0)/ms);f(k);if(k>=1)break;
      if(montre===moi)rend(S,cam,cv.width,cv.height,net());else dessine(cv,S,cam,net())}
    dessine(cv,S,cam);
  }finally{enCours--;if(montre===moi)retire()}
}
