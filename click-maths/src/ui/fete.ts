// Les moments forts : un objet gagné, un passage de classe.
import { $, P, image, poser, t } from "./contexte.ts";

const CALME = matchMedia("(prefers-reduced-motion:reduce)"), COULEURS = ["#ff5a66", "#ffcd30", "#3f72e8", "#62d6a6", "#a88bfa", "#ff8c3a"];
let minuterie = 0;
/** L'objet gagné s'affiche en grand, un court instant, sans bloquer le jeu */
export function montrerObjet(place: number, maitrise: boolean): void {
  const a = P.A[place]!, g = $("gagne");
  g.innerHTML = `<i class="rayons"></i><img src="${image(a.id)}" alt=""><b></b><small></small>`;
  poser(g.querySelector("b")!, t("message.objet_gagne", { nom: a.nom }));
  poser(g.querySelector("small")!, maitrise ? t("message.objet_maitrise") : t("message.objet_nombre", { n: P.s.own[place]! }));
  g.classList.remove("on"); void g.offsetWidth; g.classList.add("on");
  clearTimeout(minuterie);
  minuterie = window.setTimeout(() => g.classList.remove("on"), 1700);
}
/** Des confettis, pendant trois secondes */
export function confettis(): void {
  if (CALME.matches) return;
  const c = document.createElement("canvas"), x = c.getContext("2d")!, l = (c.width = innerWidth), h = (c.height = innerHeight);
  c.className = "confettis";
  document.body.appendChild(c);
  const bouts = Array.from({ length: Math.min(150, l / 5) }, (_, i) => ({ x: l * Math.random(), y: -h * 0.6 * Math.random() - 10, vx: 60 * (Math.random() - 0.5), vy: 170 + 200 * Math.random(), a: 6 * Math.random(), va: 8 * (Math.random() - 0.5), t: 6 + 8 * Math.random(), c: COULEURS[i % COULEURS.length]! }));
  let avant = performance.now();
  const debut = avant;
  requestAnimationFrame(function dessiner(n) {
    const dt = Math.min(0.05, (n - avant) / 1000); avant = n;
    x.clearRect(0, 0, l, h);
    x.globalAlpha = Math.max(0, Math.min(1, (3400 - (n - debut)) / 700));
    for (const b of bouts) {
      b.x += (b.vx + 30 * Math.sin(b.a)) * dt; b.y += b.vy * dt; b.a += b.va * dt;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, Math.cos(b.a * 1.7)); x.fillStyle = b.c; x.fillRect(-b.t / 2, -b.t / 3, b.t, b.t * 0.66); x.restore();
    }
    if (n - debut < 3400) requestAnimationFrame(dessiner); else c.remove();
  });
}
