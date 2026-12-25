// Vérifie contenu/maisons.json : node outils/coffrets.mjs
import fs from 'fs';const D=JSON.parse(fs.readFileSync(new URL('../contenu/maisons.json',import.meta.url))),P=JSON.parse(fs.readFileSync(new URL('../contenu/partie.json',import.meta.url)));let n=0;const non=(m,t)=>{n++;console.log('!!',m,':',t)};
const nb=s=>+s.replace(',','.'),deux=(a,b)=>[a/10|0,a%10,b/10|0,b%10],eg=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
// ce que chaque énigme d'étage doit donner, recalculé à partir de ce que l'élève voit
const JUSTE={auberge_haut({murs:M}){const S=f=>M.reduce((s,p,i)=>s+f(p,M[(i+1)%M.length]),0);return deux(Math.abs(S((a,b)=>a[0]*b[1]-b[0]*a[1]))/2,S((a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])))},
  capitainerie_haut:({angles:[a,b,c]})=>deux(b-a,c-b),fournil_haut:m=>[1,2,3,4,5].sort((a,b)=>nb(m['p'+a])-nb(m['p'+b]))};
for(const k of D.ordre){const m=D.maisons[k];if(!m){non(k,'maison absente');continue}if(!P.zones['m_'+k])non(k,'zone absente');if(!P.objets['m_'+m.don]||!D.meubles[m.don]?.cadres)non(k,'meuble absent : '+m.don);
  m.variantes.forEach((v,i)=>{const r=(c,q)=>{if(c.length!=m.roues.length)non(k,`${q} ${i} : ${c.length} chiffres pour ${m.roues.length} anneaux`);c.forEach((x,j)=>{const R=m.roues[j];if(R&&R.type=='nombre'&&(x<R.min||x>R.max))non(k,`${q} ${i} : ${x} n'est pas sur l'anneau`)})};r(v.code,'variante');for(const[c]of v.pieges){r(c,'piège');if(eg(c,v.code))non(k,`variante ${i} : un piège est le bon code`)}if(JUSTE[k]&&!eg(JUSTE[k](v.m),v.code))non(k,`variante ${i} : le code devrait être ${JUSTE[k](v.m)}`)})}
console.log(n?n+' problème(s)':D.ordre.length+' coffrets vérifiés');
