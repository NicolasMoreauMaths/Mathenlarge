/* ══════════════════════════════════════════════════════════════════════
   RENDEZ-VOUS PSY-EN : ce que partagent la page de l'élève (rdv-psyen.js, dans apres-la-3e.html)
   et l'espace professeur (espace-prof-rdv.js) : les sujets, les heures et le calendrier du collège.

   Un créneau s'écrit AAAA-MM-JJ-HH (heure de début) : 2027-01-04-09 = lundi 4 janvier, de 9 h à 10 h.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
window.RDV_PSYEN = (() => {
  /* ── À METTRE À JOUR CHAQUE ANNÉE ──
     Zone C (Créteil, Montpellier, Paris, Toulouse, Versailles). Source officielle :
     https://www.education.gouv.fr/calendrier-scolaire-100148 (arrêtés du 22 octobre 2025 et du 21 juillet 2026).
     [premier jour sans cours, jour de la reprise]. Les jours fériés sont calculés tout seuls. */
  const VACANCES = [
    ['2026-10-17', '2026-11-02'], // Toussaint
    ['2026-12-19', '2027-01-04'], // Noël
    ['2027-02-06', '2027-02-22'], // hiver
    ['2027-04-03', '2027-04-19'], // printemps
    ['2027-05-07', '2027-05-08'], // pont de l'Ascension
    ['2027-07-03', '2027-09-02'], // été
    ['2027-10-23', '2027-11-08'], // Toussaint
    ['2027-12-18', '2028-01-03'], // Noël
    ['2028-02-12', '2028-02-28'], // hiver
    ['2028-04-15', '2028-05-02'], // printemps
    ['2028-05-26', '2028-05-27'], // pont de l'Ascension
    ['2028-07-04', '2028-09-01']  // été : la rentrée 2028 n'est pas encore officielle
  ];
  const HEURES = [8, 9, 10, 11, 12, 13, 14, 15, 16], FIN_MERCREDI = 12;
  /* La clé part en ligne : ne pas la changer. Les règles Firestore n'acceptent que celles-ci. */
  const SUJETS = [['voie', 'Choisir une voie après la 3e'], ['lycee', 'Trouver un lycée ou une formation'], ['metier', 'Mieux connaître un métier'], ['perdu', 'Je suis perdu, je ne sais pas quoi faire'], ['autre', 'Autre chose']];
  const MIN = 3, TEXTE = 600;

  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const d2 = n => String(n).padStart(2, '0'), cleJour = d => `${d.getFullYear()}-${d2(d.getMonth() + 1)}-${d2(d.getDate())}`, plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const date = c => { const [a, m, j, h] = c.split('-').map(Number); return new Date(a, m - 1, j, h || 0); };
  function paques(a) { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)); }
  const feries = {}; function ferie(d) { const a = d.getFullYear(); if (!feries[a]) { const p = paques(a); feries[a] = new Set(['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map(x => `${a}-${x}`).concat([1, 39, 50].map(n => cleJour(plus(p, n))))); } return feries[a].has(cleJour(d)); }
  /* '' : jour de cours. Sinon la raison, à montrer dans la grille. */
  function ferme(d) { const j = d.getDay(), k = cleJour(d); return j === 0 || j === 6 ? 'week-end' : ferie(d) ? 'férié' : VACANCES.some(([a, b]) => k >= a && k < b) ? 'vacances' : ''; }
  const semaine = lundi => [0, 1, 2, 3, 4].map(i => { const d = plus(lundi, i), f = ferme(d); return { d, cle: cleJour(d), nom: JOURS[d.getDay()], ferme: f, heures: f ? [] : HEURES.filter(h => d.getDay() !== 3 || h < FIN_MERCREDI) }; });
  const lundiDe = d => plus(d, -((d.getDay() + 6) % 7));
  /* Les deux prochaines semaines où il y a cours, à partir de lundi prochain : le professeur a le temps de répondre */
  function prochaines(n = 2, depuis = new Date()) { const S = []; let l = plus(lundiDe(depuis), 7); for (let i = 0; i < 20 && S.length < n; i++, l = plus(l, 7)) { const s = semaine(l); if (s.some(j => !j.ferme)) S.push(s); } return S; }

  const FORME = /^20\d\d-[01]\d-[0-3]\d-(0[89]|1[0-6])$/, lire = t => [...new Set(String(t || '').split(' ').filter(c => FORME.test(c)))].sort();
  const jourDit = d => `${JOURS[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`;
  /* Des créneaux qui se suivent se lisent d'un bloc : « lundi 4 janvier : 8 h à 10 h, 14 h à 15 h » */
  function enClair(L) { const J = {}; lire(L.join(' ')).forEach(c => { (J[c.slice(0, 10)] = J[c.slice(0, 10)] || []).push(+c.slice(11)); }); return Object.keys(J).map(k => { const B = []; J[k].forEach(h => { const b = B[B.length - 1]; if (b && b[1] === h) b[1] = h + 1; else B.push([h, h + 1]); }); return `${jourDit(date(k))} : ${B.map(([a, b]) => `${a} h à ${b} h`).join(', ')}`; }); }
  /* Heure de Paris, même si l'appareil est réglé autrement */
  const quandDit = d => { const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { jour: `${p.weekday} ${p.day === '1' ? '1er' : p.day} ${p.month}`, heure: `${+p.hour} h${p.minute === '00' ? '' : ' ' + p.minute}` }; };
  return { VACANCES, HEURES, SUJETS, MIN, TEXTE, sujet: k => (SUJETS.find(s => s[0] === k) || [])[1] || '', creneau: (jour, h) => `${jour}-${d2(h)}`, date, semaine, lundiDe, prochaines, ferme, lire, jourDit, enClair, quandDit, cleJour };
})();
