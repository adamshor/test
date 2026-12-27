"""Records the sentences from sentences.js with the Kokoro voice (Apache-2.0) and packs them for the game.

pip install kokoro-onnx numpy, plus ffmpeg on the PATH. Then:
  node sentences.js > sentences.json
  python build.py sentences.json model_quantized.onnx af_heart.bin ../voice en2
Lessons: node lessons.js <dir>, then the same command for each <dir>/<set>.json with the name w1-<set>.
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, onnxruntime as ort
from kokoro_onnx.tokenizer import Tokenizer

src, model, voice, out, name = sys.argv[1:]
want = json.load(open(src))
opt = ort.SessionOptions(); opt.intra_op_num_threads = 1
net = ort.InferenceSession(model, opt, providers=['CPUExecutionProvider'])
style = np.fromfile(voice, dtype=np.float32).reshape(-1, 1, 256)
tok = Tokenizer()
# spellings and letter teams that the pronouncer reads wrongly: (in the text, sounds it gives, sounds to say)
FIX = [(r'\b[Uu]se\b', r'jˈuːs(?=[ .,!?]|$)', 'jˈuːz'), (r'\bow\b', r'ˈoʊ(?=[ .,!?]|$)', 'ˈaʊ'), (r'\bcher\b', 'ʃˈɛɹ', 'tʃˈɚ'), (r'the ey\b', 'ðɪ ˈaɪ', 'ðɪ ˈiː wˈaɪ'),
       (r'\bqu\b', r'\bk(?=[ .,!?]|$)', 'kjˈuː jˈuː'), (r'\bshh\b', 'ˌɛsˌeɪtʃˈeɪtʃ', 'ʃʃʃ'), ('-tion', 'tɪˈɑːn', 'ʃˈən'), ('the a long', 'ðɪ ɐ lˈɔŋ', 'ðɪ ˈeɪ lˈɔŋ'), (r'^st\.$', 'sənt', 'ˈɛs tˈiː')]
def say(text):
    p = tok.phonemize(text, 'en-us')
    for where, bad, good in FIX:
        if re.search(where, text): p = re.sub(bad, good, p)
    return p
ready = [(k, pack, tok.tokenize(say(text))) for k, (pack, text) in want.items()]

def record(job):
    key, pack, ids = job
    x = net.run(None, {'input_ids': np.array([[0, *ids, 0]], dtype=np.int64), 'style': style[len(ids)], 'speed': np.array([.88], dtype=np.float32)})[0].ravel()
    loud = np.flatnonzero(np.abs(x) > .012)                       # trim silence, keep a little air
    x = x[max(0, loud[0] - 1200):loud[-1] + 2900]
    body = x[np.abs(x) > .02]
    x = np.tanh(x * .2 / np.sqrt((body ** 2).mean())) * .97       # same loudness for every sentence
    x[-480:] *= np.linspace(1, 0, 480)
    return key, pack, encode(x), len(x) / 24000

def encode(x):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k',
                           '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout

packs, index, secs = {}, {}, {}
with ThreadPoolExecutor(4) as pool:
    for key, pack, mp3, sec in pool.map(record, ready):
        buf = packs.setdefault(pack, bytearray())
        index[key] = [pack, len(buf), len(mp3)]; buf += mp3; secs[key] = sec
first = next(iter(packs)); gap = encode(np.zeros(4800)); index['gap'] = [first, len(packs[first]), len(gap)]; packs[first] += gap  # pause between sentences
Path(out).mkdir(exist_ok=True)
for pack, buf in packs.items():
    Path(out, f'{name}-{pack}.mp3').write_bytes(buf); print(pack, len(buf) // 1024, 'KB')
Path(out, name + '.json').write_text(json.dumps(index, separators=(',', ':')))
rank = sorted(secs, key=secs.get)
print(len(secs), 'sentences;', 'shortest', [(k, round(secs[k], 2)) for k in rank[:4]], 'longest', [(k, round(secs[k], 2)) for k in rank[-4:]])
