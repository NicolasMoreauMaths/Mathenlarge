// La boussole : un objectif loin dans le village, puis un autre lieu (deux portes), puis chez Naël ; l'appui éclaire le chemin.
export default async({p,photo,dodo})=>{await p.evaluate(async()=>{const{J}=jeu;jeu.lancer(async()=>{await J.entrer('aurore',[14,3],0);await J.aller({x:-9,y:-6,z:2,r:1.5,texte:'Voir'},'Va au moulin');window.fait=1;J.aller({lieu:'m_mamina',x:-2,y:3,z:1,r:1,texte:'Voir'},'Rentre')})});
await p.waitForFunction(()=>jeu.libre,null,{timeout:45000});await dodo(1600);await photo('loin');const L=()=>p.evaluate(()=>[document.querySelector('#boussole b').textContent,document.querySelector('#boussole .bsl_a').style.transform,JSON.stringify(jeu.J.boussole.cible()?.p)]);console.log(await L());
await p.click('#boussole');await dodo(1500);await photo('trace');console.log('sprites après 7 s');await dodo(5500);await photo('eteint');
await p.evaluate(async()=>{jeu.M.heros.poser(-9,-5.2)});await dodo(900);await photo('pres');console.log(await L());await p.click('#action');await dodo(800);
await p.evaluate(async()=>{await jeu.J.entrer('fonds',[4,2],0);jeu.jouer(true)});await dodo(1800);console.log('naël',await L());await p.keyboard.press('KeyB');await dodo(1500);await photo('nael');
await p.evaluate(async()=>{await jeu.J.entrer('m_celeste',[0,1.2],0);jeu.jouer(true)});await dodo(1200);console.log('maison, sans porte vers là',await L());await photo('maison')};
