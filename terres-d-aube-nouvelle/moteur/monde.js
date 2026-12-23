// Le monde : lit contenu/monde.json et dresse terrain, mer, ciel, maisons et végétation avec les modèles importés.
import * as T from '../lib/bibliotheques.js';
const {clamp,lerp,smoothstep,degToRad}=T.MathUtils;
export function hasard(g){let s=g;return()=>(s=(s*16807)%2147483647)/2147483647}
const temps={value:0},heros={value:new T.Vector3()},efface={value:0};
export const partage={temps,heros,efface};
// Le feuillage et les murs placés entre la caméra et le personnage deviennent transparents ; l'herbe ondule.
function habiller(m,{souple=0,feuille=false,efface_=true,sol=false}={}){m.onBeforeCompile=s=>{s.uniforms.uT=temps;s.uniforms.uH=heros;s.uniforms.uE=efface;
  s.vertexShader='uniform float uT;varying vec4 vEcran;uniform vec3 uH;varying vec4 vHeros;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;
   #endif
   ${souple?`vec4 wp=modelMatrix*mvPosition;float amp=${souple.toFixed(3)}*max(0.,position.y);float ph=uT*1.7+wp.x*.35+wp.z*.27;
   mvPosition.x+=(sin(ph)+.4*sin(ph*2.7+wp.z))*amp;mvPosition.z+=cos(ph*.8+1.)*amp*.6;
   ${souple>.09?'vec2 ec=wp.xz-uH.xz;float dd=length(ec);mvPosition.xz+=(ec/max(dd,.05))*max(0.,.9-dd)*.5*step(.05,position.y);':''}`:''}
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;vEcran=mvPosition;vHeros=viewMatrix*vec4(uH+vec3(0.,.9,0.),1.);`);
  s.fragmentShader='uniform float uE;varying vec4 vEcran;varying vec4 vHeros;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',efface_?`#include <clipping_planes_fragment>
   {float t=vEcran.z/vHeros.z;if(uE>.5&&t<.93){float d=length(vEcran.xy-vHeros.xy*t)/max(t,.2);float a=smoothstep(.75,1.7,d)+smoothstep(.86,.93,t);
    vec2 g=mod(gl_FragCoord.xy,4.);float b=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(a<.98&&b>a*.93+.03)discard;}}`:'#include <clipping_planes_fragment>');
  if(sol){s.vertexShader='varying float vHt;varying vec3 vSol;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHt=position.y;\n#ifdef USE_INSTANCING_COLOR\nvSol=instanceColor;\n#endif').replace('#include <color_vertex>','vColor=vec4(1.);');
    s.fragmentShader='varying float vHt;varying vec3 vSol;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(vSol,vSol*1.35+vec3(.05,.07,.0),smoothstep(.1,1.,vHt));')}
  if(feuille)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',sol?'vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;':'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
  m.customProgramCacheKey=()=>[souple,feuille,efface_,sol].join();return m}
let decodeur;
export async function charger(url,surProgres){decodeur??=await T.MeshoptDecoder.ready.then(()=>T.MeshoptDecoder,()=>T.MeshoptSecours);
  // Les images passent par de simples balises : certains sites et postes interdisent les autres façons.
  const L=new T.GLTFLoader().setMeshoptDecoder(decodeur).register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'images_simples'}});return L.loadAsync(url,surProgres)}
function distSegments(x,z,P){let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);m=Math.min(m,Math.hypot(x-a-t*u,z-b-t*v))}return m}
const courbe=P=>P.length<3?P:new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal').getPoints(P.length*7).map(v=>[v.x,v.z]);

export class Monde{
  constructor(D,A,plans,gltf,belle){this.D=D;this.plans=plans;this.A=A;this.belle=belle;this.scene=new T.Scene();this.murs=[];this.lampes=[];this.morceaux=[];
    this.bruit=new T.ImprovedNoise();this.chemins=D.chemins.map(c=>({...c,courbe:courbe(c.points)}));this.modeles={};
    this.matieres={};gltf.scene.children.slice().forEach(o=>this.modeles[o.name]=o);gltf.scene.updateMatrixWorld(true);
    this.terrain();this.mer();this.ciel();this.lumieres();this.maisons();this.objets();this.plantes();this.ambiance={...this.lireAmb('nuit')};this.appliquer()}
  // --- relief ---
  cote(z){const c=this.D.cote;return c.x+c.vagues.reduce((s,[a,l])=>s+a*Math.sin(z/l),0)}
  hauteur(x,z){const R=this.D.relief;let h=R.base+this.bruit.noise(x*.05,z*.05,3)*1.1+this.bruit.noise(x*.13,z*.13,8)*.28;
    for(const[a,b,r,k]of R.bosses){const d=((x-a)**2+(z-b)**2)/(r*r);h+=k*Math.exp(-d*2.2)}
    for(const[a,b,r,f,k]of R.plateaux){const d=Math.hypot(x-a,z-b);h=lerp(h,k,1-smoothstep(d,r,r+f))}
    const m=x-this.cote(z);const s=smoothstep(m,-this.D.cote.pente,this.D.cote.pente*.55);return lerp(h,-3.2,s)}
  distChemin(x,z,sansPlace){let m=1e9;for(const c of this.chemins)m=Math.min(m,distSegments(x,z,c.courbe)-c.largeur);return m}
  marchable(x,z){const p=this.D.ponton;if(x>p.de[0]-1&&x<p.a[0]&&Math.abs(z-p.de[1])<1.0)return true;if(this.hauteur(x,z)<.35)return false;
    if(distSegments(x,z,this.chemins[0].courbe)<this.D.marchable.route)return true;return this.D.marchable.disques.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)}
  sol(x,z){const p=this.D.ponton;if(x>p.de[0]&&x<p.a[0]+.6&&Math.abs(z-p.de[1])<1.15)return Math.max(p.hauteur,this.hauteur(x,z));return this.hauteur(x,z)}
  terrain(){const L=this.D.limites,C=this.D.sol,l=L.est-L.ouest,p=L.sud-L.nord,g=new T.PlaneGeometry(l,p,Math.round(l/1.1),Math.round(p/1.1)).rotateX(-Math.PI/2).translate((L.est+L.ouest)/2,0,(L.nord+L.sud)/2);
    const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,this.hauteur(P.getX(i),P.getZ(i)));g.computeVertexNormals();
    // Carte des sols : rouge = chemin, vert = sous-bois, bleu = sable
    const e=6,W=Math.round(l*e),H=Math.round(p*e),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);x.lineCap=x.lineJoin='round';x.globalCompositeOperation='lighter';
    const X=v=>(v-L.ouest)*e,Z=v=>(v-L.nord)*e;for(const[k,o]of[[2.0,'22'],[1.35,'55'],[.8,'ff']])for(const c of this.chemins){x.strokeStyle='#'+o+'0000';x.lineWidth=c.largeur*2*k*e;x.beginPath();c.courbe.forEach(([a,b],i)=>i?x.lineTo(X(a),Z(b)):x.moveTo(X(a),Z(b)));x.stroke()}
    // Vert : là où la place est pavée
    if(this.belle){x.filter='blur(5px)';for(const c of this.chemins)if(c.pave){x.strokeStyle=`rgb(0,${255*c.pave|0},0)`;x.lineWidth=c.largeur*1.75*e;x.beginPath();c.courbe.forEach(([a,b],i)=>i?x.lineTo(X(a),Z(b)):x.moveTo(X(a),Z(b)));x.stroke()}x.filter='none'}
    const t=new T.CanvasTexture(cv);t.flipY=false;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=T.LinearFilter;
    const m=new T.MeshLambertMaterial({color:'#fff'});const co=k=>({value:new T.Color(k)});const sols={};if(this.belle)for(const n of['terre','herbe','pave'])for(const k of['','_relief']){const x=sols['s_'+n+k]={value:new T.TextureLoader().load(`images/sols/${n}${k}.webp`)};x.value.wrapS=x.value.wrapT=T.RepeatWrapping;x.value.anisotropy=8;if(!k)x.value.colorSpace=T.SRGBColorSpace}
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,sols,{uEc:{value:new T.Vector3(1/C.echelles.terre,1/C.echelles.herbe,1/C.echelles.pave)}},{uM:{value:t},uL:{value:new T.Vector4(L.ouest,L.nord,l,p)},h1:co(C.herbe[0]),h2:co(C.herbe[1]),h3:co(C.sous_bois),c1:co(C.chemin[0]),c2:co(C.chemin[1]),sa:co(C.sable),ro:co(C.roche)});
      s.vertexShader='varying vec3 vP;varying vec3 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN=normal;');
      s.fragmentShader=`varying vec3 vP;varying vec3 vN;uniform sampler2D uM;uniform vec4 uL;uniform vec3 h1,h2,h3,c1,c2,sa,ro;
       float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
       float fb(vec2 p){return no(p)*.55+no(p*2.3)*.3+no(p*5.1)*.15;}\n`+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 q=vP.xz;float n=fb(q*.35),n2=fb(q*1.7+9.),n3=no(q*7.);float r=texture2D(uM,(q-uL.xy)/uL.zw).r;
       vec3 c=mix(h1,h2,smoothstep(.3,.7,n));c=mix(c,h3,smoothstep(.45,.75,fb(q*.12+4.))*.75);c*=.9+.2*n2;
       c=mix(c,ro*(.75+.5*n2),smoothstep(.80,.66,vN.y+.08*n));
       c=mix(c,sa*(.92+.14*n2),smoothstep(1.55,1.0,vP.y+.5*n));
       float ch=smoothstep(.34,.52,r+(n2-.5)*.42);vec3 cc=mix(c1,c2,smoothstep(.3,.7,n2))*(.9+.16*n3);float ga=smoothstep(.80,.86,no(q*3.1+3.));cc=mix(cc,cc*.8,ga*.6);
       ${this.belle?`
       // Belle version : vraies textures, dont la teinte moyenne est ramenée aux couleurs de contenu/monde.json.
       vec2 u1=q*uEc.x,u2=q*uEc.y,u3=q*uEc.z;vec2 u1b=mat2(.8,.6,-.6,.8)*q*uEc.x*.37,u2b=mat2(.6,.8,-.8,.6)*q*uEc.y*.31;float mel=smoothstep(.35,.65,fb(q*.21+2.));
       vec3 tT=texture2D(s_terre,u1).rgb/textureLod(s_terre,u1,10.).rgb*mix(vec3(1.),texture2D(s_terre,u1b).rgb/textureLod(s_terre,u1b,10.).rgb,.6);
       vec3 tH=mix(texture2D(s_herbe,u2).rgb,texture2D(s_herbe,u2b).rgb,mel*.6)/textureLod(s_herbe,u2,10.).rgb;
       vec3 tP=texture2D(s_pave,u3).rgb;float lP=dot(tP,vec3(.33))/dot(textureLod(s_pave,u3,10.).rgb,vec3(.33));
       float bord=dot(tT,vec3(.333))-1.;ch=smoothstep(.40,.50,r+(n2-.5)*.42-bord*.22+(dot(tH,vec3(.333))-1.)*.25);
       c*=mix(vec3(1.),tH*tH,.85);cc=mix(c1,c2,smoothstep(.3,.7,n2))*mix(vec3(1.),max(tT,vec3(.45)),.7);
       float mP=texture2D(uM,(q-uL.xy)/uL.zw).g;float lF=dot(texture2D(s_pave,u3,4.).rgb,vec3(.33))/dot(textureLod(s_pave,u3,10.).rgb,vec3(.33));float pv=smoothstep(.02,.2,mP)*smoothstep(.40,.56,mP+(n-.5)*.45+(lF-1.)*1.1);
       cc=mix(cc,tP*(1.45+.35*n2),pv);
       vec2 rT=texture2D(s_terre_relief,u1).xy*2.-1.,rH=texture2D(s_herbe_relief,u2).xy*2.-1.,rP=texture2D(s_pave_relief,u3).xy*2.-1.;vec2 relief=mix(rH*.8,mix(rT*.7,rP*1.5,pv),ch);`:''}
       c=mix(c,c*.72,smoothstep(.12,.4,r)*(1.-ch));c=mix(c,cc,ch);diffuseColor.rgb=c;`);
      if(this.belle)s.fragmentShader='uniform sampler2D s_terre,s_herbe,s_pave,s_terre_relief,s_herbe_relief,s_pave_relief;uniform vec3 uEc;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(relief.x,0.,relief.y,0.)).xyz);')};
    const o=new T.Mesh(g,m);o.receiveShadow=true;this.scene.add(o);this.solMesh=o}
  mer(){const g=new T.PlaneGeometry(520,520,1,1).rotateX(-Math.PI/2);const u=this.uMer={uT:temps,c1:{value:new T.Color()},c2:{value:new T.Color()},lu:{value:new T.Color()},fL:{value:0},fogC:{value:new T.Color()},cam:{value:new T.Vector3()},uX:{value:new T.Vector4(this.D.cote.x,0,0,0)}};
    const v=this.D.cote.vagues;const m=new T.ShaderMaterial({uniforms:u,transparent:true,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w;uniform float uT,fL;uniform vec3 c1,c2,lu,fogC;uniform vec4 uX;
      float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;float a=no(p*.45+vec2(uT*.35,uT*.12)),b=no(p*1.3-vec2(uT*.5,-uT*.3)),c=no(p*.12+uT*.05);float lod=exp(-D*.018);
       vec3 N=normalize(vec3((a-.5)*.5*lod+(b-.5)*.35*lod,1.,(b-.5)*.5*lod+(a-.5)*.2*lod));float f=pow(1.-max(dot(N,V),0.),3.);vec3 col=mix(c1,c2,clamp(f*1.1+.12*c,0.,1.));
       vec3 Rr=reflect(-V,N);float g=pow(max(dot(normalize(Rr*vec3(1.,.35,1.)),vec3(1.,0.,0.)),0.),18.);col+=lu*g*fL*.42;float az=abs(V.z)/max(length(V.xz),.01);float bande=exp(-az*az*60.)*step(V.x,0.);col+=lu*bande*fL*(.35+1.7*smoothstep(.52,.8,no(vec2(p.x*.35-uT*.6,p.y*1.7))));
       float cote=uX.x+${v.map(([a,l])=>`${a.toFixed(1)}*sin(w.z/${l.toFixed(1)})`).join('+')};float d=w.x-cote+.6;float ec=smoothstep(.62,.7,sin(d*1.5-uT*.9+a*3.)*.5+.5)*smoothstep(6.,.5,d)*smoothstep(-3.,-.5,d)*step(.35,b+.2);
       col=mix(col,col*1.25+vec3(.16,.2,.24),ec*.8);float br=smoothstep(60.,240.,D);col=mix(col,fogC,br*.28);gl_FragColor=vec4(col,mix(.72,.98,smoothstep(-2.,7.,d)));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`});const o=new T.Mesh(g,m);o.position.set(230,.25,-45);this.scene.add(o)}
  ciel(){const u=this.uCiel={ze:{value:new T.Color()},ho:{value:new T.Color()},lu:{value:new T.Color()},fL:{value:0},so:{value:new T.Vector3(1,0,0)},et:{value:0},nu:{value:new T.Color()},uT:temps};
    const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 ze,ho,lu,so,nu;uniform float fL,et,uT;
      float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*no(p);p=p*2.1+7.;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(ho,ze,pow(clamp(h*1.5,0.,1.),.55));float a=max(dot(normalize(vec3(v.x,0.,v.z)+1e-4),normalize(vec3(so.x,0.,so.z))),0.);
       c+=lu*fL*pow(a,3.)*exp(-h*7.)*.75;float s=dot(v,normalize(so));c+=lu*fL*pow(max(s,0.),60.)*.55;c+=vec3(1.,.93,.75)*smoothstep(.9988,.9993,s)*3.*step(.0,so.y);
       if(v.y>.02){vec2 p=v.xz/(v.y+.14)*1.15;float n=fb(p*vec2(.9,1.5)+uT*.006);float k=smoothstep(.52,.78,n)*smoothstep(.02,.16,v.y)*smoothstep(1.,.45,v.y);vec3 cn=mix(nu,lu*1.1,pow(a,3.)*exp(-h*2.6)*min(fL,1.)*.8);c=mix(c,cn,k*.72);
        vec2 q=v.xz/(1.+v.y)*70.;vec2 i=floor(q);float r=ha(i);vec2 o=vec2(ha(i+3.),ha(i+7.))*.7+.15;float e=smoothstep(.11*r,.0,length(fract(q)-o))*step(.86,r);c+=vec3(.9,.95,1.)*e*et*smoothstep(.05,.3,v.y)*(1.-k)*(.7+.3*sin(uT*2.+r*90.));}
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`});this.dome=new T.Mesh(new T.SphereGeometry(400,32,20),m);this.dome.frustumCulled=false;this.dome.renderOrder=-1;this.scene.add(this.dome);this.scene.fog=new T.Fog('#304a80',20,120)}
  lumieres(){this.hemi=new T.HemisphereLight();this.scene.add(this.hemi);const s=this.soleil=new T.DirectionalLight();s.castShadow=true;const k=this.belle?4096:1024;s.shadow.mapSize.set(k,k);const c=s.shadow.camera,r=this.belle?26:20;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=120;s.shadow.bias=-.0006;s.shadow.normalBias=.05;s.shadow.radius=3;this.scene.add(s,s.target);
    this.points=[];for(let i=0;i<(this.belle?5:3);i++){const p=new T.PointLight('#ffb35c',0,11,1.6);this.scene.add(p);this.points.push(p)}
    // Belle version : la lanterne la plus proche porte de vraies ombres.
    if(this.belle){const p=this.points[0];p.castShadow=true;p.shadow.mapSize.set(1024,1024);p.shadow.camera.near=.55;p.shadow.camera.far=11;p.shadow.bias=-.004;p.shadow.normalBias=.04;p.shadow.radius=4}
    this.lanterne=new T.PointLight('#ffc078',0,9,1.5);this.scene.add(this.lanterne)}
  // --- modèles ---
  matiere(m,nom){const k=m.name+nom;if(this.matieres[k])return this.matieres[k];const herbe=/^Grass/.test(m.name),feuille=/Leaves|Flower/.test(m.name),vitre=/WindowGlass/.test(m.name);
    const riche=this.belle&&!herbe&&!feuille&&!vitre;const n=new(riche?T.MeshStandardMaterial:T.MeshLambertMaterial)({map:m.map,color:m.color,vertexColors:m.vertexColors,side:m.side,alphaTest:(m.alphaTest||m.transparent||/Vine/.test(m.name))?.42:0,name:m.name});
    if(riche)for(const k of['normalMap','roughnessMap','metalnessMap','aoMap','roughness','metalness'])n[k]=m[k];if(n.map){n.map.anisotropy=this.belle?8:1}if(vitre){n.map=null;n.color.set('#26365c');n.emissive.set('#ffb04e');this.vitres=n}
    if(/^Candle|Flame/i.test(m.name))n.emissive.set('#442200');
    habiller(n,{souple:herbe?(/Tall/.test(nom)?.10:.12):feuille?(/Flower|Clover|Plant|Fern/.test(nom)?.05:.012):0,feuille:feuille||herbe,sol:herbe});if(herbe){n.map=null;n.vertexColors=false}if(/Bark/.test(m.name))n.color.setScalar(1.5);return this.matieres[k]=n}
  poser(nom,L,{ombre=true,recoit=true,portee=0,depuis=-1e9,bloc=26}={}){
    // De loin, un arbre utilise sa version allégée.
    if(this.modeles[nom+'_loin']){const lim=this.belle?26:9;this.poser(nom+'_loin',L,{ombre,recoit,portee,depuis:lim,bloc:13});portee=lim;bloc=13}
    const mod=this.modeles[nom];if(!mod){console.warn('modèle absent',nom);return}if(!L.length)return;const B={};for(const p of L)(B[Math.floor(p[0]/bloc)+','+Math.floor(p[1]/bloc)]??=[]).push(p);
    const M=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),parts=[];mod.traverse(o=>{if(o.isMesh)parts.push(o)});
    for(const G of Object.values(B))for(const o of parts){const mat=this.matiere(o.material,nom),im=new T.InstancedMesh(o.geometry,mat,G.length);
      G.forEach(([x,z,r,s,y,c],i)=>{M.compose(new T.Vector3(x,y??this.sol(x,z),z),q.setFromAxisAngle(Y,degToRad(r||0)),new T.Vector3(s,s,s)).multiply(o.matrixWorld);im.setMatrixAt(i,M);if(c)im.setColorAt(i,c)});
      im.castShadow=ombre;im.receiveShadow=recoit;im.computeBoundingSphere();this.scene.add(im);if(portee)this.morceaux.push({im,portee,depuis,c:im.boundingSphere.center,r:im.boundingSphere.radius})}}
  maisons(){for(const m of this.D.maisons){const[x,z]=m.ou;this.poser(m.modele,[[x,z,m.tourne,1,this.hauteur(x,z)-.12]]);const o=this.modeles[m.modele],b=new T.Box3().setFromObject(o),a=degToRad(m.tourne);
      const E=this.plans[m.modele].etages[0],l=E.avant.length+.25,p=E.gauche.length+.25;this.murs.push({x,z,a,l,p,h:this.hauteur(x,z)+b.max.y});
      for(const q of this.plans[m.modele].plus||[])if(q[0]=='Lantern_Wall'){const u=q[1],v=q[3]+.75;this.lampes.push(new T.Vector3(x+Math.cos(a)*u+Math.sin(a)*v,this.hauteur(x,z)+q[2]+.15,z-Math.sin(a)*u+Math.cos(a)*v))}}}
  objets(){const G={};for(const[n,x,z,r,s,ray,dy]of this.D.objets){(G[n]??=[]).push([x,z,r,s,this.sol(x,z)+(dy||0)-.02]);if(ray)this.murs.push({x,z,r:ray})}
    const cl=[];for(const[[a,b],[c,d]]of this.D.cloture){const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/2)),ang=Math.atan2(-(d-b),c-a)*180/Math.PI;for(let i=0;i<n;i++){const t=(i+.5)/n;const x=lerp(a,c,t),z=lerp(b,d,t);cl.push([x,z,ang,1,this.hauteur(x,z)-.05]);this.murs.push({x,z,a:ang*Math.PI/180,l:1.05,p:.12})}}(G.Prop_WoodenFence_Single??=[]).push(...cl);
    const p=this.D.ponton,pl=[],sp=[];for(let x=p.de[0]+1;x<=p.a[0];x+=2){pl.push([x,p.de[1],0,1,p.hauteur]);for(const z of[-1,1])sp.push([x,p.de[1]+z*.95,0,1,p.hauteur-2.75])}G.Floor_WoodDark=pl;G.Corner_Exterior_Wood=sp;
    // Lanternes : la lanterne murale du kit est suspendue à une poutre d'angle.
    const lt=[];for(const[x,z]of this.D.lanternes){const h=this.sol(x,z);sp.push([x,z,0,.85,h-.1]);lt.push([x,z+.1,0,.75,h+1.35]);this.lampes.push(new T.Vector3(x,h+1.5,z+.72));this.murs.push({x,z,r:.22})}
    (G.Lantern_Wall??=[]).push(...lt);for(const[n,L]of Object.entries(G))this.poser(n,L)}
  plantes(){const V=this.D.vegetation,al=hasard(V.graine),L=this.D.limites,occ=[];const place=(x,z,e)=>!occ.some(o=>(o[0]-x)**2+(o[1]-z)**2<Math.max(e,o[2])**2);
    const hh=this.D.herbes_hautes,dansHaute=(x,z,m=0)=>hh.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+m);
    const libre=(x,z,m)=>!this.murs.some(w=>w.r?Math.hypot(x-w.x,z-w.z)<w.r+m:Math.hypot(x-w.x,z-w.z)<Math.max(w.l,w.p)+m*1.3);
    const semer=(v,{proche,portee,ombre=true,bloc})=>{const G={};let n=0,k=0;while(n<v.nombre&&k++<v.nombre*40){const x=lerp(L.ouest+3,58,al()),z=lerp(L.nord+4,L.sud-3,al());if(v.nord!==undefined&&z>v.nord&&al()<.93)continue;const h=this.hauteur(x,z);if(h<1.7||x>this.cote(z)-3)continue;const d=this.distChemin(x,z);if(d<v.ecart_chemin||dansHaute(x,z,v.rayon?.8:0))continue;if(proche&&d>proche)continue;
        if(v.rayon&&V.degage.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+1.5))continue;if(this.D.relief.plateaux.some(([a,b,r])=>v.rayon&&v.ecart_entre<4&&Math.hypot(x-a,z-b)<r-1))continue;if(!libre(x,z,v.rayon?1.6:.4)||!place(x,z,v.ecart_entre))continue;
        const s=lerp(v.echelle[0],v.echelle[1],al()),m=v.modeles[al()*v.modeles.length|0];occ.push([x,z,v.rayon?v.ecart_entre*.6:.3]);(G[m]??=[]).push([x,z,al()*360,s,h-.06*s]);if(v.rayon)this.murs.push({x,z,r:v.rayon*s,arbre:1});n++}
      for(const[m,l]of Object.entries(G))this.poser(m,l,{portee,ombre,bloc})};
    semer(V.rochers,{portee:120});semer(V.arbres,{portee:130});semer(V.sapins,{portee:130});semer(V.buissons,{proche:14,portee:60});semer(V.fleurs,{proche:9,portee:38,ombre:false});semer(V.cailloux,{proche:7,portee:36,ombre:false});
    const q=this.belle?1:.5,G=[],c=(x,z)=>this.teinte(x,z,lerp(.92,1.12,al()));const zone=(x,z)=>this.distChemin(x,z);
    for(let x=-34;x<42;x+=1/Math.sqrt(V.herbe.densite*q))for(let z=-122;z<32;z+=1/Math.sqrt(V.herbe.densite*q)){const a=x+al()*.9,b=z+al()*.9;const d=zone(a,b);if(d<V.herbe.ecart_chemin||d>13||(d>8&&al()<.5))continue;const h=this.hauteur(a,b);if(h<1.6||!libre(a,b,-.2)||dansHaute(a,b))continue;if(this.bruit.noise(a*.2,b*.2,5)<-.22)continue;G.push([a,b,al()*360,lerp(...V.herbe.echelle,al())*(1+.25*this.bruit.noise(a*.2,b*.2,5)),h-.03,c(a,b)])}
    this.poser(V.herbe.modele,G,{ombre:false,portee:this.belle?44:30,bloc:12});
    const H=[];for(const[a,b,r]of hh){const n=Math.PI*r*r*V.herbe_haute.densite*(this.belle?1:.6);for(let i=0;i<n;i++){const u=al()*6.283,d=Math.sqrt(al())*r*(.86+.14*Math.sin(u*5)),x=a+Math.cos(u)*d,z=b+Math.sin(u)*d;if(this.distChemin(x,z)<.5||!libre(x,z,-.2))continue;H.push([x,z,al()*360,lerp(...V.herbe_haute.echelle,al()),this.hauteur(x,z)-.03,c(x,z)])}}
    this.poser(V.herbe_haute.modele,H,{ombre:false,portee:60,bloc:12})}
  // Même mélange de verts que le sol (voir terrain()), pour que l'herbe s'y fonde.
  teinte(x,z,f=1){const fr=v=>v-Math.floor(v),ha=(a,b)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),no=(a,b)=>{const i=Math.floor(a),j=Math.floor(b);let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(ha(i,j),ha(i+1,j),u),lerp(ha(i,j+1),ha(i+1,j+1),u),v)},fb=(a,b)=>no(a,b)*.55+no(a*2.3,b*2.3)*.3+no(a*5.1,b*5.1)*.15;
    this.cs??=[...this.D.sol.herbe,this.D.sol.sous_bois].map(k=>new T.Color(k));const[a,b,c]=this.cs;return new T.Color().copy(a).lerp(b,smoothstep(fb(x*.35,z*.35),.3,.7)).lerp(c,smoothstep(fb(x*.12+4,z*.12+4),.45,.75)*.75).multiplyScalar((.9+.2*fb(x*1.7+9,z*1.7+9))*f)}
  dansHerbe(x,z){return this.D.herbes_hautes.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)}
  // --- ambiance ---
  lireAmb(n){const a=this.A[n],c=k=>new T.Color(k),r=d=>{const[az,h]=d.map(degToRad);return new T.Vector3(Math.sin(az)*Math.cos(h),Math.sin(h),-Math.cos(az)*Math.cos(h))};
    return{zenith:c(a.zenith),horizon:c(a.horizon),lueur:c(a.lueur),fL:a.force_lueur,so:r(a.soleil),lc:c(a.lumiere.couleur),lf:a.lumiere.force,ld:r(a.lumiere.direction),ciel:c(a.ciel),sol:c(a.sol),amb:a.ambiance,br:c(a.brouillard),pres:a.pres,loin:a.loin,et:a.etoiles,la:a.lampes,ex:a.exposition,m1:c(a.mer[0]),m2:c(a.mer[1]),nu:c(a.nuages),
      bf:a.brume.force,bh:a.brume.hauteur,bm:a.brume.opacite,bt:c(a.brume.couleur),bl:a.brume.lueur,ha:a.brume.halo,rf:a.rayons.force,rs:a.rayons.soleil}}
  vers(n,duree=4){this.nomAmb=n;const b=this.lireAmb(n);if(!duree){this.ambiance=b;this.trans=null;this.appliquer();return Promise.resolve()}const a={};for(const k in this.ambiance){const v=this.ambiance[k];a[k]=v.clone?v.clone():v}return new Promise(r=>this.trans={a,b,t:0,duree,r})}
  appliquer(){const a=this.ambiance,u=this.uCiel;u.ze.value.copy(a.zenith);u.ho.value.copy(a.horizon);u.lu.value.copy(a.lueur);u.fL.value=a.fL;u.so.value.copy(a.so);u.et.value=a.et;u.nu.value.copy(a.nu);
    this.soleil.color.copy(a.lc);this.soleil.intensity=a.lf;this.hemi.color.copy(a.ciel);this.hemi.groundColor.copy(a.sol);this.hemi.intensity=a.amb;this.scene.fog.color.copy(a.br);this.scene.fog.near=a.pres;this.scene.fog.far=a.loin;
    const m=this.uMer;m.c1.value.copy(a.m1);m.c2.value.copy(a.m2);m.lu.value.copy(a.lueur);m.fL.value=a.fL;m.fogC.value.copy(a.horizon).lerp(a.br,.3);if(this.vitres)this.vitres.emissiveIntensity=a.la*1.5}
  maj(dt,cam,cible){temps.value+=dt;heros.value.copy(cible);const t=this.trans;if(t){t.t=Math.min(1,t.t+dt/t.duree);const k=t.t*t.t*(3-2*t.t),a=this.ambiance;for(const n in a){const v=a[n];if(v.isColor)v.copy(t.a[n]).lerp(t.b[n],k);else if(v.isVector3)v.copy(t.a[n]).lerp(t.b[n],k).normalize();else a[n]=lerp(t.a[n],t.b[n],k)}this.appliquer();if(t.t>=1){this.trans=null;t.r()}}
    this.dome.position.copy(cam.position);const s=this.soleil,p=2*(this.belle?26:20)/s.shadow.mapSize.x;s.target.position.set(Math.round(cible.x/p)*p,cible.y,Math.round(cible.z/p)*p);s.position.copy(s.target.position).addScaledVector(this.ambiance.ld,60);
    this.horl=(this.horl||0)+1;if(this.horl%12==1){for(const m of this.morceaux){const d=Math.hypot(m.c.x-cam.position.x,m.c.z-cam.position.z)-m.r;m.im.visible=d<m.portee&&d>=m.depuis}this.pres=[...this.lampes].sort((a,b)=>a.distanceToSquared(cible)-b.distanceToSquared(cible))}
    const v=this.ambiance.la;this.points.forEach((l,i)=>{const q=this.pres[i];if(q){l.position.copy(q);const d=q.distanceTo(cible);l.intensity=v*13*(1-smoothstep(d,22,34))*(.93+.07*Math.sin(temps.value*7+i*3))}});this.lanterne.position.set(cible.x,cible.y+1.05,cible.z).addScaledVector(new T.Vector3().subVectors(cam.position,cible).setY(0).normalize(),1.25);this.lanterne.intensity=(this.porteLanterne?3.2:0)*Math.min(1,v*1.2);
    // Scènes filmées et duels : une lumière douce suit la caméra pour qu'on voie bien les visages.
    if(this.projecteur){this.lanterne.position.lerpVectors(cam.position,cible,.35);this.lanterne.position.y+=1.1;this.lanterne.intensity=20*(.45+.55*Math.min(1,v))}}
  // --- collisions : un disque glisse contre les murs ---
  avancer(p,dx,dz,r=.34){let x=p.x+dx,z=p.z+dz;for(let k=0;k<2;k++)for(const w of this.murs){const u=x-w.x,v=z-w.z;if(Math.abs(u)>9||Math.abs(v)>9)continue;if(w.r){const d=Math.hypot(u,v),m=w.r+r;if(d<m&&d>1e-4){x=w.x+u/d*m;z=w.z+v/d*m}}
      else{const c=Math.cos(w.a),s=Math.sin(w.a),a=u*c-v*s,b=u*s+v*c,L=w.l+r,P=w.p+r;if(Math.abs(a)<L&&Math.abs(b)<P){let A=a,B=b;if(L-Math.abs(a)<P-Math.abs(b))A=Math.sign(a)*L;else B=Math.sign(b)*P;x=w.x+A*c+B*s;z=w.z-A*s+B*c}}}
    if(this.marchable(x,z))p.set(x,p.y,z);else if(this.marchable(x,p.z))p.set(x,p.y,p.z);else if(this.marchable(p.x,z))p.set(p.x,p.y,z)}
}
