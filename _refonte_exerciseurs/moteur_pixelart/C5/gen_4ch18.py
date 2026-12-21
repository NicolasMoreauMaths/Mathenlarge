from p10 import *
FN = '4eme_ch18_exerciseur2.html'
GRID, tuiles = tuiles_p10(FN)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [x['v'] for x in t['faux']])
data = {'nom': 'un alien', 'palette': PALETTE, 'GRID': GRID, 'tuiles': tuiles, 'rappel': RAPPEL,
        'mots': {'case': 'géode', 'verbe': 'Colorie'}}
skin = skin_css(
    {'bg': '#eef0fb', 'card': '#ffffff', 'card2': '#eef0fa', 'ink': '#1d1f3a', 'ink2': '#5b5f86', 'line': '#d3d7f0',
     'acc': '#6741d9', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#2b2350', 'frame-line': '#4c3f8a', 'font': "'Exo 2',sans-serif", 'font-t': "'Cinzel','Exo 2',serif", 'gap-px': '1px'},
    {'bg': '#0f0e1c', 'card': '#191830', 'card2': '#22203d', 'ink': '#eceaff', 'ink2': '#a9a5d0', 'line': '#34315a',
     'acc': '#b197fc', 'acc-ink': '#1a0f3a', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#0a0916', 'frame-line': '#3d3470'},
    # habillage « collection de cristaux » : vitrine de minéralogie, pixels = cristaux facettés
    "body{background-image:radial-gradient(circle at 15% 10%,rgba(103,65,217,.12),transparent 40%),radial-gradient(circle at 90% 80%,rgba(74,176,224,.14),transparent 45%)}"
    ".pxb-wrap{border-radius:14px;padding:16px;background:radial-gradient(circle at 30% 20%,#3a2f6e,var(--frame) 70%);box-shadow:0 12px 34px rgba(40,20,110,.35),inset 0 0 0 2px var(--frame-line),inset 0 0 24px rgba(177,151,252,.25)}"
    ".px-cristal .pxc{clip-path:polygon(22% 0,78% 0,100% 22%,100% 78%,78% 100%,22% 100%,0 78%,0 22%)}"
    ".px-cristal .pxc::after{content:'';position:absolute;inset:0;pointer-events:none;background:conic-gradient(from 45deg at 50% 50%,rgba(255,255,255,.38),rgba(0,0,0,.10) 25%,rgba(255,255,255,.12) 50%,rgba(0,0,0,.24) 75%,rgba(255,255,255,.38))}"
    ".px-cristal .pxc[data-c='0']::after{opacity:.45}"
    ".px-cristal .pxt .num{color:#fff;text-shadow:0 0 3px #000}"
    ".px-head h1{letter-spacing:.04em;background:linear-gradient(90deg,var(--acc),#4ab0e0);-webkit-background-clip:text;background-clip:text;color:transparent}")
build(FN, fonts='family=Cinzel:wght@700&family=Exo+2:wght@400;600;700;800', skin=skin, body_cls='px-cristal',
      kick='Cabinet de minéralogie · 4e · Puissances de 10',
      h1='La vitrine des cristaux',
      sub='Multiplie par la puissance de 10, repère le motif de ton résultat et fais pousser chaque géode cristal par cristal. Quelle créature se forme dans la vitrine ?',
      data=data)
finish(FN)
print('ok', FN)
