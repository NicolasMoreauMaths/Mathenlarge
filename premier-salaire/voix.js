/* Lecture à voix haute, avec la voix de l'appareil (rien n'est téléchargé). Un bouton 🔊 se pose tout seul sur chaque texte à lire. */
'use strict';
(() => {
  const V = window.speechSynthesis; if (!V || !window.SpeechSynthesisUtterance) return;
  let voix = null, cour = null, garde = 0;
  /* Voix française, de préférence installée sur l'appareil ; s'il y a des voix mais aucune française, pas de boutons */
  const cherche = () => { const L = V.getVoices(), F = L.filter(v => /^fr/i.test(v.lang)); voix = F.find(v => v.localService && /fr[-_]FR/i.test(v.lang)) || F.find(v => v.localService) || F.find(v => /fr[-_]FR/i.test(v.lang)) || F[0] || null; document.body.classList.toggle('sans-voix', L.length > 0 && !voix); };
  cherche(); V.addEventListener && V.addEventListener('voiceschanged', cherche);

  /* Ce qu'on lit pour chaque zone */
  const net = e => { const c = e.cloneNode(true); c.querySelectorAll('.ecoute,.trou,svg,.sr,.dedans,em,.zip-p,.revoir').forEach(x => x.remove()); c.querySelectorAll('p,div,li,small,td,th,span.nm,br,b.t,.qui,h1,h2,h3').forEach(x => x.append('. ')); c.querySelectorAll('span,b').forEach(x => { if (x.nextSibling && x.nextSibling.nodeType === 1) x.append(', '); }); c.querySelectorAll('small').forEach(x => x.prepend('. ')); return c.textContent; };
  const liste = (r, s) => [...r.querySelectorAll(s)].filter(e => e.offsetParent).map(net), pere = z => z.parentElement;
  const reponses = r => { const L = liste(r, '.choix button'); return L.length ? ['Voici les réponses possibles.', ...L] : []; };
  const ZONES_V = [
    ['.carte>h2:not(.sr)', z => { const r = pere(z), K = liste(r, '.main .carte-g'), B = liste(r, '.bac'); return [net(z), ...liste(r, '.consigne'), ...liste(r, '.bulletin .tete,.bulletin .l,.releve tr,.offre,.cheque .lg-c'), ...(K.length ? ['Voici les étiquettes.', ...K] : []), ...(B.length ? ['Voici les boîtes.', ...B] : []), ...reponses(r)]; }],
    ['.pile', z => liste(z, '.lettre'), 'ajout'], ['.sms-b', z => liste(z, 'button'), 'ajout'],
    ['.geste>h3', z => [net(z), ...liste(pere(z), 'p,.bulletin .l'), ...reponses(pere(z))]],
    ['.qz,.preuve', z => [net(z), ...liste(pere(z), '.nbr-r'), ...reponses(pere(z))]],
    ['.zip-h', z => [net(z), ...[...pere(z).querySelectorAll('p')].map(net)]], ['.info-mot .h', z => [net(z.querySelector('b')), ...[...pere(z).querySelectorAll('p')].map(net)]],
    ['.lex-l .def', z => [net(pere(z).querySelector('summary')), net(z), net(z.nextElementSibling)]],
    ['.corr details>p', z => { const d = pere(z); return [net(d.querySelector('summary span')), 'Bonne réponse.', ...liste(d, '.j'), net(z)]; }],
    ['.intro .q', z => [net(z), ...liste(pere(z), '.regles li')]],
    ['.bulle,.retour,.accueil .sous,.retenir,.aff,.evt p', z => [net(z)]]
  ];
  const TOUT = ZONES_V.map(z => z[0]).join(',');
  const dit = t => t.replace(/[\u00a0\u202f]/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/[−-](?=\d)/g, ' moins ').replace(/ [−] /g, ' moins ').replace(/×/g, ' fois ').replace(/=/g, ' égale ').replace(/ \+ /g, ' plus ').replace(/\+(?=\d)/g, 'plus ').replace(/°C/g, ' degrés').replace(/％/g, '')
    .replace(/EDUCFI/g, 'éduc fi').replace(/https/g, 'h t t p s').replace(/Zip/g, 'Zippe').replace(/\bvs\b/g, 'ou').replace(/[«»→←✓✕★☆▶…]/g, ' ').replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/gu, ' ').replace(/([.?!:;,])[\s.]*\.(?=\s|$)/g, '$1').replace(/\s+/g, ' ').trim();
  window.texteLu = z => { const Z = ZONES_V.find(k => z.matches(k[0])); return Z[1](z).map(dit).filter(t => /[\p{L}\d]/u.test(t)); };

  function taire() { V.cancel(); clearInterval(garde); if (cour) { cour.classList.remove('lit'); cour.setAttribute('aria-label', 'Écouter'); cour.textContent = '🔊'; } cour = null; }
  function lire(b, z) {
    const meme = cour === b; taire(); if (meme) return; cour = b; b.classList.add('lit'); b.textContent = '⏹'; b.setAttribute('aria-label', 'Arrêter la lecture'); cherche();
    /* Phrase par phrase : certains navigateurs coupent les longs textes */
    const P = texteLu(z).flatMap(t => t.match(/[^.?!]+[.?!]*(?:\s|$)|\S+/g) || [t]).map(t => t.trim()).filter(t => /[\p{L}\d]/u.test(t)); let parti = false;
    P.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; if (voix) u.voice = voix; u.rate = .93; u.onstart = () => { parti = true; }; if (i === P.length - 1) u.onend = () => { if (cour === b) taire(); }; V.speak(u); });
    const t0 = Date.now(); garde = setInterval(() => { if (!b.isConnected) taire(); else if (!parti && Date.now() - t0 > 4000) { taire(); document.body.classList.add('sans-voix'); const n = document.createElement('p'); n.className = 'pas-voix'; n.setAttribute('role', 'status'); n.textContent = 'Cet appareil n’a pas de voix française.'; document.body.append(n); setTimeout(() => n.remove(), 4000); } }, 200);
  }
  addEventListener('pagehide', taire);

  function pose(r) {
    const L = r.matches && r.matches(TOUT) ? [r] : []; L.push(...r.querySelectorAll(TOUT));
    L.forEach(z => {
      if (z.querySelector('.ecoute') || !z.textContent.trim()) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'ecoute'; b.textContent = '🔊'; b.setAttribute('aria-label', 'Écouter'); b.title = 'Écouter';
      b.onclick = e => { e.stopPropagation(); e.preventDefault(); lire(b, z); }; const c = z.matches('.info-mot .h') && z.querySelector('button'), t = z.matches('.retour,.retenir') && z.querySelector('.t,h3');
      c ? c.before(b) : z.matches('.bulle') ? z.prepend(b) : (t || z).append(b);
    });
  }
  new MutationObserver(M => M.forEach(m => { const z = m.target.closest && m.target.closest(TOUT); if (z) pose(z); m.addedNodes.forEach(n => n.nodeType === 1 && n.isConnected && pose(n)); })).observe(document.body, { childList: true, subtree: true });
  pose(document.body);
})();
