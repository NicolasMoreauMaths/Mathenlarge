import content from "virtual:content"; // déjà vérifié à la construction (src/scripts/build.ts)
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { ProfileStorage, browserStore } from "../engine/storage.ts";
import { App } from "./app.ts";
import { h } from "./dom.ts";
import { settings } from "./screens/settings.ts";
import { titleScreen } from "./screens/title.ts";
import { creditSite } from "./site.ts";

const storage = new ProfileStorage(content, browserStore());
const { profile, status } = storage.load();
const { music_volume, sfx_volume, muted } = profile.settings;
const audio = new AudioEngine(content.audio, { music_volume, sfx_volume, muted });
followFocus(audio);
const app = new App(content, storage, profile, audio);
if (status !== "loaded") storage.save(profile);
creditSite(content.achievements.filter((a) => profile.achievements.includes(a.id))); // les succès déjà gagnés comptent aussi
// Après un changement de style, la page se recharge et l'on revient aux réglages.
let back: string | null = null;
try { back = sessionStorage.getItem("calculware:retour"); sessionStorage.removeItem("calculware:retour"); } catch { /* le titre suffit */ }
app.go(() => (back === "settings" ? settings(app) : titleScreen(app)), { wipe: false });
if (status === "replaced") app.dialog(h("p", { class: "pause-box" }, app.t("set.replaced")));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
