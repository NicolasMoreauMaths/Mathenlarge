// Photos du jeu pour l'accueil et l'affiche de l'atelier : node atelier/photos.cjs (serveur du site sur 8123)
const {chromium}=require('playwright'),{execSync}=require('child_process');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:720,height:450},deviceScaleFactor:1.5});
await p.goto('http://localhost:8123/mini-golf/?essai');await p.waitForFunction(()=>!document.querySelector('#charge'),null,{timeout:60000});
for(const [n,c,i,g,h,d,y] of [['jardin','6e',8,12,.62,15,.1],['plage','4e',7,4,.62,17,.1],['nuit','3e',2,9,.62,15,.1]]){
await p.evaluate(([c,i,g,h,d])=>{const S=jeu.scene;jeu.P=null;jeu.jeton={};S.focus=null;S.marges={h:0,b:0,g:0,d:0};S.haut=false;S.libre=true;S.installer(creer(c,i,g));S.taille();S.zone=null;const B=S.B,x=(B[0]+B[2])/2,z=-(B[1]+B[3])/2;S.cam.clearViewOffset();S.cible=null;S.cam.up.set(0,1,0);S.vues.regard.set(x,0,z-.6);S.vues.pos.set(x-6,d*h,z+d*.82);S.s.fog.near=40;S.s.fog.far=110;document.body.classList.add('photo');const e=document.createElement('style');e.textContent='#haut,#accueil,#calque{display:none!important}#vue{filter:none!important;transform:none!important}';document.head.append(e)},[c,i,g,h,d]);
await p.waitForTimeout(900);await p.screenshot({path:`/tmp/${n}.png`});execSync(`cwebp -quiet -q 84 /tmp/${n}.png -o ${__dirname}/../images/${n}.webp || convert /tmp/${n}.png -quality 84 ${__dirname}/../images/${n}.webp`)}
await b.close()})()
