// ============================================================
// transfert.js — Transfert de progression entre appareils
// mathenlarge.fr
//
// Deux façons, au choix de l'élève :
//   - « Mon code personnel » : sa progression s'enregistre toute seule en
//     ligne (sauvegarde-code.js) et il la retrouve partout avec ce code ;
//   - « Code de transfert » : une copie, une fois, pour qui n'a pas de code.
//
// Principe du transfert : la progression reste dans le navigateur (localStorage).
// Quand l'élève change d'appareil, il génère un code à 6 caractères,
// la progression est copiée sur Firebase sous ce code, et il tape
// ce code sur le nouvel appareil pour tout récupérer.
//
// Installation :
//   1) Config Firebase : déjà remplie (projet mathenlarge-sauvegarde).
//   2) Dans index.html, juste avant </body> (déjà fait) :
//        <script type="module" src="transfert.js"></script>
//   3) Bouton dans la sidebar, sous « Mes badges » (déjà fait) :
//        <button id="btn-transfert" type="button">📲 Changer d'appareil</button>
//   4) Incrémenter la version de sw.js pour que les élèves aient la mise à jour.
// ============================================================

// Firebase est lourd et ne sert qu'ici : il est chargé à l'ouverture de la fenêtre, pas avec l'accueil.
const FIREBASE = "https://www.gstatic.com/firebasejs/10.12.2/";

// ---------- Config du projet Firebase mathenlarge-sauvegarde ----------
const firebaseConfig = {
  apiKey: "AIzaSyBMusbvXiBIfQLzKuScMfM7jSp3M1tiYXE",
  authDomain: "mathenlarge-sauvegarde.firebaseapp.com",
  projectId: "mathenlarge-sauvegarde",
  storageBucket: "mathenlarge-sauvegarde.firebasestorage.app",
  messagingSenderId: "889984498536",
  appId: "1:889984498536:web:f9fef41cfc41bbd3eef4dd"
};
// -----------------------------------------------------------------------

let db, doc, getDoc, setDoc, serverTimestamp;
let firebasePret = null;
function chargerFirebase() {
  if (!firebasePret) {
    firebasePret = Promise.all([import(FIREBASE + "firebase-app.js"), import(FIREBASE + "firebase-firestore.js")])
      .then(([appli, fs]) => {
        ({ doc, getDoc, setDoc, serverTimestamp } = fs);
        // Nom d'appli à part : pas de conflit avec le Firebase d'Orient'Action
        db = fs.getFirestore(appli.initializeApp(firebaseConfig, "transfert-progression"));
      });
    firebasePret.catch(() => { firebasePret = null; });   // pas de connexion : on réessaiera
  }
  return firebasePret;
}

const COLLECTION = "transferts";
const VALIDITE_JOURS = 7;                       // un code sert pendant 7 jours
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sans I, L, O, 0, 1 (confusions)
const MORCEAU = 800000;                          // taille d'un morceau (un document Firestore ≤ 1 Mo)
const MORCEAUX_MAX = 10;                         // jusqu'à ~8 Mo compressés au total

// ---------- Outils ----------
function genererCode() {
  const t = new Uint32Array(6);
  crypto.getRandomValues(t);
  return Array.from(t, n => ALPHABET[n % ALPHABET.length]).join("");
}

// Lit tout le localStorage du site (sauf les données internes de Firebase)
function lireProgression() {
  const donnees = {};
  for (let i = 0; i < localStorage.length; i++) {
    const cle = localStorage.key(i);
    if (cle.startsWith("firebase")) continue;
    donnees[cle] = localStorage.getItem(cle);
  }
  return donnees;
}

// Écrit par-dessus les clés reçues, sans effacer le reste de l'appareil
function ecrireProgression(donnees) {
  let ratees = 0;
  // Progression d'avant le changement des seuils de grade : son grade acquis sera recalculé (xp-ateliers.js)
  if ("mathenlarge_xp_total" in donnees && !("mathenlarge_rang_acquis" in donnees)) localStorage.removeItem("mathenlarge_rang_acquis");
  for (const [cle, valeur] of Object.entries(donnees)) {
    try { localStorage.setItem(cle, valeur); } catch (e) { ratees++; console.warn("Non copié :", cle, e); }
  }
  return ratees;
}

// ---------- Compression gzip → base64 ----------
// Navigateur récent : CompressionStream. Sinon : bibliothèque fflate chargée à la demande.
let fflate = null;
async function chargerFflate() {
  if (!fflate) fflate = await import("https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js");
  return fflate;
}

function versBase64(octets) {
  let bin = "";
  for (let i = 0; i < octets.length; i += 0x8000) bin += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function compresser(texte) {
  if (typeof CompressionStream !== "undefined") {
    const flux = new Blob([texte]).stream().pipeThrough(new CompressionStream("gzip"));
    return versBase64(new Uint8Array(await new Response(flux).arrayBuffer()));
  }
  const f = await chargerFflate();
  return versBase64(f.gzipSync(f.strToU8(texte), { level: 9 }));
}

async function decompresser(b64) {
  const octets = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  if (typeof DecompressionStream !== "undefined") {
    const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream("gzip"));
    return await new Response(flux).text();
  }
  const f = await chargerFflate();
  return f.strFromU8(f.gunzipSync(octets));
}

// ---------- Envoi (ancien appareil) ----------
// Les morceaux vont dans transferts/CODE/parts/0, 1, 2…
// Le document principal transferts/CODE est écrit en DERNIER : s'il existe, tout est complet.
async function envoyer() {
  await chargerFirebase();
  const brut = JSON.stringify(lireProgression());
  const texte = await compresser(brut);
  const morceaux = [];
  for (let i = 0; i < texte.length; i += MORCEAU) morceaux.push(texte.slice(i, i + MORCEAU));
  console.info(`Transfert : ${Math.round(brut.length / 1000)} Ko → ${Math.round(texte.length / 1000)} Ko compressés, ${morceaux.length} morceau(x)`);
  if (morceaux.length > MORCEAUX_MAX) throw new Error("trop-gros");

  for (let essai = 0; essai < 5; essai++) {
    const code = genererCode();
    if ((await getDoc(doc(db, COLLECTION, code))).exists()) continue;   // code déjà pris
    try {
      for (let i = 0; i < morceaux.length; i++) {
        await setDoc(doc(db, COLLECTION, code, "parts", String(i)), { data: morceaux[i] });
      }
      await setDoc(doc(db, COLLECTION, code), {
        n: morceaux.length,
        createdAt: serverTimestamp()
      });
      return code;
    } catch (e) {
      if (e.code !== "permission-denied") throw e;   // collision improbable : on change de code
    }
  }
  throw new Error("echec");
}

// ---------- Récupération (nouvel appareil) ----------
async function recuperer(code) {
  await chargerFirebase();
  const snap = await getDoc(doc(db, COLLECTION, code));
  if (!snap.exists()) throw new Error("introuvable");

  const { n, createdAt } = snap.data();
  if (createdAt && Date.now() - createdAt.toMillis() > VALIDITE_JOURS * 86400000) {
    throw new Error("expire");
  }
  const parts = await Promise.all(
    Array.from({ length: n }, (_, i) => getDoc(doc(db, COLLECTION, code, "parts", String(i))))
  );
  const texte = parts.map(p => p.data().data).join("");
  return JSON.parse(await decompresser(texte));
}

// ---------- Interface ----------
const css = `
#transfert-dlg{border:none;border-radius:20px;padding:0;max-width:420px;width:calc(100% - 32px);
  font-family:"Nunito",system-ui,sans-serif;background:var(--card-bg,#fff);color:var(--text,#2d2d3a);
  box-shadow:0 20px 60px rgba(0,0,0,.25)}
#transfert-dlg::backdrop{background:rgba(30,20,15,.45)}
#transfert-dlg .tr-in{padding:24px}
#transfert-dlg h2{font-family:"Fredoka One",cursive;font-weight:400;margin:0 0 6px;font-size:1.5rem}
#transfert-dlg p{margin:6px 0;line-height:1.45;font-size:.95rem;opacity:.85}
#transfert-dlg .tr-tabs{display:flex;gap:6px;margin:16px 0;background:rgba(0,0,0,.05);padding:4px;border-radius:12px}
#transfert-dlg .tr-tabs button{flex:1;border:none;background:none;padding:10px 6px;border-radius:9px;
  font:inherit;font-weight:600;font-size:.88rem;cursor:pointer;color:inherit}
#transfert-dlg .tr-tabs button[aria-selected=true]{background:var(--primary,#7c5cbf);color:#fff}
#transfert-dlg .tr-btn{width:100%;border:none;border-radius:12px;padding:13px;font:inherit;font-weight:700;
  background:var(--primary,#7c5cbf);color:#fff;cursor:pointer;margin-top:10px}
#transfert-dlg .tr-btn:disabled{opacity:.5;cursor:wait}
#transfert-dlg .tr-code{font-family:ui-monospace,monospace;font-size:2.2rem;font-weight:700;letter-spacing:.35em;
  text-align:center;padding:16px 0 16px .35em;margin:12px 0;border:2px dashed var(--primary,#7c5cbf);border-radius:14px}
#transfert-dlg input{width:100%;box-sizing:border-box;font-family:ui-monospace,monospace;font-size:1.6rem;
  text-align:center;letter-spacing:.3em;text-transform:uppercase;padding:12px;border-radius:12px;
  border:2px solid rgba(0,0,0,.15);background:transparent;color:inherit;margin-top:10px}
#transfert-dlg .tr-msg{min-height:1.4em;font-weight:600;margin-top:10px;font-size:.92rem}
#transfert-dlg .tr-err{color:#c0392b}
#transfert-dlg .tr-ok{color:#2e8b57}
#transfert-dlg [hidden]{display:none!important}
#transfert-dlg .tr-champ{letter-spacing:.06em;font-size:1.35rem}
#transfert-dlg .tr-champ.tr-prenom{text-transform:none;font-family:inherit;letter-spacing:0;font-size:1.1rem}
#transfert-dlg .tr-champ::placeholder{color:inherit;opacity:.35}
#transfert-dlg label{display:block;font-weight:700;font-size:.92rem;margin-top:12px}
#transfert-dlg .tr-btn.tr-clair{background:transparent;color:inherit;border:2px solid rgba(128,128,128,.45)}
#transfert-dlg .tr-btn small{display:block;font-weight:600;font-size:.8rem;opacity:.9;margin-top:2px}
#transfert-dlg .tr-moncode{font-family:ui-monospace,monospace;font-size:1.25rem;font-weight:700;text-align:center;
  padding:10px;margin:10px 0;border-radius:12px;background:rgba(128,128,128,.14)}
#transfert-dlg button:focus-visible,#transfert-dlg input:focus-visible{outline:3px solid var(--primary,#7c5cbf);outline-offset:2px}
#transfert-dlg .tr-close{position:absolute;top:12px;right:14px;border:none;background:none;font-size:1.4rem;
  cursor:pointer;color:inherit;opacity:.6}
`;

const MESSAGES = {
  "trop-gros": "Ta progression est vraiment énorme et ne peut pas être transférée. Préviens ton prof.",
  "introuvable": "Ce code n'existe pas. Vérifie les lettres et les chiffres.",
  "expire": `Ce code a plus de ${VALIDITE_JOURS} jours. Génère-en un nouveau sur ton ancien appareil.`,
  "echec": "Impossible de créer un code. Réessaie dans un instant.",
  "navigateur": "Ton navigateur est trop ancien. Mets-le à jour ou essaie avec un autre."
};
const messageErreur = e => MESSAGES[e.message] || "Pas de connexion ? Vérifie ton internet et réessaie.";

function construire() {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const dlg = document.createElement("dialog");
  dlg.id = "transfert-dlg";
  dlg.innerHTML = `
    <div class="tr-in" style="position:relative">
      <button class="tr-close" type="button" aria-label="Fermer">×</button>
      <h2>Changer d'appareil</h2>
      <p>Récupère ta progression sur un autre téléphone ou ordinateur.</p>
      <div class="tr-tabs" role="tablist">
        <button type="button" role="tab" data-mode="perso" aria-selected="true">Mon code personnel</button>
        <button type="button" role="tab" data-mode="transfert" aria-selected="false">Code de transfert</button>
      </div>
      <div data-vue="perso"></div>
      <div data-vue="transfert" hidden>
      <p>Tu n'as pas de code personnel ? Copie ta progression une fois, d'un appareil à l'autre.</p>
      <div class="tr-tabs" role="tablist">
        <button type="button" role="tab" data-tab="envoyer" aria-selected="true">Je quitte cet appareil</button>
        <button type="button" role="tab" data-tab="recevoir" aria-selected="false">J'arrive sur cet appareil</button>
      </div>
      <div data-pane="envoyer">
        <p>Génère un code, puis tape-le sur ton nouvel appareil. Il marche pendant ${VALIDITE_JOURS} jours.</p>
        <div class="tr-code" hidden></div>
        <button class="tr-btn" data-action="envoyer" type="button">Générer mon code</button>
      </div>
      <div data-pane="recevoir" hidden>
        <p>Tape le code obtenu sur ton ancien appareil.</p>
        <input data-code6 maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="••••••" aria-label="Code de transfert">
        <button class="tr-btn" data-action="recevoir" type="button">Récupérer ma progression</button>
      </div>
      </div>
      <div class="tr-msg" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(dlg);

  const msg = dlg.querySelector(".tr-msg");
  const dire = (texte, type) => { msg.textContent = texte; msg.className = "tr-msg " + (type || ""); };

  dlg.querySelector(".tr-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  dlg.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
    dlg.querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-selected", x === b));
    dlg.querySelectorAll("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
    dire("");
  }));

  // Les deux façons
  const montrer = mode => {
    dlg.querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-selected", x.dataset.mode === mode));
    dlg.querySelectorAll("[data-vue]").forEach(v => v.hidden = v.dataset.vue !== mode);
    dire("");
  };
  dlg.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { montrer(b.dataset.mode); if (b.dataset.mode === "perso") dlg.perso.accueil(); }));
  dlg.perso = vuePerso(dlg.querySelector('[data-vue="perso"]'), dire);
  dlg.montrer = montrer;

  // Générer un code
  dlg.querySelector('[data-action="envoyer"]').addEventListener("click", async e => {
    const btn = e.currentTarget;
    btn.disabled = true; dire("Envoi en cours…");
    try {
      const code = await envoyer();
      const zone = dlg.querySelector(".tr-code");
      zone.textContent = code; zone.hidden = false;
      btn.textContent = "Générer un nouveau code";
      dire("Note bien ce code !", "tr-ok");
    } catch (err) { dire(messageErreur(err), "tr-err"); }
    btn.disabled = false;
  });

  // Récupérer
  const input = dlg.querySelector("[data-code6]");
  input.addEventListener("input", () => { input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });
  input.addEventListener("keydown", e => { if (e.key === "Enter") dlg.querySelector('[data-action="recevoir"]').click(); });

  dlg.querySelector('[data-action="recevoir"]').addEventListener("click", async e => {
    const code = input.value.trim().toUpperCase();
    if (code.length !== 6) { dire("Le code fait 6 caractères.", "tr-err"); return; }
    const btn = e.currentTarget;
    btn.disabled = true; dire("Recherche…");
    try {
      const donnees = await recuperer(code);
      if (!confirm("Ta progression sur cet appareil va être remplacée par celle de ton ancien appareil. On y va ?")) {
        dire(""); btn.disabled = false; return;
      }
      const ratees = ecrireProgression(donnees);
      dire(ratees ? "Presque tout est récupéré (cet appareil manque de place pour quelques données)." : "C'est bon, ta progression est récupérée !", "tr-ok");
      setTimeout(() => location.reload(), 1200);
    } catch (err) { dire(messageErreur(err), "tr-err"); btn.disabled = false; }
  });

  return dlg;
}

// ---------- « Mon code personnel » (voir sauvegarde-code.js) ----------
let moteur = null;
function chargerMoteur() {
  if (window.MelSauvegarde) return Promise.resolve(window.MelSauvegarde);
  if (!moteur) {
    moteur = new Promise((ok, non) => {
      const s = document.createElement("script");
      s.src = new URL("sauvegarde-code.js", import.meta.url).href;
      s.onload = () => ok(window.MelSauvegarde); s.onerror = non;
      document.head.appendChild(s);
    });
    moteur.catch(() => { moteur = null; });
  }
  return moteur;
}

const SOUCIS = {
  forme: "Un code personnel ressemble à SIRIUS-2735-KT : un mot, 4 chiffres, 2 lettres.",
  inconnu: "Ce code n'existe pas. Vérifie-le, ou demande-le à ton professeur.",
  ferme: "Ton ancien code ne marche plus. Ta partie est toujours sur cet appareil.",
  refus: "La sauvegarde par code personnel n'est pas encore ouverte. Utilise le code de transfert en attendant.",
  quota: "Trop de monde enregistre en même temps. Réessaie dans un moment.",
  place: "Cet appareil n'a plus assez de place. Rien n'a été changé.",
  "trop-gros": "Ta progression est trop grosse pour être enregistrée. Préviens ton professeur.",
  navigateur: "Ton navigateur est trop ancien. Mets-le à jour ou essaie avec un autre.",
  abimee: "La partie en ligne est illisible. Préviens ton professeur. Rien n'a été changé ici.",
  reseau: "Pas de connexion ? Vérifie ton internet et réessaie."
};
const souci = e => SOUCIS[e && e.type] || SOUCIS.reseau;
const quand = t => {
  const d = new Date(t), j = d.toDateString() === new Date().toDateString();
  return (j ? "aujourd'hui" : "le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
};

function vuePerso(vue, dire) {
  let S = null;
  const $ = x => vue.querySelector(x);
  // Lance f en bloquant les boutons ; en cas de souci, l'explique et rend la main
  const agir = (attente, f) => async () => {
    const B = vue.querySelectorAll("button"); B.forEach(b => b.disabled = true); dire(attente);
    try { await f(); } catch (e) {
      console.warn(e);
      if (e.type === "ailleurs") { try { const r = await S.comparer(); if (r) return choisir(r); } catch (x) { e = x; } }
      dire(souci(e), "tr-err"); B.forEach(b => b.disabled = false);
    }
  };

  function accueil() {
    if (!S) return;
    if (S.etat()) return S.situation() === "ferme" ? nouveau() : branche();
    vue.innerHTML = `
      <p>C'est le code donné par ton professeur, le même que pour la Pause Maths et les devoirs maison. Tape-le une fois sur chaque appareil : ta progression s'enregistre toute seule.</p>
      <label>Mon code<input class="tr-champ" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SIRIUS-2735-KT"></label>
      <p>🤫 Ne le donne à personne : avec ton code, on peut ouvrir ta partie.</p>
      <button class="tr-btn" type="button">Continuer</button>`;
    const go = agir("Recherche…", async () => {
      const r = await S.chercher($("input").value); dire("");
      if (!r.enLigne) return r.ici.vide ? brancherIci(r.code) : premiereFois(r);
      if (r.ici.vide) return r.enLigne.p ? prenom(r.code) : prendre(r.code);
      choisir(r);
    });
    $("button").onclick = go;
    $("input").onkeydown = e => { if (e.key === "Enter") go(); };
  }
  const brancherIci = async code => { await S.garderIci(code); branche(); dire("C'est fait ! Tape ce même code sur tes autres appareils.", "tr-ok"); };
  const prendre = async (code, nom) => { dire("Récupération…"); await S.prendreEnLigne(code, nom); };

  // Rien en ligne, mais quelqu'un a joué ici : est-ce bien cet élève ? (ordinateur partagé)
  function premiereFois(r) {
    vue.innerHTML = `
      <p>Une partie est déjà sur cet appareil : <strong>${r.ici.xp} XP</strong>. C'est la tienne ?</p>
      <button class="tr-btn" type="button" data-a="oui">Oui, c'est ma partie<small>Elle sera enregistrée avec mon code</small></button>
      <button class="tr-btn tr-clair" type="button" data-a="non">Non, je commence à zéro<small>Cette partie sera effacée de cet appareil</small></button>`;
    $("[data-a=oui]").onclick = agir("Enregistrement…", () => brancherIci(r.code));
    $("[data-a=non]").onclick = () => { if (confirm("La partie qui est sur cet appareil va être effacée pour de bon. Tu es sûr qu'elle n'est à personne ?")) agir("Un instant…", () => S.repartirDeZero(r.code))(); };
  }

  // Deux parties différentes : l'élève choisit
  function choisir(r) {
    vue.innerHTML = `
      <p><strong>Il y a deux parties différentes.</strong> Laquelle veux-tu garder ? L'autre sera remplacée.</p>
      <button class="tr-btn" type="button" data-a="ligne">Celle de mon code : ${r.enLigne.xp} XP<small>Enregistrée ${quand(r.enLigne.le)}</small></button>
      <button class="tr-btn tr-clair" type="button" data-a="ici">Celle de cet appareil : ${r.ici.xp} XP<small>Elle remplacera celle de mon code</small></button>`;
    dire("");
    $("[data-a=ligne]").onclick = () => { if (confirm(`La partie de cet appareil (${r.ici.xp} XP) va être effacée. On y va ?`)) agir("Récupération…", () => S.prendreEnLigne(r.code))(); };
    $("[data-a=ici]").onclick = () => { if (confirm(`La partie enregistrée avec ton code (${r.enLigne.xp} XP) va être remplacée. On y va ?`)) agir("Enregistrement…", () => brancherIci(r.code))(); };
  }

  // Les prénoms ne partent jamais en ligne : les jeux en ont besoin sur le nouvel appareil
  function prenom(code) {
    vue.innerHTML = `
      <p>Ta partie est retrouvée ! Dans certains jeux, tu avais écrit un prénom. Il n'est jamais envoyé sur internet : réécris-le ici si tu veux.</p>
      <label>Mon prénom dans les jeux<input class="tr-champ tr-prenom" maxlength="14" autocomplete="off" spellcheck="false"></label>
      <button class="tr-btn" type="button">Récupérer ma partie</button>`;
    const go = agir("Récupération…", () => S.prendreEnLigne(code, $("input").value.trim()));
    $("button").onclick = go; $("input").onkeydown = e => { if (e.key === "Enter") go(); }; $("input").focus();
  }

  // Nouvelle année, nouveau code : il remplace l'ancien sur cet appareil, et la partie d'ici passe sous le nouveau
  function nouveau() {
    const ancien = S.etat().c, ferme = S.situation() === "ferme";
    vue.innerHTML = `
      <p>${ferme ? `Ton ancien code <strong>${ancien}</strong> ne marche plus, mais <strong>ta partie est toujours sur cet appareil</strong>. ` : ""}Tape le nouveau code donné par ton professeur. Il remplacera ${ferme ? "l'ancien" : `<strong>${ancien}</strong>`} pour de bon, et tu gardes toute ta partie.</p>
      <label>Mon nouveau code<input class="tr-champ" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SIRIUS-2735-KT"></label>
      <button class="tr-btn" type="button" data-a="remplacer">Remplacer mon code</button>
      ${ferme ? `<button class="tr-btn tr-clair" type="button" data-a="sans">Je n'ai pas de nouveau code<small>Ma partie reste ici. Pour changer d'appareil : le code de transfert</small></button>`
        : `<button class="tr-btn tr-clair" type="button" data-a="retour">Retour</button>`}`;
    const go = agir("Recherche…", async () => {
      const r = await S.chercher($("input").value); dire("");
      if (r.code === ancien) return dire("C'est déjà ton code actuel.", "tr-err"), vue.querySelectorAll("button").forEach(b => b.disabled = false);
      // Déjà une partie sous ce nouveau code (commencée sur un autre appareil) : l'élève choisit
      if (r.enLigne) return choisir(r);
      await S.garderIci(r.code); branche(); dire("C'est fait ! Ton nouveau code remplace l'ancien, avec toute ta partie.", "tr-ok");
    });
    $("[data-a=remplacer]").onclick = go; $("input").onkeydown = e => { if (e.key === "Enter") go(); };
    if (ferme) $("[data-a=sans]").onclick = () => { S.oublier(); vue.closest("dialog").querySelector('[data-mode="transfert"]').click(); dire("Ta partie reste sur cet appareil. Pour la mettre sur un autre, crée un code de transfert ici.", "tr-ok"); };
    else $("[data-a=retour]").onclick = () => { dire(""); branche(); };
  }

  function branche() {
    const E = S.etat();
    vue.innerHTML = `
      <div class="tr-moncode">${E.c}</div>
      <p data-a="etat"></p>
      <button class="tr-btn" type="button" data-a="sauver">Enregistrer maintenant</button>
      <button class="tr-btn tr-clair" type="button" data-a="nouveau">J'ai un nouveau code<small>Mon professeur m'en a donné un autre : il remplace celui-ci, je garde ma partie</small></button>
      <button class="tr-btn tr-clair" type="button" data-a="partir">Ce n'est pas mon ordinateur<small>Tout enregistrer en ligne, puis effacer ma partie d'ici</small></button>
      <button class="tr-btn tr-clair" type="button" data-a="changer">Ne plus utiliser ce code ici<small>Ma partie reste sur cet appareil</small></button>`;
    const ecrire = () => {
      const p = $("[data-a=etat]"), F = S.etat(), s = S.situation(); if (!p || !F) return;
      p.textContent = s === "ferme" ? SOUCIS.ferme : s === "panne" ? "⚠️ Tes derniers progrès ne sont pas encore en ligne. Ils sont gardés sur cet appareil." : F.le ? `☁️ Enregistré en ligne ${quand(F.le)}. Ça continue tout seul pendant que tu joues.` : "Enregistrement en cours…";
    };
    S.suivre(ecrire); ecrire();
    $("[data-a=sauver]").onclick = agir("Enregistrement…", async () => { await S.enregistrer(true); branche(); dire("C'est enregistré !", "tr-ok"); });
    $("[data-a=nouveau]").onclick = () => { dire(""); nouveau(); };
    $("[data-a=partir]").onclick = () => { if (confirm("Ta partie va être enregistrée en ligne, puis effacée de cet ordinateur. Tu la retrouveras avec ton code. On y va ?")) agir("Enregistrement…", () => S.quitterEtEffacer())(); };
    $("[data-a=changer]").onclick = agir("Un instant…", async () => {
      try { await S.debrancher(); } catch (e) { if (S.situation() !== "ferme") throw e; S.oublier(); }
      accueil(); dire("Ce code n'est plus utilisé sur cet appareil.", "tr-ok");
    });
  }

  chargerMoteur().then(m => { S = m; if (!vue.innerHTML) accueil(); }, () => dire(SOUCIS.reseau, "tr-err"));
  return { accueil, choisir, nouveau };
}

let dialogue = null;
function ouvrirTransfert() {
  if (!dialogue) { dialogue = construire(); dialogue.querySelector('[data-mode="transfert"]').addEventListener("click", () => chargerFirebase().catch(() => {})); }
  else { dialogue.montrer("perso"); dialogue.perso.accueil(); }
  dialogue.showModal();
}
window.ouvrirTransfert = ouvrirTransfert;

// Un code personnel est déjà tapé sur cet appareil : l'accueil va voir si une partie plus récente l'attend en ligne
if (localStorage.getItem("mel_sauvegarde")) {
  chargerMoteur().then(async m => {
    const r = await m.comparer();
    if (r) { ouvrirTransfert(); dialogue.perso.choisir(r); }
  }).catch(e => {
    console.warn(e);
    if (e && e.type === "ferme") { ouvrirTransfert(); dialogue.perso.nouveau(); }
  });
}

// Branche automatiquement le bouton #btn-transfert s'il existe
document.addEventListener("click", e => {
  if (e.target.closest("#btn-transfert")) ouvrirTransfert();
});
