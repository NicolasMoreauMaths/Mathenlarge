function facTxt(k,r){/* facteur k x − k r */const m=-k*r;return '('+(k===1?'x':k+'x')+(m>0?' + '+m:' '+M+' '+(-m))+')';}
function solveF(k,r){const m=-k*r;const e=(k===1?'x':k+'x')+(m>0?' + '+m:' '+M+' '+(-m));
  let s=e+' = 0 : <span class="op">'+(m>0?M+m:'+'+(-m))+'</span> des deux côtés → '+(k===1?'x':k+'x')+' = '+rel(-m);
  if(k!==1)s+=' ; <span class="op">÷ '+k+'</span> → x = '+rel(r);return s;}
function genPN(n,pk){
  let r1,r2;do{r1=ri(-9,12);r2=n-r1;}while(r1===0||r2===0||r1===r2||Math.abs(r2)>12||(r1>0&&r2>0&&Math.random()<.6));
  let k1=1,k2=1;if(Math.random()<pk){if(Math.random()<.5)k1=ri(2,3);else k2=ri(2,3);}
  if(pk>.4&&Math.random()<.25){k1=ri(2,3);k2=ri(2,3);}
  const F=shuffle([[k1,r1],[k2,r2]]);
  const e=facTxt(...F[0])+facTxt(...F[1])+' = 0';
  const sum=rel(F[0][1])+' + '+par(F[1][1])+' = '+rel(n);
  return {q:'Résous l\'équation, puis calcule la <b>somme des solutions</b> :<span class="big">'+e+'</span>',short:e,
    diag:v=>{
      for(const [f,g] of [[F[0],F[1]],[F[1],F[0]]]){if(v===g[1]-f[1]&&f[1]!==0)return 'Attention au signe d\'une solution : '+solveF(...f)+'.';}
      if(v===r1*r2)return 'Tu as multiplié les deux solutions : on demande leur <b>somme</b>.';
      const kk=F.find(f=>f[0]!==1);if(kk&&v===n-kk[1]+kk[0]*kk[1])return 'Pour '+facTxt(...kk).slice(1,-1)+' = 0, n\'oublie pas de diviser par '+kk[0]+'.';
      return 'Un produit est nul si l\'un de ses facteurs est nul : écris les deux petites équations, résous-les, puis additionne les deux solutions.';},
    corr:'Un produit est nul si l\'un des facteurs est nul :<br>'+facTxt(...F[0]).slice(1,-1)+' = 0 ou '+facTxt(...F[1]).slice(1,-1)+' = 0<br>'+solveF(...F[0])+'<br>'+solveF(...F[1])+'<br>Somme des solutions : '+sum+' → couleur <b>'+n+'</b>.'};
}
