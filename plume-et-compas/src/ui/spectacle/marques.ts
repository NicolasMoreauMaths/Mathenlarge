// Ce qui reste sur les monstres d'un tour à l'autre : les taches d'encre (autant
// que leur état « Taché ») et, face à La Gomme, le dessin qui s'efface avec les PV.

import { hote } from "./hote.ts";
import type { Nom, Scene } from "./scene.ts";

const COTE = 260;
// (x, y, taille) sur le dessin, dans l'ordre d'arrivée ; le regard, au milieu, reste visible
const PLACES = [[0.3, 0.24, 0.36], [0.74, 0.68, 0.38], [0.24, 0.68, 0.34], [0.7, 0.24, 0.3], [0.5, 0.86, 0.42], [0.12, 0.45, 0.3], [0.88, 0.46, 0.3], [0.5, 0.1, 0.34]] as const;
const TRAITS = [[0.72, 0.26, -0.5], [0.28, 0.76, -0.4], [0.7, 0.72, -0.6], [0.26, 0.3, -0.45], [0.5, 0.9, -0.3], [0.5, 0.1, -0.5]] as const;
const GOMMES: Nom[] = ["trait0", "trait1"];

export class Marques {
  private encres = new Map<string, { n: number; toile: HTMLCanvasElement }>();
  private usures = new Map<string, { n: number; url: string }>();
  private s: Scene;
  private dessin: (svg: SVGElement) => Promise<HTMLCanvasElement>;
  constructor(s: Scene, dessin: (svg: SVGElement) => Promise<HTMLCanvasElement>) { this.s = s; this.dessin = dessin; }

  vider(): void { this.encres.clear(); this.usures.clear(); }
  retirer(combat: HTMLElement): void {
    for (const t of combat.querySelectorAll(".encre-sur")) t.remove();
    for (const v of combat.querySelectorAll<SVGElement>(".enemy .sprite svg")) v.style.maskImage = "";
  }
  /** Remet sur chaque monstre ses marques du moment. */
  poser(combat: HTMLElement, encre: string, efface: boolean): void {
    const jeu = hote.app.run?.screen.kind === "combat" ? hote.app.run.screen.combat : null;
    for (const e of jeu?.enemies ?? []) {
      const sprite = combat.querySelector<HTMLElement>(`[data-ref="e${e.uid}"]:not(.dead) .sprite`), svg = sprite?.querySelector("svg");
      if (!sprite || !svg) continue;
      this.encrer(`e${e.uid}`, sprite, svg, Math.min(PLACES.length, e.statuses.tache?.stacks ?? 0), encre);
      if (efface) this.user(`e${e.uid}`, svg, Math.min(TRAITS.length, Math.floor((1 - e.hp / e.maxHp) * (TRAITS.length + 1))));
    }
  }
  private encrer(ref: string, sprite: HTMLElement, svg: SVGElement, n: number, couleur: string): void {
    let m = this.encres.get(ref);
    if (!m) {
      if (!n) return;
      m = { n: 0, toile: document.createElement("canvas") };
      m.toile.className = "encre-sur";
      m.toile.width = m.toile.height = COTE;
      this.encres.set(ref, m);
    }
    if (m.toile.parentElement !== sprite) sprite.append(m.toile);
    if (m.n === n) return;
    m.n = n;
    const toile = m.toile, graine = ref.charCodeAt(1);
    void this.dessin(svg).then((forme) => {
      if (m.n !== n) return;
      const c = toile.getContext("2d")!;
      c.globalCompositeOperation = "source-over";
      c.clearRect(0, 0, COTE, COTE);
      c.globalAlpha = 0.9;
      PLACES.slice(0, n).forEach(([x, y, t], i) => {
        const tache = this.s.tampon(`tache${(i + graine) % 8}` as Nom, couleur), k = (t * COTE) / Math.max(tache.width, tache.height);
        c.setTransform(k, 0, 0, k, x * COTE, y * COTE);
        c.rotate(i * 1.7 + graine);
        c.drawImage(tache, -tache.width / 2, -tache.height / 2);
        // une coulure par tache
        const goutte = this.s.tampon("goutte0", couleur), l = COTE * 0.035, h = COTE * (0.14 + 0.05 * ((i * 7) % 3));
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(goutte, x * COTE - l / 2 + (i % 2 ? 9 : -9), y * COTE, l, h);
      });
      c.globalAlpha = 1;
      c.globalCompositeOperation = "destination-in";
      c.drawImage(forme, 0, 0, COTE, COTE);
    });
  }
  private user(ref: string, svg: SVGElement, n: number): void {
    let u = this.usures.get(ref);
    if (u?.n !== n) {
      const toile = document.createElement("canvas"), c = toile.getContext("2d")!;
      toile.width = toile.height = COTE;
      c.fillRect(0, 0, COTE, COTE);
      c.globalCompositeOperation = "destination-out";
      c.globalAlpha = 0.82;
      TRAITS.slice(0, n).forEach(([x, y, a], i) => {
        const p = this.s.tampon(GOMMES[i % 2]!, "#000"), k = (COTE * 0.46) / p.width;
        c.setTransform(k, 0, 0, k, x * COTE, y * COTE);
        c.rotate(a);
        c.drawImage(p, -p.width / 2, -p.height / 2);
      });
      this.usures.set(ref, (u = { n, url: n ? `url(${toile.toDataURL()})` : "" }));
    }
    svg.style.maskSize = "100% 100%";
    svg.style.maskImage = u!.url;
  }
}
