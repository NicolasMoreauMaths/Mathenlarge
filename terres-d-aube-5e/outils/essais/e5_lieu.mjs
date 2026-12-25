// va dans un lieu et le photographie : LIEU=fonds OU=x,y;x,y…
export default async({p,photo,dodo,err})=>{const L=process.env.LIEU||'fonds',O=(process.env.OU||'0,-3').split(';').map(s=>s.split(',').map(Number)),soir=process.env.SOIR;
const t0=Date.now();await p.evaluate(async([L,o])=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;await jeu.J.entrer(L,o,0);jeu.M.heros.visible=true;jeu.jouer(true)},[L,O[0].slice(0,2)]);console.log('entré en',Date.now()-t0,'ms');
if(soir)await p.evaluate(()=>{const e=jeu.M.e;e.soir=true;e.jour=0});
for(const[i,o]of O.entries()){await p.evaluate(([x,y,m])=>{const h=jeu.M.heros;h.poser(x,y);h.px=x;h.py=y;jeu.M.saute=true;if(m)jeu.M.cadrer({x,y,m},true);else jeu.M.cadrer(null,true)},o);await dodo(+process.env.T||2500);await photo(L+i)}
console.log(await p.evaluate(()=>JSON.stringify({gens:jeu.M.e.gens.length,ips:Math.round(jeu.J.app.ticker.FPS)})))}
