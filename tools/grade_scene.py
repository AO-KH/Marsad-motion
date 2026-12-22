#!/usr/bin/env python3
"""Grade and upscale one generated night scene for a film (the sectors teaser's scenes).

    python3 tools/grade_scene.py IN OUT --format 16x9|9x16 [--sky-end 0.5] [--x 0.5]

Crops IN to the format's shape (about --x across, 0..1), scales it with Lanczos to 8 % over the frame (2074 x 1166 or
1166 x 2074: room for the slow push and the pan), then grades it into the films' night: the darks go down and a little
cooler (violet, like the films' sky) while the lights stay as they are, and the sky above --sky-end (the fraction of
the height where the skyline sits) goes down further, smoothly, towards the near-black sky of the space shot. A light
unsharp mask brings back the edges the scaling softened. Writes a JPEG (quality 92) and prints the sky's median luma
(the top fifth) and the frame's.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter

SIZE = {'16x9': (2074, 1166), '9x16': (1166, 2074)}


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def grade(im, fmt, sky_end=0.5, x=0.5):
    W, H = SIZE[fmt]
    w, h = im.size
    if w / h > W / H:                                   # too wide: crop the sides
        cw = round(h * W / H); x0 = round((w - cw) * x); im = im.crop((x0, 0, x0 + cw, h))
    else:                                               # too tall: crop top and bottom evenly
        ch = round(w * H / W); y0 = (h - ch) // 2; im = im.crop((0, y0, w, y0 + ch))
    im = im.resize((W, H), Image.LANCZOS)
    a = np.asarray(im, dtype=np.float32)
    Y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    # the darks: x0.7 below luma 24, untouched above 110, smooth between (hue kept)
    g = 0.7 + 0.3 * smooth(24.0, 110.0, Y)
    # the sky: a further x0.72 at the top, easing to none at the skyline (a graduated filter)
    rows = (np.arange(H, dtype=np.float32) + 0.5) / H
    sky = 1.0 - 0.28 * (1.0 - smooth(0.0, sky_end, rows))[:, None]
    gain = g * np.where(Y < 110.0, sky, 1.0 - (1.0 - sky) * (1.0 - smooth(110.0, 160.0, Y)))
    out = a * gain[..., None]
    # a cool, faintly violet cast in the darks only (the films' sky is #06050E)
    cast = (1.0 - smooth(8.0, 70.0, Y))[..., None] * np.array([0.6, 0.0, 2.6], dtype=np.float32)
    out = np.clip(out + cast, 0, 255).astype(np.uint8)
    im = Image.fromarray(out, 'RGB').filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--format', required=True, choices=sorted(SIZE))
    ap.add_argument('--sky-end', type=float, default=0.5)
    ap.add_argument('--x', type=float, default=0.5)
    o = ap.parse_args()
    im = grade(Image.open(o.src).convert('RGB'), o.format, o.sky_end, o.x)
    im.save(o.dst, quality=92, subsampling=0)
    L = np.asarray(im.convert('L'), dtype=np.float32)
    print(f'{o.dst}: {im.size[0]}x{im.size[1]}  sky median luma {np.median(L[: L.shape[0] // 5]):.0f}  '
          f'frame median {np.median(L):.0f}')


if __name__ == '__main__':
    main()
