"""Reads the file from recorder-he.html: unpack(zip) gives [(part, samples at 24 kHz)]. Needs numpy and ffmpeg."""
import json, struct, subprocess, zipfile
import numpy as np

TABLE = []
for n in range(256):
    c = n << 24
    for _ in range(8): c = (c << 1 ^ 0x04c11db7) & 0xffffffff if c & 0x80000000 else c << 1 & 0xffffffff
    TABLE.append(c)

def page(serial, seq, kind, pos, packet):
    lace = bytes([255] * (len(packet) // 255) + [len(packet) % 255])
    raw = struct.pack('<4sBBqIIIB', b'OggS', 0, kind, pos, serial, seq, 0, len(lace)) + lace + packet
    c = 0
    for b in raw: c = (c << 8 & 0xffffffff) ^ TABLE[c >> 24 ^ b]
    return raw[:22] + struct.pack('<I', c) + raw[26:]

def opus(data):
    packets, at = [], 0
    while at < len(data):
        n = struct.unpack('<I', data[at:at + 4])[0]; packets.append(data[at + 4:at + 4 + n]); at += 4 + n
    if not packets: return np.zeros(0, 'f4')
    out = [page(1, 0, 2, 0, b'OpusHead' + struct.pack('<BBHIhB', 1, 1, 312, 24000, 0, 0)), page(1, 1, 0, 0, b'OpusTags' + struct.pack('<I', 2) + b'he' + struct.pack('<I', 0))]
    out += [page(1, i + 2, 4 if i == len(packets) - 1 else 0, (i + 1) * 960, p) for i, p in enumerate(packets)]   # 20 ms each
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-'], input=b''.join(out), capture_output=True, check=True)
    return np.frombuffer(r.stdout, '<f4')

def unpack(path):
    with zipfile.ZipFile(path) as z:
        for part in json.loads(z.read('list.json'))['parts']:
            raw = z.read(part['file'])
            yield part, opus(raw) if part['file'].endswith('.opus') else np.frombuffer(raw[:len(raw) // 2 * 2], '<i2').astype('f4') / 32768
