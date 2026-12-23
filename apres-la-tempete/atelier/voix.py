#!/usr/bin/env python3
"""Enregistre les répliques du jeu : sons/voix.mp3 (tout à la suite) et src/voix.json (où commence chaque phrase).

    python3 atelier/voix.py <dossier du modèle Supertonic 3> [<dossier du modèle Whisper>]

La voix est synthétique (Supertonic 3, licence OpenRAIL-M) et tourne ici, sans rien envoyer. Pour chaque phrase, on
enregistre plusieurs prises ; si Whisper est donné, on garde celle qu'il comprend le mieux. Ce qui se dit vient de
« parles », dans src/textes.ts : après un changement de texte, relancer ce script. L'effet talkie est fait par le jeu.
Bibliothèques : numpy, onnxruntime, ffmpeg, et faster-whisper pour la vérification.
"""
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata

import numpy as np
import onnxruntime as ort

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELE, OREILLE = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
HZ, BLOC, PRISES, PAS, BLANC = 44100, 3072, 4, 16, .35
# Qui parle : numéro de la voix (0 à 4 : femmes, 5 à 9 : hommes), débit
QUI = {'Technicien': (6, 1.08), 'Haut-parleur du port': (2, 1.06), 'Chalutier': (9, 1.1)}
# Ce qui s'écrit d'une façon et se dit d'une autre
DIT = {'talkie': 'tolki', 'Thalès': 'Talèsse', 'Salut': 'Salu'}


def oral(texte):
    for a, b in DIT.items():
        texte = texte.replace(a, b)
    return texte



LISTE = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ parles }} from {json.dumps(os.path.join(ICI, 'src/textes.ts'))}; console.log(JSON.stringify(parles))"], check=True, capture_output=True, text=True).stdout)
regl = ort.SessionOptions()
regl.intra_op_num_threads = os.cpu_count()
S = {n: ort.InferenceSession(f'{MODELE}/{n}.onnx', regl) for n in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')}
lettres = np.fromfile(f'{MODELE}/unicode_indexer.bin', '<i4')
timbres = np.frombuffer(open(f'{MODELE}/voice.bin', 'rb').read()[48:], '<f4')
TIMBRE, RYTHME = timbres[:128000].reshape(10, 50, 256), timbres[128000:].reshape(10, 8, 16)


def dire(texte, voix, debit, prise):
    t = unicodedata.normalize('NFKD', oral(texte)).replace('’', "'").replace('…', '...')
    t = '<fr>' + re.sub(r'\s+([,.!?;:])', r'\1', t) + '</fr>'
    ids = np.array([[lettres[ord(c)] for c in t]], dtype=np.int64)
    if (ids < 0).any():
        raise SystemExit(f'signe inconnu dans : {texte}')
    m = np.ones((1, 1, ids.shape[1]), np.float32)
    d = S['duration_predictor'].run(None, {'text_ids': ids, 'style_dp': RYTHME[voix:voix + 1], 'text_mask': m})[0][0] / debit
    e = S['text_encoder'].run(None, {'text_ids': ids, 'style_ttl': TIMBRE[voix:voix + 1], 'text_mask': m})[0]
    n = int(np.ceil(d * HZ / BLOC))
    x = np.random.default_rng(prise).standard_normal((1, 144, n)).astype(np.float32)
    for k in range(PAS):
        x = S['vector_estimator'].run(None, {'noisy_latent': x, 'text_emb': e, 'style_ttl': TIMBRE[voix:voix + 1], 'text_mask': m, 'latent_mask': np.ones((1, 1, n), np.float32), 'current_step': np.float32([k]), 'total_step': np.float32([PAS])})[0]
    w = S['vocoder'].run(None, {'latent': x})[0][0][:int(d * HZ)]
    fort = np.flatnonzero(np.abs(w) > .012)
    w = w[max(0, fort[0] - 900):fort[-1] + 2600].copy()
    w[-1200:] *= np.linspace(1, 0, 1200)
    return w * min(.09 / np.sqrt((w[np.abs(w) > .012] ** 2).mean()), .95 / np.abs(w).max())


mots = lambda t: re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode()).split()
if OREILLE:
    from faster_whisper import WhisperModel
    ecoute = WhisperModel(OREILLE, device='cpu', compute_type='int8', cpu_threads=os.cpu_count())


def compris(w, texte):
    q = np.interp(np.arange(0, len(w), HZ / 16000), np.arange(len(w)), np.convolve(w, np.ones(3) / 3, 'same')).astype(np.float32)
    # Une phrase peut être comprise en entier avec un mot mal dit (« salute ») : le mot le plus douteux compte aussi
    L = [x for q in ecoute.transcribe(np.r_[q, np.zeros(8000, np.float32)], language='fr', beam_size=2, temperature=0, word_timestamps=True)[0] for x in q.words]
    s = ''.join(x.word for x in L).strip()
    return difflib.SequenceMatcher(None, mots(texte), mots(s.replace('maître', 'mètre'))).ratio(), min((x.probability for x in L), default=0), s


son, table, t = [], {}, 0
for qui, texte in LISTE:
    # Une phrase déjà enregistrée n'est pas refaite
    dit = [oral(texte), *QUI[qui], PAS]
    garde = f"{ICI}/.tmp/voix/{hashlib.sha1(json.dumps(dit).encode()).hexdigest()[:16]}.npz"
    prises = []
    if os.path.exists(garde):
        g = np.load(garde)
        prises = [(float(g['note']), 0, g['w'], str(g['entendu']))]
    for p in [] if prises else range(PRISES if OREILLE else 1):
        w = dire(texte, *QUI[qui], p)
        note, doute, entendu = compris(w, texte) if OREILLE else (0, 0, '')
        prises.append((note, doute, w, entendu))
    note, _, w, entendu = max(prises, key=lambda q: q[:2])
    print(f'{note:.2f} {len(w) / HZ:5.1f} s  {texte}' + ('' if note == 1 else f'\n               entendu : {entendu}'), flush=True)
    os.makedirs(os.path.dirname(garde), exist_ok=True)
    np.savez(garde, note=note, w=w.astype(np.float32), entendu=entendu)
    table[texte] = [round(t, 3), round(len(w) / HZ, 3)]
    son += [w, np.zeros(int(BLANC * HZ))]
    t += len(w) / HZ + BLANC
brut = (np.concatenate(son).clip(-1, 1) * 32767).astype('<i2').tobytes()
os.makedirs(f'{ICI}/sons', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '48k', f'{ICI}/sons/voix.mp3'], input=brut, check=True)
json.dump(table, open(f'{ICI}/src/voix.json', 'w'), ensure_ascii=False, indent=1)
print(f'{t:.0f} s, {os.path.getsize(ICI + "/sons/voix.mp3") // 1024} Ko')
