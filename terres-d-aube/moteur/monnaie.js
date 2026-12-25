// L'argent du jeu se compte en centièmes d'écu (nombres entiers) : 120 = 1,20 écu.
export const ecus=c=>c%100?(c/100).toFixed(2).replace('.',','):String(c/100);
export const mot=c=>c>=200?'écus':'écu';
