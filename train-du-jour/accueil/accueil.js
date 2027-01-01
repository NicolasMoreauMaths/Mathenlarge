/* accueil.js — Le train du jour sur le titre de l'accueil (6e à 3e).
   Le train arrive, un panneau annonce le voyage ; un clic sur le titre le fait partir et ouvre le jeu. */
import { typeDuJour, NOMS } from '../voyages.js';

const ICI = new URL('.', import.meta.url).href, PAGE = 'train-du-jour/';
const LARGEURS = [383, 383, 385, 397, 354, 383, 376, 396, 397]; // des images profil-N.webp, dans l'ordre de TRAINS (scene.js)
const VAPEUR = [0, 1, 3], CLASSES = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e' };
const place = document.getElementById('tjTitre'), h1 = place.querySelector('h1'), original = h1.innerHTML;
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const jourDans = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const memoire = () => { try { return JSON.parse(localStorage.getItem('mel-train')) || {}; } catch (e) { return {}; } };
let affiche = '', depart = 0;

function etat() {
  const niveau = window.mlClasse ? mlClasse.actuelle() : '', M = memoire(), classe = CLASSES[niveau] || M.classe, auj = jourDans(0);
  const reussi = Object.keys(M.jours || {}).some(k => k.startsWith(auj + (classe || '')) && M.jours[k].r);
  return { lycee: !!niveau && !CLASSES[niveau], lien: PAGE + (CLASSES[niveau] ? '?classe=' + CLASSES[niveau] : ''), reussi, nom: NOMS[typeDuJour(reussi ? jourDans(1) : auj)], train: Math.min(LARGEURS.length - 1, Math.max(0, M.train | 0)) };
}

/* Les lettres, pour qu'elles s'enfoncent l'une après l'autre sous le train */
function lettres() {
  try { if (localStorage.getItem('mathenlarge_langue')) return original; } catch (e) {} // page traduite (traduction.js) : on ne découpe pas les mots
  const morceaux = [['Les maths, ', ''], ["ça s'en", 'accent'], ['traîn', 'tj-mot'], ['e', 'accent'], ['\u00a0!', '']], total = morceaux.reduce((s, m) => s + m[0].length, 0); let n = 0;
  return morceaux.map(([t, c]) => `<span class="${c}">${[...t].map(x => { const d = (.25 + 1.75 * (n++ / total) ** 1.5).toFixed(2); return x === ' ' ? ' ' : `<span class="tj-lettre" style="--d:${d}">${x}</span>`; }).join('')}</span>`).join('');
}

function dessiner(anime) {
  const e = etat(), cle = JSON.stringify(e); if (cle === affiche && !anime) return; affiche = cle; clearTimeout(depart);
  place.classList.toggle('tj-pret', !e.lycee); if (e.lycee) { h1.innerHTML = original; return; }
  const petit = e.reussi ? 'Réussi ! Demain :' : 'Ton train du jour', bouge = anime && !calme.matches;
  h1.innerHTML = `<a class="tj-lien" href="${e.lien}" aria-label="Les maths, ça s’entraîne ! ${petit} ${e.reussi ? '' : ': '}${e.nom}">${lettres()}</a><span class="tj-voie" aria-hidden="true" style="--l:${LARGEURS[e.train]}"><span class="tj-train${bouge ? ' tj-roule tj-arrive' : ''}" style="--img:url(${ICI}profil-${e.train}.webp)"><i></i>${VAPEUR.includes(e.train) ? '<span class="tj-fumee"></span><span class="tj-fumee"></span>' : ''}</span><span class="tj-panneau"><small>${petit}</small>${e.nom}</span></span>`;
  h1.classList.toggle('tj-anime', bouge);
}

h1.addEventListener('animationend', e => { if (e.animationName === 'tj-arrive') e.target.classList.remove('tj-roule'); });
h1.addEventListener('click', e => {
  const a = e.target.closest('.tj-lien'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || calme.matches) return;
  e.preventDefault(); const t = h1.querySelector('.tj-train'); t.classList.remove('tj-arrive'); void t.offsetWidth; t.classList.add('tj-roule', 'tj-part'); h1.querySelector('.tj-panneau').style.visibility = 'hidden';
  clearTimeout(depart); depart = setTimeout(() => { affiche = ''; location.href = a.href; }, 750);
});

const image = new Image(), debut = () => dessiner(true); image.onload = image.onerror = debut; image.src = `${ICI}profil-${etat().train}.webp`;
// Retour sur l'accueil resté ouvert, autre classe choisie, ou nouveau jour : le titre se remet à jour
addEventListener('pageshow', e => { if (e.persisted) { affiche = ''; dessiner(false); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && affiche) dessiner(false); });
addEventListener('ml-classe', () => dessiner(false));
