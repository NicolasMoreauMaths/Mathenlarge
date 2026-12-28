import base64 from "virtual:content";
import type { Content } from "../content/validate.ts";
import { createApp } from "./app.ts";
import { openStore } from "./reserve.ts";

const content = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))) as Content;
// Les polices sont dans la page : un instant suffit à les lire, et le titre ne change plus d'allure sous les yeux.
const fonts = Promise.race([Promise.all(["1em Caprasimo", "1em \"Nunito Sans\"", "800 1em \"Nunito Sans\""].map((f) => document.fonts.load(f, "AÉ1"))), new Promise((ok) => setTimeout(ok, 400))]).catch(() => {});
void Promise.all([openStore(), fonts]).then(([store]) => createApp(content, store));
// Jouer sans connexion : seulement sur un vrai site (pas en ouvrant le fichier directement)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
