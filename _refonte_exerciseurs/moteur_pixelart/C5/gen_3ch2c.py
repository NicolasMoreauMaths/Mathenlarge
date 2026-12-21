from p10 import *
FN = '3eme_ch2_exerciseur3.html'
GRID, tuiles = tuiles_p10(FN)
data = {'nom': 'un alien', 'palette': PALETTE, 'GRID': GRID, 'tuiles': tuiles, 'rappel': RAPPEL,
        'mots': {'case': 'boulette', 'verbe': 'Modèle'}}
skin = skin_css(
    {'bg': '#fff7e8', 'card': '#ffffff', 'card2': '#fff0d6', 'ink': '#3a2a10', 'ink2': '#806a45', 'line': '#f0dcb4',
     'acc': '#e8590c', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#9bd3c7', 'frame-line': '#6fb7a8', 'font': "'Baloo 2',sans-serif", 'font-t': "'Baloo 2',sans-serif", 'gap-px': '2px'},
    {'bg': '#1b1712', 'card': '#262019', 'card2': '#30281f', 'ink': '#fbefdc', 'ink2': '#cdb796', 'line': '#4a3d2c',
     'acc': '#ffa94d', 'acc-ink': '#2b1400', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#2d5f56', 'frame-line': '#1f4640'},
    # habillage « atelier pâte à modeler » : planche à modeler, pixels = boulettes de pâte écrasées
    "body{background-image:radial-gradient(circle at 8% 20%,rgba(232,89,12,.10) 0 30px,transparent 31px),radial-gradient(circle at 92% 70%,rgba(64,192,87,.10) 0 40px,transparent 41px),radial-gradient(circle at 70% 8%,rgba(74,176,224,.10) 0 22px,transparent 23px)}"
    ".pxb-wrap{border-radius:28px;padding:16px;box-shadow:0 12px 0 var(--frame-line),0 18px 30px rgba(0,0,0,.18)}"
    ".pxb{gap:5px}"
    ".px-pate .pxc{border-radius:38% 44% 40% 46%;box-shadow:inset -2px -3px 4px rgba(0,0,0,.22),inset 2px 2px 3px rgba(255,255,255,.35),0 1px 1px rgba(0,0,0,.15)}"
    ".px-pate .pxc::after{content:'';position:absolute;inset:22%;border-radius:50%;pointer-events:none;background:repeating-radial-gradient(circle at 50% 60%,rgba(0,0,0,.07) 0 1px,transparent 1px 3px)}"
    ".px-pate .pxt .num{color:rgba(0,0,0,.55)}"
    ".px-head h1{font-weight:800;color:var(--acc);text-shadow:0 3px 0 color-mix(in srgb,var(--acc) 30%,transparent)}"
    ".pxbtn,.pxcard,.tool{border-radius:16px}")
build(FN, fonts='family=Baloo+2:wght@400;600;700;800', skin=skin, body_cls='px-pate',
      kick='Atelier pâte à modeler · 3e · Puissances de 10',
      h1='La planche à modeler',
      sub='Calcule chaque produit par une puissance de 10, repère le motif de ton résultat et modèle chaque boulette de pâte. Quel personnage prend forme sur la planche ?',
      data=data)
finish(FN)
print('ok', FN)
