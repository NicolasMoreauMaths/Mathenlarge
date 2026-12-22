/* Briques asynchrones : say, choose, waitA, tween, fade, run */
/* ---------- briques asynchrones ---------- */
const tweens=[];
function tween(ms,fn){return new Promise(r=>tweens.push({t:0,ms,fn,r}))}
function wait(ms){return tween(ms,()=>{})}
function fade(to,ms){const from=fadeA;return tween(ms||220,k=>{fadeA=from+(to-from)*k})}
function say(text,name,extra){return new Promise(res=>{const face=name&&FACE[name]&&IM['f_'+FACE[name]]&&IM.ui_dface?FACE[name]:null,tx=face?66:14,ly=face?198:192,sp=face?12:14;const lines=wrap(text,face?234:290);const pages=[];for(let i=0;i<lines.length;i+=3)pages.push(lines.slice(i,i+3));
  ui={p:0,shown:0,update(dt){const pg=pages[this.p],tot=pg.join('').length;if(this.shown<tot)this.shown=Math.min(tot,this.shown+dt*TEXTSP[OPT.text]);
      if(take('a')||take('b')){if(this.shown<tot)this.shown=tot;else{syn('blip');if(this.p<pages.length-1){this.p++;this.shown=0}else{ui=null;res()}}}},
    draw(){if(extra)extra();const pg=pages[this.p];let left=Math.floor(this.shown);
      if(face){ctx.drawImage(IM.ui_dface,10,182);ctx.drawImage(IM['f_'+face],15,197,38,38)}else textPanel();
      pg.forEach((ln,i)=>{if(left<=0)return;txt(ln.slice(0,left),tx,ly+i*sp);left-=ln.length});
      if(name){const w=tw(name)+20;drawBox(face?62:10,face?168:164,w,18);txt(name,(face?62:10)+10,face?174:170,'#7a3a1a')}
      if(this.shown>=pg.join('').length&&Math.floor(frame/350)%2===0){ctx.fillStyle='#7a3a1a';for(let i=0;i<4;i++)ctx.fillRect(296+i,225+i,8-i*2,1)}}}})}
// Liste trop longue pour tenir au-dessus du cadre de texte (12 couleurs du miroir...) : elle défile, avec des flèches.
function choose(opts,o,extra){o=o||{};return new Promise(res=>{const ic=o.icons,lh=ic?18:14,tx0=ic?40:20;const w=o.w||Math.max(...opts.map(s=>{const [g,d]=String(s).split('\t');return tw(g)+(d?tw(d)+14:0)}))+tx0+12;
  // place : sous le cadre posé à y (o.y), jusqu'au cadre de texte s'il y en a un, sinon jusqu'au bas de l'écran ;
  // sans o.y, le cadre est posé au-dessus de la zone des dialogues (y 182)
  const y0=o.y!=null?o.y:4,place=Math.floor(((o.prompt?180:o.y!=null?236:178)-y0-14)/lh),vis=Math.min(opts.length,o.max||Infinity,Math.max(3,place)),h=vis*lh+14;
  const x=o.x!=null?o.x:W-w-6,y=o.y!=null?o.y:(o.prompt?182-h-2:182-h-4);let prompt=o.prompt?wrap(o.prompt,290):null,haut=0;
  ui={i:0,opts,update(){if(take('up')){this.i=(this.i+opts.length-1)%opts.length;sfx('move')}if(take('down')){this.i=(this.i+1)%opts.length;sfx('move')}
      if(take('a')){sfx('accept');ui=null;res(this.i)}else if(o.cancel&&(take('b')||take('menu'))){sfx('annuler');ui=null;res(-1)}},
    draw(){if(extra)extra();if(prompt){textPanel();prompt.slice(0,3).forEach((l,i)=>txt(l,14,192+i*14))}
      haut=Math.max(Math.min(haut,this.i),this.i-vis+1);
      drawBox(x,y,w,h);opts.slice(haut,haut+vis).forEach((s,r)=>{const k=haut+r,yy=y+9+r*lh+(ic?4:0);if(k===this.i){ctx.fillStyle='#fbe6ad';ctx.fillRect(x+6,y+6+r*lh,w-12,lh-1)}if(ic&&ic[k]&&typeof ic[k]==='object')drawItemIcon(ic[k],x+20,Math.round(y+7+r*lh));else if(ic&&ic[k]&&IM[ic[k]]){const im=IM[ic[k]];ctx.drawImage(im,Math.round(x+28-im.width/2),Math.round(y+7+r*lh+8-im.height/2))}
        const [g,d]=String(s).split('\t');txt(g,x+tx0,yy);if(d)txt(d,x+w-10-tw(d),yy);if(k===this.i)cursor(x+9,yy)});
      // flèches : il reste des options au-dessus / en dessous
      ctx.fillStyle='#c84a2a';const fl=(cy,bas)=>{for(let j=0;j<3;j++)ctx.fillRect(x+w-14+j,bas?cy+j:cy+2-j,5-2*j,1)};
      if(haut>0)fl(y+5,false);if(haut+vis<opts.length)fl(y+h-9,true)}}})}
// waitA(dessin, distinguer) : attend A ou B ; si distinguer, la promesse rend true pour B (retour), false pour A.
function waitA(drawFn,dist){return new Promise(res=>{ui={fn:drawFn,update(){if(take('a')){ui=null;res(false)}else if(take('b')){ui=null;res(!!dist)}},draw(){if(drawFn)drawFn()}}})}
function run(fn){busy=true;Promise.resolve().then(fn).catch(e=>console.error(e)).finally(()=>{busy=false})}
function askName(){return new Promise(res=>{const f=document.getElementById('nameForm'),i=document.getElementById('nm');f.hidden=false;f.querySelector('label').textContent='Ton prénom de '+GR('Gardien','Gardienne');i.value='';setTimeout(()=>i.focus(),50);
  f.onsubmit=e=>{e.preventDefault();const v=i.value.trim().replace(/[^\p{L}\p{N} '-]/gu,'').slice(0,10);f.hidden=true;cv.focus();held.length=0;pressed.clear();res(v||'Alex')}})}
