/* Objectif passeport — les ateliers propres à ce jeu : maison, billets, cases à cocher, téléphone, signature, tampons. */
'use strict';
const propre = t => String(t || '').replace(/[^\p{L} '’-]/gu, '').replace(/\s+/g, ' ').slice(0, 22);
const nomSur = () => propre(S.nom).trim() || 'Alex Martin';
/* Petites étoiles à la place des pièces de « Premier salaire » */
function volePieces(el, n) {
  if (calme() || !el || !el.getBoundingClientRect) return; const a = el.getBoundingClientRect();
  for (let i = 0; i < n + 2; i++) {
    const p = document.createElement('i'); p.className = 'eclat'; p.textContent = '★'; p.style.left = a.left + a.width / 2 + 'px'; p.style.top = a.top + Math.min(a.height / 2, 120) + 'px'; document.body.append(p);
    const t = (i / (n + 2)) * 6.28 + Math.random(); setTimeout(() => { p.style.transform = `translate(${Math.cos(t) * 80}px,${Math.sin(t) * 65 - 30}px) rotate(120deg) scale(.4)`; p.style.opacity = 0; }, 20); setTimeout(() => p.remove(), 850);
  }
}

/* ── Plusieurs bonnes réponses à cocher ── */
function coches(z, { options, bravo, suite, max = 40 }) {
  const d = document.createElement('div'); let err = 0; d.innerHTML = `<div class="choix coches">${options.map((o, i) => `<button type="button" role="checkbox" aria-checked="false" data-i="${i}"><i></i><span>${o.t}</span></button>`).join('')}</div><div class="pied"><button class="btn valide" type="button">Valider</button></div>`; z.append(d);
  const B = $$('[data-i]', d), mis = b => b.getAttribute('aria-checked') === 'true';
  B.forEach(b => b.onclick = () => b.setAttribute('aria-checked', !mis(b)));
  $('.valide', d).onclick = () => {
    const pris = B.filter(mis), faux = pris.find(b => !options[b.dataset.i].ok), bons = options.filter(o => o.ok).length;
    if (!pris.length) return retour(z, 'info', 'Rien n’est coché', 'Coche une réponse avant de valider.');
    if (faux) { err++; secoue(faux); faux.setAttribute('aria-checked', false); retour(z, 'ko', 'L’une de tes réponses est fausse', `« ${options[faux.dataset.i].t} » ${options[faux.dataset.i].r}`); return faute(z); }
    if (pris.length < bons) { err++; return retour(z, 'ko', 'C’est juste, mais incomplet', 'Tout ce que tu as coché est bon. Il manque encore quelque chose.'); }
    B.forEach(b => { b.disabled = true; if (mis(b)) b.classList.add('juste'); }); $('.pied', d).remove(); retour(z, 'ok', 'Exact !', bravo); gagner(prime(err, max), max, d); boutonSuite(z, suite);
  };
}

/* ── La chasse au gaspillage ── */
function maison(z, suite) {
  const d = document.createElement('div'); d.className = 'chasse';
  d.innerHTML = `<div class="maison">${img('salle-maison', 'La maison de Samia vue en coupe')}${GASPI.map(g => `<button type="button" class="pt" data-k="${g.k}" style="left:${g.x}%;top:${g.y}%" aria-label="${g.n}">${g.e}</button>`).join('')}</div><div class="fouille"><div class="eco"><b>Économies par mois</b><div class="eco-l"><span class="vide">Rien pour l’instant</span></div></div><div class="geste"><p class="attente">👈 Touche un point qui clignote dans la maison.</p></div></div>`;
  z.append(d); const G = $('.geste', d), L = $('.eco-l', d); let n = 0;
  const gagne = (g, b, err) => {
    n++; b.classList.remove('ici'); b.classList.add('fait'); b.textContent = '✓'; const v = $('.vide', L); v && v.remove(); L.insertAdjacentHTML('beforeend', `<span class="${g.g ? '' : 'nul'}">${g.e} ${g.g ? '+' + eur(g.g) : '0\u00a0€'}</span>`);
    retour(G, 'ok', g.g ? `${eur(g.g)} de gagnés par mois` : 'Rien à gagner ici', g.ok); gagner(prime(err, 10), 10, b);
    if (n === GASPI.length) boutonSuite(G, calcul, 'Faire les comptes'); else { const p = document.createElement('p'); p.className = 'attente'; p.textContent = `Encore ${GASPI.length - n} endroit${GASPI.length - n > 1 ? 's' : ''} à fouiller.`; G.append(p); }
  };
  const ouvre = (g, b) => {
    $$('.pt', d).forEach(x => x.classList.toggle('ici', x === b)); let err = 0; G.innerHTML = `<h3>${g.e} ${g.n}</h3><p>${g.q}</p>`;
    if (innerWidth < 900) G.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
    if (g.thermo) {
      G.insertAdjacentHTML('beforeend', '<div class="thermo"><div class="cadran"><b></b></div><div class="reglage"><button type="button" aria-label="Baisser d’un degré">−</button><input class="cur" type="range" min="15" max="24" value="22" aria-label="Température"><button type="button" aria-label="Monter d’un degré">+</button></div></div><div class="pied"><button class="btn petit" type="button">Régler ici</button></div>');
      const i = $('input', G), maj = () => { $('.cadran b', G).textContent = i.value + '\u00a0°C'; $('.cadran', G).style.setProperty('--t', (i.value - 15) / 9); i.setAttribute('aria-valuetext', i.value + ' degrés'); }; maj(); i.oninput = maj;
      const [m, p] = $$('.reglage button', G); m.onclick = () => { i.value--; maj(); }; p.onclick = () => { i.value++; maj(); };
      $('.pied .btn', G).onclick = () => { if (+i.value === 19) { [i, m, p].forEach(e => e.disabled = true); $('.pied', G).remove(); return gagne(g, b, err); } err++; retour(G, 'ko', +i.value > 19 ? 'Encore trop chaud' : 'Trop froid', +i.value > 19 ? 'On peut baisser encore un peu et rester bien, avec un pull.' : 'À cette température, la famille aurait froid sur le canapé.'); faute(G); };
      return;
    }
    const c = document.createElement('div'); c.className = 'choix'; G.append(c);
    melange(g.o).forEach(([t, ok, r]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; c.append(x); x.onclick = () => { if (ok) { $$('button', c).forEach(y => y.disabled = true); x.classList.add('juste'); gagne(g, b, err); } else { err++; x.disabled = true; x.classList.add('rate'); retour(G, 'ko', 'Pas tout à fait', r); faute(G); } }; });
  };
  $$('.pt', d).forEach(b => b.onclick = () => { if (!b.classList.contains('fait')) ouvre(GASPI.find(g => g.k === b.dataset.k), b); });
  const calcul = () => {
    G.innerHTML = '<h3>⚖️ Les comptes de Samia</h3><p>Au départ, le solde était de <b>−80 €</b> par mois.</p><div class="bulletin"><div class="l"><span>Total des économies</span><span class="trou" data-cible="t">?</span></div><div class="l net"><span>Nouveau solde du mois</span><span class="trou" data-cible="s">?</span></div></div>';
    etiquettes(G, { trous: { t: { rep: '85\u00a0€', aide: 'Additionne toutes les économies écrites au-dessus.' }, s: { rep: '+5\u00a0€', aide: 'Pars de −80 € et ajoute les économies. Passe-t-on au-dessus de zéro ?' } }, cartes: ['85\u00a0€', '+5\u00a0€', '−5\u00a0€', '165\u00a0€', '80\u00a0€'], fini: () => { retour(G, 'ok', 'Le budget de Samia est sauvé !', '−80 + 85 = 5. Le solde est redevenu positif, sans déménager et sans se priver de l’essentiel.'); boutonSuite(G, suite); } });
    G.scrollIntoView({ block: 'nearest' });
  };
}

/* ── Les billets de Valclair : incliner, éclairer. Le faux et son défaut changent à chaque partie ── */
const SIGNES = { filigrane: ['Aucun portrait n’apparaît à la lumière', 'le filigrane'], bande: ['La bande argentée ne brille pas', 'l’hologramme'], nombre: ['Le petit nombre ne change pas de couleur', 'le nombre brillant'] };
const billetHTML = f => `<div class="billet" data-f="${f || ''}"><svg viewBox="0 0 520 280" aria-hidden="true"><defs><linearGradient id="bg-b" x1="0" x2="1"><stop offset="0" stop-color="#cfe3ff"/><stop offset=".55" stop-color="#e9e0ff"/><stop offset="1" stop-color="#bcd3fb"/></linearGradient></defs><rect width="520" height="280" fill="url(#bg-b)"/><g fill="none" stroke="#5a7fd0" stroke-width="1.1" opacity=".5">${Array.from({ length: 15 }, (_, i) => `<path d="M0 ${20 + i * 17}C90 ${-50 + i * 24} 180 ${120 + i * 9} 270 ${20 + i * 17}S440 ${-30 + i * 22} 520 ${20 + i * 17}"/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<ellipse cx="225" cy="140" rx="82" ry="30" transform="rotate(${i * 15} 225 140)"/>`).join('')}</g><g fill="#27448f" font-family="Fredoka,sans-serif" font-weight="600"><text x="24" y="66" font-size="58">20</text><text x="150" y="42" font-size="19" letter-spacing="3">BANQUE DE VALCLAIR</text><text x="225" y="163" font-size="66" text-anchor="middle">20</text><text x="150" y="258" font-size="15">VINGT EUROS DE VALCLAIR</text></g></svg><div class="filig">${img('perso-female-c')}</div><b class="nbr">20</b><div class="bande"><i>★</i><i>20</i><i>★</i><i>20</i></div></div>`;
function billets(z, suite) {
  const faux = Math.floor(Math.random() * 3), cles = Object.keys(SIGNES), def = cles[Math.floor(Math.random() * 3)], d = document.createElement('div'); let cour = 0, err = 0;
  d.innerHTML = `<div class="onglets" role="group" aria-label="Billets">${[0, 1, 2].map(i => `<button type="button" data-n="${i}">Billet ${'ABC'[i]}</button>`).join('')}</div><div class="billet-z"></div><div class="outils"><label class="incl"><b>↔️ Incliner</b><input class="cur" type="range" min="-40" max="40" value="0" aria-label="Incliner le billet"></label><button type="button" class="lampe" aria-pressed="false">🔦 <span>Allumer la lampe</span></button></div><div class="pied"><button class="btn accuse" type="button">C’est le faux !</button></div>`;
  z.append(d); const Z = $('.billet-z', d), I = $('input', d), L = $('.lampe', d);
  const incl = () => { const v = +I.value, b = $('.billet', Z); b.style.setProperty('--r', v * .9 + 'deg'); b.style.setProperty('--i', (v + 40) / 80); b.style.setProperty('--h', b.dataset.f === 'nombre' ? 150 : 150 + (v + 40) / 80 * 80); };
  const lampe = on => { L.setAttribute('aria-pressed', on); $('span', L).textContent = on ? 'Éteindre la lampe' : 'Allumer la lampe'; Z.classList.toggle('eclaire', on); dire(on ? (cour === faux && def === 'filigrane' ? 'Lampe allumée. Aucun portrait.' : 'Lampe allumée. Un portrait apparaît.') : ''); };
  const montre = n => { cour = n; $$('.onglets button', d).forEach((b, i) => b.setAttribute('aria-pressed', i === n)); Z.innerHTML = billetHTML(n === faux ? def : ''); I.value = 0; incl(); lampe(false); };
  $$('.onglets button', d).forEach((b, i) => b.onclick = () => { montre(i); });
  I.oninput = incl; I.onchange = () => dire(cour === faux && def === 'bande' ? 'La bande reste grise. Le nombre change de couleur.' : cour === faux && def === 'nombre' ? 'La bande brille. Le nombre reste vert.' : 'La bande brille et le nombre change de couleur.'); L.onclick = () => lampe(L.getAttribute('aria-pressed') !== 'true');
  let x0 = null, v0; Z.onpointerdown = e => { x0 = e.clientX; v0 = +I.value; try { Z.setPointerCapture(e.pointerId); } catch (_) {} }; Z.onpointermove = e => { if (x0 !== null) { I.value = v0 + (e.clientX - x0) / 4; incl(); } }; Z.onpointerup = Z.onpointercancel = () => { x0 = null; };
  montre(0);
  $('.accuse', d).onclick = () => {
    if (cour !== faux) { err++; secoue($('.billet', Z)); retour(z, 'ko', 'Celui-ci est vrai', 'Tu viens d’accuser un client honnête ! Sur ce billet, les trois signes sont là. Compare avec les deux autres.'); return faute(z); }
    bien();
    $$('.onglets button', d).forEach(b => b.disabled = true); $('.pied', d).remove(); const r = $('.retour', z); r && r.classList.remove('vu');
    d.insertAdjacentHTML('beforeend', '<p class="consigne preuve"><b>C’est bien lui.</b> Mais il faut une preuve ! Qu’est-ce qui le trahit ?</p>'); const c = document.createElement('div'); c.className = 'choix'; d.append(c);
    melange(cles).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = SIGNES[k][0]; c.append(b); b.onclick = () => { if (k === def) { $$('button', c).forEach(y => y.disabled = true); b.classList.add('juste'); retour(z, 'ok', 'Faux billet démasqué !', 'Sur un vrai billet, on vérifie toujours les trois signes : le portrait à la lumière, la bande argentée et le nombre qui change de couleur. En vrai, un faux billet se remet à la banque ou à la police. On n’a pas le droit de le réutiliser.'); gagner(prime(err, 40), 40, b); boutonSuite(z, suite); } else { err++; b.disabled = true; b.classList.add('rate'); retour(z, 'ko', 'Ce signe-là est bon', 'Vérifie encore sur le billet : ' + SIGNES[k][1] + ' est normal. Cherche un autre défaut.'); faute(z); } }; });
  };
}

/* ── Le message suspect : toucher les passages louches ── */
function indices(z, suite) {
  const d = document.createElement('div'), tot = MESSAGE.t.filter(p => p[1]).length; let n = 0, err = 0;
  d.className = 'tel-z'; d.innerHTML = `<div class="tel"><div class="tel-h"><span>${MESSAGE.heure}</span><b>${MESSAGE.de}</b><span>🔋</span></div><div class="sms-b">${MESSAGE.t.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join(' ')}</div></div><div class="tel-i"><b>Indices trouvés</b><div class="loupes">${'<i>🔍</i>'.repeat(tot)}</div></div>`; z.append(d);
  $$('[data-i]', d).forEach(b => b.onclick = () => {
    const [, louche, pq] = MESSAGE.t[b.dataset.i]; b.disabled = true;
    if (!louche) { err++; b.classList.add('sain'); retour(z, 'ko', 'Pas forcément louche', pq); return faute(z); }
    bien();
    b.classList.add('louche'); $$('.loupes i', d)[n++].classList.add('on'); retour(z, 'ok', `Indice n° ${n}`, pq); bip(740);
    if (n === tot) { $$('[data-i]', d).forEach(x => x.disabled = true); gagner(prime(err, 40), 40, b); retour(z, 'ok', 'Arnaque démasquée !', pq + '<br><b>Les trois signes à retenir :</b> on te presse, on t’envoie un lien étrange, on te demande tes codes.'); boutonSuite(z, suite); }
  });
}

/* ── Signature au doigt ou à la souris (elle reste dans ce navigateur) ── */
function signer(zone, fini) {
  zone.innerHTML = '<canvas width="520" height="180" aria-label="Zone de signature"></canvas><div class="sig-b"><button type="button" class="btn petit" disabled>C’est signé</button><button type="button" class="btn clair petit">Effacer</button><button type="button" class="lien-acc">Signer au clavier</button></div>'; zone.classList.add('active');
  const c = $('canvas', zone), x = c.getContext('2d'), [ok, raz, cl] = $$('button', zone); let l = 0, p = null; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#22306b';
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 520 / r.width, (e.clientY - r.top) * 180 / r.height]; };
  c.onpointerdown = e => { p = pos(e); try { c.setPointerCapture(e.pointerId); } catch (_) {} };
  c.onpointermove = e => { if (!p) return; const q = pos(e); x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (l > 150) ok.disabled = false; };
  c.onpointerup = c.onpointercancel = () => { p = null; };
  raz.onclick = () => { x.clearRect(0, 0, 520, 180); l = 0; ok.disabled = true; };
  cl.onclick = () => { raz.onclick(); let t = 82; x.textAlign = 'center'; do { x.font = `italic 500 ${t -= 4}px Fredoka,sans-serif`; } while (x.measureText(nomSur()).width > 470); x.fillText(nomSur(), 260, 115); ok.disabled = false; ok.focus(); };
  ok.onclick = () => { try { S.sig = rogne(c).toDataURL('image/png'); sauver(); } catch (_) {} const i = new Image(); i.src = S.sig || ''; i.alt = 'Ta signature'; zone.classList.remove('active'); zone.innerHTML = ''; zone.append(i); bip(660, 880); fini(); };
}

/* Garde seulement la partie dessinée */
function rogne(c) {
  const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); }
  if (e <= a || f <= b) return c; const r = document.createElement('canvas'); r.width = e - a + 13; r.height = f - b + 13; r.getContext('2d').drawImage(c, 6 - a, 6 - b); return r;
}

/* ── Encre des tampons ── */
const FORMES_T = {
  rond: r => `<circle cx="100" cy="100" r="${92 * r}"/>`, ovale: r => `<ellipse cx="100" cy="100" rx="${97 - 97 * (1 - r)}" ry="${68 - 90 * (1 - r)}"/>`,
  carre: r => { const m = 100 * (1 - r) + 6; return `<rect x="${m}" y="${m + 22}" width="${200 - 2 * m}" height="${156 - 2 * m}" rx="12"/>`; },
  hexa: r => `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => `${(100 + 98 * r * Math.cos(i * Math.PI / 3)).toFixed(1)},${(100 + 98 * r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(' ')}"/>`,
  fleur: r => { let p = ''; for (let i = 0; i <= 120; i++) { const a = i * Math.PI / 60, k = (r > .95 ? 90 + 6 * Math.cos(12 * a) : 90 * r); p += (i ? 'L' : 'M') + (100 + k * Math.cos(a)).toFixed(1) + ' ' + (100 + k * Math.sin(a)).toFixed(1); } return `<path d="${p}Z"/>`; },
  bouclier: r => `<path transform="translate(100 100) scale(${r}) translate(-100 -100)" d="M100 4C128 22 158 28 188 28C192 96 170 160 100 196C30 160 8 96 12 28C42 28 72 22 100 4Z"/>`
};
function encre(ep, date, gros) {
  const L = gros || (ep.nom.length > 9 && ep.nom.includes(' ') ? ep.nom.split(/ (?!.* )/) : [ep.nom]), t = Math.min(34, ...L.map(m => (ep.forme === 'bouclier' ? 184 : 215) / m.length)), h = L.length > 1 ? 88 : 108;
  return `<svg class="encre" viewBox="0 0 200 200" style="color:${ep.c}" role="img" aria-label="Visa ${ep.nom} obtenu"><g filter="url(#f-encre)"><g fill="none" stroke="currentColor"><g stroke-width="5">${FORMES_T[ep.forme](1)}</g><g stroke-width="2">${FORMES_T[ep.forme](.89)}</g></g><g fill="currentColor" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600"><text x="100" y="${h - 32}" font-size="15" letter-spacing="2">${gros ? 'VALCLAIR' : 'VISA N° ' + ep.n}</text>${L.map((m, i) => `<text x="100" y="${h + i * 30}" font-size="${t.toFixed(1)}">${m.toUpperCase()}</text>`).join('')}<text x="100" y="${L.length > 1 ? 145 : 136}" font-size="15">${date || ''}</text></g></g></svg>`;
}
/* L'élève pose lui-même le tampon : glisser, ou toucher le tampon puis la case */
function tamponner(z, svg, fini) {
  z.innerHTML = `<div class="tampon-z"><button type="button" class="tampon" aria-label="Le tampon">${img('objet-tampon')}</button><span class="fl" aria-hidden="true">➜</span><div class="case-t" data-cible="v" tabindex="0" role="button" aria-label="La case du visa"><span>Pose le tampon ici</span></div></div>`;
  const t = $('.tampon', z); glissable(t, z, c => {
    if (t.disabled) return; t.disabled = true; $('.fl', z).remove(); c.innerHTML = `${svg}${img('objet-tampon').replace('<img', '<img class="frappe"')}`; c.classList.add('fait'); t.style.visibility = 'hidden';
    setTimeout(() => { bip(180, 120); c.classList.add('encree'); }, calme() ? 0 : 330); setTimeout(() => { const f = $('.frappe', c); f && f.remove(); t.remove(); fini(); }, calme() ? 30 : 900);
  });
}
