// Prépare les modèles 3D : lit les paquets libres, garde ce que ressources.json demande, assemble les maisons
// d'après contenu/maisons.json, réduit les images et compresse. Rien n'est dessiné ici.
// Usage : node outils/importer.mjs <dossier des paquets>
import fs from 'fs';import path from 'path';import sharp from 'sharp';
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {mergeDocuments,flatten,join,dedup,prune,weld,textureCompress,meshopt,resample,unpartition,simplifyPrimitive} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
const ici=path.dirname(path.dirname(new URL(import.meta.url).pathname)),SRC=process.argv[2],quoi=process.argv[3]||'tout';
const lire=f=>JSON.parse(fs.readFileSync(f)),R=lire(ici+'/outils/ressources.json');
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const rad=d=>d*Math.PI/360,quat=y=>[0,Math.sin(rad(y)),0,Math.cos(rad(y))];
// Images : on ne garde que la couleur ; la lumière du jeu fait le reste, et ça tourne sur une tablette.
let belle=false; // true : on garde aussi relief et brillance (ordinateurs)
function couleurSeule(doc){if(belle)return;for(const m of doc.getRoot().listMaterials()){m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(.85)}}
// Feuillage : une feuille sur n, un peu plus grande.
function allegerFeuilles(doc,part){for(const me of doc.getRoot().listMeshes())for(const p of me.listPrimitives()){const nom=p.getMaterial()?.getName()||'';const herbe=/^Grass/.test(nom);if(!/Leaves/.test(nom)&&!herbe)continue;const mini=herbe?3:20;if(herbe)part=R.decor.nature.herbe;
  const ix=p.getIndices(),I=Array.from(ix.getArray()),pos=p.getAttribute('POSITION');const n=pos.getCount(),par=Int32Array.from({length:n},(_,i)=>i);const cle={};
  const r=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i};
  for(let i=0;i<n;i++){const k=pos.getElement(i,[]).map(v=>v.toFixed(3)).join();if(k in cle)par[r(i)]=r(cle[k]);else cle[k]=i}
  for(let i=0;i<I.length;i+=3){par[r(I[i])]=r(I[i+1]);par[r(I[i+1])]=r(I[i+2])}
  const g={};for(let i=0;i<I.length;i+=3)(g[r(I[i])]??=[]).push(I[i],I[i+1],I[i+2]);
  const L=Object.values(g);let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647;const out=[],f=1/Math.sqrt(part)*.96;
  for(const t of L){if(L.length>mini&&al()>part)continue;const v=[...new Set(t)];if(L.length>mini&&!herbe){const c=[0,0,0];for(const i of v)pos.getElement(i,[]).forEach((x,k)=>c[k]+=x/v.length);for(const i of v)pos.setElement(i,pos.getElement(i,[]).map((x,k)=>c[k]+(x-c[k])*f))}out.push(...t)}
  ix.setArray(new Uint32Array(out));
  // Lumière douce : les normales partent du centre du feuillage, comme s'il était rond.
  const nm=p.getAttribute('NORMAL'),lo=pos.getMin([]),hi=pos.getMax([]),c=[(lo[0]+hi[0])/2,lo[1]*.75+hi[1]*.25,(lo[2]+hi[2])/2];
  for(let i=0;i<n;i++){const v=pos.getElement(i,[]).map((x,k)=>x-c[k]),l=Math.hypot(...v)||1;nm.setElement(i,v.map(x=>x/l))}}}
// Recolle les sommets superposés : sans coutures, un tronc se simplifie vraiment.
function ressouder(p){const P=p.getAttribute('POSITION'),ix=p.getIndices(),c={},garde=[];const I=Uint32Array.from(ix.getArray(),i=>{const k=P.getElement(i,[]).map(v=>v.toFixed(3)).join();if(!(k in c)){c[k]=garde.length;garde.push(i)}return c[k]});
  for(const n of p.listSemantics()){const a=p.getAttribute(n),b=a.clone(),t=a.getElementSize(),A=a.getArray(),B=new A.constructor(garde.length*t);garde.forEach((g,k)=>{for(let e=0;e<t;e++)B[k*t+e]=A[g*t+e]});p.setAttribute(n,b.setArray(B))}p.setIndices(ix.clone().setArray(I))}
async function charger(dossier,nom,loin){const d=await io.read(`${SRC}/${dossier}/${nom}.gltf`);couleurSeule(d);
  await d.transform(weld());if(loin)for(const me of d.getRoot().listMeshes())for(const p of me.listPrimitives())if(/Bark/.test(p.getMaterial()?.getName()||''))ressouder(p);
  for(const me of d.getRoot().listMeshes())for(const p of me.listPrimitives())if(!/Leaves|Grass|Leaf|Flower/.test(p.getMaterial()?.getName()||'')&&p.getIndices().getCount()>(loin?150:900))simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:loin?R.decor.nature.loin.bois:.35,error:loin?.05:/^RockPath/.test(nom)?.03:.006});
  return d}
// Ajoute un groupe de pièces au document, fondu en un seul objet par matière.
async function ajouter(cible,nom,pieces,loin){const d=new Document();d.createBuffer();const sc=d.createScene(nom),rac=d.createNode(nom);sc.addChild(rac);const vus={};
  for(const [src,n,x,y,z,r] of pieces){if(!vus[n]){const s=await charger(src,n,loin);if(R.decor.nature.modeles.includes(n))allegerFeuilles(s,loin?R.decor.nature.loin.feuillage:R.decor.nature.feuillage);const m=mergeDocuments(d,s);const o=m.get(s.getRoot().listScenes()[0]);vus[n]=o.listChildren();o.dispose()}
    const w=d.createNode().setTranslation([x,y,z]).setRotation(quat(r));for(const k of vus[n])w.addChild(copie(d,k));rac.addChild(w)}
  for(const a of d.getRoot().listAnimations())a.dispose();for(const s of d.getRoot().listSkins())s.dispose();
  await d.transform(dedup(),flatten(),join({keepNamed:false}),prune());
  const s=d.getRoot().listScenes()[0],t=d.createNode(nom);for(const k of s.listChildren()){if(k!==t){t.addChild(k)}}s.addChild(t);
  const m=mergeDocuments(cible,d),sc2=m.get(s);const but=cible.getRoot().listScenes()[0];for(const k of sc2.listChildren())but.addChild(k);if(sc2!==but)sc2.dispose()}
function copie(d,n){const c=d.createNode().setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale());if(n.getMesh())c.setMesh(n.getMesh());for(const k of n.listChildren())c.addChild(copie(d,k));return c}
function plan(m){const P=[],V='village/glTF',E=m.etages,L=E[0].avant.length*2,l=E[0].gauche.length*2;
  E.forEach((e,i)=>{const y=i*3.0,rond=e.mur=='UnevenBrick'?'Round':'Round';
    const mur=(s,cx,cz,r)=>[...s].forEach((c,k)=>{const u=(k-(s.length-1)/2)*2,a=r*Math.PI/180,x=cx+Math.cos(a)*u,z=cz-Math.sin(a)*u,B=`Wall_${e.mur}_`;const q=(n,dx=0,dy=0,dz=0)=>P.push([V,n,x+Math.cos(a)*dx+Math.sin(a)*dz,y+dy,z-Math.sin(a)*dx+Math.cos(a)*dz,r]);
      if(c=='p'){q(B+'Door_Round');q('DoorFrame_Round_WoodDark');q('Door_1_Round',-.51)}
      else if(c=='F'){q(B+'Window_Wide_Round');q('Window_Wide_Round1');q('WindowShutters_Wide_Round_Open')}
      else if(c=='f'){q(B+'Window_Thin_Round');q('Window_Thin_Round1')}
      else if(c=='d'||c=='b')q(e.mur=='Plaster'?B+(c=='d'?'Straight_L':'Straight_R'):B+'Straight');
      else q(B+(e.mur=='Plaster'?'Straight_Base':'Straight'))});
    mur(e.avant,0,l/2,0);mur(e.arriere,0,-l/2,180);mur(e.droite,L/2,0,90);mur(e.gauche,-L/2,0,-90);
    for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])P.push([V,'Corner_Exterior_Wood',sx*L/2,y,sz*l/2,0])});
  const h=E.length*3;P.push([V,m.toit,0,h,0,0]);if(m.pignon){P.push([V,m.pignon,0,h,l/2,0],[V,m.pignon,0,h,-l/2,180])}
  for(const[n,x,y,z,r]of m.plus||[])P.push([/^(Prop|Roof|Wall|Floor|Balcony|Window|Corner|Stairs|Overhang)/.test(n)?V:'props/Exports/glTF',n,x,y,z,r]);return P}
// Textures de sol : la couleur, et le relief calculé depuis la carte de hauteur.
async function sols(){const t=1024;for(const[n,s]of Object.entries(R.sols)){await sharp(`${SRC}/${s.couleur}`).removeAlpha().resize(t,t).webp({quality:84}).toFile(`${ici}/images/sols/${n}.webp`);
  if(s.relief_peint){await sharp(`${SRC}/${s.relief_peint}`).removeAlpha().resize(t,t).webp({quality:88}).toFile(`${ici}/images/sols/${n}_relief.webp`);continue}
  const h=await sharp(`${SRC}/${s.hauteur}`).removeAlpha().greyscale().resize(t,t).blur(s.flou||.8).raw().toBuffer(),o=Buffer.alloc(t*t*3),a=(x,y)=>h[((y+t)%t)*t+(x+t)%t]/255;
  for(let y=0;y<t;y++)for(let x=0;x<t;x++){const u=(a(x-1,y)-a(x+1,y))*s.relief,v=(a(x,y+1)-a(x,y-1))*s.relief,l=Math.hypot(u,v,1),i=(y*t+x)*3;o[i]=127.5+127.5*u/l;o[i+1]=127.5+127.5*v/l;o[i+2]=127.5+127.5/l}
  await sharp(o,{raw:{width:t,height:t,channels:3}}).webp({quality:88}).toFile(`${ici}/images/sols/${n}_relief.webp`)}}
const compresser=t=>textureCompress({encoder:sharp,targetFormat:'webp',resize:[t,t],quality:82});
async function decor(){const d=new Document();d.createBuffer();d.createScene('decor');
  for(const g of Object.values(R.decor))for(const n of g.modeles)await ajouter(d,n,[[g.dossier,n,0,0,0,0]]);
  // Version très allégée des arbres, pour ceux qu'on voit de loin.
  for(const n of R.decor.nature.loin.modeles)await ajouter(d,n+'_loin',[[R.decor.nature.dossier,n,0,0,0,0]],true);
  const M=lire(ici+'/contenu/maisons.json');for(const[n,m]of Object.entries(M))if(m.etages)await ajouter(d,n,plan(m));
  await d.transform(dedup(),prune(),unpartition(),compresser(belle?1024:512),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(ici+(belle?'/modeles/decor_belle.glb':'/modeles/decor.glb'),d);let t=0;for(const n of d.getRoot().listScenes()[0].listChildren()){let k=0;n.traverse(x=>x.getMesh()?.listPrimitives().forEach(p=>k+=p.getIndices().getCount()/3));process.stdout.write(n.getName()+':'+k+' ')}
  console.log('\ndecor',fs.statSync(ici+(belle?'/modeles/decor_belle.glb':'/modeles/decor.glb')).size,d.getRoot().listMaterials().length+' matières',d.getRoot().listTextures().length+' images')}
async function familiers(){for(const[n,s]of Object.entries(R.familiers.modeles)){const d=await io.read(`${SRC}/${R.familiers.dossier}/${s}.glb`);
  await d.transform(resample(),dedup(),prune(),weld(),compresser(512),meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(`${ici}/modeles/${n}.glb`,d);console.log(n,fs.statSync(`${ici}/modeles/${n}.glb`).size)}}
// Humains : les cinq personnages KayKit partagent le même squelette ; on les range démontés dans un seul fichier.
async function humains(){const H=R.humains;let base;
  for(const s of H.sources){const d=await io.read(`${SRC}/${H.dossier}/${s}.glb`);
    for(const n of d.getRoot().listNodes())if(n.getMesh()&&!n.getSkin()&&!H.objets.includes(n.getName()))n.dispose();
    for(const a of d.getRoot().listAnimations())if(base||!H.gestes.includes(a.getName())){a.listSamplers().forEach(x=>x.dispose());a.listChannels().forEach(x=>x.dispose());a.dispose()}
    if(!base){base=d;continue}
    const os={};base.getRoot().listScenes()[0].traverse(n=>os[n.getName()]=n);
    const m=mergeDocuments(base,d),sc=m.get(d.getRoot().listScenes()[0]);const rig=base.getRoot().listScenes()[0].listChildren()[0];
    for(const n0 of d.getRoot().listNodes()){const n=m.get(n0);if(!n.getMesh())continue;const nom=n.getName();if(os[nom]){n.dispose();continue}
      const p=n0.getParentNode();if(n.getSkin()){rig.addChild(n);for(const j of n.getSkin().listJoints()){const k=os[j.getName()];if(k!==j)n.getSkin().swap(j,k)}n.getSkin().setSkeleton(null)}else os[p.getName()].addChild(n)}
    sc.dispose();const vus=new Set();base.getRoot().listScenes()[0].traverse(n=>vus.add(n));for(const n of base.getRoot().listNodes())if(!vus.has(n))n.dispose()}
  couleurSeule(base);await base.transform(resample(),dedup(),prune(),unpartition(),weld(),compresser(256),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(ici+'/modeles/humains.glb',base);console.log('humains',fs.statSync(ici+'/modeles/humains.glb').size,base.getRoot().listNodes().filter(n=>n.getMesh()).map(n=>n.getName()).join(' '),base.getRoot().listSkins().length)}
if(quoi=='tout'||quoi=='decor')await decor();if(quoi=='tout'||quoi=='belle'){belle=true;await decor();belle=false}if(quoi=='tout'||quoi=='sols')await sols();if(quoi=='tout'||quoi=='familiers')await familiers();if(quoi=='tout'||quoi=='humains')await humains();
