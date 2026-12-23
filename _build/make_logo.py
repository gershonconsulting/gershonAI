"""Build the two Gershon.AI logo files from the full-colour master (900x173).
  assets/gershon-ai-logo.png        light backgrounds (master, padded)
  assets/gershon-ai-logo-dark.png   dark backgrounds: red kept, black parts turned white, drop shadow removed
"""
import sys, numpy as np
from PIL import Image, ImageFilter
src = Image.open(sys.argv[1]).convert("RGBA")
P = 8
def pad(i):
    o = Image.new("RGBA", (i.width + 2*P, i.height + 2*P), (0, 0, 0, 0)); o.paste(i, (P, P)); return o
pad(src).save("assets/gershon-ai-logo.png")
a = np.asarray(src).astype(float); rgb, al = a[..., :3], a[..., 3].copy()
mx, mn = rgb.max(-1), rgb.min(-1); lum = rgb @ [.299, .587, .114]
redness = np.clip((rgb[..., 0] - rgb[..., 1:].max(-1) - 22) / 26, 0, 1)      # 1 = red metal
yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
blue = (rgb[..., 2] - rgb[..., 0] > 4) & (lum > 95) & (xx < 190)                 # circuit nodes
lift = np.clip(rgb * 1.28 + 14, 0, 255)                                          # brighter red so it reads on navy
glow = blue | ((lum > 215) & (xx < 190))
dark = np.clip((112 - lum) / 30, 0, 1)                                          # black metal; mid greys = shadow
white = np.repeat((255 - np.clip(lum, 0, 112) * .45)[..., None], 3, -1)
out = np.where((redness[..., None] > 0), lift * redness[..., None] + white * (1 - redness[..., None]), white)
out = np.where(glow[..., None], rgb, out)
cov = np.maximum(redness, dark); cov = np.where(glow, 1, cov)
for cx, cy in ((98, 150), (139, 25), (138, 48), (166, 42)):                      # node centres are see-through in the master
    hole = ((xx-cx)**2 + (yy-cy)**2 < 81) & (al < 200) ; out[hole] = 255; al[hole] = 255; cov[hole] = 1
res = np.dstack([np.clip(out, 0, 255), al * cov]).astype("uint8")
d = pad(Image.fromarray(res)); d.resize((600, round(d.height*600/d.width)), Image.LANCZOS).save("assets/gershon-ai-logo-dark.png")
# square emblem for browser tabs and the chat header
e = src.crop((0, 0, 188, 173)); q = Image.new("RGBA", (188, 188), (0, 0, 0, 0)); q.paste(e, (0, 7)); q.resize((96, 96), Image.LANCZOS).save("assets/gershon-ai-icon.png")
