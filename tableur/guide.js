/* guide.js — la première fois qu'un geste est demandé : une main montre où cliquer, une ligne dit quoi faire.
   Le conseil suit ce que fait l'élève (rien de choisi, en train d'écrire, prêt à valider). Il ne donne jamais la réponse. */
import { h, ico, phrase } from './outils.js';
import { plage, lire, nom, estFormule } from './formules.js';

export function creerGuide({ F, K, doigt, champ }) {
  const main = h('div', { class: 'main-guide', hidden: true, 'aria-hidden': 'true' }, ico('main')), aide = h('p', { class: 'aide', 'aria-live': 'polite', hidden: true }), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.body.append(main); let trajet = null, boucle = 0, dit = '';
  const boite = x => { const e = typeof x === 'function' ? x() : x; return e && e.isConnected && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  const centre = b => [b.left + b.width * .55, b.top + b.height * .62];
  function bouger(t) {
    boucle = 0; if (!trajet) return; const a = boite(trajet[0]), z = trajet[1] && boite(trajet[1]);
    if (!a) main.hidden = true; else {
      const [x0, y0] = centre(a), [x1, y1] = z ? centre(z) : [x0, y0], c = (t % 2600) / 2600, p = calme ? 0 : z ? Math.max(0, Math.min(1, (c - .18) / .55)) : 0, q = p * p * (3 - 2 * p), saute = z || calme ? 0 : Math.abs(Math.sin(t / 330)) * 7;
      main.hidden = false; main.style.transform = `translate(${x0 + (x1 - x0) * q}px,${y0 + (y1 - y0) * q + saute}px)`; main.style.opacity = z && c > .9 && !calme ? 0 : 1;
    }
    boucle = requestAnimationFrame(bouger);
  }
  function montrer(texte, de, vers) {
    if (texte !== dit) { dit = texte || ''; aide.hidden = !dit; aide.replaceChildren(...(dit ? [ico('main'), h('span', null, phrase(dit))] : [])); }
    trajet = de ? [de, vers] : null; if (!trajet) main.hidden = true; else if (!boucle) boucle = requestAnimationFrame(bouger);
  }
  const touche = k => () => [...K.el.querySelectorAll('.k')].find(b => k === 'OK' ? b.classList.contains('ok') : k === 'EFF' ? b.classList.contains('eff') : b.textContent === k), valider = () => doigt() ? touche('OK')() : F.barre.querySelector('.ok');
  /* le conseil du moment */
  function conseil(E, bon) {
    if (!E || !E.guide || bon) return montrer('');
    const tel = doigt(), C = tel ? 'Touche' : 'Clique sur', ici = F.selection(), en = F.edite(), v = F.champ.value.trim(), td = r => () => F.td(r), S = F.cellules();
    if (E.t === 'clic' && E.confirme) return montrer(`${C} une case. Son nom s'affiche en haut à gauche. Quand c'est la bonne, appuie sur « C'est elle ».`, ici ? () => F.barre.querySelector('.nomc') : td('A1'), ici ? null : td('C4'));
    if (E.t === 'clic') return montrer(`${C} une case de la feuille.`, td('A1'), td(derniere(F)));
    if (E.t === 'tete') { const n = /\d/.test(E.bon); return montrer(n ? 'Les numéros des lignes sont à gauche de la feuille.' : 'Les lettres des colonnes sont tout en haut de la feuille.', () => F.tete(n ? '1' : 'A'), () => F.tete(n ? String(lire(derniere(F)).l) : nom(lire(derniere(F)).c, 1)[0])); }
    if (E.t === 'nom') return montrer(tel && !champ() ? 'Touche le cadre blanc pour écrire la lettre, puis le numéro.' : 'Remonte jusqu\'à la lettre, puis va à gauche jusqu\'au numéro. Écris les deux, collés.', tel && !champ() ? () => document.querySelector('.rep') : null);
    if (E.t === 'trous') return montrer(`${C} une étiquette : elle se place dans le cadre en pointillés.`);
    if (E.t === 'plage') { const P = plage(E.bon), z = F.zone(); if (z.length > 1) return montrer('Les cases choisies sont éclairées. Quand tu les as toutes, appuie sur « Vérifier ».'); return montrer(!tel ? 'Appuie sur la première case, garde le bouton de la souris enfoncé et glisse jusqu\'à la dernière.' : z.length ? 'Tire le rond bleu jusqu\'à la dernière case.' : 'Touche la première case.', tel && z.length ? () => F.poignee : td(P[0]), tel && !z.length ? null : td(P[P.length - 1])); }
    if (E.glisse) {
      const Z = plage(Object.keys(E.en)[0]), bas = Z.length < 2 || lire(Z[0]).c === lire(Z[1]).c; if (ici !== E.source) return montrer(`${C} la case qui contient la formule.`, td(E.source));
      return montrer(`Attrape le petit carré vert, dans le coin de la case, et tire vers ${bas ? 'le bas' : 'la droite'}.`, () => F.poignee, td(Z[Z.length - 1]));
    }
    if (E.t === 'remplir' || E.t === 'donnee') {
      const L = E.t === 'donnee' ? E.cellules.flatMap(z => plage(z)) : [].concat(E.libre).flatMap(z => plage(z)), seule = L.filter(r => F.libre(r)).length === 1 ? L.find(r => F.libre(r)) : null, plein = ici && S[ici] !== undefined;
      if (en) return v && !(S[en] !== undefined && v === String(S[en])) ? montrer(tel ? 'Valide avec la touche orange.' : 'Valide avec la touche Entrée, ou avec le bouton orange.', valider) : v ? montrer('Efface ce qui est écrit, puis écris la bonne valeur.', tel ? touche('EFF') : null) : montrer(tel ? 'Écris avec les touches du bas.' : 'Écris avec ton clavier.');
      if (!ici || !F.libre(ici)) return montrer(seule ? `${C} la case jaune.` : `${C} la bonne case jaune.`, seule && td(seule));
      return montrer(tel ? 'Touche encore une fois la case pour écrire.' : plein ? 'Tape la bonne valeur au clavier : elle remplace l\'ancienne.' : 'Écris avec ton clavier.', tel && td(ici));
    }
    if (E.t === 'formule') {
      const c = Object.keys(E.en)[0].split(':')[0]; if (!en) { if (S[c] !== undefined) return montrer(''); return ici === c ? montrer(tel ? 'Touche la case jaune pour écrire dedans.' : 'La case jaune est choisie. Écris ta formule avec ton clavier.', tel && td(c)) : montrer(`${C} la case jaune.`, td(c)); }
      if (!v) return montrer('Par quel signe commence une formule ?'); if (!estFormule(v)) return montrer('Il manque un signe au tout début.');
      if (/[=+\-*/(;:]$/.test(v)) return montrer(`${C} une case de la feuille : son nom s'écrit tout seul.`); if (!/[+\-*/]/.test(v)) return montrer('Quel signe faut-il écrire ensuite ?'); return montrer('Quand ta formule est finie, valide.', valider);
    }
    montrer('');
  }
  return { aide, conseil, cacher: () => montrer('') };
}
const derniere = F => Object.keys(F.cellules()).filter(r => F.td(r)).sort((a, b) => lire(a).l - lire(b).l || lire(a).c - lire(b).c).pop() || 'A1';
