/* node et-la-question/tests/jouer.cjs [adresse] : joue les 24 histoires, avec les erreurs puis les bonnes réponses,
   en ordinateur, tablette et téléphone. Contrôle : erreurs JS, débordements, textes coupés, énoncé visible. */
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8123';
const TAILLES = [['ordinateur', 1280, 850], ['tablette', 820, 1180], ['telephone', 390, 844]];
let ko = 0, n = 0;
const dit = m => { ko++; console.log('FAUX', m); };

/* joué dans la page */
async function toutJouer(ids) {
  const pb = [], dors = t => new Promise(r => setTimeout(r, t));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const net = t => t.replace(/[\s\u00a0\u202f^]/g, '');
  const txt = h => { const e = document.createElement('div'); e.innerHTML = h.replace(/(\d+)~(\d+)/g, '$1$2'); return net(e.textContent); };
  let vus = 0, S;
  const voir = ou => {
    const d = document.documentElement;
    if (d.scrollWidth > innerWidth) pb.push(S.id + ' ' + ou + ' : débordement ' + d.scrollWidth);
    $$('#page *, #texte *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > innerWidth + 1) pb.push(S.id + ' ' + ou + ' : ' + e.tagName + ' ' + e.textContent.slice(0, 40) + ' sort à droite'); });
    if ($('#texte').getBoundingClientRect().height > $('#photo').getBoundingClientRect().height + 1) pb.push(S.id + ' ' + ou + ' : texte plus grand que la photo');
    const brut = $('#article').innerText.match(/.{0,20}(undefined|NaN|[~^{}]).{0,20}/);
    if (brut) pb.push(S.id + ' ' + ou + ' : signe brut ' + brut[0]);
  };
  const choisir = async (liste, ou) => {
    for (const k of [1, 2, 0]) {
      const e = $$('.choix button').find(x => net(x.querySelector('span').textContent) === txt(liste[k].replace(/^=/, '')));
      if (!e) { pb.push(S.id + ' ' + ou + ' : choix introuvable ' + liste[k]); return; }
      e.click();
      if (k && !$('.mot:not(.bon)')) pb.push(S.id + ' ' + ou + ' : erreur sans explication');
      voir(ou);
    }
  };
  const rep = v => {
    if (v.length) { $('#r0').value = v[0]; $('#r1').value = v[1]; } else $('#r0').value = String(v).replace('.', ',');
    $('.rep .ok').click(); voir('réponse');
  };
  for (const id of ids) {
    S = SITUATIONS.find(s => s.id === id); location.hash = id; await dors(25);
    await choisir(S.h.map(x => x[0]), 'histoire'); $('.bas .ok').click();
    await choisir(S.n.c.map(x => x[0]), 'nombres'); $('.bas .ok').click();
    $('#mienne').value = 'Combien <b>coûte</b> le voyage ?'; $('.libre .ok').click();
    for (let g = 0; $('.carte') && g < 9; g++) {
      const q = S.q.find(x => txt(x.q) === net($('.carte').textContent));
      for (const s of ['c', 'm', 't'].filter(x => x !== q.s)) { $('.bac[data-s=' + s + '] button').click(); if (!$('.mot:not(.bon)')) pb.push(id + ' : tri sans explication'); }
      $('.bac[data-s=' + q.s + '] button').click(); voir('tri');
      if (q.s === 't' && $$('#recit .vu').length !== 1) pb.push(id + ' : nombre non surligné');
      if (q.s === 'm') { await choisir(q.m, 'manque'); await dors(800); }
    }
    voir('bilan');
    if ($$('.bac li').length !== S.q.length) pb.push(id + ' : tri incomplet');
    $('.bas .ok').click();
    for (let i = 0; i < S.q.length; i++) {
      const q = S.q[i]; if (q.s !== 'c') continue;
      $('.choix button[data-i="' + i + '"]').click(); vus++;
      for (const e of q.err || []) {
        rep(e[0]);
        if (!$('#retour .mot') || net($('#retour .mot').textContent) !== txt(e[1])) pb.push(id + ' ' + i + ' : erreur ' + e[0] + ' mal reconnue : ' + ($('#retour') || {}).textContent);
      }
      rep(q.frac ? [1, 999] : 123456.7); rep(q.frac ? [1, 999] : 123456.7);
      if (!$('#voir')) pb.push(id + ' ' + i + ' : pas de correction après deux essais');
      rep(q.frac || q.r);
      if (!$('.cor .donc')) { pb.push(id + ' ' + i + ' : bonne réponse refusée'); continue; }
      const z = $('#zone').getBoundingClientRect();
      $$('.cor .calc, .cor table, .fleche, .quot').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > z.right + 1) pb.push(id + ' ' + i + ' : calcul trop large de ' + Math.round(r.right - z.right)); });
      voir('correction'); $('#autre').click();
    }
    if ($$('.choix small').length !== S.q.filter(q => q.s === 'c').length) pb.push(id + ' : questions résolues non notées');
  }
  return { pb: [...new Set(pb)], vus };
}

/* la carte déplacée à la souris, puis le plein écran */
async function glisser(c) {
  const p = await c.newPage();
  await p.goto(base + '/et-la-question/index.html#iss'); await p.waitForSelector('.choix button');
  const sorte = await p.evaluate(() => {
    const s = SITUATIONS.find(x => x.id === 'iss'), net = t => t.replace(/\s/g, '');
    const juste = t => [...document.querySelectorAll('.choix button')].find(x => net(x.textContent) === net(t)).click();
    juste(s.h[0][0]); document.querySelector('.bas .ok').click();
    juste(s.n.c[0][0]); document.querySelector('.bas .ok').click();
    document.querySelector('.libre .ok').click();
    return s.q.find(q => net(q.q) === net(document.querySelector('.carte').textContent)).s;
  });
  const a = await p.locator('.carte').boundingBox(), d = await p.locator('.bac[data-s=' + (sorte === 'c' ? 't' : 'c') + ']').boundingBox();
  await p.mouse.move(a.x + 60, a.y + 30); await p.mouse.down(); await p.mouse.move(d.x + 40, d.y + 30, { steps: 6 }); await p.mouse.up();
  if (!await p.locator('.mot').count()) dit('glisser sans effet');
  await p.click('#b-plein');
  if (!await p.evaluate(() => document.documentElement.classList.contains('projection'))) dit('plein écran sans effet');
}

(async () => {
  const b = await chromium.launch();
  await Promise.all(TAILLES.map(async ([nom, width, height]) => {
    const c = await b.newContext({ viewport: { width, height }, hasTouch: nom !== 'ordinateur', reducedMotion: 'reduce' });
    const p = await c.newPage();
    p.on('pageerror', e => dit(nom + ' JS ' + e.message));
    p.on('response', r => { if (r.status() >= 400) dit(nom + ' ' + r.status() + ' ' + r.url()); });
    for (const niv of ['6e', '5e', '4e', '3e']) {
      await p.goto(base + '/et-la-question/index.html?niv=' + niv); await p.waitForSelector('#histoires button');
      if (await p.locator('#histoires button').count() !== 6) dit(niv + ' : six histoires attendues');
    }
    const R = await p.evaluate(toutJouer, await p.evaluate(() => SITUATIONS.map(s => s.id)));
    n += R.vus; R.pb.forEach(x => dit(nom + ' ' + x));
    if (nom === 'ordinateur') await glisser(c);
  }));
  await b.close();
  console.log(n + ' questions résolues, ' + ko + ' problème(s)');
  process.exit(ko ? 1 : 0);
})();
