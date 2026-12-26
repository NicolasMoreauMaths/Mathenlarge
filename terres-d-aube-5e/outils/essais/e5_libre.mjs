// dessine où l'on peut marcher dans un lieu : LIEU=sommet6 ZONE="x0,y0,x1,y1" PAS=.5
export default async({p})=>{const L=process.env.LIEU,Z=(process.env.ZONE||'-8,10,8,27').split(',').map(Number),pas=+process.env.PAS||.5;
const r=await p.evaluate(async([L,Z,pas])=>{document.querySelector('#titre').hidden=true;await jeu.J.entrer(L,null,0);const e=jeu.M.e,o=[];for(let y=Z[3];y>=Z[1];y-=pas){let s=(y.toFixed(1)+'    ').slice(0,6);for(let x=Z[0];x<=Z[2];x+=pas)s+=e.libre(x,y)?'.':'#';o.push(s)}return o.join('\n')},[L,Z,pas]);console.log(r)};
