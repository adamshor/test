"""Cuts the file from the recorder page into clips and packs them for the game.

Needs numpy, and ffmpeg on the PATH. Then:
  node hebrew.js > hebrew.json
  python build_he.py hebrew.json hebrew-voice.zip hebrew-voice-2.zip ../voice
cuts-he.json says where each clip is: {words: [part, start, end]}, in hundredths of a second, in the better of the two takes.
Parts of the second file are called 2-00, 2-01 and so on. A list of cuts, with silences between them, is joined into one clip.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from unpack_he import unpack

want, *srcs, out = sys.argv[1:]
want, cuts = json.load(open(want)), json.load(open(Path(__file__).with_name('cuts-he.json')))
tape = {(f'{n}-' if n > 1 else '') + p['file'].split('.')[0][5:]: x for n, src in enumerate(srcs, 1) for p, x in unpack(src)}
rec = {i: (group, words) for i, group, words in want['record']}

def encode(x):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k',
                           '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout

def clip(job):
    i, short = job
    cut = cuts[rec[i][1]]
    if isinstance(cut[0], list):
        x = []
        for c in cut:
            if isinstance(c, int): x.append(np.zeros(c * 240, 'f4')); continue
            y = tape[c[0]][c[1] * 240:c[2] * 240]; y = y - y.mean()
            y[:120] *= np.linspace(0, 1, 120); y[-120:] *= np.linspace(1, 0, 120); x.append(y)
        x = np.concatenate(x)
    else: x = tape[cut[0]][cut[1] * 240:cut[2] * 240]; x = x - x.mean()
    if short:                                                      # a sheva: the same syllable, cut short
        x = x[:np.flatnonzero(np.abs(x) > .1 * np.abs(x).max())[0] + 4080].copy(); x[-1200:] *= np.linspace(1, 0, 1200)
    body = x[np.abs(x) > .1 * np.abs(x).max()]
    x = np.tanh(x * .2 / np.sqrt((body ** 2).mean())) * .97        # same loudness for every clip
    x[:120] *= np.linspace(0, 1, 120); x[-480:] *= np.linspace(1, 0, 480)
    return encode(x)

packs, index = {}, {}
def add(pack, mp3):
    buf = packs.setdefault(pack, bytearray()); at = [pack, len(buf), len(mp3)]; buf += mp3; return at
jobs = sorted({(i, k in want['short']) for k, i in want['say'].items()})
where = {}
with ThreadPoolExecutor(os.cpu_count()) as pool:
    for job, mp3 in zip(jobs, pool.map(clip, jobs)):               # a: sounds and letter names, b: words, c and d: sentences
        i = job[0]; group, words = rec[i]; cut = cuts[words]      # e and i, f, g and h: the same for levels 11 to 20, fetched only by players who are near them
        new = str(cut[0][0] if isinstance(cut[0], list) else cut[0]).startswith('2-')
        where[job] = add((('e' if i < 1300 else 'i') if group != 'line' else 'f' if i < 1250 else 'g' if i < 1620 else 'h') if new else {'sound': 'a', 'letter': 'a', 'word': 'b'}.get(group) or ('c' if i < 700 else 'd'), mp3)
for k, i in want['say'].items(): index[k] = where[i, k in want['short']]
index['gap'] = add('a', encode(np.zeros(4800)))                    # pause between sentences
for pack, buf in packs.items():
    Path(out, f'he-{pack}.mp3').write_bytes(buf); print(pack, len(buf) // 1024, 'KB')
Path(out, 'he.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
print(len(index) - 1, 'things to say')
