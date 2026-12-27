import * as T from 'three';import {GLTFLoader} from './lib/GLTFLoader.js';
// Lumière commune à tous les dessins : direction du soleil, couleur éclairée, couleur d'ombre, liseré
export const LUM={sol:{value:new T.Vector3(.4,.5,.75)},clair:{value:new T.Color(1,.97,.93)},ombre:{value:new T.Color(.7,.6,.78)},lis:{value:new T.Color(1,.68,.38)},dos:{value:new T.Vector3(.2,.35,-1)},force:{value:.9},trait:{value:1}};
const tl=new T.TextureLoader(),tex=async f=>{const t=await tl.loadAsync(f);t.colorSpace=T.NoColorSpace;t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const VS=(contour)=>`#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
varying vec2 vu;varying vec3 vn,vv,vp;uniform float gros;void main(){vu=uv;
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);vn=n;vp=transformed;vv=cameraPosition-w.xyz;${contour?'float d=length(vv);w.xyz+=n*gros*d*(position.y>9.?0.:.0011);':''}gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform sampler2D f;uniform vec3 teinte,sol,clair,ombre,lis,dos;uniform float oreille,force,seuil,plat,melange,sat;varying vec2 vu;varying vec3 vn,vv,vp;void main(){vec4 t=texture2D(f,vu);if(t.a<seuil||vp.x>oreille)discard;float g=dot(t.rgb,vec3(.3,.59,.11));vec3 c=mix(vec3(g),t.rgb,sat)*teinte;vec3 n=normalize(vn),v=normalize(vv);if(!gl_FrontFacing)n=-n;
float d=dot(n,normalize(sol))+(g-.6)*.12;float l=smoothstep(-.03,.05,d-plat);vec3 k=c*mix(ombre,clair,l);float fr=1.-max(0.,dot(n,v));float b=smoothstep(.62,.72,fr)*smoothstep(-.05,.3,dot(n,normalize(dos))+.32);k=mix(k,c*.35+lis*.8,b*force*(1.-melange));gl_FragColor=vec4(k,melange>.5?t.a:1.);}`;
const FC=`uniform float oreille;varying vec3 vp;uniform sampler2D f;uniform vec3 teinte;uniform float seuil,sat;varying vec2 vu;void main(){vec4 t=texture2D(f,vu);if(t.a<seuil||vp.x>oreille)discard;float g=dot(t.rgb,vec3(.3,.59,.11));vec3 c=mix(vec3(g),t.rgb,sat)*teinte;gl_FragColor=vec4(c*vec3(.42,.3,.36),1.);}`;
export async function modele(nom,o={}){// o : couleurs par pièce {tops:[couleur,saturation]}, cacher : pièces à ne pas montrer
 const g=(await new GLTFLoader().loadAsync(nom+'.glb')).scene,L=[];g.traverse(e=>e.isSkinnedMesh&&L.push(e));const P={};
 const im={};for(const m of L){const n=m.material.name;if(!o.cacher?.includes(n))(im[n]??=tex(`${o.tex?.[n]||nom+'_'+n}.webp`)).catch(()=>{})}// toutes les images d'un coup
 for(const m of L){const n=m.material.name;if(o.cacher?.includes(n)){m.visible=false;continue}const [co,sat]=o.couleurs?.[n]||['#fff',1],fondu=/brow|eyeline|eyelash|highlight/.test(n),t=await im[n],visage=/^face$|eye|mouth|brow/.test(n);const col=new T.Color().setStyle(co,T.LinearSRGBColorSpace);
  const u={oreille:{value:99},f:{value:t},teinte:{value:new T.Vector3(...(co[0]=='#'?[parseInt(co.length>4?co.slice(1,3):co[1]+co[1],16),parseInt(co.length>4?co.slice(3,5):co[2]+co[2],16),parseInt(co.length>4?co.slice(5,7):co[3]+co[3],16)].map(x=>x/255):[1,1,1])).multiplyScalar(o.gain?.[n]||1)},sat:{value:sat},sol:LUM.sol,clair:LUM.clair,ombre:LUM.ombre,lis:LUM.lis,dos:LUM.dos,force:LUM.force,seuil:{value:fondu?.02:.45},plat:{value:n=='face'?-.28:visage?-2:0},melange:{value:fondu?1:0}};
  m.material=new T.ShaderMaterial({uniforms:u,vertexShader:VS(0),fragmentShader:FS,side:/hair|tops|eyeline|eyelash|brow/.test(n)?T.DoubleSide:T.FrontSide,transparent:fondu,depthWrite:!fondu});m.material.name=n;m.frustumCulled=false;m.renderOrder=fondu?(/highlight/.test(n)?4:3):0;if(/eyeiris/.test(n)){m.renderOrder=2}
  if(!visage||n=='face'){const c=new T.SkinnedMesh(m.geometry,new T.ShaderMaterial({uniforms:{...u,gros:LUM.trait},vertexShader:VS(1),fragmentShader:FC,side:T.BackSide}));c.bind(m.skeleton,m.bindMatrix);c.frustumCulled=false;c.morphTargetInfluences=m.morphTargetInfluences;m.parent.add(c)}
  P[n]=m}
 const R=new T.Group();R.add(g);R.updateMatrixWorld(true);const os={};R.traverse(b=>{if(b.name)os[b.name.replace('J_Bip_','').replace('J_Adj_','')]=b});
 const D=L.find(m=>m.material.name=='face')?.morphTargetDictionary,V=L.filter(m=>m.morphTargetInfluences&&m.morphTargetDictionary);
 return {R,os,P,mimique(w){for(const m of V)for(const k in m.morphTargetDictionary)m.morphTargetInfluences[m.morphTargetDictionary[k]]=w[k]||0},noms:Object.keys(D||{})}}
// même rendu dessiné pour un objet fixe
export const encrer=(t,gain=1,rep=[1,1])=>{t.colorSpace=T.NoColorSpace;t.needsUpdate=true;return new T.ShaderMaterial({uniforms:{oreille:{value:99},f:{value:t},teinte:{value:new T.Vector3(1,.95,.93).multiplyScalar(gain)},sat:{value:1.1},sol:LUM.sol,clair:LUM.clair,ombre:LUM.ombre,lis:LUM.lis,dos:LUM.dos,force:{value:.25},seuil:{value:0},plat:{value:0},melange:{value:0}},vertexShader:VS(0).replace('vu=uv;',`vu=uv*vec2(${rep[0].toFixed(2)},${rep[1].toFixed(2)});`),fragmentShader:FS})};
