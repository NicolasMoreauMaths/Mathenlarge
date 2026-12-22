/* Décor de la page */
/* ---------- décor de la page ---------- */
// Derrière la console : le paysage de l'écran titre (src/titre.js, decorTitre et drawDecorAube), en grand, avec des
// pixels de la même taille que ceux du jeu. Tant que l'aube n'est pas revenue dans la partie sauvegardée, c'est la
// nuit : à peine une lueur à l'horizon. Une fois le jeu fini (F.aube), le soleil se lève aussi sur la page.
// Sur la falaise : le premier Familier de l'équipe sauvegardée.
// Le paysage est dessiné une fois (puis à chaque changement de taille ou de sauvegarde), posé en image de fond de
// #fond ; les étoiles sont trois calques qui scintillent par la feuille de style (pas de minuterie).
// Rien ici n'est nécessaire au jeu : en cas d'erreur, la page garde son fond uni.
(function(){
  const el=document.getElementById('fond');if(!el)return;
  const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const CIEL=['#141238','#1e1a4c','#2e2462','#4a2c74','#6e3478','#9a3e74','#c8506c','#e8705e','#f89a5a','#fcc070'].map(hex);
  const MER=['#e08a68','#a8607a','#6a4a82','#3e3a78','#2a2c62','#1e2250'].map(hex);
  const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
  let etat={aube:false,fam:null},dessine='',image=null,imageId=null;

  // Ce que la sauvegarde change au décor : l'aube revenue, le premier Familier de l'équipe. Elle est lue comme par le
  // jeu (loadSave, src/sauvegarde.js) : une sauvegarde illisible ou un Familier inconnu ne changent rien.
  function lireEtat(){const e={aube:false,fam:null};
    try{const s=loadSave();if(s){e.aube=!!(s.F&&s.F.aube);const id=s.team&&s.team[0]&&s.team[0].id;if(typeof id==='string'&&FAM[id])e.fam=id}}catch(err){}
    return e}

  // Taille d'un pixel du décor : celle d'un pixel du jeu (écran agrandi 2, 3 ou 4 fois), 2 sinon.
  function echelle(){const cv=document.getElementById('scr');if(!cv||matchMedia('(pointer:coarse)').matches)return 2;
    const k=cv.getBoundingClientRect().width/320;return Math.abs(k-Math.round(k))<.02&&k>=2?Math.min(4,Math.round(k)):2}

  function paysage(w,h,vh,HZ,sx,e,g){const [c,x]=toile(w,h),d=x.createImageData(w,h),p=d.data;
    const set=(X,Y,k)=>{const i=(Y*w+X)*4;p[i]=k[0];p[i+1]=k[1];p[i+2]=k[2];p[i+3]=255};
    // ciel en bandes tramées, de la nuit (en haut) aux couleurs de l'aube (à l'horizon)
    for(let Y=0;Y<HZ;Y++){const f=Y/HZ*CIEL.length,i=Math.min(CIEL.length-1,Math.floor(f)),t=f-i;
      for(let X=0;X<w;X++)set(X,Y,i+1<CIEL.length&&t>.6&&(t-.6)*2.5*16>BAYER[Y%4][X%4]?CIEL[i+1]:CIEL[i])}
    // la mer : éclairée vers l'horizon, plus sombre au premier plan
    for(let Y=HZ;Y<h;Y++){const f=Math.min(MER.length-1,(Y-HZ)/9),i=Math.floor(f),t=f-i;
      for(let X=0;X<w;X++)set(X,Y,i+1<MER.length&&t*16>BAYER[Y%4][X%4]?MER[i+1]:MER[i])}
    x.putImageData(d,0,0);
    if(e.aube){   // soleil levant, halo, rayons, nuages
      x.save();x.beginPath();x.rect(0,0,w,HZ);x.clip();
      for(let r=0;r<12;r++){const a=.2+r*Math.PI/6;x.fillStyle='rgba(255,214,140,.07)';x.beginPath();x.moveTo(sx,HZ);
        x.lineTo(sx+Math.cos(a-.06)*w,HZ+Math.sin(a-.06)*w);x.lineTo(sx+Math.cos(a+.06)*w,HZ+Math.sin(a+.06)*w);x.fill()}
      for(const [r,k] of [[40,'rgba(255,190,120,.18)'],[31,'rgba(255,210,140,.3)'],[24,'#ffd890'],[20,'#ffeab0'],[15,'#fff6d8']]){x.fillStyle=k;x.beginPath();x.arc(sx,HZ,r,0,7);x.fill()}
      x.restore();
      for(const [dx,dy,l,k] of [[-70,-38,46,'#e89a8a'],[34,-22,32,'#f4b49a'],[-150,-76,60,'#8a4a7a'],[120,-60,40,'#8a4a7a']]){const X=sx+dx,Y=HZ+dy;
        x.fillStyle=k;x.fillRect(X,Y,l,3);x.fillRect(X+6,Y-2,l-14,2);x.fillRect(X+14,Y-4,l-30,2)}}
    // montagnes lointaines (deux plans), liseré de lumière ; elles s'abaissent jusqu'à la mer devant le soleil
    const mont=(amp,fr,ph,col,lum)=>{for(let X=0;X<w;X++){const ouv=e.aube?Math.max(0,Math.min(1,(Math.abs(X-sx)-44)/46)):1;
        const m=Math.round(amp*ouv*(.6*Math.abs(Math.sin(X*fr+ph))+.4*Math.abs(Math.sin(X*fr*2.7+ph*2))));if(m<1)continue;x.fillStyle=col;x.fillRect(X,HZ-m,1,m);x.fillStyle=lum;x.fillRect(X,HZ-m,1,1)}};
    mont(26,.021,.6,'#5a2e66','#9a4a78');mont(14,.04,2.1,'#3e2452','#7a3a6a');
    if(e.aube){   // reflet du soleil et éclats sur la mer
      for(let k=0;k<11;k++){const Y=HZ+3+k*4+(k>5?k-5:0),l=Math.round(Math.max(4,30-k*2.4)+(k%3)-1);x.fillStyle=k<3?'#ffe6a8':k<6?'#f8c088':'#c88a8a';x.fillRect(Math.round(sx-l/2+(k%2?2:-1)),Y,l,1)}
      for(let k=0;k<Math.round(w/14);k++){const X=(k*71)%w,Y=HZ+8+(k*13)%Math.max(1,h-HZ-10);x.fillStyle='rgba(255,220,190,.3)';x.fillRect(X,Y,4+(k%3)*2,1)}}
    // falaise au premier plan, à gauche ; herbes sur le bord
    const FY=vh-g.haut,bord=X=>FY+Math.round(Math.pow(Math.max(0,X-120)/56,2)*54);
    x.fillStyle='#1a1430';x.beginPath();x.moveTo(0,FY);for(let X=0;X<=176;X+=4)x.lineTo(X,bord(X)+(X%12?0:1));x.lineTo(176,h);x.lineTo(0,h);x.fill();
    x.fillStyle='#3a2a4a';for(let X=0;X<168;X++){const y=bord(X);if(y<h)x.fillRect(X,y,1,1)}
    x.fillStyle='#2a2040';for(let k=0;k<26;k++)x.fillRect((k*37)%160,FY+10+(k*23)%Math.max(40,h-FY-12),3+(k%3),1);
    x.fillStyle='#2e2448';for(let X=2;X<120;X+=5){const m=2+(X*7)%4;x.fillRect(X,FY-m,1,m);x.fillRect(X+2,FY-m+1,1,m-1)}
    if(image&&imageId===e.fam&&g.fam)x.drawImage(image,Math.round(g.fx-image.width/2),FY+2-image.height);
    if(!e.aube){x.fillStyle='rgba(8,10,36,.6)';x.fillRect(0,0,w,h);x.fillStyle='rgba(255,160,110,.10)';x.fillRect(0,HZ-6,w,8)}   // l'aube qui ne vient pas
    return c}

  // Un calque d'étoiles (une sur trois) : elles restent au-dessus de l'horizon, plus rares quand le jour se lève.
  function etoiles(w,h,HZ,e,n){const [c,x]=toile(w,h),haut=Math.max(10,e.aube?Math.round(HZ*.45):HZ-32),nb=Math.round(w*haut/(e.aube?1100:560));
    for(let k=n;k<nb;k+=3){const X=(k*7919+13)%w,Y=(k*4273+7)%haut;x.fillStyle=k%5?'#fff6e0':'#ffd8a8';x.fillRect(X,Y,1,1);if(k%7===0){x.fillRect(X-1,Y,3,1);x.fillRect(X,Y-1,1,3)}}
    return c}

  function peindre(){const s=echelle(),w=Math.ceil(innerWidth/s),vh=Math.ceil(innerHeight/s),h=vh+Math.ceil(140/s),HZ=Math.round(innerHeight*.7/s);   // 140 px de marge : barre d'adresse des téléphones
    // le soleil se lève dans la marge de droite quand il y en a une (sinon il serait caché par la console)
    const con=document.querySelector('.console'),r=con?con.getBoundingClientRect():null,marge=r?innerWidth-r.right:0;
    const sx=Math.round((marge>=150?r.right+marge/2:innerWidth/2)/s);
    // la falaise et son Familier : dans la marge de gauche sur un grand écran ; sur un téléphone, sous la console,
    // plus bas, et seulement s'il y a la place (sinon le Familier serait à moitié caché)
    const large=!r||r.left>=100*s,g={haut:large?54:30,fx:large?60:40,fam:true};
    if(!large)g.fam=r.bottom/s-6<=vh-g.haut-54;
    const cle=[s,w,h,sx,etat.aube,etat.fam,imageId,g.haut,g.fam].join();if(cle===dessine)return;dessine=cle;
    const pose=(n,c)=>{n.style.backgroundImage='url('+c.toDataURL()+')';n.style.backgroundSize=w*s+'px '+h*s+'px'};
    pose(el,paysage(w,h,vh,HZ,sx,etat,g));
    el.querySelectorAll('i').forEach((n,k)=>pose(n,etoiles(w,h,HZ,etat,k)));
    document.body.classList.toggle('aube',etat.aube)}

  function maj(){try{etat=lireEtat();
      if(etat.fam&&etat.fam!==imageId&&!(image&&image._id===etat.fam)){const im=new Image();im._id=etat.fam;image=im;
        im.onload=()=>{if(image===im){imageId=im._id;try{peindre()}catch(err){}}};im.src='assets/fam2/'+etat.fam+'_front.png'}
      if(!etat.fam){image=null;imageId=null}
      peindre()}catch(err){}}
  let attente=0;addEventListener('resize',()=>{clearTimeout(attente);attente=setTimeout(maj,120)});
  window.majFond=maj;   // appelé après chaque sauvegarde (src/sauvegarde.js)
  maj();
})();
