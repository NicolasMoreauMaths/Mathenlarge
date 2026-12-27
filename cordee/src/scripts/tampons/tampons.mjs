// Refait les images des tampons du passeport : cordee/images/tampons/*.webp
//
//   node src/scripts/tampons/tampons.mjs            (depuis cordee/)
//
// Les dessins sont dans tampons.html (à côté) : motifs, noms écrits en rond, couleurs d'encre.
// Il faut Playwright (Chromium dessine les images) et Python avec Pillow (qui les allège) :
// ni l'un ni l'autre n'est installé par « npm install », ils ne servent qu'ici.
// L'option --planche=fichier.png enregistre aussi une planche de contrôle, à regarder avant de valider.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ICI = dirname(fileURLToPath(import.meta.url)), CORDEE = join(ICI, "..", "..", ".."), SORTIE = join(CORDEE, "images", "tampons");
const { chromium } = createRequire(import.meta.url)("playwright");
const planche = process.argv.find((a) => a.startsWith("--planche="))?.slice(10);

const navigateur = await chromium.launch(), page = await navigateur.newPage({ viewport: { width: 1300, height: 800 } });
const police = readFileSync(join(CORDEE, "fonts", "lilita-one-latin.woff2")).toString("base64");
await page.addInitScript((p) => { window.POLICE = "data:font/woff2;base64," + p; }, police);
await page.goto(pathToFileURL(join(ICI, "tampons.html")).href);
await page.waitForFunction(() => document.title === "fini", null, { timeout: 120000 });
if (planche) await page.screenshot({ path: planche, fullPage: true });
const images = await page.evaluate(() => window.images);
await navigateur.close();

const provisoire = mkdtempSync(join(tmpdir(), "tampons-"));
mkdirSync(SORTIE, { recursive: true });
for (const [nom, url] of Object.entries(images)) writeFileSync(join(provisoire, nom + ".png"), Buffer.from(url.split(",")[1], "base64"));
// le grain de l'encre est dans la transparence : Pillow la compresse bien mieux que le navigateur
execFileSync("python3", ["-c", `
import glob, os, sys
from PIL import Image
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
    sortie = os.path.join(sys.argv[2], os.path.basename(f)[:-4] + '.webp')
    Image.open(f).save(sortie, 'WEBP', quality=78, alpha_quality=60, method=6)
    print(os.path.basename(sortie), os.path.getsize(sortie) // 1024, 'Ko')
`, provisoire, SORTIE], { stdio: "inherit" });
rmSync(provisoire, { recursive: true });
