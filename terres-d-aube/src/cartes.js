/* Cartes : chargement des fichiers de données (src/cartes/*.js), collisions et rendu.

   Chaque carte est décrite par un appel defineMap({...}) :
   - id, w, h        : identifiant et taille en tuiles de 16×16
   - outdoor         : true pour l'extérieur (sol herbe + autotile chemins/eau)
   - music           : musique de la carte (clé de AFILES dans src/son.js)
   - wall, floorRow, floorCol : (intérieurs) tuiles des murs et du sol
   - terrain         : une chaîne par ligne, un caractère par tuile
       .  herbe rase          =  chemin            W  eau (bloque)
       "  herbes hautes (rencontres sauvages, touffes dessinées automatiquement)
       #  mur d'intérieur     o  sol intérieur     E  sortie (marcher vers le bas)
       w  muret d'arène       g  passage du muret (porte à cadenas, voir GATES)
       b  blé (comme les herbes hautes, en doré)   i  glace (on glisse jusqu'au prochain obstacle)
       q  sables mouvants (gué des Ruines : dalles numérotées, champ gue, src/monde2.js)
   - warps           : { "x,y": { map, x, y, dir } } téléportations (portes, bords de carte)
   - wild            : [[Familier, poids, niveau min, niveau max], ...]
   - waterText       : texte quand on regarde l'eau
   - objs            : décors et bâtiments, dans l'ordre d'affichage
       { x, y, w=1, h=1, img, sx, sy, solid=true, t: texte affiché, door: [x, y] (case de porte),
         counter: true (comptoir, on parle à travers), orbs: true (table des starters),
         deco: true (petit décor posé sur un autre objet : jamais bloquant, ignoré quand on parle,
                     dessiné par-dessus ; x et y peuvent être décimaux, ex. y: 13.6) }
       Images : 'nature', 'house', 'el', 'bed'... et 'items' (icônes 16×16 d'Alex's Assets, 8 par ligne).
*/
const MAPS={};
// Dessins dynamiques par carte (ex. boucliers allumés), appelés à chaque image : MAP_DRAW[id](cx, cy).
const MAP_DRAW={};
// Autres crochets par carte : MAP_STEP[id](x, y) après chaque pas du joueur (peut renvoyer run(...)) ;
// MAP_ACT[id](x, y) quand on appuie sur A sans rien devant soi (renvoie une fonction async ou rien) ;
// ON_ENTER[id]() (async) en arrivant sur la carte par une porte ou un bord.
const MAP_STEP={},MAP_ACT={},ON_ENTER={},HUD={};   // HUD[id](cx, cy) : dessiné par-dessus la scène et la nuit
// LUMIERES[id] = [[x, y, rayon], ...] : sources de lumière la nuit (lampadaires ajoutés automatiquement), voir src/temps.js.
const LUMIERES={};
function newMap(id,w,h,o){o=o||{};const M={music:'village',id,w,h,outdoor:!!o.outdoor,wall:o.wall,floorRow:o.floorRow,floorCol:o.floorCol||20,terrain:[...Array(h)].map(()=>Array(w).fill('.')),
  objs:[],solid:[],warps:{},inter:{},tall:new Set(),doors:new Set()};MAPS[id]=M;return M}
function obj(M,o){o.w=o.w||1;o.h=o.h||1;if(o.solid===undefined)o.solid=true;M.objs.push(o);return o}
function tAt(M,x,y){return y>=0&&y<M.h&&x>=0&&x<M.w?M.terrain[y][x]:null}

/* Herbes hautes : une touffe non bloquante sur chaque case « " » ; blé doré sur chaque case « b » (mêmes rencontres). */
const GRASS={img:'nature',sx:5,sy:10,solid:false},BLE={img:'ble',sx:0,sy:0,solid:false};
function defineMap(d){const M=newMap(d.id,d.w,d.h,{outdoor:d.outdoor,wall:d.wall,floorRow:d.floorRow,floorCol:d.floorCol});
  if(d.music)M.music=d.music;
  M.terrain=d.terrain.map((row,y)=>{if(row.length!==d.w)console.error('Carte '+d.id+' : ligne '+y+' de longueur '+row.length+' au lieu de '+d.w);return [...row]});
  M.ble=new Set();
  M.terrain.forEach((row,y)=>row.forEach((c,x)=>{if(c==='"'){M.tall.add(x+','+y);obj(M,{...GRASS,x,y})}if(c==='b'){M.tall.add(x+','+y);M.ble.add(x+','+y);obj(M,{...BLE,x,y})}}));
  for(const o of d.objs||[]){obj(M,o.deco?{...o,solid:false}:{...o});if(o.door)M.doors.add(o.door.join(','));
    if(o.img==='tv_lamp'){(LUMIERES[d.id]=LUMIERES[d.id]||[]).push([o.x,o.y,52])}}   // les lampadaires éclairent la nuit (src/temps.js)
  Object.assign(M.warps,d.warps||{});
  if(d.wild)M.wild=d.wild;if(d.waterText)M.waterText=d.waterText;
  for(const k of ['ground','rock','weather','wildAll','planches','peche','gue','navigable','mer'])if(d[k]!==undefined)M[k]=d[k];
  computeSolid(M);return M}

/* Sols des cartes extérieures (TilesetFloor) : g = tuile de sol (et 4 variantes à droite), p = autotile des chemins. */
const GROUNDS={herbe:{gx:0,gy:12,px:0,py:7},herbeSombre:{gx:11,gy:12,px:11,py:7},grotte:{gx:11,gy:19,px:11,py:14},neige:{gx:0,gy:19,px:0,py:14},sable:{gx:0,gy:5,px:0,py:0},pont:{gx:0,gy:5,px:0,py:0}};
function computeSolid(M){M.solid=[...Array(M.h)].map((_,y)=>[...Array(M.w)].map((_,x)=>{const c=M.terrain[y][x];return c==='#'||c==='W'||c==='w'||c==='R'}));
  for(const o of M.objs)if(o.solid)for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){const x=o.x+i,y=o.y+j;if(y<M.h&&x<M.w&&!(o.door&&o.door[0]===x&&o.door[1]===y))M.solid[y][x]=true}}
function objAt(M,x,y){for(let k=M.objs.length-1;k>=0;k--){const o=M.objs[k];if(o.deco)continue;if(x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h&&!(o.door&&o.door[0]===x&&o.door[1]===y))return o}return null}

// Pont de navire (sol 'pont') : planches dessinées, bastingage pour les R, passerelle pour les =.
function drawDeck(x,c,i,j,dx,dy){if(c==='R'){x.fillStyle='#4a2a14';x.fillRect(dx,dy,16,16);x.fillStyle='#7a4a24';x.fillRect(dx+1,dy+2,14,10);x.fillStyle='#9a6434';x.fillRect(dx+1,dy+2,14,2);return}
  x.fillStyle=c==='='?'#8a5a2a':'#b07a40';x.fillRect(dx,dy,16,16);x.fillStyle=c==='='?'#6a4020':'#8a5a2a';x.fillRect(dx,dy+7,16,1);x.fillRect(dx,dy+15,16,1);
  x.fillRect(dx+((i*5+j*3)%12)+2,dy,1,7);x.fillRect(dx+((i*7+j)%12)+2,dy+8,1,7);x.fillStyle='rgba(255,230,170,.18)';x.fillRect(dx,dy,16,2)}
function drawGround(x,M,i,j){const c=M.terrain[j][i],dx=i*16,dy=j*16;
  if(M.outdoor&&M.ground==='pont'&&c!=='W')return drawDeck(x,c,i,j,dx,dy);
  if(M.outdoor&&M.planches&&c==='='){const h=hash(i,j,1)%100,G=GROUNDS[M.ground||'herbe'];bl(x,'floor',G.gx,G.gy,dx,dy);return drawDeck(x,c,i,j,dx,dy)}   // passerelles (marais)
  if(M.outdoor&&c==='i'){const G=GROUNDS[M.ground||'herbe'];bl(x,'floor',G.gx,G.gy,dx,dy);   // glace : on y glisse
    x.fillStyle='#bfe6f4';x.fillRect(dx,dy,16,16);x.fillStyle='#d8f2fa';x.fillRect(dx+((i*5+j*3)%9),dy+((i*3+j*7)%11),5,2);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(dx+((i*7+j)%12),dy+((i+j*5)%12),2,1);
    x.fillStyle='rgba(90,150,190,.35)';if(tAt(M,i,j-1)!=='i')x.fillRect(dx,dy,16,1);if(tAt(M,i-1,j)!=='i')x.fillRect(dx,dy,1,16);return}
  if(M.outdoor&&c==='q'){bl(x,'tb_sables',0,0,dx,dy);return}   // sables mouvants (animés par MAP_DRAW, src/monde2.js)
  if(M.outdoor){const h=hash(i,j,1)%100,G=GROUNDS[M.ground||'herbe'];bl(x,'floor',G.gx+(h<12?1+h%4:0),G.gy,dx,dy);
    if(c==='R'){const r=M.rock||[18,9];bl(x,'nature',r[0],r[1],dx,dy);return}
    if(c==='=')autoDraw(x,'floor',G.px,G.py,(p,q)=>tAt(M,p,q)==='='||M.doors.has(p+','+q),i,j,dx,dy);
    else if(c==='W')autoDraw(x,'water',0,6,(p,q)=>{const c=tAt(M,p,q);return c==='W'||c===null},i,j,dx,dy);
    return}
  const [wx,wy]=M.wall;
  if(c==='w'){bl(x,'ifl',M.floorCol+i%2,M.floorRow+j%2,dx,dy);const q=tAt(M,i+1,j)==='g'?[1,0]:tAt(M,i-1,j)==='g'?[2,0]:[3,0];bl(x,'wall',wx+q[0],wy+q[1],dx,dy);return}
  if(c==='o'||c==='E'||c==='g'){bl(x,'ifl',M.floorCol+i%2,M.floorRow+j%2,dx,dy);
    if(c==='E'){x.fillStyle='#5a2a1e';x.fillRect(dx+2,dy+3,12,11);x.fillStyle='#b8563a';x.fillRect(dx+3,dy+4,10,9);x.fillStyle='#d8805a';x.fillRect(dx+4,dy+5,8,1)}return}
  const w=M.w,h=M.h;let p;
  if(i===0&&j===0)p=[0,0];else if(i===w-1&&j===0)p=[4,0];else if(i===0&&j===h-1)p=[0,4];else if(i===w-1&&j===h-1)p=[4,4];
  else if(j===0)p=[3,0];else if(j===h-1)p=tAt(M,i+1,j)==='E'?[1,4]:tAt(M,i-1,j)==='E'?[2,4]:[3,4];else if(i===0)p=[0,1];else p=[4,1];
  bl(x,'wall',wx+p[0],wy+p[1],dx,dy)}
function drawOrbs(x,o){for(let i=0;i<3;i++){const id=ORDER[i];if(orbTaken(id))continue;if(IM.ui_gem_red){drawGem(x,['fire','water','plant'][i],(o.x+i)*16+8,o.y*16+3);continue}const c=['#ff7a30','#3a8ae8','#4caf50'][i],X=(o.x+i)*16+4,Y=o.y*16-3;
  x.fillStyle=OUT;x.fillRect(X+1,Y,6,8);x.fillRect(X,Y+1,8,6);x.fillStyle=c;x.fillRect(X+1,Y+1,6,6);x.fillStyle='#ffffff';x.fillRect(X+2,Y+2,2,2)}}
// Objet découpé au pixel près (sprites qui ne tombent pas sur la grille de 16 px de leur planche) :
// src = [x, y, largeur, hauteur] en pixels dans l'image, off = [dx, dy] décalage du dessin par rapport à la case (x, y).
function drawSrc(x,o){const I=IM[o.img];if(!I)return;const s=o.src,d=o.off||[0,0];x.drawImage(I,s[0],s[1],s[2],s[3],o.x*16+d[0],o.y*16+d[1],s[2],s[3])}
function renderMap(id){const M=MAPS[id];const [c,x]=mk(M.w*16,M.h*16);
  for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)drawGround(x,M,i,j);
  for(const o of [...M.objs].filter(o=>!o.deco).sort((a,b)=>(a.y+a.h)-(b.y+b.h))){if(o.src)drawSrc(x,o);else if(o.img)bl(x,o.img,o.sx,o.sy,o.x*16,o.y*16,o.w,o.h);if(o.orbs)drawOrbs(x,o)}
  for(const o of M.objs)if(o.deco&&o.img){if(o.src)drawSrc(x,o);else bl(x,o.img,o.sx,o.sy,Math.round(o.x*16),Math.round(o.y*16),o.w,o.h)}
  M.buf=c}

