/* Espace professeur, rubrique « Sauvegarde et corbeille » : ce qui protège d'une maladresse.
   1. La liste des noms est recopiée toute seule dans un dossier choisi par le professeur (Chrome, Edge), ou téléchargée à chaque changement (autres navigateurs).
   2. Ce qui est supprimé passe 30 jours par la corbeille (mission-cv-firebase.js : /corbeille).
   Chargé avant espace-prof.js, qui lui passe ses outils. Les noms ne quittent jamais l'ordinateur. */
'use strict';
window.ESPACE_SECOURS = o => {
  const { $, esc, FB, boite, FIN, agir, dire, souci, fichier, rendre } = o, FICHIER = 'espace-prof-noms.json', JOURS = 30, JOUR = 864e5, pl = n => n > 1 ? 's' : '';
  const DOSSIER = typeof window.showDirectoryPicker === 'function';

  /* ── La liste des noms, enregistrée toute seule ── */
  let R = null, etat = 'non', minuteur = null; /* R : { h: dossier, nom, date: celle du fichier écrit, ecrit: dernier changement enregistré } ou { telecharge: true, ecrit } ; etat : non | ok | pause | perdu */
  const verrou = f => navigator.locks ? navigator.locks.request('mel_noms_fichier', f) : f();
  const poser = async x => { R = x; await NOMS.poserReglage('auto', x); };
  const pret = NOMS.pret.then(async ok => { if (!ok) return; R = NOMS.reglage('auto') || null; if (!R) return; if (R.telecharge) etat = 'ok'; else if (!DOSSIER) etat = 'pause'; else { etat = await permis(false) ? 'ok' : 'pause'; } planifier(true); });
  async function permis(demander) {
    try { const m = { mode: 'readwrite' }; if (await R.h.queryPermission(m) === 'granted') return true; return demander && await R.h.requestPermission(m) === 'granted'; } catch (e) { return false; }
  }
  /* Écrit le fichier s'il est en retard. Si quelqu'un d'autre l'a écrit (autre ordinateur, navigateur vidé), ses noms sont d'abord repris : jamais écrasés. */
  const ecrire = demander => verrou(async () => {
    if (!R || R.telecharge) return false; if (!await permis(demander)) { etat = 'pause'; return false; }
    try {
      let texte = '', date = null; try { texte = await (await (await R.h.getFileHandle(FICHIER)).getFile()).text(); } catch (e) { if (e.name !== 'NotFoundError') throw e; }
      if (texte) { try { date = JSON.parse(texte).date; } catch (e) {} if (date !== R.date) await NOMS.completer(texte).catch(e => { if (NOMS.nombre() === 0) throw e; }); }
      const ecrit = NOMS.change(); if (texte && date === R.date && R.ecrit === ecrit) { etat = 'ok'; return true; }
      if (!NOMS.nombre() && !texte) { etat = 'ok'; return true; }
      const d = new Date().toISOString(), f = await (await R.h.getFileHandle(FICHIER, { create: true })).createWritable(); await f.write(NOMS.exporter(d)); await f.close();
      await poser({ ...R, date: d, ecrit }); await NOMS.sauvee(ecrit); etat = 'ok'; return true;
    } catch (e) { console.warn('Sauvegarde automatique', e); etat = 'perdu'; return false; }
  });
  function telecharger() { const c = NOMS.change(); fichier(`espace-prof-noms-${new Date().toISOString().slice(0, 10)}.json`, NOMS.exporter()); return NOMS.sauvee(c).then(() => R && R.telecharge ? poser({ ...R, ecrit: c }) : null); }
  function planifier(ici) {
    clearTimeout(minuteur); if (!R || R.ecrit === NOMS.change() && (R.telecharge || etat === 'ok' && R.date)) return;
    if (R.telecharge) { if (ici && NOMS.nombre()) minuteur = setTimeout(() => telecharger().then(() => dire('Sauvegarde des noms téléchargée.')).catch(souci), 2500); return; }
    const avant = etat; minuteur = setTimeout(() => ecrire(!!(navigator.userActivation && navigator.userActivation.isActive)).then(() => { if (etat !== avant) rendre(); }), 500);
  }
  NOMS.suivre(ici => { R = NOMS.reglage('auto') || null; if (!R) etat = 'non'; else if (etat === 'non') etat = 'ok'; if (ici && R) planifier(true); }); /* un autre onglet s'occupe déjà de ses propres changements */
  /* Avant une grosse suppression : les noms d'abord */
  async function maintenant() { if (!NOMS.nombre()) return; if (R && !R.telecharge && await ecrire(true)) return; await telecharger(); }
  async function activer() {
    if (!DOSSIER) { await poser({ telecharge: true, ecrit: null }); etat = 'ok'; if (NOMS.nombre()) await telecharger(); rendre(); return dire('C’est activé : le fichier sera téléchargé à chaque changement.'); }
    let h; try { h = await window.showDirectoryPicker({ id: 'mel-noms', mode: 'readwrite', startIn: 'documents' }); } catch (e) { if (e.name === 'AbortError') return; throw e; }
    const n = NOMS.nombre(); await poser({ h, nom: h.name, date: null, ecrit: null }); const ok = await ecrire(true), plus = NOMS.nombre() - n; rendre();
    dire(!ok ? 'Le navigateur n’a pas pu écrire dans ce dossier. Choisissez-en un autre.' : plus ? `C’est activé, et ${plus} nom${pl(plus)} retrouvé${pl(plus)} dans ce dossier.` : 'C’est activé : vos noms sont maintenant aussi dans ce dossier.');
  }
  const ACT = {
    activer: () => activer().catch(souci),
    reprendre: () => ecrire(true).then(ok => { rendre(); dire(ok ? 'La sauvegarde automatique a repris.' : 'Le dossier n’est pas accessible. Est-ce une clé USB débranchée ?'); }),
    arreter: async () => { await poser(null); etat = 'non'; rendre(); dire('Sauvegarde automatique arrêtée. Le fichier déjà écrit reste où il est.'); },
    restaurer: id => { const e = (L || []).find(x => x.id === id); if (!e) return; if (e.type !== 'annee') return restaurer(e.id).catch(souci); boite(`<form><h2>Revenir à l’année d’avant ?</h2><p>Les anciennes classes reviennent, avec tous leurs élèves et leurs travaux. Les nouvelles classes et les nouveaux codes vont dans la corbeille : si vous avez distribué ces codes, ils ne marcheront plus.</p>${FIN('Tout remettre comme avant')}</form>`, b => { $('form', b).onsubmit = ev => { ev.preventDefault(); b.close(); restaurer(e.id).catch(souci); }; }); },
    purger: id => { const e = (L || []).find(x => x.id === id); if (e) boite(`<form><h2>Supprimer pour toujours ?</h2><p>${esc(titre(e))} : les codes, les travaux et les noms seront effacés tout de suite. Cette fois, rien ne pourra les ramener.</p>${FIN('Supprimer pour toujours', 'rouge')}</form>`, b => { $('form', b).onsubmit = agir(async () => { await FB.purgerCorbeille(e); b.close(); dire('Supprimé pour toujours.'); }); }); },
    vider: () => boite(`<form><h2>Vider la corbeille ?</h2><p>Tout ce qu’elle contient sera effacé tout de suite. Cette fois, rien ne pourra le ramener.</p><label class="champ">Pour confirmer, écrivez VIDER<input id="nc" autocomplete="off"></label>${FIN('Vider la corbeille', 'rouge')}</form>`, b => { $('form', b).onsubmit = agir(async () => { if ($('#nc', b).value.trim() !== 'VIDER') throw new Error('Écrivez VIDER en majuscules.'); for (const e of (L || []).slice()) await FB.purgerCorbeille(e); b.close(); dire('La corbeille est vide.'); }); })
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b && !b.disabled) ACT[b.dataset.s](b.dataset.k); });

  /* ── La corbeille ── */
  let L = null, arret = null, panne = '', enCours = ''; const purges = new Set();
  function suivre() {
    if (arret) return; panne = '';
    arret = FB.ecouterCorbeille((x, sur) => {
      L = x; if (sur) { NOMS.nettoyerCorbeille(x.map(e => e.id)).catch(console.warn); x.filter(e => e.le && Date.now() - e.le > JOURS * JOUR && !purges.has(e.id)).forEach(e => { purges.add(e.id); FB.purgerCorbeille(e).catch(err => { purges.delete(e.id); console.warn(err); }); }); }
      rendre();
    }, e => { console.warn(e); arret = null; L = null; panne = e.code === 'permission-denied' ? 'regles' : 'reseau'; rendre(); });
  }
  const arreter = () => { if (arret) arret(); arret = null; L = null; };
  const titre = e => { const N = NOMS.corbeille(e.id) || { eleves: [], classes: [] }, n = e.codes.length, el = `${n} élève${pl(n)}`; if (e.type === 'eleve') { const x = N.eleves[0]; return x ? `${x.n.toUpperCase()} ${x.p}`.trim() : e.codes[0]; } if (e.type === 'annee') return `Année d’avant (${n} parti${pl(n)}, ${e.passes.length} passé${pl(e.passes.length)} au niveau suivant)`; if (e.type === 'annule') return `Nouvelles classes annulées (${el})`; if (e.type === 'classe') return `${N.classes[0] ? N.classes[0].nom : 'Une classe'} (${el})`; return `Tout l’espace (${e.classes.length} classe${pl(e.classes.length)}, ${el})`; };
  async function restaurer(id) {
    const e = (L || []).find(x => x.id === id) || { id }; if (enCours) return; enCours = id; rendre();
    try { const n = await FB.restaurerCorbeille(e.id, avance('Restauration')); dire(e.type === 'annee' || !e.type ? 'Tout est redevenu comme avant.' : `C’est revenu : ${n} élève${pl(n)}, avec ${n > 1 ? 'leurs' : 'son'} code${pl(n)} et ${n > 1 ? 'leurs' : 'ses'} travaux.`); } finally { enCours = ''; rendre(); }
  }
  const avance = quoi => (i, n) => { if (n > 5) dire(`${quoi} : ${i} sur ${n}…`); };
  /* Après une suppression : le message, avec « Annuler » */
  const jete = (texte, id) => dire(`${texte} dans la corbeille pour ${JOURS} jours.`, () => restaurer(id).catch(souci));

  /* ── À l'écran ── */
  const jourL = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }), b = (s, t, k = '', id = '') => `<button class="btn ${k}" data-s="${s}" ${id ? `data-k="${esc(id)}"` : ''}>${t}</button>`;
  function avis() {
    if (R && etat === 'ok') return '';
    if (R) return `<div class="avis"><p><b>La sauvegarde automatique des noms est en pause.</b> ${etat === 'perdu' ? `Le dossier « ${esc(R.nom)} » est introuvable. Si c’est une clé USB, branchez-la.` : 'Le navigateur redemande votre accord. S’il propose « Autoriser à chaque visite », choisissez-le : ce message ne reviendra plus.'}</p>${b('reprendre', 'Reprendre', 'fort')}</div>`;
    if (NOMS.aSauver()) return `<div class="avis"><p><b>Vos noms n’existent que dans ce navigateur.</b> ${DOSSIER ? 'Choisissez un dossier une fois pour toutes : la liste y sera recopiée à chaque changement.' : 'Le fichier de sauvegarde peut être téléchargé tout seul à chaque changement.'}</p>${b('activer', 'Activer la sauvegarde automatique', 'fort')}<button class="btn" data-a="sauver">Télécharger une fois</button></div>`;
    return '';
  }
  const carteAuto = () => `<p style="margin-top:.7rem">${!R ? `<b>Sauvegarde automatique : arrêtée.</b> ${DOSSIER ? 'Vous choisissez un dossier une seule fois, et la liste y est recopiée à chaque changement. Prenez un dossier simple de votre ordinateur ou une clé USB. Dans un dossier OneDrive ou Google Drive, les noms partiraient en ligne.' : 'Dans ce navigateur, le fichier est téléchargé à chaque changement. Avec Chrome ou Edge, il se met à jour tout seul dans un dossier.'}` : R.telecharge ? '✓ <b>Sauvegarde automatique : active.</b> Le fichier est téléchargé à chaque changement.' : etat === 'ok' ? `✓ <b>Sauvegarde automatique : active</b>, dans le dossier « ${esc(R.nom)} » (fichier ${FICHIER}).` : '<b>Sauvegarde automatique : en pause.</b>'}</p>`;
  const boutonsAuto = () => R ? `${etat === 'ok' ? '' : b('reprendre', 'Reprendre', 'fort')}${R.telecharge ? '' : b('activer', 'Changer de dossier')}${b('arreter', 'Arrêter la sauvegarde automatique')}` : b('activer', DOSSIER ? 'Choisir un dossier' : 'Activer la sauvegarde automatique', 'fort');
  const carteCorbeille = () => `<section class="carte"><h2>Corbeille</h2>${panne === 'regles' ? '<p><b>Une étape à faire dans Firebase.</b> Les nouvelles règles de sécurité ne sont pas encore publiées. En attendant, rien ne peut être supprimé : vous ne risquez donc rien.</p>' : panne ? '<p>La corbeille n’a pas pu être chargée. Vérifiez Internet, puis rechargez la page.</p>' : !L ? '<p class="muet">Chargement…</p>' : `<p>Ce que vous supprimez reste ici ${JOURS} jours. «&nbsp;Restaurer&nbsp;» ramène les codes, les travaux et les noms.</p>${L.length ? `<ul class="corb">${L.map(e => { const r = Math.min(JOURS, Math.max(0, Math.ceil(JOURS - (Date.now() - (e.le || Date.now())) / JOUR))); return `<li><div><b>${esc(titre(e))}</b><small>supprimé le ${jourL(e.le || Date.now())}, ${r ? `encore ${r} jour${pl(r)}` : 'dernier jour'}</small></div>${enCours === e.id ? '<span class="muet">Restauration…</span>' : `${b('restaurer', 'Restaurer', 'fort', e.id)}${b('purger', 'Supprimer pour toujours', 'danger', e.id)}`}</li>`; }).join('')}</ul>${L.length > 1 ? `<div class="ligne-a">${b('vider', 'Vider la corbeille…', 'danger')}</div>` : ''}` : '<p class="muet" style="margin-top:.5rem">Elle est vide.</p>'}`}</section>`;
  return { pret, suivre, arreter, avis, carteAuto, boutonsAuto, carteCorbeille, maintenant, telecharger, restaurer, jete, avance, actif: () => !!R && etat === 'ok' };
};
