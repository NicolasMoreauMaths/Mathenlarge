/* ══════════════════════════════════════════════════════════════════════
   APPRÉCIATION GÉNÉRALE, 2 / 3 : écrire la synthèse, et la réécrire.
   ÉCRIRE UNE TOURNURE
     (a/b/c)      au choix ; une case vide est permise : (/ encore)
     [il|elle]    accord masculin | féminin. En accord neutre, la tournure est écartée
                  (sauf si elle ne contient que [Il|Elle] et qu'un prénom est donné).
     {xxx}        mot calculé : {per} trimestre, {F} points forts, {W} points faibles, {ou} disciplines concernées…
     @f @e        seulement en ton plus ferme / plus encourageant
   ══════════════════════════════════════════════════════════════════════ */
(function (racine) {
'use strict';
const A = racine.APG;
const T = A.TOURNURES = {
/* ─── La première phrase : le bilan ─── */
ouv_E: `
Un {per} excellent(/ dans l’ensemble des disciplines).
Les résultats (de ce {per} /)sont excellents(/ dans l’ensemble).
Un bilan (excellent/remarquable) (pour ce {per}/au terme de ce {per}).
Excellent {per}, (d’une grande qualité/d’un très bon niveau d’un bout à l’autre).
L’ensemble des résultats est (excellent/remarquable).
Les résultats (témoignent/attestent) d’une excellente maîtrise des notions étudiées.`,
ouv_TB: `
Un très bon {per}(/ dans l’ensemble).
De très bons résultats (ce {per}/pour ce {per}/dans l’ensemble).
Le bilan (de ce {per}/du {per}) est très (positif/satisfaisant).
Très bon {per}, avec des résultats (solides/d’un très bon niveau).
L’ensemble est très satisfaisant(/ ce {per}).
Les résultats de ce {per} sont très (bons/satisfaisants).`,
ouv_B: `
Un bon {per}(/ dans l’ensemble).
Les résultats sont (bons/satisfaisants) dans l’ensemble.
Le bilan (du {per}/de ce {per}) est (positif/satisfaisant).
L’ensemble du {per} est satisfaisant.
Bon {per}, avec des résultats (satisfaisants/globalement solides).
De bons résultats (dans l’ensemble/ce {per}/pour ce {per}).`,
ouv_C: `
Un {per} (correct/convenable) dans l’ensemble.
Les résultats sont (corrects/convenables)(/ dans l’ensemble/ ce {per}).
Le bilan (du {per}/de ce {per}) est (correct/convenable), avec une marge de progression.
Des résultats (corrects/convenables) (dans l’ensemble/ce {per}), qui peuvent encore (s’améliorer/progresser).
L’ensemble est (correct/convenable)(/ ce {per}) et peut encore progresser.`,
ouv_M: `
Les résultats sont (moyens/un peu justes)(/ dans l’ensemble/ ce {per}).
Un {per} (moyen/encore un peu juste)(/ dans l’ensemble).
Le bilan (du {per}/de ce {per}) est (moyen/mitigé).
L’ensemble reste (moyen/un peu juste)(/ ce {per}).
Des résultats (moyens/un peu justes) (dans l’ensemble/ce {per}), qui demandent à être consolidés.`,
ouv_F: `
Les résultats (sont/restent) fragiles (dans l’ensemble/ce {per}).
Un {per} fragile(/ dans l’ensemble), (qui appelle des efforts/qui demande une réaction).
L’ensemble reste fragile(/ ce {per}).
Ce {per} a été difficile(/ dans plusieurs disciplines/, et les résultats restent fragiles).
Le bilan (du {per}/de ce {per}) (est/reste) fragile.
@f Les résultats (ne sont pas satisfaisants/restent trop faibles) ce {per}.
@e Le {per} a été difficile, mais rien n’est figé.
@e Les résultats sont encore fragiles, mais ils peuvent évoluer.`,
ouv_I: `
Les résultats sont insuffisants(/ ce {per}/ dans l’ensemble).
Le bilan (du {per}/de ce {per}) est insuffisant.
Un {per} (très difficile/insuffisant dans l’ensemble).
L’ensemble est (nettement /)insuffisant(/ ce {per}).
De (réelles/grandes) difficultés (ce {per}/ont marqué ce {per}).
@f Les résultats sont (très insuffisants/préoccupants) ce {per}.
@f Un {per} (très insuffisant/préoccupant), qui appelle une réaction rapide.
@e Ce {per} a été difficile, mais il est encore temps de (réagir/repartir du bon pied).`,
ouv_H: `
Les résultats sont (contrastés/inégaux) (d’une discipline à l’autre/selon les disciplines).
Un {per} (contrasté/en demi-teinte), avec de (réels/vrais) écarts entre les disciplines.
Le bilan (du {per}/de ce {per}) est contrasté.
Des résultats (très /)(contrastés/inégaux) (ce {per}/selon les disciplines).
Un {per} contrasté : les réussites (côtoient/voisinent avec) de vraies fragilités.
L’ensemble (est contrasté/manque d’homogénéité)(/ ce {per}).`,
/* bilan + travail reconnu */
ouvP_haut: `
{LV} {per}, (porté par/soutenu par) {GT}.
{LV} {per}, (fruit d’{GT}/qui récompense {GT}).
{GT} (a permis d’obtenir/a permis d’atteindre) {dres}.
Les résultats sont {lvp} et (récompensent/viennent récompenser) {GT}.
Le bilan (du {per}/de ce {per}) est {lvb}, grâce à {GT}.
Les résultats sont {lvp}, à l’image d’{GT}.
{LV} {per}, avec {GT} (salué/souligné) {ouP}.
{LV} {per}(/ dans l’ensemble), (construit/bâti) sur {GT}.`,
ouvP_C: `
Un {per} (correct/convenable), (porté par/soutenu par) {GT}.
Les résultats sont (corrects/convenables), avec {GT} à souligner.
{GT} (permet d’obtenir/a permis d’obtenir) des résultats (corrects/convenables).
Le bilan est (correct/convenable), et {CTP}(/ : c’est encourageant).
Des résultats (corrects/convenables), appuyés sur {GT}.`,
ouvP_M: `
Les résultats restent (moyens/un peu justes), mais {CTP}.
{GT} est à (souligner/saluer), même si les résultats restent (moyens/un peu justes).
Malgré {GT}, les résultats restent (moyens/un peu justes).
Le bilan est (moyen/encore un peu juste), mais {CTP}.
{CTP}, même si les résultats restent (moyens/un peu justes).`,
ouvP_bas: `
Malgré {GT}, les résultats (restent/sont encore) fragiles.
{CTP}, mais les résultats restent (fragiles/en dessous de ce qui est attendu).
Les résultats restent fragiles, mais {CTP}.
{GT} est à (saluer/souligner), même si les résultats (restent/sont encore) fragiles.
Le {per} a été difficile, mais {CTP}.
@e {GT} mérite d’être salué, et finira par (porter ses fruits/se voir dans les résultats).`,
/* bilan + travail qui manque */
ouvN_haut: `
Les résultats sont {lvp}, mais {CTN}.
{LV} {per}, même si {CTN}.
{LV} {per} (dans l’ensemble/au vu des résultats), mais {CTN}.
{CTN}, malgré {dres2}.`,
ouvN_moy: `
Les résultats sont (moyens/justes), et {CTN}.
Le bilan est (moyen/mitigé) : {CTN}.
Un {per} (moyen/en demi-teinte) : {CTN}.
Les résultats restent (moyens/justes), et {CTN}.
@f Un {per} décevant : {CTN}.
@f Les résultats ne peuvent pas s’améliorer dans ces conditions : {CTN}.`,
ouvN_bas: `
Les résultats sont {bas}, et {CTN}.
Le bilan (du {per}/de ce {per}) est {bas1} : {CTN}.
Un {per} {bas1} : {CTN}.
Les résultats restent {bas}, et {CTN}.
{CTN}, et les résultats sont {bas}.
@f Les résultats sont {bas} et {CTN} : (une réaction rapide est attendue/ce n’est pas acceptable/la situation doit changer).
@f Un {per} (très décevant/préoccupant) : {CTN}.
@e Ce {per} a été difficile et {CTN}, mais (rien n’est joué/il est encore temps de réagir).`,

/* ─── Les disciplines ─── */
ds_FW: `
Les résultats sont (solides/bons) {F}, mais (plus fragiles/plus justes) {W}.
De (belles/vraies) réussites {F}, mais des difficultés {W}.
Les acquis sont solides {F} ; ils sont à consolider {W}.
(L’aisance est réelle/Les réussites sont nettes) {F}, tandis que {W}, les résultats (restent/sont encore) fragiles.
Si les résultats sont (bons/satisfaisants) {F}, ils restent fragiles {W}.
Les points forts se situent {F}, les fragilités plutôt {W}.
Les réussites {F} (sont encourageantes/sont un point d’appui) : il faut maintenant consolider les acquis {W}.
[Il|Elle] réussit bien {F}, mais rencontre (des difficultés/plus de difficultés) {W}.`,
ds_BJ: `
Les résultats sont (très satisfaisants/très bons) {F}, mais encore (améliorables/à consolider) {W}.
[Il|Elle] (a/obtient) des résultats très satisfaisants {F}, mais encore améliorables {Wou}.
De (très belles/belles) réussites {F} ; les acquis restent à consolider {W}.
Les acquis sont (très solides/solides) {F}, mais encore (à consolider/à renforcer) {W}.
Si les résultats sont très (satisfaisants/bons) {F}, ils peuvent encore progresser {W}.
Les réussites sont nettes {F} ; {W}, une marge de progression existe.
@e Les très bons résultats {F} montrent qu’il est possible de progresser aussi {W}.
@f Les résultats sont très satisfaisants {F}, mais doivent progresser {W}.`,
ds_BR: `
Les résultats sont (très satisfaisants/très bons) {F}, mais fragiles {W}.
De (très belles/belles) réussites {F}, mais (des difficultés/de vraies difficultés) {W}.
[Il|Elle] (a/obtient) des résultats très satisfaisants {F}, mais rencontre des difficultés {W}.
Les acquis sont très solides {F}, tandis que {W}, ils (restent/sont encore) fragiles.
Si les résultats sont très satisfaisants {F}, des difficultés (demeurent/persistent) {W}.
@f Les résultats sont très satisfaisants {F}, mais insuffisants {W}.`,
ds_BJR: `
Les résultats sont (très satisfaisants/très bons) {F}, encore (améliorables/à consolider) {W}, et fragiles {R}.
De (très belles/belles) réussites {F} ; les acquis restent à consolider {W}, et des difficultés (demeurent/persistent) {R}.
Très satisfaisants {F}, les résultats sont encore améliorables {W}, et plus fragiles {R}.
[Il|Elle] réussit très bien {F}, peut encore progresser {W}, mais rencontre des difficultés {R}.`,
ds_VJ: `
Les résultats sont (satisfaisants/bons) {F}, mais encore (améliorables/à consolider) {W}.
[Il|Elle] (a/obtient) des résultats satisfaisants {F}, mais encore améliorables {Wou}.
Les acquis sont solides {F}, mais encore (à consolider/à renforcer) {W}.
Si les résultats sont (bons/satisfaisants) {F}, ils peuvent encore progresser {W}.`,
ds_VJR: `
Les résultats sont (satisfaisants/bons) {F}, encore (améliorables/à consolider) {W}, et fragiles {R}.
Les acquis sont solides {F}, à consolider {W}, et des difficultés (demeurent/persistent) {R}.
[Il|Elle] réussit {F}, peut encore progresser {W}, mais rencontre des difficultés {R}.`,
ds_J: `
Les résultats sont encore (améliorables/à consolider) {W}.
Les acquis restent à (consolider/renforcer) {W}.
{W}, une marge de progression existe.
Les résultats peuvent encore progresser {W}.
[Il|Elle] peut encore progresser {W}.`,
ds_JR: `
Les résultats sont encore améliorables {W}, et fragiles {R}.
Les acquis sont à (consolider/renforcer) {W}, et des difficultés (demeurent/persistent) {R}.
[Il|Elle] peut encore progresser {W}, et rencontre des difficultés {R}.`,
ds_B: `
Les résultats sont (très satisfaisants/très bons) {F}.
De (belles/très belles) réussites sont à souligner {F}.
Les réussites sont (particulièrement nettes/particulièrement visibles) {F}.
À (noter/souligner), de très bons résultats {F}.
[Il|Elle] réussit très bien {F}.`,
ds_FWT: `
Le travail et les résultats sont (satisfaisants/solides) {F}, mais (insuffisants/trop fragiles) {W}.
Si le travail et les résultats sont (satisfaisants/solides) {F}, ils restent insuffisants {W}.
Les résultats sont (bons/solides) {F}, où le travail est {ap}, mais fragiles {W}, où il (est/reste) {an}.
Le sérieux et les réussites {F} doivent maintenant se retrouver {W}.
[Il|Elle] travaille avec sérieux et réussit {F}, mais ne s’investit pas assez {W}.`,
ds_F: `
Les résultats sont (particulièrement /)(solides/bons) {F}.
De (belles/très belles) réussites (sont à souligner /)(/en particulier ){F}.
Les réussites sont (nettes/particulièrement visibles) {F}.
Les points forts se situent {F}.
(À noter/À souligner), de (belles/vraies) réussites {F}.
[Il|Elle] réussit particulièrement bien {F}.`,
ds_F_exc: `
Les résultats sont remarquables {F}.
[Il|Elle] excelle {F}.
Les réussites sont particulièrement (nettes/belles) {F}.
La maîtrise est (particulièrement solide/remarquable) {F}.
Le niveau est (excellent/remarquable) {F}.`,
ds_F_bas: `
Les réussites {F} sont (un point d’appui/encourageantes)(/ pour la suite).
Les résultats {F} (montrent que des réussites sont possibles/sont un point d’appui pour la suite).
{F}, les résultats sont (meilleurs/plus satisfaisants)(/ et montrent que des réussites sont possibles).
De meilleurs résultats {F} (sont à souligner/sont encourageants).
[Il|Elle] réussit mieux {F}, (et c’est un point d’appui/ce qui est encourageant).`,
ds_W: `
Les résultats sont (plus fragiles/moins solides) {W}.
Des (difficultés/fragilités) (demeurent/persistent) {W}.
Les acquis restent à consolider {W}.
{W}, les acquis sont (encore fragiles/à consolider).
Un effort (particulier/supplémentaire) est attendu {W}.
[Il|Elle] rencontre (plus de/encore des) difficultés {W}.`,
ds_W_bon: `
Seul{sp} (bémol/point à consolider) : les résultats sont plus fragiles {W}.
Les résultats sont (un peu /)moins solides {W}.
Il reste (une marge de progression/des acquis à consolider) {W}.
{W}, il reste une marge de progression.
Une marge de progression existe {W}.`,
ds_tout: `
Les résultats sont homogènes(, sans point faible/ d’une discipline à l’autre).
Les réussites concernent (toutes les disciplines/l’ensemble des disciplines).
Aucune discipline n’est laissée de côté.
[Il|Elle] réussit dans (toutes les disciplines/tous les domaines).
Cette réussite se retrouve dans (toutes les disciplines/tous les domaines).`,

/* ─── Le travail, quand il n'est pas dans la première phrase ─── */
tr_mixte: `
Le travail est {ap} {ouP}, mais {an} {ouN}.
Le sérieux {ouP2} (doit se retrouver/est à retrouver) {ouN}, où le travail reste {an}.
Le travail reste {an} {ouN}, alors qu’il est {ap} {ouP}.
L’investissement (varie/est inégal) selon les disciplines : le travail est {ap} {ouP}, {an} {ouN}.
[Il|Elle] travaille avec sérieux {ouP}, mais (trop peu/pas assez) {ouN}.`,
tr_neg: `
{CTN}, comme le signalent {profs}.
(Plusieurs professeurs/Les professeurs) (signalent/regrettent) {NTN}.
{CTN}(/ {ouN}).
@f {CTN} : ce n’est pas (acceptable/suffisant).`,
tr_pos: `
{CTP}(/ {ouP}).
{GT} est (souligné/salué) {ouP}.
{Profs} (soulignent/saluent) {GT}.
{CTP}, et c’est (à souligner/un vrai point d’appui).`,

/* ─── L'évolution ─── */
ev_P: `
Des progrès sont (visibles/constatés/à souligner) {ou}.
Les progrès (constatés/réalisés) {ou} sont (encourageants/à souligner).
{Profs2} (soulignent/saluent) des progrès {ou}.
De (réels/vrais) progrès sont à (souligner/noter) {ou}.
[Il|Elle] progresse {ou}(/, et c’est encourageant).`,
ev_N: `
Une baisse est (constatée/signalée) {ou}.
Les résultats (sont en baisse/baissent) {ou}.
Un relâchement est à (noter/signaler) {ou}.
Attention à la baisse (constatée/signalée) {ou}.
@f La baisse (constatée/signalée) {ou} (doit être enrayée/n’est pas acceptable).`,
ev_PN: `
Des progrès sont visibles {ouP}, mais une baisse est constatée {ouN}.
Les progrès {ouP} sont encourageants ; il faut en revanche réagir {ouN}, où une baisse est constatée.`,

/* ─── L'attitude, la participation ─── */
at_P1: {
  pa_active: `
La participation est (active/dynamique) {ou}.
La participation active {ou} est (appréciée/à souligner).
{Profs} apprécient une participation (active/dynamique).
La participation, active {ou}, est un vrai point fort.
[Il|Elle] participe activement {ou}.`,
  co_attentif: `
L’écoute est (attentive/de qualité) {ou}.
{Profs} soulignent une écoute (attentive/de qualité).
L’attention portée au cours est (réelle/à souligner) {ou}.
[Il|Elle] est [attentif|attentive] {ou}.`,
  co_agreable: `
L’attitude est (agréable/positive) {ou}.
{Profs} apprécient une attitude (agréable/positive).
Une attitude (agréable/positive) est à souligner {ou}.
L’attitude en classe est (agréable/très appréciable).`,
  co_entraide: `
L’entraide est (appréciée/à souligner) {ou}.
{Profs} soulignent un vrai sens de l’entraide.
Un bon esprit d’équipe est à souligner {ou}.`,
  cap_curieux: `
La curiosité est (réelle/à souligner) {ou}.
{Profs} soulignent une vraie curiosité.
Un réel intérêt est à souligner {ou}.
[Il|Elle] montre (une vraie curiosité/un réel intérêt) {ou}.`,
  or_bon: `
L’aisance à l’oral est (à souligner/un vrai atout) {ou}.
{Profs} soulignent une vraie aisance à l’oral.`,
  cap_autonome: `
L’autonomie est (réelle/à souligner) {ou}.
{Profs} soulignent une réelle autonomie.`,
  tr: `
{GT} est (souligné/salué) {ouP}.` },
at_P2: `
{Profs} (apprécient/soulignent) {NP}.
{CP}.
(À souligner également/À noter également) : {NP}.
{Profs} saluent {NP}.`,
at_PN: `
{CP}, mais {CN}.
{CP} ; en revanche, {CN}.
Si {CPm}, {CN}.`,
at_N: {
  co_bavard: `
(Des/Les) bavardages (sont signalés/sont relevés) {ou}.
Les bavardages (gênent le travail/nuisent au travail/freinent les apprentissages) {ou}.
Les bavardages sont trop (fréquents/présents) {ou}.
{Profs} (signalent/regrettent) des bavardages.
@f Les bavardages, relevés {ou}, doivent cesser.
@f Les bavardages (nuisent au travail/ne sont pas acceptables) et doivent cesser.
@e Moins de bavardages (permettraient de mieux profiter des cours/aideraient à progresser plus vite).`,
  co_distrait: `
La concentration (est/reste) (fragile/irrégulière) {ou}.
L’attention (est/reste) (fragile/irrégulière) {ou}.
{Profs} (signalent/relèvent) un manque de concentration.
Le manque de concentration (freine les apprentissages/gêne le travail) {ou}.
@f Le manque de concentration, relevé {ou}, pénalise les apprentissages.
@e Une attention plus soutenue (permettrait de mieux profiter des cours/aiderait à progresser).`,
  co_agite: `
L’attitude (n’est pas toujours adaptée/doit être revue) {ou}.
{Profs} (signalent/relèvent) une attitude (qui n’est pas toujours adaptée/à revoir).
Le comportement (gêne parfois le travail/n’est pas toujours adapté) {ou}.
@f L’attitude (n’est pas acceptable/doit changer rapidement) {ou}.
@f Le comportement, signalé {ou}, doit changer sans attendre.
@e Une attitude plus calme (permettrait de montrer de meilleures choses/aiderait à mieux travailler).`,
  pa_discret: `
La participation (reste/est) (discrète/timide) {ou}.
La participation est encore trop (discrète/rare) {ou}.
{Profs} attendent une participation plus (active/régulière).
La participation orale est à (développer/renforcer) {ou}.
@e La participation peut (gagner en assurance/devenir plus régulière) {ou}.`,
  cap_confiance: `
La confiance en soi reste à (construire/renforcer).
Un manque de confiance est (relevé/signalé) {ou}.
{Profs} (relèvent/signalent) un manque de confiance.`,
  tr_passif: `
L’intérêt pour les cours (reste limité/est à retrouver) {ou}.
{Profs} (signalent/regrettent) un manque d’intérêt.`,
  ab_absences: `
Les absences (rendent le suivi des cours difficile/compliquent les apprentissages).
Des absences (sont signalées {ou}/ont gêné le suivi des cours/ont fragilisé les apprentissages).
Le {per} a été (perturbé/marqué) par des absences.
@f Les absences sont trop nombreuses et (pénalisent les apprentissages/empêchent de progresser).`,
  ab_retards: `
Les retards sont (trop nombreux/à éviter).
Des retards (répétés /)sont à déplorer.
@f Les retards doivent cesser.`,
  met_materiel: `
Le matériel est trop souvent oublié.
Des oublis de matériel sont (signalés/relevés) {ou}.` },
at_DC: `
La participation reste discrète : il faut prendre confiance et oser davantage.
Plus de confiance en soi (permettrait d’oser davantage à l’oral/aiderait à participer plus souvent).
{Profs} (relèvent/signalent) un manque de confiance et une participation encore discrète.
Prendre confiance, et oser davantage à l’oral, est (le prochain objectif/la prochaine étape).
[Il|Elle] doit prendre confiance et oser participer davantage.
@e Il faut croire en ses capacités et oser davantage à l’oral.`,
at_N2: `
{CN}.
{Profs} (signalent/relèvent) {NN}.
{NN} (sont signalés/sont relevés) {ou}.`,
pa_mixte: `
La participation est active {ouP}, mais (plus discrète/plus rare) {ouN}.
Si la participation est active {ouP}, elle reste discrète {ouN}.
La participation, active {ouP}, (est à développer/peut encore gagner en régularité) {ouN}.
[Il|Elle] participe activement {ouP}, mais plus rarement {ouN}.`,
pot: `
Les capacités sont (là/réelles)(/ : il reste à les exploiter pleinement/, mais elles ne sont pas pleinement exploitées).
{Profs} (soulignent/relèvent) des capacités qui restent à (exploiter/confirmer).
De meilleurs résultats sont (possibles/à portée).
[Il|Elle] a les capacités pour (mieux réussir/obtenir de meilleurs résultats).
[Il|Elle] peut (nettement /)mieux faire.
@f Les résultats ne sont pas à la hauteur des capacités relevées {ou}.
@e [Il|Elle] a tout à fait les capacités pour (réussir/aller plus loin).`,

/* ─── Le conseil ─── */
co: {
  tr_insuf: `
Un travail (plus régulier/plus approfondi) à la maison est (indispensable/nécessaire)(/ pour progresser).
Il faut consacrer (plus de temps/un temps régulier) au travail personnel(/, un peu chaque jour/, dès {leP}).
Il est (important/nécessaire) de s’investir (davantage/plus régulièrement)(/, en classe comme à la maison).
Relire ses cours chaque soir et s’entraîner régulièrement (permettrait de progresser/est la première étape).
La priorité est de se remettre au travail(/, avec des révisions régulières/, un peu chaque jour).
@f Une réaction est attendue dès maintenant : (les cours doivent être relus et les exercices faits chaque jour/un travail quotidien est indispensable).
@f Il faut se mettre sérieusement au travail(/, sans attendre), (en classe comme à la maison/chaque jour).
@e Avec un peu de travail chaque soir, des progrès sont (tout à fait /)possibles.
@e Un travail plus régulier permettra de montrer (ce dont [il|elle] est capable/de vrais progrès).`,
  tr_irreg: `
Un travail (plus régulier/plus suivi) (permettrait de progresser/est nécessaire/apporterait plus de stabilité).
Il faut (travailler plus régulièrement/gagner en régularité)(/, un peu chaque soir/, et pas seulement avant les évaluations).
La régularité (est la clé/est la priorité)(/ : mieux vaut un peu de travail chaque soir/, dans toutes les disciplines).
Réviser un peu chaque soir (aiderait à gagner en régularité/plutôt que la veille serait plus efficace).
@f Le travail doit devenir régulier(/, dans toutes les disciplines), sans attendre {leP}.
@e Avec plus de régularité, les résultats (peuvent nettement progresser/suivront).`,
  tr_nonrendu: `
Tous les devoirs doivent être (faits et rendus/rendus à temps).
Noter chaque devoir (dans l’agenda/avec sa date) et s’y prendre à l’avance (aiderait à tout rendre/est un bon point de départ).
Il faut rendre tous les devoirs demandés(/ : c’est la première étape pour progresser/, même quand le travail semble difficile).
Rendre chaque devoir (est la priorité/est la première étape)(/ pour {leP}).
@f Tous les devoirs doivent être rendus, sans exception(/, dès maintenant).
@e Rendre tous les devoirs (permettrait déjà de nets progrès/serait déjà un grand pas).`,
  met_lecons: `
Les leçons doivent être apprises (régulièrement/pour chaque cours).
Il faut apprendre ses leçons (plus régulièrement/au fur et à mesure), (sans attendre les évaluations/un peu chaque soir).
Apprendre chaque leçon le soir même (aiderait à consolider les acquis/est le premier objectif).
Relire et apprendre ses leçons chaque soir (est la priorité/aiderait beaucoup).
@f Les leçons doivent être apprises, sans exception.`,
  met_revisions: `
Des révisions plus (approfondies/régulières) (sont attendues/permettraient de progresser).
Il faut (préparer les évaluations plusieurs jours à l’avance/approfondir les révisions, en refaisant les exercices).
Réviser plus tôt, et refaire les exercices (déjà corrigés/du cours), (serait un vrai plus/aiderait à progresser).
Les évaluations sont à préparer (plus en profondeur/plusieurs jours à l’avance).`,
  met_methode: `
Il faut gagner en (rigueur/méthode)(/ : bien lire les consignes et relire ses réponses).
Plus de (rigueur/méthode) dans le travail (permettrait de progresser/est nécessaire).
Prendre le temps de lire les consignes et de relire ses réponses (serait un vrai plus/aiderait à gagner en rigueur).
Le prochain objectif est de gagner en rigueur.`,
  met_ecrit: `
L’expression écrite est à (travailler/soigner) : (relire chaque copie/rédiger des réponses complètes) (est un bon objectif/aiderait beaucoup).
Il faut (soigner la rédaction/prendre le temps de rédiger) et relire chaque copie.
Un effort sur la rédaction (serait un vrai plus/est attendu).
Relire ses copies et développer ses réponses (aiderait à progresser à l’écrit/est le prochain objectif).`,
  met_oral: `
L’expression orale est à travailler(/ : oser s’exprimer est le meilleur moyen de progresser).
Il faut s’entraîner davantage à l’oral.`,
  met_materiel: `
Venir en cours avec tout son matériel est (indispensable/la première étape).
Il faut préparer son sac la veille(/, pour ne plus oublier son matériel).`,
  pa_discret: `
Il ne faut pas hésiter à (prendre la parole/lever la main/poser des questions)(/, même avec un doute/, même en cas de doute).
Prendre la parole plus souvent (serait un vrai plus/ferait gagner en assurance).
Oser (s’exprimer/participer) davantage (est le prochain objectif/ferait gagner en confiance).
Une prise de parole par cours (serait un bon objectif/est un objectif à essayer).
La classe gagnerait à (entendre plus souvent ses réponses/profiter plus souvent de ses réponses).
@f Une participation plus active est attendue {auP}.
@e Il faut oser prendre la parole : chaque essai compte.`,
  cap_confiance: `
Il faut (prendre confiance/se faire davantage confiance).
Oser essayer, même avec un doute, (aiderait à prendre confiance/est le prochain objectif).
@e La confiance viendra (avec chaque réussite/peu à peu) : il faut continuer à oser.`,
  co_bavard: `
Il faut (profiter pleinement des cours/rester à l’écoute pendant les cours), en gardant les discussions pour la récréation.
Une attitude plus (attentive/concentrée) (permettrait de progresser/est attendue en classe).
Mettre toute son énergie dans le travail en classe (permettrait de progresser davantage/est la priorité).
Une écoute plus attentive (permettrait de mieux profiter des cours/est attendue {auP}).
Le temps de classe doit servir (pleinement au travail/d’abord au travail).
@f Un changement d’attitude est attendu(/, dès maintenant), (en classe comme dans le travail/dans tous les cours).
@e Avec une écoute plus attentive, les résultats (peuvent vite progresser/progresseront).`,
  co_distrait: `
Rester [concentré|concentrée] du début à la fin des cours (est la priorité/permettrait de progresser).
Il faut (rester à l’écoute/garder le fil) du début à la fin de chaque cours.
S’installer devant et noter les corrections (aiderait à garder le fil/peut aider à rester dans le cours).
Une écoute plus soutenue (permettrait de progresser/est nécessaire pour progresser).
@f Une écoute sérieuse est attendue dans tous les cours(/, dès maintenant).
@e Avec plus d’attention en classe, les progrès (viendront vite/suivront).`,
  co_agite: `
Un changement d’attitude est attendu(/ {auP}/ dans tous les cours).
Il faut retrouver une attitude (plus calme/plus adaptée au travail), dans tous les cours.
Écouter, respecter les règles et se mettre au travail (sont les priorités/sont les trois priorités).
La priorité est d’adopter une attitude (de travail/calme et respectueuse).
@f Un changement d’attitude est attendu immédiatement.
@f Les règles de la classe doivent être respectées, sans exception.
@e Une attitude plus posée (permettrait de montrer de vraies réussites/changerait beaucoup de choses).`,
  tr_passif: `
Il faut s’impliquer davantage en classe(/ et retrouver l’envie d’apprendre).
Poser des questions et participer (aiderait à entrer davantage dans le travail/est un bon point de départ).`,
  ab_absences: `
Une présence (régulière/plus régulière) est (indispensable/nécessaire)(/ pour progresser).
Chaque cours manqué doit être rattrapé(/ dans la semaine/, avec l’aide d’un camarade ou d’un professeur).
Il est important d’être [présent|présente] à tous les cours(/ et de rattraper ce qui a été manqué).
@f L’assiduité doit être retrouvée (sans attendre/dès maintenant).
@e Avec une présence régulière, les acquis (se consolideront/pourront se consolider).`,
  ab_retards: `
La ponctualité est (à retrouver/indispensable).`,
  W: `
Il faut maintenant consolider les acquis {W}.
La priorité est de consolider les (bases/acquis) {W}.
Un (travail régulier/entraînement régulier) {W} (permettrait de combler les écarts/est à prévoir/aiderait à progresser).
Des efforts sont à (porter/concentrer) {W}.
@e Avec un peu d’entraînement {W}, les écarts peuvent se réduire.`,
  W3: `
Un entraînement régulier (permettrait de/aiderait à) réduire les écarts.
L’objectif {auP} : progresser dans les disciplines encore à consolider.
Quelques efforts (ciblés/réguliers) permettraient de progresser partout.
@f Des efforts réguliers sont attendus dans les disciplines encore à consolider.`,
  W2: `
Un travail régulier dans les disciplines les plus fragiles (permettrait de réduire les écarts/aiderait à progresser).
Les efforts sont à (porter en priorité sur/concentrer sur) les disciplines les plus fragiles.
La priorité est de consolider les bases dans les disciplines les plus fragiles.
Il faut maintenant se concentrer sur les disciplines les plus fragiles(/, un peu chaque soir).
@f Des efforts réels et réguliers sont attendus dans les disciplines les plus fragiles.
@e Avec un peu d’entraînement régulier dans les disciplines les plus fragiles, les écarts peuvent se réduire.`,
  dif: `
Il ne faut pas hésiter à (demander de l’aide/poser des questions)(/ dès qu’une notion n’est pas comprise).
Demander de l’aide dès qu’une notion bloque (permettrait d’avancer/est un bon réflexe à prendre).
Revoir les bases, (un peu chaque soir/une notion à la fois), (aiderait à reprendre pied/permettrait d’avancer).
@e Chaque notion reprise est un pas en avant : il ne faut pas hésiter à demander de l’aide.`,
  baisse: `
Il faut réagir (dès maintenant/dès {leP}) (pour retrouver le niveau précédent/pour inverser la tendance).
Il est important de se remobiliser(/ dès {leP}/ sans attendre).`,
  continuer: `
Il faut (continuer ainsi/poursuivre sur cette lancée)(/ {auP}).
À (poursuivre/maintenir) {auP}(/, avec la même exigence/, avec le même sérieux).
Les efforts sont à poursuivre {auP}.
Il faut maintenir ce niveau d’exigence {auP}.
L’objectif {pourP} : (garder ce rythme/maintenir ces exigences).`,
  consolider: `
Il faut (consolider ces acquis/confirmer ces résultats)(/ {auP}).
Un travail régulier permettra de (consolider ces résultats/confirmer ces acquis/franchir un cap)(/ {auP}).
L’objectif {pourP} : (consolider ces acquis/gagner en régularité).
Ces résultats sont à (confirmer/consolider) {auP}(/ par un travail régulier).
Quelques efforts supplémentaires permettraient de (franchir un cap/viser plus haut).` },

/* ─── La fin ─── */
fin_haut: `
Bravo(/ pour ce {per}).
Bravo, et bonne continuation.
(À poursuivre ainsi/À poursuivre) {auP}.
Il faut continuer (ainsi/sur cette lancée).
La suite s’annonce (très bien/bien).
Un {per} à la hauteur (du travail fourni/des efforts fournis).
[Il|Elle] peut être [fier|fière] de ce {per}.
Continuer ainsi {auP}.
De quoi aborder {leP} avec (confiance/sérénité).`,
fin_bon: `
Il faut (poursuivre/continuer) sur cette lancée.
{LePM} peut être (encore {meil}/{meil} encore).
Les efforts sont à poursuivre {auP}.
De quoi aborder {leP} avec confiance.
L’équipe (pédagogique /)encourage à poursuivre (ainsi/dans cette voie).
La suite s’annonce bien si les efforts (se poursuivent/continuent).
Bonne continuation.`,
fin_moy: `
Une marge de progression existe : il faut (la saisir/s’en emparer).
Les progrès sont (possibles/à portée) {auP}.
Il faut viser plus haut {auP}.
L’équipe (pédagogique /)compte sur {pron} {auP}.
De vrais progrès sont possibles(/ {auP}).
Courage pour la suite.
@e Il faut y croire : (les progrès sont à portée/de vrais progrès sont possibles).`,
fin_bas: `
L’équipe (pédagogique /)(reste disponible pour aider/est là pour aider).
Il est encore temps de (réagir/redresser la situation).
Des progrès sont possibles(/ {auP}).
Il faut (garder courage/ne pas baisser les bras) : l’équipe est là pour aider.
Un nouveau départ est possible {auP}.
@f Une réelle prise de conscience est attendue {auP}.
@f L’équipe attend un changement (rapide/net) {auP}.
@e Courage : chaque effort compte, et l’équipe est là pour aider.
@e Il faut y croire : (chaque effort compte/des progrès sont possibles).`,
fin_effort: `
Il ne faut pas se décourager : (les efforts finiront par payer/les efforts porteront leurs fruits).
Les efforts sont à poursuivre : ils finiront par (payer/porter leurs fruits).
Courage, (les efforts finiront par payer/les progrès viendront).
L’équipe encourage à (persévérer/poursuivre ces efforts).
Il faut garder confiance et (poursuivre les efforts/persévérer).`,
fin_progres: `
Ces progrès sont à (poursuivre/confirmer) {auP}.
Cet élan est à (garder/poursuivre) {auP}.
Il faut (poursuivre/continuer) dans cette voie.
Ces progrès (montrent que les efforts paient/donnent confiance pour la suite).`
};
/* Mention (une seule) et mises en garde (plusieurs) : proposées, jamais ajoutées toutes seules. */
A.MENTIONS = { encouragements: 'Encouragements', compliments: 'Compliments', felicitations: 'Félicitations' };
A.GARDES = { absences: ['Absences', 'les absences'], retards: ['Retards', 'les retards'], assiduite: ['Assiduité', 'l’assiduité'], comportement: ['Comportement', 'le comportement'], bavardages: ['Bavardages', 'les bavardages'], travail: ['Travail', 'le travail'] };
A.finMention = (m, G) => [m ? A.MENTIONS[m] + ' du conseil de classe.' : '', (G || []).length ? 'Mise en garde pour ' + liste(Object.keys(A.GARDES).filter(k => G.includes(k)).map(k => A.GARDES[k][1])) + '.' : ''].filter(Boolean).join(' ');
/* Une phrase est-elle de trop à côté d'une mise en garde ? Elle la contredit, ou elle la répète. */
const DE = { absences: ['ab_absences'], retards: ['ab_retards'], assiduite: ['ab_absences', 'ab_retards'], comportement: ['co_agite'], bavardages: ['co_bavard'], travail: [] };
A.deTrop = (p, G) => (G || []).some(g => { const s = p.vars.sous, q = p.quoi || [s]; if (p.conseil && DE[g].includes(p.conseil)) return true;
  if (['travail', 'comportement', 'bavardages'].includes(g) && (p.conseil === 'continuer' || p.kind === 'fin_haut' || p.kind === 'fin_bon')) return true;
  if (g === 'travail') return p.tr === 1 || p.kind === 'tr_pos' || p.kind === 'fin_effort'; if (/^at_P/.test(p.kind)) return g === 'comportement' ? q.includes('co_agreable') || q.includes('co_attentif') : g === 'bavardages' && p.kind !== 'at_PN' && q.includes('co_attentif'); return false; });

/* ── Outils de langue ── */
const VOY = /^[aeiouyhàâéèêëîïôöûùüœ]/i, HASPIRE = /^(haut|hausse|hors|huit|handicap|héros|hâte)/i;
const maj = s => s.replace(/^([«\s]*)([a-zà-ÿœ])/, (_, a, b) => a + b.toUpperCase()), min = s => s.replace(/^(?!(?:EPS|SVT|SNT|NSI|EMC)\b)[A-ZÀ-Ü]/, c => c.toLowerCase());
const liste = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1];
/* « que elle », « de un », « de le »… */
const elision = A.elision = s => s
  .replace(/\b([Dd]e|[Qq]ue|[Ll]e|[Ll]a|[Nn]e|[Ss]e|[Jj]e|[Cc]e(?= est\b)|[Jj]usque|[Ll]orsque|[Pp]uisque)\s+(?=([a-zà-ÿœ]+))/g, (t, m, suite) => VOY.test(suite) && !HASPIRE.test(suite) && !/^(onze|oui|y$)/.test(suite) && !(suite === 'un' && /^l/i.test(m)) ? m.slice(0, -1) + '’' : t)
  .replace(/\bde les\b/g, 'des').replace(/\bde le\b/g, 'du').replace(/\bà les\b/g, 'aux').replace(/\bà le\b/g, 'au').replace(/\bde des\b/g, 'de').replace(/\b[Ss]i il(s?)\b/g, 's’il$1');
const typo = s => s.replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').replace(/\s*([:;!?])/g, '\u00a0$1').replace(/'/g, '’').replace(/\.\.+/g, '.').trim();
const typoFin = A.typoFin = s => { let t = typo(elision(s)); if (t && !/[.!?…]$/.test(t)) t += '.'; return maj(t); };

/* ── Regrouper les disciplines : « dans les disciplines scientifiques et en anglais » ── */
function groupe(set, tous, max = 3) {
  const reste = new Set(set), items = [];
  const gen = tous.filter(l => ['sci', 'lit', 'lan'].includes(l.d.pole) && l.d.nom !== 'Technologie'); if (gen.length >= 4 && gen.every(l => reste.has(l))) { items.push({ t: 'dans les disciplines générales', l: gen }); gen.forEach(l => reste.delete(l)); }
  for (const p of ['sci', 'lit', 'lan', 'art']) { const m = tous.filter(l => l.d.pole === p), s = m.filter(l => reste.has(l)); if (m.length >= 2 && s.length === m.length) { items.push({ t: A.POLES[p][1], l: s }); s.forEach(l => reste.delete(l)); } }
  const seuls = [...reste].map(l => ({ t: l.d.en, l: [l] })), L = [...items, ...seuls].slice(0, max);
  return { t: liste(L.map(x => x.t)), l: L.flatMap(x => x.l), k: L.length };
}

/* ═══ Le plan : quelles phrases, avec quels mots ═══ */
const NP = { pa_active: ['une participation active', 'une participation dynamique'], co_attentif: ['une écoute attentive', 'une écoute de qualité'], co_agreable: ['une attitude agréable', 'une attitude positive'], co_entraide: ['un vrai sens de l’entraide', 'un bon esprit d’équipe'], cap_curieux: ['une réelle curiosité', 'un intérêt réel'], or_bon: ['une vraie aisance à l’oral'], cap_autonome: ['une réelle autonomie'] };
const CP = { pa_active: ['la participation est active', 'la participation est dynamique'], co_attentif: ['l’écoute est attentive', 'l’écoute est de qualité'], co_agreable: ['l’attitude est agréable', 'l’attitude est positive'], co_entraide: ['l’entraide est appréciée'], cap_curieux: ['la curiosité est réelle', 'l’intérêt est réel'], or_bon: ['l’aisance à l’oral est réelle'], cap_autonome: ['l’autonomie est réelle'] };
const NN = { co_bavard: ['des bavardages', 'des bavardages trop fréquents'], co_distrait: ['un manque de concentration', 'un manque d’attention'], co_agite: ['une attitude à revoir', 'une attitude qui n’est pas toujours adaptée'], pa_discret: ['une participation trop discrète', 'une participation trop rare'], cap_confiance: ['un manque de confiance'], tr_passif: ['un manque d’intérêt'], ab_absences: ['des absences'], ab_retards: ['des retards'], met_materiel: ['des oublis de matériel'] };
const CN = { co_bavard: ['les bavardages sont trop fréquents', 'les bavardages gênent le travail', 'les bavardages sont à limiter'], co_distrait: ['la concentration reste fragile', 'l’attention reste irrégulière'], co_agite: ['l’attitude n’est pas toujours adaptée', 'l’attitude en classe est à revoir'], pa_discret: ['la participation reste discrète', 'la participation est encore trop rare', 'la participation orale est à développer'], cap_confiance: ['la confiance en soi reste à construire'], tr_passif: ['l’intérêt pour les cours reste limité'], ab_absences: ['les absences compliquent les apprentissages', 'les absences gênent le suivi des cours'], ab_retards: ['les retards sont trop nombreux'], met_materiel: ['le matériel est trop souvent oublié'] };
const CTN = { tr_insuf: ['le travail personnel est insuffisant', 'le travail fourni est insuffisant', 'le travail reste trop léger', 'l’investissement est insuffisant'], tr_irreg: ['le travail est irrégulier', 'le travail manque de régularité', 'les efforts manquent de régularité'], tr_nonrendu: ['trop de devoirs ne sont pas rendus', 'des devoirs ne sont pas faits ou pas rendus', 'le travail demandé n’est pas toujours fait'], met_lecons: ['les leçons ne sont pas assez apprises', 'les leçons ne sont pas apprises assez régulièrement'], met_revisions: ['les révisions restent trop superficielles', 'les révisions manquent de profondeur'], tr_passif: ['l’implication est insuffisante'] };
const NTN = { tr_insuf: ['un travail insuffisant', 'un manque de travail'], tr_irreg: ['un travail irrégulier', 'un manque de régularité'], tr_nonrendu: ['des devoirs non rendus', 'du travail non fait ou non rendu'], met_lecons: ['des leçons trop peu apprises'], met_revisions: ['des révisions trop superficielles'], tr_passif: ['un manque d’implication'] };
const POSATT = ['pa_active', 'co_attentif', 'co_agreable', 'co_entraide', 'cap_curieux', 'or_bon', 'cap_autonome'], NEGATT = ['co_agite', 'co_bavard', 'co_distrait', 'ab_absences', 'pa_discret', 'cap_confiance', 'ab_retards', 'met_materiel'], TRP = ['tr_serieux', 'tr_regulier', 'tr_efforts', 'tr_soin', 'tr_bon'], TRN = ['tr_insuf', 'tr_nonrendu', 'tr_irreg', 'met_lecons', 'met_revisions', 'tr_passif'];

A.planifier = function (lignes, o) {
  const B = A.bilan(lignes), { S, moy, ou, n } = B, per = o.per || 'trimestre', seuil = n <= 4 ? 1 : 2, P = [];
  const q = c => ou[c] || [], nb = c => q(c).length, fort = c => nb(c) >= seuil || q(c).some(x => x.l.d.pole === 'vie');
  const src = (...codes) => { const M = new Map(); codes.flat().forEach(c => q(c).forEach(x => { const m = M.get(x.l) || []; x.extraits.forEach(e => m.includes(e) || m.push(e)); M.set(x.l, m); })); return [...M].map(([l, e]) => ({ d: l.d.nom, e: e.join(' ; '), i: l.i })); };
  const srcRes = L => L.map(l => { const r = l.faits.find(f => f.code === 'res' || f.code === 'dif'); return { d: l.d.nom, m: l.moyenne, c: l.couleur, e: r ? r.extraits.join(' ; ') : '', i: l.i }; });
  const Lde = (...codes) => { const s = new Set(); codes.flat().forEach(c => q(c).forEach(x => s.add(x.l))); return [...s]; };
  const lieu = L => { const k = L.filter(l => l.d.pole !== 'vie').length; if (!k) return ''; if (k >= 4 && k >= .6 * n) return '(dans la plupart des disciplines/dans une majorité de disciplines)'; if (k >= 3) { const g = groupe(L.filter(l => l.d.pole !== 'vie'), B.cours); return g.k <= 2 && g.l.length === k ? g.t : '(dans plusieurs disciplines/dans plusieurs cours)'; } return groupe(L.filter(l => l.d.pole !== 'vie'), B.cours).t; };
  const profs = L => { const k = L.length; return k >= 4 && k >= .6 * n ? '(la plupart des professeurs/les professeurs)' : k >= 3 ? '(plusieurs professeurs/plusieurs enseignants)' : k === 2 ? '(certains professeurs/certains enseignants)' : 'les professeurs'; };
  const suiteDe = { t1: ['au deuxième trimestre', 'le deuxième trimestre'], t2: ['au troisième trimestre', 'le troisième trimestre'], s1: ['au second semestre', 'le second semestre'] }[o.periode] || ['l’an prochain', 'l’année prochaine'];
  const V0 = { per, auP: suiteDe[0], leP: suiteDe[1], meil: /année/.test(suiteDe[1]) ? 'meilleure' : 'meilleur', LePM: maj(suiteDe[1]), pourP: 'pour ' + suiteDe[1], pron: { m: 'lui', f: 'elle', n: 'ses efforts' }[o.accord] || 'ses efforts' };
  const phrase = (kind, prio, vars, sources, x = {}) => P.push({ kind, prio, vars: { ...V0, ...vars }, sources, ...x }), G = o.gardes || [];

  /* Le niveau */
  const scores = S.map(l => l.score), et = S.length ? Math.sqrt(scores.reduce((a, s) => a + (s - moy) ** 2, 0) / S.length) : 0;
  let niv = moy == null ? 'X' : moy >= 16.2 ? 'E' : moy >= 14.2 ? 'TB' : moy >= 12.3 ? 'B' : moy >= 11 ? 'C' : moy >= 9.6 ? 'M' : moy >= 8 ? 'F' : 'I';
  const hauts = S.filter(l => l.score >= 13.5), bas = S.filter(l => l.score < 9.7);
  if (moy != null && moy >= 9 && moy < 14.2 && (hauts.length >= 2 && bas.length >= 2 && et >= 2.7 || hauts.length >= 3 && bas.length >= 3)) niv = 'H';
  /* Les couleurs, s'il y en a assez. Pas de couleur, ou couleur contredite par le professeur : on se fie à ce qu'il dit. */
  const K = S, parCouleur = S.filter(l => l.couleur).length >= Math.max(3, .5 * S.length), teinteDe = l => l.couleur && !l.contredit ? l.couleur : l.score >= 15.2 ? 'b' : l.score >= 11.8 ? 'v' : l.score >= 9.3 ? 'j' : 'r', combien = c => S.filter(l => teinteDe(l) === c).length;
  if (parCouleur && (niv === 'B' || niv === 'C') && combien('b') >= 2 && combien('r') && combien('r') + combien('j') >= .35 * S.length) niv = 'H';
  const bon = 'ETBB'.includes(niv) && niv !== 'T';

  /* Le travail */
  const lp = Lde(TRP).filter(l => l.d.pole !== 'vie'), ln = Lde(TRN).filter(l => l.d.pole !== 'vie'), lpSeul = lp.filter(l => !ln.includes(l)), lnSeul = ln.filter(l => !lp.includes(l));
  let trav = 'rien'; if (ln.length >= seuil && ln.length >= 1.6 * lpSeul.length) trav = 'neg'; else if (lp.length >= seuil && lpSeul.length >= 1.6 * ln.length) trav = 'pos'; else if (lpSeul.length >= seuil && lnSeul.length >= seuil) trav = 'mixte'; else if (ln.length >= seuil && ln.length > lp.length) trav = 'neg'; else if (lpSeul.length >= seuil && !ln.length) trav = 'pos';
  const topP = TRP.filter(c => nb(c)).sort((a, b) => nb(b) - nb(a)), topN = TRN.filter(c => nb(c)).sort((a, b) => nb(b) - nb(a) || TRN.indexOf(a) - TRN.indexOf(b));
  const hasP = c => nb(c) >= Math.min(seuil, nb(topP[0]) || 1);
  let GT, CTP, ap;                                                       // seulement les qualités dites par les professeurs
  const s1 = hasP('tr_serieux'), s2 = hasP('tr_regulier'), s3 = hasP('tr_efforts'), s4 = hasP('tr_soin');
  if (s1 && s2) { GT = 'un travail (sérieux et régulier/régulier et appliqué)'; CTP = '(le travail est sérieux et régulier/le travail est régulier et appliqué)'; ap = 'sérieux'; }
  else if (s1 && s4) { GT = 'un travail (sérieux et soigné/soigné et appliqué)'; CTP = 'le travail est (sérieux et soigné/appliqué et soigné)'; ap = 'sérieux'; }
  else if (s1 && s3) { GT = '(un travail sérieux et un réel investissement/un travail appliqué et un bel investissement)'; CTP = '(le travail est sérieux et l’investissement réel/l’investissement et le sérieux sont réels)'; ap = 'sérieux'; }
  else if (s1) { GT = 'un travail (sérieux/appliqué/consciencieux)'; CTP = 'le travail est (sérieux/appliqué)'; ap = 'sérieux'; }
  else if (s2) { GT = 'un travail (régulier/suivi)'; CTP = 'le travail est (régulier/suivi)'; ap = 'régulier'; }
  else if (s3) { GT = '(un réel investissement/un bel investissement/un investissement réel)'; CTP = '(l’investissement est réel/les efforts sont réels)'; ap = 'réel'; }
  else if (s4) { GT = 'un travail soigné'; CTP = 'le travail est soigné'; ap = 'soigné'; }
  else { GT = 'un (bon travail/travail de qualité/travail satisfaisant)'; CTP = 'le travail est satisfaisant'; ap = 'satisfaisant'; }
  if (GT.includes('et un')) V0.pluriel = 1;
  const cn = topN[0], VN = cn ? { CTN: '(' + CTN[cn].join('/') + ')', NTN: '(' + NTN[cn].join('/') + ')' } : {};
  /* un deuxième manque, dit par plusieurs professeurs */
  const cn2 = topN.slice(1).find(c => nb(c) >= seuil && !(cn === 'tr_insuf' && c === 'tr_passif'));
  if (cn2 && trav === 'neg') VN.CTN = `(${CTN[cn].join('/')}/${CTN[cn][0]} et ${CTN[cn2][0]}/${CTN[cn].slice(-1)[0]} et ${CTN[cn2].slice(-1)[0]})`;
  const nN = c => q(c).filter(x => lnSeul.includes(x.l)).length, insuf = nN('tr_insuf') + nN('tr_nonrendu') + nN('tr_passif') >= Math.max(1, lnSeul.length / 2), an = insuf ? '(insuffisant/trop léger)' : nN('tr_irreg') ? 'irrégulier' : 'à approfondir';

  /* 1. Le bilan */
  const LVL = { E: ['un excellent', 'excellents', 'excellent', 'd’excellents résultats', 'd’excellents résultats'], TB: ['un très bon', 'très (bons/satisfaisants)', 'très (positif/satisfaisant)', 'de très bons résultats', 'de très bons résultats'], B: ['un bon', '(bons/satisfaisants)', '(positif/satisfaisant)', 'de bons résultats', 'de bons résultats'] }[niv] || [];
  const VB = { LV: LVL[0], lvp: LVL[1], lvb: LVL[2], dres: LVL[3], dres2: LVL[4], bas: niv === 'I' ? '(insuffisants/très fragiles)' : 'fragiles', bas1: niv === 'I' ? 'insuffisant' : 'fragile', GT, CTP, ouP: lieu(lp), ...VN };
  const srcNiv = srcRes(S); let ditTravail = false;
  if (niv !== 'X') {
    if (trav === 'pos' && niv !== 'H' && !G.includes('travail')) { phrase(bon ? 'ouvP_haut' : niv === 'C' ? 'ouvP_C' : niv === 'M' ? 'ouvP_M' : 'ouvP_bas', 10, VB, [...src(TRP), ...srcNiv], { tr: 1 }); ditTravail = true; }
    else if (trav === 'neg' && niv !== 'H') { phrase(bon ? 'ouvN_haut' : niv === 'C' || niv === 'M' ? 'ouvN_moy' : 'ouvN_bas', 10, VB, [...src(cn, cn2 || []), ...srcNiv], { tr: -1, code: cn }); ditTravail = true; }
    else phrase('ouv_' + niv, 10, {}, srcNiv);
  }

  /* 2. Les disciplines */
  let F = [], W = [];
  if (moy != null && S.length >= 4) {
    F = S.filter(l => l.score >= Math.max(12.5, Math.min(moy + 1.3, 15.5)) && (l.score >= 13.4 || moy < 9.6)).sort((a, b) => b.score - a.score);
    W = S.filter(l => moy >= 14 ? l.score <= 12 && l.score <= moy - 3 : moy >= 12 ? l.score < 10.6 && l.score <= moy - 2.6 : l.score < 9.8 && l.score <= moy - 1).sort((a, b) => a.score - b.score);
  }
  /* Les couleurs nomment les disciplines : bleu = réussites, jaune = améliorable, rouge = fragile. Une couleur presque partout n'est pas énumérée. */
  const parC = c => K.filter(l => teinteDe(l) === c).sort((a, b) => c === 'b' ? b.score - a.score : a.score - b.score);
  let jaune = [], rouge = [], haute = '';
  if (parCouleur) { const peu = L => L.length && L.length <= .6 * K.length ? L : [], b = parC('b'), v = parC('v'); jaune = peu(parC('j')); rouge = peu(parC('r')); F = peu(b); haute = F.length ? 'B' : ''; if (!b.length && v.length <= .6 * K.length && (jaune.length || rouge.length || v.length <= 3)) { F = v; haute = v.length ? 'V' : ''; } W = [...rouge, ...jaune]; }
  const bonPartout = S.length >= 5 && S.every(l => l.score >= 13.5), trop = F.length > .6 * S.length, tropW = !parCouleur && W.length > .55 * S.length && niv !== 'H'; let dsW = false;
  const gF = groupe(trop ? F.filter(l => l.score >= F[Math.min(2, F.length - 1)].score).slice(0, 3) : F, S), gW = groupe(W, S);
  const memesT = trav === 'mixte' && F.length && W.length && gW.l.every(l => ln.includes(l)) && lnSeul.every(l => gW.l.includes(l)) && gF.l.some(l => lp.includes(l));
  if (parCouleur && (F.length || W.length) && !(memesT && !jaune.length)) {
    const deux = jaune.length && rouge.length, gJ = groupe(jaune, S, deux ? 2 : 3), gR = groupe(rouge, S, deux ? 2 : 3), gH = groupe(F, S, deux && jaune.length ? 2 : 3), w = jaune.length ? gJ : gR, sources = [...srcRes(gH.l), ...srcRes(gJ.l), ...srcRes(gR.l)], vars = { F: gH.t, W: w.t, Wou: w.t.replace(/ et (?=[^,]*$)/, ' ou '), R: gR.t, sp: '' };
    const genre = deux ? 'JR' : jaune.length ? 'J' : rouge.length ? 'R' : '';
    if (!genre) phrase(haute === 'B' ? moy < 10.5 ? 'ds_F_bas' : 'ds_B' : moy < 11 ? 'ds_F_bas' : 'ds_F', 8, vars, sources); else if (!F.length) phrase(genre === 'R' ? 'ds_W' : 'ds_' + genre, 8, vars, sources); else phrase(haute === 'V' && genre === 'R' ? 'ds_FW' : 'ds_' + haute + genre, 9, vars, sources);
    dsW = !!W.length;
  }
  else if (F.length && W.length && !tropW) { const basse = moy < 9.6, memes = trav === 'mixte' && gW.l.every(l => ln.includes(l)) && lnSeul.every(l => gW.l.includes(l)) && gF.l.some(l => lp.includes(l));
    if (memes) { phrase('ds_FWT', 9, { F: gF.t, W: gW.t, ap, an }, [...srcRes(gF.l), ...srcRes(gW.l), ...src(TRP).filter(s => gF.l.some(l => l.i === s.i)), ...src(TRN).filter(s => gW.l.some(l => l.i === s.i))], { doux: !insuf }); trav = 'dit'; }
    else phrase('ds_FW', basse ? 6 : 8, { F: gF.t, W: gW.t }, [...srcRes(gF.l), ...srcRes(gW.l)]); dsW = true; }
  else if (bonPartout && (niv === 'E' || niv === 'TB')) { phrase('ds_tout', 4, {}, srcRes(S)); if (niv === 'E' && F.length && !trop) phrase('ds_F_exc', 3, { F: gF.t }, srcRes(gF.l), { bonus: 1 }); }
  else if (F.length && moy < 10.5) phrase('ds_F_bas', 6, { F: gF.t }, srcRes(gF.l));
  else if (F.length && F.length <= 6) phrase(niv === 'E' ? 'ds_F_exc' : 'ds_F', 5, { F: gF.t }, srcRes(gF.l));
  else if (W.length && !tropW && niv !== 'F' && niv !== 'I') { phrase(moy >= 12.3 ? 'ds_W_bon' : 'ds_W', 7, { W: gW.t, sp: '' }, srcRes(gW.l)); dsW = true; }

  /* 3. L'évolution */
  const pr = nb('ev_progres'), ba = nb('ev_baisse');
  if (pr >= seuil && ba >= seuil) phrase('ev_PN', 7, { ouP: lieu(Lde('ev_progres')), ouN: lieu(Lde('ev_baisse')) }, src('ev_progres', 'ev_baisse'));
  else if (pr >= seuil) phrase('ev_P', 7, { ou: lieu(Lde('ev_progres')), Profs2: profs(Lde('ev_progres')) }, src('ev_progres'), { bien: 1 });
  else if (ba >= seuil) phrase('ev_N', 7, { ou: lieu(Lde('ev_baisse')) }, src('ev_baisse'));

  /* 4. Le travail, s'il reste à dire */
  if (trav === 'mixte') phrase('tr_mixte', 8, { ap, an, ouP: lieu(lpSeul), ouP2: 'montré ' + lieu(lpSeul), ouN: lieu(lnSeul) }, [...src(TRP).filter(s => lpSeul.some(l => l.i === s.i)), ...src(TRN).filter(s => lnSeul.some(l => l.i === s.i))], { doux: !insuf });
  else if (trav === 'neg' && !ditTravail) phrase('tr_neg', 8, { ...VN, ouN: lieu(ln), profs: profs(ln) }, src(cn));
  else if (trav === 'pos' && !ditTravail) phrase('tr_pos', 7, { GT, CTP, ouP: lieu(lp), Profs: profs(lp) }, src(TRP));

  /* 5. L'attitude */
  const paMixte = nb('pa_active') >= seuil && nb('pa_discret') >= seuil && Lde('pa_active').filter(l => !Lde('pa_discret').includes(l)).length && Lde('pa_discret').filter(l => !Lde('pa_active').includes(l)).length;
  let dc = 0, AP = POSATT.filter(c => nb(c) >= seuil), AN = NEGATT.filter(fort);
  if (paMixte) { const a = Lde('pa_active').filter(l => !Lde('pa_discret').includes(l)), d = Lde('pa_discret').filter(l => !Lde('pa_active').includes(l)); phrase('pa_mixte', 5, { ouP: lieu(a), ouN: lieu(d) }, src('pa_active', 'pa_discret')); AP = AP.filter(c => c !== 'pa_active'); AN = AN.filter(c => c !== 'pa_discret'); }
  else { if (nb('pa_active') && AN.includes('pa_discret') && nb('pa_active') > nb('pa_discret')) AN = AN.filter(c => c !== 'pa_discret'); if (AP.includes('pa_active') && AN.includes('pa_discret')) AP = AP.filter(c => c !== 'pa_active'); }
  if (AN.includes('co_agite')) AP = AP.filter(c => c !== 'co_agreable' || nb(c) > 2 * nb('co_agite'));
  if ((AN.includes('co_distrait') || AN.includes('co_bavard')) && AP.includes('co_attentif')) { if (nb('co_attentif') > nb('co_distrait') + nb('co_bavard')) AN = AN.filter(c => c !== 'co_distrait'); else AP = AP.filter(c => c !== 'co_attentif'); }
  AP.sort((a, b) => nb(b) - nb(a)); const poids = c => nb(c) + (c === 'co_agite' ? 1.5 : 0) + (c === 'ab_absences' ? 1.5 : 0) - (c === 'pa_discret' ? .5 : 0); AN.sort((a, b) => poids(b) - poids(a));
  if (AN.includes('pa_discret') && AN.includes('cap_confiance')) { phrase('at_DC', 8, { Profs: profs(Lde('pa_discret', 'cap_confiance')) }, src('pa_discret', 'cap_confiance'), { code: 'cap_confiance' }); AN = AN.filter(c => c !== 'pa_discret' && c !== 'cap_confiance'); dc = 1; }
  const un = c => ({ ou: lieu(Lde(c)), Profs: profs(Lde(c)) }), deux = AN.slice(0, 2), posPrio = 5;
  const paire = AP.length && AN.length && !['co_agite', 'ab_absences'].includes(AN[0]);
  if (paire) { const a = AP[0], b = AN[0]; phrase('at_PN', 8, { CP: '(' + CP[a].join('/') + ')', CPm: '(' + CP[a].join('/') + ')', CN: '(' + CN[b].join('/') + ')' }, src(a, b), { code: b, quoi: [a] }); if (AP[1]) phrase('at_P1', 3, { sous: AP[1], ...un(AP[1]) }, src(AP[1]), { bonus: 1 }); if (AN[1]) phrase('at_N', 5, { sous: AN[1], ...un(AN[1]) }, src(AN[1]), { code: AN[1], bonus: nb(AN[1]) < 3 }); }
  else {
    if (AP.length >= 2) { const [a, b, c] = AP, trois = c && nb(c) >= 3; const X = trois ? [a, b, c] : [a, b]; phrase('at_P2', posPrio, { NP: '(' + liste(X.map(k => NP[k][0])) + '/' + liste(X.map(k => NP[k][NP[k].length - 1])) + ')', CP: '(' + liste(X.map(k => CP[k][0])) + '/' + liste(X.map(k => CP[k][CP[k].length - 1])) + ')', Profs: profs(Lde(X)), pl: X.length }, src(X), { quoi: X }); }
    else if (AP.length) phrase('at_P1', posPrio, { sous: AP[0], ...un(AP[0]) }, src(AP[0]));
    if (AN.length) phrase('at_N', 9, { sous: AN[0], ...un(AN[0]) }, src(AN[0]), { code: AN[0] });
    if (deux[1]) phrase('at_N', 6, { sous: deux[1], ...un(deux[1]) }, src(deux[1]), { code: deux[1], bonus: nb(deux[1]) < 3 && deux[1] !== 'ab_absences' });
  }
  /* Ce qui n'est dit que dans une discipline : seulement en version longue */
  if (!AP.length) { const c = POSATT.find(k => nb(k) === 1 && !(k === 'pa_active' && nb('pa_discret'))); if (c && T.at_P1[c]) phrase('at_P1', 2, { sous: c, ou: lieu(Lde(c)), Profs: 'les professeurs', seul: 1 }, src(c), { bonus: 1, seul: 1 }); }
  if (nb('cap_potentiel') >= seuil && niv !== 'E' && niv !== 'TB') phrase('pot', 6, { ou: lieu(Lde('cap_potentiel')), Profs: profs(Lde('cap_potentiel')) }, src('cap_potentiel'));

  /* 6. Le conseil : un problème réel, sinon la suite */
  const nz = (c, k = 0) => nb(c) ? nb(c) + k : 0, PB = [['ab_absences', AN.includes('ab_absences') ? nz('ab_absences', 3) : 0], ['co_agite', nz('co_agite', 2)], ['tr_nonrendu', nz('tr_nonrendu', .6)], ['tr_insuf', nz('tr_insuf', .5)], ['tr_irreg', nz('tr_irreg')], ['co_bavard', nz('co_bavard', .7)], ['co_distrait', nz('co_distrait', .2)], ['met_lecons', nz('met_lecons', .3)], ['met_revisions', nz('met_revisions')], ['met_methode', nz('met_methode')], ['met_ecrit', nz('met_ecrit')], ['met_oral', nz('met_oral', -.2)], ['pa_discret', nz('pa_discret', -.6)], ['cap_confiance', nz('cap_confiance', .1)], ['met_materiel', nz('met_materiel', -.3)], ['dif', 'FIH'.includes(niv) && nb('dif') ? 1.5 : 0]].filter(x => x[1] > 0 && (nb(x[0]) >= seuil || x[0] === 'dif' || x[0] === 'ab_absences')).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(c => !dc || (c !== 'pa_discret' && c !== 'cap_confiance'));
  const srcC = c => c === 'W' || c === 'W2' || c === 'W3' ? srcRes(gW.l) : src(c);
  const W2 = parCouleur && !rouge.length ? 'W3' : 'W2';
  const co = (c, prio, x) => phrase('co', prio, { sous: c, W: gW.t }, srcC(c), { conseil: c, ...x });
  if (PB.length) { co(PB[0], 8.5); const c2 = PB[1] || (W.length && !tropW ? dsW ? gW.l.length > 1 ? W2 : null : 'W' : null); if (c2) co(c2, 4, { bonus: PB.length < 2 }); }
  else if (W.length && !tropW) gW.l.length === 1 && dsW ? (niv === 'F' || niv === 'I' || niv === 'H' ? co('dif', 5) : phrase('co', 5, { sous: 'consolider' }, [], { conseil: 'consolider' })) : co(dsW ? W2 : 'W', 7);
  else if (ba >= seuil) phrase('co', 7, { sous: 'baisse' }, src('ev_baisse'), { conseil: 'baisse' });
  else if (niv === 'E' || niv === 'TB') phrase('co', 4, { sous: 'continuer' }, [], { conseil: 'continuer' });
  else if (niv === 'F' || niv === 'I') co('dif', nb('dif') ? 7 : 4);
  else phrase('co', 5, { sous: 'consolider' }, [], { conseil: 'consolider' });

  /* 7. La fin */
  const dernier = P[P.length - 1], fin = pr >= seuil && ba < seuil ? 'fin_progres' : (niv === 'E' || niv === 'TB') && !PB.length ? 'fin_haut' : ba >= seuil ? 'fin_moy' : niv === 'E' || niv === 'TB' || niv === 'B' ? 'fin_bon' : trav === 'pos' && (niv === 'M' || niv === 'F' || niv === 'I') ? 'fin_effort' : niv === 'F' || niv === 'I' ? 'fin_bas' : niv === 'X' ? 'fin_bon' : 'fin_moy';
  if (n || S.length) phrase(fin, dernier && ['continuer', 'consolider'].includes(dernier.conseil) ? 2 : 3, {}, [], {});

  /* 8. Mention et mises en garde proposées, avec leur raison. Seuil : 3 disciplines (2 si 4 commentaires au plus). */
  const mini = n <= 4 ? 2 : 3, D = c => q(c).filter(x => x.l.d.pole !== 'vie').length, vie = B.L.filter(l => l.d.pole === 'vie'), compte = vie.map(l => l.compte).find(Boolean), k = (x, un, des) => x + ' ' + (x > 1 ? des : un), dit = x => k(x, 'discipline signale', 'disciplines signalent'), gardes = [];
  const parVie = c => !compte && q(c).some(x => x.l.d.pole === 'vie' && /nombreu|trop|repet|frequent|regul|non justif|injustif/.test(A.norme(x.extraits.join(' '))));
  const abs = compte && (compte.a >= 10 && !compte.tout || compte.nj >= 4) ? k(compte.a, compte.demi ? 'demi-journée d’absence' : 'absence', compte.demi ? 'demi-journées d’absence' : 'absences') + (compte.nj ? ', dont ' + compte.nj + ' non justifiée' + (compte.nj > 1 ? 's' : '') : '') : parVie('ab_absences') ? 'absences signalées par la vie scolaire' : D('ab_absences') >= mini && !(compte && compte.tout) ? dit(D('ab_absences')) + ' des absences' : '';
  const ret = compte && compte.r >= 5 ? compte.r + ' retards' : parVie('ab_retards') ? 'retards signalés par la vie scolaire' : D('ab_retards') >= mini ? dit(D('ab_retards')) + ' des retards' : '';
  if (abs && ret) gardes.push({ k: 'assiduite', r: abs + ' ; ' + ret }); else if (abs) gardes.push({ k: 'absences', r: abs }); else if (ret) gardes.push({ k: 'retards', r: ret });
  if (D('co_agite') >= mini) gardes.push({ k: 'comportement', r: dit(D('co_agite')) + ' un comportement à revoir' });
  if (D('co_bavard') >= mini) gardes.push({ k: 'bavardages', r: dit(D('co_bavard')) + ' des bavardages' });
  const manque = Lde('tr_insuf', 'tr_nonrendu', 'tr_irreg', 'met_lecons', 'tr_passif').filter(l => l.d.pole !== 'vie').length; const net = Lde('tr_insuf', 'tr_nonrendu', 'met_lecons', 'tr_passif').filter(l => l.d.pole !== 'vie').length; if (net >= 2 && manque >= mini && manque >= .3 * n && manque > lpSeul.length && !(bon && moy >= 13)) gardes.push({ k: 'travail', r: dit(manque) + ' un manque de travail' });
  const grave = gardes.some(g => g.k === 'travail' || g.k === 'comportement'), efforts = Lde('tr_serieux', 'tr_regulier', 'tr_efforts', 'tr_soin').filter(l => l.d.pole !== 'vie' && !ln.includes(l)).length, assez = S.length >= Math.min(5, B.cours.length) && S.length >= 3; let mention = null;
  if (!grave && assez) { if (niv === 'E' && ln.length < 2 && !gardes.length) mention = { k: 'felicitations', r: 'excellents résultats dans l’ensemble' }; else if ((niv === 'E' || niv === 'TB') && ln.length < mini) mention = { k: 'compliments', r: 'très bons résultats dans l’ensemble' }; else if (efforts >= mini && efforts >= 2 * ln.length) mention = { k: 'encouragements', r: 'travail sérieux ou efforts dans ' + efforts + ' disciplines' }; else if (D('ev_progres') >= mini && D('ev_progres') > 2 * D('ev_baisse')) mention = { k: 'encouragements', r: 'progrès dans ' + D('ev_progres') + ' disciplines' }; }
  return { phrases: G.length ? P.filter(p => !A.deTrop(p, G)) : P, B, niv, trav, mention, gardes, seuil, moy };
};

/* ═══ Le tirage ═══ */
const tirer = (s, h, pref) => { let t = s; for (let i = 0; i < 40 && /\([^()]*\/[^()]*\)/.test(t); i++) t = t.replace(/\(([^()]*\/[^()]*)\)/, (_, x) => { const o = x.split('/'); if (pref === 'court' && h() < .65) return o.reduce((a, b) => b.length < a.length ? b : a); if (pref === 'long' && h() < .5) return o.reduce((a, b) => b.length > a.length ? b : a); return o[Math.floor(h() * o.length)]; }); return t; };
function gabarits(p, o, perso) {
  let t = T[p.kind]; if (t && typeof t === 'object') t = t[p.vars.sous] || ''; const cle = p.kind + (p.vars.sous ? '.' + p.vars.sous : '');
  const L = String(t || '').split('\n').filter(Boolean).map((l, i) => { const m = /^@([fe]) /.exec(l); return { id: cle + '#' + i, ton: m ? m[1] : '', s: m ? l.slice(3) : l }; });
  (perso || []).filter(x => x.cle === cle && (!x.g || x.g === 'n' || x.g === o.accord)).forEach((x, i) => L.push({ id: cle + '#p' + x.t, ton: '', s: x.t, perso: 1 }));
  let R = L.filter(g => !/\{GT\}.*(salué|souligné)|\{GT\} (est|mérite|finira)/.test(g.s) || !p.vars.pluriel);      // « un travail… et un investissement… sont »
  if (p.vars.pluriel) R = R.filter(g => !/^\{GT\}/.test(g.s));
  if (p.seul) R = R.filter(g => !/\{Profs\}/.test(g.s) && /\{ou\}/.test(g.s));
  if (p.doux) R = R.filter(g => !/insuffisant|s’investit|trop peu|trop fragiles/.test(g.s));
  R = R.filter(g => /\[/.test(g.s) ? o.accord !== 'n' || (o.prenom && !/\[(?!Il\|Elle\])/.test(g.s)) : true);
  if (o.ton === 'f') { const f = R.filter(g => g.ton === 'f'); if (f.length) return f.length > 1 ? f : [...f, ...R.filter(g => !g.ton).slice(0, 1)]; return R.filter(g => g.ton !== 'e'); }
  if (o.ton === 'e') { const e = R.filter(g => g.ton === 'e'); if (e.length) return e.length > 1 ? e : [...e, ...R.filter(g => !g.ton).slice(0, 2)]; return R.filter(g => g.ton !== 'f'); }
  return R.filter(g => !g.ton);
}
function remplir(g, p, o, h) {
  let s = g.s; const v = p.vars;
  for (let k = 0; k < 4; k++) s = s.replace(/\{(\w+)\}/g, (_, x) => { const y = v[x] != null ? String(v[x]) : ''; return /^Profs/.test(x) ? y : y; });
  s = tirer(s, h, o.pref); const debut = s;
  s = s.replace(/\[Il\|Elle\]/g, () => o.accord === 'n' || o.citer ? (o.prenom || 'L’élève') : o.accord === 'f' ? 'Elle' : 'Il').replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a, b) => o.accord === 'f' ? b : a);
  s = s.replace(/ (\.|,)/g, '$1');
  /* majuscules à l'intérieur : « …, Le travail » n'arrive pas, les valeurs sont en minuscules */
  let t = typoFin(s);
  if (o.prenom && o.accord !== 'n' && !o.citer) t = t.replace(/(^|[,:;] )(\S+)/g, (a) => a);
  return t;
}
const VIDES = new Set('dans pour avec mais plus moins sont cette leur leurs tout tous toute toutes elle elles restent reste faut peut encore aussi trop comme sans même autre autres être fait bien très trimestre semestre disciplines discipline travail résultats'.split(' '));
const racines = s => (s.toLowerCase().match(/[a-zà-ÿœ]{4,}/g) || []).filter(m => !VIDES.has(m)).map(m => m.slice(0, 6));
/* Mots qui se voient : deux fois dans la même appréciation, c'est lourd. */
const LOURD = [/dans l’ensemble/, /travail/g, /résultats/g, /disciplines/g, /professeurs/g, /permet/, /il faut/i, /indispensable/, /à souligner|souligné|soulignent/, /consolider/, /régulier|régularité/, /trimestre|semestre/g, /progr(ès|ess)/g, /effort/, /difficult/, /fragil/, /attendu/, /priorité/, /objectif/, /acquis/, /écoute/, /poursuiv/, /équipe/, /reste/, /mais /, /participation/, /attitude/];
const redite = (s, autres) => { const j = autres.join(' '), R = new Set(racines(j)); let n = 0; new Set(racines(s)).forEach(r => { if (R.has(r)) n += 1.1; }); LOURD.forEach(re => { const a = new RegExp(re.source, 'gi'), x = (s.match(a) || []).length, y = (j.match(a) || []).length; if (x && y) n += .9 * y; if (x > 1) n += 1.2 * (x - 1); }); const m = racines(s); n += 3.5 * (m.length - new Set(m).size); const d = t => (t.match(/^\S+( \S+)?/) || [''])[0].toLowerCase(); if (autres.some(a => d(a) === d(s))) n += 3; if (autres.some(a => a.split(' ')[0] === s.split(' ')[0])) n += .8; return n; };

const DOUBLE = /, et (le|la|les|l’|des|trop)[^.,]* et (le|la|les|l’|des|trop)|^les résultats sont fragiles.*fragil|plusieurs.*(plusieurs|majorité|plupart)|(plupart|majorité).*(plusieurs|plupart|majorité)|certains.*(plusieurs|plupart)|(plupart|plusieurs).*certains/i;
/* Mémoire de la séance : ce qui a déjà servi pour les élèves précédents (gabarits seulement, jamais les textes). */
A.creerMemoire = () => { const M = new Map(); let t = 0; return { use: g => M.set(g, ++t), poids: g => { const x = M.get(g); return x ? 6 * Math.exp(-(t - x) / 45) : 0; }, tour: () => t }; };

A.choisir = function (p, o, autres, memoire, h, eviter = []) {
  const G = gabarits(p, o, o.perso); let best = null;
  for (const g of G) for (let k = 0; k < 7; k++) {
    const s = remplir(g, p, o, h); if (DOUBLE.test(s)) continue; let c = redite(s, autres) * 1.6 + (memoire ? memoire.poids(g.id) : 0) + h() * 1.6 - (g.perso ? 2.5 : 0) + (eviter.includes(s) ? 50 : 0) + (eviter.some(x => x === g.id) ? 7 : 0);
    if (o.pref === 'court') c += s.length / 18; else if (o.pref === 'long') c -= s.length / 40; else c += Math.max(0, s.length - 150) / 12;
    if (/\[Il\|Elle\]/.test(g.s)) c += autres.some(a => /^(Il|Elle|L’élève) |(^|[^’])\b(il|elle) /.test(a) && !/il faut|il ne faut|il est/i.test(a)) ? .4 : .2;
    if (!best || c < best.c) best = { c, s, g: g.id, gab: g.s };
  }
  return best;
};
/* D'autres façons de dire la même chose. */
A.variantes = function (p, o, autres, h, max = 8, actuel = '') {
  const G = gabarits(p, o, o.perso), R = [];
  for (let tour = 0; tour < 5 && R.length < max; tour++) for (const g of G) { if (R.length >= max) break; let m = null; for (let k = 0; k < 5; k++) { const s = remplir(g, p, o, h); if (s === actuel || DOUBLE.test(s) || R.some(r => r.s === s)) continue; const c = redite(s, autres) + h(); if (!m || c < m.c) m = { c, s, g: g.id, tour }; } if (m) R.push(m); }
  return R.sort((a, b) => a.tour - b.tour || a.c - b.c).map(r => ({ s: r.s, g: r.g }));
};
const ORDRE = ['ouv', 'ds', 'ev', 'tr', 'at', 'pa', 'pot', 'co', 'fin'], rang = p => { const k = ORDRE.findIndex(x => p.kind.startsWith(x)); return k; };
/* Le prénom une seule fois : à la place du premier « il », sinon « Un bon trimestre pour Zoé », sinon « Les résultats de Zoé », sinon « Pour Zoé, l’ensemble est contrasté ». */
function nommer(R, nom, lim) {
  if (R.some(r => r.s.includes(nom))) return; const de = /^([aeiouàâäéèêëîïôöùûü]|h(ugo|e|é|ipp|ort))/i.test(nom) ? 'd’' : 'de ', reste = lim - R.reduce((n, r) => n + r.s.length + 1, -1);
  const F = [[/^(Il|Elle) (?!faut|ne faut|est (important|nécessaire|encore temps)|reste)/, () => nom + ' '], [/^L’élève(?= )/, () => nom], [/^(Un (?:[a-zà-ÿ-]+ )*(?:trimestre|semestre)(?: (?!pour\b)[a-zà-ÿ-]+){0,4})(?=\s?[,.:;])/, m => m + ' pour ' + nom],
    [/^(Les résultats|Le travail|L’ensemble des résultats|L’attitude|Le bilan|L’investissement|La participation)(?= (sont|est|reste|restent|demeure|demeurent|a|ont|manque) )/, m => m + ' ' + de + nom], [/^(?!Il |Elle |Ne |Pour |Avec |En |Dans |Si |Bon |Bonne |Très |Excellent |Belle )[A-ZÀ-Ý](?=[a-zà-ÿ’]+ )/, m => 'Pour ' + nom + ', ' + m.toLowerCase()]];
  for (const [re, f] of F) for (const r of R) { if (r.main || !re.test(r.s)) continue; const t = r.s.replace(re, f); if (t.length - r.s.length > reste) continue; r.s = t; return; }
}
/* o : { accord, prenom, per, periode, limite, longueur 0..4, ton '', 'f', 'e', perso, memoire, hasard }
   gardees : phrases écrites à la main, reprises telles quelles [{ cle, p, s, g, sources, main }] */
A.composer = function (lignes, o) {
  const h = o.hasard || Math.random, plan = A.planifier(lignes, o), lim = o.limite || 450, viser = Math.min(lim, [150, 240, 340, 440, 620][o.longueur == null ? 2 : o.longueur]);
  let L = plan.phrases.filter(p => (o.longueur || 0) >= 4 || !p.bonus || (o.longueur >= 3 && p.prio >= 5)).sort((a, b) => b.prio - a.prio);
  /* un seul rappel par problème en version courte : le constat OU le conseil */
  const retenues = [], opt = { ...o, pref: (o.longueur == null ? 2 : o.longueur) <= 1 ? 'court' : o.longueur >= 4 ? 'long' : '' }; let txt = [];
  (o.gardees || []).forEach(x => { retenues.push({ p: x.p, s: x.s, g: x.g, main: 1 }); txt.push(x.s); }); const clef = p => p.kind + (p.vars.sous ? '.' + p.vars.sous : ''), pris = new Set((o.gardees || []).map(x => x.cle)); L = L.filter(p => !pris.has(clef(p)) && !(p.kind.startsWith('ouv') && [...pris].some(k => k.startsWith('ouv'))));
  const total = () => txt.reduce((n, s) => n + s.length + 1, -1);
  for (const p of L) {
    if (retenues.length >= [2, 3, 5, 6, 8][o.longueur == null ? 2 : o.longueur]) break;
    if (p.conseil && ['continuer', 'consolider'].includes(p.conseil) && retenues.some(r => r.p.kind.startsWith('fin'))) continue;
    if (p.kind === 'fin_haut' && retenues.some(r => r.p.conseil === 'continuer')) opt.fin = 1; else opt.fin = 0;
    p.apres = retenues.some(r => r.p.kind.startsWith('ouv'));
    const c = A.choisir(p, opt, txt, o.memoire, h, o.eviter); if (!c) continue;
    if (total() + 1 + c.s.length > Math.min(lim, viser + (p.prio >= 8 ? 45 : 0))) { const c2 = A.choisir(p, { ...opt, pref: 'court' }, txt, o.memoire, h, o.eviter); if (!c2 || total() + 1 + c2.s.length > Math.min(lim, viser + 20)) { if (!retenues.length) { retenues.push({ p, ...(c2 || c) }); txt.push((c2 || c).s); } continue; } Object.assign(c, c2); }
    retenues.push({ p, ...c }); txt.push(c.s);
  }
  retenues.sort((a, b) => rang(a.p) - rang(b.p) || b.p.prio - a.p.prio);
  /* deux phrases voisines qui commencent pareil, ou trop de redites : on retire au sort celle du dessous */
  for (let k = 0; k < 2; k++) retenues.forEach(r => { if (r.main) return; const autres = retenues.filter(x => x !== r).map(x => x.s), n = redite(r.s, autres); if (n > 2.5) { const c = A.choisir(r.p, opt, autres, o.memoire, h, o.eviter); const reste = lim - autres.reduce((q, s) => q + s.length + 1, 0); if (c && c.s.length <= reste && redite(c.s, autres) < n) Object.assign(r, c); } });
  if (o.memoire && !o.essai) retenues.forEach(r => o.memoire.use(r.g));
  if (o.prenom) nommer(retenues, o.prenom, lim);
  return { ...plan, phrases: retenues.map(r => ({ cle: r.p.kind + (r.p.vars.sous ? '.' + r.p.vars.sous : ''), p: r.p, s: r.s, g: r.g, sources: r.p.sources, main: r.main })) };
};

/* ═══ Les synonymes, accordés ═══
   Adjectifs : masculin singulier/féminin singulier/masculin pluriel/féminin pluriel (les deux derniers se devinent).
   Noms : « m: » ou « f: » pour ne proposer que des mots du même genre. */
const plur = w => /[sxz]$/.test(w) ? w : /(eau|eu)$/.test(w) ? w + 'x' : /al$/.test(w) ? w.slice(0, -2) + 'aux' : w + 's';
const ADJ = `
sérieux/sérieuse appliqué/appliquée consciencieux/consciencieuse rigoureux/rigoureuse
régulier/régulière constant/constante suivi/suivie soutenu/soutenue
appliqué/appliquée sérieux/sérieuse soigneux/soigneuse
!excellent/excellente remarquable/remarquable brillant/brillante
!remarquable/remarquable excellent/excellente exceptionnel/exceptionnelle
!correct/correcte acceptable/acceptable
!oublié/oubliée absent/absente
!timide/timide hésitant/hésitante discret/discrète
!apaisé/apaisée calme/calme
!fragile/fragile à+renforcer/à+renforcer
!personnel/personnelle à+la+maison/à+la+maison
satisfaisant/satisfaisante positif/positive encourageant/encourageante
!correct/correcte convenable/convenable honorable/honorable
moyen/moyenne mitigé/mitigée
fragile/fragile à+consolider/à+consolider
insuffisant/insuffisante trop+faible/trop+faible trop+juste/trop+juste
solide/solide convaincant/convaincante
contrasté/contrastée inégal/inégale hétérogène/hétérogène
actif/active dynamique/dynamique volontaire/volontaire
agréable/agréable positif/positive appréciable/appréciable plaisant/plaisante
attentif/attentive concentré/concentrée soutenu/soutenue
discret/discrète timide/timide réservé/réservée
!rare/rare peu+fréquent/peu+fréquente
fréquent/fréquente répété/répétée
irrégulier/irrégulière inégal/inégale inconstant/inconstante
encourageant/encourageante prometteur/prometteuse réjouissant/réjouissante
indispensable/indispensable nécessaire/nécessaire essentiel/essentielle
nécessaire/nécessaire indispensable/indispensable essentiel/essentielle important/importante
important/importante essentiel/essentielle nécessaire/nécessaire
réel/réelle véritable/véritable net/nette
net/nette visible/visible réel/réelle
visible/visible net/nette sensible/sensible
!difficile/difficile compliqué/compliquée délicat/délicate
léger/légère superficiel/superficielle limité/limitée
adapté/adaptée convenable/convenable approprié/appropriée
approfondi/approfondie poussé/poussée soutenu/soutenue
!juste/juste moyen/moyenne limité/limitée
soigné/soignée appliqué/appliquée minutieux/minutieuse
possible/possible envisageable/envisageable
apprécié/appréciée salué/saluée remarqué/remarquée
signalé/signalée relevé/relevée mentionné/mentionnée constaté/constatée
!relevé/relevée signalé/signalée mentionné/mentionnée constaté/constatée
constaté/constatée observé/observée relevé/relevée remarqué/remarquée
!souligné/soulignée salué/saluée relevé/relevée remarqué/remarquée
salué/saluée souligné/soulignée reconnu/reconnue
!attendu/attendue espéré/espérée demandé/demandée nécessaire/nécessaire
porté/portée soutenu/soutenue appuyé/appuyée
perturbé/perturbée marqué/marquée gêné/gênée
!homogène/homogène équilibré/équilibrée
préoccupant/préoccupante inquiétant/inquiétante alarmant/alarmante
!décevant/décevante insuffisant/insuffisante
!superficiel/superficielle léger/légère rapide/rapide
calme/calme posé/posée serein/sereine
supplémentaire/supplémentaire particulier/particulière
fourni/fournie accompli/accomplie réalisé/réalisée effectué/effectuée
!réalisé/réalisée accompli/accomplie constaté/constatée`;
const NOMSYN = `
m: travail investissement engagement
m: bilan ensemble
m: investissement engagement
m: effort
m: progrès
m: objectif
m: intérêt
f: attitude posture
f: participation implication+orale
f: concentration attention
f: attention concentration écoute
f: écoute attention
f: curiosité soif+d’apprendre
f: rigueur précision
f: méthode organisation
f: régularité constance
f: réussite
f: baisse diminution
f: priorité première+étape urgence
f: confiance assurance
f: aisance facilité
f: maîtrise connaissance
f: autonomie indépendance
f: présence
f: réaction prise+de+conscience
Pm: acquis apprentissages
Pf: difficultés fragilités
Pf: fragilités difficultés
Pm: bavardages
Pf: capacités possibilités aptitudes
Pm: professeurs enseignants
Pm: enseignants professeurs
Pf: disciplines matières
Pf: bases fondations
Pf: leçons`;
const INV = `
maintenant désormais à+présent
plusieurs quelques différents
permettraient aideraient
aiderait permettrait
aideraient permettraient
doivent devront
doit devra
peuvent pourront
peut pourra
hésiter
franchir passer
demander solliciter
consacrer accorder réserver
apprendre mémoriser revoir
relire revoir reprendre
revoir reprendre retravailler
rattrapé repris retravaillé
rendus remis
apprises sues mémorisées
attendent souhaitent espèrent
sérieusement rapidement
plutôt davantage
ainsi de+la+sorte
situent trouvent
essayer tenter
bonne belle
obtenir décrocher
franchir passer
rester
s’investir s’impliquer s’engager
investir impliquer engager
améliorer développer
souvent régulièrement fréquemment
tous
questions
sérénité confiance
exigence rigueur
adopter prendre retrouver
souligner saluer relever
saluer souligner reconnaître
noter souligner relever
consolider renforcer affermir asseoir
renforcer consolider développer
confirmer consolider
poursuivre continuer prolonger maintenir
continuer poursuivre
maintenir conserver garder
progresser avancer
développer renforcer accroître
hésiter
obtenir atteindre
réagir se+ressaisir se+reprendre
exploiter utiliser mobiliser
améliorer
profiter bénéficier
persévérer s’accrocher poursuivre+les+efforts
travailler améliorer renforcer
construire renforcer développer
aborder commencer entamer
davantage plus
nettement clairement largement
particulièrement notamment tout+spécialement
régulièrement assidûment avec+constance
souvent fréquemment
activement volontiers avec+énergie
également aussi
mais cependant
pleinement entièrement
rapidement vite sans+tarder
réussit s’en+sort
rencontre éprouve connaît
montre manifeste
montrent prouvent
soulignent relèvent saluent notent
saluent soulignent apprécient reconnaissent
apprécient saluent soulignent
signalent relèvent mentionnent notent
relèvent signalent notent constatent
regrettent déplorent signalent
récompensent couronnent
gênent perturbent freinent ralentissent
freinent ralentissent gênent
freine ralentit gêne
nuisent font+obstacle
compliquent gênent perturbent freinent
reste demeure
restent demeurent
demeurent persistent subsistent
persistent demeurent subsistent
permettrait aiderait
permettra aidera
encourage invite
témoignent attestent
grâce+à par
malgré en+dépit+de
bravo très+bien
lancée voie dynamique
demi-teinte
bons satisfaisants solides
résultats
belles vraies réelles
vraies réelles belles
vrais réels nets
réels vrais nets`;
/* Le genre et le nombre du nom dont l'adjectif dépend. */
const GENRE = {}; 'm|travail investissement engagement trimestre semestre bilan ensemble niveau effort progrès comportement intérêt sérieux manque relâchement effort objectif entraînement changement esprit départ point suivi matériel cours retard oral profil écart cap temps;f|participation attitude attention concentration écoute curiosité rigueur méthode régularité confiance aisance maîtrise autonomie présence réaction baisse réussite marge rédaction expression implication posture baisse discipline tâche démarche notion leçon équipe suite étape volonté entraide ponctualité assiduité qualité façon énergie prise une;mp|résultats progrès efforts écarts acquis bavardages retards oublis devoirs professeurs enseignants travaux points écrits ils cours;fp|réussites difficultés fragilités capacités absences leçons bases révisions disciplines matières évaluations compétences lacunes discussions elles'.split(';').forEach(l => { const [g, m] = l.split('|'); m.split(' ').forEach(x => { (GENRE[x] = GENRE[x] || []).push(g); }); });
const nomDe = (t, m) => {
  const ap = (/^\s([a-zà-ÿœ]+)/.exec(t.slice(m.b)) || [])[1]; if (ap && GENRE[ap] && !/^(cours|une|suivi|point|sérieux)$/.test(ap)) return { n: ap, g: GENRE[ap], avant: true };
  const av = t.slice(0, m.a).toLowerCase(), M = [...av.matchAll(/[a-zà-ÿœ]+/g)]; let saut = 0;
  for (let i = M.length - 1; i >= 0; i--) { const w = M[i][0]; if (/^(il|lui)$/.test(w) && !/^ ?(faut|est (important|nécessaire))/.test(av.slice(M[i].index + 2).trim())) return { n: w, g: ['m'] }; if (w === 'elle') return { n: w, g: ['f'] }; if (!GENRE[w] || w === 'une' || w === 'sérieux' && i > 0 && GENRE[M[i - 1][0]]) continue;
    const dev = av.slice(Math.max(0, M[i].index - 12), M[i].index), colle = M.length - 1 - i; if (colle > 1 && /(^|\s|’)(de|du|des|d’|à|au|aux|en|dans|l’)\s?(l’|la |le |les |ce |cette |un |une |mes |ses )?$/.test(dev) && /(de|du|des|d’|à|au|aux|en|dans)\s?(l’|la |le |les |ce |cette |un |une |ses )?$/.test(dev)) continue; return { n: w, g: GENRE[w] }; }
  return null;
};
const CASES = ['m', 'f', 'mp', 'fp'], ADJMAP = new Map(), AVANT_NOM = /^(excellent|remarquable|brillant|exceptionnel|réel|véritable|vrai|bon|beau|bel|grand)/i;
const SYN = new Map(), ajout = (mot, L, de = '') => { const k = mot.toLowerCase(), x = SYN.get(k) || []; L.forEach(s => { s = s.replace(/\+/g, ' '); if (s.toLowerCase() !== k && !x.includes(s)) x.push(s); }); SYN.set(k, x); };
ADJ.split('\n').filter(Boolean).forEach(l => { const seul = l[0] === '!', F = l.replace(/^!/, '').split(' ').map(a => { const [m, f] = a.split('/'), inv = /^à/.test(m); return [m, f, inv ? m : plur(m), inv ? f : plur(f)]; }); F.forEach((X, i) => { if (i && seul || /\+/.test(X[0])) return; for (let k = 0; k < 4; k++) { const c = X[k].toLowerCase(), o = ADJMAP.get(c) || {}; o[CASES[k]] = [...new Set([...(o[CASES[k]] || []), ...F.filter(x => x !== X).map(x => x[k].replace(/\+/g, ' '))])].filter(x => x.toLowerCase() !== c); ADJMAP.set(c, o); } }); });
NOMSYN.split('\n').filter(Boolean).forEach(l => { const [g, ...m] = l.split(' '); ajout(m[0], m.slice(1)); });
INV.split('\n').filter(Boolean).forEach(l => { const m = l.split(' '); ajout(m[0], m.slice(1)); });
/* mots où l'accord diffère : « elle montre, il montre » sont invariables ici */
A.LETTRES = /[A-Za-zÀ-ÖØ-öø-ÿœŒ-]/;
/* Le mot sous le curseur : { a, b, mot } */
A.motA = (t, i) => { let a = i, b = i; while (a > 0 && A.LETTRES.test(t[a - 1])) a--; while (b < t.length && A.LETTRES.test(t[b])) b++; return b > a ? { a, b, mot: t.slice(a, b) } : null; };
const SANS_AVANT = /(^|\s)(très|plus|trop|assez|moins|un peu|encore|particulièrement|nettement)\s$/i;
A.synonymes = function (t, i, perso) {
  const m = A.motA(t, i); if (!m) return null; const av = t.slice(0, m.a), k = m.mot.toLowerCase(); let L = [...(SYN.get(k) || [])];
  const adj = ADJMAP.get(k), nd = adj && nomDe(t, m);
  if (adj) { const f = Object.keys(adj); let c = f.length === 1 ? f : nd ? f.filter(x => nd.g.includes(x)) : /s$/.test(k) && !/(eux|ieux)$/.test(k) ? f.filter(x => /p/.test(x)) : []; if (c.length > 1) c = nd && nd.g.length === 1 ? c : [c[0]]; let P = c.length ? adj[c[0]] : [];
    if (nd && nd.avant) P = P.filter(x => AVANT_NOM.test(x)); if (nd && !/progrès|écarts|baisse|réussites?|difficultés/.test(nd.n)) P = P.filter(x => !/^nett?e?s?$/.test(x)); if (nd && /trimestre|semestre|ensemble|bilan/.test(nd.n)) P = P.filter(x => !/^à /.test(x)); if (nd && /travail|investissement/.test(nd.n)) P = P.filter(x => !/^trop juste/.test(x)); if (nd && nd.n === 'participation') P = P.filter(x => !/^(suivi|soutenu)/.test(x)); L = P.concat(adj && SYN.has(k) && !P.length ? [] : L); }
  L = [...((perso && perso[k]) || []), ...L];
  if (k === 'attention' && /^ à la baisse/.test(t.slice(m.b))) L = [];
  if (k === 'noter' && /et $/.test(av)) L = [];
  if (/^(bilan|ensemble)$/.test(k) && /dans l’$/.test(av)) L = [];
  if (k === 'travail' && /^\s*(personnel|régulier|sérieux|en classe|fourni|reste|demandé|de qualité|soigné)/.test(t.slice(m.b)) === false && /(au|de) $/.test(av)) L = [];
  if (k === 'mais') L = [/,\s*$/.test(av) ? 'même si' : 'cependant'].filter(() => false);
  if (k === 'suivi' && /(le|du) $/.test(av)) L = [];
  if (k === 'ensemble' && !/^L’$/.test(av.slice(-2))) L = [];
  if (k === 'cours' || k === 'juste' && /\b(un peu|trop) $/.test(av) === false) L = k === 'cours' ? [] : L;
  if (SANS_AVANT.test(av)) L = L.filter(s => !/^(trop|très|excellent|remarquable|brillant|indispensable|essentiel|avec |à |peu |tout |bien )/.test(s));
  if (/(\bne|n’)\s*$/.test(av)) L = L.filter(s => !/^s’|^se /.test(s));
  const suite = t.slice(m.b);
  if (k === 'plusieurs') L = L.filter(s => s !== 'différents').concat(/^ (disciplines|matières)/.test(suite) ? ['différentes'] : /^ cours/.test(suite) ? ['différents'] : []);
  if (k === 'soutenu' && /^ par/.test(suite)) L = ['porté', 'appuyé'];
  if (/^(porté|soutenu)$/.test(k) && !/^ par/.test(suite)) L = L.filter(s => s !== 'appuyé' && s !== 'porté');
  if (/^(suivi)$/.test(k) && !/travail |un /.test(av.slice(-22))) L = [];
  if (k === 'personnel' && !/travail $/.test(av)) L = [];
  if (k === 'courage' && !/^\W*$/.test(av.slice(-3)) && !/garder $/.test(av)) L = [];
  if (k === 'demander' || k === 'hésiter' && false) L = L.filter(() => /^ de l’aide/.test(suite));
  if (k === 'ainsi' && /^\s*[.,]/.test(suite) === false) L = [];
  const PAS = (re, cond, mots) => { if (re.test(k) && cond) L = L.filter(x => !mots.test(x)); }, nm = (nd && nd.n) || '';
  PAS(/^(poursuivre|continuer)$/, /^ (sur|dans|ainsi)/.test(suite), /prolonger|maintenir/); PAS(/^(réel|vrai|belle?)/, /fragilités|difficultés|écarts/.test(suite.slice(0, 14)), /^bel/); PAS(/^rest/, /^ à /.test(suite), /demeur/);
  PAS(/^particuli/, /en $/.test(av), /./); PAS(/^travailler$/, !/^ (l’|la |le )/.test(suite), /./); PAS(/^(convenable|correct)/, nm !== 'comportement' && nm !== 'attitude', /adapté|approprié/); PAS(/^(adapté|approprié)/, true, /accept|honor/); PAS(/^confiance$/, /(prendre|en|manque de|avec) $/.test(av), /./); PAS(/^particulièrement$/, !/^ (en|dans)/.test(suite), /notamment/);
  PAS(/^améliorer$/, /s’$/.test(av), /./); PAS(/^réussit$/, !/^ bien/.test(suite), /./); PAS(/^visible/, true, /^réel/); PAS(/^(attenti|concentr|souten)/, /^(il|elle|attitude)$/.test(nm), /souten/); PAS(/^(attenti|souten)/, /écoute|attention/.test(nm), /concentr/); PAS(/^port/, !/^ par/.test(suite), /./); PAS(/./, !/^(il|elle)$/.test(nm), /^soigneu/); PAS(/^sérieu/, nm === 'écoute', /conscien|appliq/); PAS(/^(en|et)$/, true, /./); PAS(/^remarqu/, nm && !/trimestre|résultats|travail|bilan|niveau|maîtrise/.test(nm), /excell|except/);
  PAS(/^souten/, true, /attent|pouss|port|appuy|concentr|approf/); PAS(/^réalis/, nm === 'progrès', /fourni|effectu/); PAS(/^perturb/, true, /gên/); PAS(/^positi/, !/attitude|comportement|esprit/.test(nm), /agré|appréc|plais/);
  return { ...m, L: [...new Set(L)] };
};
/* Remplace un mot en refaisant l'élision : « de rigueur » → « d’organisation ». */
A.remplacerMot = function (t, m, nouveau) {
  let av = t.slice(0, m.a), ap = t.slice(m.b), n = m.mot[0] !== m.mot[0].toLowerCase() ? maj(nouveau) : nouveau;
  const v = VOY.test(n) && !HASPIRE.test(n), e = /(^|[\s(«])([dDlLnNsSjJ]|[qQ]u)’$/.exec(av), p = /(^|[\s(«])([dD]e|[lL]e|[lL]a|[nN]e|[sS]e|[qQ]ue)\s$/.exec(av);
  if (e && !v) { const x = e[2], fem = NOMSYN.split('\n').some(l => /^P?f:/.test(l) && l.split(' ').slice(1).some(w => w.split('+')[0] === n.toLowerCase())); av = av.slice(0, -x.length - 1) + (/^[lL]$/.test(x) ? x + (fem ? 'a' : 'e') : x + 'e') + ' '; }
  else if (p && v) av = av.slice(0, -p[2].length - 1) + p[2].slice(0, -1) + '’';
  av = av.replace(/\b([Cc])e $/, (x, c) => v && !/s$/.test(n) ? c + 'et ' : x).replace(/\b([Cc])et $/, (x, c) => v ? x : c + 'e ');
  if (/^(aid)/i.test(n) && /^ d(e |’)/.test(ap)) ap = ap.replace(/^ d(e |’)/, ' à '); else if (/^permett/i.test(n) && /^ à /.test(ap)) { ap = elision('de ' + ap.slice(3)); ap = ' ' + ap; }
  if (/ de$/.test(n) && /^ (des?|du|la|le|les|l’|un|une)/.test(ap)) { const x = elision(n + ap.slice(0, 5)); return av + x + ap.slice(5); }
  return av + n + ap;
};
A.outils = { maj, liste, typoFin, gabarits };
if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
