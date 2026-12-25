/* Listes de classe lues dans un fichier CSV (export de Pronote, d'un tableur, de l'ENT…).
   Partagé par l'espace professeur (espace-prof.html) et les devoirs maison (dm-prof.html). Rien n'est envoyé : le fichier est lu sur place. */
window.LISTES_CSV = (() => {
  'use strict';
  const PAS_CSV = nom => `« ${nom} » n'est pas un fichier CSV. Dans Pronote ou dans votre tableur, exportez la liste au format CSV — ou copiez les cellules et collez-les dans la liste.`;
  const VIDE = nom => `Aucun élève reconnu dans « ${nom} ». Le fichier doit contenir une colonne « Nom » et une colonne « Prénom » (ou une seule colonne « Élève »), avec un élève par ligne.`;
  /* Les exports sont en UTF-8 ou, souvent, dans l'ancien codage de Windows : on essaie l'un puis l'autre. */
  function decoder(tampon) {
    const u = new Uint8Array(tampon);
    if (u[0] === 0xFF && u[1] === 0xFE) return new TextDecoder('utf-16le').decode(u);
    if (u[0] === 0xFE && u[1] === 0xFF) return new TextDecoder('utf-16be').decode(u);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { return new TextDecoder('windows-1252').decode(u); }
  }
  /* Un fichier CSV → un tableau de lignes ; séparateur « ; », tabulation ou « , » reconnu seul, guillemets compris. */
  function tableau(texte) {
    texte = String(texte || '').replace(/^\uFEFF/, '');
    const debut = texte.split(/\r\n|\n|\r/).slice(0, 6).join('\n').replace(/"[^"]*"/g, ''); let sep = null, max = 0;
    [';', '\t', ','].forEach(s => { const n = debut.split(s).length - 1; if (n > max) { max = n; sep = s; } });
    const rangs = []; let rang = [], cell = '', q = false; const ferme = () => { rang.push(cell.trim()); cell = ''; }, finLigne = () => { ferme(); if (rang.some(x => x !== '')) rangs.push(rang); rang = []; };
    for (let i = 0; i < texte.length; i++) {
      const ch = texte[i];
      if (q) { if (ch !== '"') cell += ch; else if (texte[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else if (ch === '"' && cell.trim() === '') { q = true; cell = ''; }
      else if (sep && ch === sep) ferme();
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && texte[i + 1] === '\n') i++; finLigne(); }
      else cell += ch;
    }
    finLigne(); return rangs;
  }
  const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  /* Repère les colonnes « Nom », « Prénom » (ou une seule colonne « Élève ») et « Classe » d'après la ligne de titres.
     Rend une ligne par élève : { n, p, classe } ou { entier, classe } quand nom et prénom sont dans la même case. */
  function lignes(texte) {
    const rangs = tableau(texte); if (!rangs.length) return [];
    let iNom = -1, iPrenom = -1, iEleve = -1, iClasse = -1;
    rangs[0].map(norm).forEach((x, i) => {
      if (/^prenom/.test(x)) { if (iPrenom < 0) iPrenom = i; }
      else if (/^(eleves?( |$)|nom et prenom|nom prenom|nom de l'eleve|identite)/.test(x)) { if (iEleve < 0) iEleve = i; }
      else if (/^nom( |$)/.test(x)) { if (iNom < 0) iNom = i; }
      else if (/^(classe|division)/.test(x)) { if (iClasse < 0) iClasse = i; }
    });
    const titres = iNom >= 0 || iEleve >= 0; if (!titres) { if (rangs[0].length >= 2) { iNom = 0; iPrenom = 1; } else iEleve = 0; }
    return rangs.slice(titres ? 1 : 0).map(r => ({ classe: iClasse >= 0 ? r[iClasse] || '' : '', ...(iNom >= 0 && iPrenom >= 0 ? { n: r[iNom] || '', p: r[iPrenom] || '' } : { entier: r[iNom >= 0 ? iNom : iEleve] || '' }) }));
  }
  /* Le texte d'un fichier choisi ; une erreur au message clair si ce n'est pas un CSV */
  async function lire(fichier) {
    if (/\.(xlsx?|xlsm|ods|numbers|pdf|docx?|odt)$/i.test(fichier.name)) throw new Error(PAS_CSV(fichier.name));
    let t; try { t = await fichier.arrayBuffer(); } catch (e) { throw new Error(`Impossible de lire « ${fichier.name} ».`); }
    const u = new Uint8Array(t); if ((u[0] === 0x50 && u[1] === 0x4B) || (u[0] === 0x25 && u[1] === 0x50)) throw new Error(PAS_CSV(fichier.name));
    return decoder(t);
  }
  return { lire, lignes, VIDE };
})();
