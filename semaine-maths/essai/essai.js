/* L'essai : lance le piratage sur la copie figée de l'accueil, et permet de sauter à chaque étape. */
{
  const site = document.getElementById('site'), mot = document.getElementById('essaiMot'), liste = document.getElementById('essaiListe'), ouvrir = document.querySelector('#essai .ouvrir');
  const dire = (t, ms = 3200) => { mot.textContent = t; mot.hidden = false; clearTimeout(dire.t); dire.t = setTimeout(() => { mot.hidden = true; }, ms); };
  const boutons = [...liste.querySelectorAll('button')], marquer = id => boutons.forEach(b => b.setAttribute('aria-current', b.dataset.a === id));
  const calque = Calque.creer({ site, margot: [...document.querySelectorAll('#site .hero-margot-img, #site .barre-margot-avatar'), ...document.querySelectorAll('#site .margot-bulle')], surEtape: e => { document.body.dataset.etape = e; if (e !== 'jours') marquer(e); else if (!boutons.some(b => /^j/.test(b.dataset.a) && b.getAttribute('aria-current') === 'true')) marquer('j1'); } });
  const actions = { arrivee: calque.arrivee, lampe: () => calque.lampe(), enigme: () => calque.enigme(), j1: () => calque.jour(1, 'Mardi 9 mars'), j2: () => calque.jour(2, 'Jeudi 11 mars'), j3: () => calque.jour(3, 'Lundi 15 mars'), fin: calque.fin };
  liste.addEventListener('click', e => { const a = e.target.dataset.a; if (!a) return; mot.hidden = true; choisi = true; marquer(a); actions[a](); if (innerWidth < 900) basculer(false); });
  const basculer = v => { liste.hidden = !v; ouvrir.setAttribute('aria-expanded', v); ouvrir.innerHTML = v ? 'Fermer' : 'Étapes<i> de l’essai</i>'; };
  ouvrir.addEventListener('click', () => basculer(liste.hidden));
  site.addEventListener('click', e => { if (e.target.closest('a, button, [role=button], label, input, .chapter-card')) { e.preventDefault(); e.stopPropagation(); dire('Ici, c’est une copie de ton accueil : les boutons ne mènent nulle part.'); } }, true);
  site.addEventListener('submit', e => e.preventDefault(), true);
  let choisi = false; const partir = () => setTimeout(() => { if (!choisi) calque.arrivee(); }, 1400);
  document.fonts.load('40px "Rubik Glitch"').finally(() => document.readyState === 'complete' ? partir() : addEventListener('load', partir, { once: true }));
}
