"""生成 PWA 图标与 favicon（纯本地，无第三方图标库）。"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

OUT = Path('public')
OUT.mkdir(exist_ok=True)

INK = (26, 24, 21, 255)
PAPER = (250, 247, 240, 255)
SEAL = (166, 75, 55, 255)
FONT = 'C:/Windows/Fonts/simsun.ttc'
FONT_BOLD = 'C:/Windows/Fonts/simhei.ttf'


def rounded(size, radius_ratio=0.22, bg=INK, border=None):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * radius_ratio)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=bg,
                        outline=border, width=max(1, size // 64) if border else 0)
    return img, d


def make(size: int, maskable: bool = False) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new('RGBA', (s, s), INK if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if not maskable:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=INK)

    # 细边框：像纸页的压线
    inset = int(s * 0.085)
    d.rounded_rectangle([inset, inset, s - inset, s - inset], radius=int(s * 0.11),
                        outline=(250, 247, 240, 46), width=max(1, s // 128))

    # 中央「数」
    glyph = '数'
    fs = int(s * 0.52)
    font = ImageFont.truetype(FONT, fs)
    bbox = d.textbbox((0, 0), glyph, font=font)
    gw, gh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((s - gw) / 2 - bbox[0], (s - gh) / 2 - bbox[1] - s * 0.015), glyph, font=font, fill=PAPER)

    # 右下印章小方块
    rq = int(s * 0.072)
    mx, my = int(s * 0.745), int(s * 0.745)
    d.rounded_rectangle([mx, my, mx + rq, my + rq], radius=int(rq * 0.22), fill=SEAL)

    return img.resize((size, size), Image.LANCZOS)


for size in (192, 512):
    make(size).save(OUT / f'icon-{size}.png')
make(512, maskable=True).save(OUT / 'icon-512-maskable.png')
make(180).save(OUT / 'apple-touch-icon.png')
print('icons written')

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#1a1815"/>
  <rect x="5.5" y="5.5" width="53" height="53" rx="8" fill="none" stroke="#faf7f0" stroke-opacity="0.18" stroke-width="1"/>
  <text x="30" y="41.5" text-anchor="middle" font-family="Songti SC, SimSun, serif" font-size="33" fill="#faf7f0">数</text>
  <rect x="45" y="45" width="8" height="8" rx="2" fill="#a64b37"/>
</svg>
'''
(OUT / 'favicon.svg').write_text(svg, encoding='utf-8')
print('favicon written')
