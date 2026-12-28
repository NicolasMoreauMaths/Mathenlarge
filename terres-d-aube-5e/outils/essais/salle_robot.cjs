// Le robot de la salle d'essai : ouvre chaque mini-jeu, dit s'il démarre et le photographie.
// node outils/essais/salle_robot.cjs <adresse du jeu> <dossier des photos> [part/total] [tel] [id,id…]
// Ex. : node outils/essais/salle_robot.cjs "http://localhost:8100/terres-d-aube-5e/?depot=http://localhost:8101/5e/" /tmp/photos 0/4
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const [,,url,sortie,part='0/1',...reste]=process.argv,tel=reste.includes('tel'),seuls=reste.find(x=>x!='tel')?.split(',');
const R=path.join(__dirname,'../salle/'),dodo=n=>new Promise(r=>setTimeout(r,n)),[k,n]=part.split('/').map(Number);fs.mkdirSync(sortie,{recursive:true});
(async()=>{let ids=seuls,i=k,coince=0;
for(;;i+=n){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const c=await b.newContext(tel?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:640}}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!m.text().includes('404'))err.push(m.text().slice(0,200))});
  await p.goto(url);await p.waitForSelector('body.pret',{timeout:60000});
  if(!await p.evaluate(()=>!!window.salle)){await p.addStyleTag({path:R+'salle.css'});await p.addScriptTag({path:R+'liste.js'});await p.addScriptTag({path:R+'salle.js'})}
  ids??=await p.evaluate(()=>salle.TOUS.map(t=>t.id));if(i>=ids.length){await b.close();break}
  const id=ids[i];await dodo(150);await p.evaluate(id=>{salle.jouer(id)},id);let e='prepare';for(let q=0;q<160&&e=='prepare';q++){await dodo(400);e=await p.evaluate(()=>salle.erreur||salle.etat)}
  await dodo(3200);await p.evaluate(()=>{const s=document.querySelector('#s_bouton');if(s)s.style.visibility='hidden'});await p.screenshot({path:path.join(sortie,id+'.png')});
  if(e!='joue')coince++;console.log(id,e,err.length?JSON.stringify(err.slice(0,4)):'');await b.close()}
process.exitCode=coince?1:0})();
