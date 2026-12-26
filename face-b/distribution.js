// Qui porte quoi : [couleur, saturation d'origine gardée]
export const ALIX={gain:{hair:1.25,hairback:1.1},couleurs:{hair:['#c98a6a',0],hairback:['#c98a6a',0],eyeiris:['#a8c88a',.0],facebrow:['#a06a55',.2],faceeyeline:['#6a4238',.2],faceeyelash:['#6a4238',.2]}};
export const CORPS_ALIX={cacher:['face','facebrow','facemouth','eyeiris','eyehighlight','eyewhite','faceeyelash','faceeyeline','hair'],couleurs:{tops:['#eeb04a',.0],bottoms:['#8094c0',0]}};
export const INES={cacher:['accessory','eyeextra'],gain:{hair:1.0,hairback:.95},couleurs:{hair:['#6b4038',0],hairback:['#7a4a40',0],eyeiris:['#b98a5a',0],facebrow:['#7a4a40',.2],faceeyeline:['#4a2c28',.3],faceeyelash:['#4a2c28',.3],tops:['#ffffff',1],bottoms:['#5a5f78',0]}};
export const SAM={couleurs:{tops:['#dfe6f4',.6],hair:['#ffffff',.55],eyeiris:['#ffffff',.75],facebrow:['#ffffff',.6]}};
const CORPS={cacher:CORPS_ALIX.cacher};
export const NOE={gain:{hairback:.8},couleurs:{hairback:['#7a5236',0],facebrow:['#5a3a28',.2],faceeyeline:['#4a2c22',.3],faceeyelash:['#4a2c22',.3],eyeiris:['#c08a55',0]}};
export const CORPS_NOE={...CORPS,couleurs:{tops:['#7fb0a0',0],bottoms:['#7a86a8',0]}};
export const MADO={cacher:['eyeextra'],gain:{hair:1,hairback:1.1},couleurs:{hair:['#dcd6dc',0],hairback:['#c8c2ca',0],eyeiris:['#9ab0b8',.1],facebrow:['#9a949c',0],faceeyeline:['#5a4448',.2],faceeyelash:['#5a4448',.2]}};
// la maire : tête d'AvatarSample_F, tenue de Fumiriya ; Thierry : Fumiriya, avec le sweat de Sam
export const MAIRE={gain:{hair:.95,hairback:1},couleurs:{hair:['#8a7468',0],hairback:['#7c675c',0],eyeiris:['#a88a68',0],facebrow:['#6a5048',.2],faceeyeline:['#4a2c28',.3],faceeyelash:['#4a2c28',.3]}};
export const CORPS_MAIRE={cacher:[...CORPS_ALIX.cacher,'hairback'],tex:{onepice:'maire_onepice'},gain:{onepice:1,shoes:.8},couleurs:{onepice:['#fff',1],shoes:['#3a3a4a',0]}};
export const THIERRY={cacher:['tops','bottoms','shoes','body'],gain:{hair:.86,hairback:.8},couleurs:{hair:['#8d8580',0],hairback:['#7a726e',0],eyeiris:['#8fa0b8',.0],facebrow:['#6a605c',.0],faceeyeline:['#4a3c3c',.2],faceeyelash:['#4a3c3c',.2]}};
export const CORPS_THIERRY={...CORPS,gain:{tops:.82},couleurs:{tops:['#7f8f86',.15],bottoms:['#6a6a76',0]}};
