// le lien avec Mathenlarge : XP des chapitres terminés (une seule fois), bouton de retour dans les réglages
export default async({p,photo,dodo})=>{console.log('script du site présent',await p.evaluate(()=>!!window.mlXpAteliers));
const xp=()=>p.evaluate(()=>localStorage.getItem('mathenlarge_xp_total')+' en attente '+localStorage.getItem('mathenlarge_xp_pending'));
await p.evaluate(()=>{Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:3,etape:'3_debut'});jeu.J.garder()});await dodo(600);await photo('note');console.log('chapitre 3 atteint :',await xp(),'|',await p.evaluate(()=>JSON.stringify(jeu.J.Site.reussites())));
await p.evaluate(()=>jeu.J.garder());console.log('gardé une 2e fois :',await xp());
await p.evaluate(()=>{Object.assign(jeu.J.S,{chapitre:8,etape:'8_fin'});jeu.J.garder()});await dodo(300);console.log('fin du jeu :',await xp(),'|',await p.evaluate(()=>Object.keys(jeu.J.Site.reussites()).join(' ')));
await p.evaluate(()=>{Object.assign(jeu.J.S,{chapitre:2,etape:'2_debut'});jeu.J.garder()});console.log('rejoue le 2 :',await xp());
await p.evaluate(()=>document.querySelector('#b_reglages').click());await dodo(600);await photo('reglages');console.log('boutons des réglages :',await p.evaluate(()=>[...document.querySelectorAll('#panneau button')].map(b=>b.textContent.trim().slice(0,28)).join(' | ')));
await p.evaluate(()=>[...document.querySelectorAll('#panneau button')].find(b=>/Mathenlarge/.test(b.textContent)).click());await dodo(600);await photo('quitter');console.log(await p.evaluate(()=>[...document.querySelectorAll('#panneau button')].map(b=>b.textContent.trim()).join(' | ')))};
