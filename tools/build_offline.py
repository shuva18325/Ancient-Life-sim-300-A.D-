#!/usr/bin/env python3
"""Build the single-file offline edition of Sand & Steel.

index.html loads its sound packs from audio/<pack>.wav next to the page.
A browser opening the page straight from disk (file://) cannot fetch those,
so the offline edition embeds every pack back into the page as a data URI.

    python3 tools/build_offline.py            # writes dist/Sand_and_Steel.html
    python3 tools/build_offline.py out.html   # or any path you like
"""
import base64
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'Sand_and_Steel.html')

with open(SRC, encoding='utf-8') as f:
    lines = f.readlines()

found = False
for i, line in enumerate(lines):
    s = line.lstrip()
    if not s.startswith('const offlineAudio='):
        continue
    packs = json.loads(s.split('=', 1)[1].rstrip().rstrip(';'))
    embedded = {}
    for name, rel in packs.items():
        path = os.path.join(ROOT, rel)
        with open(path, 'rb') as f:
            embedded[name] = 'data:audio/wav;base64,' + base64.b64encode(f.read()).decode('ascii')
    indent = line[:len(line) - len(s)]
    lines[i] = indent + 'const offlineAudio=' + json.dumps(embedded, separators=(',', ':')) + ';\n'
    found = True
    break

if not found:
    sys.exit('index.html has no offlineAudio table')

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    f.writelines(lines)
print('wrote', OUT, os.path.getsize(OUT) // (1024 * 1024), 'MB')
