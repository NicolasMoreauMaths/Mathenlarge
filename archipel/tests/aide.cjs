// Gestes communs aux robots : mesurer en marchant d'un rond à l'autre, répondre sur la figure, taper un nombre.
module.exports = p => {
  const ev = (f, a) => p.evaluate(f, a), attend = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t });
  const libre = () => attend(() => !__ile.K.J.fige && !__ile.K.enScene, null, 40000);
  const rond = (l, k) => ev(([l, k]) => { const r = __ile.K.reps.find(r => r.lieu == l && r.k == k), q = r.pres ? r.pres() : [r.x, r.z]; return [q[0], q[1], r.y]; }, [l, k]);
  const mesure = async (l, a, b) => {
    for (const k of [a, b]) { await libre(); const r = await rond(l, k); await ev(r => __ile.K.poser(r[0], r[1], null, r[2]), r); if (k == a) await attend(([l, k]) => __ile.K.trait.a?.lieu == l && __ile.K.trait.a.k == k, [l, k], 5000).catch(async () => { throw new Error(`rond ${l} ${k} : rien ne se passe ` + await ev(l => { const K = __ile.K, J = K.J; return JSON.stringify([K.P().d, K.P().mes[l], __ile.E.vu('d-' + l), J.x, J.y, J.z, K.trait.a?.k, !!__ile.CAM.viseur]); }, l)); }); }
    await attend(([l, k]) => l == 'barriere' ? __ile.E.vu('barriere') || __ile.K.enScene : __ile.K.P().mes[l]?.[k] != null, [l, [a, b].sort().join('')], 5000).catch(() => { throw new Error(`mesure ${l} ${a}${b} : absente`); });
    const m = await ev(([l, k]) => __ile.K.P().mes[l]?.[k], [l, [a, b].sort().join('')]); console.log('  mesure', a + b, m ?? ''); return m;
  };
  // Le raisonnement sur la figure : une mauvaise réponse d'abord si `faux`, puis la bonne
  let etapes = 0; const figure = async faux => {
    for (; ;) {
      await attend(() => !document.querySelector('#cadran').hidden && (__ile.K.dem || __ile.K.gr || document.querySelector('#cadran .pave')), null, 25000); const e = await ev(() => __ile.K.dem ? __ile.K.dem.q : null); if (!e) return;
      const clic = bon => ev(bon => { const e = __ile.K.dem; if (!e) return; const B = [...document.querySelectorAll(e.sur ? '#cibles button' : '#cadran .repo,#cadran .outil')], ok = b => e.sur ? b.dataset.k == e.bon : e.outil ? b.dataset.k == e.outil : !!b.dataset.bon; const b = B.find(b => !b.disabled && ok(b) == bon); b?.click(); return !!b; }, bon);
      if (faux) { await clic(false); if (!await ev(() => __ile.K.dem)) throw new Error('mauvaise réponse acceptée : ' + e); if (await ev(() => document.querySelector('#cadran .retour').hidden)) throw new Error('pas de retour : ' + e); } if (!await clic(true)) throw new Error('pas de bonne réponse : ' + e); etapes++; await attend(q => __ile.K.dem?.q != q, e, 5000);
    }
  };
  const pave = async v => { const D = p.locator('#cadran'); for (const c of String(v).replace('.', ',')) await D.locator('.pave button', { hasText: new RegExp(`^${c}$`) }).click(); await D.locator('.gros').click(); };
  const balance = async () => { await attend(() => __ile.K.bal, null, 15000); const n = await ev(() => { const K = __ile.K, B = K.bal, T = K.T; if (T.niv == 3) B.touche(0, 'f'); for (const s of [0, 1]) B.touche(s, 'p'); for (let i = 0; i < T.ec; i++) for (const s of [0, 1]) B.touche(s, 'c'); return T.ea - T.ec; }); if (n > 1) { await p.locator('#cadran .pave').waitFor({ timeout: 8000 }); await pave(await ev(() => __ile.K.T.x)); } await attend(() => __ile.K.P().infos.includes('caisse'), null, 8000); console.log('  balance : une caisse pèse', await ev(() => __ile.K.T.x)); };
  return { ev, attend, libre, rond, mesure, figure, pave, balance, get etapes() { return etapes; } };
};
