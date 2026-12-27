// le relais : les deux drones en ronde (photos toutes les 2 s), puis le souvenir au même endroit
export default async({p,photo,dodo})=>{await p.evaluate(()=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;localStorage.setItem('aube5_reglages','{"dialogues":2,"chrono":0}');Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin'});jeu.C1.connaitre();jeu.sauter=true;jeu.M.heros.visible=true;jeu.C8.suite('8_relais').catch(e=>console.error('SUITE '+e.stack))});
let n=0;for(let i=0;i<120;i++){await dodo(300);const r=await p.evaluate(()=>{const D=document.querySelector('#dialogue');if(!D.hidden){const t=D.querySelector('p').textContent;jeu.UI.suite?.();return'd:'+t.slice(0,30)}return jeu.libre?'libre '+jeu.M.ici+' '+jeu.J.S.etape:'-'});
 if(r.startsWith('d:Au même')){await p.evaluate(()=>jeu.M.cadrer({x:2.5,y:15.5,m:14},true));await dodo(700);await photo('flotins');await dodo(900);await photo('flotins2')}
 if(r.startsWith('d:Je débranche'))await p.evaluate(()=>{jeu.sauter=false});
 if(r.startsWith('d:Naël tire')){await dodo(600);await photo('poses')}
 if(r.startsWith('libre lac8 8_relais')){if(n==0)await p.evaluate(()=>{jeu.M.cadrer({x:2.5,y:15,m:16},true)});if(n<5){await dodo(1700);await photo('ronde'+n)}n++;if(n==6){await p.evaluate(()=>{const h=jeu.M.heros;h.poser(2.5,15.1);h.px=h.x;h.py=h.y});await dodo(500);await p.evaluate(()=>document.querySelector('#action').click())}}
 if(r.includes('8_porte'))break}};
