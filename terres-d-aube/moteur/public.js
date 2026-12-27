// Le public : des gens du pays, vus de face. Ils s'assoient sur les gradins, et ils réagissent. Une seule petite planche pour tous (persos/public.webp).
import {depot} from './depot.js';
import * as T from '../lib/bibliotheques.js';
let D,t;const Q={};
export async function public_(n){D??=await fetch(depot('persos/public.json')).then(r=>r.json());if(!t||t.destroyed||!t.source)t=await T.Assets.load(depot('persos/public.webp'));if(Q[n]?.s===t.source)return Q[n];const[x,y,w,h,ox,oy]=D[n];return Q[n]={s:t.source,cadre:[x,y,w,h],t:new T.Texture({source:t.source,frame:new T.Rectangle(x,y,w,h)}),ax:-ox/w,ay:-oy/h,haut:-oy}}
