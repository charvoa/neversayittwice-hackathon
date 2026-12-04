#!/usr/bin/env python3
# Render an asciicast v2 file (from eval/cast.mjs) to an mp4, off-screen: a small terminal emulator (text, newlines,
# wrapping, scrolling, clear screen, SGR colours/bold/dim/inverse) drawn with Pillow, frames piped to ffmpeg.
#   python3 eval/render-cast.py <in.cast> <out.mp4> [--max-gap 4] [--fps 12] [--footer "text"]
# Gaps longer than --max-gap seconds (waiting for Claude) are shortened to it; the footer says so. Harness only.
import json, re, subprocess, sys

args = sys.argv[1:]
def opt(k, d):
    return args[args.index(k) + 1] if k in args else d
src, dst = args[0], args[1]
MAX_GAP = float(opt('--max-gap', '4'))
FPS = int(opt('--fps', '12'))
FOOTER = opt('--footer', '')

from PIL import Image, ImageDraw, ImageFont
with open(src, encoding='utf-8') as f:
    header = json.loads(f.readline())
    events = [json.loads(l) for l in f if l.strip()]
COLS, ROWS = header['width'], header['height']

# Shorten long waits, keep order and the rest of the timing.
t_prev, shift, shortened = 0.0, 0.0, False
for e in events:
    gap = e[0] - t_prev
    t_prev = e[0]
    if gap > MAX_GAP:
        shift += gap - MAX_GAP
        shortened = True
    e[0] -= shift

SIZE = 19
font = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', SIZE, index=0)
bold = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', SIZE, index=1)
CW = font.getlength('M')
LH = int(SIZE * 1.38)
PAD = 22
FOOT = LH + 8 if FOOTER else 0
W = int(PAD * 2 + CW * COLS) // 2 * 2
H = int(PAD * 2 + LH * ROWS + FOOT) // 2 * 2
BG, FG = (24, 26, 33), (220, 222, 228)
PAL = {30: (90, 90, 90), 31: (255, 107, 107), 32: (135, 215, 135), 33: (240, 200, 100), 34: (130, 170, 255),
       35: (215, 135, 255), 36: (95, 215, 255), 37: (230, 230, 230)}

blank = (' ', (FG, BG, False))
grid = [[blank] * COLS for _ in range(ROWS)]
row = col = 0
style = {'fg': None, 'bold': False, 'dim': False, 'inv': False}

def cur_style():
    fg = PAL.get(style['fg'], FG)
    if style['dim']:
        fg = tuple(int(c * 0.55 + 24 * 0.45) for c in fg)
    bg = BG
    if style['inv']:
        fg, bg = BG, (220, 222, 228)
    return (fg, bg, style['bold'])

def newline():
    global row, col
    col = 0
    row += 1
    if row >= ROWS:
        grid.pop(0)
        grid.append([blank] * COLS)
        row = ROWS - 1

def sgr(params):
    for p in (params.split(';') if params else ['0']):
        p = int(p or 0)
        if p == 0: style.update(fg=None, bold=False, dim=False, inv=False)
        elif p == 1: style['bold'] = True
        elif p == 2: style['dim'] = True
        elif p == 7: style['inv'] = True
        elif 30 <= p <= 37: style['fg'] = p
        elif p == 39: style['fg'] = None

TOKEN = re.compile(r'\x1b\[([0-9;]*)([A-Za-z])|([\n\r])|([^\x1b\n\r]+)')
def feed(data):
    global row, col, grid
    for m in TOKEN.finditer(data):
        if m.group(2):
            code, p = m.group(2), m.group(1)
            if code == 'm': sgr(p)
            elif code == 'J': grid = [[blank] * COLS for _ in range(ROWS)]
            elif code == 'H': row = col = 0
        elif m.group(3) == '\n': newline()
        elif m.group(3) == '\r': col = 0
        elif m.group(4):
            st = cur_style()
            for ch in m.group(4):
                if col >= COLS: newline()
                grid[row][col] = (ch, st)
                col += 1

def draw():
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    for r, line in enumerate(grid):
        y = PAD + r * LH
        for c, (ch, (fg, bg, b)) in enumerate(line):
            x = PAD + c * CW
            if bg != BG:
                d.rectangle([x, y - 2, x + CW + 1, y + LH - 3], fill=bg)
            if ch != ' ':
                d.text((x, y), ch, font=bold if b else font, fill=fg)
    if FOOTER:
        d.text((PAD, H - PAD - LH + 6), FOOTER + (' · long waits for Claude shortened' if shortened else ''), font=font, fill=(120, 124, 135))
    return im.tobytes()

end = events[-1][0] + 4.0
ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                       '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst],
                      stdin=subprocess.PIPE)
i, frame, n = 0, None, 0
while n / FPS <= end:
    t = n / FPS
    changed = False
    while i < len(events) and events[i][0] <= t:
        feed(events[i][2]); i += 1; changed = True
    if changed or frame is None:
        frame = draw()
    ff.stdin.write(frame)
    n += 1
ff.stdin.close()
ff.wait()
print(f'{dst}: {W}x{H}, {n / FPS:.1f} s, waits shortened: {shortened}')
