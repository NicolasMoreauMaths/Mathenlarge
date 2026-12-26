// le plan de marche d'un lieu, en lettres : LIEU=echasses3 X=28,38 Y=-18,0 ; '#' bloqué, '.' libre
export default async({p,dodo})=>{const L=process.env.LIEU,X=(process.env.X||'-40,40').split(',').map(Number),Y=(process.env.Y||'-20,20').split(',').map(Number),pas=+(process.env.PAS||.5);
await p.evaluate(()=>{document.querySelector('#titre').hidden=true;jeu.sauter=true;jeu.presse=true});await p.evaluate(async L=>{await jeu.J.entrer(L)},L).catch(e=>console.log('entrer',e.message.slice(0,200)));await dodo(800);
console.log(await p.evaluate(([X,Y,pas])=>{const e=jeu.M.e,R=[];for(let y=Y[1];y>=Y[0];y-=pas){let s=(''+y.toFixed(1)).padStart(6)+' ';for(let x=X[0];x<=X[1];x+=pas)s+=e.libre(x,y)?'.':'#';R.push(s)}return R.join('\n')},[X,Y,pas]))};
