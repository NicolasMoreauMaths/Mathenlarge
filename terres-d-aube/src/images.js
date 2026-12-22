/* Chargement des images et tuiles */
/* ---------- images ---------- */
const IMGS={menu_icones:'assets/ui/menu_icones.png',fx2_flamme:'assets/fx2/flamme.png',fx2_onde:'assets/fx2/onde.png',fx2_seve:'assets/fx2/seve.png',fx2_eclair:'assets/fx2/eclair.png',fx2_cristal:'assets/fx2/cristal.png',fx2_ombre:'assets/fx2/ombre.png',fx2_roche:'assets/fx2/roche.png',fx2_vent:'assets/fx2/vent.png',fx2_neutre:'assets/fx2/neutre.png',fx2_protection:'assets/fx2/protection.png',fx2_soin:'assets/fx2/soin.png',fond_prairie:'assets/fonds/prairie.png',fond_foret:'assets/fonds/foret.png',fond_cerisiers:'assets/fonds/cerisiers.png',fond_neige:'assets/fonds/neige.png',fond_desert:'assets/fonds/desert.png',fond_ruines:'assets/fonds/ruines.png',fond_marais:'assets/fonds/marais.png',fond_plage:'assets/fonds/plage.png',fond_mer:'assets/fonds/mer.png',fond_grotte:'assets/fonds/grotte.png',fond_interieur:'assets/fonds/interieur.png',fond_arene:'assets/fonds/arene.png',fond_palais:'assets/fonds/palais.png',fond_navire:'assets/fonds/navire.png',fond_sanctuaire:'assets/fonds/sanctuaire.png',fond_forteresse:'assets/fonds/forteresse.png',monde0:'assets/monde/monde_0.png',monde1:'assets/monde/monde_1.png',monde2:'assets/monde/monde_2.png',monde_ui:'assets/monde/ui.png',items:'assets/items/rpg_item_pack_2.png',floor:'assets/TilesetFloor.png',water:'assets/TilesetWater.png',nature:'assets/TilesetNature.png',house:'assets/TilesetHouse.png',el:'assets/TilesetElement.png',bed:'assets/tileset_bed.png',wall:'assets/TilesetWallSimple.png',ifl:'assets/TilesetInteriorFloor.png',
  vab:'assets/tiles/TilesetVillageAbandoned.png',towers:'assets/tiles/TilesetTowers.png',desert:'assets/tiles/TilesetDesert.png',
  relief:'assets/tiles/TilesetRelief.png',detail:'assets/tiles/TilesetFloorDetail.png',floorb:'assets/tiles/TilesetFloorB.png',
  // Tiny Village Pack (Vryell) : maisons du hameau des cerisiers, lampadaires
  tv_h1r:'assets/tiles/tinyvillage/House1_red.png',tv_h1b:'assets/tiles/tinyvillage/House1_blue.png',tv_h2b:'assets/tiles/tinyvillage/House2_blue.png',
  tv_h2g:'assets/tiles/tinyvillage/House2_green.png',tv_h3g:'assets/tiles/tinyvillage/House3_green.png',tv_h3r:'assets/tiles/tinyvillage/House3_red.png',
  tv_w4r:'assets/tiles/tinyvillage/Wooden_House4_red.png',tv_w3b:'assets/tiles/tinyvillage/Wooden_House3_blue.png',tv_w1g:'assets/tiles/tinyvillage/Wooden_House1_green.png',
  tv_lamp:'assets/tiles/tinyvillage/streetlight.png',tv_bench:'assets/tiles/tinyvillage/bench.png',tv_mail:'assets/tiles/tinyvillage/mailbox.png',
  // Tiny Biomes (Vryell), convertis par tools/convertir_tiny.py
  tb_arbres:'assets/tiles/tinybiomes/arbres.png',tb_sapins:'assets/tiles/tinybiomes/sapins.png',tb_desert:'assets/tiles/tinybiomes/desert.png',
  tb_sables:'assets/tiles/tinybiomes/sables.png',tb_virevoltant:'assets/tiles/tinybiomes/virevoltant.png',tb_coffre:'assets/tiles/tinybiomes/coffre.png',tb_champignons:'assets/tiles/tinybiomes/champignons.png',
  // Tiny Coast (Vryell), convertis par tools/convertir_cote.py
  tc_barques:'assets/tiles/tinycoast/barques.png',tc_voiles:'assets/tiles/tinycoast/voiles.png',tc_poissons:'assets/tiles/tinycoast/poissons.png',
  tc_eau:'assets/tiles/tinycoast/eau.png',tc_appats:'assets/tiles/tinycoast/appats.png',
  tc_pecheur4:'assets/tiles/tinycoast/pecheur4.png',barque_heros:'assets/tiles/tinycoast/barque_heros.png',voile_heros:'assets/tiles/tinycoast/voile_heros.png',tc_tourbillon:'assets/tiles/tinycoast/tourbillon.png',
  // Tiny Castle et Tiny Farm (Vryell), convertis par tools/convertir_chateau_ferme.py et tools/convertir_ferme.py
  tcas_trones:'assets/tiles/tinycastle/trones.png',tcas_bannieres:'assets/tiles/tinycastle/bannieres.png',tcas_torches:'assets/tiles/tinycastle/torches.png',
  tf_granges:'assets/tiles/tinyfarm/granges.png',tf_feu:'assets/tiles/tinyfarm/feu.png',tf_clotures:'assets/tiles/tinyfarm/clotures.png',tf_mouton:'assets/tiles/tinyfarm/mouton_mini.png',
  // Tiny Dungeon (Vryell) : accessoires du Repaire des Brouilleurs (tools/convertir_donjon.py)
  tdg_caisse:'assets/tiles/tinydungeon/caisse.png',tdg_coffre:'assets/tiles/tinydungeon/coffre.png',tdg_escalier:'assets/tiles/tinydungeon/escalier.png',
  tdg_echelle:'assets/tiles/tinydungeon/echelle.png',tdg_levier:'assets/tiles/tinydungeon/levier.png',tdg_plaque:'assets/tiles/tinydungeon/plaque.png'};   // pecheur1 à 6 : autres pêcheurs disponibles
for(const k in CHARS){IMGS['c_'+k]='assets/chars/'+CHARS[k]+'.png';IMGS['f_'+k]='assets/faces/'+CHARS[k]+'.png'}
for(const k of Object.keys(FAM)){   // tous les Familiers (src/data/familiers.js)
  IMGS['ff_'+k]='assets/fam2/'+k+'_front.png';IMGS['fb_'+k]='assets/fam2/'+k+'_back.png'}
for(const k of ['dsimple','dface','choice','gem_blue','gem_purple','gem_red','gem_green','lifepot','moneybag','grain'])IMGS['ui_'+k]='assets/ui/'+k+'.png';
Object.assign(IMGS,{fx_rock:'assets/fx/rock.png',fx_thunder:'assets/fx/thunder.png',fx_ice:'assets/fx/ice.png',fx_spirit:'assets/fx/spirit.png',exclam:'assets/ui/exclam.png',fx_flam:'assets/fx/flam.png',fx_water:'assets/fx/water.png',fx_plant:'assets/fx/plant.png',fx_arc:'assets/fx/arc.png'});
function drawFam(id,side,x,y){const img=IM[(side==='back'?'fb_':'ff_')+id];if(!img)return;ctx.drawImage(img,Math.round(x+(56-img.width)/2),Math.round(y+56-img.height)+(Math.floor(frame/450)%2))}
// Touffe de blé doré (terrain 'b') : préparée par tools/build_images_derivees.py. Jamais de lecture de pixels
// (getImageData) sur une image : le navigateur l'interdit quand on ouvre index.html en double-cliquant (file://).
IMGS.ble='assets/tiles/ble.png';
const CHARGE={n:0,tot:0};   // progression du chargement (barre affichée avant l'écran titre)
function loadImages(){const L=Object.entries(IMGS);CHARGE.tot=L.length;
  return Promise.all(L.map(([k,src])=>new Promise(r=>{const i=new Image(),fin=()=>{CHARGE.n++;r()};i.onload=()=>{IM[k]=i;fin()};i.onerror=()=>{console.error('Image manquante : '+src);fin()};i.src=src})))}
function bl(x,img,sx,sy,dx,dy,w,h){w=w||1;h=h||1;const i=IM[img];if(i)x.drawImage(i,sx*16,sy*16,w*16,h*16,dx,dy,w*16,h*16)}
const AUTO={0:[3,3],4:[3,0],1:[3,2],5:[3,1],2:[0,3],8:[2,3],10:[1,3],6:[0,0],12:[2,0],14:[1,0],3:[0,2],9:[2,2],11:[1,2],7:[0,1],13:[2,1],15:[1,1]};
function autoDraw(x,img,ox,oy,is,i,j,dx,dy){const k=(is(i,j-1)?1:0)|(is(i+1,j)?2:0)|(is(i,j+1)?4:0)|(is(i-1,j)?8:0);const c=AUTO[k];
  bl(x,img,ox+c[0],oy+c[1],dx,dy);if(k!==15)return;
  const I=IM[img];if(!I)return;
  for(const [di,dj,tx,ty,qx,qy] of [[1,1,5,1,8,8],[-1,1,6,1,0,8],[1,-1,5,2,8,0],[-1,-1,6,2,0,0]])
    if(!is(i+di,j+dj))x.drawImage(I,(ox+tx)*16+qx,(oy+ty)*16+qy,8,8,dx+qx,dy+qy,8,8)}
