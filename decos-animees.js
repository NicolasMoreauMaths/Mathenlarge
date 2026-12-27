/* ═══════════════════════════════════════════════════════════════
   decos-animees.js — Mathenlarge
   Les décos animées de l'accueil (« Ma déco »).

   Chaque déco se compose :
   - d'un paysage derrière le haut de page (deco/fonds/<id>-jour.webp ou -nuit.webp) ;
   - d'objets animés dessinés sur un canevas fixe (deco/objets/*.webp) ;
   - d'une petite scène de nuit en haut du menu.
   Les images viennent de ressources libres : voir deco/LICENCES.md.
   Seules les images de la déco choisie sont téléchargées.

   Le reste de la page passe toujours devant. Sous le haut de page, au-dessus
   de la colonne de contenu, les objets deviennent presque transparents.
   ═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
    // Hasard propre aux décos : sauvegarde.js peut rendre Math.random reproductible
    let graine = (Date.now() ^ 0x5f3759df) >>> 0;
    const alea = () => { graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0; return graine / 4294967296; };
    const rnd = (a, b) => a + alea() * (b - a);
    const pick = a => a[Math.floor(alea() * a.length)];
    const TAU = Math.PI * 2;

    // ── Paysage et canevas ──
    // Le paysage (#sceneFond) est posé par index.html dès le début de la page : mlFond() choisit
    // l'image, mlCalerFond() la hauteur. Ici, on ne s'occupe que des objets animés.
    const bg = document.getElementById('sceneCanvas');
    const nav = document.getElementById('sidebar');
    const sb = document.createElement('canvas');
    sb.className = 'scene-side'; sb.setAttribute('aria-hidden', 'true');
    if (nav) nav.prepend(sb);
    const g = bg.getContext('2d'), s = sb.getContext('2d');
    let W = 0, H = 0, SW = 0, SH = 190, X0 = 0, dpr = 1;
    let calm = { x0: 0, x1: 0, heroBottom: 420 };

    // Taille réelle du canevas à l'écran : sur téléphone, elle ne change pas quand la barre d'adresse se cache
    const taille = () => ({ w: bg.clientWidth || innerWidth, h: bg.clientHeight || innerHeight });
    function resize() {
        ({ w: W, h: H } = taille());
        dpr = Math.min(W < 700 ? 1.5 : 2, window.devicePixelRatio || 1);
        bg.width = W * dpr; bg.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
        SW = nav ? nav.clientWidth : 0;
        sb.width = SW * dpr; sb.height = SH * dpr; s.setTransform(dpr, 0, 0, dpr, 0, 0);
        mesurer();
    }
    // Place du haut de page et de la colonne de contenu
    function mesurer() {
        const main = document.getElementById('main-content'), hero = document.querySelector('.hero');
        if (main) {
            const r = main.getBoundingClientRect(), cs = getComputedStyle(main);
            X0 = r.left;
            calm.x0 = r.left + parseFloat(cs.paddingLeft) - 10;
            calm.x1 = r.right - parseFloat(cs.paddingRight) + 10;
        }
        if (hero) calm.heroBottom = hero.offsetTop + hero.offsetHeight + (main ? main.offsetTop : 0);
    }

    // Opacité selon la position : plein effet autour du haut de page et dans les marges,
    // plus léger derrière le titre, presque rien derrière les chapitres.
    function zone(x, y) {
        const py = y + scrollY;
        if (x < calm.x0 || x > calm.x1) return 0.95;
        if (py < calm.heroBottom) return (py > 50 && x < calm.x0 + (calm.x1 - calm.x0) * 0.6) ? 0.45 : 1;
        return 0.1 + 0.9 * Math.max(0, 1 - (py - calm.heroBottom) / 120);
    }

    // ── Images ──
    const images = {};
    function img(chemin) {
        let i = images[chemin];
        if (!i) {
            i = images[chemin] = new Image();
            i.onload = () => { if (montree && !running()) dessinFixe(); };
            i.fetchPriority = 'high';            // petites images, à voir avant celles des affiches d'ateliers
            i.src = 'deco/' + chemin + '.webp';
        }
        return i;
    }
    const prete = i => i.complete && i.naturalWidth > 0;
    // Dessine un objet centré en (x, y), de hauteur h ; rot en radians ; sx = -1 pour le retourner
    function objet(c, nom, x, y, h, rot, sx, sy) {
        const i = img('objets/' + nom);
        if (!prete(i)) return;
        c.save(); c.translate(x, y);
        if (rot) c.rotate(rot);
        if (sx !== undefined) c.scale(sx, sy === undefined ? 1 : sy);
        c.drawImage(i, -h / 2, -h / 2, h, h); c.restore();
    }
    // Lueur colorée (images blanches de Kenney, teintées une seule fois)
    const teintes = {};
    function lueur(c, nom, coul, x, y, h, alpha) {
        const cle = nom + coul;
        if (!teintes[cle]) {
            const i = img('objets/' + nom);
            if (!prete(i)) return;
            const k = teintes[cle] = document.createElement('canvas');
            k.width = i.naturalWidth; k.height = i.naturalHeight;
            const z = k.getContext('2d');
            z.drawImage(i, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = coul; z.fillRect(0, 0, k.width, k.height);
        }
        const a = c.globalAlpha; c.globalAlpha = a * alpha;
        c.drawImage(teintes[cle], x - h / 2, y - h / 2, h, h); c.globalAlpha = a;
    }

    // ── Briques d'animation (chacune renvoie une fonction (t, dt, sombre)) ──
    const mob = () => W < 700;

    // Objets posés dans le décor, qui flottent doucement.
    // u : position entre le bord gauche (0) et le bord droit (1) de la page ; y : depuis le haut.
    function flotte(liste) {
        return (t) => {
            for (const o of liste) {
                if (mob() && !o.m) continue;
                const p = mob() ? o.m : o;
                const x = X0 + (W - X0) * p.u, y = p.y - scrollY + Math.sin(t * (o.v || 0.8) + o.u * 20) * (o.amp === undefined ? 6 : o.amp);
                const h = p.h || o.h;
                if (y < -h || y > H + h) continue;
                g.globalAlpha = o.a || 1;
                if (o.halo) lueur(g, 'halo', o.halo, x, y, h * 2.6, 0.5 + 0.2 * Math.sin(t * 2 + o.u * 9));
                objet(g, o.n, x, y, h, (o.r || 0) + Math.sin(t * (o.v || 0.8) * 0.8 + o.u * 7) * (o.bal === undefined ? 0.1 : o.bal), o.sx);
            }
        };
    }
    // Ce qui tombe (feuilles, flocons)
    function chute(noms, densite, h0, h1, v0, v1, vire) {
        const neuf = any => ({ n: pick(noms), x: rnd(X0, W), y: any ? rnd(-60, H) : -40, h: rnd(h0, h1), v: rnd(v0, v1), sw: rnd(14, 46), ph: rnd(0, TAU), vr: rnd(-0.9, 0.9), sp: rnd(0.9, 1.9) });
        const L = Array.from({ length: Math.max(6, Math.round((W - X0) / densite)) }, () => neuf(true));
        return (t, dt) => {
            for (const f of L) {
                f.y += f.v * dt; f.ph += dt;
                if (f.y > H + 40) Object.assign(f, neuf(false));
                const x = f.x + Math.sin(f.ph * 0.8) * f.sw;
                g.globalAlpha = zone(x, f.y) * 0.95;
                objet(g, f.n, x, f.y, f.h, f.ph * f.vr, vire ? 0.35 + 0.65 * Math.abs(Math.cos(f.ph * f.sp)) : 1);
            }
        };
    }
    // Ce qui monte (bulles, étincelles)
    function monte(densite, h0, h1, v0, v1, dessin) {
        const neuf = any => ({ x: rnd(X0, W), y: any ? rnd(0, H) : H + 20, h: rnd(h0, h1), v: rnd(v0, v1), ph: rnd(0, TAU), k: alea() });
        const L = Array.from({ length: Math.max(5, Math.round((W - X0) / densite)) }, () => neuf(true));
        return (t, dt, sombre) => {
            for (const b of L) {
                b.y -= b.v * dt; b.ph += dt * 2;
                if (b.y < -30) Object.assign(b, neuf(false));
                const x = b.x + Math.sin(b.ph) * 5;
                g.globalAlpha = zone(x, b.y) * 0.9;
                dessin(b, x, t, sombre);
            }
        };
    }
    // Ce qui traverse l'écran (poissons, chauves-souris, papillons…)
    // sens : direction dans laquelle regarde le dessin (-1 = vers la gauche)
    function traverse(especes, nb, y0, y1, bat) {
        const neuf = any => {
            const e = pick(especes), dir = alea() < 0.5 ? 1 : -1;
            return { e, dir, x: any ? rnd(X0, W) : (dir > 0 ? X0 - 50 : W + 50), y: rnd(y0, Math.min(y1, H * 0.9)), v: rnd(e.v * 0.8, e.v * 1.3), h: e.h * rnd(0.85, 1.15), ph: rnd(0, TAU) };
        };
        const L = Array.from({ length: mob() ? Math.ceil(nb / 2) : nb }, () => neuf(true));
        return (t, dt) => {
            for (const f of L) {
                f.x += f.dir * f.v * dt; f.ph += dt;
                if (f.x > W + 60 || f.x < X0 - 60) Object.assign(f, neuf(false));
                const y = f.y + Math.sin(f.ph * 1.4) * (f.e.amp || 8);
                g.globalAlpha = zone(f.x, y);
                const pli = bat ? 0.55 + 0.45 * Math.abs(Math.sin(f.ph * bat)) : 1;
                objet(g, f.e.n, f.x, y, f.h, f.dir * (f.e.r || 0) + Math.sin(f.ph * 2.2) * 0.07, f.e.battre === 'x' ? pli : f.dir * f.e.sens, f.e.battre === 'x' ? 1 : pli);
            }
        };
    }
    // Étoiles qui scintillent
    function scintille(densite, jour, nuit) {
        const L = Array.from({ length: Math.round((W - X0) * H / densite) }, () => ({ x: rnd(X0, W), y: rnd(0, H), h: rnd(9, 24), ph: rnd(0, TAU), sp: rnd(0.8, 2.4), k: Math.floor(rnd(0, 3)) }));
        return (t, dt, sombre) => {
            const C = sombre ? nuit : jour;
            for (const e of L) {
                const tw = 0.5 + 0.5 * Math.sin(t * e.sp + e.ph);
                g.globalAlpha = zone(e.x, e.y);
                lueur(g, 'eclat', C[e.k % C.length], e.x, e.y, e.h * (0.7 + 0.5 * tw), 0.25 + 0.75 * tw);
            }
        };
    }
    // Astre filant (comète) de temps en temps, en haut de page
    function filante(nom, h) {
        let c = null, attente = 1.5;
        return (t, dt) => {
            attente -= dt;
            if (!c && attente <= 0 && scrollY < 300) { c = { x: rnd(W * 0.6, W + 40), y: -40, vx: -rnd(260, 360), vy: rnd(120, 170), a: 0 }; attente = rnd(7, 13); }
            if (!c) return;
            c.a += dt; c.x += c.vx * dt; c.y += c.vy * dt;
            g.globalAlpha = Math.max(0, Math.min(1, 3 - c.a)) * zone(c.x, c.y);
            objet(g, nom, c.x, c.y, h, 0.32);
            if (c.a > 3) c = null;
        };
    }
    // Guirlande suspendue en haut de page
    function guirlande(ctx, a, b, y0, creux, n, t, sombre, taille, bijoux) {
        const pas = (b - a) / n, COL = ['red_circle', 'yellow_circle', 'green_circle', 'blue_circle', 'purple_circle'];
        const LU = ['#ff5a6e', '#ffd23f', '#4be08a', '#5aa9ff', '#b58aff'];
        ctx.globalAlpha = 1; ctx.strokeStyle = sombre ? '#4f7d63' : '#2f6b4a'; ctx.lineWidth = 2.4;
        for (let k = 0; k < n; k++) {
            const x0 = a + k * pas;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + pas / 2, y0 + creux * 2, x0 + pas, y0); ctx.stroke();
        }
        for (let k = 0; k < n; k++) for (let j = 1; j <= 4; j++) {
            const u = (j - 0.5) / 4, x = a + (k + u) * pas, y = y0 + creux * 4 * u * (1 - u) + taille * 0.42, i = (k * 4 + j) % 5;
            ctx.globalAlpha = 1;
            lueur(ctx, 'halo', LU[i], x, y, taille * 3.4, 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.2 + (k * 4 + j) * 1.7)));
            objet(ctx, COL[i], x, y, taille);
        }
        if (bijoux) for (let k = 1; k < n; k++) {
            const x = a + k * pas, ang = Math.sin(t * 1.3 + k * 2) * 0.13, h = 38, q = bijoux[k % bijoux.length];
            ctx.save(); ctx.globalAlpha = 1; ctx.translate(x, y0); ctx.rotate(ang);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
            objet(ctx, q, 0, 12 + h / 2 - 2, h); ctx.restore();
        }
    }

    // ── Menu : une fenêtre sur le paysage de nuit ──
    // liste : { n, x (de 0 à 1), y, h, … } ; dec : décalage dans l'image de fond
    function menu(id, dec, liste, plus) {
        return (t, dt) => {
            s.clearRect(0, 0, SW, SH);
            if (!SW) return;
            const i = img('fonds/' + id + '-nuit');
            if (prete(i)) {
                const lw = i.naturalHeight * SW / SH;
                s.globalAlpha = 0.85; s.drawImage(i, Math.min(dec, i.naturalWidth - lw), 0, lw, i.naturalHeight, 0, 0, SW, SH);
            }
            for (const o of liste) {
                s.globalAlpha = o.a || 1;
                const x = o.vx ? ((o.x * SW + t * o.vx) % (SW + 60) + SW + 60) % (SW + 60) - 30 : o.x * SW;
                const y = o.y + Math.sin(t * (o.v || 0.9) + o.x * 11) * (o.amp === undefined ? 4 : o.amp);
                if (o.halo) lueur(s, 'halo', o.halo, x, y, o.h * 2.8, 0.55);
                objet(s, o.n, x, y, o.h, (o.r || 0) + Math.sin(t * 0.9 + o.x * 5) * (o.bal === undefined ? 0.08 : o.bal), o.sx);
            }
            if (plus) plus(t, dt);
            s.globalAlpha = 1;
        };
    }
    function menuEtoiles(col) {
        const L = Array.from({ length: 16 }, () => ({ x: alea(), y: rnd(6, 120), h: rnd(6, 14), ph: rnd(0, TAU), sp: rnd(1, 3) }));
        return t => { for (const e of L) { s.globalAlpha = 1; lueur(s, 'eclat', col, e.x * SW, e.y, e.h, 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * e.sp + e.ph))); } };
    }

    // ═════════ SCÈNES ═════════
    const SCENES = {
        noel() {
            const neige = chute(['snowflake'], 62, 10, 22, 22, 46);
            const grains = Array.from({ length: Math.round((W - X0) / 14) }, () => ({ x: rnd(X0, W), y: rnd(0, H), h: rnd(8, 20), v: rnd(26, 60), ph: rnd(0, TAU) }));
            const pose = flotte([
                { n: 'snowman', u: 0.685, y: 312, h: 78, amp: 0, bal: 0.03, m: { u: 0.9, y: 112, h: 50 } },
                { n: 'deer', u: 0.965, y: 316, h: 74, amp: 0, bal: 0.02 }
            ]);
            const nm = Array.from({ length: 22 }, () => ({ x: alea(), y: rnd(0, SH), h: rnd(5, 13), v: rnd(10, 24), ph: rnd(0, TAU) }));
            return {
                page(t, dt, sombre) {
                    pose(t);
                    for (const f of grains) {
                        f.y += f.v * dt; f.ph += dt; if (f.y > H + 10) { f.y = -10; f.x = rnd(X0, W); }
                        const x = f.x + Math.sin(f.ph) * 10; g.globalAlpha = zone(x, f.y);
                        lueur(g, 'halo', sombre ? '#ffffff' : (f.y + scrollY < calm.heroBottom ? '#ffffff' : '#b9d6f2'), x, f.y, f.h, 0.95);
                    }
                    neige(t, dt);
                    if (scrollY < 120) guirlande(g, X0 - 20, W + 20, (mob() ? 60 : -6) - scrollY, 17, mob() ? 3 : 6, t, sombre, 15, mob() ? null : ['bell', 'canne', 'wrapped_gift', 'star']);
                },
                menu: menu('noel', 900, [{ n: 'crescent_moon', x: 0.86, y: 52, h: 34, halo: '#ffe9a8' }], (t, dt) => {
                    for (const f of nm) { f.y += f.v * dt; f.ph += dt; if (f.y > SH) f.y = -6; s.globalAlpha = 1; lueur(s, 'halo', '#ffffff', f.x * SW + Math.sin(f.ph) * 6, f.y, f.h, 0.9); }
                    guirlande(s, -10, SW + 10, -5, 9, 3, t, true, 10);
                })
            };
        },
        foret() {
            const feuilles = chute(['feuille_verte', 'feuille_claire', 'feuille_orange', 'feuille_rouge', 'maple_leaf'], 62, 18, 32, 24, 46, true);
            const pap = traverse([{ n: 'butterfly', v: 34, h: 30, sens: 1, amp: 26, battre: 'x' }], 3, 60, 420, 7);
            const luc = monte(70, 12, 26, 4, 14, (b, x, t) => lueur(g, 'halo', '#e9ff8a', x, b.y, b.h, Math.max(0, Math.sin(b.ph + b.k * 9)) ** 2));
            const pose = flotte([
                { n: 'owl', u: 0.685, y: 250, h: 54, amp: 3, bal: 0.04, m: { u: 0.9, y: 112, h: 44 } },
                { n: 'mushroom', u: 0.675, y: 338, h: 40, amp: 0, bal: 0.03 },
                { n: 'hedgehog', u: 0.965, y: 334, h: 52, amp: 0, bal: 0.03, sx: 1 }
            ]);
            const ml = Array.from({ length: 12 }, () => ({ x: alea(), y: rnd(30, 170), ph: rnd(0, TAU) }));
            return {
                page(t, dt, sombre) { pose(t); feuilles(t, dt); if (sombre) luc(t, dt); else pap(t, dt); },
                menu: menu('foret', 300, [{ n: 'full_moon', x: 0.86, y: 44, h: 32, halo: '#ffe9a8', bal: 0 }], (t) => {
                    for (const f of ml) { s.globalAlpha = 1; lueur(s, 'halo', '#e9ff8a', f.x * SW + Math.sin(t * 0.6 + f.ph) * 12, f.y + Math.cos(t * 0.5 + f.ph) * 8, 20, Math.max(0, Math.sin(t * 1.4 + f.ph)) ** 2); }
                })
            };
        },
        ocean() {
            const poissons = traverse([
                { n: 'tropical_fish', v: 34, h: 44, sens: -1 }, { n: 'fish', v: 42, h: 36, sens: -1 },
                { n: 'blowfish', v: 22, h: 40, sens: -1 }, { n: 'turtle', v: 18, h: 48, sens: -1 }
            ], 6, 50, 700);
            const bulles = monte(48, 8, 26, 20, 48, (b, x) => objet(g, 'bulle', x, b.y, b.h));
            const pose = flotte([
                { n: 'jellyfish', u: 0.685, y: 250, h: 58, amp: 12, m: { u: 0.9, y: 112, h: 44 } },
                { n: 'dolphin', u: 0.955, y: 76, h: 72, amp: 10, bal: 0.14 },
                { n: 'octopus', u: 0.965, y: 352, h: 56, amp: 5 }
            ]);
            const mb = Array.from({ length: 9 }, () => ({ x: alea(), y: rnd(0, SH), h: rnd(6, 15), v: rnd(12, 28), ph: rnd(0, TAU) }));
            return {
                page(t, dt) { pose(t); poissons(t, dt); bulles(t, dt); },
                menu: menu('ocean', 1050, [
                    { n: 'tropical_fish', x: 0.2, y: 60, h: 28, vx: -14 }, { n: 'fish', x: 0.8, y: 108, h: 22, vx: 18, sx: -1 }
                ], (t, dt) => { for (const b of mb) { b.y -= b.v * dt; if (b.y < -10) b.y = SH; s.globalAlpha = 0.9; objet(s, 'bulle', b.x * SW + Math.sin(t * 2 + b.ph) * 4, b.y, b.h); } })
            };
        },
        geometrie() {
            const pose = flotte([
                { n: 'dodecaedre', u: 0.675, y: 262, h: 74, amp: 9, bal: 0.35, v: 0.6, m: { u: 0.88, y: 112, h: 46 } },
                { n: 'cube', u: 0.965, y: 64, h: 62, amp: 8, bal: 0.3, v: 0.7 },
                { n: 'icosaedre', u: 0.965, y: 332, h: 66, amp: 9, bal: 0.4, v: 0.5 },
                { n: 'tetraedre', u: 0.56, y: 48, h: 46, amp: 6, bal: 0.4, v: 0.8 },
                { n: 'octaedre', u: 0.735, y: 366, h: 46, amp: 7, bal: 0.4, v: 0.75 },
                { n: 'triangular_ruler', u: 0.665, y: 48, h: 58, amp: 5, bal: 0.2, v: 0.5 },
                { n: 'straight_ruler', u: 0.6, y: 350, h: 58, amp: 5, bal: 0.25, v: 0.55 }
            ]);
            const pluie = monte(210, 20, 34, 9, 18, (b, x, t) => objet(g, ['cube', 'tetraedre', 'octaedre', 'icosaedre', 'dodecaedre'][Math.floor(b.k * 5)], x, b.y, b.h, Math.sin(b.ph * 0.4) * 0.6));
            return {
                page(t, dt) { pluie(t, dt); pose(t); },
                menu: menu('geometrie', 0, [
                    { n: 'icosaedre', x: 0.85, y: 44, h: 42, bal: 0.4 }, { n: 'cube', x: 0.13, y: 46, h: 34, bal: 0.35 },
                    { n: 'octaedre', x: 0.1, y: 130, h: 26, bal: 0.4 }, { n: 'dodecaedre', x: 0.9, y: 128, h: 32, bal: 0.4 }
                ])
            };
        },
        etoiles() {
            const ciel = scintille(17000, ['#7a6bd8', '#e0a92e', '#5b8ae0'], ['#ffffff', '#ffe9a8', '#bcd4ff']);
            const com = filante('comet', 54);
            const pose = flotte([
                { n: 'crescent_moon', u: 0.675, y: 50, h: 64, amp: 4, halo: '#ffe08a', m: { u: 0.88, y: 112, h: 48 } },
                { n: 'telescope', u: 0.675, y: 312, h: 74, amp: 0, bal: 0.03 },
                { n: 'ringed_planet', u: 0.96, y: 74, h: 56, amp: 6 },
                { n: 'star', u: 0.965, y: 330, h: 34, amp: 6, bal: 0.25 },
                { n: 'star', u: 0.585, y: 44, h: 26, amp: 5, bal: 0.25 }
            ]);
            return {
                page(t, dt, sombre) { ciel(t, dt, sombre); pose(t); com(t, dt); },
                menu: menu('etoiles', 120, [{ n: 'crescent_moon', x: 0.85, y: 46, h: 38, halo: '#ffe08a' }], menuEtoiles('#ffffff'))
            };
        },
        pyramides() {
            const sable = Array.from({ length: Math.round((W - X0) / 20) }, () => ({ x: rnd(X0, W), y: rnd(0, H), h: rnd(6, 13), v: rnd(24, 70), ph: rnd(0, TAU) }));
            const pose = flotte([
                { n: 'sun', u: 0.675, y: 50, h: 66, amp: 2, bal: 0.35, v: 0.4, halo: '#ffc93c', m: { u: 0.88, y: 112, h: 50 } },
                { n: 'camel', u: 0.68, y: 312, h: 84, amp: 0, bal: 0.025 },
                { n: 'amphora', u: 0.965, y: 334, h: 50, amp: 0, bal: 0.03 }
            ]);
            return {
                page(t, dt, sombre) {
                    pose(t);
                    for (const p of sable) {
                        p.x += p.v * dt; p.ph += dt; if (p.x > W + 5) { p.x = X0 - 5; p.y = rnd(0, H); }
                        const y = p.y + Math.sin(p.ph * 1.5) * 8; g.globalAlpha = zone(p.x, y);
                        lueur(g, 'halo', sombre ? '#ffd98a' : '#d99a2b', p.x, y, p.h, 0.7);
                    }
                },
                menu: menu('pyramides', 1090, [{ n: 'full_moon', x: 0.15, y: 46, h: 32, halo: '#ffd98a', bal: 0 }], menuEtoiles('#ffe9c0'))
            };
        },
        galaxie() {
            const ciel = scintille(20000, ['#9b59d6', '#d58a2e', '#6b7fe0'], ['#ffffff', '#ffd9a0', '#d9b8ff']);
            const pose = flotte([
                { n: 'ringed_planet', u: 0.675, y: 50, h: 66, amp: 4, m: { u: 0.88, y: 112, h: 48 } },
                { n: 'rocket', u: 0.68, y: 330, h: 74, amp: 12, bal: 0.12 },
                { n: 'satellite', u: 0.965, y: 340, h: 52, amp: 7, bal: 0.25 },
                { n: 'flying_saucer', u: 0.955, y: 66, h: 56, amp: 9 }
            ]);
            return {
                page(t, dt, sombre) { ciel(t, dt, sombre); pose(t); },
                menu: menu('galaxie', 1000, [{ n: 'rocket', x: 0.12, y: 54, h: 34, amp: 7 }], menuEtoiles('#ffffff'))
            };
        },
        legende() {
            const or = monte(30, 10, 26, 18, 46, (b, x, t, sombre) => lueur(g, b.k < 0.5 ? 'eclat' : 'halo', sombre ? '#ffe28a' : '#eea40c', x, b.y, b.h, 0.35 + 0.65 * Math.abs(Math.sin(b.ph * 1.6))));
            const pose = flotte([
                { n: 'crown', u: 0.675, y: 52, h: 66, amp: 3, halo: '#ffc93c', m: { u: 0.88, y: 112, h: 52 } },
                { n: 'trophy', u: 0.68, y: 316, h: 76, amp: 4, bal: 0.04, halo: '#ffd86b' },
                { n: 'gem_stone', u: 0.96, y: 70, h: 52, amp: 8, halo: '#8fdcff' },
                { n: 'glowing_star', u: 0.965, y: 340, h: 54, amp: 7, halo: '#ffd86b' },
                { n: 'coin', u: 0.585, y: 44, h: 30, amp: 6, bal: 0.3 }
            ]);
            return {
                page(t, dt, sombre) { pose(t); or(t, dt, sombre); },
                menu: menu('legende', 760, [{ n: 'crown', x: 0.86, y: 46, h: 40, halo: '#ffc93c' }, { n: 'gem_stone', x: 0.12, y: 52, h: 26 }], menuEtoiles('#ffe28a'))
            };
        },
        halloween() {
            const vol = traverse([{ n: 'bat', v: 80, h: 46, sens: 1, amp: 18 }], 5, 30, 420, 6);
            const pose = flotte([
                { n: 'full_moon', u: 0.675, y: 50, h: 64, amp: 2, bal: 0, halo: '#ffb347', m: { u: 0.88, y: 112, h: 48 } },
                { n: 'jack_o_lantern', u: 0.68, y: 312, h: 74, amp: 0, bal: 0.05, halo: '#ff9a2e' },
                { n: 'jack_o_lantern', u: 0.965, y: 334, h: 50, amp: 0, bal: 0.06, halo: '#ff9a2e' },
                { n: 'ghost', u: 0.96, y: 200, h: 62, amp: 14, v: 1.1 },
                { n: 'black_cat', u: 0.615, y: 330, h: 50, amp: 0, bal: 0.02 },
                { n: 'spider_web', u: 0.975, y: 34, h: 96, amp: 0, bal: 0, a: 0.75 }
            ]);
            return {
                page(t, dt, sombre) {
                    pose(t); vol(t, dt);
                    if (scrollY < 200 && !mob()) {      // l'araignée monte et descend au bout de son fil
                        const x = X0 + (W - X0) * 0.585, y = 34 + (Math.sin(t * 0.7) + 1) * 26 - scrollY;
                        g.globalAlpha = 0.7; g.strokeStyle = sombre ? '#d9ccea' : '#5d4a70'; g.lineWidth = 1.2;
                        g.beginPath(); g.moveTo(x, -scrollY); g.lineTo(x, y); g.stroke();
                        g.globalAlpha = 1; objet(g, 'spider', x, y + 10, 34, Math.sin(t * 2) * 0.1);
                    }
                },
                menu: menu('halloween', 900, [
                    { n: 'full_moon', x: 0.85, y: 46, h: 40, halo: '#ffb347', bal: 0 }, { n: 'bat', x: 0.1, y: 40, h: 28, vx: 22, amp: 8 },
                    { n: 'jack_o_lantern', x: 0.12, y: 158, h: 32, amp: 0, halo: '#ff9a2e' }
                ])
            };
        }
    };

    // ── Boucle (30 images/s au plus, pause si onglet caché ou animations coupées) ──
    const ANIM_KEY = 'mathenlarge_anim';
    let animOn = true;
    try { animOn = localStorage.getItem(ANIM_KEY) !== 'off'; } catch (e) {}
    let scene = null, cur, last = 0, t = 0, raf = 0;
    let attente = null;
    let montree = false;                         // vrai quand les images de la scène sont prêtes
    // Sur téléphone, le menu est rangé hors de l'écran : inutile de l'animer tant qu'il est fermé
    const menuVisible = () => innerWidth > 768 || !nav || nav.classList.contains('open');
    function running() { return montree && animOn && !reduce && !document.hidden; }
    function dessinFixe() { scene.page(t || 3, 0); scene.menu(t || 3, 0); }
    // Téléphone, plus bas que le haut de page : tout est presque transparent, 15 images/s suffisent
    const discret = () => mob() && scrollY > calm.heroBottom + 120;
    function loop(now) {
        raf = 0;
        if (!running()) return;
        raf = requestAnimationFrame(loop);
        if (now - last < (discret() ? 64 : 33)) return;
        const dt = Math.min(0.1, (now - last) / 1000 || 0.033); last = now; t += dt;
        scene.page(t, dt);
        if (menuVisible()) scene.menu(t, dt);
    }
    function kick() {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (!montree) return;
        if (running()) { last = performance.now(); raf = requestAnimationFrame(loop); }
        else dessinFixe();                   // image fixe
    }
    window.mlScene = function (id, force) {
        // Pendant la lecture de la page, on note la scène ; elle est montée juste après, en une seule mesure
        if (document.readyState === 'loading') {
            if (!attente) document.addEventListener('DOMContentLoaded', () => window.mlScene(attente.id));
            attente = { id };
            if (window.mlFond) window.mlFond(SCENES[id] ? id : null);
            return;
        }
        if (id === cur && !force) return;
        cur = id; montree = false; kick();
        if (window.mlFond) window.mlFond(SCENES[id] ? id : null);
        bg.style.display = sb.style.display = SCENES[id] ? '' : 'none';
        scene = null;
        if (!SCENES[id]) return;
        resize();
        const sc = SCENES[id]();
        const nouvelle = scene = {
            page(t, dt) { g.clearRect(0, 0, W, H); sc.page(t, dt, isDark()); g.globalAlpha = 1; },
            menu: sc.menu
        };
        // Premier dessin, invisible : il fait demander toutes les images de la scène. On montre la scène
        // quand elles sont prêtes, d'un coup et en fondu, plutôt que de voir les objets surgir un à un.
        const montrer = () => {
            if (scene !== nouvelle || montree) return;
            montree = true; kick();
            if (!running()) dessinFixe();
            bg.classList.add('prete');
        };
        nouvelle.page(t || 3, 0);
        if (menuVisible()) nouvelle.menu(t || 3, 0);
        const enCours = Object.values(images).filter(i => !prete(i));
        if (!enCours.length) return montrer();
        bg.classList.remove('prete');
        Promise.all(enCours.map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(montrer);
        setTimeout(montrer, 5000);               // connexion très lente : on montre ce qui est arrivé
    };
    window.mlSceneAnim = function (on) {
        if (on === undefined) return animOn;
        animOn = !!on;
        try { localStorage.setItem(ANIM_KEY, animOn ? 'on' : 'off'); } catch (e) {}
        kick();
        return animOn;
    };
    window.mlSceneAnimAvailable = !reduce;
    document.addEventListener('visibilitychange', kick);
    // La scène n'est refaite que si la place a vraiment changé (fenêtre redimensionnée, téléphone tourné) :
    // la barre d'adresse du téléphone, elle aussi, déclenche « resize » à chaque défilement.
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
        if (!cur || !SCENES[cur]) return;
        const v = taille(), x = X0, sw = SW;
        mesurer();
        if (v.w !== W || v.h !== H || x !== X0 || sw !== (nav ? nav.clientWidth : 0)) window.mlScene(cur, true);
        else if (montree && !running()) dessinFixe();
    }, 250); });
    // le haut de page change de hauteur (police, classe choisie…) : les objets s'adaptent sans repartir de zéro
    const haut = document.querySelector('.hero');
    if (haut && window.ResizeObserver) new ResizeObserver(() => { mesurer(); if (montree && !running()) dessinFixe(); }).observe(haut);
    // le haut de page défile : on redessine l'image fixe au défilement
    addEventListener('scroll', () => { if (montree && !running()) dessinFixe(); }, { passive: true });
    // changement clair / sombre : le paysage change, les objets prennent leurs couleurs au dessin suivant
    new MutationObserver(() => {
        if (!cur || !SCENES[cur]) return;
        if (window.mlFond) window.mlFond(cur);
        if (montree && !running()) dessinFixe();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
