/* Dessin d'interface : cadres, texte, curseur */
/* ---------- dessin d'interface ---------- */
/* ---------- Texte ----------
   Texte net : chaque caractère est dessiné une fois en blanc à la résolution du canvas (× 2), ses bords adoucis
   sont tranchés (pixel plein ou vide), puis il est colorié ; le résultat est gardé en cache (police, couleur,
   caractère). Le texte reste ainsi en vrais pixels, même agrandi.
   Aube Pixel : la ligne de base est 8 px sous y (les majuscules occupent y+1 à y+7), les accents des majuscules
   montent jusqu'à y-2 et les jambages descendent jusqu'à y+10. Titres (Aube Pixel Titre) : majuscules de y+1 à y+9.
   PIX : caractères absents de la police, dessinés ici à ses proportions (y = première ligne, comptée depuis la ligne
   de base). SUBST : remplacés par d'autres caractères (½ s'écrit 1/2). */
const RES=2,FONT_META={[FONT]:{haut:3,bl:8,bas:3,k:1},[BIG]:{haut:6,bl:16,bas:6,k:2},[TITRE]:{haut:4,bl:10,bas:4,k:1}};
const SUBST={'’':"'",'…':'...','½':'1/2','¼':'1/4','⅓':'1/3','¾':'3/4'};
const normTxt=s=>String(s).replace(/[’…½¼⅓¾]/g,m=>SUBST[m]);
const PIX={'−':{y:-4,r:['#####']},'—':{y:-4,r:['#######']},   // le tiret cadratin de la police est placé trop haut
  '≈':{y:-6,r:['.##.#','#..#.','.....','.##.#','#..#.']},
  '→':{y:-6,r:['....#..','.....#.','#######','.....#.','....#..']},'←':{y:-6,r:['..#....','.#.....','#######','.#.....','..#....']},
  '↑':{y:-7,r:['..#..','.###.','#.#.#','..#..','..#..','..#..','..#..']},'↓':{y:-7,r:['..#..','..#..','..#..','..#..','#.#.#','.###.','..#..']},
  '♪':{y:-7,r:['..##.','..#.#','..#..','..#..','.##..','###..','.#...']},'☾':{y:-7,r:['..##','.#..','#...','#...','#...','.#..','..##']}};
const _glyphes=new Map(),_adv=new Map();
function adv(font,ch){const k=font+'|'+ch;let a=_adv.get(k);if(a===undefined){const m=FONT_META[font],P=m&&PIX[ch];
    if(P)a=(P.r[0].length+1)*m.k;else{ctx.font=font;a=ctx.measureText(ch).width}_adv.set(k,a)}return a}
function glyphe(font,c,ch){const k=font+'|'+c+'|'+ch;let g=_glyphes.get(k);if(g)return g;if(_glyphes.size>6000)_glyphes.clear();
  const m=FONT_META[font],px=parseFloat(font),w=Math.ceil(adv(font,ch)*RES)+2*RES,h=m?(m.haut+m.bl+m.bas)*RES:Math.ceil(px*1.4)*RES;
  const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;const x=cvs.getContext('2d');x.fillStyle='#fff';
  if(m&&PIX[ch]){const P=PIX[ch],s=m.k*RES;P.r.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')x.fillRect(i*s,(m.haut+m.bl)*RES+(P.y+j)*s,s,s)})}
  else{x.font=font.replace(/^[\d.]+px/,px*RES+'px');x.textBaseline=m?'alphabetic':'top';x.fillText(ch,0,m?(m.haut+m.bl)*RES:0);
    const d=x.getImageData(0,0,w,h),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>=110?255:0;x.putImageData(d,0,0)}
  x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,w,h);cvs.dy=m?-m.haut:0;_glyphes.set(k,cvs);return cvs}
function txt(s,x,y,c,font){font=font||FONT;c=c||INK;s=normTxt(s);ctx.font=font;ctx.textBaseline='top';ctx.textAlign='left';ctx.fillStyle=c;
  let X=Math.round(x*RES)/RES;const Y=Math.round(y*RES)/RES;
  for(const ch of s){if(ch!==' '){const g=glyphe(font,c,ch);ctx.drawImage(g,X,Y+g.dy,g.width/RES,g.height/RES)}X+=adv(font,ch)}}
function tw(s,font){font=font||FONT;let w=0;for(const ch of normTxt(s))w+=adv(font,ch);return w}
function drawBox(x,y,w,h){const i=IM.ui_choice;x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  if(i&&w>=12&&h>=12){const c=6,a=i.width,b=i.height;
    ctx.drawImage(i,0,0,c,c,x,y,c,c);ctx.drawImage(i,a-c,0,c,c,x+w-c,y,c,c);ctx.drawImage(i,0,b-c,c,c,x,y+h-c,c,c);ctx.drawImage(i,a-c,b-c,c,c,x+w-c,y+h-c,c,c);
    ctx.drawImage(i,c,0,a-2*c,c,x+c,y,w-2*c,c);ctx.drawImage(i,c,b-c,a-2*c,c,x+c,y+h-c,w-2*c,c);ctx.drawImage(i,0,c,c,b-2*c,x,y+c,c,h-2*c);ctx.drawImage(i,a-c,c,c,b-2*c,x+w-c,y+c,c,h-2*c);
    ctx.fillStyle='#f2eaf1';ctx.fillRect(x+c,y+c,w-2*c,h-2*c);return}
  drawBoxOld(x,y,w,h)}
function textPanel(){if(IM.ui_dsimple)ctx.drawImage(IM.ui_dsimple,2,180);else drawBoxOld(4,182,312,54)}
const GEM={demi:'ui_gem_blue',quart:'ui_gem_purple',fire:'ui_gem_red',water:'ui_gem_blue',plant:'ui_gem_green'};
function drawGem(x,k,X,Y){const i=IM[GEM[k]];if(!i)return;x.drawImage(i,Math.round(X-i.width/2),Math.round(Y-i.height/2))}
function drawBoxOld(x,y,w,h){ctx.fillStyle=INK;ctx.fillRect(x,y,w,h);ctx.fillStyle='#fbfbf6';ctx.fillRect(x+2,y+2,w-4,h-4);ctx.strokeStyle='#c4cbe2';ctx.lineWidth=1;ctx.strokeRect(x+3.5,y+3.5,w-7,h-7)}
function cursor(x,y){ctx.fillStyle=INK;for(let i=0;i<4;i++)ctx.fillRect(x+i,y+i,1,8-i*2)}
function typeTag(t,x,y){const w=tw(t.toUpperCase())+6;ctx.fillStyle=TCOL[t]||'#777';ctx.fillRect(x,y,w,11);txt(t.toUpperCase(),x+3,y+2,'#fff');return w}
/* Espaces insécables, comme en typographie française : la ponctuation haute (! ? : ;), » et % restent avec le mot
   d'avant ; « avec le mot d'après ; un nombre ne se coupe pas (« 2 400 », « 41 200 000 ») ni ne se sépare de son
   unité (« 15,7 m », « 3 h », « 0,45 écu »). */
const UNITES_INSEC=new Set(['m','cm','mm','km','dm','hm','dam','g','kg','mg','L','mL','cL','dL','h','min','s','m²','cm²','dm²','km²','m³','cm³','dm³','°','écu','écus','PV','ans','km/h','m/s']);
function motsInsecables(para){const m=para.split(' '),out=[];for(const w of m){const p=out.length?out[out.length-1]:null,nu=w.replace(/[.,…!?;:)»]+$/,'');
    if(p!==null&&(/^[!?:;»%]+[.,…)]*$/.test(w)||p==='«'||(/\d$/.test(p)&&(/^\d{3}([.,…!?;:)»]*|,\d+[.…!?;:)»]*)$/.test(w)||UNITES_INSEC.has(nu)))))out[out.length-1]+=' '+w;else out.push(w)}return out}
function wrap(s,maxW){const out=[];for(const para of String(s).split('\n')){let line='';for(const w of motsInsecables(para)){const t=line?line+' '+w:w;if(tw(t)>maxW&&line){out.push(line);line=w}else line=t}out.push(line)}return out}
