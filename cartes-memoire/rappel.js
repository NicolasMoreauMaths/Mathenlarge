/* Combien de cartes sont à revoir aujourd'hui ? Fichier autonome, pour l'accueil Réviser.
   Clé localStorage : « mel-cartes ». Format :
     { v:1, niveau:'4eme',
       c: { '4eme.k3f9a1': [etape, 'AAAA-MM-JJ' ou ''] },   une entrée par carte déjà travaillée
       perso: [ { id, niveau, chapitre, q, r } ] }           les cartes écrites par l'élève
   etape : 0 à revoir ; 1, 2, 3, 4 : sue, revient 1, 3, 7 puis 21 jours après ; 5 : apprise pour de bon.
   La date est celle du prochain passage ; elle est vide à l'étape 5. */
window.MelCartesRappel = {
  jour(plus) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (plus || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  aRevoir(niveau) {
    try {
      const c = (JSON.parse(localStorage.getItem('mel-cartes')) || {}).c || {}, j = this.jour();
      return Object.keys(c).filter(k => (!niveau || k.startsWith(niveau + '.')) && c[k][1] && c[k][1] <= j).length;
    } catch (e) { return 0; }
  }
};
