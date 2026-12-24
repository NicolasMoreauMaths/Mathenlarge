// Version du lien seulement (512 fichiers au plus) : les petites images y sont rangées sur quelques planches WebP. Le jeu demande ses fichiers comme d'habitude, ce script les découpe.
const t0=performance.now(),I=await(await fetch('planches/index.json')).json(),racine=new URL('.',document.baseURI).href,vrai=window.fetch.bind(window),blobs={},adr={};
const nom=u=>{u=String(u?.url||u);return u.startsWith(racine)?u.slice(racine.length):u};
await Promise.all(Object.entries(I).map(async([p,L])=>{const r=await vrai('planches/'+p);if(!r.ok)throw Error(p);const im=await createImageBitmap(await r.blob());
  await Promise.all(L.map(([f,x,y,w,h])=>new Promise(ok=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.toBlob(b=>{blobs[f]=b;adr[f]=URL.createObjectURL(b);ok()},'image/png')})));im.close()}));
const ouvrir=async n=>{const r=await vrai(`planches/${n}.json`);if(!r.ok)throw Error(n);for(const[f,u]of Object.entries(await r.json())){const[t,d]=u.split(','),b=Uint8Array.from(atob(d),c=>c.charCodeAt(0));adr[f]=URL.createObjectURL(blobs[f]=new Blob([b],{type:t.slice(5,-7)}))}};
await Promise.all(['grands','sons','calques'].map(ouvrir));
// Les décors de duel du téléphone, rangés par lieu : un lot n'est ouvert que la première fois qu'on en a besoin.
const lots=await(await vrai('planches/lots.json')).json(),ouverts={},lot=n=>ouverts[n]??=ouvrir(n).catch(e=>{delete ouverts[n];throw e});
const textes=await(await vrai('planches/contenu.json')).json();
for(const f in textes)if(f.endsWith('.svg'))adr[f]=URL.createObjectURL(new Blob([textes[f]],{type:'image/svg+xml'}));
// Les décors de duel n'existent pas en très grand ici : l'image normale les remplace.
const grand=/^(peintures\/duel\/\w+)_g\.webp$/;
window.fetch=(u,o)=>{const n=nom(u),b=blobs[n]??textes[n];if(!b&&lots[n])return lot(lots[n]).then(()=>new Response(blobs[n],{status:200}));return b?Promise.resolve(new Response(b,{status:200})):vrai(grand.test(n)?n.replace(grand,'$1.webp'):u,o)};
const Son=window.Audio;window.Audio=function(u){return new Son(adr[u]||u)};
const R=/(?:portraits|images)\/[\w\/-]+\.(?:webp|svg)/g,mettre=s=>typeof s=='string'?s.replace(R,f=>adr[f]||f):s;
for(const[C,p]of[[Element,'innerHTML'],[HTMLImageElement,'src']]){const D=Object.getOwnPropertyDescriptor(C.prototype,p);Object.defineProperty(C.prototype,p,{...D,set(v){D.set.call(this,mettre(v))}})}
const J=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(o,h){return J.call(this,o,mettre(h))};
window.LIEN=Math.round(performance.now()-t0);await import('./jeu.js');
