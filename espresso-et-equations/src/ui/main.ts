import base64 from "virtual:content";
import type { Content } from "../content/validate.ts";
import { createApp } from "./app.ts";
import { openStore } from "./reserve.ts";

const content = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))) as Content;
void openStore().then((store) => createApp(content, store));
// Jouer sans connexion : seulement sur un vrai site (pas en ouvrant le fichier directement)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
