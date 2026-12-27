// relève la couleur du texte d'un morceau touché dans un duel (JEU=gontran)
import fina from './e5_fina.mjs';
export default async o=>{const vu=new Set(),t=setInterval(async()=>{const r=await o.p.evaluate(()=>[...document.querySelectorAll('.bout')].map(b=>{const c=getComputedStyle(b);return[b.className,b.disabled,c.color,c.backgroundColor,c.opacity,c.filter].join(' | ')})).catch(()=>[]);for(const x of r)if(!vu.has(x)){vu.add(x);console.log('   COUL',x)}},150);await fina(o);clearInterval(t)};
