// ============================================================
// transfert.js — Transfert de progression entre appareils
// mathenlarge.fr
//
// Principe : la progression reste dans le navigateur (localStorage).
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

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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

// Nom d'appli à part : pas de conflit avec le Firebase d'Orient'Action
const app = initializeApp(firebaseConfig, "transfert-progression");
const db = getFirestore(app);

const COLLECTION = "transferts";
const VALIDITE_JOURS = 7;                       // un code sert pendant 7 jours
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sans I, L, O, 0, 1 (confusions)
const TAILLE_MAX = 900000;                       // ~900 Ko après compression (limite Firestore : 1 Mo)
const CLE_MAX = 150000;                          // une seule entrée > 150 Ko = cache/image, pas de la progression

// ---------- Outils ----------
function genererCode() {
  const t = new Uint32Array(6);
  crypto.getRandomValues(t);
  return Array.from(t, n => ALPHABET[n % ALPHABET.length]).join("");
}

// Lit le localStorage en laissant de côté les données internes et les entrées énormes
function lireProgression() {
  const donnees = {};
  const ignorees = [];
  for (let i = 0; i < localStorage.length; i++) {
    const cle = localStorage.key(i);
    const valeur = localStorage.getItem(cle);
    if (cle.startsWith("firebase")) continue;
    if (valeur.length > CLE_MAX) { ignorees.push({ cle, ko: Math.round(valeur.length / 1000) }); continue; }
    donnees[cle] = valeur;
  }
  if (ignorees.length) console.table(ignorees);    // pour voir ce qui a été laissé de côté
  return donnees;
}

// Écrit par-dessus les clés reçues, sans effacer le reste de l'appareil
function ecrireProgression(donnees) {
  for (const [cle, valeur] of Object.entries(donnees)) {
    try { localStorage.setItem(cle, valeur); } catch (e) { console.warn("Non copié :", cle, e); }
  }
}

// Compression gzip → base64 (le texte JSON se compresse énormément)
const peutCompresser = typeof CompressionStream !== "undefined";

async function compresser(texte) {
  const flux = new Blob([texte]).stream().pipeThrough(new CompressionStream("gzip"));
  const octets = new Uint8Array(await new Response(flux).arrayBuffer());
  let bin = "";
  for (let i = 0; i < octets.length; i += 0x8000) bin += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function decompresser(b64) {
  const octets = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(flux).text();
}

// ---------- Envoi (ancien appareil) ----------
async function envoyer() {
  const brut = JSON.stringify(lireProgression());
  const z = peutCompresser;
  const texte = z ? await compresser(brut) : brut;
  console.info(`Transfert : ${Math.round(brut.length / 1000)} Ko → ${Math.round(texte.length / 1000)} Ko envoyés`);
  if (texte.length > TAILLE_MAX) throw new Error("trop-gros");

  // On réessaie si, par malchance, le code existe déjà
  for (let essai = 0; essai < 5; essai++) {
    const code = genererCode();
    try {
      await setDoc(doc(db, COLLECTION, code), {
        data: texte,
        z,
        createdAt: serverTimestamp()
      });
      return code;
    } catch (e) {
      if (e.code !== "permission-denied") throw e;   // permission-denied = code déjà pris
    }
  }
  throw new Error("echec");
}

// ---------- Récupération (nouvel appareil) ----------
async function recuperer(code) {
  const snap = await getDoc(doc(db, COLLECTION, code));
  if (!snap.exists()) throw new Error("introuvable");

  const { data, z, createdAt } = snap.data();
  if (createdAt && Date.now() - createdAt.toMillis() > VALIDITE_JOURS * 86400000) {
    throw new Error("expire");
  }
  if (z && typeof DecompressionStream === "undefined") throw new Error("navigateur");
  return JSON.parse(z ? await decompresser(data) : data);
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
#transfert-dlg .tr-close{position:absolute;top:12px;right:14px;border:none;background:none;font-size:1.4rem;
  cursor:pointer;color:inherit;opacity:.6}
`;

const MESSAGES = {
  "trop-gros": "Ta progression est trop lourde pour être transférée. Préviens ton prof.",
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
        <input maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="••••••" aria-label="Code de transfert">
        <button class="tr-btn" data-action="recevoir" type="button">Récupérer ma progression</button>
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
  const input = dlg.querySelector("input");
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
      ecrireProgression(donnees);
      dire("C'est bon, ta progression est récupérée !", "tr-ok");
      setTimeout(() => location.reload(), 1200);
    } catch (err) { dire(messageErreur(err), "tr-err"); btn.disabled = false; }
  });

  return dlg;
}

let dialogue = null;
function ouvrirTransfert() {
  if (!dialogue) dialogue = construire();
  dialogue.showModal();
}
window.ouvrirTransfert = ouvrirTransfert;

// Branche automatiquement le bouton #btn-transfert s'il existe
document.addEventListener("click", e => {
  if (e.target.closest("#btn-transfert")) ouvrirTransfert();
});
