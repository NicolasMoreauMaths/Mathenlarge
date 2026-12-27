(()=>{var Ml=0,La=1,El=2;var Gc=1,ia=2,cn=3,Cn=0,pe=1,Ie=2,_n=0,Ai=1,Fa=2,Ha=3,Qa=4,xl=5,On=100,Pl=101,yl=102,_l=103,Bl=104,Cl=200,bl=201,Dl=202,Il=203,Ur=204,zr=205,Sl=206,Tl=207,Ll=208,Fl=209,Hl=210,Ql=211,Rl=212,Nl=213,Gl=214,Or=0,kr=1,Kr=2,vi=3,Xr=4,Jr=5,Vr=6,Yr=7,Uc=0,Ul=1,zl=2,Bn=0,sa=1,Ol=2,kl=3,Kl=4,Xl=5,Jl=6,Vl=7;var zc=300,wi=301,Mi=302,Wr=303,jr=304,Zs=306,Xi=1e3,Xn=1001,qr=1002,Te=1003,Yl=1004;var is=1005;var Ye=1006,cr=1007;var Jn=1008;var un=1009,Oc=1010,kc=1011,Ji=1012,ra=1013,Vn=1014,We=1015,Zi=1016,oa=1017,aa=1018,Ei=1020,Kc=35902,Xc=1021,Jc=1022,Oe=1023,Vc=1024,Yc=1025,pi=1026,xi=1027,ca=1028,la=1029,Wc=1030,fa=1031;var ha=1033,Bs=33776,Cs=33777,bs=33778,Ds=33779,Zr=35840,$r=35841,to=35842,eo=35843,no=36196,io=37492,so=37496,ro=37808,oo=37809,ao=37810,co=37811,lo=37812,fo=37813,ho=37814,uo=37815,Ao=37816,po=37817,go=37818,mo=37819,vo=37820,wo=37821,Is=36492,Mo=36494,Eo=36495,jc=36283,xo=36284,Po=36285,yo=36286;var Ss=2300,_o=2301,lr=2302,Ra=2400,Na=2401,Ga=2402;var Wl=3200,jl=3201;var qc=0,ql=1,yn="",Ae="srgb",bi="srgb-linear",$s="linear",jt="srgb";var Zn=7680;var Ua=519,Zl=512,$l=513,tf=514,Zc=515,ef=516,nf=517,sf=518,rf=519,za=35044;var Oa="300 es",fn=2e3,Ts=2001,bn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},ue=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var fr=Math.PI/180,Bo=180/Math.PI;function $i(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ue[i&255]+ue[i>>8&255]+ue[i>>16&255]+ue[i>>24&255]+"-"+ue[t&255]+ue[t>>8&255]+"-"+ue[t>>16&15|64]+ue[t>>24&255]+"-"+ue[e&63|128]+ue[e>>8&255]+"-"+ue[e>>16&255]+ue[e>>24&255]+ue[n&255]+ue[n>>8&255]+ue[n>>16&255]+ue[n>>24&255]).toLowerCase()}function ve(i,t,e){return Math.max(t,Math.min(e,i))}function of(i,t){return(i%t+t)%t}function hr(i,t,e){return(1-e)*i+e*t}function Fi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Pe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var kt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Lt=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],g=n[8],m=s[0],A=s[3],f=s[6],P=s[1],y=s[4],E=s[7],F=s[2],C=s[5],B=s[8];return r[0]=o*m+a*P+c*F,r[3]=o*A+a*y+c*C,r[6]=o*f+a*E+c*B,r[1]=l*m+h*P+d*F,r[4]=l*A+h*y+d*C,r[7]=l*f+h*E+d*B,r[2]=u*m+p*P+g*F,r[5]=u*A+p*y+g*C,r[8]=u*f+p*E+g*B,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,u=a*c-h*r,p=l*r-o*c,g=e*d+n*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/g;return t[0]=d*m,t[1]=(s*l-h*n)*m,t[2]=(a*n-s*o)*m,t[3]=u*m,t[4]=(h*e-s*c)*m,t[5]=(s*r-a*e)*m,t[6]=p*m,t[7]=(n*c-l*e)*m,t[8]=(o*e-n*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ur.makeScale(t,e)),this}rotate(t){return this.premultiply(ur.makeRotation(-t)),this}translate(t,e){return this.premultiply(ur.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ur=new Lt;function $c(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Vi(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function af(){let i=Vi("canvas");return i.style.display="block",i}var ka={};function Oi(i){i in ka||(ka[i]=!0,console.warn(i))}function cf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function lf(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ff(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Ot={enabled:!0,workingColorSpace:bi,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===jt&&(i.r=hn(i.r),i.g=hn(i.g),i.b=hn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===jt&&(i.r=gi(i.r),i.g=gi(i.g),i.b=gi(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===yn?$s:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function hn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function gi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ka=[.64,.33,.3,.6,.15,.06],Xa=[.2126,.7152,.0722],Ja=[.3127,.329],Va=new Lt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ya=new Lt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Ot.define({[bi]:{primaries:Ka,whitePoint:Ja,transfer:$s,toXYZ:Va,fromXYZ:Ya,luminanceCoefficients:Xa,workingColorSpaceConfig:{unpackColorSpace:Ae},outputColorSpaceConfig:{drawingBufferColorSpace:Ae}},[Ae]:{primaries:Ka,whitePoint:Ja,transfer:jt,toXYZ:Va,fromXYZ:Ya,luminanceCoefficients:Xa,outputColorSpaceConfig:{drawingBufferColorSpace:Ae}}});var $n,Co=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{$n===void 0&&($n=Vi("canvas")),$n.width=t.width,$n.height=t.height;let n=$n.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=$n}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Vi("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=hn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(hn(e[n]/255)*255):e[n]=hn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},hf=0,Ls=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=$i(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(dr(s[o].image)):r.push(dr(s[o]))}else r=dr(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function dr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Co.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var uf=0,Ee=class i extends bn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Xn,s=Xn,r=Ye,o=Jn,a=Oe,c=un,l=i.DEFAULT_ANISOTROPY,h=yn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:uf++}),this.uuid=$i(),this.name="",this.source=new Ls(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new kt(0,0),this.repeat=new kt(1,1),this.center=new kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Lt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Xi:t.x=t.x-Math.floor(t.x);break;case Xn:t.x=t.x<0?0:1;break;case qr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Xi:t.y=t.y-Math.floor(t.y);break;case Xn:t.y=t.y<0?0:1;break;case qr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ee.DEFAULT_IMAGE=null;Ee.DEFAULT_MAPPING=zc;Ee.DEFAULT_ANISOTROPY=1;var qt=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],g=c[9],m=c[2],A=c[6],f=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-m)<.01&&Math.abs(g-A)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+m)<.1&&Math.abs(g+A)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(l+1)/2,E=(p+1)/2,F=(f+1)/2,C=(h+u)/4,B=(d+m)/4,D=(g+A)/4;return y>E&&y>F?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=C/n,r=B/n):E>F?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=C/s,r=D/s):F<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(F),n=B/r,s=D/r),this.set(n,s,r,e),this}let P=Math.sqrt((A-g)*(A-g)+(d-m)*(d-m)+(u-h)*(u-h));return Math.abs(P)<.001&&(P=1),this.x=(A-g)/P,this.y=(d-m)/P,this.z=(u-h)/P,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},bo=class extends bn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new qt(0,0,t,e),this.scissorTest=!1,this.viewport=new qt(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ee(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Ls(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},dn=class extends bo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Fs=class extends Ee{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Do=class extends Ee{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var je=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],d=n[s+3],u=r[o+0],p=r[o+1],g=r[o+2],m=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=g,t[e+3]=m;return}if(d!==m||c!==u||l!==p||h!==g){let A=1-a,f=c*u+l*p+h*g+d*m,P=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){let F=Math.sqrt(y),C=Math.atan2(F,f*P);A=Math.sin(A*C)/F,a=Math.sin(a*C)/F}let E=a*P;if(c=c*A+u*E,l=l*A+p*E,h=h*A+g*E,d=d*A+m*E,A===1-a){let F=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=F,l*=F,h*=F,d*=F}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],d=r[o],u=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+h*d+c*p-l*u,t[e+1]=c*g+h*u+l*d-a*p,t[e+2]=l*g+h*p+a*u-c*d,t[e+3]=h*g-a*d-c*u-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),d=a(r/2),u=c(n/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*h*d+l*p*g,this._y=l*p*d-u*h*g,this._z=l*h*g+u*p*d,this._w=l*h*d-u*p*g;break;case"YXZ":this._x=u*h*d+l*p*g,this._y=l*p*d-u*h*g,this._z=l*h*g-u*p*d,this._w=l*h*d+u*p*g;break;case"ZXY":this._x=u*h*d-l*p*g,this._y=l*p*d+u*h*g,this._z=l*h*g+u*p*d,this._w=l*h*d-u*p*g;break;case"ZYX":this._x=u*h*d-l*p*g,this._y=l*p*d+u*h*g,this._z=l*h*g-u*p*d,this._w=l*h*d+u*p*g;break;case"YZX":this._x=u*h*d+l*p*g,this._y=l*p*d+u*h*g,this._z=l*h*g-u*p*d,this._w=l*h*d-u*p*g;break;case"XZY":this._x=u*h*d-l*p*g,this._y=l*p*d-u*h*g,this._z=l*h*g+u*p*d,this._w=l*h*d+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(n>a&&n>d){let p=2*Math.sqrt(1+n-a-d);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>d){let p=2*Math.sqrt(1+a-n-d);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ve(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-e)*h)/l,u=Math.sin(e*h)/l;return this._w=o*d+this._w*u,this._x=n*d+this._x*u,this._y=s*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Wa.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Wa.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),d=2*(r*n-o*e);return this.x=e+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ar.copy(this).projectOnVector(t),this.sub(Ar)}reflect(t){return this.sub(Ar.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ar=new H,Wa=new je,An=class{constructor(t=new H(1/0,1/0,1/0),e=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ge.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ge.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ge.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ge):Ge.fromBufferAttribute(r,o),Ge.applyMatrix4(t.matrixWorld),this.expandByPoint(Ge);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ss.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ss.copy(n.boundingBox)),ss.applyMatrix4(t.matrixWorld),this.union(ss)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ge),Ge.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Hi),rs.subVectors(this.max,Hi),ti.subVectors(t.a,Hi),ei.subVectors(t.b,Hi),ni.subVectors(t.c,Hi),vn.subVectors(ei,ti),wn.subVectors(ni,ei),Hn.subVectors(ti,ni);let e=[0,-vn.z,vn.y,0,-wn.z,wn.y,0,-Hn.z,Hn.y,vn.z,0,-vn.x,wn.z,0,-wn.x,Hn.z,0,-Hn.x,-vn.y,vn.x,0,-wn.y,wn.x,0,-Hn.y,Hn.x,0];return!pr(e,ti,ei,ni,rs)||(e=[1,0,0,0,1,0,0,0,1],!pr(e,ti,ei,ni,rs))?!1:(os.crossVectors(vn,wn),e=[os.x,os.y,os.z],pr(e,ti,ei,ni,rs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ge).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ge).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(nn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},nn=[new H,new H,new H,new H,new H,new H,new H,new H],Ge=new H,ss=new An,ti=new H,ei=new H,ni=new H,vn=new H,wn=new H,Hn=new H,Hi=new H,rs=new H,os=new H,Qn=new H;function pr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Qn.fromArray(i,r);let a=s.x*Math.abs(Qn.x)+s.y*Math.abs(Qn.y)+s.z*Math.abs(Qn.z),c=t.dot(Qn),l=e.dot(Qn),h=n.dot(Qn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var df=new An,Qi=new H,gr=new H,Yn=class{constructor(t=new H,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):df.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qi.subVectors(t,this.center);let e=Qi.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Qi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(gr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qi.copy(t.center).add(gr)),this.expandByPoint(Qi.copy(t.center).sub(gr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},sn=new H,mr=new H,as=new H,Mn=new H,vr=new H,cs=new H,wr=new H,Io=class{constructor(t=new H,e=new H(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,sn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=sn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(sn.copy(this.origin).addScaledVector(this.direction,e),sn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){mr.copy(t).add(e).multiplyScalar(.5),as.copy(e).sub(t).normalize(),Mn.copy(this.origin).sub(mr);let r=t.distanceTo(e)*.5,o=-this.direction.dot(as),a=Mn.dot(this.direction),c=-Mn.dot(as),l=Mn.lengthSq(),h=Math.abs(1-o*o),d,u,p,g;if(h>0)if(d=o*c-a,u=o*a-c,g=r*h,d>=0)if(u>=-g)if(u<=g){let m=1/h;d*=m,u*=m,p=d*(d+o*u+2*a)+u*(o*d+u+2*c)+l}else u=r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*c)+l;else u<=-g?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+u*(u+2*c)+l):u<=g?(d=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+l):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+u*(u+2*c)+l);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(mr).addScaledVector(as,u),p}intersectSphere(t,e){sn.subVectors(t.center,this.origin);let n=sn.dot(this.direction),s=sn.dot(sn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-u.z)*d,c=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,c=(t.min.z-u.z)*d),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,sn)!==null}intersectTriangle(t,e,n,s,r){vr.subVectors(e,t),cs.subVectors(n,t),wr.crossVectors(vr,cs);let o=this.direction.dot(wr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Mn.subVectors(this.origin,t);let c=a*this.direction.dot(cs.crossVectors(Mn,cs));if(c<0)return null;let l=a*this.direction.dot(vr.cross(Mn));if(l<0||c+l>o)return null;let h=-a*Mn.dot(wr);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Zt=class i{constructor(t,e,n,s,r,o,a,c,l,h,d,u,p,g,m,A){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,d,u,p,g,m,A)}set(t,e,n,s,r,o,a,c,l,h,d,u,p,g,m,A){let f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=c,f[2]=l,f[6]=h,f[10]=d,f[14]=u,f[3]=p,f[7]=g,f[11]=m,f[15]=A,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/ii.setFromMatrixColumn(t,0).length(),r=1/ii.setFromMatrixColumn(t,1).length(),o=1/ii.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=o*h,p=o*d,g=a*h,m=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=p+g*l,e[5]=u-m*l,e[9]=-a*c,e[2]=m-u*l,e[6]=g+p*l,e[10]=o*c}else if(t.order==="YXZ"){let u=c*h,p=c*d,g=l*h,m=l*d;e[0]=u+m*a,e[4]=g*a-p,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=p*a-g,e[6]=m+u*a,e[10]=o*c}else if(t.order==="ZXY"){let u=c*h,p=c*d,g=l*h,m=l*d;e[0]=u-m*a,e[4]=-o*d,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*h,e[9]=m-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let u=o*h,p=o*d,g=a*h,m=a*d;e[0]=c*h,e[4]=g*l-p,e[8]=u*l+m,e[1]=c*d,e[5]=m*l+u,e[9]=p*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let u=o*c,p=o*l,g=a*c,m=a*l;e[0]=c*h,e[4]=m-u*d,e[8]=g*d+p,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=p*d+g,e[10]=u-m*d}else if(t.order==="XZY"){let u=o*c,p=o*l,g=a*c,m=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=u*d+m,e[5]=o*h,e[9]=p*d-g,e[2]=g*d-p,e[6]=a*h,e[10]=m*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Af,t,pf)}lookAt(t,e,n){let s=this.elements;return be.subVectors(t,e),be.lengthSq()===0&&(be.z=1),be.normalize(),En.crossVectors(n,be),En.lengthSq()===0&&(Math.abs(n.z)===1?be.x+=1e-4:be.z+=1e-4,be.normalize(),En.crossVectors(n,be)),En.normalize(),ls.crossVectors(be,En),s[0]=En.x,s[4]=ls.x,s[8]=be.x,s[1]=En.y,s[5]=ls.y,s[9]=be.y,s[2]=En.z,s[6]=ls.z,s[10]=be.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],g=n[2],m=n[6],A=n[10],f=n[14],P=n[3],y=n[7],E=n[11],F=n[15],C=s[0],B=s[4],D=s[8],x=s[12],w=s[1],b=s[5],R=s[9],Q=s[13],K=s[2],q=s[6],k=s[10],tt=s[14],O=s[3],it=s[7],ht=s[11],Et=s[15];return r[0]=o*C+a*w+c*K+l*O,r[4]=o*B+a*b+c*q+l*it,r[8]=o*D+a*R+c*k+l*ht,r[12]=o*x+a*Q+c*tt+l*Et,r[1]=h*C+d*w+u*K+p*O,r[5]=h*B+d*b+u*q+p*it,r[9]=h*D+d*R+u*k+p*ht,r[13]=h*x+d*Q+u*tt+p*Et,r[2]=g*C+m*w+A*K+f*O,r[6]=g*B+m*b+A*q+f*it,r[10]=g*D+m*R+A*k+f*ht,r[14]=g*x+m*Q+A*tt+f*Et,r[3]=P*C+y*w+E*K+F*O,r[7]=P*B+y*b+E*q+F*it,r[11]=P*D+y*R+E*k+F*ht,r[15]=P*x+y*Q+E*tt+F*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],u=t[10],p=t[14],g=t[3],m=t[7],A=t[11],f=t[15];return g*(+r*c*d-s*l*d-r*a*u+n*l*u+s*a*p-n*c*p)+m*(+e*c*p-e*l*u+r*o*u-s*o*p+s*l*h-r*c*h)+A*(+e*l*d-e*a*p-r*o*d+n*o*p+r*a*h-n*l*h)+f*(-s*a*h-e*c*d+e*a*u+s*o*d-n*o*u+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],u=t[10],p=t[11],g=t[12],m=t[13],A=t[14],f=t[15],P=d*A*l-m*u*l+m*c*p-a*A*p-d*c*f+a*u*f,y=g*u*l-h*A*l-g*c*p+o*A*p+h*c*f-o*u*f,E=h*m*l-g*d*l+g*a*p-o*m*p-h*a*f+o*d*f,F=g*d*c-h*m*c-g*a*u+o*m*u+h*a*A-o*d*A,C=e*P+n*y+s*E+r*F;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/C;return t[0]=P*B,t[1]=(m*u*r-d*A*r-m*s*p+n*A*p+d*s*f-n*u*f)*B,t[2]=(a*A*r-m*c*r+m*s*l-n*A*l-a*s*f+n*c*f)*B,t[3]=(d*c*r-a*u*r-d*s*l+n*u*l+a*s*p-n*c*p)*B,t[4]=y*B,t[5]=(h*A*r-g*u*r+g*s*p-e*A*p-h*s*f+e*u*f)*B,t[6]=(g*c*r-o*A*r-g*s*l+e*A*l+o*s*f-e*c*f)*B,t[7]=(o*u*r-h*c*r+h*s*l-e*u*l-o*s*p+e*c*p)*B,t[8]=E*B,t[9]=(g*d*r-h*m*r-g*n*p+e*m*p+h*n*f-e*d*f)*B,t[10]=(o*m*r-g*a*r+g*n*l-e*m*l-o*n*f+e*a*f)*B,t[11]=(h*a*r-o*d*r-h*n*l+e*d*l+o*n*p-e*a*p)*B,t[12]=F*B,t[13]=(h*m*s-g*d*s+g*n*u-e*m*u-h*n*A+e*d*A)*B,t[14]=(g*a*s-o*m*s-g*n*c+e*m*c+o*n*A-e*a*A)*B,t[15]=(o*d*s-h*a*s+h*n*c-e*d*c-o*n*u+e*a*u)*B,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,u=r*l,p=r*h,g=r*d,m=o*h,A=o*d,f=a*d,P=c*l,y=c*h,E=c*d,F=n.x,C=n.y,B=n.z;return s[0]=(1-(m+f))*F,s[1]=(p+E)*F,s[2]=(g-y)*F,s[3]=0,s[4]=(p-E)*C,s[5]=(1-(u+f))*C,s[6]=(A+P)*C,s[7]=0,s[8]=(g+y)*B,s[9]=(A-P)*B,s[10]=(1-(u+m))*B,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=ii.set(s[0],s[1],s[2]).length(),o=ii.set(s[4],s[5],s[6]).length(),a=ii.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Ue.copy(this);let l=1/r,h=1/o,d=1/a;return Ue.elements[0]*=l,Ue.elements[1]*=l,Ue.elements[2]*=l,Ue.elements[4]*=h,Ue.elements[5]*=h,Ue.elements[6]*=h,Ue.elements[8]*=d,Ue.elements[9]*=d,Ue.elements[10]*=d,e.setFromRotationMatrix(Ue),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=fn){let c=this.elements,l=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),u=(n+s)/(n-s),p,g;if(a===fn)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Ts)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=fn){let c=this.elements,l=1/(e-t),h=1/(n-s),d=1/(o-r),u=(e+t)*l,p=(n+s)*h,g,m;if(a===fn)g=(o+r)*d,m=-2*d;else if(a===Ts)g=r*d,m=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=m,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ii=new H,Ue=new Zt,Af=new H(0,0,0),pf=new H(1,1,1),En=new H,ls=new H,be=new H,ja=new Zt,qa=new je,qe=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ve(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ve(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ve(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ja.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ja,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return qa.setFromEuler(this),this.setFromQuaternion(qa,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};qe.DEFAULT_ORDER="XYZ";var Hs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},gf=0,Za=new H,si=new je,rn=new Zt,fs=new H,Ri=new H,mf=new H,vf=new je,$a=new H(1,0,0),tc=new H(0,1,0),ec=new H(0,0,1),nc={type:"added"},wf={type:"removed"},ri={type:"childadded",child:null},Mr={type:"childremoved",child:null},_e=class i extends bn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gf++}),this.uuid=$i(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new H,e=new qe,n=new je,s=new H(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Zt},normalMatrix:{value:new Lt}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Hs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return si.setFromAxisAngle(t,e),this.quaternion.multiply(si),this}rotateOnWorldAxis(t,e){return si.setFromAxisAngle(t,e),this.quaternion.premultiply(si),this}rotateX(t){return this.rotateOnAxis($a,t)}rotateY(t){return this.rotateOnAxis(tc,t)}rotateZ(t){return this.rotateOnAxis(ec,t)}translateOnAxis(t,e){return Za.copy(t).applyQuaternion(this.quaternion),this.position.add(Za.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis($a,t)}translateY(t){return this.translateOnAxis(tc,t)}translateZ(t){return this.translateOnAxis(ec,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(rn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?fs.copy(t):fs.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ri.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?rn.lookAt(Ri,fs,this.up):rn.lookAt(fs,Ri,this.up),this.quaternion.setFromRotationMatrix(rn),s&&(rn.extractRotation(s.matrixWorld),si.setFromRotationMatrix(rn),this.quaternion.premultiply(si.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(nc),ri.child=t,this.dispatchEvent(ri),ri.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wf),Mr.child=t,this.dispatchEvent(Mr),Mr.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(nc),ri.child=t,this.dispatchEvent(ri),ri.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ri,t,mf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ri,vf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};_e.DEFAULT_UP=new H(0,1,0);_e.DEFAULT_MATRIX_AUTO_UPDATE=!0;_e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ze=new H,on=new H,Er=new H,an=new H,oi=new H,ai=new H,ic=new H,xr=new H,Pr=new H,yr=new H,_r=new qt,Br=new qt,Cr=new qt,kn=class i{constructor(t=new H,e=new H,n=new H){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ze.subVectors(t,e),s.cross(ze);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ze.subVectors(s,e),on.subVectors(n,e),Er.subVectors(t,e);let o=ze.dot(ze),a=ze.dot(on),c=ze.dot(Er),l=on.dot(on),h=on.dot(Er),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,p=(l*c-a*h)*u,g=(o*h-a*c)*u;return r.set(1-p-g,g,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,an)===null?!1:an.x>=0&&an.y>=0&&an.x+an.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,an)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,an.x),c.addScaledVector(o,an.y),c.addScaledVector(a,an.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return _r.setScalar(0),Br.setScalar(0),Cr.setScalar(0),_r.fromBufferAttribute(t,e),Br.fromBufferAttribute(t,n),Cr.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(_r,r.x),o.addScaledVector(Br,r.y),o.addScaledVector(Cr,r.z),o}static isFrontFacing(t,e,n,s){return ze.subVectors(n,e),on.subVectors(t,e),ze.cross(on).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ze.subVectors(this.c,this.b),on.subVectors(this.a,this.b),ze.cross(on).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;oi.subVectors(s,n),ai.subVectors(r,n),xr.subVectors(t,n);let c=oi.dot(xr),l=ai.dot(xr);if(c<=0&&l<=0)return e.copy(n);Pr.subVectors(t,s);let h=oi.dot(Pr),d=ai.dot(Pr);if(h>=0&&d<=h)return e.copy(s);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(oi,o);yr.subVectors(t,r);let p=oi.dot(yr),g=ai.dot(yr);if(g>=0&&p<=g)return e.copy(r);let m=p*l-c*g;if(m<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(ai,a);let A=h*g-p*d;if(A<=0&&d-h>=0&&p-g>=0)return ic.subVectors(r,s),a=(d-h)/(d-h+(p-g)),e.copy(s).addScaledVector(ic,a);let f=1/(A+m+u);return o=m*f,a=u*f,e.copy(n).addScaledVector(oi,o).addScaledVector(ai,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},tl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xn={h:0,s:0,l:0},hs={h:0,s:0,l:0};function br(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Rt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ot.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Ot.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ot.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Ot.workingColorSpace){if(t=of(t,1),e=ve(e,0,1),n=ve(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=br(o,r,t+1/3),this.g=br(o,r,t),this.b=br(o,r,t-1/3)}return Ot.toWorkingColorSpace(this,s),this}setStyle(t,e=Ae){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ae){let n=tl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=hn(t.r),this.g=hn(t.g),this.b=hn(t.b),this}copyLinearToSRGB(t){return this.r=gi(t.r),this.g=gi(t.g),this.b=gi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return Ot.fromWorkingColorSpace(de.copy(this),t),Math.round(ve(de.r*255,0,255))*65536+Math.round(ve(de.g*255,0,255))*256+Math.round(ve(de.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ot.workingColorSpace){Ot.fromWorkingColorSpace(de.copy(this),e);let n=de.r,s=de.g,r=de.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Ot.workingColorSpace){return Ot.fromWorkingColorSpace(de.copy(this),e),t.r=de.r,t.g=de.g,t.b=de.b,t}getStyle(t=Ae){Ot.fromWorkingColorSpace(de.copy(this),t);let e=de.r,n=de.g,s=de.b;return t!==Ae?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(xn),this.setHSL(xn.h+t,xn.s+e,xn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(xn),t.getHSL(hs);let n=hr(xn.h,hs.h,e),s=hr(xn.s,hs.s,e),r=hr(xn.l,hs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},de=new Rt;Rt.NAMES=tl;var Mf=0,Dn=class extends bn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=$i(),this.name="",this.blending=Ai,this.side=Cn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ur,this.blendDst=zr,this.blendEquation=On,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=vi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ua,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Zn,this.stencilZFail=Zn,this.stencilZPass=Zn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ai&&(n.blending=this.blending),this.side!==Cn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ur&&(n.blendSrc=this.blendSrc),this.blendDst!==zr&&(n.blendDst=this.blendDst),this.blendEquation!==On&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==vi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ua&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Zn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Zn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Zn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Be=class extends Dn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qe,this.combine=Uc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var ae=new H,us=new kt,we=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=za,this.updateRanges=[],this.gpuType=We,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)us.fromBufferAttribute(this,e),us.applyMatrix3(t),this.setXY(e,us.x,us.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ae.fromBufferAttribute(this,e),ae.applyMatrix3(t),this.setXYZ(e,ae.x,ae.y,ae.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ae.fromBufferAttribute(this,e),ae.applyMatrix4(t),this.setXYZ(e,ae.x,ae.y,ae.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ae.fromBufferAttribute(this,e),ae.applyNormalMatrix(t),this.setXYZ(e,ae.x,ae.y,ae.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ae.fromBufferAttribute(this,e),ae.transformDirection(t),this.setXYZ(e,ae.x,ae.y,ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Fi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Pe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Fi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Pe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Fi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Pe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Fi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Pe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Fi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Pe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Pe(e,this.array),n=Pe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Pe(e,this.array),n=Pe(n,this.array),s=Pe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Pe(e,this.array),n=Pe(n,this.array),s=Pe(s,this.array),r=Pe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==za&&(t.usage=this.usage),t}};var Qs=class extends we{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Rs=class extends we{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Me=class extends we{constructor(t,e,n){super(new Float32Array(t),e,n)}},Ef=0,Fe=new Zt,Dr=new _e,ci=new H,De=new An,Ni=new An,fe=new H,ke=class i extends bn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ef++}),this.uuid=$i(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($c(t)?Rs:Qs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Lt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Fe.makeRotationFromQuaternion(t),this.applyMatrix4(Fe),this}rotateX(t){return Fe.makeRotationX(t),this.applyMatrix4(Fe),this}rotateY(t){return Fe.makeRotationY(t),this.applyMatrix4(Fe),this}rotateZ(t){return Fe.makeRotationZ(t),this.applyMatrix4(Fe),this}translate(t,e,n){return Fe.makeTranslation(t,e,n),this.applyMatrix4(Fe),this}scale(t,e,n){return Fe.makeScale(t,e,n),this.applyMatrix4(Fe),this}lookAt(t){return Dr.lookAt(t),Dr.updateMatrix(),this.applyMatrix4(Dr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ci).negate(),this.translate(ci.x,ci.y,ci.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Me(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new An);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];De.setFromBufferAttribute(r),this.morphTargetsRelative?(fe.addVectors(this.boundingBox.min,De.min),this.boundingBox.expandByPoint(fe),fe.addVectors(this.boundingBox.max,De.max),this.boundingBox.expandByPoint(fe)):(this.boundingBox.expandByPoint(De.min),this.boundingBox.expandByPoint(De.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(t){let n=this.boundingSphere.center;if(De.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Ni.setFromBufferAttribute(a),this.morphTargetsRelative?(fe.addVectors(De.min,Ni.min),De.expandByPoint(fe),fe.addVectors(De.max,Ni.max),De.expandByPoint(fe)):(De.expandByPoint(Ni.min),De.expandByPoint(Ni.max))}De.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)fe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(fe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)fe.fromBufferAttribute(a,l),c&&(ci.fromBufferAttribute(t,l),fe.add(ci)),s=Math.max(s,n.distanceToSquared(fe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new we(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let D=0;D<n.count;D++)a[D]=new H,c[D]=new H;let l=new H,h=new H,d=new H,u=new kt,p=new kt,g=new kt,m=new H,A=new H;function f(D,x,w){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,x),d.fromBufferAttribute(n,w),u.fromBufferAttribute(r,D),p.fromBufferAttribute(r,x),g.fromBufferAttribute(r,w),h.sub(l),d.sub(l),p.sub(u),g.sub(u);let b=1/(p.x*g.y-g.x*p.y);isFinite(b)&&(m.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(b),A.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(b),a[D].add(m),a[x].add(m),a[w].add(m),c[D].add(A),c[x].add(A),c[w].add(A))}let P=this.groups;P.length===0&&(P=[{start:0,count:t.count}]);for(let D=0,x=P.length;D<x;++D){let w=P[D],b=w.start,R=w.count;for(let Q=b,K=b+R;Q<K;Q+=3)f(t.getX(Q+0),t.getX(Q+1),t.getX(Q+2))}let y=new H,E=new H,F=new H,C=new H;function B(D){F.fromBufferAttribute(s,D),C.copy(F);let x=a[D];y.copy(x),y.sub(F.multiplyScalar(F.dot(x))).normalize(),E.crossVectors(C,x);let b=E.dot(c[D])<0?-1:1;o.setXYZW(D,y.x,y.y,y.z,b)}for(let D=0,x=P.length;D<x;++D){let w=P[D],b=w.start,R=w.count;for(let Q=b,K=b+R;Q<K;Q+=3)B(t.getX(Q+0)),B(t.getX(Q+1)),B(t.getX(Q+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new we(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let s=new H,r=new H,o=new H,a=new H,c=new H,l=new H,h=new H,d=new H;if(t)for(let u=0,p=t.count;u<p;u+=3){let g=t.getX(u+0),m=t.getX(u+1),A=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,m),o.fromBufferAttribute(e,A),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,A),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(A,l.x,l.y,l.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)fe.fromBufferAttribute(t,e),fe.normalize(),t.setXYZ(e,fe.x,fe.y,fe.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,d=a.normalized,u=new l.constructor(c.length*h),p=0,g=0;for(let m=0,A=c.length;m<A;m++){a.isInterleavedBufferAttribute?p=c[m]*a.data.stride+a.offset:p=c[m]*h;for(let f=0;f<h;f++)u[g++]=l[p++]}return new we(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let u=l[h],p=t(u,n);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],d=r[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},sc=new Zt,Rn=new Io,ds=new Yn,rc=new H,As=new H,ps=new H,gs=new H,Ir=new H,ms=new H,oc=new H,vs=new H,Dt=class extends _e{constructor(t=new ke,e=new Be){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){ms.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],d=r[c];h!==0&&(Ir.fromBufferAttribute(d,t),o?ms.addScaledVector(Ir,h):ms.addScaledVector(Ir.sub(e),h))}e.add(ms)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ds.copy(n.boundingSphere),ds.applyMatrix4(r),Rn.copy(t.ray).recast(t.near),!(ds.containsPoint(Rn.origin)===!1&&(Rn.intersectSphere(ds,rc)===null||Rn.origin.distanceToSquared(rc)>(t.far-t.near)**2))&&(sc.copy(r).invert(),Rn.copy(t.ray).applyMatrix4(sc),!(n.boundingBox!==null&&Rn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Rn)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,m=u.length;g<m;g++){let A=u[g],f=o[A.materialIndex],P=Math.max(A.start,p.start),y=Math.min(a.count,Math.min(A.start+A.count,p.start+p.count));for(let E=P,F=y;E<F;E+=3){let C=a.getX(E),B=a.getX(E+1),D=a.getX(E+2);s=ws(this,f,t,n,l,h,d,C,B,D),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=A.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),m=Math.min(a.count,p.start+p.count);for(let A=g,f=m;A<f;A+=3){let P=a.getX(A),y=a.getX(A+1),E=a.getX(A+2);s=ws(this,o,t,n,l,h,d,P,y,E),s&&(s.faceIndex=Math.floor(A/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,m=u.length;g<m;g++){let A=u[g],f=o[A.materialIndex],P=Math.max(A.start,p.start),y=Math.min(c.count,Math.min(A.start+A.count,p.start+p.count));for(let E=P,F=y;E<F;E+=3){let C=E,B=E+1,D=E+2;s=ws(this,f,t,n,l,h,d,C,B,D),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=A.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),m=Math.min(c.count,p.start+p.count);for(let A=g,f=m;A<f;A+=3){let P=A,y=A+1,E=A+2;s=ws(this,o,t,n,l,h,d,P,y,E),s&&(s.faceIndex=Math.floor(A/3),e.push(s))}}}};function xf(i,t,e,n,s,r,o,a){let c;if(t.side===pe?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Cn,a),c===null)return null;vs.copy(a),vs.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(vs);return l<e.near||l>e.far?null:{distance:l,point:vs.clone(),object:i}}function ws(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,As),i.getVertexPosition(c,ps),i.getVertexPosition(l,gs);let h=xf(i,t,e,n,As,ps,gs,oc);if(h){let d=new H;kn.getBarycoord(oc,As,ps,gs,d),s&&(h.uv=kn.getInterpolatedAttribute(s,a,c,l,d,new kt)),r&&(h.uv1=kn.getInterpolatedAttribute(r,a,c,l,d,new kt)),o&&(h.normal=kn.getInterpolatedAttribute(o,a,c,l,d,new H),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new H,materialIndex:0};kn.getNormal(As,ps,gs,u.normal),h.face=u,h.barycoord=d}return h}var Ke=class i extends ke{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],u=0,p=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Me(l,3)),this.setAttribute("normal",new Me(h,3)),this.setAttribute("uv",new Me(d,2));function g(m,A,f,P,y,E,F,C,B,D,x){let w=E/B,b=F/D,R=E/2,Q=F/2,K=C/2,q=B+1,k=D+1,tt=0,O=0,it=new H;for(let ht=0;ht<k;ht++){let Et=ht*b-Q;for(let Ft=0;Ft<q;Ft++){let Yt=Ft*w-R;it[m]=Yt*P,it[A]=Et*y,it[f]=K,l.push(it.x,it.y,it.z),it[m]=0,it[A]=0,it[f]=C>0?1:-1,h.push(it.x,it.y,it.z),d.push(Ft/B),d.push(1-ht/D),tt+=1}}for(let ht=0;ht<D;ht++)for(let Et=0;Et<B;Et++){let Ft=u+Et+q*ht,Yt=u+Et+q*(ht+1),J=u+(Et+1)+q*(ht+1),z=u+(Et+1)+q*ht;c.push(Ft,Yt,z),c.push(Yt,J,z),O+=6}a.addGroup(p,O,x),p+=O,u+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Pi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function me(i){let t={};for(let e=0;e<i.length;e++){let n=Pi(i[e]);for(let s in n)t[s]=n[s]}return t}function Pf(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function el(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ot.workingColorSpace}var yf={clone:Pi,merge:me},_f=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ze=class extends Dn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_f,this.fragmentShader=Bf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Pi(t.uniforms),this.uniformsGroups=Pf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Ns=class extends _e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=fn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Pn=new H,ac=new kt,cc=new kt,ye=class extends Ns{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Bo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(fr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Bo*2*Math.atan(Math.tan(fr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Pn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Pn.x,Pn.y).multiplyScalar(-t/Pn.z),Pn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Pn.x,Pn.y).multiplyScalar(-t/Pn.z)}getViewSize(t,e){return this.getViewBounds(t,ac,cc),e.subVectors(cc,ac)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(fr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},li=-90,fi=1,So=class extends _e{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ye(li,fi,t,e);s.layers=this.layers,this.add(s);let r=new ye(li,fi,t,e);r.layers=this.layers,this.add(r);let o=new ye(li,fi,t,e);o.layers=this.layers,this.add(o);let a=new ye(li,fi,t,e);a.layers=this.layers,this.add(a);let c=new ye(li,fi,t,e);c.layers=this.layers,this.add(c);let l=new ye(li,fi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===fn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Ts)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=m,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,u,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Gs=class extends Ee{constructor(t,e,n,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:wi,super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},To=class extends dn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Gs(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ye}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ke(5,5,5),r=new Ze({name:"CubemapFromEquirect",uniforms:Pi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pe,blending:_n});r.uniforms.tEquirect.value=e;let o=new Dt(s,r),a=e.minFilter;return e.minFilter===Jn&&(e.minFilter=Ye),new So(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Sr=new H,Cf=new H,bf=new Lt,ln=class{constructor(t=new H(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Sr.subVectors(n,e).cross(Cf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Sr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||bf.getNormalMatrix(t),s=this.coplanarPoint(Sr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Nn=new Yn,Ms=new H,Yi=class{constructor(t=new ln,e=new ln,n=new ln,s=new ln,r=new ln,o=new ln){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=fn){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],u=s[7],p=s[8],g=s[9],m=s[10],A=s[11],f=s[12],P=s[13],y=s[14],E=s[15];if(n[0].setComponents(c-r,u-l,A-p,E-f).normalize(),n[1].setComponents(c+r,u+l,A+p,E+f).normalize(),n[2].setComponents(c+o,u+h,A+g,E+P).normalize(),n[3].setComponents(c-o,u-h,A-g,E-P).normalize(),n[4].setComponents(c-a,u-d,A-m,E-y).normalize(),e===fn)n[5].setComponents(c+a,u+d,A+m,E+y).normalize();else if(e===Ts)n[5].setComponents(a,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Nn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Nn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Nn)}intersectsSprite(t){return Nn.center.set(0,0,0),Nn.radius=.7071067811865476,Nn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Nn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ms.x=s.normal.x>0?t.max.x:t.min.x,Ms.y=s.normal.y>0?t.max.y:t.min.y,Ms.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ms)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function nl(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Df(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,d=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){let h=c.array,d=c.updateRanges;if(i.bindBuffer(l,a),d.length===0)i.bufferSubData(l,0,h);else{d.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<d.length;p++){let g=d[u],m=d[p];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++u,d[u]=m)}d.length=u+1;for(let p=0,g=d.length;p<g;p++){let m=d[p];i.bufferSubData(l,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var He=class i extends ke{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,d=t/a,u=e/c,p=[],g=[],m=[],A=[];for(let f=0;f<h;f++){let P=f*u-o;for(let y=0;y<l;y++){let E=y*d-r;g.push(E,-P,0),m.push(0,0,1),A.push(y/a),A.push(1-f/c)}}for(let f=0;f<c;f++)for(let P=0;P<a;P++){let y=P+l*f,E=P+l*(f+1),F=P+1+l*(f+1),C=P+1+l*f;p.push(y,E,C),p.push(E,F,C)}this.setIndex(p),this.setAttribute("position",new Me(g,3)),this.setAttribute("normal",new Me(m,3)),this.setAttribute("uv",new Me(A,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},If=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ff=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Rf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Nf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Gf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Uf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Of=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,kf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Kf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Jf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Zf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$f=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,th=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,eh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,nh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ih=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,rh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,oh="gl_FragColor = linearToOutputTexel( gl_FragColor );",ah=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ch=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,lh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,fh=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,uh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,dh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ah=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ph=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,mh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Mh=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Eh=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,xh=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ph=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yh=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_h=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bh=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ch=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,bh=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Dh=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ih=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Sh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Th=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Lh=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fh=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hh=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Gh=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Uh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Oh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,kh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Kh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xh=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Jh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Yh=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Wh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Zh=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$h=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,tu=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,eu=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,iu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,su=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ru=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ou=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,au=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,fu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hu=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,uu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,du=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Au=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pu=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gu=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,mu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vu=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,wu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Mu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Eu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xu=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pu=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yu=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_u=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Bu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Cu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,bu=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Du=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Iu=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Su=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tu=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fu=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qu=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ru=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Nu=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Gu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Uu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zu=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ou=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ku=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ku=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xu=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ju=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vu=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yu=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wu=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ju=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qu=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zu=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$u=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,td=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ed=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nd=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,id=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,sd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,rd=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,od=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ad=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qt={alphahash_fragment:If,alphahash_pars_fragment:Sf,alphamap_fragment:Tf,alphamap_pars_fragment:Lf,alphatest_fragment:Ff,alphatest_pars_fragment:Hf,aomap_fragment:Qf,aomap_pars_fragment:Rf,batching_pars_vertex:Nf,batching_vertex:Gf,begin_vertex:Uf,beginnormal_vertex:zf,bsdfs:Of,iridescence_fragment:kf,bumpmap_pars_fragment:Kf,clipping_planes_fragment:Xf,clipping_planes_pars_fragment:Jf,clipping_planes_pars_vertex:Vf,clipping_planes_vertex:Yf,color_fragment:Wf,color_pars_fragment:jf,color_pars_vertex:qf,color_vertex:Zf,common:$f,cube_uv_reflection_fragment:th,defaultnormal_vertex:eh,displacementmap_pars_vertex:nh,displacementmap_vertex:ih,emissivemap_fragment:sh,emissivemap_pars_fragment:rh,colorspace_fragment:oh,colorspace_pars_fragment:ah,envmap_fragment:ch,envmap_common_pars_fragment:lh,envmap_pars_fragment:fh,envmap_pars_vertex:hh,envmap_physical_pars_fragment:xh,envmap_vertex:uh,fog_vertex:dh,fog_pars_vertex:Ah,fog_fragment:ph,fog_pars_fragment:gh,gradientmap_pars_fragment:mh,lightmap_pars_fragment:vh,lights_lambert_fragment:wh,lights_lambert_pars_fragment:Mh,lights_pars_begin:Eh,lights_toon_fragment:Ph,lights_toon_pars_fragment:yh,lights_phong_fragment:_h,lights_phong_pars_fragment:Bh,lights_physical_fragment:Ch,lights_physical_pars_fragment:bh,lights_fragment_begin:Dh,lights_fragment_maps:Ih,lights_fragment_end:Sh,logdepthbuf_fragment:Th,logdepthbuf_pars_fragment:Lh,logdepthbuf_pars_vertex:Fh,logdepthbuf_vertex:Hh,map_fragment:Qh,map_pars_fragment:Rh,map_particle_fragment:Nh,map_particle_pars_fragment:Gh,metalnessmap_fragment:Uh,metalnessmap_pars_fragment:zh,morphinstance_vertex:Oh,morphcolor_vertex:kh,morphnormal_vertex:Kh,morphtarget_pars_vertex:Xh,morphtarget_vertex:Jh,normal_fragment_begin:Vh,normal_fragment_maps:Yh,normal_pars_fragment:Wh,normal_pars_vertex:jh,normal_vertex:qh,normalmap_pars_fragment:Zh,clearcoat_normal_fragment_begin:$h,clearcoat_normal_fragment_maps:tu,clearcoat_pars_fragment:eu,iridescence_pars_fragment:nu,opaque_fragment:iu,packing:su,premultiplied_alpha_fragment:ru,project_vertex:ou,dithering_fragment:au,dithering_pars_fragment:cu,roughnessmap_fragment:lu,roughnessmap_pars_fragment:fu,shadowmap_pars_fragment:hu,shadowmap_pars_vertex:uu,shadowmap_vertex:du,shadowmask_pars_fragment:Au,skinbase_vertex:pu,skinning_pars_vertex:gu,skinning_vertex:mu,skinnormal_vertex:vu,specularmap_fragment:wu,specularmap_pars_fragment:Mu,tonemapping_fragment:Eu,tonemapping_pars_fragment:xu,transmission_fragment:Pu,transmission_pars_fragment:yu,uv_pars_fragment:_u,uv_pars_vertex:Bu,uv_vertex:Cu,worldpos_vertex:bu,background_vert:Du,background_frag:Iu,backgroundCube_vert:Su,backgroundCube_frag:Tu,cube_vert:Lu,cube_frag:Fu,depth_vert:Hu,depth_frag:Qu,distanceRGBA_vert:Ru,distanceRGBA_frag:Nu,equirect_vert:Gu,equirect_frag:Uu,linedashed_vert:zu,linedashed_frag:Ou,meshbasic_vert:ku,meshbasic_frag:Ku,meshlambert_vert:Xu,meshlambert_frag:Ju,meshmatcap_vert:Vu,meshmatcap_frag:Yu,meshnormal_vert:Wu,meshnormal_frag:ju,meshphong_vert:qu,meshphong_frag:Zu,meshphysical_vert:$u,meshphysical_frag:td,meshtoon_vert:ed,meshtoon_frag:nd,points_vert:id,points_frag:sd,shadow_vert:rd,shadow_frag:od,sprite_vert:ad,sprite_frag:cd},st={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Lt}},envmap:{envMap:{value:null},envMapRotation:{value:new Lt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Lt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Lt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Lt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Lt},normalScale:{value:new kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Lt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Lt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Lt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Lt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0},uvTransform:{value:new Lt}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}}},Ve={basic:{uniforms:me([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:me([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:me([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:me([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:me([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:me([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:me([st.points,st.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:me([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:me([st.common,st.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:me([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:me([st.sprite,st.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new Lt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Lt}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distanceRGBA:{uniforms:me([st.common,st.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distanceRGBA_vert,fragmentShader:Qt.distanceRGBA_frag},shadow:{uniforms:me([st.lights,st.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};Ve.physical={uniforms:me([Ve.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Lt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Lt},clearcoatNormalScale:{value:new kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Lt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Lt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Lt},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Lt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Lt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Lt},transmissionSamplerSize:{value:new kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Lt},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Lt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Lt},anisotropyVector:{value:new kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Lt}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};var Es={r:0,b:0,g:0},Gn=new qe,ld=new Zt;function fd(i,t,e,n,s,r,o){let a=new Rt(0),c=r===!0?0:1,l,h,d=null,u=0,p=null;function g(P){let y=P.isScene===!0?P.background:null;return y&&y.isTexture&&(y=(P.backgroundBlurriness>0?e:t).get(y)),y}function m(P){let y=!1,E=g(P);E===null?f(a,c):E&&E.isColor&&(f(E,1),y=!0);let F=i.xr.getEnvironmentBlendMode();F==="additive"?n.buffers.color.setClear(0,0,0,1,o):F==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function A(P,y){let E=g(y);E&&(E.isCubeTexture||E.mapping===Zs)?(h===void 0&&(h=new Dt(new Ke(1,1,1),new Ze({name:"BackgroundCubeMaterial",uniforms:Pi(Ve.backgroundCube.uniforms),vertexShader:Ve.backgroundCube.vertexShader,fragmentShader:Ve.backgroundCube.fragmentShader,side:pe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(F,C,B){this.matrixWorld.copyPosition(B.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Gn.copy(y.backgroundRotation),Gn.x*=-1,Gn.y*=-1,Gn.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Gn.y*=-1,Gn.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(ld.makeRotationFromEuler(Gn)),h.material.toneMapped=Ot.getTransfer(E.colorSpace)!==jt,(d!==E||u!==E.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=E,u=E.version,p=i.toneMapping),h.layers.enableAll(),P.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new Dt(new He(2,2),new Ze({name:"BackgroundMaterial",uniforms:Pi(Ve.background.uniforms),vertexShader:Ve.background.vertexShader,fragmentShader:Ve.background.fragmentShader,side:Cn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Ot.getTransfer(E.colorSpace)!==jt,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||u!==E.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,d=E,u=E.version,p=i.toneMapping),l.layers.enableAll(),P.unshift(l,l.geometry,l.material,0,0,null))}function f(P,y){P.getRGB(Es,el(i)),n.buffers.color.setClear(Es.r,Es.g,Es.b,y,o)}return{getClearColor:function(){return a},setClearColor:function(P,y=1){a.set(P),c=y,f(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(P){c=P,f(a,c)},render:m,addToRenderList:A}}function hd(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(w,b,R,Q,K){let q=!1,k=d(Q,R,b);r!==k&&(r=k,l(r.object)),q=p(w,Q,R,K),q&&g(w,Q,R,K),K!==null&&t.update(K,i.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,E(w,b,R,Q),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(K).buffer))}function c(){return i.createVertexArray()}function l(w){return i.bindVertexArray(w)}function h(w){return i.deleteVertexArray(w)}function d(w,b,R){let Q=R.wireframe===!0,K=n[w.id];K===void 0&&(K={},n[w.id]=K);let q=K[b.id];q===void 0&&(q={},K[b.id]=q);let k=q[Q];return k===void 0&&(k=u(c()),q[Q]=k),k}function u(w){let b=[],R=[],Q=[];for(let K=0;K<e;K++)b[K]=0,R[K]=0,Q[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:R,attributeDivisors:Q,object:w,attributes:{},index:null}}function p(w,b,R,Q){let K=r.attributes,q=b.attributes,k=0,tt=R.getAttributes();for(let O in tt)if(tt[O].location>=0){let ht=K[O],Et=q[O];if(Et===void 0&&(O==="instanceMatrix"&&w.instanceMatrix&&(Et=w.instanceMatrix),O==="instanceColor"&&w.instanceColor&&(Et=w.instanceColor)),ht===void 0||ht.attribute!==Et||Et&&ht.data!==Et.data)return!0;k++}return r.attributesNum!==k||r.index!==Q}function g(w,b,R,Q){let K={},q=b.attributes,k=0,tt=R.getAttributes();for(let O in tt)if(tt[O].location>=0){let ht=q[O];ht===void 0&&(O==="instanceMatrix"&&w.instanceMatrix&&(ht=w.instanceMatrix),O==="instanceColor"&&w.instanceColor&&(ht=w.instanceColor));let Et={};Et.attribute=ht,ht&&ht.data&&(Et.data=ht.data),K[O]=Et,k++}r.attributes=K,r.attributesNum=k,r.index=Q}function m(){let w=r.newAttributes;for(let b=0,R=w.length;b<R;b++)w[b]=0}function A(w){f(w,0)}function f(w,b){let R=r.newAttributes,Q=r.enabledAttributes,K=r.attributeDivisors;R[w]=1,Q[w]===0&&(i.enableVertexAttribArray(w),Q[w]=1),K[w]!==b&&(i.vertexAttribDivisor(w,b),K[w]=b)}function P(){let w=r.newAttributes,b=r.enabledAttributes;for(let R=0,Q=b.length;R<Q;R++)b[R]!==w[R]&&(i.disableVertexAttribArray(R),b[R]=0)}function y(w,b,R,Q,K,q,k){k===!0?i.vertexAttribIPointer(w,b,R,K,q):i.vertexAttribPointer(w,b,R,Q,K,q)}function E(w,b,R,Q){m();let K=Q.attributes,q=R.getAttributes(),k=b.defaultAttributeValues;for(let tt in q){let O=q[tt];if(O.location>=0){let it=K[tt];if(it===void 0&&(tt==="instanceMatrix"&&w.instanceMatrix&&(it=w.instanceMatrix),tt==="instanceColor"&&w.instanceColor&&(it=w.instanceColor)),it!==void 0){let ht=it.normalized,Et=it.itemSize,Ft=t.get(it);if(Ft===void 0)continue;let Yt=Ft.buffer,J=Ft.type,z=Ft.bytesPerElement,j=J===i.INT||J===i.UNSIGNED_INT||it.gpuType===ra;if(it.isInterleavedBufferAttribute){let Z=it.data,lt=Z.stride,pt=it.offset;if(Z.isInstancedInterleavedBuffer){for(let xt=0;xt<O.locationSize;xt++)f(O.location+xt,Z.meshPerAttribute);w.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let xt=0;xt<O.locationSize;xt++)A(O.location+xt);i.bindBuffer(i.ARRAY_BUFFER,Yt);for(let xt=0;xt<O.locationSize;xt++)y(O.location+xt,Et/O.locationSize,J,ht,lt*z,(pt+Et/O.locationSize*xt)*z,j)}else{if(it.isInstancedBufferAttribute){for(let Z=0;Z<O.locationSize;Z++)f(O.location+Z,it.meshPerAttribute);w.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let Z=0;Z<O.locationSize;Z++)A(O.location+Z);i.bindBuffer(i.ARRAY_BUFFER,Yt);for(let Z=0;Z<O.locationSize;Z++)y(O.location+Z,Et/O.locationSize,J,ht,Et*z,Et/O.locationSize*Z*z,j)}}else if(k!==void 0){let ht=k[tt];if(ht!==void 0)switch(ht.length){case 2:i.vertexAttrib2fv(O.location,ht);break;case 3:i.vertexAttrib3fv(O.location,ht);break;case 4:i.vertexAttrib4fv(O.location,ht);break;default:i.vertexAttrib1fv(O.location,ht)}}}}P()}function F(){D();for(let w in n){let b=n[w];for(let R in b){let Q=b[R];for(let K in Q)h(Q[K].object),delete Q[K];delete b[R]}delete n[w]}}function C(w){if(n[w.id]===void 0)return;let b=n[w.id];for(let R in b){let Q=b[R];for(let K in Q)h(Q[K].object),delete Q[K];delete b[R]}delete n[w.id]}function B(w){for(let b in n){let R=n[b];if(R[w.id]===void 0)continue;let Q=R[w.id];for(let K in Q)h(Q[K].object),delete Q[K];delete R[w.id]}}function D(){x(),o=!0,r!==s&&(r=s,l(r.object))}function x(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:D,resetDefaultState:x,dispose:F,releaseStatesOfGeometry:C,releaseStatesOfProgram:B,initAttributes:m,enableAttribute:A,disableUnusedAttributes:P}}function ud(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,d){d!==0&&(i.drawArraysInstanced(n,l,h,d),e.update(h,n,d))}function a(l,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];e.update(p,n,1)}function c(l,h,d,u){if(d===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)o(l[g],h[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,u,0,d);let g=0;for(let m=0;m<d;m++)g+=h[m]*u[m];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function dd(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let B=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(B.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(B){return!(B!==Oe&&n.convert(B)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(B){let D=B===Zi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(B!==un&&n.convert(B)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&B!==We&&!D)}function c(B){if(B==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";B="mediump"}return B==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),A=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),P=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),F=g>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:m,maxCubemapSize:A,maxAttributes:f,maxVertexUniforms:P,maxVaryings:y,maxFragmentUniforms:E,vertexTextures:F,maxSamples:C}}function Ad(i){let t=this,e=null,n=0,s=!1,r=!1,o=new ln,a=new Lt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let p=d.length!==0||u||n!==0||s;return s=u,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,p){let g=d.clippingPlanes,m=d.clipIntersection,A=d.clipShadows,f=i.get(d);if(!s||g===null||g.length===0||r&&!A)r?h(null):l();else{let P=r?0:n,y=P*4,E=f.clippingState||null;c.value=E,E=h(g,u,y,p);for(let F=0;F!==y;++F)E[F]=e[F];f.clippingState=E,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=P}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,p,g){let m=d!==null?d.length:0,A=null;if(m!==0){if(A=c.value,g!==!0||A===null){let f=p+m*4,P=u.matrixWorldInverse;a.getNormalMatrix(P),(A===null||A.length<f)&&(A=new Float32Array(f));for(let y=0,E=p;y!==m;++y,E+=4)o.copy(d[y]).applyMatrix4(P,a),o.normal.toArray(A,E),A[E+3]=o.constant}c.value=A,c.needsUpdate=!0}return t.numPlanes=m,t.numIntersection=0,A}}function pd(i){let t=new WeakMap;function e(o,a){return a===Wr?o.mapping=wi:a===jr&&(o.mapping=Mi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Wr||a===jr)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new To(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var yi=class extends Ns{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},di=4,lc=[.125,.215,.35,.446,.526,.582],Kn=20,Tr=new yi,fc=new Rt,Lr=null,Fr=0,Hr=0,Qr=!1,zn=(1+Math.sqrt(5))/2,hi=1/zn,hc=[new H(-zn,hi,0),new H(zn,hi,0),new H(-hi,0,zn),new H(hi,0,zn),new H(0,zn,-hi),new H(0,zn,hi),new H(-1,1,-1),new H(1,1,-1),new H(-1,1,1),new H(1,1,1)],_i=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Lr=this._renderer.getRenderTarget(),Fr=this._renderer.getActiveCubeFace(),Hr=this._renderer.getActiveMipmapLevel(),Qr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ac(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=dc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Lr,Fr,Hr),this._renderer.xr.enabled=Qr,t.scissorTest=!1,xs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===wi||t.mapping===Mi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Lr=this._renderer.getRenderTarget(),Fr=this._renderer.getActiveCubeFace(),Hr=this._renderer.getActiveMipmapLevel(),Qr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ye,minFilter:Ye,generateMipmaps:!1,type:Zi,format:Oe,colorSpace:bi,depthBuffer:!1},s=uc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=uc(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=gd(r)),this._blurMaterial=md(r,t,e)}return s}_compileMaterial(t){let e=new Dt(this._lodPlanes[0],t);this._renderer.compile(e,Tr)}_sceneToCubeUV(t,e,n,s){let a=new ye(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(fc),h.toneMapping=Bn,h.autoClear=!1;let p=new Be({name:"PMREM.Background",side:pe,depthWrite:!1,depthTest:!1}),g=new Dt(new Ke,p),m=!1,A=t.background;A?A.isColor&&(p.color.copy(A),t.background=null,m=!0):(p.color.copy(fc),m=!0);for(let f=0;f<6;f++){let P=f%3;P===0?(a.up.set(0,c[f],0),a.lookAt(l[f],0,0)):P===1?(a.up.set(0,0,c[f]),a.lookAt(0,l[f],0)):(a.up.set(0,c[f],0),a.lookAt(0,0,l[f]));let y=this._cubeSize;xs(s,P*y,f>2?y:0,y,y),h.setRenderTarget(s),m&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=A}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===wi||t.mapping===Mi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ac()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=dc());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Dt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;xs(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Tr)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=hc[(s-r-1)%hc.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new Dt(this._lodPlanes[s],l),u=l.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Kn-1),m=r/g,A=isFinite(r)?1+Math.floor(h*m):Kn;A>Kn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${A} samples when the maximum is set to ${Kn}`);let f=[],P=0;for(let B=0;B<Kn;++B){let D=B/m,x=Math.exp(-D*D/2);f.push(x),B===0?P+=x:B<A&&(P+=2*x)}for(let B=0;B<f.length;B++)f[B]=f[B]/P;u.envMap.value=t.texture,u.samples.value=A,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:y}=this;u.dTheta.value=g,u.mipInt.value=y-n;let E=this._sizeLods[s],F=3*E*(s>y-di?s-y+di:0),C=4*(this._cubeSize-E);xs(e,F,C,3*E,2*E),c.setRenderTarget(e),c.render(d,Tr)}};function gd(i){let t=[],e=[],n=[],s=i,r=i-di+1+lc.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-di?c=lc[o-i+di-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,d=1+l,u=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,m=3,A=2,f=1,P=new Float32Array(m*g*p),y=new Float32Array(A*g*p),E=new Float32Array(f*g*p);for(let C=0;C<p;C++){let B=C%3*2/3-1,D=C>2?0:-1,x=[B,D,0,B+2/3,D,0,B+2/3,D+1,0,B,D,0,B+2/3,D+1,0,B,D+1,0];P.set(x,m*g*C),y.set(u,A*g*C);let w=[C,C,C,C,C,C];E.set(w,f*g*C)}let F=new ke;F.setAttribute("position",new we(P,m)),F.setAttribute("uv",new we(y,A)),F.setAttribute("faceIndex",new we(E,f)),t.push(F),s>di&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function uc(i,t,e){let n=new dn(i,t,e);return n.texture.mapping=Zs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function xs(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function md(i,t,e){let n=new Float32Array(Kn),s=new H(0,1,0);return new Ze({name:"SphericalGaussianBlur",defines:{n:Kn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function dc(){return new Ze({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function Ac(){return new Ze({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function ua(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function vd(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Wr||c===jr,h=c===wi||c===Mi;if(l||h){let d=t.get(a),u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new _i(i)),d=l?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{let p=a.image;return l&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new _i(i)),d=l?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function wd(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Oi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Md(i,t,e,n){let s={},r=new WeakMap;function o(d){let u=d.target;u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);for(let g in u.morphAttributes){let m=u.morphAttributes[g];for(let A=0,f=m.length;A<f;A++)t.remove(m[A])}u.removeEventListener("dispose",o),delete s[u.id];let p=r.get(u);p&&(t.remove(p),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(d,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(d){let u=d.attributes;for(let g in u)t.update(u[g],i.ARRAY_BUFFER);let p=d.morphAttributes;for(let g in p){let m=p[g];for(let A=0,f=m.length;A<f;A++)t.update(m[A],i.ARRAY_BUFFER)}}function l(d){let u=[],p=d.index,g=d.attributes.position,m=0;if(p!==null){let P=p.array;m=p.version;for(let y=0,E=P.length;y<E;y+=3){let F=P[y+0],C=P[y+1],B=P[y+2];u.push(F,C,C,B,B,F)}}else if(g!==void 0){let P=g.array;m=g.version;for(let y=0,E=P.length/3-1;y<E;y+=3){let F=y+0,C=y+1,B=y+2;u.push(F,C,C,B,B,F)}}else return;let A=new($c(u)?Rs:Qs)(u,1);A.version=m;let f=r.get(d);f&&t.remove(f),r.set(d,A)}function h(d){let u=r.get(d);if(u){let p=d.index;p!==null&&u.version<p.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function Ed(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,p){i.drawElements(n,p,r,u*o),e.update(p,n,1)}function l(u,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,u*o,g),e.update(p,n,g))}function h(u,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,u,0,g);let A=0;for(let f=0;f<g;f++)A+=p[f];e.update(A,n,1)}function d(u,p,g,m){if(g===0)return;let A=t.get("WEBGL_multi_draw");if(A===null)for(let f=0;f<u.length;f++)l(u[f]/o,p[f],m[f]);else{A.multiDrawElementsInstancedWEBGL(n,p,0,r,u,0,m,0,g);let f=0;for(let P=0;P<g;P++)f+=p[P]*m[P];e.update(f,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function xd(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Pd(i,t,e){let n=new WeakMap,s=new qt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==d){let x=function(){B.dispose(),n.delete(a),a.removeEventListener("dispose",x)};u!==void 0&&u.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,A=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],P=a.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),m===!0&&(y=3);let E=a.attributes.position.count*y,F=1;E>t.maxTextureSize&&(F=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);let C=new Float32Array(E*F*4*d),B=new Fs(C,E,F,d);B.type=We,B.needsUpdate=!0;let D=y*4;for(let w=0;w<d;w++){let b=A[w],R=f[w],Q=P[w],K=E*F*4*w;for(let q=0;q<b.count;q++){let k=q*D;p===!0&&(s.fromBufferAttribute(b,q),C[K+k+0]=s.x,C[K+k+1]=s.y,C[K+k+2]=s.z,C[K+k+3]=0),g===!0&&(s.fromBufferAttribute(R,q),C[K+k+4]=s.x,C[K+k+5]=s.y,C[K+k+6]=s.z,C[K+k+7]=0),m===!0&&(s.fromBufferAttribute(Q,q),C[K+k+8]=s.x,C[K+k+9]=s.y,C[K+k+10]=s.z,C[K+k+11]=Q.itemSize===4?s.w:1)}}u={count:d,texture:B,size:new kt(E,F)},n.set(a,u),a.addEventListener("dispose",x)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let p=0;for(let m=0;m<l.length;m++)p+=l[m];let g=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function yd(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,d=t.get(c,h);if(s.get(d)!==l&&(t.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return d}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var Us=class extends Ee{constructor(t,e,n,s,r,o,a,c,l,h=pi){if(h!==pi&&h!==xi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===pi&&(n=Vn),n===void 0&&h===xi&&(n=Ei),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Te,this.minFilter=c!==void 0?c:Te,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},il=new Ee,pc=new Us(1,1),sl=new Fs,rl=new Do,ol=new Gs,gc=[],mc=[],vc=new Float32Array(16),wc=new Float32Array(9),Mc=new Float32Array(4);function Di(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=gc[s];if(r===void 0&&(r=new Float32Array(s),gc[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function ce(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function le(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function tr(i,t){let e=mc[t];e===void 0&&(e=new Int32Array(t),mc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function _d(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Bd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ce(e,t))return;i.uniform2fv(this.addr,t),le(e,t)}}function Cd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ce(e,t))return;i.uniform3fv(this.addr,t),le(e,t)}}function bd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ce(e,t))return;i.uniform4fv(this.addr,t),le(e,t)}}function Dd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ce(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),le(e,t)}else{if(ce(e,n))return;Mc.set(n),i.uniformMatrix2fv(this.addr,!1,Mc),le(e,n)}}function Id(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ce(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),le(e,t)}else{if(ce(e,n))return;wc.set(n),i.uniformMatrix3fv(this.addr,!1,wc),le(e,n)}}function Sd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ce(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),le(e,t)}else{if(ce(e,n))return;vc.set(n),i.uniformMatrix4fv(this.addr,!1,vc),le(e,n)}}function Td(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Ld(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ce(e,t))return;i.uniform2iv(this.addr,t),le(e,t)}}function Fd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ce(e,t))return;i.uniform3iv(this.addr,t),le(e,t)}}function Hd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ce(e,t))return;i.uniform4iv(this.addr,t),le(e,t)}}function Qd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Rd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ce(e,t))return;i.uniform2uiv(this.addr,t),le(e,t)}}function Nd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ce(e,t))return;i.uniform3uiv(this.addr,t),le(e,t)}}function Gd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ce(e,t))return;i.uniform4uiv(this.addr,t),le(e,t)}}function Ud(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(pc.compareFunction=Zc,r=pc):r=il,e.setTexture2D(t||r,s)}function zd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||rl,s)}function Od(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||ol,s)}function kd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||sl,s)}function Kd(i){switch(i){case 5126:return _d;case 35664:return Bd;case 35665:return Cd;case 35666:return bd;case 35674:return Dd;case 35675:return Id;case 35676:return Sd;case 5124:case 35670:return Td;case 35667:case 35671:return Ld;case 35668:case 35672:return Fd;case 35669:case 35673:return Hd;case 5125:return Qd;case 36294:return Rd;case 36295:return Nd;case 36296:return Gd;case 35678:case 36198:case 36298:case 36306:case 35682:return Ud;case 35679:case 36299:case 36307:return zd;case 35680:case 36300:case 36308:case 36293:return Od;case 36289:case 36303:case 36311:case 36292:return kd}}function Xd(i,t){i.uniform1fv(this.addr,t)}function Jd(i,t){let e=Di(t,this.size,2);i.uniform2fv(this.addr,e)}function Vd(i,t){let e=Di(t,this.size,3);i.uniform3fv(this.addr,e)}function Yd(i,t){let e=Di(t,this.size,4);i.uniform4fv(this.addr,e)}function Wd(i,t){let e=Di(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function jd(i,t){let e=Di(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function qd(i,t){let e=Di(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Zd(i,t){i.uniform1iv(this.addr,t)}function $d(i,t){i.uniform2iv(this.addr,t)}function tA(i,t){i.uniform3iv(this.addr,t)}function eA(i,t){i.uniform4iv(this.addr,t)}function nA(i,t){i.uniform1uiv(this.addr,t)}function iA(i,t){i.uniform2uiv(this.addr,t)}function sA(i,t){i.uniform3uiv(this.addr,t)}function rA(i,t){i.uniform4uiv(this.addr,t)}function oA(i,t,e){let n=this.cache,s=t.length,r=tr(e,s);ce(n,r)||(i.uniform1iv(this.addr,r),le(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||il,r[o])}function aA(i,t,e){let n=this.cache,s=t.length,r=tr(e,s);ce(n,r)||(i.uniform1iv(this.addr,r),le(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||rl,r[o])}function cA(i,t,e){let n=this.cache,s=t.length,r=tr(e,s);ce(n,r)||(i.uniform1iv(this.addr,r),le(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||ol,r[o])}function lA(i,t,e){let n=this.cache,s=t.length,r=tr(e,s);ce(n,r)||(i.uniform1iv(this.addr,r),le(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||sl,r[o])}function fA(i){switch(i){case 5126:return Xd;case 35664:return Jd;case 35665:return Vd;case 35666:return Yd;case 35674:return Wd;case 35675:return jd;case 35676:return qd;case 5124:case 35670:return Zd;case 35667:case 35671:return $d;case 35668:case 35672:return tA;case 35669:case 35673:return eA;case 5125:return nA;case 36294:return iA;case 36295:return sA;case 36296:return rA;case 35678:case 36198:case 36298:case 36306:case 35682:return oA;case 35679:case 36299:case 36307:return aA;case 35680:case 36300:case 36308:case 36293:return cA;case 36289:case 36303:case 36311:case 36292:return lA}}var Lo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Kd(e.type)}},Fo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=fA(e.type)}},Ho=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Rr=/(\w+)(\])?(\[|\.)?/g;function Ec(i,t){i.seq.push(t),i.map[t.id]=t}function hA(i,t,e){let n=i.name,s=n.length;for(Rr.lastIndex=0;;){let r=Rr.exec(n),o=Rr.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Ec(e,l===void 0?new Lo(a,i,t):new Fo(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new Ho(a),Ec(e,d)),e=d}}}var mi=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);hA(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function xc(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var uA=37297,dA=0;function AA(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Pc=new Lt;function pA(i){Ot._getMatrix(Pc,Ot.workingColorSpace,i);let t=`mat3( ${Pc.elements.map(e=>e.toFixed(4))} )`;switch(Ot.getTransfer(i)){case $s:return[t,"LinearTransferOETF"];case jt:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function yc(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+AA(i.getShaderSource(t),o)}else return s}function gA(i,t){let e=pA(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function mA(i,t){let e;switch(t){case sa:e="Linear";break;case Ol:e="Reinhard";break;case kl:e="Cineon";break;case Kl:e="ACESFilmic";break;case Jl:e="AgX";break;case Vl:e="Neutral";break;case Xl:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ps=new H;function vA(){Ot.getLuminanceCoefficients(Ps);let i=Ps.x.toFixed(4),t=Ps.y.toFixed(4),e=Ps.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function wA(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ki).join(`
`)}function MA(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function EA(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ki(i){return i!==""}function _c(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Bc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var xA=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qo(i){return i.replace(xA,yA)}var PA=new Map;function yA(i,t){let e=Qt[t];if(e===void 0){let n=PA.get(t);if(n!==void 0)e=Qt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Qo(e)}var _A=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cc(i){return i.replace(_A,BA)}function BA(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function bc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function CA(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Gc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===ia?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===cn&&(t="SHADOWMAP_TYPE_VSM"),t}function bA(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case wi:case Mi:t="ENVMAP_TYPE_CUBE";break;case Zs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function DA(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Mi&&(t="ENVMAP_MODE_REFRACTION"),t}function IA(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Uc:t="ENVMAP_BLENDING_MULTIPLY";break;case Ul:t="ENVMAP_BLENDING_MIX";break;case zl:t="ENVMAP_BLENDING_ADD";break}return t}function SA(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function TA(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=CA(e),l=bA(e),h=DA(e),d=IA(e),u=SA(e),p=wA(e),g=MA(r),m=s.createProgram(),A,f,P=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(A=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ki).join(`
`),A.length>0&&(A+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ki).join(`
`),f.length>0&&(f+=`
`)):(A=[bc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ki).join(`
`),f=[bc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Bn?"#define TONE_MAPPING":"",e.toneMapping!==Bn?Qt.tonemapping_pars_fragment:"",e.toneMapping!==Bn?mA("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,gA("linearToOutputTexel",e.outputColorSpace),vA(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ki).join(`
`)),o=Qo(o),o=_c(o,e),o=Bc(o,e),a=Qo(a),a=_c(a,e),a=Bc(a,e),o=Cc(o),a=Cc(a),e.isRawShaderMaterial!==!0&&(P=`#version 300 es
`,A=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+A,f=["#define varying in",e.glslVersion===Oa?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Oa?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=P+A+o,E=P+f+a,F=xc(s,s.VERTEX_SHADER,y),C=xc(s,s.FRAGMENT_SHADER,E);s.attachShader(m,F),s.attachShader(m,C),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function B(b){if(i.debug.checkShaderErrors){let R=s.getProgramInfoLog(m).trim(),Q=s.getShaderInfoLog(F).trim(),K=s.getShaderInfoLog(C).trim(),q=!0,k=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,F,C);else{let tt=yc(s,F,"vertex"),O=yc(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+R+`
`+tt+`
`+O)}else R!==""?console.warn("THREE.WebGLProgram: Program Info Log:",R):(Q===""||K==="")&&(k=!1);k&&(b.diagnostics={runnable:q,programLog:R,vertexShader:{log:Q,prefix:A},fragmentShader:{log:K,prefix:f}})}s.deleteShader(F),s.deleteShader(C),D=new mi(s,m),x=EA(s,m)}let D;this.getUniforms=function(){return D===void 0&&B(this),D};let x;this.getAttributes=function(){return x===void 0&&B(this),x};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(m,uA)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=dA++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=F,this.fragmentShader=C,this}var LA=0,Ro=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new No(t),e.set(t,n)),n}},No=class{constructor(t){this.id=LA++,this.code=t,this.usedTimes=0}};function FA(i,t,e,n,s,r,o){let a=new Hs,c=new Ro,l=new Set,h=[],d=s.logarithmicDepthBuffer,u=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(x){return l.add(x),x===0?"uv":`uv${x}`}function A(x,w,b,R,Q){let K=R.fog,q=Q.geometry,k=x.isMeshStandardMaterial?R.environment:null,tt=(x.isMeshStandardMaterial?e:t).get(x.envMap||k),O=tt&&tt.mapping===Zs?tt.image.height:null,it=g[x.type];x.precision!==null&&(p=s.getMaxPrecision(x.precision),p!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",p,"instead."));let ht=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Et=ht!==void 0?ht.length:0,Ft=0;q.morphAttributes.position!==void 0&&(Ft=1),q.morphAttributes.normal!==void 0&&(Ft=2),q.morphAttributes.color!==void 0&&(Ft=3);let Yt,J,z,j;if(it){let Wt=Ve[it];Yt=Wt.vertexShader,J=Wt.fragmentShader}else Yt=x.vertexShader,J=x.fragmentShader,c.update(x),z=c.getVertexShaderID(x),j=c.getFragmentShaderID(x);let Z=i.getRenderTarget(),lt=i.state.buffers.depth.getReversed(),pt=Q.isInstancedMesh===!0,xt=Q.isBatchedMesh===!0,It=!!x.map,Bt=!!x.matcap,Kt=!!tt,I=!!x.aoMap,oe=!!x.lightMap,Nt=!!x.bumpMap,Gt=!!x.normalMap,Pt=!!x.displacementMap,ee=!!x.emissiveMap,yt=!!x.metalnessMap,_=!!x.roughnessMap,v=x.anisotropy>0,N=x.clearcoat>0,Y=x.dispersion>0,$=x.iridescence>0,V=x.sheen>0,wt=x.transmission>0,ot=v&&!!x.anisotropyMap,ut=N&&!!x.clearcoatMap,zt=N&&!!x.clearcoatNormalMap,et=N&&!!x.clearcoatRoughnessMap,dt=$&&!!x.iridescenceMap,_t=$&&!!x.iridescenceThicknessMap,Ct=V&&!!x.sheenColorMap,At=V&&!!x.sheenRoughnessMap,Ut=!!x.specularMap,Ht=!!x.specularColorMap,$t=!!x.specularIntensityMap,S=wt&&!!x.transmissionMap,rt=wt&&!!x.thicknessMap,X=!!x.gradientMap,W=!!x.alphaMap,ft=x.alphaTest>0,at=!!x.alphaHash,St=!!x.extensions,re=Bn;x.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(re=i.toneMapping);let he={shaderID:it,shaderType:x.type,shaderName:x.name,vertexShader:Yt,fragmentShader:J,defines:x.defines,customVertexShaderID:z,customFragmentShaderID:j,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:p,batching:xt,batchingColor:xt&&Q._colorsTexture!==null,instancing:pt,instancingColor:pt&&Q.instanceColor!==null,instancingMorph:pt&&Q.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:Z===null?i.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:bi,alphaToCoverage:!!x.alphaToCoverage,map:It,matcap:Bt,envMap:Kt,envMapMode:Kt&&tt.mapping,envMapCubeUVHeight:O,aoMap:I,lightMap:oe,bumpMap:Nt,normalMap:Gt,displacementMap:u&&Pt,emissiveMap:ee,normalMapObjectSpace:Gt&&x.normalMapType===ql,normalMapTangentSpace:Gt&&x.normalMapType===qc,metalnessMap:yt,roughnessMap:_,anisotropy:v,anisotropyMap:ot,clearcoat:N,clearcoatMap:ut,clearcoatNormalMap:zt,clearcoatRoughnessMap:et,dispersion:Y,iridescence:$,iridescenceMap:dt,iridescenceThicknessMap:_t,sheen:V,sheenColorMap:Ct,sheenRoughnessMap:At,specularMap:Ut,specularColorMap:Ht,specularIntensityMap:$t,transmission:wt,transmissionMap:S,thicknessMap:rt,gradientMap:X,opaque:x.transparent===!1&&x.blending===Ai&&x.alphaToCoverage===!1,alphaMap:W,alphaTest:ft,alphaHash:at,combine:x.combine,mapUv:It&&m(x.map.channel),aoMapUv:I&&m(x.aoMap.channel),lightMapUv:oe&&m(x.lightMap.channel),bumpMapUv:Nt&&m(x.bumpMap.channel),normalMapUv:Gt&&m(x.normalMap.channel),displacementMapUv:Pt&&m(x.displacementMap.channel),emissiveMapUv:ee&&m(x.emissiveMap.channel),metalnessMapUv:yt&&m(x.metalnessMap.channel),roughnessMapUv:_&&m(x.roughnessMap.channel),anisotropyMapUv:ot&&m(x.anisotropyMap.channel),clearcoatMapUv:ut&&m(x.clearcoatMap.channel),clearcoatNormalMapUv:zt&&m(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&m(x.clearcoatRoughnessMap.channel),iridescenceMapUv:dt&&m(x.iridescenceMap.channel),iridescenceThicknessMapUv:_t&&m(x.iridescenceThicknessMap.channel),sheenColorMapUv:Ct&&m(x.sheenColorMap.channel),sheenRoughnessMapUv:At&&m(x.sheenRoughnessMap.channel),specularMapUv:Ut&&m(x.specularMap.channel),specularColorMapUv:Ht&&m(x.specularColorMap.channel),specularIntensityMapUv:$t&&m(x.specularIntensityMap.channel),transmissionMapUv:S&&m(x.transmissionMap.channel),thicknessMapUv:rt&&m(x.thicknessMap.channel),alphaMapUv:W&&m(x.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Gt||v),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:Q.isPoints===!0&&!!q.attributes.uv&&(It||W),fog:!!K,useFog:x.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:lt,skinning:Q.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:Ft,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&b.length>0,shadowMapType:i.shadowMap.type,toneMapping:re,decodeVideoTexture:It&&x.map.isVideoTexture===!0&&Ot.getTransfer(x.map.colorSpace)===jt,decodeVideoTextureEmissive:ee&&x.emissiveMap.isVideoTexture===!0&&Ot.getTransfer(x.emissiveMap.colorSpace)===jt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ie,flipSided:x.side===pe,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:St&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(St&&x.extensions.multiDraw===!0||xt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return he.vertexUv1s=l.has(1),he.vertexUv2s=l.has(2),he.vertexUv3s=l.has(3),l.clear(),he}function f(x){let w=[];if(x.shaderID?w.push(x.shaderID):(w.push(x.customVertexShaderID),w.push(x.customFragmentShaderID)),x.defines!==void 0)for(let b in x.defines)w.push(b),w.push(x.defines[b]);return x.isRawShaderMaterial===!1&&(P(w,x),y(w,x),w.push(i.outputColorSpace)),w.push(x.customProgramCacheKey),w.join()}function P(x,w){x.push(w.precision),x.push(w.outputColorSpace),x.push(w.envMapMode),x.push(w.envMapCubeUVHeight),x.push(w.mapUv),x.push(w.alphaMapUv),x.push(w.lightMapUv),x.push(w.aoMapUv),x.push(w.bumpMapUv),x.push(w.normalMapUv),x.push(w.displacementMapUv),x.push(w.emissiveMapUv),x.push(w.metalnessMapUv),x.push(w.roughnessMapUv),x.push(w.anisotropyMapUv),x.push(w.clearcoatMapUv),x.push(w.clearcoatNormalMapUv),x.push(w.clearcoatRoughnessMapUv),x.push(w.iridescenceMapUv),x.push(w.iridescenceThicknessMapUv),x.push(w.sheenColorMapUv),x.push(w.sheenRoughnessMapUv),x.push(w.specularMapUv),x.push(w.specularColorMapUv),x.push(w.specularIntensityMapUv),x.push(w.transmissionMapUv),x.push(w.thicknessMapUv),x.push(w.combine),x.push(w.fogExp2),x.push(w.sizeAttenuation),x.push(w.morphTargetsCount),x.push(w.morphAttributeCount),x.push(w.numDirLights),x.push(w.numPointLights),x.push(w.numSpotLights),x.push(w.numSpotLightMaps),x.push(w.numHemiLights),x.push(w.numRectAreaLights),x.push(w.numDirLightShadows),x.push(w.numPointLightShadows),x.push(w.numSpotLightShadows),x.push(w.numSpotLightShadowsWithMaps),x.push(w.numLightProbes),x.push(w.shadowMapType),x.push(w.toneMapping),x.push(w.numClippingPlanes),x.push(w.numClipIntersection),x.push(w.depthPacking)}function y(x,w){a.disableAll(),w.supportsVertexTextures&&a.enable(0),w.instancing&&a.enable(1),w.instancingColor&&a.enable(2),w.instancingMorph&&a.enable(3),w.matcap&&a.enable(4),w.envMap&&a.enable(5),w.normalMapObjectSpace&&a.enable(6),w.normalMapTangentSpace&&a.enable(7),w.clearcoat&&a.enable(8),w.iridescence&&a.enable(9),w.alphaTest&&a.enable(10),w.vertexColors&&a.enable(11),w.vertexAlphas&&a.enable(12),w.vertexUv1s&&a.enable(13),w.vertexUv2s&&a.enable(14),w.vertexUv3s&&a.enable(15),w.vertexTangents&&a.enable(16),w.anisotropy&&a.enable(17),w.alphaHash&&a.enable(18),w.batching&&a.enable(19),w.dispersion&&a.enable(20),w.batchingColor&&a.enable(21),x.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reverseDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),x.push(a.mask)}function E(x){let w=g[x.type],b;if(w){let R=Ve[w];b=yf.clone(R.uniforms)}else b=x.uniforms;return b}function F(x,w){let b;for(let R=0,Q=h.length;R<Q;R++){let K=h[R];if(K.cacheKey===w){b=K,++b.usedTimes;break}}return b===void 0&&(b=new TA(i,w,x,r),h.push(b)),b}function C(x){if(--x.usedTimes===0){let w=h.indexOf(x);h[w]=h[h.length-1],h.pop(),x.destroy()}}function B(x){c.remove(x)}function D(){c.dispose()}return{getParameters:A,getProgramCacheKey:f,getUniforms:E,acquireProgram:F,releaseProgram:C,releaseShaderCache:B,programs:h,dispose:D}}function HA(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function QA(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Dc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ic(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d,u,p,g,m,A){let f=i[t];return f===void 0?(f={id:d.id,object:d,geometry:u,material:p,groupOrder:g,renderOrder:d.renderOrder,z:m,group:A},i[t]=f):(f.id=d.id,f.object=d,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=d.renderOrder,f.z=m,f.group=A),t++,f}function a(d,u,p,g,m,A){let f=o(d,u,p,g,m,A);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):e.push(f)}function c(d,u,p,g,m,A){let f=o(d,u,p,g,m,A);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function l(d,u){e.length>1&&e.sort(d||QA),n.length>1&&n.sort(u||Dc),s.length>1&&s.sort(u||Dc)}function h(){for(let d=t,u=i.length;d<u;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function RA(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Ic,i.set(n,[o])):s>=r.length?(o=new Ic,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function NA(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new H,color:new Rt};break;case"SpotLight":e={position:new H,direction:new H,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new H,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new H,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new H,halfWidth:new H,halfHeight:new H};break}return i[t.id]=e,e}}}function GA(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var UA=0;function zA(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function OA(i){let t=new NA,e=GA(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new H);let s=new H,r=new Zt,o=new Zt;function a(l){let h=0,d=0,u=0;for(let x=0;x<9;x++)n.probe[x].set(0,0,0);let p=0,g=0,m=0,A=0,f=0,P=0,y=0,E=0,F=0,C=0,B=0;l.sort(zA);for(let x=0,w=l.length;x<w;x++){let b=l[x],R=b.color,Q=b.intensity,K=b.distance,q=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)h+=R.r*Q,d+=R.g*Q,u+=R.b*Q;else if(b.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(b.sh.coefficients[k],Q);B++}else if(b.isDirectionalLight){let k=t.get(b);if(k.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){let tt=b.shadow,O=e.get(b);O.shadowIntensity=tt.intensity,O.shadowBias=tt.bias,O.shadowNormalBias=tt.normalBias,O.shadowRadius=tt.radius,O.shadowMapSize=tt.mapSize,n.directionalShadow[p]=O,n.directionalShadowMap[p]=q,n.directionalShadowMatrix[p]=b.shadow.matrix,P++}n.directional[p]=k,p++}else if(b.isSpotLight){let k=t.get(b);k.position.setFromMatrixPosition(b.matrixWorld),k.color.copy(R).multiplyScalar(Q),k.distance=K,k.coneCos=Math.cos(b.angle),k.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),k.decay=b.decay,n.spot[m]=k;let tt=b.shadow;if(b.map&&(n.spotLightMap[F]=b.map,F++,tt.updateMatrices(b),b.castShadow&&C++),n.spotLightMatrix[m]=tt.matrix,b.castShadow){let O=e.get(b);O.shadowIntensity=tt.intensity,O.shadowBias=tt.bias,O.shadowNormalBias=tt.normalBias,O.shadowRadius=tt.radius,O.shadowMapSize=tt.mapSize,n.spotShadow[m]=O,n.spotShadowMap[m]=q,E++}m++}else if(b.isRectAreaLight){let k=t.get(b);k.color.copy(R).multiplyScalar(Q),k.halfWidth.set(b.width*.5,0,0),k.halfHeight.set(0,b.height*.5,0),n.rectArea[A]=k,A++}else if(b.isPointLight){let k=t.get(b);if(k.color.copy(b.color).multiplyScalar(b.intensity),k.distance=b.distance,k.decay=b.decay,b.castShadow){let tt=b.shadow,O=e.get(b);O.shadowIntensity=tt.intensity,O.shadowBias=tt.bias,O.shadowNormalBias=tt.normalBias,O.shadowRadius=tt.radius,O.shadowMapSize=tt.mapSize,O.shadowCameraNear=tt.camera.near,O.shadowCameraFar=tt.camera.far,n.pointShadow[g]=O,n.pointShadowMap[g]=q,n.pointShadowMatrix[g]=b.shadow.matrix,y++}n.point[g]=k,g++}else if(b.isHemisphereLight){let k=t.get(b);k.skyColor.copy(b.color).multiplyScalar(Q),k.groundColor.copy(b.groundColor).multiplyScalar(Q),n.hemi[f]=k,f++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let D=n.hash;(D.directionalLength!==p||D.pointLength!==g||D.spotLength!==m||D.rectAreaLength!==A||D.hemiLength!==f||D.numDirectionalShadows!==P||D.numPointShadows!==y||D.numSpotShadows!==E||D.numSpotMaps!==F||D.numLightProbes!==B)&&(n.directional.length=p,n.spot.length=m,n.rectArea.length=A,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=E,n.spotShadowMap.length=E,n.directionalShadowMatrix.length=P,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=E+F-C,n.spotLightMap.length=F,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=B,D.directionalLength=p,D.pointLength=g,D.spotLength=m,D.rectAreaLength=A,D.hemiLength=f,D.numDirectionalShadows=P,D.numPointShadows=y,D.numSpotShadows=E,D.numSpotMaps=F,D.numLightProbes=B,n.version=UA++)}function c(l,h){let d=0,u=0,p=0,g=0,m=0,A=h.matrixWorldInverse;for(let f=0,P=l.length;f<P;f++){let y=l[f];if(y.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(A),d++}else if(y.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(A),E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(A),p++}else if(y.isRectAreaLight){let E=n.rectArea[g];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(A),o.identity(),r.copy(y.matrixWorld),r.premultiply(A),o.extractRotation(r),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let E=n.point[u];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(A),u++}else if(y.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(A),m++}}}return{setup:a,setupView:c,state:n}}function Sc(i){let t=new OA(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function kA(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Sc(i),t.set(s,[a])):r>=o.length?(a=new Sc(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Go=class extends Dn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Wl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Uo=class extends Dn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},KA=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,XA=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function JA(i,t,e){let n=new Yi,s=new kt,r=new kt,o=new qt,a=new Go({depthPacking:jl}),c=new Uo,l={},h=e.maxTextureSize,d={[Cn]:pe,[pe]:Cn,[Ie]:Ie},u=new Ze({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new kt},radius:{value:4}},vertexShader:KA,fragmentShader:XA}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let g=new ke;g.setAttribute("position",new we(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new Dt(g,u),A=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gc;let f=this.type;this.render=function(C,B,D){if(A.enabled===!1||A.autoUpdate===!1&&A.needsUpdate===!1||C.length===0)return;let x=i.getRenderTarget(),w=i.getActiveCubeFace(),b=i.getActiveMipmapLevel(),R=i.state;R.setBlending(_n),R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let Q=f!==cn&&this.type===cn,K=f===cn&&this.type!==cn;for(let q=0,k=C.length;q<k;q++){let tt=C[q],O=tt.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let it=O.getFrameExtents();if(s.multiply(it),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/it.x),s.x=r.x*it.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/it.y),s.y=r.y*it.y,O.mapSize.y=r.y)),O.map===null||Q===!0||K===!0){let Et=this.type!==cn?{minFilter:Te,magFilter:Te}:{};O.map!==null&&O.map.dispose(),O.map=new dn(s.x,s.y,Et),O.map.texture.name=tt.name+".shadowMap",O.camera.updateProjectionMatrix()}i.setRenderTarget(O.map),i.clear();let ht=O.getViewportCount();for(let Et=0;Et<ht;Et++){let Ft=O.getViewport(Et);o.set(r.x*Ft.x,r.y*Ft.y,r.x*Ft.z,r.y*Ft.w),R.viewport(o),O.updateMatrices(tt,Et),n=O.getFrustum(),E(B,D,O.camera,tt,this.type)}O.isPointLightShadow!==!0&&this.type===cn&&P(O,D),O.needsUpdate=!1}f=this.type,A.needsUpdate=!1,i.setRenderTarget(x,w,b)};function P(C,B){let D=t.update(m);u.defines.VSM_SAMPLES!==C.blurSamples&&(u.defines.VSM_SAMPLES=C.blurSamples,p.defines.VSM_SAMPLES=C.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new dn(s.x,s.y)),u.uniforms.shadow_pass.value=C.map.texture,u.uniforms.resolution.value=C.mapSize,u.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(B,null,D,u,m,null),p.uniforms.shadow_pass.value=C.mapPass.texture,p.uniforms.resolution.value=C.mapSize,p.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(B,null,D,p,m,null)}function y(C,B,D,x){let w=null,b=D.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(b!==void 0)w=b;else if(w=D.isPointLight===!0?c:a,i.localClippingEnabled&&B.clipShadows===!0&&Array.isArray(B.clippingPlanes)&&B.clippingPlanes.length!==0||B.displacementMap&&B.displacementScale!==0||B.alphaMap&&B.alphaTest>0||B.map&&B.alphaTest>0){let R=w.uuid,Q=B.uuid,K=l[R];K===void 0&&(K={},l[R]=K);let q=K[Q];q===void 0&&(q=w.clone(),K[Q]=q,B.addEventListener("dispose",F)),w=q}if(w.visible=B.visible,w.wireframe=B.wireframe,x===cn?w.side=B.shadowSide!==null?B.shadowSide:B.side:w.side=B.shadowSide!==null?B.shadowSide:d[B.side],w.alphaMap=B.alphaMap,w.alphaTest=B.alphaTest,w.map=B.map,w.clipShadows=B.clipShadows,w.clippingPlanes=B.clippingPlanes,w.clipIntersection=B.clipIntersection,w.displacementMap=B.displacementMap,w.displacementScale=B.displacementScale,w.displacementBias=B.displacementBias,w.wireframeLinewidth=B.wireframeLinewidth,w.linewidth=B.linewidth,D.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let R=i.properties.get(w);R.light=D}return w}function E(C,B,D,x,w){if(C.visible===!1)return;if(C.layers.test(B.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&w===cn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,C.matrixWorld);let Q=t.update(C),K=C.material;if(Array.isArray(K)){let q=Q.groups;for(let k=0,tt=q.length;k<tt;k++){let O=q[k],it=K[O.materialIndex];if(it&&it.visible){let ht=y(C,it,x,w);C.onBeforeShadow(i,C,B,D,Q,ht,O),i.renderBufferDirect(D,null,Q,ht,C,O),C.onAfterShadow(i,C,B,D,Q,ht,O)}}}else if(K.visible){let q=y(C,K,x,w);C.onBeforeShadow(i,C,B,D,Q,q,null),i.renderBufferDirect(D,null,Q,q,C,null),C.onAfterShadow(i,C,B,D,Q,q,null)}}let R=C.children;for(let Q=0,K=R.length;Q<K;Q++)E(R[Q],B,D,x,w)}function F(C){C.target.removeEventListener("dispose",F);for(let D in l){let x=l[D],w=C.target.uuid;w in x&&(x[w].dispose(),delete x[w])}}}var VA={[Or]:kr,[Kr]:Vr,[Xr]:Yr,[vi]:Jr,[kr]:Or,[Vr]:Kr,[Yr]:Xr,[Jr]:vi};function YA(i,t){function e(){let S=!1,rt=new qt,X=null,W=new qt(0,0,0,0);return{setMask:function(ft){X!==ft&&!S&&(i.colorMask(ft,ft,ft,ft),X=ft)},setLocked:function(ft){S=ft},setClear:function(ft,at,St,re,he){he===!0&&(ft*=re,at*=re,St*=re),rt.set(ft,at,St,re),W.equals(rt)===!1&&(i.clearColor(ft,at,St,re),W.copy(rt))},reset:function(){S=!1,X=null,W.set(-1,0,0,0)}}}function n(){let S=!1,rt=!1,X=null,W=null,ft=null;return{setReversed:function(at){if(rt!==at){let St=t.get("EXT_clip_control");rt?St.clipControlEXT(St.LOWER_LEFT_EXT,St.ZERO_TO_ONE_EXT):St.clipControlEXT(St.LOWER_LEFT_EXT,St.NEGATIVE_ONE_TO_ONE_EXT);let re=ft;ft=null,this.setClear(re)}rt=at},getReversed:function(){return rt},setTest:function(at){at?Z(i.DEPTH_TEST):lt(i.DEPTH_TEST)},setMask:function(at){X!==at&&!S&&(i.depthMask(at),X=at)},setFunc:function(at){if(rt&&(at=VA[at]),W!==at){switch(at){case Or:i.depthFunc(i.NEVER);break;case kr:i.depthFunc(i.ALWAYS);break;case Kr:i.depthFunc(i.LESS);break;case vi:i.depthFunc(i.LEQUAL);break;case Xr:i.depthFunc(i.EQUAL);break;case Jr:i.depthFunc(i.GEQUAL);break;case Vr:i.depthFunc(i.GREATER);break;case Yr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}W=at}},setLocked:function(at){S=at},setClear:function(at){ft!==at&&(rt&&(at=1-at),i.clearDepth(at),ft=at)},reset:function(){S=!1,X=null,W=null,ft=null,rt=!1}}}function s(){let S=!1,rt=null,X=null,W=null,ft=null,at=null,St=null,re=null,he=null;return{setTest:function(Wt){S||(Wt?Z(i.STENCIL_TEST):lt(i.STENCIL_TEST))},setMask:function(Wt){rt!==Wt&&!S&&(i.stencilMask(Wt),rt=Wt)},setFunc:function(Wt,Re,tn){(X!==Wt||W!==Re||ft!==tn)&&(i.stencilFunc(Wt,Re,tn),X=Wt,W=Re,ft=tn)},setOp:function(Wt,Re,tn){(at!==Wt||St!==Re||re!==tn)&&(i.stencilOp(Wt,Re,tn),at=Wt,St=Re,re=tn)},setLocked:function(Wt){S=Wt},setClear:function(Wt){he!==Wt&&(i.clearStencil(Wt),he=Wt)},reset:function(){S=!1,rt=null,X=null,W=null,ft=null,at=null,St=null,re=null,he=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},d={},u=new WeakMap,p=[],g=null,m=!1,A=null,f=null,P=null,y=null,E=null,F=null,C=null,B=new Rt(0,0,0),D=0,x=!1,w=null,b=null,R=null,Q=null,K=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,tt=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(O)[1]),k=tt>=1):O.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),k=tt>=2);let it=null,ht={},Et=i.getParameter(i.SCISSOR_BOX),Ft=i.getParameter(i.VIEWPORT),Yt=new qt().fromArray(Et),J=new qt().fromArray(Ft);function z(S,rt,X,W){let ft=new Uint8Array(4),at=i.createTexture();i.bindTexture(S,at),i.texParameteri(S,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(S,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let St=0;St<X;St++)S===i.TEXTURE_3D||S===i.TEXTURE_2D_ARRAY?i.texImage3D(rt,0,i.RGBA,1,1,W,0,i.RGBA,i.UNSIGNED_BYTE,ft):i.texImage2D(rt+St,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ft);return at}let j={};j[i.TEXTURE_2D]=z(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=z(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=z(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=z(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Z(i.DEPTH_TEST),o.setFunc(vi),Nt(!1),Gt(La),Z(i.CULL_FACE),I(_n);function Z(S){h[S]!==!0&&(i.enable(S),h[S]=!0)}function lt(S){h[S]!==!1&&(i.disable(S),h[S]=!1)}function pt(S,rt){return d[S]!==rt?(i.bindFramebuffer(S,rt),d[S]=rt,S===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=rt),S===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=rt),!0):!1}function xt(S,rt){let X=p,W=!1;if(S){X=u.get(rt),X===void 0&&(X=[],u.set(rt,X));let ft=S.textures;if(X.length!==ft.length||X[0]!==i.COLOR_ATTACHMENT0){for(let at=0,St=ft.length;at<St;at++)X[at]=i.COLOR_ATTACHMENT0+at;X.length=ft.length,W=!0}}else X[0]!==i.BACK&&(X[0]=i.BACK,W=!0);W&&i.drawBuffers(X)}function It(S){return g!==S?(i.useProgram(S),g=S,!0):!1}let Bt={[On]:i.FUNC_ADD,[Pl]:i.FUNC_SUBTRACT,[yl]:i.FUNC_REVERSE_SUBTRACT};Bt[_l]=i.MIN,Bt[Bl]=i.MAX;let Kt={[Cl]:i.ZERO,[bl]:i.ONE,[Dl]:i.SRC_COLOR,[Ur]:i.SRC_ALPHA,[Hl]:i.SRC_ALPHA_SATURATE,[Ll]:i.DST_COLOR,[Sl]:i.DST_ALPHA,[Il]:i.ONE_MINUS_SRC_COLOR,[zr]:i.ONE_MINUS_SRC_ALPHA,[Fl]:i.ONE_MINUS_DST_COLOR,[Tl]:i.ONE_MINUS_DST_ALPHA,[Ql]:i.CONSTANT_COLOR,[Rl]:i.ONE_MINUS_CONSTANT_COLOR,[Nl]:i.CONSTANT_ALPHA,[Gl]:i.ONE_MINUS_CONSTANT_ALPHA};function I(S,rt,X,W,ft,at,St,re,he,Wt){if(S===_n){m===!0&&(lt(i.BLEND),m=!1);return}if(m===!1&&(Z(i.BLEND),m=!0),S!==xl){if(S!==A||Wt!==x){if((f!==On||E!==On)&&(i.blendEquation(i.FUNC_ADD),f=On,E=On),Wt)switch(S){case Ai:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Fa:i.blendFunc(i.ONE,i.ONE);break;case Ha:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Qa:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",S);break}else switch(S){case Ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Fa:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ha:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Qa:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",S);break}P=null,y=null,F=null,C=null,B.set(0,0,0),D=0,A=S,x=Wt}return}ft=ft||rt,at=at||X,St=St||W,(rt!==f||ft!==E)&&(i.blendEquationSeparate(Bt[rt],Bt[ft]),f=rt,E=ft),(X!==P||W!==y||at!==F||St!==C)&&(i.blendFuncSeparate(Kt[X],Kt[W],Kt[at],Kt[St]),P=X,y=W,F=at,C=St),(re.equals(B)===!1||he!==D)&&(i.blendColor(re.r,re.g,re.b,he),B.copy(re),D=he),A=S,x=!1}function oe(S,rt){S.side===Ie?lt(i.CULL_FACE):Z(i.CULL_FACE);let X=S.side===pe;rt&&(X=!X),Nt(X),S.blending===Ai&&S.transparent===!1?I(_n):I(S.blending,S.blendEquation,S.blendSrc,S.blendDst,S.blendEquationAlpha,S.blendSrcAlpha,S.blendDstAlpha,S.blendColor,S.blendAlpha,S.premultipliedAlpha),o.setFunc(S.depthFunc),o.setTest(S.depthTest),o.setMask(S.depthWrite),r.setMask(S.colorWrite);let W=S.stencilWrite;a.setTest(W),W&&(a.setMask(S.stencilWriteMask),a.setFunc(S.stencilFunc,S.stencilRef,S.stencilFuncMask),a.setOp(S.stencilFail,S.stencilZFail,S.stencilZPass)),ee(S.polygonOffset,S.polygonOffsetFactor,S.polygonOffsetUnits),S.alphaToCoverage===!0?Z(i.SAMPLE_ALPHA_TO_COVERAGE):lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Nt(S){w!==S&&(S?i.frontFace(i.CW):i.frontFace(i.CCW),w=S)}function Gt(S){S!==Ml?(Z(i.CULL_FACE),S!==b&&(S===La?i.cullFace(i.BACK):S===El?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):lt(i.CULL_FACE),b=S}function Pt(S){S!==R&&(k&&i.lineWidth(S),R=S)}function ee(S,rt,X){S?(Z(i.POLYGON_OFFSET_FILL),(Q!==rt||K!==X)&&(i.polygonOffset(rt,X),Q=rt,K=X)):lt(i.POLYGON_OFFSET_FILL)}function yt(S){S?Z(i.SCISSOR_TEST):lt(i.SCISSOR_TEST)}function _(S){S===void 0&&(S=i.TEXTURE0+q-1),it!==S&&(i.activeTexture(S),it=S)}function v(S,rt,X){X===void 0&&(it===null?X=i.TEXTURE0+q-1:X=it);let W=ht[X];W===void 0&&(W={type:void 0,texture:void 0},ht[X]=W),(W.type!==S||W.texture!==rt)&&(it!==X&&(i.activeTexture(X),it=X),i.bindTexture(S,rt||j[S]),W.type=S,W.texture=rt)}function N(){let S=ht[it];S!==void 0&&S.type!==void 0&&(i.bindTexture(S.type,null),S.type=void 0,S.texture=void 0)}function Y(){try{i.compressedTexImage2D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function $(){try{i.compressedTexImage3D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function V(){try{i.texSubImage2D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function wt(){try{i.texSubImage3D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function ot(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function ut(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function zt(){try{i.texStorage2D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function et(){try{i.texStorage3D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function dt(){try{i.texImage2D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function _t(){try{i.texImage3D.apply(i,arguments)}catch(S){console.error("THREE.WebGLState:",S)}}function Ct(S){Yt.equals(S)===!1&&(i.scissor(S.x,S.y,S.z,S.w),Yt.copy(S))}function At(S){J.equals(S)===!1&&(i.viewport(S.x,S.y,S.z,S.w),J.copy(S))}function Ut(S,rt){let X=l.get(rt);X===void 0&&(X=new WeakMap,l.set(rt,X));let W=X.get(S);W===void 0&&(W=i.getUniformBlockIndex(rt,S.name),X.set(S,W))}function Ht(S,rt){let W=l.get(rt).get(S);c.get(rt)!==W&&(i.uniformBlockBinding(rt,W,S.__bindingPointIndex),c.set(rt,W))}function $t(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},it=null,ht={},d={},u=new WeakMap,p=[],g=null,m=!1,A=null,f=null,P=null,y=null,E=null,F=null,C=null,B=new Rt(0,0,0),D=0,x=!1,w=null,b=null,R=null,Q=null,K=null,Yt.set(0,0,i.canvas.width,i.canvas.height),J.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Z,disable:lt,bindFramebuffer:pt,drawBuffers:xt,useProgram:It,setBlending:I,setMaterial:oe,setFlipSided:Nt,setCullFace:Gt,setLineWidth:Pt,setPolygonOffset:ee,setScissorTest:yt,activeTexture:_,bindTexture:v,unbindTexture:N,compressedTexImage2D:Y,compressedTexImage3D:$,texImage2D:dt,texImage3D:_t,updateUBOMapping:Ut,uniformBlockBinding:Ht,texStorage2D:zt,texStorage3D:et,texSubImage2D:V,texSubImage3D:wt,compressedTexSubImage2D:ot,compressedTexSubImage3D:ut,scissor:Ct,viewport:At,reset:$t}}function Tc(i,t,e,n){let s=WA(n);switch(e){case Xc:return i*t;case Vc:return i*t;case Yc:return i*t*2;case ca:return i*t/s.components*s.byteLength;case la:return i*t/s.components*s.byteLength;case Wc:return i*t*2/s.components*s.byteLength;case fa:return i*t*2/s.components*s.byteLength;case Jc:return i*t*3/s.components*s.byteLength;case Oe:return i*t*4/s.components*s.byteLength;case ha:return i*t*4/s.components*s.byteLength;case Bs:case Cs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case bs:case Ds:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $r:case eo:return Math.max(i,16)*Math.max(t,8)/4;case Zr:case to:return Math.max(i,8)*Math.max(t,8)/2;case no:case io:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case so:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ro:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case oo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ao:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case co:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case lo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case fo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ho:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case uo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ao:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case po:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case go:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case mo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case vo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case wo:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Is:case Mo:case Eo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case jc:case xo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Po:case yo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function WA(i){switch(i){case un:case Oc:return{byteLength:1,components:1};case Ji:case kc:case Zi:return{byteLength:2,components:1};case oa:case aa:return{byteLength:2,components:4};case Vn:case ra:case We:return{byteLength:4,components:1};case Kc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function jA(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new kt,h=new WeakMap,d,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(_,v){return p?new OffscreenCanvas(_,v):Vi("canvas")}function m(_,v,N){let Y=1,$=yt(_);if(($.width>N||$.height>N)&&(Y=N/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&_ instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&_ instanceof ImageBitmap||typeof VideoFrame<"u"&&_ instanceof VideoFrame){let V=Math.floor(Y*$.width),wt=Math.floor(Y*$.height);d===void 0&&(d=g(V,wt));let ot=v?g(V,wt):d;return ot.width=V,ot.height=wt,ot.getContext("2d").drawImage(_,0,0,V,wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+V+"x"+wt+")."),ot}else return"data"in _&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),_;return _}function A(_){return _.generateMipmaps}function f(_){i.generateMipmap(_)}function P(_){return _.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:_.isWebGL3DRenderTarget?i.TEXTURE_3D:_.isWebGLArrayRenderTarget||_.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(_,v,N,Y,$=!1){if(_!==null){if(i[_]!==void 0)return i[_];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+_+"'")}let V=v;if(v===i.RED&&(N===i.FLOAT&&(V=i.R32F),N===i.HALF_FLOAT&&(V=i.R16F),N===i.UNSIGNED_BYTE&&(V=i.R8)),v===i.RED_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.R8UI),N===i.UNSIGNED_SHORT&&(V=i.R16UI),N===i.UNSIGNED_INT&&(V=i.R32UI),N===i.BYTE&&(V=i.R8I),N===i.SHORT&&(V=i.R16I),N===i.INT&&(V=i.R32I)),v===i.RG&&(N===i.FLOAT&&(V=i.RG32F),N===i.HALF_FLOAT&&(V=i.RG16F),N===i.UNSIGNED_BYTE&&(V=i.RG8)),v===i.RG_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RG8UI),N===i.UNSIGNED_SHORT&&(V=i.RG16UI),N===i.UNSIGNED_INT&&(V=i.RG32UI),N===i.BYTE&&(V=i.RG8I),N===i.SHORT&&(V=i.RG16I),N===i.INT&&(V=i.RG32I)),v===i.RGB_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RGB8UI),N===i.UNSIGNED_SHORT&&(V=i.RGB16UI),N===i.UNSIGNED_INT&&(V=i.RGB32UI),N===i.BYTE&&(V=i.RGB8I),N===i.SHORT&&(V=i.RGB16I),N===i.INT&&(V=i.RGB32I)),v===i.RGBA_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RGBA8UI),N===i.UNSIGNED_SHORT&&(V=i.RGBA16UI),N===i.UNSIGNED_INT&&(V=i.RGBA32UI),N===i.BYTE&&(V=i.RGBA8I),N===i.SHORT&&(V=i.RGBA16I),N===i.INT&&(V=i.RGBA32I)),v===i.RGB&&N===i.UNSIGNED_INT_5_9_9_9_REV&&(V=i.RGB9_E5),v===i.RGBA){let wt=$?$s:Ot.getTransfer(Y);N===i.FLOAT&&(V=i.RGBA32F),N===i.HALF_FLOAT&&(V=i.RGBA16F),N===i.UNSIGNED_BYTE&&(V=wt===jt?i.SRGB8_ALPHA8:i.RGBA8),N===i.UNSIGNED_SHORT_4_4_4_4&&(V=i.RGBA4),N===i.UNSIGNED_SHORT_5_5_5_1&&(V=i.RGB5_A1)}return(V===i.R16F||V===i.R32F||V===i.RG16F||V===i.RG32F||V===i.RGBA16F||V===i.RGBA32F)&&t.get("EXT_color_buffer_float"),V}function E(_,v){let N;return _?v===null||v===Vn||v===Ei?N=i.DEPTH24_STENCIL8:v===We?N=i.DEPTH32F_STENCIL8:v===Ji&&(N=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Vn||v===Ei?N=i.DEPTH_COMPONENT24:v===We?N=i.DEPTH_COMPONENT32F:v===Ji&&(N=i.DEPTH_COMPONENT16),N}function F(_,v){return A(_)===!0||_.isFramebufferTexture&&_.minFilter!==Te&&_.minFilter!==Ye?Math.log2(Math.max(v.width,v.height))+1:_.mipmaps!==void 0&&_.mipmaps.length>0?_.mipmaps.length:_.isCompressedTexture&&Array.isArray(_.image)?v.mipmaps.length:1}function C(_){let v=_.target;v.removeEventListener("dispose",C),D(v),v.isVideoTexture&&h.delete(v)}function B(_){let v=_.target;v.removeEventListener("dispose",B),w(v)}function D(_){let v=n.get(_);if(v.__webglInit===void 0)return;let N=_.source,Y=u.get(N);if(Y){let $=Y[v.__cacheKey];$.usedTimes--,$.usedTimes===0&&x(_),Object.keys(Y).length===0&&u.delete(N)}n.remove(_)}function x(_){let v=n.get(_);i.deleteTexture(v.__webglTexture);let N=_.source,Y=u.get(N);delete Y[v.__cacheKey],o.memory.textures--}function w(_){let v=n.get(_);if(_.depthTexture&&(_.depthTexture.dispose(),n.remove(_.depthTexture)),_.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(v.__webglFramebuffer[Y]))for(let $=0;$<v.__webglFramebuffer[Y].length;$++)i.deleteFramebuffer(v.__webglFramebuffer[Y][$]);else i.deleteFramebuffer(v.__webglFramebuffer[Y]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Y])}else{if(Array.isArray(v.__webglFramebuffer))for(let Y=0;Y<v.__webglFramebuffer.length;Y++)i.deleteFramebuffer(v.__webglFramebuffer[Y]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Y=0;Y<v.__webglColorRenderbuffer.length;Y++)v.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Y]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let N=_.textures;for(let Y=0,$=N.length;Y<$;Y++){let V=n.get(N[Y]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),o.memory.textures--),n.remove(N[Y])}n.remove(_)}let b=0;function R(){b=0}function Q(){let _=b;return _>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+_+" texture units while this GPU supports only "+s.maxTextures),b+=1,_}function K(_){let v=[];return v.push(_.wrapS),v.push(_.wrapT),v.push(_.wrapR||0),v.push(_.magFilter),v.push(_.minFilter),v.push(_.anisotropy),v.push(_.internalFormat),v.push(_.format),v.push(_.type),v.push(_.generateMipmaps),v.push(_.premultiplyAlpha),v.push(_.flipY),v.push(_.unpackAlignment),v.push(_.colorSpace),v.join()}function q(_,v){let N=n.get(_);if(_.isVideoTexture&&Pt(_),_.isRenderTargetTexture===!1&&_.version>0&&N.__version!==_.version){let Y=_.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(N,_,v);return}}e.bindTexture(i.TEXTURE_2D,N.__webglTexture,i.TEXTURE0+v)}function k(_,v){let N=n.get(_);if(_.version>0&&N.__version!==_.version){J(N,_,v);return}e.bindTexture(i.TEXTURE_2D_ARRAY,N.__webglTexture,i.TEXTURE0+v)}function tt(_,v){let N=n.get(_);if(_.version>0&&N.__version!==_.version){J(N,_,v);return}e.bindTexture(i.TEXTURE_3D,N.__webglTexture,i.TEXTURE0+v)}function O(_,v){let N=n.get(_);if(_.version>0&&N.__version!==_.version){z(N,_,v);return}e.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+v)}let it={[Xi]:i.REPEAT,[Xn]:i.CLAMP_TO_EDGE,[qr]:i.MIRRORED_REPEAT},ht={[Te]:i.NEAREST,[Yl]:i.NEAREST_MIPMAP_NEAREST,[is]:i.NEAREST_MIPMAP_LINEAR,[Ye]:i.LINEAR,[cr]:i.LINEAR_MIPMAP_NEAREST,[Jn]:i.LINEAR_MIPMAP_LINEAR},Et={[Zl]:i.NEVER,[rf]:i.ALWAYS,[$l]:i.LESS,[Zc]:i.LEQUAL,[tf]:i.EQUAL,[sf]:i.GEQUAL,[ef]:i.GREATER,[nf]:i.NOTEQUAL};function Ft(_,v){if(v.type===We&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===Ye||v.magFilter===cr||v.magFilter===is||v.magFilter===Jn||v.minFilter===Ye||v.minFilter===cr||v.minFilter===is||v.minFilter===Jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(_,i.TEXTURE_WRAP_S,it[v.wrapS]),i.texParameteri(_,i.TEXTURE_WRAP_T,it[v.wrapT]),(_===i.TEXTURE_3D||_===i.TEXTURE_2D_ARRAY)&&i.texParameteri(_,i.TEXTURE_WRAP_R,it[v.wrapR]),i.texParameteri(_,i.TEXTURE_MAG_FILTER,ht[v.magFilter]),i.texParameteri(_,i.TEXTURE_MIN_FILTER,ht[v.minFilter]),v.compareFunction&&(i.texParameteri(_,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(_,i.TEXTURE_COMPARE_FUNC,Et[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Te||v.minFilter!==is&&v.minFilter!==Jn||v.type===We&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let N=t.get("EXT_texture_filter_anisotropic");i.texParameterf(_,N.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Yt(_,v){let N=!1;_.__webglInit===void 0&&(_.__webglInit=!0,v.addEventListener("dispose",C));let Y=v.source,$=u.get(Y);$===void 0&&($={},u.set(Y,$));let V=K(v);if(V!==_.__cacheKey){$[V]===void 0&&($[V]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,N=!0),$[V].usedTimes++;let wt=$[_.__cacheKey];wt!==void 0&&($[_.__cacheKey].usedTimes--,wt.usedTimes===0&&x(v)),_.__cacheKey=V,_.__webglTexture=$[V].texture}return N}function J(_,v,N){let Y=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(Y=i.TEXTURE_3D);let $=Yt(_,v),V=v.source;e.bindTexture(Y,_.__webglTexture,i.TEXTURE0+N);let wt=n.get(V);if(V.version!==wt.__version||$===!0){e.activeTexture(i.TEXTURE0+N);let ot=Ot.getPrimaries(Ot.workingColorSpace),ut=v.colorSpace===yn?null:Ot.getPrimaries(v.colorSpace),zt=v.colorSpace===yn||ot===ut?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,zt);let et=m(v.image,!1,s.maxTextureSize);et=ee(v,et);let dt=r.convert(v.format,v.colorSpace),_t=r.convert(v.type),Ct=y(v.internalFormat,dt,_t,v.colorSpace,v.isVideoTexture);Ft(Y,v);let At,Ut=v.mipmaps,Ht=v.isVideoTexture!==!0,$t=wt.__version===void 0||$===!0,S=V.dataReady,rt=F(v,et);if(v.isDepthTexture)Ct=E(v.format===xi,v.type),$t&&(Ht?e.texStorage2D(i.TEXTURE_2D,1,Ct,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,Ct,et.width,et.height,0,dt,_t,null));else if(v.isDataTexture)if(Ut.length>0){Ht&&$t&&e.texStorage2D(i.TEXTURE_2D,rt,Ct,Ut[0].width,Ut[0].height);for(let X=0,W=Ut.length;X<W;X++)At=Ut[X],Ht?S&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,dt,_t,At.data):e.texImage2D(i.TEXTURE_2D,X,Ct,At.width,At.height,0,dt,_t,At.data);v.generateMipmaps=!1}else Ht?($t&&e.texStorage2D(i.TEXTURE_2D,rt,Ct,et.width,et.height),S&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,et.width,et.height,dt,_t,et.data)):e.texImage2D(i.TEXTURE_2D,0,Ct,et.width,et.height,0,dt,_t,et.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Ht&&$t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Ct,Ut[0].width,Ut[0].height,et.depth);for(let X=0,W=Ut.length;X<W;X++)if(At=Ut[X],v.format!==Oe)if(dt!==null)if(Ht){if(S)if(v.layerUpdates.size>0){let ft=Tc(At.width,At.height,v.format,v.type);for(let at of v.layerUpdates){let St=At.data.subarray(at*ft/At.data.BYTES_PER_ELEMENT,(at+1)*ft/At.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,at,At.width,At.height,1,dt,St)}v.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,At.width,At.height,et.depth,dt,At.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,X,Ct,At.width,At.height,et.depth,0,At.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?S&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,At.width,At.height,et.depth,dt,_t,At.data):e.texImage3D(i.TEXTURE_2D_ARRAY,X,Ct,At.width,At.height,et.depth,0,dt,_t,At.data)}else{Ht&&$t&&e.texStorage2D(i.TEXTURE_2D,rt,Ct,Ut[0].width,Ut[0].height);for(let X=0,W=Ut.length;X<W;X++)At=Ut[X],v.format!==Oe?dt!==null?Ht?S&&e.compressedTexSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,dt,At.data):e.compressedTexImage2D(i.TEXTURE_2D,X,Ct,At.width,At.height,0,At.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?S&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,dt,_t,At.data):e.texImage2D(i.TEXTURE_2D,X,Ct,At.width,At.height,0,dt,_t,At.data)}else if(v.isDataArrayTexture)if(Ht){if($t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Ct,et.width,et.height,et.depth),S)if(v.layerUpdates.size>0){let X=Tc(et.width,et.height,v.format,v.type);for(let W of v.layerUpdates){let ft=et.data.subarray(W*X/et.data.BYTES_PER_ELEMENT,(W+1)*X/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,W,et.width,et.height,1,dt,_t,ft)}v.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,dt,_t,et.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,et.width,et.height,et.depth,0,dt,_t,et.data);else if(v.isData3DTexture)Ht?($t&&e.texStorage3D(i.TEXTURE_3D,rt,Ct,et.width,et.height,et.depth),S&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,dt,_t,et.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,et.width,et.height,et.depth,0,dt,_t,et.data);else if(v.isFramebufferTexture){if($t)if(Ht)e.texStorage2D(i.TEXTURE_2D,rt,Ct,et.width,et.height);else{let X=et.width,W=et.height;for(let ft=0;ft<rt;ft++)e.texImage2D(i.TEXTURE_2D,ft,Ct,X,W,0,dt,_t,null),X>>=1,W>>=1}}else if(Ut.length>0){if(Ht&&$t){let X=yt(Ut[0]);e.texStorage2D(i.TEXTURE_2D,rt,Ct,X.width,X.height)}for(let X=0,W=Ut.length;X<W;X++)At=Ut[X],Ht?S&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,dt,_t,At):e.texImage2D(i.TEXTURE_2D,X,Ct,dt,_t,At);v.generateMipmaps=!1}else if(Ht){if($t){let X=yt(et);e.texStorage2D(i.TEXTURE_2D,rt,Ct,X.width,X.height)}S&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,dt,_t,et)}else e.texImage2D(i.TEXTURE_2D,0,Ct,dt,_t,et);A(v)&&f(Y),wt.__version=V.version,v.onUpdate&&v.onUpdate(v)}_.__version=v.version}function z(_,v,N){if(v.image.length!==6)return;let Y=Yt(_,v),$=v.source;e.bindTexture(i.TEXTURE_CUBE_MAP,_.__webglTexture,i.TEXTURE0+N);let V=n.get($);if($.version!==V.__version||Y===!0){e.activeTexture(i.TEXTURE0+N);let wt=Ot.getPrimaries(Ot.workingColorSpace),ot=v.colorSpace===yn?null:Ot.getPrimaries(v.colorSpace),ut=v.colorSpace===yn||wt===ot?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ut);let zt=v.isCompressedTexture||v.image[0].isCompressedTexture,et=v.image[0]&&v.image[0].isDataTexture,dt=[];for(let W=0;W<6;W++)!zt&&!et?dt[W]=m(v.image[W],!0,s.maxCubemapSize):dt[W]=et?v.image[W].image:v.image[W],dt[W]=ee(v,dt[W]);let _t=dt[0],Ct=r.convert(v.format,v.colorSpace),At=r.convert(v.type),Ut=y(v.internalFormat,Ct,At,v.colorSpace),Ht=v.isVideoTexture!==!0,$t=V.__version===void 0||Y===!0,S=$.dataReady,rt=F(v,_t);Ft(i.TEXTURE_CUBE_MAP,v);let X;if(zt){Ht&&$t&&e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Ut,_t.width,_t.height);for(let W=0;W<6;W++){X=dt[W].mipmaps;for(let ft=0;ft<X.length;ft++){let at=X[ft];v.format!==Oe?Ct!==null?Ht?S&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft,0,0,at.width,at.height,Ct,at.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft,Ut,at.width,at.height,0,at.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?S&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft,0,0,at.width,at.height,Ct,At,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft,Ut,at.width,at.height,0,Ct,At,at.data)}}}else{if(X=v.mipmaps,Ht&&$t){X.length>0&&rt++;let W=yt(dt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Ut,W.width,W.height)}for(let W=0;W<6;W++)if(et){Ht?S&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,0,0,dt[W].width,dt[W].height,Ct,At,dt[W].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,Ut,dt[W].width,dt[W].height,0,Ct,At,dt[W].data);for(let ft=0;ft<X.length;ft++){let St=X[ft].image[W].image;Ht?S&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft+1,0,0,St.width,St.height,Ct,At,St.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft+1,Ut,St.width,St.height,0,Ct,At,St.data)}}else{Ht?S&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,0,0,Ct,At,dt[W]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,Ut,Ct,At,dt[W]);for(let ft=0;ft<X.length;ft++){let at=X[ft];Ht?S&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft+1,0,0,Ct,At,at.image[W]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ft+1,Ut,Ct,At,at.image[W])}}}A(v)&&f(i.TEXTURE_CUBE_MAP),V.__version=$.version,v.onUpdate&&v.onUpdate(v)}_.__version=v.version}function j(_,v,N,Y,$,V){let wt=r.convert(N.format,N.colorSpace),ot=r.convert(N.type),ut=y(N.internalFormat,wt,ot,N.colorSpace),zt=n.get(v),et=n.get(N);if(et.__renderTarget=v,!zt.__hasExternalTextures){let dt=Math.max(1,v.width>>V),_t=Math.max(1,v.height>>V);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,V,ut,dt,_t,v.depth,0,wt,ot,null):e.texImage2D($,V,ut,dt,_t,0,wt,ot,null)}e.bindFramebuffer(i.FRAMEBUFFER,_),Gt(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,$,et.__webglTexture,0,Nt(v)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,$,et.__webglTexture,V),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Z(_,v,N){if(i.bindRenderbuffer(i.RENDERBUFFER,_),v.depthBuffer){let Y=v.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,V=E(v.stencilBuffer,$),wt=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=Nt(v);Gt(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot,V,v.width,v.height):N?i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,V,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,V,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,wt,i.RENDERBUFFER,_)}else{let Y=v.textures;for(let $=0;$<Y.length;$++){let V=Y[$],wt=r.convert(V.format,V.colorSpace),ot=r.convert(V.type),ut=y(V.internalFormat,wt,ot,V.colorSpace),zt=Nt(v);N&&Gt(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,zt,ut,v.width,v.height):Gt(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,zt,ut,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,ut,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function lt(_,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,_),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(v.depthTexture);Y.__renderTarget=v,(!Y.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),q(v.depthTexture,0);let $=Y.__webglTexture,V=Nt(v);if(v.depthTexture.format===pi)Gt(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0);else if(v.depthTexture.format===xi)Gt(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function pt(_){let v=n.get(_),N=_.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==_.depthTexture){let Y=_.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),Y){let $=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),v.__depthDisposeCallback=$}v.__boundDepthTexture=Y}if(_.depthTexture&&!v.__autoAllocateDepthBuffer){if(N)throw new Error("target.depthTexture not supported in Cube render targets");lt(v.__webglFramebuffer,_)}else if(N){v.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[Y]),v.__webglDepthbuffer[Y]===void 0)v.__webglDepthbuffer[Y]=i.createRenderbuffer(),Z(v.__webglDepthbuffer[Y],_,!1);else{let $=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,V)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),Z(v.__webglDepthbuffer,_,!1);else{let Y=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,$)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function xt(_,v,N){let Y=n.get(_);v!==void 0&&j(Y.__webglFramebuffer,_,_.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),N!==void 0&&pt(_)}function It(_){let v=_.texture,N=n.get(_),Y=n.get(v);_.addEventListener("dispose",B);let $=_.textures,V=_.isWebGLCubeRenderTarget===!0,wt=$.length>1;if(wt||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=v.version,o.memory.textures++),V){N.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(v.mipmaps&&v.mipmaps.length>0){N.__webglFramebuffer[ot]=[];for(let ut=0;ut<v.mipmaps.length;ut++)N.__webglFramebuffer[ot][ut]=i.createFramebuffer()}else N.__webglFramebuffer[ot]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){N.__webglFramebuffer=[];for(let ot=0;ot<v.mipmaps.length;ot++)N.__webglFramebuffer[ot]=i.createFramebuffer()}else N.__webglFramebuffer=i.createFramebuffer();if(wt)for(let ot=0,ut=$.length;ot<ut;ot++){let zt=n.get($[ot]);zt.__webglTexture===void 0&&(zt.__webglTexture=i.createTexture(),o.memory.textures++)}if(_.samples>0&&Gt(_)===!1){N.__webglMultisampledFramebuffer=i.createFramebuffer(),N.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,N.__webglMultisampledFramebuffer);for(let ot=0;ot<$.length;ot++){let ut=$[ot];N.__webglColorRenderbuffer[ot]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,N.__webglColorRenderbuffer[ot]);let zt=r.convert(ut.format,ut.colorSpace),et=r.convert(ut.type),dt=y(ut.internalFormat,zt,et,ut.colorSpace,_.isXRRenderTarget===!0),_t=Nt(_);i.renderbufferStorageMultisample(i.RENDERBUFFER,_t,dt,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,N.__webglColorRenderbuffer[ot])}i.bindRenderbuffer(i.RENDERBUFFER,null),_.depthBuffer&&(N.__webglDepthRenderbuffer=i.createRenderbuffer(),Z(N.__webglDepthRenderbuffer,_,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),Ft(i.TEXTURE_CUBE_MAP,v);for(let ot=0;ot<6;ot++)if(v.mipmaps&&v.mipmaps.length>0)for(let ut=0;ut<v.mipmaps.length;ut++)j(N.__webglFramebuffer[ot][ut],_,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,ut);else j(N.__webglFramebuffer[ot],_,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);A(v)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let ot=0,ut=$.length;ot<ut;ot++){let zt=$[ot],et=n.get(zt);e.bindTexture(i.TEXTURE_2D,et.__webglTexture),Ft(i.TEXTURE_2D,zt),j(N.__webglFramebuffer,_,zt,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,0),A(zt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let ot=i.TEXTURE_2D;if((_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(ot=_.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ot,Y.__webglTexture),Ft(ot,v),v.mipmaps&&v.mipmaps.length>0)for(let ut=0;ut<v.mipmaps.length;ut++)j(N.__webglFramebuffer[ut],_,v,i.COLOR_ATTACHMENT0,ot,ut);else j(N.__webglFramebuffer,_,v,i.COLOR_ATTACHMENT0,ot,0);A(v)&&f(ot),e.unbindTexture()}_.depthBuffer&&pt(_)}function Bt(_){let v=_.textures;for(let N=0,Y=v.length;N<Y;N++){let $=v[N];if(A($)){let V=P(_),wt=n.get($).__webglTexture;e.bindTexture(V,wt),f(V),e.unbindTexture()}}}let Kt=[],I=[];function oe(_){if(_.samples>0){if(Gt(_)===!1){let v=_.textures,N=_.width,Y=_.height,$=i.COLOR_BUFFER_BIT,V=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=n.get(_),ot=v.length>1;if(ot)for(let ut=0;ut<v.length;ut++)e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let ut=0;ut<v.length;ut++){if(_.resolveDepthBuffer&&(_.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),_.stencilBuffer&&_.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),ot){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,wt.__webglColorRenderbuffer[ut]);let zt=n.get(v[ut]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,zt,0)}i.blitFramebuffer(0,0,N,Y,0,0,N,Y,$,i.NEAREST),c===!0&&(Kt.length=0,I.length=0,Kt.push(i.COLOR_ATTACHMENT0+ut),_.depthBuffer&&_.resolveDepthBuffer===!1&&(Kt.push(V),I.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,I)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Kt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ot)for(let ut=0;ut<v.length;ut++){e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.RENDERBUFFER,wt.__webglColorRenderbuffer[ut]);let zt=n.get(v[ut]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ut,i.TEXTURE_2D,zt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(_.depthBuffer&&_.resolveDepthBuffer===!1&&c){let v=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Nt(_){return Math.min(s.maxSamples,_.samples)}function Gt(_){let v=n.get(_);return _.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Pt(_){let v=o.render.frame;h.get(_)!==v&&(h.set(_,v),_.update())}function ee(_,v){let N=_.colorSpace,Y=_.format,$=_.type;return _.isCompressedTexture===!0||_.isVideoTexture===!0||N!==bi&&N!==yn&&(Ot.getTransfer(N)===jt?(Y!==Oe||$!==un)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",N)),v}function yt(_){return typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement?(l.width=_.naturalWidth||_.width,l.height=_.naturalHeight||_.height):typeof VideoFrame<"u"&&_ instanceof VideoFrame?(l.width=_.displayWidth,l.height=_.displayHeight):(l.width=_.width,l.height=_.height),l}this.allocateTextureUnit=Q,this.resetTextureUnits=R,this.setTexture2D=q,this.setTexture2DArray=k,this.setTexture3D=tt,this.setTextureCube=O,this.rebindTextures=xt,this.setupRenderTarget=It,this.updateRenderTargetMipmap=Bt,this.updateMultisampleRenderTarget=oe,this.setupDepthRenderbuffer=pt,this.setupFrameBufferTexture=j,this.useMultisampledRTT=Gt}function qA(i,t){function e(n,s=yn){let r,o=Ot.getTransfer(s);if(n===un)return i.UNSIGNED_BYTE;if(n===oa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===aa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Kc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Oc)return i.BYTE;if(n===kc)return i.SHORT;if(n===Ji)return i.UNSIGNED_SHORT;if(n===ra)return i.INT;if(n===Vn)return i.UNSIGNED_INT;if(n===We)return i.FLOAT;if(n===Zi)return i.HALF_FLOAT;if(n===Xc)return i.ALPHA;if(n===Jc)return i.RGB;if(n===Oe)return i.RGBA;if(n===Vc)return i.LUMINANCE;if(n===Yc)return i.LUMINANCE_ALPHA;if(n===pi)return i.DEPTH_COMPONENT;if(n===xi)return i.DEPTH_STENCIL;if(n===ca)return i.RED;if(n===la)return i.RED_INTEGER;if(n===Wc)return i.RG;if(n===fa)return i.RG_INTEGER;if(n===ha)return i.RGBA_INTEGER;if(n===Bs||n===Cs||n===bs||n===Ds)if(o===jt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Bs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Cs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===bs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ds)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Bs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Cs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===bs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ds)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Zr||n===$r||n===to||n===eo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Zr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$r)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===to)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===eo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===no||n===io||n===so)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===no||n===io)return o===jt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===so)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ro||n===oo||n===ao||n===co||n===lo||n===fo||n===ho||n===uo||n===Ao||n===po||n===go||n===mo||n===vo||n===wo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ro)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ao)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===co)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===lo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ho)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===uo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ao)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===po)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===go)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===mo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===vo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===wo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Is||n===Mo||n===Eo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Is)return o===jt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Eo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===jc||n===xo||n===Po||n===yo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Is)return r.COMPRESSED_RED_RGTC1_EXT;if(n===xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Po)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ei?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var zo=class extends ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Se=class extends _e{constructor(){super(),this.isGroup=!0,this.type="Group"}},ZA={type:"move"},Ki=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Se,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Se,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Se,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let m of t.hand.values()){let A=e.getJointPose(m,n),f=this._getHandJoint(l,m);A!==null&&(f.matrix.fromArray(A.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=A.radius),f.visible=A!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,g=.005;l.inputState.pinching&&u>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ZA)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Se;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},$A=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,tp=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Oo=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ee,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ze({vertexShader:$A,fragmentShader:tp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Dt(new He(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ko=class extends bn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,u=null,p=null,g=null,m=new Oo,A=e.getContextAttributes(),f=null,P=null,y=[],E=[],F=new kt,C=null,B=new ye;B.viewport=new qt;let D=new ye;D.viewport=new qt;let x=[B,D],w=new zo,b=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let z=y[J];return z===void 0&&(z=new Ki,y[J]=z),z.getTargetRaySpace()},this.getControllerGrip=function(J){let z=y[J];return z===void 0&&(z=new Ki,y[J]=z),z.getGripSpace()},this.getHand=function(J){let z=y[J];return z===void 0&&(z=new Ki,y[J]=z),z.getHandSpace()};function Q(J){let z=E.indexOf(J.inputSource);if(z===-1)return;let j=y[z];j!==void 0&&(j.update(J.inputSource,J.frame,l||o),j.dispatchEvent({type:J.type,data:J.inputSource}))}function K(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",q);for(let J=0;J<y.length;J++){let z=E[J];z!==null&&(E[J]=null,y[J].disconnect(z))}b=null,R=null,m.reset(),t.setRenderTarget(f),p=null,u=null,d=null,s=null,P=null,Yt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(F.width,F.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(J){l=J},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",K),s.addEventListener("inputsourceschange",q),A.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(F),s.renderState.layers===void 0){let z={antialias:A.antialias,alpha:!0,depth:A.depth,stencil:A.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,z),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),P=new dn(p.framebufferWidth,p.framebufferHeight,{format:Oe,type:un,colorSpace:t.outputColorSpace,stencilBuffer:A.stencil})}else{let z=null,j=null,Z=null;A.depth&&(Z=A.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,z=A.stencil?xi:pi,j=A.stencil?Ei:Vn);let lt={colorFormat:e.RGBA8,depthFormat:Z,scaleFactor:r};d=new XRWebGLBinding(s,e),u=d.createProjectionLayer(lt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),P=new dn(u.textureWidth,u.textureHeight,{format:Oe,type:un,depthTexture:new Us(u.textureWidth,u.textureHeight,j,void 0,void 0,void 0,void 0,void 0,void 0,z),stencilBuffer:A.stencil,colorSpace:t.outputColorSpace,samples:A.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}P.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Yt.setContext(s),Yt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(J){for(let z=0;z<J.removed.length;z++){let j=J.removed[z],Z=E.indexOf(j);Z>=0&&(E[Z]=null,y[Z].disconnect(j))}for(let z=0;z<J.added.length;z++){let j=J.added[z],Z=E.indexOf(j);if(Z===-1){for(let pt=0;pt<y.length;pt++)if(pt>=E.length){E.push(j),Z=pt;break}else if(E[pt]===null){E[pt]=j,Z=pt;break}if(Z===-1)break}let lt=y[Z];lt&&lt.connect(j)}}let k=new H,tt=new H;function O(J,z,j){k.setFromMatrixPosition(z.matrixWorld),tt.setFromMatrixPosition(j.matrixWorld);let Z=k.distanceTo(tt),lt=z.projectionMatrix.elements,pt=j.projectionMatrix.elements,xt=lt[14]/(lt[10]-1),It=lt[14]/(lt[10]+1),Bt=(lt[9]+1)/lt[5],Kt=(lt[9]-1)/lt[5],I=(lt[8]-1)/lt[0],oe=(pt[8]+1)/pt[0],Nt=xt*I,Gt=xt*oe,Pt=Z/(-I+oe),ee=Pt*-I;if(z.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(ee),J.translateZ(Pt),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),lt[10]===-1)J.projectionMatrix.copy(z.projectionMatrix),J.projectionMatrixInverse.copy(z.projectionMatrixInverse);else{let yt=xt+Pt,_=It+Pt,v=Nt-ee,N=Gt+(Z-ee),Y=Bt*It/_*yt,$=Kt*It/_*yt;J.projectionMatrix.makePerspective(v,N,Y,$,yt,_),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function it(J,z){z===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(z.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let z=J.near,j=J.far;m.texture!==null&&(m.depthNear>0&&(z=m.depthNear),m.depthFar>0&&(j=m.depthFar)),w.near=D.near=B.near=z,w.far=D.far=B.far=j,(b!==w.near||R!==w.far)&&(s.updateRenderState({depthNear:w.near,depthFar:w.far}),b=w.near,R=w.far),B.layers.mask=J.layers.mask|2,D.layers.mask=J.layers.mask|4,w.layers.mask=B.layers.mask|D.layers.mask;let Z=J.parent,lt=w.cameras;it(w,Z);for(let pt=0;pt<lt.length;pt++)it(lt[pt],Z);lt.length===2?O(w,B,D):w.projectionMatrix.copy(B.projectionMatrix),ht(J,w,Z)};function ht(J,z,j){j===null?J.matrix.copy(z.matrixWorld):(J.matrix.copy(j.matrixWorld),J.matrix.invert(),J.matrix.multiply(z.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(z.projectionMatrix),J.projectionMatrixInverse.copy(z.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Bo*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return w},this.getFoveation=function(){if(!(u===null&&p===null))return c},this.setFoveation=function(J){c=J,u!==null&&(u.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(w)};let Et=null;function Ft(J,z){if(h=z.getViewerPose(l||o),g=z,h!==null){let j=h.views;p!==null&&(t.setRenderTargetFramebuffer(P,p.framebuffer),t.setRenderTarget(P));let Z=!1;j.length!==w.cameras.length&&(w.cameras.length=0,Z=!0);for(let pt=0;pt<j.length;pt++){let xt=j[pt],It=null;if(p!==null)It=p.getViewport(xt);else{let Kt=d.getViewSubImage(u,xt);It=Kt.viewport,pt===0&&(t.setRenderTargetTextures(P,Kt.colorTexture,u.ignoreDepthValues?void 0:Kt.depthStencilTexture),t.setRenderTarget(P))}let Bt=x[pt];Bt===void 0&&(Bt=new ye,Bt.layers.enable(pt),Bt.viewport=new qt,x[pt]=Bt),Bt.matrix.fromArray(xt.transform.matrix),Bt.matrix.decompose(Bt.position,Bt.quaternion,Bt.scale),Bt.projectionMatrix.fromArray(xt.projectionMatrix),Bt.projectionMatrixInverse.copy(Bt.projectionMatrix).invert(),Bt.viewport.set(It.x,It.y,It.width,It.height),pt===0&&(w.matrix.copy(Bt.matrix),w.matrix.decompose(w.position,w.quaternion,w.scale)),Z===!0&&w.cameras.push(Bt)}let lt=s.enabledFeatures;if(lt&&lt.includes("depth-sensing")){let pt=d.getDepthInformation(j[0]);pt&&pt.isValid&&pt.texture&&m.init(t,pt,s.renderState)}}for(let j=0;j<y.length;j++){let Z=E[j],lt=y[j];Z!==null&&lt!==void 0&&lt.update(Z,z,l||o)}Et&&Et(J,z),z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:z}),g=null}let Yt=new nl;Yt.setAnimationLoop(Ft),this.setAnimationLoop=function(J){Et=J},this.dispose=function(){}}},Un=new qe,ep=new Zt;function np(i,t){function e(A,f){A.matrixAutoUpdate===!0&&A.updateMatrix(),f.value.copy(A.matrix)}function n(A,f){f.color.getRGB(A.fogColor.value,el(i)),f.isFog?(A.fogNear.value=f.near,A.fogFar.value=f.far):f.isFogExp2&&(A.fogDensity.value=f.density)}function s(A,f,P,y,E){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(A,f):f.isMeshToonMaterial?(r(A,f),d(A,f)):f.isMeshPhongMaterial?(r(A,f),h(A,f)):f.isMeshStandardMaterial?(r(A,f),u(A,f),f.isMeshPhysicalMaterial&&p(A,f,E)):f.isMeshMatcapMaterial?(r(A,f),g(A,f)):f.isMeshDepthMaterial?r(A,f):f.isMeshDistanceMaterial?(r(A,f),m(A,f)):f.isMeshNormalMaterial?r(A,f):f.isLineBasicMaterial?(o(A,f),f.isLineDashedMaterial&&a(A,f)):f.isPointsMaterial?c(A,f,P,y):f.isSpriteMaterial?l(A,f):f.isShadowMaterial?(A.color.value.copy(f.color),A.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(A,f){A.opacity.value=f.opacity,f.color&&A.diffuse.value.copy(f.color),f.emissive&&A.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(A.map.value=f.map,e(f.map,A.mapTransform)),f.alphaMap&&(A.alphaMap.value=f.alphaMap,e(f.alphaMap,A.alphaMapTransform)),f.bumpMap&&(A.bumpMap.value=f.bumpMap,e(f.bumpMap,A.bumpMapTransform),A.bumpScale.value=f.bumpScale,f.side===pe&&(A.bumpScale.value*=-1)),f.normalMap&&(A.normalMap.value=f.normalMap,e(f.normalMap,A.normalMapTransform),A.normalScale.value.copy(f.normalScale),f.side===pe&&A.normalScale.value.negate()),f.displacementMap&&(A.displacementMap.value=f.displacementMap,e(f.displacementMap,A.displacementMapTransform),A.displacementScale.value=f.displacementScale,A.displacementBias.value=f.displacementBias),f.emissiveMap&&(A.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,A.emissiveMapTransform)),f.specularMap&&(A.specularMap.value=f.specularMap,e(f.specularMap,A.specularMapTransform)),f.alphaTest>0&&(A.alphaTest.value=f.alphaTest);let P=t.get(f),y=P.envMap,E=P.envMapRotation;y&&(A.envMap.value=y,Un.copy(E),Un.x*=-1,Un.y*=-1,Un.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Un.y*=-1,Un.z*=-1),A.envMapRotation.value.setFromMatrix4(ep.makeRotationFromEuler(Un)),A.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,A.reflectivity.value=f.reflectivity,A.ior.value=f.ior,A.refractionRatio.value=f.refractionRatio),f.lightMap&&(A.lightMap.value=f.lightMap,A.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,A.lightMapTransform)),f.aoMap&&(A.aoMap.value=f.aoMap,A.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,A.aoMapTransform))}function o(A,f){A.diffuse.value.copy(f.color),A.opacity.value=f.opacity,f.map&&(A.map.value=f.map,e(f.map,A.mapTransform))}function a(A,f){A.dashSize.value=f.dashSize,A.totalSize.value=f.dashSize+f.gapSize,A.scale.value=f.scale}function c(A,f,P,y){A.diffuse.value.copy(f.color),A.opacity.value=f.opacity,A.size.value=f.size*P,A.scale.value=y*.5,f.map&&(A.map.value=f.map,e(f.map,A.uvTransform)),f.alphaMap&&(A.alphaMap.value=f.alphaMap,e(f.alphaMap,A.alphaMapTransform)),f.alphaTest>0&&(A.alphaTest.value=f.alphaTest)}function l(A,f){A.diffuse.value.copy(f.color),A.opacity.value=f.opacity,A.rotation.value=f.rotation,f.map&&(A.map.value=f.map,e(f.map,A.mapTransform)),f.alphaMap&&(A.alphaMap.value=f.alphaMap,e(f.alphaMap,A.alphaMapTransform)),f.alphaTest>0&&(A.alphaTest.value=f.alphaTest)}function h(A,f){A.specular.value.copy(f.specular),A.shininess.value=Math.max(f.shininess,1e-4)}function d(A,f){f.gradientMap&&(A.gradientMap.value=f.gradientMap)}function u(A,f){A.metalness.value=f.metalness,f.metalnessMap&&(A.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,A.metalnessMapTransform)),A.roughness.value=f.roughness,f.roughnessMap&&(A.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,A.roughnessMapTransform)),f.envMap&&(A.envMapIntensity.value=f.envMapIntensity)}function p(A,f,P){A.ior.value=f.ior,f.sheen>0&&(A.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),A.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(A.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,A.sheenColorMapTransform)),f.sheenRoughnessMap&&(A.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,A.sheenRoughnessMapTransform))),f.clearcoat>0&&(A.clearcoat.value=f.clearcoat,A.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(A.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,A.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(A.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,A.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(A.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,A.clearcoatNormalMapTransform),A.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===pe&&A.clearcoatNormalScale.value.negate())),f.dispersion>0&&(A.dispersion.value=f.dispersion),f.iridescence>0&&(A.iridescence.value=f.iridescence,A.iridescenceIOR.value=f.iridescenceIOR,A.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],A.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(A.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,A.iridescenceMapTransform)),f.iridescenceThicknessMap&&(A.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,A.iridescenceThicknessMapTransform))),f.transmission>0&&(A.transmission.value=f.transmission,A.transmissionSamplerMap.value=P.texture,A.transmissionSamplerSize.value.set(P.width,P.height),f.transmissionMap&&(A.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,A.transmissionMapTransform)),A.thickness.value=f.thickness,f.thicknessMap&&(A.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,A.thicknessMapTransform)),A.attenuationDistance.value=f.attenuationDistance,A.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(A.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(A.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,A.anisotropyMapTransform))),A.specularIntensity.value=f.specularIntensity,A.specularColor.value.copy(f.specularColor),f.specularColorMap&&(A.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,A.specularColorMapTransform)),f.specularIntensityMap&&(A.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,A.specularIntensityMapTransform))}function g(A,f){f.matcap&&(A.matcap.value=f.matcap)}function m(A,f){let P=t.get(f).light;A.referencePosition.value.setFromMatrixPosition(P.matrixWorld),A.nearDistance.value=P.shadow.camera.near,A.farDistance.value=P.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ip(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(P,y){let E=y.program;n.uniformBlockBinding(P,E)}function l(P,y){let E=s[P.id];E===void 0&&(g(P),E=h(P),s[P.id]=E,P.addEventListener("dispose",A));let F=y.program;n.updateUBOMapping(P,F);let C=t.render.frame;r[P.id]!==C&&(u(P),r[P.id]=C)}function h(P){let y=d();P.__bindingPointIndex=y;let E=i.createBuffer(),F=P.__size,C=P.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,F,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,E),E}function d(){for(let P=0;P<a;P++)if(o.indexOf(P)===-1)return o.push(P),P;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(P){let y=s[P.id],E=P.uniforms,F=P.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let C=0,B=E.length;C<B;C++){let D=Array.isArray(E[C])?E[C]:[E[C]];for(let x=0,w=D.length;x<w;x++){let b=D[x];if(p(b,C,x,F)===!0){let R=b.__offset,Q=Array.isArray(b.value)?b.value:[b.value],K=0;for(let q=0;q<Q.length;q++){let k=Q[q],tt=m(k);typeof k=="number"||typeof k=="boolean"?(b.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,R+K,b.__data)):k.isMatrix3?(b.__data[0]=k.elements[0],b.__data[1]=k.elements[1],b.__data[2]=k.elements[2],b.__data[3]=0,b.__data[4]=k.elements[3],b.__data[5]=k.elements[4],b.__data[6]=k.elements[5],b.__data[7]=0,b.__data[8]=k.elements[6],b.__data[9]=k.elements[7],b.__data[10]=k.elements[8],b.__data[11]=0):(k.toArray(b.__data,K),K+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,R,b.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(P,y,E,F){let C=P.value,B=y+"_"+E;if(F[B]===void 0)return typeof C=="number"||typeof C=="boolean"?F[B]=C:F[B]=C.clone(),!0;{let D=F[B];if(typeof C=="number"||typeof C=="boolean"){if(D!==C)return F[B]=C,!0}else if(D.equals(C)===!1)return D.copy(C),!0}return!1}function g(P){let y=P.uniforms,E=0,F=16;for(let B=0,D=y.length;B<D;B++){let x=Array.isArray(y[B])?y[B]:[y[B]];for(let w=0,b=x.length;w<b;w++){let R=x[w],Q=Array.isArray(R.value)?R.value:[R.value];for(let K=0,q=Q.length;K<q;K++){let k=Q[K],tt=m(k),O=E%F,it=O%tt.boundary,ht=O+it;E+=it,ht!==0&&F-ht<tt.storage&&(E+=F-ht),R.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=E,E+=tt.storage}}}let C=E%F;return C>0&&(E+=F-C),P.__size=E,P.__cache={},this}function m(P){let y={boundary:0,storage:0};return typeof P=="number"||typeof P=="boolean"?(y.boundary=4,y.storage=4):P.isVector2?(y.boundary=8,y.storage=8):P.isVector3||P.isColor?(y.boundary=16,y.storage=12):P.isVector4?(y.boundary=16,y.storage=16):P.isMatrix3?(y.boundary=48,y.storage=48):P.isMatrix4?(y.boundary=64,y.storage=64):P.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",P),y}function A(P){let y=P.target;y.removeEventListener("dispose",A);let E=o.indexOf(y.__bindingPointIndex);o.splice(E,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(let P in s)i.deleteBuffer(s[P]);o=[],s={},r={}}return{bind:c,update:l,dispose:f}}var zs=class{constructor(t={}){let{canvas:e=af(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),m=new Int32Array(4),A=null,f=null,P=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ae,this.toneMapping=Bn,this.toneMappingExposure=1;let E=this,F=!1,C=0,B=0,D=null,x=-1,w=null,b=new qt,R=new qt,Q=null,K=new Rt(0),q=0,k=e.width,tt=e.height,O=1,it=null,ht=null,Et=new qt(0,0,k,tt),Ft=new qt(0,0,k,tt),Yt=!1,J=new Yi,z=!1,j=!1,Z=new Zt,lt=new Zt,pt=new H,xt=new qt,It={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Bt=!1;function Kt(){return D===null?O:1}let I=n;function oe(M,T){return e.getContext(M,T)}try{let M={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",W,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",at,!1),I===null){let T="webgl2";if(I=oe(T,M),I===null)throw oe(T)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw console.error("THREE.WebGLRenderer: "+M.message),M}let Nt,Gt,Pt,ee,yt,_,v,N,Y,$,V,wt,ot,ut,zt,et,dt,_t,Ct,At,Ut,Ht,$t,S;function rt(){Nt=new wd(I),Nt.init(),Ht=new qA(I,Nt),Gt=new dd(I,Nt,t,Ht),Pt=new YA(I,Nt),Gt.reverseDepthBuffer&&u&&Pt.buffers.depth.setReversed(!0),ee=new xd(I),yt=new HA,_=new jA(I,Nt,Pt,yt,Gt,Ht,ee),v=new pd(E),N=new vd(E),Y=new Df(I),$t=new hd(I,Y),$=new Md(I,Y,ee,$t),V=new yd(I,$,Y,ee),Ct=new Pd(I,Gt,_),et=new Ad(yt),wt=new FA(E,v,N,Nt,Gt,$t,et),ot=new np(E,yt),ut=new RA,zt=new kA(Nt),_t=new fd(E,v,N,Pt,V,p,c),dt=new JA(E,V,Gt),S=new ip(I,ee,Gt,Pt),At=new ud(I,Nt,ee),Ut=new Ed(I,Nt,ee),ee.programs=wt.programs,E.capabilities=Gt,E.extensions=Nt,E.properties=yt,E.renderLists=ut,E.shadowMap=dt,E.state=Pt,E.info=ee}rt();let X=new ko(E,I);this.xr=X,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let M=Nt.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=Nt.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(M){M!==void 0&&(O=M,this.setSize(k,tt,!1))},this.getSize=function(M){return M.set(k,tt)},this.setSize=function(M,T,G=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=M,tt=T,e.width=Math.floor(M*O),e.height=Math.floor(T*O),G===!0&&(e.style.width=M+"px",e.style.height=T+"px"),this.setViewport(0,0,M,T)},this.getDrawingBufferSize=function(M){return M.set(k*O,tt*O).floor()},this.setDrawingBufferSize=function(M,T,G){k=M,tt=T,O=G,e.width=Math.floor(M*G),e.height=Math.floor(T*G),this.setViewport(0,0,M,T)},this.getCurrentViewport=function(M){return M.copy(b)},this.getViewport=function(M){return M.copy(Et)},this.setViewport=function(M,T,G,U){M.isVector4?Et.set(M.x,M.y,M.z,M.w):Et.set(M,T,G,U),Pt.viewport(b.copy(Et).multiplyScalar(O).round())},this.getScissor=function(M){return M.copy(Ft)},this.setScissor=function(M,T,G,U){M.isVector4?Ft.set(M.x,M.y,M.z,M.w):Ft.set(M,T,G,U),Pt.scissor(R.copy(Ft).multiplyScalar(O).round())},this.getScissorTest=function(){return Yt},this.setScissorTest=function(M){Pt.setScissorTest(Yt=M)},this.setOpaqueSort=function(M){it=M},this.setTransparentSort=function(M){ht=M},this.getClearColor=function(M){return M.copy(_t.getClearColor())},this.setClearColor=function(){_t.setClearColor.apply(_t,arguments)},this.getClearAlpha=function(){return _t.getClearAlpha()},this.setClearAlpha=function(){_t.setClearAlpha.apply(_t,arguments)},this.clear=function(M=!0,T=!0,G=!0){let U=0;if(M){let L=!1;if(D!==null){let nt=D.texture.format;L=nt===ha||nt===fa||nt===la}if(L){let nt=D.texture.type,ct=nt===un||nt===Vn||nt===Ji||nt===Ei||nt===oa||nt===aa,gt=_t.getClearColor(),mt=_t.getClearAlpha(),bt=gt.r,Tt=gt.g,vt=gt.b;ct?(g[0]=bt,g[1]=Tt,g[2]=vt,g[3]=mt,I.clearBufferuiv(I.COLOR,0,g)):(m[0]=bt,m[1]=Tt,m[2]=vt,m[3]=mt,I.clearBufferiv(I.COLOR,0,m))}else U|=I.COLOR_BUFFER_BIT}T&&(U|=I.DEPTH_BUFFER_BIT),G&&(U|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(U)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",W,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",at,!1),ut.dispose(),zt.dispose(),yt.dispose(),v.dispose(),N.dispose(),V.dispose(),$t.dispose(),S.dispose(),wt.dispose(),X.dispose(),X.removeEventListener("sessionstart",_a),X.removeEventListener("sessionend",Ba),Fn.stop()};function W(M){M.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),F=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),F=!1;let M=ee.autoReset,T=dt.enabled,G=dt.autoUpdate,U=dt.needsUpdate,L=dt.type;rt(),ee.autoReset=M,dt.enabled=T,dt.autoUpdate=G,dt.needsUpdate=U,dt.type=L}function at(M){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function St(M){let T=M.target;T.removeEventListener("dispose",St),re(T)}function re(M){he(M),yt.remove(M)}function he(M){let T=yt.get(M).programs;T!==void 0&&(T.forEach(function(G){wt.releaseProgram(G)}),M.isShaderMaterial&&wt.releaseShaderCache(M))}this.renderBufferDirect=function(M,T,G,U,L,nt){T===null&&(T=It);let ct=L.isMesh&&L.matrixWorld.determinant()<0,gt=ml(M,T,G,U,L);Pt.setMaterial(U,ct);let mt=G.index,bt=1;if(U.wireframe===!0){if(mt=$.getWireframeAttribute(G),mt===void 0)return;bt=2}let Tt=G.drawRange,vt=G.attributes.position,Xt=Tt.start*bt,te=(Tt.start+Tt.count)*bt;nt!==null&&(Xt=Math.max(Xt,nt.start*bt),te=Math.min(te,(nt.start+nt.count)*bt)),mt!==null?(Xt=Math.max(Xt,0),te=Math.min(te,mt.count)):vt!=null&&(Xt=Math.max(Xt,0),te=Math.min(te,vt.count));let ne=te-Xt;if(ne<0||ne===1/0)return;$t.setup(L,U,gt,G,mt);let xe,Jt=At;if(mt!==null&&(xe=Y.get(mt),Jt=Ut,Jt.setIndex(xe)),L.isMesh)U.wireframe===!0?(Pt.setLineWidth(U.wireframeLinewidth*Kt()),Jt.setMode(I.LINES)):Jt.setMode(I.TRIANGLES);else if(L.isLine){let Mt=U.linewidth;Mt===void 0&&(Mt=1),Pt.setLineWidth(Mt*Kt()),L.isLineSegments?Jt.setMode(I.LINES):L.isLineLoop?Jt.setMode(I.LINE_LOOP):Jt.setMode(I.LINE_STRIP)}else L.isPoints?Jt.setMode(I.POINTS):L.isSprite&&Jt.setMode(I.TRIANGLES);if(L.isBatchedMesh)if(L._multiDrawInstances!==null)Jt.renderMultiDrawInstances(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount,L._multiDrawInstances);else if(Nt.get("WEBGL_multi_draw"))Jt.renderMultiDraw(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount);else{let Mt=L._multiDrawStarts,en=L._multiDrawCounts,Vt=L._multiDrawCount,Ne=mt?Y.get(mt).bytesPerElement:1,qn=yt.get(U).currentProgram.getUniforms();for(let Ce=0;Ce<Vt;Ce++)qn.setValue(I,"_gl_DrawID",Ce),Jt.render(Mt[Ce]/Ne,en[Ce])}else if(L.isInstancedMesh)Jt.renderInstances(Xt,ne,L.count);else if(G.isInstancedBufferGeometry){let Mt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,en=Math.min(G.instanceCount,Mt);Jt.renderInstances(Xt,ne,en)}else Jt.render(Xt,ne)};function Wt(M,T,G){M.transparent===!0&&M.side===Ie&&M.forceSinglePass===!1?(M.side=pe,M.needsUpdate=!0,ns(M,T,G),M.side=Cn,M.needsUpdate=!0,ns(M,T,G),M.side=Ie):ns(M,T,G)}this.compile=function(M,T,G=null){G===null&&(G=M),f=zt.get(G),f.init(T),y.push(f),G.traverseVisible(function(L){L.isLight&&L.layers.test(T.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),M!==G&&M.traverseVisible(function(L){L.isLight&&L.layers.test(T.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),f.setupLights();let U=new Set;return M.traverse(function(L){if(!(L.isMesh||L.isPoints||L.isLine||L.isSprite))return;let nt=L.material;if(nt)if(Array.isArray(nt))for(let ct=0;ct<nt.length;ct++){let gt=nt[ct];Wt(gt,G,L),U.add(gt)}else Wt(nt,G,L),U.add(nt)}),y.pop(),f=null,U},this.compileAsync=function(M,T,G=null){let U=this.compile(M,T,G);return new Promise(L=>{function nt(){if(U.forEach(function(ct){yt.get(ct).currentProgram.isReady()&&U.delete(ct)}),U.size===0){L(M);return}setTimeout(nt,10)}Nt.get("KHR_parallel_shader_compile")!==null?nt():setTimeout(nt,10)})};let Re=null;function tn(M){Re&&Re(M)}function _a(){Fn.stop()}function Ba(){Fn.start()}let Fn=new nl;Fn.setAnimationLoop(tn),typeof self<"u"&&Fn.setContext(self),this.setAnimationLoop=function(M){Re=M,X.setAnimationLoop(M),M===null?Fn.stop():Fn.start()},X.addEventListener("sessionstart",_a),X.addEventListener("sessionend",Ba),this.render=function(M,T){if(T!==void 0&&T.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),T.parent===null&&T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(T),T=X.getCamera()),M.isScene===!0&&M.onBeforeRender(E,M,T,D),f=zt.get(M,y.length),f.init(T),y.push(f),lt.multiplyMatrices(T.projectionMatrix,T.matrixWorldInverse),J.setFromProjectionMatrix(lt),j=this.localClippingEnabled,z=et.init(this.clippingPlanes,j),A=ut.get(M,P.length),A.init(),P.push(A),X.enabled===!0&&X.isPresenting===!0){let nt=E.xr.getDepthSensingMesh();nt!==null&&ar(nt,T,-1/0,E.sortObjects)}ar(M,T,0,E.sortObjects),A.finish(),E.sortObjects===!0&&A.sort(it,ht),Bt=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,Bt&&_t.addToRenderList(A,M),this.info.render.frame++,z===!0&&et.beginShadows();let G=f.state.shadowsArray;dt.render(G,M,T),z===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();let U=A.opaque,L=A.transmissive;if(f.setupLights(),T.isArrayCamera){let nt=T.cameras;if(L.length>0)for(let ct=0,gt=nt.length;ct<gt;ct++){let mt=nt[ct];ba(U,L,M,mt)}Bt&&_t.render(M);for(let ct=0,gt=nt.length;ct<gt;ct++){let mt=nt[ct];Ca(A,M,mt,mt.viewport)}}else L.length>0&&ba(U,L,M,T),Bt&&_t.render(M),Ca(A,M,T);D!==null&&(_.updateMultisampleRenderTarget(D),_.updateRenderTargetMipmap(D)),M.isScene===!0&&M.onAfterRender(E,M,T),$t.resetDefaultState(),x=-1,w=null,y.pop(),y.length>0?(f=y[y.length-1],z===!0&&et.setGlobalState(E.clippingPlanes,f.state.camera)):f=null,P.pop(),P.length>0?A=P[P.length-1]:A=null};function ar(M,T,G,U){if(M.visible===!1)return;if(M.layers.test(T.layers)){if(M.isGroup)G=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(T);else if(M.isLight)f.pushLight(M),M.castShadow&&f.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||J.intersectsSprite(M)){U&&xt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(lt);let ct=V.update(M),gt=M.material;gt.visible&&A.push(M,ct,gt,G,xt.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||J.intersectsObject(M))){let ct=V.update(M),gt=M.material;if(U&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),xt.copy(M.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),xt.copy(ct.boundingSphere.center)),xt.applyMatrix4(M.matrixWorld).applyMatrix4(lt)),Array.isArray(gt)){let mt=ct.groups;for(let bt=0,Tt=mt.length;bt<Tt;bt++){let vt=mt[bt],Xt=gt[vt.materialIndex];Xt&&Xt.visible&&A.push(M,ct,Xt,G,xt.z,vt)}}else gt.visible&&A.push(M,ct,gt,G,xt.z,null)}}let nt=M.children;for(let ct=0,gt=nt.length;ct<gt;ct++)ar(nt[ct],T,G,U)}function Ca(M,T,G,U){let L=M.opaque,nt=M.transmissive,ct=M.transparent;f.setupLightsView(G),z===!0&&et.setGlobalState(E.clippingPlanes,G),U&&Pt.viewport(b.copy(U)),L.length>0&&es(L,T,G),nt.length>0&&es(nt,T,G),ct.length>0&&es(ct,T,G),Pt.buffers.depth.setTest(!0),Pt.buffers.depth.setMask(!0),Pt.buffers.color.setMask(!0),Pt.setPolygonOffset(!1)}function ba(M,T,G,U){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[U.id]===void 0&&(f.state.transmissionRenderTarget[U.id]=new dn(1,1,{generateMipmaps:!0,type:Nt.has("EXT_color_buffer_half_float")||Nt.has("EXT_color_buffer_float")?Zi:un,minFilter:Jn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ot.workingColorSpace}));let nt=f.state.transmissionRenderTarget[U.id],ct=U.viewport||b;nt.setSize(ct.z,ct.w);let gt=E.getRenderTarget();E.setRenderTarget(nt),E.getClearColor(K),q=E.getClearAlpha(),q<1&&E.setClearColor(16777215,.5),E.clear(),Bt&&_t.render(G);let mt=E.toneMapping;E.toneMapping=Bn;let bt=U.viewport;if(U.viewport!==void 0&&(U.viewport=void 0),f.setupLightsView(U),z===!0&&et.setGlobalState(E.clippingPlanes,U),es(M,G,U),_.updateMultisampleRenderTarget(nt),_.updateRenderTargetMipmap(nt),Nt.has("WEBGL_multisampled_render_to_texture")===!1){let Tt=!1;for(let vt=0,Xt=T.length;vt<Xt;vt++){let te=T[vt],ne=te.object,xe=te.geometry,Jt=te.material,Mt=te.group;if(Jt.side===Ie&&ne.layers.test(U.layers)){let en=Jt.side;Jt.side=pe,Jt.needsUpdate=!0,Da(ne,G,U,xe,Jt,Mt),Jt.side=en,Jt.needsUpdate=!0,Tt=!0}}Tt===!0&&(_.updateMultisampleRenderTarget(nt),_.updateRenderTargetMipmap(nt))}E.setRenderTarget(gt),E.setClearColor(K,q),bt!==void 0&&(U.viewport=bt),E.toneMapping=mt}function es(M,T,G){let U=T.isScene===!0?T.overrideMaterial:null;for(let L=0,nt=M.length;L<nt;L++){let ct=M[L],gt=ct.object,mt=ct.geometry,bt=U===null?ct.material:U,Tt=ct.group;gt.layers.test(G.layers)&&Da(gt,T,G,mt,bt,Tt)}}function Da(M,T,G,U,L,nt){M.onBeforeRender(E,T,G,U,L,nt),M.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),L.onBeforeRender(E,T,G,U,M,nt),L.transparent===!0&&L.side===Ie&&L.forceSinglePass===!1?(L.side=pe,L.needsUpdate=!0,E.renderBufferDirect(G,T,U,L,M,nt),L.side=Cn,L.needsUpdate=!0,E.renderBufferDirect(G,T,U,L,M,nt),L.side=Ie):E.renderBufferDirect(G,T,U,L,M,nt),M.onAfterRender(E,T,G,U,L,nt)}function ns(M,T,G){T.isScene!==!0&&(T=It);let U=yt.get(M),L=f.state.lights,nt=f.state.shadowsArray,ct=L.state.version,gt=wt.getParameters(M,L.state,nt,T,G),mt=wt.getProgramCacheKey(gt),bt=U.programs;U.environment=M.isMeshStandardMaterial?T.environment:null,U.fog=T.fog,U.envMap=(M.isMeshStandardMaterial?N:v).get(M.envMap||U.environment),U.envMapRotation=U.environment!==null&&M.envMap===null?T.environmentRotation:M.envMapRotation,bt===void 0&&(M.addEventListener("dispose",St),bt=new Map,U.programs=bt);let Tt=bt.get(mt);if(Tt!==void 0){if(U.currentProgram===Tt&&U.lightsStateVersion===ct)return Sa(M,gt),Tt}else gt.uniforms=wt.getUniforms(M),M.onBeforeCompile(gt,E),Tt=wt.acquireProgram(gt,mt),bt.set(mt,Tt),U.uniforms=gt.uniforms;let vt=U.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(vt.clippingPlanes=et.uniform),Sa(M,gt),U.needsLights=wl(M),U.lightsStateVersion=ct,U.needsLights&&(vt.ambientLightColor.value=L.state.ambient,vt.lightProbe.value=L.state.probe,vt.directionalLights.value=L.state.directional,vt.directionalLightShadows.value=L.state.directionalShadow,vt.spotLights.value=L.state.spot,vt.spotLightShadows.value=L.state.spotShadow,vt.rectAreaLights.value=L.state.rectArea,vt.ltc_1.value=L.state.rectAreaLTC1,vt.ltc_2.value=L.state.rectAreaLTC2,vt.pointLights.value=L.state.point,vt.pointLightShadows.value=L.state.pointShadow,vt.hemisphereLights.value=L.state.hemi,vt.directionalShadowMap.value=L.state.directionalShadowMap,vt.directionalShadowMatrix.value=L.state.directionalShadowMatrix,vt.spotShadowMap.value=L.state.spotShadowMap,vt.spotLightMatrix.value=L.state.spotLightMatrix,vt.spotLightMap.value=L.state.spotLightMap,vt.pointShadowMap.value=L.state.pointShadowMap,vt.pointShadowMatrix.value=L.state.pointShadowMatrix),U.currentProgram=Tt,U.uniformsList=null,Tt}function Ia(M){if(M.uniformsList===null){let T=M.currentProgram.getUniforms();M.uniformsList=mi.seqWithValue(T.seq,M.uniforms)}return M.uniformsList}function Sa(M,T){let G=yt.get(M);G.outputColorSpace=T.outputColorSpace,G.batching=T.batching,G.batchingColor=T.batchingColor,G.instancing=T.instancing,G.instancingColor=T.instancingColor,G.instancingMorph=T.instancingMorph,G.skinning=T.skinning,G.morphTargets=T.morphTargets,G.morphNormals=T.morphNormals,G.morphColors=T.morphColors,G.morphTargetsCount=T.morphTargetsCount,G.numClippingPlanes=T.numClippingPlanes,G.numIntersection=T.numClipIntersection,G.vertexAlphas=T.vertexAlphas,G.vertexTangents=T.vertexTangents,G.toneMapping=T.toneMapping}function ml(M,T,G,U,L){T.isScene!==!0&&(T=It),_.resetTextureUnits();let nt=T.fog,ct=U.isMeshStandardMaterial?T.environment:null,gt=D===null?E.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:bi,mt=(U.isMeshStandardMaterial?N:v).get(U.envMap||ct),bt=U.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Tt=!!G.attributes.tangent&&(!!U.normalMap||U.anisotropy>0),vt=!!G.morphAttributes.position,Xt=!!G.morphAttributes.normal,te=!!G.morphAttributes.color,ne=Bn;U.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(ne=E.toneMapping);let xe=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Jt=xe!==void 0?xe.length:0,Mt=yt.get(U),en=f.state.lights;if(z===!0&&(j===!0||M!==w)){let Le=M===w&&U.id===x;et.setState(U,M,Le)}let Vt=!1;U.version===Mt.__version?(Mt.needsLights&&Mt.lightsStateVersion!==en.state.version||Mt.outputColorSpace!==gt||L.isBatchedMesh&&Mt.batching===!1||!L.isBatchedMesh&&Mt.batching===!0||L.isBatchedMesh&&Mt.batchingColor===!0&&L.colorTexture===null||L.isBatchedMesh&&Mt.batchingColor===!1&&L.colorTexture!==null||L.isInstancedMesh&&Mt.instancing===!1||!L.isInstancedMesh&&Mt.instancing===!0||L.isSkinnedMesh&&Mt.skinning===!1||!L.isSkinnedMesh&&Mt.skinning===!0||L.isInstancedMesh&&Mt.instancingColor===!0&&L.instanceColor===null||L.isInstancedMesh&&Mt.instancingColor===!1&&L.instanceColor!==null||L.isInstancedMesh&&Mt.instancingMorph===!0&&L.morphTexture===null||L.isInstancedMesh&&Mt.instancingMorph===!1&&L.morphTexture!==null||Mt.envMap!==mt||U.fog===!0&&Mt.fog!==nt||Mt.numClippingPlanes!==void 0&&(Mt.numClippingPlanes!==et.numPlanes||Mt.numIntersection!==et.numIntersection)||Mt.vertexAlphas!==bt||Mt.vertexTangents!==Tt||Mt.morphTargets!==vt||Mt.morphNormals!==Xt||Mt.morphColors!==te||Mt.toneMapping!==ne||Mt.morphTargetsCount!==Jt)&&(Vt=!0):(Vt=!0,Mt.__version=U.version);let Ne=Mt.currentProgram;Vt===!0&&(Ne=ns(U,T,L));let qn=!1,Ce=!1,Ti=!1,ie=Ne.getUniforms(),Je=Mt.uniforms;if(Pt.useProgram(Ne.program)&&(qn=!0,Ce=!0,Ti=!0),U.id!==x&&(x=U.id,Ce=!0),qn||w!==M){Pt.buffers.depth.getReversed()?(Z.copy(M.projectionMatrix),lf(Z),ff(Z),ie.setValue(I,"projectionMatrix",Z)):ie.setValue(I,"projectionMatrix",M.projectionMatrix),ie.setValue(I,"viewMatrix",M.matrixWorldInverse);let gn=ie.map.cameraPosition;gn!==void 0&&gn.setValue(I,pt.setFromMatrixPosition(M.matrixWorld)),Gt.logarithmicDepthBuffer&&ie.setValue(I,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(U.isMeshPhongMaterial||U.isMeshToonMaterial||U.isMeshLambertMaterial||U.isMeshBasicMaterial||U.isMeshStandardMaterial||U.isShaderMaterial)&&ie.setValue(I,"isOrthographic",M.isOrthographicCamera===!0),w!==M&&(w=M,Ce=!0,Ti=!0)}if(L.isSkinnedMesh){ie.setOptional(I,L,"bindMatrix"),ie.setOptional(I,L,"bindMatrixInverse");let Le=L.skeleton;Le&&(Le.boneTexture===null&&Le.computeBoneTexture(),ie.setValue(I,"boneTexture",Le.boneTexture,_))}L.isBatchedMesh&&(ie.setOptional(I,L,"batchingTexture"),ie.setValue(I,"batchingTexture",L._matricesTexture,_),ie.setOptional(I,L,"batchingIdTexture"),ie.setValue(I,"batchingIdTexture",L._indirectTexture,_),ie.setOptional(I,L,"batchingColorTexture"),L._colorsTexture!==null&&ie.setValue(I,"batchingColorTexture",L._colorsTexture,_));let Li=G.morphAttributes;if((Li.position!==void 0||Li.normal!==void 0||Li.color!==void 0)&&Ct.update(L,G,Ne),(Ce||Mt.receiveShadow!==L.receiveShadow)&&(Mt.receiveShadow=L.receiveShadow,ie.setValue(I,"receiveShadow",L.receiveShadow)),U.isMeshGouraudMaterial&&U.envMap!==null&&(Je.envMap.value=mt,Je.flipEnvMap.value=mt.isCubeTexture&&mt.isRenderTargetTexture===!1?-1:1),U.isMeshStandardMaterial&&U.envMap===null&&T.environment!==null&&(Je.envMapIntensity.value=T.environmentIntensity),Ce&&(ie.setValue(I,"toneMappingExposure",E.toneMappingExposure),Mt.needsLights&&vl(Je,Ti),nt&&U.fog===!0&&ot.refreshFogUniforms(Je,nt),ot.refreshMaterialUniforms(Je,U,O,tt,f.state.transmissionRenderTarget[M.id]),mi.upload(I,Ia(Mt),Je,_)),U.isShaderMaterial&&U.uniformsNeedUpdate===!0&&(mi.upload(I,Ia(Mt),Je,_),U.uniformsNeedUpdate=!1),U.isSpriteMaterial&&ie.setValue(I,"center",L.center),ie.setValue(I,"modelViewMatrix",L.modelViewMatrix),ie.setValue(I,"normalMatrix",L.normalMatrix),ie.setValue(I,"modelMatrix",L.matrixWorld),U.isShaderMaterial||U.isRawShaderMaterial){let Le=U.uniformsGroups;for(let gn=0,mn=Le.length;gn<mn;gn++){let Ta=Le[gn];S.update(Ta,Ne),S.bind(Ta,Ne)}}return Ne}function vl(M,T){M.ambientLightColor.needsUpdate=T,M.lightProbe.needsUpdate=T,M.directionalLights.needsUpdate=T,M.directionalLightShadows.needsUpdate=T,M.pointLights.needsUpdate=T,M.pointLightShadows.needsUpdate=T,M.spotLights.needsUpdate=T,M.spotLightShadows.needsUpdate=T,M.rectAreaLights.needsUpdate=T,M.hemisphereLights.needsUpdate=T}function wl(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(M,T,G){yt.get(M.texture).__webglTexture=T,yt.get(M.depthTexture).__webglTexture=G;let U=yt.get(M);U.__hasExternalTextures=!0,U.__autoAllocateDepthBuffer=G===void 0,U.__autoAllocateDepthBuffer||Nt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),U.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(M,T){let G=yt.get(M);G.__webglFramebuffer=T,G.__useDefaultFramebuffer=T===void 0},this.setRenderTarget=function(M,T=0,G=0){D=M,C=T,B=G;let U=!0,L=null,nt=!1,ct=!1;if(M){let mt=yt.get(M);if(mt.__useDefaultFramebuffer!==void 0)Pt.bindFramebuffer(I.FRAMEBUFFER,null),U=!1;else if(mt.__webglFramebuffer===void 0)_.setupRenderTarget(M);else if(mt.__hasExternalTextures)_.rebindTextures(M,yt.get(M.texture).__webglTexture,yt.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let vt=M.depthTexture;if(mt.__boundDepthTexture!==vt){if(vt!==null&&yt.has(vt)&&(M.width!==vt.image.width||M.height!==vt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");_.setupDepthRenderbuffer(M)}}let bt=M.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(ct=!0);let Tt=yt.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Tt[T])?L=Tt[T][G]:L=Tt[T],nt=!0):M.samples>0&&_.useMultisampledRTT(M)===!1?L=yt.get(M).__webglMultisampledFramebuffer:Array.isArray(Tt)?L=Tt[G]:L=Tt,b.copy(M.viewport),R.copy(M.scissor),Q=M.scissorTest}else b.copy(Et).multiplyScalar(O).floor(),R.copy(Ft).multiplyScalar(O).floor(),Q=Yt;if(Pt.bindFramebuffer(I.FRAMEBUFFER,L)&&U&&Pt.drawBuffers(M,L),Pt.viewport(b),Pt.scissor(R),Pt.setScissorTest(Q),nt){let mt=yt.get(M.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+T,mt.__webglTexture,G)}else if(ct){let mt=yt.get(M.texture),bt=T||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,mt.__webglTexture,G||0,bt)}x=-1},this.readRenderTargetPixels=function(M,T,G,U,L,nt,ct){if(!(M&&M.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=yt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ct!==void 0&&(gt=gt[ct]),gt){Pt.bindFramebuffer(I.FRAMEBUFFER,gt);try{let mt=M.texture,bt=mt.format,Tt=mt.type;if(!Gt.textureFormatReadable(bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(Tt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}T>=0&&T<=M.width-U&&G>=0&&G<=M.height-L&&I.readPixels(T,G,U,L,Ht.convert(bt),Ht.convert(Tt),nt)}finally{let mt=D!==null?yt.get(D).__webglFramebuffer:null;Pt.bindFramebuffer(I.FRAMEBUFFER,mt)}}},this.readRenderTargetPixelsAsync=async function(M,T,G,U,L,nt,ct){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=yt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ct!==void 0&&(gt=gt[ct]),gt){let mt=M.texture,bt=mt.format,Tt=mt.type;if(!Gt.textureFormatReadable(bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(Tt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(T>=0&&T<=M.width-U&&G>=0&&G<=M.height-L){Pt.bindFramebuffer(I.FRAMEBUFFER,gt);let vt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,vt),I.bufferData(I.PIXEL_PACK_BUFFER,nt.byteLength,I.STREAM_READ),I.readPixels(T,G,U,L,Ht.convert(bt),Ht.convert(Tt),0);let Xt=D!==null?yt.get(D).__webglFramebuffer:null;Pt.bindFramebuffer(I.FRAMEBUFFER,Xt);let te=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await cf(I,te,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,vt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,nt),I.deleteBuffer(vt),I.deleteSync(te),nt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(M,T=null,G=0){M.isTexture!==!0&&(Oi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),T=arguments[0]||null,M=arguments[1]);let U=Math.pow(2,-G),L=Math.floor(M.image.width*U),nt=Math.floor(M.image.height*U),ct=T!==null?T.x:0,gt=T!==null?T.y:0;_.setTexture2D(M,0),I.copyTexSubImage2D(I.TEXTURE_2D,G,0,0,ct,gt,L,nt),Pt.unbindTexture()},this.copyTextureToTexture=function(M,T,G=null,U=null,L=0){M.isTexture!==!0&&(Oi("WebGLRenderer: copyTextureToTexture function signature has changed."),U=arguments[0]||null,M=arguments[1],T=arguments[2],L=arguments[3]||0,G=null);let nt,ct,gt,mt,bt,Tt,vt,Xt,te,ne=M.isCompressedTexture?M.mipmaps[L]:M.image;G!==null?(nt=G.max.x-G.min.x,ct=G.max.y-G.min.y,gt=G.isBox3?G.max.z-G.min.z:1,mt=G.min.x,bt=G.min.y,Tt=G.isBox3?G.min.z:0):(nt=ne.width,ct=ne.height,gt=ne.depth||1,mt=0,bt=0,Tt=0),U!==null?(vt=U.x,Xt=U.y,te=U.z):(vt=0,Xt=0,te=0);let xe=Ht.convert(T.format),Jt=Ht.convert(T.type),Mt;T.isData3DTexture?(_.setTexture3D(T,0),Mt=I.TEXTURE_3D):T.isDataArrayTexture||T.isCompressedArrayTexture?(_.setTexture2DArray(T,0),Mt=I.TEXTURE_2D_ARRAY):(_.setTexture2D(T,0),Mt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,T.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,T.unpackAlignment);let en=I.getParameter(I.UNPACK_ROW_LENGTH),Vt=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Ne=I.getParameter(I.UNPACK_SKIP_PIXELS),qn=I.getParameter(I.UNPACK_SKIP_ROWS),Ce=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,ne.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ne.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,mt),I.pixelStorei(I.UNPACK_SKIP_ROWS,bt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Tt);let Ti=M.isDataArrayTexture||M.isData3DTexture,ie=T.isDataArrayTexture||T.isData3DTexture;if(M.isRenderTargetTexture||M.isDepthTexture){let Je=yt.get(M),Li=yt.get(T),Le=yt.get(Je.__renderTarget),gn=yt.get(Li.__renderTarget);Pt.bindFramebuffer(I.READ_FRAMEBUFFER,Le.__webglFramebuffer),Pt.bindFramebuffer(I.DRAW_FRAMEBUFFER,gn.__webglFramebuffer);for(let mn=0;mn<gt;mn++)Ti&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,yt.get(M).__webglTexture,L,Tt+mn),M.isDepthTexture?(ie&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,yt.get(T).__webglTexture,L,te+mn),I.blitFramebuffer(mt,bt,nt,ct,vt,Xt,nt,ct,I.DEPTH_BUFFER_BIT,I.NEAREST)):ie?I.copyTexSubImage3D(Mt,L,vt,Xt,te+mn,mt,bt,nt,ct):I.copyTexSubImage2D(Mt,L,vt,Xt,te+mn,mt,bt,nt,ct);Pt.bindFramebuffer(I.READ_FRAMEBUFFER,null),Pt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else ie?M.isDataTexture||M.isData3DTexture?I.texSubImage3D(Mt,L,vt,Xt,te,nt,ct,gt,xe,Jt,ne.data):T.isCompressedArrayTexture?I.compressedTexSubImage3D(Mt,L,vt,Xt,te,nt,ct,gt,xe,ne.data):I.texSubImage3D(Mt,L,vt,Xt,te,nt,ct,gt,xe,Jt,ne):M.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,L,vt,Xt,nt,ct,xe,Jt,ne.data):M.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,L,vt,Xt,ne.width,ne.height,xe,ne.data):I.texSubImage2D(I.TEXTURE_2D,L,vt,Xt,nt,ct,xe,Jt,ne);I.pixelStorei(I.UNPACK_ROW_LENGTH,en),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Vt),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Ne),I.pixelStorei(I.UNPACK_SKIP_ROWS,qn),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ce),L===0&&T.generateMipmaps&&I.generateMipmap(Mt),Pt.unbindTexture()},this.copyTextureToTexture3D=function(M,T,G=null,U=null,L=0){return M.isTexture!==!0&&(Oi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,U=arguments[1]||null,M=arguments[2],T=arguments[3],L=arguments[4]||0),Oi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(M,T,G,U,L)},this.initRenderTarget=function(M){yt.get(M).__webglFramebuffer===void 0&&_.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?_.setTextureCube(M,0):M.isData3DTexture?_.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?_.setTexture2DArray(M,0):_.setTexture2D(M,0),Pt.unbindTexture()},this.resetState=function(){C=0,B=0,D=null,Pt.reset(),$t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=Ot._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ot._getUnpackColorSpace()}};var Bi=class extends _e{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qe,this.environmentIntensity=1,this.environmentRotation=new qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ko=class extends Ee{constructor(t=null,e=1,n=1,s,r,o,a,c,l=Te,h=Te,d,u){super(null,o,a,c,l,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Os=class extends we{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ui=new Zt,Lc=new Zt,ys=[],Fc=new An,sp=new Zt,Gi=new Dt,Ui=new Yn,ks=class extends Dt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Os(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,sp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new An),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ui),Fc.copy(t.boundingBox).applyMatrix4(ui),this.boundingBox.union(Fc)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Yn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ui),Ui.copy(t.boundingSphere).applyMatrix4(ui),this.boundingSphere.union(Ui)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Gi.geometry=this.geometry,Gi.material=this.material,Gi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ui.copy(this.boundingSphere),Ui.applyMatrix4(n),t.ray.intersectsSphere(Ui)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ui),Lc.multiplyMatrices(n,ui),Gi.matrixWorld=Lc,Gi.raycast(t,ys);for(let o=0,a=ys.length;o<a;o++){let c=ys[o];c.instanceId=r,c.object=this,e.push(c)}ys.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Os(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ko(new Float32Array(s*this.count),s,this.count,ca,We));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Wi=class extends Ee{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var In=class i extends ke{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],p=[],g=0,m=[],A=n/2,f=0;P(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Me(d,3)),this.setAttribute("normal",new Me(u,3)),this.setAttribute("uv",new Me(p,2));function P(){let E=new H,F=new H,C=0,B=(e-t)/n;for(let D=0;D<=r;D++){let x=[],w=D/r,b=w*(e-t)+t;for(let R=0;R<=s;R++){let Q=R/s,K=Q*c+a,q=Math.sin(K),k=Math.cos(K);F.x=b*q,F.y=-w*n+A,F.z=b*k,d.push(F.x,F.y,F.z),E.set(q,B,k).normalize(),u.push(E.x,E.y,E.z),p.push(Q,1-w),x.push(g++)}m.push(x)}for(let D=0;D<s;D++)for(let x=0;x<r;x++){let w=m[x][D],b=m[x+1][D],R=m[x+1][D+1],Q=m[x][D+1];(t>0||x!==0)&&(h.push(w,b,Q),C+=3),(e>0||x!==r-1)&&(h.push(b,R,Q),C+=3)}l.addGroup(f,C,0),f+=C}function y(E){let F=g,C=new kt,B=new H,D=0,x=E===!0?t:e,w=E===!0?1:-1;for(let R=1;R<=s;R++)d.push(0,A*w,0),u.push(0,w,0),p.push(.5,.5),g++;let b=g;for(let R=0;R<=s;R++){let K=R/s*c+a,q=Math.cos(K),k=Math.sin(K);B.x=x*k,B.y=A*w,B.z=x*q,d.push(B.x,B.y,B.z),u.push(0,w,0),C.x=q*.5+.5,C.y=k*.5*w+.5,p.push(C.x,C.y),g++}for(let R=0;R<s;R++){let Q=F+R,K=b+R;E===!0?h.push(K,K+1,Q):h.push(K+1,K,Q),D+=3}l.addGroup(f,D,E===!0?1:2),f+=D}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var ji=class i extends ke{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],h=new H,d=new H,u=new H;for(let p=0;p<=n;p++)for(let g=0;g<=s;g++){let m=g/s*r,A=p/n*Math.PI*2;d.x=(t+e*Math.cos(A))*Math.cos(m),d.y=(t+e*Math.cos(A))*Math.sin(m),d.z=e*Math.sin(A),a.push(d.x,d.y,d.z),h.x=t*Math.cos(m),h.y=t*Math.sin(m),u.subVectors(d,h).normalize(),c.push(u.x,u.y,u.z),l.push(g/s),l.push(p/n)}for(let p=1;p<=n;p++)for(let g=1;g<=s;g++){let m=(s+1)*p+g-1,A=(s+1)*(p-1)+g-1,f=(s+1)*(p-1)+g,P=(s+1)*p+g;o.push(m,A,P),o.push(A,f,P)}this.setIndex(o),this.setAttribute("position",new Me(a,3)),this.setAttribute("normal",new Me(c,3)),this.setAttribute("uv",new Me(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ks=class extends Dn{static get type(){return"ShadowMaterial"}constructor(t){super(),this.isShadowMaterial=!0,this.color=new Rt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};var Sn=class extends Dn{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qc,this.normalScale=new kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Xs=class extends Sn{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new kt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ve(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Rt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Rt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Rt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};function _s(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function rp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ci=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Xo=class extends Ci{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ra,endingEnd:Ra}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Na:r=t,a=2*e-n;break;case Ga:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Na:o=t,c=2*n-e;break;case Ga:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,g=(n-e)/(s-e),m=g*g,A=m*g,f=-u*A+2*u*m-u*g,P=(1+u)*A+(-1.5-2*u)*m+(-.5+u)*g+1,y=(-1-p)*A+(1.5+p)*m+.5*g,E=p*A-p*m;for(let F=0;F!==a;++F)r[F]=f*o[h+F]+P*o[l+F]+y*o[c+F]+E*o[d+F];return r}},Jo=class extends Ci{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*d+o[c+u]*h;return r}},Vo=class extends Ci{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Xe=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=_s(e,this.TimeBufferType),this.values=_s(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:_s(t.times,Array),values:_s(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Vo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Jo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Xo(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Ss:e=this.InterpolantFactoryMethodDiscrete;break;case _o:e=this.InterpolantFactoryMethodLinear;break;case lr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ss;case this.InterpolantFactoryMethodLinear:return _o;case this.InterpolantFactoryMethodSmooth:return lr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&rp(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===lr,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let d=a*n,u=d-n,p=d+n;for(let g=0;g!==n;++g){let m=e[d+g];if(m!==e[u+g]||m!==e[p+g]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let d=a*n,u=o*n;for(let p=0;p!==n;++p)e[u+p]=e[d+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Xe.prototype.TimeBufferType=Float32Array;Xe.prototype.ValueBufferType=Float32Array;Xe.prototype.DefaultInterpolation=_o;var Wn=class extends Xe{constructor(t,e,n){super(t,e,n)}};Wn.prototype.ValueTypeName="bool";Wn.prototype.ValueBufferType=Array;Wn.prototype.DefaultInterpolation=Ss;Wn.prototype.InterpolantFactoryMethodLinear=void 0;Wn.prototype.InterpolantFactoryMethodSmooth=void 0;var Yo=class extends Xe{};Yo.prototype.ValueTypeName="color";var Wo=class extends Xe{};Wo.prototype.ValueTypeName="number";var jo=class extends Ci{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)je.slerpFlat(r,0,o,l-a,o,l,c);return r}},Js=class extends Xe{InterpolantFactoryMethodLinear(t){return new jo(this.times,this.values,this.getValueSize(),t)}};Js.prototype.ValueTypeName="quaternion";Js.prototype.InterpolantFactoryMethodSmooth=void 0;var jn=class extends Xe{constructor(t,e,n){super(t,e,n)}};jn.prototype.ValueTypeName="string";jn.prototype.ValueBufferType=Array;jn.prototype.DefaultInterpolation=Ss;jn.prototype.InterpolantFactoryMethodLinear=void 0;jn.prototype.InterpolantFactoryMethodSmooth=void 0;var qo=class extends Xe{};qo.prototype.ValueTypeName="vector";var Hc={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Zo=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],g=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null}}},op=new Zo,qi=class{constructor(t){this.manager=t!==void 0?t:op,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};qi.DEFAULT_MATERIAL_NAME="__DEFAULT";var $o=class extends qi{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Hc.get(t);if(o!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0),o;let a=Vi("img");function c(){h(),Hc.add(t,this),e&&e(this),r.manager.itemEnd(t)}function l(d){h(),s&&s(d),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(t),a.src=t,a}};var Vs=class extends qi{constructor(t){super(t)}load(t,e,n,s){let r=new Ee,o=new $o(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},Ys=class extends _e{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var Nr=new Zt,Qc=new H,Rc=new H,Ws=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new kt(512,512),this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Yi,this._frameExtents=new kt(1,1),this._viewportCount=1,this._viewports=[new qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Qc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Qc),Rc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Rc),e.updateMatrixWorld(),Nr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Nr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Nc=new Zt,zi=new H,Gr=new H,ta=class extends Ws{constructor(){super(new ye(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new kt(4,2),this._viewportCount=6,this._viewports=[new qt(2,1,1,1),new qt(0,1,1,1),new qt(3,1,1,1),new qt(1,1,1,1),new qt(3,0,1,1),new qt(1,0,1,1)],this._cubeDirections=[new H(1,0,0),new H(-1,0,0),new H(0,0,1),new H(0,0,-1),new H(0,1,0),new H(0,-1,0)],this._cubeUps=[new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,0,1),new H(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),zi.setFromMatrixPosition(t.matrixWorld),n.position.copy(zi),Gr.copy(n.position),Gr.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Gr),n.updateMatrixWorld(),s.makeTranslation(-zi.x,-zi.y,-zi.z),Nc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nc)}},js=class extends Ys{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new ta}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},ea=class extends Ws{constructor(){super(new yi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qs=class extends Ys{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(_e.DEFAULT_UP),this.updateMatrix(),this.target=new _e,this.shadow=new ea}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var da="\\[\\]\\.:\\/",ap=new RegExp("["+da+"]","g"),Aa="[^"+da+"]",cp="[^"+da.replace("\\.","")+"]",lp=/((?:WC+[\/:])*)/.source.replace("WC",Aa),fp=/(WCOD+)?/.source.replace("WCOD",cp),hp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Aa),up=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Aa),dp=new RegExp("^"+lp+fp+hp+up+"$"),Ap=["material","materials","bones","map"],na=class{constructor(t,e,n){let s=n||se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},se=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(ap,"")}static parseTrackName(t){let e=dp.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Ap.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};se.Composite=na;se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};se.prototype.GetterByBindingType=[se.prototype._getValue_direct,se.prototype._getValue_array,se.prototype._getValue_arrayElement,se.prototype._getValue_toArray];se.prototype.SetterByBindingTypeAndVersioning=[[se.prototype._setValue_direct,se.prototype._setValue_direct_setNeedsUpdate,se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[se.prototype._setValue_array,se.prototype._setValue_array_setNeedsUpdate,se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[se.prototype._setValue_arrayElement,se.prototype._setValue_arrayElement_setNeedsUpdate,se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[se.prototype._setValue_fromArray,se.prototype._setValue_fromArray_setNeedsUpdate,se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ip=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var er=class extends Bi{constructor(){super();let t=new Ke;t.deleteAttribute("uv");let e=new Sn({side:pe}),n=new Sn,s=new js(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Dt(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Dt(t,n);o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),this.add(o);let a=new Dt(t,n);a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),this.add(a);let c=new Dt(t,n);c.position.set(6.167,.857,7.803),c.rotation.set(0,.561,0),c.scale.set(3.927,6.285,3.687),this.add(c);let l=new Dt(t,n);l.position.set(-2.017,.018,6.124),l.rotation.set(0,.333,0),l.scale.set(2.002,4.566,2.064),this.add(l);let h=new Dt(t,n);h.position.set(2.291,-.756,-2.621),h.rotation.set(0,-.286,0),h.scale.set(1.546,1.552,1.496),this.add(h);let d=new Dt(t,n);d.position.set(-2.193,-.369,-5.547),d.rotation.set(0,.516,0),d.scale.set(3.875,3.487,2.986),this.add(d);let u=new Dt(t,Ii(50));u.position.set(-16.116,14.37,8.208),u.scale.set(.1,2.428,2.739),this.add(u);let p=new Dt(t,Ii(50));p.position.set(-16.109,18.021,-8.207),p.scale.set(.1,2.425,2.751),this.add(p);let g=new Dt(t,Ii(17));g.position.set(14.904,12.198,-1.832),g.scale.set(.15,4.265,6.331),this.add(g);let m=new Dt(t,Ii(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let A=new Dt(t,Ii(20));A.position.set(3.235,11.486,-12.541),A.scale.set(2.5,2,.1),this.add(A);let f=new Dt(t,Ii(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function Ii(i){let t=new Be;return t.color.setScalar(i),t}var gp=matchMedia("(prefers-reduced-motion:reduce)").matches,ge=null,pa=null,al=Promise.resolve(),nr=1,Tn=null,ir=0,ga=()=>new Promise(i=>window.requestIdleCallback?requestIdleCallback(i,{timeout:400}):setTimeout(i,40)),mp=()=>new Promise(requestAnimationFrame);async function vp(i){ge||(ge=new zs({antialias:!0,alpha:!0}),ge.shadowMap.enabled=!0,ge.shadowMap.type=ia,ge.toneMapping=sa,ge.toneMappingExposure=i,ge.setPixelRatio(1),await ga()),pa||(pa=new _i(ge).fromScene(new er,.04).texture,await ga())}function ll(i,t){let e=al.then(ga).then(()=>vp(i)).then(()=>t(pa));return al=e.catch(()=>{}),e}var ma=(i,t)=>Promise.race([ge.compileAsync(i,t),new Promise(e=>setTimeout(e,3e3))]);function fl(i,t,e,n,s){let r=Math.round(e*s),o=Math.round(n*s);(ge.domElement.width!==r||ge.domElement.height!==o)&&ge.setSize(r,o,!1),ge.render(i,t)}function Si(i,t,e,n=1){fl(t,e,i.width,i.height,n);let s=i.getContext("2d");s.clearRect(0,0,i.width,i.height),s.drawImage(ge.domElement,0,0,i.width,i.height)}function wp(i){let t=ge.domElement,e=t.style;t.setAttribute("aria-hidden",!0),e.cssText=`position:absolute;margin:0;pointer-events:none;left:${i.offsetLeft}px;top:${i.offsetTop}px;width:${i.offsetWidth}px;height:${i.offsetHeight}px;border-radius:${getComputedStyle(i).borderRadius}`,i.after(t),i.style.visibility="hidden"}function cl(){Tn&&(Tn.cv.style.visibility="",ge.domElement.remove(),Tn=null)}async function hl(i,t,e,n,s){if(gp){s(1),Si(i,t,e);return}let r=()=>Math.max(nr,Math.min(1,i.offsetWidth/i.width)),o={cv:i},a=!Tn&&!ir;ir++;try{s(0),await ma(t,e),Si(i,t,e,r()),a&&!Tn&&ir===1&&i.offsetParent===i.parentElement?(Tn=o,wp(i)):cl();let c=0,l=0,h=0;for(;;){let d=await mp();c||(c=l=d);let u=d-l;l=d,u>90&&(c+=u-50),u>30?++h>=5&&nr>.5&&(nr=nr>.8?.7:.5,h=0):u&&h&&h--;let p=Math.min(1,(d-c)/n);if(s(p),p>=1)break;Tn===o?fl(t,e,i.width,i.height,r()):Si(i,t,e,r())}Si(i,t,e)}finally{ir--,Tn===o&&cl()}}var ts=new H;function Qe(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;ts.copy(t),ts[n]=0,ts.normalize();let l=.5*o/(o+a),h=1-ts.angleTo(i)/c;return Math.sign(ts[e])===1?h*l:a/(o+a)+l+l*(1-h)}var sr=class extends Ke{constructor(t=1,e=1,n=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,n/2,r),super(1,1,1,s,s,s),s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new H,c=new H,l=new H(t,e,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,u=this.attributes.uv.array,p=h.length/6,g=new H,m=.5/s;for(let A=0,f=0;A<h.length;A+=3,f+=2)switch(a.fromArray(h,A),c.copy(a),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),h[A+0]=l.x*Math.sign(a.x)+c.x*r,h[A+1]=l.y*Math.sign(a.y)+c.y*r,h[A+2]=l.z*Math.sign(a.z)+c.z*r,d[A+0]=c.x,d[A+1]=c.y,d[A+2]=c.z,Math.floor(A/p)){case 0:g.set(1,0,0),u[f+0]=Qe(g,c,"z","y",r,n),u[f+1]=1-Qe(g,c,"y","z",r,e);break;case 1:g.set(-1,0,0),u[f+0]=1-Qe(g,c,"z","y",r,n),u[f+1]=1-Qe(g,c,"y","z",r,e);break;case 2:g.set(0,1,0),u[f+0]=1-Qe(g,c,"x","z",r,t),u[f+1]=Qe(g,c,"z","x",r,n);break;case 3:g.set(0,-1,0),u[f+0]=1-Qe(g,c,"x","z",r,t),u[f+1]=1-Qe(g,c,"z","x",r,n);break;case 4:g.set(0,0,1),u[f+0]=1-Qe(g,c,"x","y",r,t),u[f+1]=1-Qe(g,c,"y","x",r,e);break;case 5:g.set(0,0,-1),u[f+0]=Qe(g,c,"x","y",r,t),u[f+1]=1-Qe(g,c,"y","x",r,e);break}}};var ul={Lettuce_3:{DarkGreen:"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"},Lettuce_4:{DarkGreen:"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"},Carrot_3:{Green:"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wgOlCTICRAMiCWkCrQKGCKUBwgOlCTICrQKGCKUBjwN3CQEBfgOqCS8A0wXWCjUAWwWmCsH/fgOqCS8AWwWmCsH/bAOYCVv/vgHXBxsBwwHXBzv/GQGGBgz/vgHXBxsBGQGGBgz/EwGGBkcBSgDDAfL/ogBdBNP/oABdBH4ASgDDAfL/oABdBH4ASQDDAV4ASAFtBkcB+wCHBZ0A/QCHBbX/SAFtBkcB/QCHBbX/TgFtBg3/+wCHBZ0AoABdBH4AogBdBNP/+wCHBZ0AogBdBNP//QCHBbX/TgFtBg3/lQH9Bmb+5QGxB6f+TgFtBg3/5QGxB6f+4QGvBzz/pQOPCTAAjwN3CQEBrQKGCKUBpQOPCTAArQKGCKUBrwKGCLEArwKGCLEAsQKGCKz/pQOPCTAAswKGCLX+TwMiCfT9ywOlCS7+swKGCLX+ywOlCS7+kwN3CV7/pQOPCTAA6QWZCjUAbQVrCqYApQOPCTAAbQVrCqYAjwN3CQEBggKuCKUBFgNPCWkCkwPRCTECggKuCKUBkwPRCTECaAOYCQMBpQOPCTAAkwN3CV7/bwVrCsL/pQOPCTAAbwVrCsL/6QWZCjUA3AGvBxsBSAFtBkcBTgFtBg3/3AGvBxsBTgFtBg3/4QGvBzz/WwWmCsH/bwVrCsL/kwN3CV7/WwWmCsH/kwN3CV7/bAOYCVv/CADMAV0ASQDDAV4AoABdBH4ACADMAV0AoABdBH4AZQBiBH4AggKuCKUBrQKGCKUBRAMiCWkCggKuCKUBRAMiCWkCFgNPCWkCiQKuCLX+swKGCLX+4QGvBzz/iQKuCLX+4QGvBzz/wwHXBzv/EwGGBkcBSAFtBkcBjQH9BvABEwGGBkcBjQH9BvABUgEYB+8BGQGGBgz/TgFtBg3//QCHBbX/GQGGBgz//QCHBbX/xQCMBbX/nAPRCS7+ywOlCS7+TwMiCfT9nAPRCS7+TwMiCfT9IANPCfT9aAOYCQMBjwN3CQEBbQVrCqYAaAOYCQMBbQVrCqYAWQWmCqYAvgHXBxsB3AGvBxsBrQKGCKUBvgHXBxsBrQKGCKUBggKuCKUBwwCMBZwA+wCHBZ0ASAFtBkcBwwCMBZwASAFtBkcBEwGGBkcBFgNPCWkCRAMiCWkCwgOlCTICFgNPCWkCwgOlCTICkwPRCTECqwHKB6f+5QGxB6f+lQH9Bmb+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",LightOrange:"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"},Carrot_4:{DarkGreen2:"a//W/qX/hf/7/mkAHQEtBO7/a//W/qX/HQEtBO7/9wD2A8r+xwQlCtX/kQIZBr//XwLRBUP+xwQlCtX/XwLRBUP+ZQSYCev8IwJoBsX/8QEgBkv+9wD2A8r+IwJoBsX/9wD2A8r+HQEtBO7/MgQpCuf8kwS1Cs3/8gXlC8v+MgQpCuf88gXlC8v+vwWcC0b9iQVGC9H7vwWcC0b9qAc2Daz9iQVGC9H7qAc2Daz9YQfjDHX8iAfkDJr6gAYADHD6iQVGC9H7iAfkDJr6iQVGC9H7YQfjDHX8qAc2Daz9tAdbDe/+4go0Dur9qAc2Daz94go0Dur9mQsmDhL9lQhmDacApgejDDgBYAZ+C04AlQhmDacAYAZ+C04A9Qe/DPb+qAc2Daz9mQsmDhL9sQrtDXX8qAc2Daz9sQrtDXX8YQfjDHX85/+E/pz/awGrA8L+kQHiA+b/5/+E/pz/kQHiA+b/AQCp/mAAkwS1Cs3/IwJoBsX/kQIZBr//kwS1Cs3/kQIZBr//xwQlCtX/kQIZBr//kQHiA+b/awGrA8L+kQIZBr//awGrA8L+XwLRBUP+6AedDLL99Qe/DPb+YAZ+C04A6AedDLL9YAZ+C04AOgY2C9T+OgY2C9T+BwbsClH96AedDLL9ygWmCtb7wgZdC3b6ygdDDKD6ygWmCtb7ygdDDKD6oQdHDHn86AedDLL9pAttDSH97Qp6Dfn96AedDLL97Qp6Dfn99Qe/DPb+HwYeDEgAZAdHDTIBUwgHDqEAHwYeDEgAUwgHDqEAtAdbDe/+6AedDLL9oQdHDHn8vAozDYT86AedDLL9vAozDYT8pAttDSH9sQrtDXX8vAozDYT8oQdHDHn8sQrtDXX8oQdHDHn8YQfjDHX8hf/7/mkAAQCp/mAAkQHiA+b/hf/7/mkAkQHiA+b/HQEtBO7/HwYeDEgAYAZ+C04ApgejDDgBHwYeDEgApgejDDgBZAdHDTIBiQVGC9H7ygWmCtb7ZQSYCev8iQVGC9H7ZQSYCev8MgQpCuf8iAfkDJr6ygdDDKD6wgZdC3b6iAfkDJr6wgZdC3b6gAYADHD6tAdbDe/+9Qe/DPb+7Qp6Dfn9tAdbDe/+7Qp6Dfn94go0Dur9kwS1Cs3/xwQlCtX/YAZ+C04AkwS1Cs3/YAZ+C04AHwYeDEgAMgQpCuf8ZQSYCev8XwLRBUP+MgQpCuf8XwLRBUP+8QEgBkv+ZAdHDTIBpgejDDgBlQhmDacAZAdHDTIBlQhmDacAUwgHDqEAYQfjDHX8oQdHDHn8ygdDDKD6YQfjDHX8ygdDDKD6iAfkDJr6mQsmDhL9pAttDSH9vAozDYT8mQsmDhL9vAozDYT8sQrtDXX8UwgHDqEAlQhmDacA9Qe/DPb+UwgHDqEA9Qe/DPb+tAdbDe/+8QEgBkv+XwLRBUP+awGrA8L+8QEgBkv+awGrA8L+9wD2A8r+4go0Dur97Qp6Dfn9pAttDSH94go0Dur9pAttDSH9mQsmDhL9HQEtBO7/kQHiA+b/kQIZBr//HQEtBO7/kQIZBr//IwJoBsX/9wD2A8r+awGrA8L+5/+E/pz/9wD2A8r+5/+E/pz/a//W/qX/gAYADHD6wgZdC3b6ygWmCtb7gAYADHD6ygWmCtb7iQVGC9H7vwWcC0b9iQVGC9H7MgQpCuf88gXlC8v+kwS1Cs3/HwYeDEgAqAc2Daz9vwWcC0b98gXlC8v+8gXlC8v+HwYeDEgAtAdbDe/+8gXlC8v+tAdbDe/+qAc2Daz9ygWmCtb7BwbsClH9ZQSYCev8xwQlCtX/OgY2C9T+YAZ+C04AZQSYCev8BwbsClH9OgY2C9T+ZQSYCev8OgY2C9T+xwQlCtX/6AedDLL9BwbsClH9ygWmCtb76AedDLL9ygWmCtb7oQdHDHn8kwS1Cs3/MgQpCuf88QEgBkv+kwS1Cs3/8QEgBkv+IwJoBsX/",Green:"BwAJACEBv/8NAC4APP5eB2wABwAJACEBPP5eB2wAqf5XB9wBIvxnDX//Yf1LDeYDuf2PCmcCIvxnDX//uf2PCmcCKv2VCooAKv2VCooAuf2PCmcCqf5XB9wBKv2VCooAqf5XB9wBPP5eB2wAzPv3DysFB/18DmMFYf1LDeYDzPv3DysFYf1LDeYDVPsIEBIEVPsIEBIEWfouEF8AlfiUEcwBVPsIEBIElfiUEcwBHPl/EckDo/lcEa4FHPl/EckDX/YmE3cDo/lcEa4FX/YmE3cD+Pb7EgoFEPdGE4EHg/hbEpoHo/lcEa4FEPdGE4EHo/lcEa4F+Pb7EgoFX/YmE3cDG/YdE80BAfLDE6MDX/YmE3cDAfLDE6MDNvGxE9kEyPmLD0j/q/oYDnz+s/vkDJz/yPmLD0j/s/vkDJz/IfppD2wAt/TDEq//6vXgEdn+2PfKEOr/t/TDEq//2PfKEOr/3PVWEtoBX/YmE3cDNvGxE9kEgPKvE4IFX/YmE3cDgPKvE4IF+Pb7EgoFWfouEF8AVPsIEBIEYf1LDeYDWfouEF8AYf1LDeYDIvxnDX//a//D/08BF/4aBwcCqv0hB5gAa//D/08Bqv0hB5gAI//H/1wAs/vkDJz/ovxgCrIAMf1aCo8Cs/vkDJz/Mf1aCo8C8fzCDAUEovxgCrIAqv0hB5gAF/4aBwcCovxgCrIAF/4aBwcCMf1aCo8C8fzCDAUElPzYDYEFX/tMD0UF8fzCDAUEX/tMD0UFHPtCDxwEHvZmEoUD3PVWEtoB2PfKEOr/HvZmEoUD2PfKEOr/T/iyENUBT/iyENUB1vieENEDHvZmEoUDZPmNELsFQfiDEacHzvZwEo4HZPmNELsFzvZwEo4HuPY0EhcFHvZmEoUDOvHHEtQEBvLZEp4DHvZmEoUDBvLZEp4D3PVWEtoBGPiZEd3/LPa3Esv++PSYE6H/GPiZEd3/+PSYE6H/G/YdE80BHvZmEoUDuPY0EhcFhfLGEnwFHvZmEoUDhfLGEnwFOvHHEtQEIfppD2wAs/vkDJz/8fzCDAUEIfppD2wA8fzCDAUEHPtCDxwEgPKvE4IFhfLGEnwFuPY0EhcFgPKvE4IFuPY0EhcF+Pb7EgoFv/8NAC4AI//H/1wAqv0hB5gAv/8NAC4Aqv0hB5gAPP5eB2wAGPiZEd3/2PfKEOr/6vXgEdn+GPiZEd3/6vXgEdn+LPa3Esv+o/lcEa4FZPmNELsFHPtCDxwEo/lcEa4FHPtCDxwEVPsIEBIEIvxnDX//s/vkDJz/q/oYDnz+IvxnDX//q/oYDnz+Hvu8DmD+Yf1LDeYD8fzCDAUEMf1aCo8CYf1LDeYDMf1aCo8Cuf2PCmcCEPdGE4EHzvZwEo4HQfiDEacHEPdGE4EHQfiDEacHg/hbEpoHG/YdE80B3PVWEtoBBvLZEp4DG/YdE80BBvLZEp4DAfLDE6MDWfouEF8AIfppD2wA2PfKEOr/WfouEF8A2PfKEOr/GPiZEd3/Kv2VCooAovxgCrIAs/vkDJz/Kv2VCooAs/vkDJz/IvxnDX//LPa3Esv+6vXgEdn+t/TDEq//LPa3Esv+t/TDEq//+PSYE6H/zPv3DysFX/tMD0UFlPzYDYEFzPv3DysFlPzYDYEFB/18DmMF+Pb7EgoFuPY0EhcFzvZwEo4H+Pb7EgoFzvZwEo4HEPdGE4EHHvu8DmD+q/oYDnz+yPmLD0j/Hvu8DmD+yPmLD0j/Nfo1EC//VPsIEBIEHPtCDxwEX/tMD0UFVPsIEBIEX/tMD0UFzPv3DysFNvGxE9kEOvHHEtQEhfLGEnwFNvGxE9kEhfLGEnwFgPKvE4IF+PSYE6H/t/TDEq//3PVWEtoB+PSYE6H/3PVWEtoBG/YdE80Buf2PCmcCMf1aCo8CF/4aBwcCuf2PCmcCF/4aBwcCqf5XB9wBNfo1EC//yPmLD0j/IfppD2wANfo1EC//IfppD2wAWfouEF8AAfLDE6MDBvLZEp4DOvHHEtQEAfLDE6MDOvHHEtQENvGxE9kEPP5eB2wAqv0hB5gAovxgCrIAPP5eB2wAovxgCrIAKv2VCooAqf5XB9wBF/4aBwcCa//D/08Bqf5XB9wBa//D/08BBwAJACEBg/hbEpoHQfiDEacHZPmNELsFg/hbEpoHZPmNELsFo/lcEa4FB/18DmMFlPzYDYEF8fzCDAUEB/18DmMF8fzCDAUEYf1LDeYDIvxnDX//Hvu8DmD+Nfo1EC//IvxnDX//Nfo1EC//WfouEF8AHPl/EckDo/lcEa4FVPsIEBIElfiUEcwBWfouEF8AGPiZEd3/X/YmE3cDHPl/EckDlfiUEcwBlfiUEcwBGPiZEd3/G/YdE80BlfiUEcwBG/YdE80BX/YmE3cDZPmNELsF1vieENEDHPtCDxwEIfppD2wAT/iyENUB2PfKEOr/HPtCDxwE1vieENEDT/iyENUBHPtCDxwET/iyENUBIfppD2wAHvZmEoUD1vieENEDZPmNELsFHvZmEoUDZPmNELsFuPY0EhcF4v8m/60Afv8m/4QBAQAlBgQC4v8m/60AAQAlBgQCmAAlBsAAjQDkC9gDWALkC/7/SwFGCdkAjQDkC9gDSwFGCdkAiABGCX0CiABGCX0CSwFGCdkAmAAlBsAAiABGCX0CmAAlBsAAAQAlBgQCrANzD8n/TwN2DRH/WALkC/7/rANzD8n/WALkC/7/VQOOD9cAVQOOD9cA1gGODw4EfAPUEegDVQOOD9cAfAPUEegDSQTUES4CDQXDEYUASQTUES4ChgWBFNEDDQXDEYUAhgWBFNEDEgZWFFwCWQfxFIEAqQZ4E7D/DQXDEYUAWQfxFIEADQXDEYUAEgZWFFwChgWBFNEDwgRWFCwFVggnFx8GhgWBFNEDVggnFx8GkAmsF7MFvQEYDzgF9QAYDWgFBwGKCxEEvQEYDzgFBwGKCxEEMAL9DjYEjQRZFIYHfAPeEoYHEwMvEcEFjQRZFIYHEwMvEcEFIQXIE1kFhgWBFNEDkAmsF7MFGAknF30EhgWBFNEDGAknF30EEgZWFFwC1gGODw4EVQOOD9cAWALkC/7/1gGODw4EWALkC/7/jQDkC9gDcQAH//AAHgELBv4AhwALBkICcQAH//AAhwALBkICDQAH/8cBBwGKCxEECgElCbkCzQElCRYBBwGKCxEEzQElCRYB0gKKCzcACgElCbkChwALBkICHgELBv4ACgElCbkCHgELBv4AzQElCRYB0gKKCzcAzgMYDUz/KQQYDwQA0gKKCzcAKQQYDwQArgP9DgIB5QX6E/0DIQXIE1kFEwMvEcEF5QX6E/0DEwMvEcEF5AMyER0E5AMyER0EsQQyEWQC5QX6E/0DbgUvEbIADQfeEt//vAdZFLAAbgUvEbIAvAdZFLAAcQbIE4gC5QX6E/0DwAneFskFhQhZFjQG5QX6E/0DhQhZFjQGIQXIE1kFsgLDEZMFGAN4E1cHKQTxFFgHsgLDEZMFKQTxFFgHwgRWFCwF5QX6E/0DcQbIE4gCRwlZFpME5QX6E/0DRwlZFpMEwAneFskFMAL9DjYEBwGKCxEE0gKKCzcAMAL9DjYE0gKKCzcArgP9DgIBGAknF30ERwlZFpMEcQbIE4gCGAknF30EcQbIE4gCEgZWFFwCfv8m/4QBDQAH/8cBhwALBkICfv8m/4QBhwALBkICAQAlBgQCsgLDEZMFEwMvEcEFfAPeEoYHsgLDEZMFfAPeEoYHGAN4E1cHDQXDEYUAbgUvEbIArgP9DgIBDQXDEYUArgP9DgIBVQOOD9cAjQDkC9gDBwGKCxEE9QAYDWgFjQDkC9gD9QAYDWgFdgB2DS0FWALkC/7/0gKKCzcAzQElCRYBWALkC/7/zQElCRYBSwFGCdkAWQfxFIEAvAdZFLAADQfeEt//WQfxFIEADQfeEt//qQZ4E7D/wgRWFCwFIQXIE1kFhQhZFjQGwgRWFCwFhQhZFjQGVggnFx8G1gGODw4EMAL9DjYEEwMvEcEF1gGODw4EEwMvEcEFsgLDEZMFiABGCX0CCgElCbkCBwGKCxEEiABGCX0CBwGKCxEEjQDkC9gDGAN4E1cHfAPeEoYHjQRZFIYHGAN4E1cHjQRZFIYHKQTxFFgHrANzD8n/KQQYDwQAzgMYDUz/rANzD8n/zgMYDUz/TwN2DRH/EgZWFFwCcQbIE4gCvAdZFLAAEgZWFFwCvAdZFLAAWQfxFIEAdgB2DS0F9QAYDWgFvQEYDzgFdgB2DS0FvQEYDzgFPwFzD/4EVQOOD9cArgP9DgIBKQQYDwQAVQOOD9cAKQQYDwQArANzD8n/kAmsF7MFwAneFskFRwlZFpMEkAmsF7MFRwlZFpMEGAknF30EKQTxFFgHjQRZFIYHIQXIE1kFKQTxFFgHIQXIE1kFwgRWFCwFSwFGCdkAzQElCRYBHgELBv4ASwFGCdkAHgELBv4AmAAlBsAAPwFzD/4EvQEYDzgFMAL9DjYEPwFzD/4EMAL9DjYE1gGODw4EVggnFx8GhQhZFjQGwAneFskFVggnFx8GwAneFskFkAmsF7MFAQAlBgQChwALBkICCgElCbkCAQAlBgQCCgElCbkCiABGCX0CmAAlBsAAHgELBv4AcQAH//AAmAAlBsAAcQAH//AA4v8m/60AqQZ4E7D/DQfeEt//bgUvEbIAqQZ4E7D/bgUvEbIADQXDEYUATwN2DRH/zgMYDUz/0gKKCzcATwN2DRH/0gKKCzcAWALkC/7/jQDkC9gDdgB2DS0FPwFzD/4EjQDkC9gDPwFzD/4E1gGODw4ESQTUES4CDQXDEYUAVQOOD9cAfAPUEegD1gGODw4EsgLDEZMFhgWBFNEDSQTUES4CfAPUEegDfAPUEegDsgLDEZMFwgRWFCwFfAPUEegDwgRWFCwFhgWBFNEDbgUvEbIAsQQyEWQCrgP9DgIBMAL9DjYE5AMyER0EEwMvEcEFrgP9DgIBsQQyEWQC5AMyER0ErgP9DgIB5AMyER0EMAL9DjYE5QX6E/0DsQQyEWQCbgUvEbIA5QX6E/0DbgUvEbIAcQbIE4gC9v6m/wwA9P+m/wwANQA1B1H/9v6m/wwANQA1B1H/tf41B1H/wAFtDfL9Kv1tDfL9fP6YCpb+wAFtDfL9fP6YCpb+bgCYCpb+bgCYCpb+fP6YCpb+tf41B1H/bgCYCpb+tf41B1H/NQA1B1H/W/xDEb/80vseD239Kv1tDfL9W/xDEb/8Kv1tDfL9i/1hEZj8i/1hEZj8XwFhEZj8eQDVEwz7i/1hEZj8eQDVEwz7av7VEwz7cvzEEw37av7VEwz7df+6Fhb5cvzEEw37df+6Fhb5yP2LFjj5YvsyF9H45vqdFdz5cvzEEw37YvsyF9H4cvzEEw37yP2LFjj5df+6Fhb5IgGLFjj5bACYGUn1df+6Fhb5bACYGUn1df8nGkf0jgLiECv8GAO7Dtj8wAENDWT9jgLiECv8wAENDWT9XQHHEDH8iAORFlz4AwT5FGb5eAInE5z6iAORFlz4eAInE5z6IgH2Fcn4df+6Fhb5df8nGkf0ff6YGUn1df+6Fhb5ff6YGUn1yP2LFjj5XwFhEZj8i/1hEZj8Kv1tDfL9XwFhEZj8Kv1tDfL9wAFtDfL99v6F/2T/tf4aB7X+NAAaB7X+9v6F/2T/NAAaB7X+9P+F/2T/wAENDWT9bgB2Cv79fP52Cv79wAENDWT9fP52Cv79Kv0NDWT9bgB2Cv79NAAaB7X+tf4aB7X+bgB2Cv79tf4aB7X+fP52Cv79Kv0NDWT90vu7Dtj8XPziECv8Kv0NDWT9XPziECv8jP3HEDH8df8tFqf4IgH2Fcn4eAInE5z6df8tFqf4eAInE5z6fgArE5D6fgArE5D6cP4rE5D6df8tFqf4cvwnE5z65vr5FGb5YvuRFlz4cvwnE5z6YvuRFlz4yP32Fcn4df8tFqf4df9LGQ/0bAC8GBL1df8tFqf4bAC8GBL1IgH2Fcn4dwLEEw37AwSdFdz5iAMyF9H4dwLEEw37iAMyF9H4IgGLFjj5df8tFqf4yP32Fcn4fv68GBL1df8tFqf4fv68GBL1df9LGQ/0XQHHEDH8wAENDWT9Kv0NDWT9XQHHEDH8Kv0NDWT9jP3HEDH8ff6YGUn1fv68GBL1yP32Fcn4ff6YGUn1yP32Fcn4yP2LFjj59P+m/wwA9P+F/2T/NAAaB7X+9P+m/wwANAAaB7X+NQA1B1H/dwLEEw37eAInE5z6AwT5FGb5dwLEEw37AwT5FGb5AwSdFdz5cvzEEw37cvwnE5z6jP3HEDH8cvzEEw37jP3HEDH8i/1hEZj8wAFtDfL9wAENDWT9GAO7Dtj8wAFtDfL9GAO7Dtj8GAMeD239Kv1tDfL9Kv0NDWT9fP52Cv79Kv1tDfL9fP52Cv79fP6YCpb+YvsyF9H4YvuRFlz45vr5FGb5YvsyF9H45vr5FGb55vqdFdz5IgGLFjj5IgH2Fcn4bAC8GBL1IgGLFjj5bAC8GBL1bACYGUn1XwFhEZj8XQHHEDH8eAInE5z6XwFhEZj8eAInE5z6dwLEEw37bgCYCpb+bgB2Cv79wAENDWT9bgCYCpb+wAENDWT9wAFtDfL9AwSdFdz5AwT5FGb5iAORFlz4AwSdFdz5iAORFlz4iAMyF9H4W/xDEb/8XPziECv80vu7Dtj8W/xDEb/80vu7Dtj80vseD239yP2LFjj5yP32Fcn4YvuRFlz4yP2LFjj5YvuRFlz4YvsyF9H4GAMeD239GAO7Dtj8jgLiECv8GAMeD239jgLiECv8jgJDEb/8i/1hEZj8jP3HEDH8XPziECv8i/1hEZj8XPziECv8W/xDEb/8df8nGkf0df9LGQ/0fv68GBL1df8nGkf0fv68GBL1ff6YGUn1iAMyF9H4iAORFlz4IgH2Fcn4iAMyF9H4IgH2Fcn4IgGLFjj5fP6YCpb+fP52Cv79tf4aB7X+fP6YCpb+tf4aB7X+tf41B1H/jgJDEb/8jgLiECv8XQHHEDH8jgJDEb/8XQHHEDH8XwFhEZj8bACYGUn1bAC8GBL1df9LGQ/0bACYGUn1df9LGQ/0df8nGkf0NQA1B1H/NAAaB7X+bgB2Cv79NQA1B1H/bgB2Cv79bgCYCpb+tf41B1H/tf4aB7X+9v6F/2T/tf41B1H/9v6F/2T/9v6m/wwA5vqdFdz55vr5FGb5cvwnE5z65vqdFdz5cvwnE5z6cvzEEw370vseD2390vu7Dtj8Kv0NDWT90vseD239Kv0NDWT9Kv1tDfL9wAFtDfL9GAMeD239jgJDEb/8wAFtDfL9jgJDEb/8XwFhEZj8av7VEwz7cvzEEw37i/1hEZj8eQDVEwz7XwFhEZj8dwLEEw37df+6Fhb5av7VEwz7eQDVEwz7eQDVEwz7dwLEEw37IgGLFjj5eQDVEwz7IgGLFjj5df+6Fhb5cvwnE5z6cP4rE5D6jP3HEDH8XQHHEDH8fgArE5D6eAInE5z6jP3HEDH8cP4rE5D6fgArE5D6jP3HEDH8fgArE5D6XQHHEDH8df8tFqf4cP4rE5D6cvwnE5z6df8tFqf4cvwnE5z6yP32Fcn4",LightOrange:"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"},Tomato_3:{Green:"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"},Tomato_4:{Green:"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",Red:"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"},Flower_3:{Cyan:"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",DarkGreen2:"k/+eBFUArP8/EnP/JgBFEmr/k/+eBFUAJgBFEmr/RwCeBFUASACfBJQAlP+fBJQAkf/9/x8ASACfBJQAkf/9/x8AbwD9/x8AlP+fBJQAsf8+ErH/rP8/EnP/lP+fBJQArP8/EnP/k/+eBFUARwCeBFUAbwADAOH/kf8DAOH/RwCeBFUAkf8DAOH/k/+eBFUAKgBFEqn/SACfBJQARwCeBFUAKgBFEqn/RwCeBFUAJgBFEmr/SACfBJQAbwD9/x8AbwADAOH/SACfBJQAbwADAOH/RwCeBFUAkf/9/x8AlP+fBJQAk/+eBFUAkf/9/x8Ak/+eBFUAkf8DAOH/sf8+ErH/KgBFEqn/JgBFEmr/sf8+ErH/JgBFEmr/rP8/EnP/SACfBJQAKgBFEqn/sf8+ErH/SACfBJQAsf8+ErH/lP+fBJQAk/+eBFUArP8/EnP/JgBFEmr/k/+eBFUAJgBFEmr/RwCeBFUASACfBJQAlP+fBJQAkf/9/x8ASACfBJQAkf/9/x8AbwD9/x8AVv1aD2X/+PzoDkD/Of1eDkz/Vv1aD2X/Of1eDkz/5f86DvD/Vv1aD2X/5f86DvD/+v8EDwQAlP+fBJQAsf8+ErH/rP8/EnP/lP+fBJQArP8/EnP/k/+eBFUARwCeBFUAbwADAOH/kf8DAOH/RwCeBFUAkf8DAOH/k/+eBFUAav1gDxX/DgAKD7X/+f9ADqD/av1gDxX/+f9ADqD/Tf1kDv3+av1gDxX/Tf1kDv3+DP3uDvH+KgBFEqn/SACfBJQARwCeBFUAKgBFEqn/RwCeBFUAJgBFEmr/SACfBJQAbwD9/x8AbwADAOH/SACfBJQAbwADAOH/RwCeBFUAkf/9/x8AlP+fBJQAk/+eBFUAkf/9/x8Ak/+eBFUAkf8DAOH/sf8+ErH/KgBFEqn/JgBFEmr/sf8+ErH/JgBFEmr/rP8/EnP/+PzoDkD/Vv1aD2X/av1gDxX/+PzoDkD/av1gDxX/DP3uDvH+Of1eDkz/+PzoDkD/DP3uDvH+Of1eDkz/DP3uDvH+Tf1kDv3+SACfBJQAKgBFEqn/sf8+ErH/SACfBJQAsf8+ErH/lP+fBJQA5f86DvD/Of1eDkz/Tf1kDv3+5f86DvD/Tf1kDv3++f9ADqD/+v8EDwQA5f86DvD/+f9ADqD/+v8EDwQA+f9ADqD/DgAKD7X/Vv1aD2X/+v8EDwQADgAKD7X/Vv1aD2X/DgAKD7X/av1gDxX/"},Flower_4:{Cyan:"XgGDGycBEwGDG2f+QwIhHIr9XgGDGycBQwIhHIr9nAIhHLYBKPtIHXD+UftIHdsBmvpRH1gBKPtIHXD+mvpRH1gBe/pRHxH/PwVRH00A/QRRHwn+hwXPHxf/Xv6DG6n+gP6DG1UBZf0hHF4CXv6DG6n+Zf0hHF4CMv0hHND9h/4PHYQE9AEPHUYEeAFRHw0Fh/4PHYQEeAFRHw0FMf9RHzoFe/pRHxH/mvpRH1gBIfrPH0IAgP6DG1UBXgGDGycBbQIhHDwCgP6DG1UBbQIhHDwC4f0hHIoCYQHoHCz79f3oHDj7hP5RH4/6YQHoHCz7hP5RH4/6zABRH4L6Mf9RHzoFeAFRHw0FZADPH40FEwGDG2f+Xv6DG6n+Z/0hHFD9EwGDG2f+Z/0hHFD99gEhHEP9PQSAHQkB7wSGH1YArQSGHxH+PQSAHQkBrQSGHxH+7wOAHdH9zABRH4L6hP5RH4/6nv/PHx76XgGDGycBgP6DG1UBXv6DG6n+XgGDGycBXv6DG6n+EwGDG2f+UAHhGxkBYwJuHLwBCQJuHJD9UAHhGxkBCQJuHJD9BwHhG3f+bvuIHW3+y/qGHw3/6/qGH1QBbvuIHW3+6/qGH1QBl/uIHdgB7wSGH1YAPgUNIB//rQSGHxH+bf7hG7X+bf1tHM79n/1tHFwCbf7hG7X+n/1tHFwCj/7hG0cBgv5QHT8EK/+GH+oEcgGGH70Egv5QHT8EcgGGH70E7wFQHQEEy/qGHw3/avoNID4A6/qGH1QBj/7hG0cB3f1uHFACaQJtHAICj/7hG0cBaQJtHAICUAHhGxkBYgEpHXH7zQCGH9L6hf6GH9/6YgEpHXH7hf6GH9/69/0pHX37K/+GH+oEXwANIEMFcgGGH70EBwHhG3f+9wFuHH39aP1uHIn9BwHhG3f+aP1uHIn9bf7hG7X+ggQ/HQIBPwVRH00A7wSGH1YAggQ/HQIB7wSGH1YAPQSAHQkBzQCGH9L6oP8NIGj6hf6GH9/6j/7hG0cBCP8KHMIA8v4JHCr/j/7hG0cB8v4JHCr/bf7hG7X+BwHhG3f+kAAKHAP/uwAKHKYABwHhG3f+uwAKHKYAUAHhGxkBbf7hG7X+8v4JHCr/kAAKHAP/bf7hG7X+kAAKHAP/BwHhG3f+UAHhGxkBuwAKHKYACP8KHMIAUAHhGxkBCP8KHMIAj/7hG0cBXgGDGycBnAIhHLYBYwJuHLwBXgGDGycBYwJuHLwBUAHhGxkBQwIhHIr9EwGDG2f+BwHhG3f+QwIhHIr9BwHhG3f+CQJuHJD9NAQ/Hcn9QwIhHIr9CQJuHJD9NAQ/Hcn9CQJuHJD97wOAHdH9KPtIHXD+e/pRHxH/y/qGHw3/KPtIHXD+y/qGHw3/bvuIHW3+hwXPHxf//QRRHwn+rQSGHxH+hwXPHxf/rQSGHxH+PgUNIB//PwVRH00AhwXPHxf/PgUNIB//PwVRH00APgUNIB//7wSGH1YAXv6DG6n+Mv0hHND9bf1tHM79Xv6DG6n+bf1tHM79bf7hG7X+Zf0hHF4CgP6DG1UBj/7hG0cBZf0hHF4Cj/7hG0cBn/1tHFwCUftIHdsBZf0hHF4Cn/1tHFwCUftIHdsBn/1tHFwCl/uIHdgBh/4PHYQEMf9RHzoFK/+GH+oEh/4PHYQEK/+GH+oEgv5QHT8EIfrPH0IAmvpRH1gB6/qGH1QBIfrPH0IA6/qGH1QBavoNID4Ae/pRHxH/IfrPH0IAavoNID4Ae/pRHxH/avoNID4Ay/qGHw3/bQIhHDwCXgGDGycBUAHhGxkBbQIhHDwCUAHhGxkBaQJtHAIC9AEPHUYEbQIhHDwCaQJtHAIC9AEPHUYEaQJtHAIC7wFQHQEEYQHoHCz7zABRH4L6zQCGH9L6YQHoHCz7zQCGH9L6YgEpHXH7ZADPH40FeAFRHw0FcgGGH70EZADPH40FcgGGH70EXwANIEMFMf9RHzoFZADPH40FXwANIEMFMf9RHzoFXwANIEMFK/+GH+oEZ/0hHFD9Xv6DG6n+bf7hG7X+Z/0hHFD9bf7hG7X+aP1uHIn9gP6DG1UB4f0hHIoC3f1uHFACgP6DG1UB3f1uHFACj/7hG0cB9f3oHDj7Z/0hHFD9aP1uHIn99f3oHDj7aP1uHIn99/0pHX37nv/PHx76hP5RH4/6hf6GH9/6nv/PHx76hf6GH9/6oP8NIGj6zABRH4L6nv/PHx76oP8NIGj6zABRH4L6oP8NIGj6zQCGH9L6EwGDG2f+9gEhHEP99wFuHH39EwGDG2f+9wFuHH39BwHhG3f+ggQ/HQIBNAQ/Hcn9/QRRHwn+ggQ/HQIB/QRRHwn+PwVRH00AmvpRH1gBUftIHdsBl/uIHdgBmvpRH1gBl/uIHdgB6/qGH1QBMv0hHND9KPtIHXD+bvuIHW3+Mv0hHND9bvuIHW3+bf1tHM79bf1tHM79bvuIHW3+l/uIHdgBbf1tHM79l/uIHdgBn/1tHFwCMv0hHND9Zf0hHF4CUftIHdsBMv0hHND9UftIHdsBKPtIHXD+nAIhHLYBQwIhHIr9NAQ/Hcn9nAIhHLYBNAQ/Hcn9ggQ/HQIB/QRRHwn+NAQ/Hcn97wOAHdH9/QRRHwn+7wOAHdH9rQSGHxH+nAIhHLYBggQ/HQIBPQSAHQkBnAIhHLYBPQSAHQkBYwJuHLwBYwJuHLwBPQSAHQkB7wOAHdH9YwJuHLwB7wOAHdH9CQJuHJD9eAFRHw0F9AEPHUYE7wFQHQEEeAFRHw0F7wFQHQEEcgGGH70E4f0hHIoCh/4PHYQEgv5QHT8E4f0hHIoCgv5QHT8E3f1uHFAC3f1uHFACgv5QHT8E7wFQHQEE3f1uHFAC7wFQHQEEaQJtHAIC4f0hHIoCbQIhHDwC9AEPHUYE4f0hHIoC9AEPHUYEh/4PHYQEhP5RH4/69f3oHDj79/0pHX37hP5RH4/69/0pHX37hf6GH9/69gEhHEP9YQHoHCz7YgEpHXH79gEhHEP9YgEpHXH79wFuHH399wFuHH39YgEpHXH79/0pHX379wFuHH399/0pHX37aP1uHIn99gEhHEP9Z/0hHFD99f3oHDj79gEhHEP99f3oHDj7YQHoHCz7",DarkGreen2:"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"}};var $e=(i,t={})=>new Sn({color:i,roughness:.85,...t}),Ep=i=>()=>(i=i*16807%2147483647,i/2147483647),xp=new Vs,Pa={},va=i=>Pa[i]||=xp.loadAsync("jardin-partage/"+i+".webp").then(async t=>(await t.image.decode?.().catch(()=>{}),t.colorSpace=Ae,t.wrapS=t.wrapT=Xi,t.anisotropy=8,Pa[i].t=t),()=>null),wa=(i,t,e)=>{let n=Pa[i]?.t?.clone();return n&&(n.repeat.set(t,e),n.needsUpdate=!0),n||null},Ln,pl,gl,Pp={Lettuce:{DarkGreen:"#86c832"},Carrot:{Green:"#5cae38",DarkGreen2:"#3f8a2c",LightOrange:"#f58a1c"},Tomato:{Green:"#4f9f35",Red:"#e2301c"},Flower:{DarkGreen2:"#4b9238",Cyan:"#fff"}},yp=["#f0489a","#ffc42b","#8f62ea","#ff6f43"],Ma={};function _p(i){if(Ma[i])return Ma[i];let t=i.split("_")[0];return Ma[i]=Object.entries(ul[i]).map(([e,n])=>{let s=atob(n),r=new Uint8Array(s.length);for(let c=0;c<r.length;c++)r[c]=s.charCodeAt(c);let o=Float32Array.from(new Int16Array(r.buffer),c=>c/1e4),a=new ke;return a.setAttribute("position",new we(o,3)),a.computeVertexNormals(),[a,$e(Pp[t][e],{side:Ie,flatShading:!0}),e==="Cyan"]})}var Bp={Lettuce:.36,Carrot:.5,Tomato:.34,Flower:.6},Cp={Lettuce:.02,Carrot:.1,Tomato:0,Flower:0};function dl(i,t,e,n,s,r,o){let a=Ep(o),c=t==="Flower"?.2:t==="Tomato"?.3:.33,l=Math.min((n-e)/2-.001,{Lettuce:.15,Carrot:.09,Tomato:.12,Flower:.07}[t]),h=Math.max(1,Math.round((r-s)/c)),d=[];e+=l,n-=l;let u=Math.max(1,Math.round((n-e)/c)+1);for(let B=0;B<u;B++)for(let D=0;D<h;D++)d.push({x:(u<2?(e+n)/2:e+(n-e)*B/(u-1))+(B&&B<u-1?(a()-.5)*.05:0),z:s+(r-s)*(D+.5)/h+(a()-.5)*.05,a:a()*6.28,e:.9+a()*.2,d:a()*.45,c:yp[Math.floor(a()*4)]});let p=[],g=B=>_p(B).map(([D,x,w])=>{let b=new ks(D,x,d.length);return b.castShadow=!0,b.receiveShadow=!0,w&&d.forEach((R,Q)=>b.setColorAt(Q,new Rt(R.c))),b.frustumCulled=!1,i.add(b),b}),m=g(t+"_3"),A=g(t+"_4"),f=new Zt,P=new je,y=new H(0,1,0),E=new H,F=new H,C=(B,D)=>{let x=!1;d.forEach((w,b)=>{let R=D(w),Q=Math.max(1e-4,R*w.e*Bp[t]);R>0&&(x=!0),f.compose(E.set(w.x,Cp[t]*Q,w.z),P.setFromAxisAngle(y,w.a),F.set(Q,Q,Q)),B.forEach(K=>K.setMatrixAt(b,f))}),B.forEach(w=>{w.visible=x,w.instanceMatrix.needsUpdate=!0})};return{pousse(B,D){let x=b=>Math.max(0,Math.min(1,(B-b.d)/.55)),w=b=>b>=1?1:b<=0?0:1+Math.pow(2,-9*b)*Math.sin((b*8-.75)*2.09)*-1*-1;C(m,b=>D?0:x(b)<.35?(t==="Carrot"?1.35:.85)*(1-x(b)/.35*.3):0),C(A,b=>{let R=(x(b)-(D?0:.3))/(D?1:.7);return R<=0?0:Math.max(0,Math.min(1.12,w(R)))})}}}var pn=(i,t,e,n,s,r,o,a=.02)=>{let c=new Dt(new sr(i,t,e,2,a),n);return c.position.set(s,r,o),c.castShadow=c.receiveShadow=!0,c},ya="#0a7be0",or="#ff8a1f";function Al(i,t,e,n,s,r=1){let o=(l,h,d)=>{if(h-l<1e-4)return;let u=pl(h-l,s);u.color.set(d);let p=new Dt(new Ke(h-l,.14,s),u);p.position.set((l+h)/2,-.07,e),p.receiveShadow=!0,i.add(p)};o(t,t+n*r,"#a58a78"),o(t+n*r,t+n,"#fff");let a=.05,c=.2;i.add(pn(n+a*2,c,a,Ln,t+n/2,-.06,e-s/2-a/2),pn(n+a*2,c,a,Ln,t+n/2,-.06,e+s/2+a/2),pn(a,c,s,Ln,t-a/2,-.06,e),pn(a,c,s,Ln,t+n+a/2,-.06,e))}function Ea(i,t,e=.012){let n=new Se;i.add(n);let s=new He(1,1).rotateX(-Math.PI/2),r=(u,p=1)=>new Be({color:u,toneMapped:!1,transparent:!0,opacity:p,depthTest:p<1,depthWrite:!1}),o=r("#fff"),a=r(ya),c=r(or,.62),l=r(or),h=[],d=(u,p,g,m,A,f)=>{let P=new Dt(s,g);return P.scale.set(u,1,p),P.position.set(m,e,A),P.renderOrder=f,n.add(P),P};return{coupe(u,p){if(n.clear(),h=[],p<2)return;let g=Math.min(.034,.2*u[0][1]/u[0][4]/p);for(let[m,A,f,P,y]of u){let E=p*y,F=new Set;for(let C of P){let B=C*E,D=Math.round(B);if(Math.abs(B-D)<1e-6)D<E&&F.add(D);else{let x=Math.floor(B);d(A/E,t,c,m+A*(x+.5)/E,f,1);for(let w of[-1,1])d(A/E,.05,l,m+A*(x+.5)/E,f+w*(t/2-.025),8)}}for(let C=1;C<E;C++)h.push(F.has(C)?d(g*2.6,t+.16,a,m+A*C/E,f,10):d(g,t,o,m+A*C/E,f,9))}},tombe(u){h.forEach((p,g)=>{let m=Math.max(0,Math.min(1,(u-.4*g/Math.max(1,h.length))/.6)),A=p.renderOrder===10?t+.16:t;p.scale.z=Math.max(.001,A*(1-(1-m)**3))})}}}function xa(i,t=.62,e="#fff6dd",n="#2b4a22"){let o=document.createElement("canvas");o.width=512,o.height=170;let a=o.getContext("2d");a.fillStyle=e,a.fillRect(0,0,512,170),a.fillStyle=n,a.font='104px "Bree Serif",serif',a.textAlign="center",a.textBaseline="middle",a.fillText(i,512/2,170/2+4);let c=new Wi(o);return c.colorSpace=Ae,c.anisotropy=8,new Dt(new He(t,t*170/512),new Be({map:c,toneMapped:!1,transparent:e==="#0000"}))}var bp={planches:i=>[i.rangs.map(t=>t[1])],terrain:i=>[[i.zones[0][1],i.zones[0][1]+i.zones[1][1]]],verres:i=>[i.v],tablette:()=>[[1/3,7/12]],tissu:()=>[[5/3],[3/4]]},rr=i=>Math.abs(i-Math.round(i))<1e-6,Dp={planches(i,t){let s=Math.max(...t.rangs.map(h=>h[2])),r=[],o=t.rangs.length,a=1,c=Math.min(9.4,t.asp*(o*.95*Math.sin(a)+.3*Math.cos(a))*.93)/s;t={...t,l:c},t.rangs.forEach(([h,d,u],p)=>{let g=(p-(o-1)/2)*.95,m=-s/2;for(let A=0;A<u;A++)Al(i,(m+A)*t.l,g,t.l,.62,Math.max(0,Math.min(1,d-A)));r.push(dl(i,h,m*t.l+.04,(m+d)*t.l-.04,g-.62/2+.04,g+.62/2-.04,7+p*13))});let l=Ea(i,.62);return{boite:[s*t.l+.2,.35,o*.95],plong:1,coupe:h=>l.coupe(t.rangs.map(([d,u,p],g)=>[-s/2*t.l,p*t.l,(g-(o-1)/2)*.95,[u/p],p]),h),anime:h=>l.tombe(h),pousse:(h,d)=>r.forEach(u=>u.pousse(d)),q:["a"]}},terrain(i,t){let e=t.r?2.4:1.5,n=t.r?e*t.r:Math.min(8.6,t.asp*1.62),s=e/2-.05,[r,o,a]=t.zones,c=r[1],l=c+o[1];Al(i,-n/2,0,n,e,l);let h=(g,m,A,f)=>[g[2],dl(i,g[0],-n/2+n*m+.03,-n/2+n*A-.03,-s,s,f)],d=[h(r,0,c,5),h(o,c,l,9)],u=h(a,l,1,21),p=Ea(i,e);return{boite:[n+.2,t.r?.9:.5,e+.25],plong:t.r?1.05:.95,coupe:g=>p.coupe([[-n/2,n,0,[c,l],1]],g),anime:g=>p.tombe(g),pousse(g,m){d.forEach(([A,f])=>{A===g&&f.pousse(m)}),u[0]===g&&u[1].pousse(m,!0)}}},tablette(i,t){let e=Math.min(8.6,t.asp*1.5),n=1.05,s=.2,r=-e/2;i.add(pn(e+.5,.12,n+.42,Ln,0,-.07,.06,.03));let o=(g,m,A)=>{let f=new Se,P=e*(m-g);return f.add(pn(P-.012,s,n,$e(A,{roughness:.38}),0,s/2,0,.03)),f.position.x=r+e*(g+m)/2,i.add(f),f},a=o(0,1/3,"#8f4f22"),c=o(1/3,7/12,"#d9b878"),l=o(7/12,1,"#371709"),h=new Se,d=e/12;for(let g=7;g<12;g++)for(let m of[-1,1]){let A=pn(d-.05,s,n/2-.05,$e("#371709",{roughness:.38}),r+d*(g+.5),s/2,m*n/4,.04),f=pn(d*.62,.05,n*.3,$e("#45200f",{roughness:.38}),r+d*(g+.5),s+.01,m*n/4,.02);h.add(A,f)}i.add(h),[["Tom",1/6],["L\xE9a",11/24]].forEach(([g,m])=>{let A=xa(g,.8);A.rotation.x=-.95,A.position.set(r+e*m,.14,n/2+.17),i.add(A)});let u=Ea(i,n,s+.012),p=(g,m,A)=>{g.visible=m<1,g.position.y=m*m*1.1,g.rotation.z=A*m*.35,g.scale.setScalar(1-m*.55)};return{boite:[e+.6,.5,n+.6],plong:.95,coupe:g=>u.coupe([[r,e,0,[1/3,7/12],1]],g),anime:g=>u.tombe(g),pousse(g,m){if(g==="a")p(a,Math.min(1,m*1.8),1),p(c,Math.max(0,Math.min(1,m*1.8-.8)),-1);else{let A=m<=0?0:m*m*(3-2*m);l.visible=A<=0,h.visible=A>0,h.children.forEach((f,P)=>{f.position.y=(P%2?s+.01:s/2)+Math.sin(Math.min(1,Math.max(0,A*1.6-Math.floor(P/4)*.12))*Math.PI)*.22})}},duree:1700}},tissu(i){let e=3.666666666666667,n=3/4*2.2,s=-2.2,r=-2.2/2,o=new Be({color:"#1d4023",toneMapped:!1}),a=(f,P,y,E,F,C)=>{let B=new Dt(new He(f,P).rotateX(-Math.PI/2),y);return B.position.set(E,F,C),B.receiveShadow=!0,i.add(B),B};a(2*2.2,2.2,$e("#c3dab0"),0,0,0);for(let f of[-2.2,0,2.2])a(.035,2.2+.035,o,f,.004,0);for(let f of[r,-r])a(2*2.2+.035,.035,o,0,.004,f);for(let f of[-2.2/2,2.2/2]){let P=xa("1 m\xB2",.9,"#0000","#1d4023");P.rotation.x=-Math.PI/2,P.position.set(f,.006,2.2/2-.27),i.add(P)}let c=[],l=gl();for(let f=0;f<5;f++)for(let P=0;P<2;P++){let y=new He(e/5,n/2,1,1).rotateX(-Math.PI/2),E=y.attributes.uv;for(let C=0;C<E.count;C++)E.setXY(C,(f+E.getX(C))*.62,(1-P+E.getY(C))*.7);let F=new Dt(y,l);F.castShadow=F.receiveShadow=!0,i.add(F),c.push([F,s+e*(f+.5)/5,r+n*(P+.5)/2,f-2,P-.5])}let h=new Se;i.add(h);let d=(f,P=1)=>new Be({color:f,toneMapped:!1,transparent:!0,opacity:P,depthTest:!1}),u=d("#fff"),p=d("#4d5a48"),g=d(ya),m=d(or,.62),A=(f,P,y,E,F,C)=>{let B=new Dt(new He(f,P).rotateX(-Math.PI/2),y);B.position.set(E,.03,F),B.renderOrder=C,h.add(B)};return{boite:[2*2.2+.2,.05,2.2+.2],plong:1.25,coupe(f,P){h.traverse(B=>B.geometry&&B.geometry.dispose()),h.clear();let y=5/3*f,E=3/4*P,F=rr(y),C=rr(E);if(f>1){F||A(2.2/f,2.2,m,s+2.2*(Math.floor(y)+.5)/f,0,3);for(let B=1;B<2*f;B++)(B!==f||B<y)&&A(.022,2.2,B<y?u:p,s+2.2*B/f,0,5)}if(P>1){C||A(2*2.2,2.2/P,m,0,r+2.2*(Math.floor(E)+.5)/P,3);for(let B=1;B<P;B++)A(2*2.2,.022,u,0,r+2.2*B/P,4),A(2*2.2-e,.022,p,s+e+(2*2.2-e)/2,r+2.2*B/P,5)}f>1&&F&&A(.07,2.2+.1,g,s+e,0,8),P>1&&C&&A(2*2.2+.1,.07,g,0,r+n,8)},anime(){},pousse(f,P){if(f!=="b")return;let y=P*P*(3-2*P);h.visible=P<=0,c.forEach(([E,F,C,B,D])=>E.position.set(F+B*.075*y+.15*y,.012+y*.05,C+D*.1*y+.05*y))}}},verres(i,t){let s=t.petits||0,r=s?-1:0,o=[-1.75+r,-.15+r,2.05+r],a=[...t.v,0],c=[...Array(s)].map((z,j)=>o[2]+1.05+j*.92),l=t.cap||0,h=new Xs({color:"#e6f5f2",transparent:!0,opacity:.3,roughness:.04,clearcoat:1,side:Ie,depthWrite:!1}),d=t.c.map(z=>$e(z,{roughness:.35})),u=[];i.add(pn(s?7:5.6,.16,1.7,Ln,.1,-.09,0,.03));let p=(z,j,Z,lt)=>{let pt=new Se;pt.position.set(z,0,0);let xt=new Dt(new In(.42,.42*.94,j+(lt?.04:.18),64,1,!0),h);xt.position.y=(j+(lt?.04:.18))/2+.05,xt.renderOrder=3;let It=new Dt(new In(.42*.94,.42*.94,.05,64),h);It.position.y=.03;let Bt=new Dt(new ji(.42,.018,10,64),$e("#cfe6e0",{roughness:.1}));Bt.rotation.x=Math.PI/2,Bt.position.y=j+(lt?.09:.23);let Kt=new Dt(new In(.42*.95,.42*.92,1,64),Z);return Kt.castShadow=!0,pt.add(xt,It,Bt,Kt),i.add(pt),{g:pt,x:z,niveau(I){Kt.visible=I>.002,Kt.scale.y=Math.max(.001,I*1.7),Kt.position.y=.055+I*1.7/2}}},g=o.map((z,j)=>{let Z=p(z,1.7,d[j]),lt=xa(t.noms[j],1.05);lt.position.set(z,-.13,.9),i.add(lt);let pt=new Se;return Z.g.add(pt),u.push(pt),Z}),m=c.map(z=>p(z,l*1.7,d[2],1)),A=new Dt(new In(.045,.035,1,16),d[0]);A.visible=!1,i.add(A);let f=(z,j)=>{let Z=document.createElement("canvas");Z.width=Z.height=128;let lt=Z.getContext("2d");lt.fillStyle="#2b4a22",lt.font='120px "Bree Serif",serif',lt.textAlign="center",lt.textBaseline="middle",lt.fillText(z,64,70);let pt=new Wi(Z);pt.colorSpace=Ae;let xt=new Dt(new He(.42,.42),new Be({map:pt,transparent:!0,toneMapped:!1}));xt.position.set(j,.95,0),i.add(xt)};f("+",(o[0]+o[1])/2),f("=",(o[1]+o[2])/2);let P=(z,j)=>new ji(.42+.008,z,6,32,Math.PI*j),y=P(.01,.36),E=P(.026,1),F=P(.014,1),C=z=>new Be({color:z,toneMapped:!1}),B=C("#2b4a22"),D=C(ya),x=C("#d95f00"),w=new Be({color:or,toneMapped:!1,transparent:!0,opacity:.62,depthWrite:!1}),b=new In(.42+.004,.42+.004,1,48,1,!0),R=1,Q=[...a],K=()=>u.forEach((z,j)=>{z.clear();let Z=Q[j]*R,lt=Math.round(Z),pt=R>1&&lt>0&&rr(Z),xt=(It,Bt,Kt,I=0)=>{let oe=new Dt(It,Bt);oe.rotation.set(Math.PI/2,0,I),oe.position.y=.055+Kt,oe.renderOrder=5,z.add(oe)};if(R>1&&Q[j]>1e-6&&!pt){let It=new Dt(b,w),Bt=Math.floor(Z);It.scale.y=1.7/R,It.position.y=.055+1.7*(Bt+.5)/R,It.renderOrder=4,z.add(It),xt(F,x,1.7*Bt/R),xt(F,x,1.7*(Bt+1)/R)}for(let It=1;It<=R;It++)pt&&It===lt?xt(E,D,1.7*It/R):xt(y,B,1.7*It/R,Math.PI*.64)}),q=z=>z*z*(3-2*z),k=z=>Math.max(0,Math.min(1,z)),tt={a:0,b:0},O=a[0]+a[1],it=(z,j,Z,lt,pt,xt,It,Bt,Kt)=>{let I=k((z-.3)/.45),oe=k((z-.75)/.25),Nt=q(k(z/.3))*(1-q(oe));j.g.position.set(j.x+(xt-1.12-j.x)*Nt,Nt*Kt,0),j.g.rotation.z=-1.25*Math.min(q(k((z-.22)/.16)),1-q(oe)),j.niveau(lt+(pt-lt)*I),A.material=Z,A.visible=I>0&&I<1;let Gt=.06+1.7*(It+(Bt-It)*I),Pt=Kt+.72;return A.visible&&(A.position.set(xt-.12,(Gt+Pt)/2,0),A.scale.y=Pt-Gt),I},ht=z=>{z.some((j,Z)=>j!==Q[Z])&&(Q=[...z],K())},Et=()=>{let z=tt.b?[0,0,O-s*l]:tt.a?[0,0,O]:a;g.forEach((j,Z)=>{j.niveau(z[Z]),j.g.position.set(j.x,0,0),j.g.rotation.z=0}),m.forEach(j=>{j.g.visible=!!tt.b,j.niveau(tt.b?l:0)}),A.visible=!1,ht(z)},Ft=z=>{let j=it(k(z*2),g[0],d[0],a[0],0,o[2],0,a[0],1.36),Z=0;z>.5&&(Z=it(z*2-1,g[1],d[1],a[1],0,o[2],a[0],O,1.36)),g[2].niveau(a[0]*j+a[1]*Z)},Yt=z=>{m.forEach((Z,lt)=>{Z.g.visible=!0;let pt=k(z*s-lt);(pt>0||!lt)&&Z.niveau(l*k((pt-.3)/.45))});let j=Math.min(s-1,Math.floor(z*s));it(z*s-j,g[2],d[2],O-j*l,O-(j+1)*l,c[j],0,l,.35+.6*0)},J=0;return{boite:[s?7.1:5.7,3.5,.5],plong:.05,centre:1.5,coupe(z){R=z,K()},anime(){},duree:5200,pousse(z,j){if(j<=0||j>=1){tt[z]=j>=1?1:0,J=0,Et();return}if(ht([0,0,0]),z==="a")return Ft(j);if(!tt.a&&!J&&(J=1),J&&j<.5)return Ft(j*2);J&&J<2&&(J=2,g.slice(0,2).forEach(Z=>{Z.niveau(0),Z.g.position.set(Z.x,0,0),Z.g.rotation.z=0})),Yt(J?j*2-1:j)}}}};window.Jardin=function(i,t,e={}){let n,s,r,o,a=[1,1],c={},l=0,h=null,d=Promise.resolve(),u={},p=()=>{let f=i.clientWidth||900,P=i.clientHeight||200,y=Math.min(2,devicePixelRatio||1),E=Math.floor(f*y),F=Math.floor(P*y);if(s.fait&&i.width===E&&i.height===F)return!1;s.fait=1,i.width=E,i.height=F;let[C,B,D]=r.boite,x=r.plong,w=B*Math.cos(x)+D*Math.sin(x),b=Math.max(C/f,w/P)*1.03,R=25;s.left=-f*b/2,s.right=f*b/2,s.top=P*b/2,s.bottom=-P*b/2;let Q=r.centre||.05;return s.position.set(0,Q+Math.sin(x)*R,Math.cos(x)*R),s.lookAt(0,Q,0),s.updateProjectionMatrix(),!0},g=()=>{o.shadow.needsUpdate=!0};u.dessine=()=>{n&&s&&Si(i,n,s)};let m=(f,P)=>d=d.then(()=>hl(i,n,s,f,P)).catch(()=>{}),A=async f=>{await Promise.all([va("bois"),va("terre"),t==="tissu"&&va("tissu")]),Ln||(Ln=$e("#fff",{map:wa("bois",1,1),roughness:.75}),gl=()=>$e("#fff",{map:wa("tissu",1,1),roughness:.95,side:Ie}),pl=(E,F)=>$e("#fff",{map:wa("terre",E/1.6,F/1.6),roughness:1}));let P=new Bi;P.environment=f,P.environmentIntensity=.75,o=new qs("#fff0d0",2.6),o.position.set(-3.5,6,3.2),o.castShadow=!0,o.shadow.mapSize.set(2048,1024),Object.assign(o.shadow.camera,{left:-6,right:6,top:3.5,bottom:-3.5,near:.5,far:16}),o.shadow.bias=-6e-4,o.shadow.normalBias=.015,o.shadow.autoUpdate=!1,P.add(o,o.target);let y=new Dt(new He(40,40),new Ks({opacity:.22}));y.rotation.x=-Math.PI/2,y.position.y=-.165,y.receiveShadow=!0,P.add(y),s=new yi(-1,1,1,-1,1,60),r=Dp[t](P,{...e,asp:(i.clientWidth||900)/(i.clientHeight||200)}),await ma(P,s),n=P;for(let E of e.q||["a"])r.pousse(E,c[E]?1:0);r.coupe(...a),r.anime(1),p(),g(),u.dessine(),new ResizeObserver(()=>{p()&&u.dessine()}).observe(i)};return u.monte=()=>h||=ll(.82,A),u.coupe=f=>{if(a=f,!n)return;let P=++l;return r.coupe(...a),m(420,y=>{P===l&&r.anime(y)})},u.juste=f=>bp[t](e).flatMap((P,y)=>P.map(E=>rr(E*f[y]))),u.pousse=(f,P,y)=>{if(c[f]=P,!!n){if(!P||y){d=d.then(()=>{r.pousse(f,c[f]?1:0),g(),u.dessine()});return}return m(r.duree||1900,E=>{r.pousse(f,E),g()})}},u.prete=()=>!!n,u};})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
