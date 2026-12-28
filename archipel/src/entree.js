// L'entrée du jeu. La page, le style et ce fichier doivent être de la même version : si le navigateur a gardé une vieille page,
// on va chercher la bonne et on la met en place avant de démarrer. Et si le démarrage échoue quand même, on recharge une fois, sans rien demander.
const V = __VERSION__, H = document.documentElement, $ = s => document.querySelector(s), CLE = 'archipel-relance'; let pret = false;
window.__pret = () => { pret = true; try { sessionStorage.removeItem(CLE); } catch { } };
const secours = async e => {
  if (pret) return; console.warn('Archipel : démarrage impossible', e); let deja = 1; try { deja = +sessionStorage.getItem(CLE) || 0; sessionStorage.setItem(CLE, deja + 1); } catch { }
  if (!deja) { await Promise.allSettled(['./', 'index.html', 'style.css', 'jeu.js'].map(u => fetch(u, { cache: 'reload' }))); location.reload(); return; }
  const j = $('#jauge') || $('#accueil') || document.body; j.hidden = false; j.textContent = 'Le jeu ne démarre pas. Vérifie ta connexion, puis recharge la page.';
};
const aMoi = e => /jeu\.js/.test(e?.stack || '') && !/NotAllowed|Abort|NotSupported/.test(e.name) && e.message != 'WebGL absent'; addEventListener('error', e => aMoi(e.error) && secours(e.error)); addEventListener('unhandledrejection', e => aMoi(e.reason) && secours(e.reason));
(async () => {
  if (H.dataset.v != V) { const t = await (await fetch('index.html?v=' + V, { cache: 'reload' })).text(), D = new DOMParser().parseFromString(t, 'text/html'); if (D.querySelector('#jouer')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'style.css?v=' + V; await new Promise(ok => { l.onload = l.onerror = ok; document.head.append(l); }); document.querySelectorAll('link[href^="style.css"]').forEach(x => x != l && x.remove()); D.querySelectorAll('script').forEach(x => x.remove()); document.body.className = D.body.className; document.body.innerHTML = D.body.innerHTML; H.dataset.v = V; } }
  await import('./main.js');
})().catch(e => e?.message != 'WebGL absent' && secours(e));
