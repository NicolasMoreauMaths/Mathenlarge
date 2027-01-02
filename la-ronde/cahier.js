// La page de cahier des menus : une courbe dont chaque point est une nuit (ou un jour de marché).
// L'élève marche dessus ; les objets rapportés s'y collent comme des autocollants.
const el = (n, c, p) => { const e = document.createElement(n); e.className = c; p?.append(e); return e; };
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function creerCarte(boite, { noms, bande, axes, points, hauts, brisee, clic }) {
  const n = noms.length; boite.classList.add('carte'); boite.innerHTML = '<svg aria-hidden="true"><g class="axes"></g><path class="reste"/><path class="fait"/><path class="tour"/></svg>';
  const svg = boite.firstChild, [gAxes, reste, trait, tour] = svg.children, B = noms.map((nom, i) => { const b = el('button', 'etape', boite), im = el('span', 'colle', b), t = el('span', 'mot', b); im.style.backgroundImage = `url(images/${bande}.webp)`; im.style.backgroundSize = `${n * 100}% 100%`; im.style.backgroundPositionX = `${i / (n - 1) * 100}%`; el('b', '', t).textContent = nom; el('i', '', t); b.onclick = () => clic(i); return b; });
  const moi = el('div', 'marcheur', boite); let P = [], L = [], total = 1, r = 30, hm = 80, E = null, pos = 0, cible = 0, hoche = 0, trace = 1, vu = false;
  const u = v => Math.max(0, Math.min(1, v));
  // haut : la courbe monte en pente douce sous le titre. Sur un téléphone debout, elle monte tout droit, et les noms vont du côté libre.
  function placer() {
    const W = boite.clientWidth, H = boite.clientHeight; if (!W || !H) return; const po = innerWidth < 700 && innerHeight > innerWidth; r = po ? Math.min(brisee ? 27 : 31, H / n * .43) : Math.max(25, Math.min(50, W / 23, H / 12)); hm = r * 2.25; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const x0 = po ? 20 : 26, y0 = H - (po ? 16 : 20), x1 = W - 12, h = po ? y0 - hm - r : (y0 - hm - r * .95) / Math.max(...points.map(p => p[1])); P = B.map((_, i) => po ? [x0 + 26 + (x1 - x0 - 26 - r * 1.3) * i / (n - 1), y0 - r - 6 - (h - r - 6) * (brisee ? hauts[i] : i / (n - 1))] : [x0 + (x1 - x0) * points[i][0], y0 - h * points[i][1]]);
    const Q = [[x0, y0], ...P]; let d = `M${x0} ${y0}`; Q.slice(1).forEach(([x, y], i) => { const [a, b] = Q[i], m = (x - a) * .5; d += brisee ? `L${x} ${y}` : `C${a + m} ${b} ${x - m} ${y} ${x} ${y}`; });
    for (const p of [reste, trait]) p.setAttribute('d', d); total = trait.getTotalLength(); L = P.map(([x]) => { let a = 0, b = total; for (let k = 0; k < 18; k++) { const c = (a + b) / 2; if (trait.getPointAtLength(c).x < x) a = c; else b = c; } return a; });
    gAxes.innerHTML = `<path d="M${x0} ${y0 + 6}V${po ? 4 : Math.min(y0 - 60, H * .5)}m-6 9 6-10 6 10M${x0 - 6} ${y0}H${W - 4}m-9-6 10 6-10 6"/><text x="${po ? W - 14 : W * .68}" y="${y0 - 8}" text-anchor="end">${axes[0]}</text><text x="${x0 + 9}" y="${po ? 18 : Math.min(y0 - 60, H * .5) + 14}">${axes[1]}</text>`;
    B.forEach((b, i) => { Object.assign(b.style, { left: P[i][0] + 'px', top: P[i][1] + 'px' }); b.style.setProperty('--r', r + 'px'); b.classList.toggle('adroite', po && i < n / 2); b.classList.toggle('agauche', po && i >= n / 2); });
    Object.assign(moi.style, { width: hm * 150 / 180 + 'px', height: hm + 'px' }); peindre();
  }
  function peindre() {
    if (!E || !P.length) return; const s = pos * total, a = trait.getPointAtLength(s), m = Math.min(...P.map(p => Math.abs(p[0] - a.x))), q = u(1 - m / (r * 1.5)), leve = (r * .92) * q * q * (3 - 2 * q), va = Math.abs(cible - pos) * total > 1, i = va ? Math.floor(s / (hm * .11)) % 8 : hoche > 0 ? 9 : 8;
    moi.style.transform = `translate(${a.x - hm * 75 / 180}px,${a.y - leve - hm * .965}px)`; moi.style.backgroundPositionX = `${i / 9 * 100}%`;
    trait.style.strokeDasharray = `${Math.max(.1, Math.min(trace, E.faite) * total)} ${total * 2}`; boite.style.setProperty('--lx', a.x + 'px'); boite.style.setProperty('--ly', a.y + 'px');
  }
  return {
    placer,
    // faits : ce qui est réussi ; la : le point à jouer ; neuf : ce que l'on vient de réussir.
    montrer({ faits, la, permis, mots, neuf = -1 }) {
      placer(); const but = la < 0 ? n - 1 : la, depart = neuf >= 0 ? L[neuf] / total : vu ? pos : 0; E = { faite: L[but] / total }; cible = L[but] / total; pos = calme ? cible : depart; trace = vu || calme ? 1 : 0; vu = true; hoche = neuf >= 0 ? 1.6 : 0;
      B.forEach((b, i) => { b.className = `etape ${faits.includes(i) ? 'ok' : permis(i) ? 'libre' : 'ferme'}${i === la ? ' la' : ''}${i === neuf ? ' neuf' : ''}${la >= 0 && i === la + 1 ? ' loin' : ''}`; b.querySelector('i').textContent = mots(i); b.setAttribute('aria-label', `${noms[i]}, ${mots(i)}`); b.style.setProperty('--i', i); }); placer();
      tour.setAttribute('d', la < 0 ? '' : (([x, y], a = r * 1.34, b = r * 1.24) => `M${x - a * .5} ${y - b * .95}C${x + a * .6} ${y - b * 1.3} ${x + a * 1.2} ${y - b * .4} ${x + a * .98} ${y + b * .35}S${x - a * .3} ${y + b * 1.25} ${x - a * .88} ${y + b * .55}S${x - a * .75} ${y - b * 1.15} ${x + a * .28} ${y - b * 1.02}`)(P[la]));
    },
    image(dt) { if (!E) return; if (trace < 1) trace = Math.min(1, trace + dt / 1.1); else if (hoche > 0) hoche -= dt; else if (pos !== cible) { const v = Math.max(.16, Math.abs(cible - pos) * 1.1) * dt; pos = Math.abs(cible - pos) <= v ? cible : pos + Math.sign(cible - pos) * v; } else return; peindre(); },
    fin() { trace = 1; hoche = 0; pos = cible; peindre(); },
  };
}
