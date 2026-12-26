#!/usr/bin/env python3
"""Contact sheet of one page: run a line of code for every picture, crop the panel away, tile the lot.

    python3 tools/sheet.py <page[?query]> <out.png> <columns> <WxH> <cropWidth> "js" "js" ...

Example, two plans of 09A without the panel, and one on a phone:
    python3 tools/sheet.py 09a-granary/index.html /tmp/a.png 2 1100x700 752 "__page.go('wall', 2, 'end')" "__page.go('roof', 2, 'end')"
    python3 tools/sheet.py 09a-granary/index.html /tmp/p.png 1 390x780 390 "__page.go('wall', 2, 'end')"

It adds auto=1 to the page, so that nothing moves by itself. Needs Pillow. Prints what the page logged.
"""
import os, subprocess, sys, tempfile
from PIL import Image

if len(sys.argv) < 7: sys.exit(__doc__)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page, out, cols, size, crop = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
H = int(size.split('x')[1])
with tempfile.TemporaryDirectory() as tmp:
    call, files = ['node', os.path.join(root, 'tools/shot.mjs'), page + ('&' if '?' in page else '?') + 'auto=1', '--size', size], []
    for i, js in enumerate(sys.argv[6:]):
        files.append(os.path.join(tmp, f'{i}.png')); call += ['--eval', js + ';return null', '--out', files[-1]]
    run = subprocess.run(call, cwd=root, capture_output=True, text=True)
    print('\n'.join(l[:900] for l in (run.stdout + run.stderr).splitlines() if '[saved]' not in l))
    w = min(1000, 1900 // cols); h = round(w * H / crop); rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (w + 4), rows * (h + 4)))
    for k, f in enumerate(files):
        if os.path.exists(f): sheet.paste(Image.open(f).convert('RGB').crop((0, 0, crop, H)).resize((w, h), Image.LANCZOS), ((k % cols) * (w + 4), (k // cols) * (h + 4)))
    sheet.save(out)
