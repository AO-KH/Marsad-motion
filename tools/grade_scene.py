#!/usr/bin/env python3
"""Grade and upscale one generated night scene for a film (the sectors teaser's scenes).

    python3 tools/grade_scene.py IN OUT --format 16x9|9x16 [--sky-end 0.5] [--x 0.5]
                                 [--ground 1.0] [--clean X0,Y0,X1,Y1,DX ...]
                                 [--round X,Y,R,K] [--sky-cast R,G,B]

Crops IN to the format's shape (about --x across, 0..1), scales it with Lanczos to 8 % over the frame (2074 x 1166 or
1166 x 2074: room for the slow push and the pan), then grades it into the films' night: the darks go down and a little
cooler (violet, like the films' sky) while the lights stay as they are, and the sky above --sky-end (the fraction of
the height where the skyline sits) goes down further, smoothly, towards the near-black sky of the space shot. A light
unsharp mask brings back the edges the scaling softened. --ground lifts everything below the skyline by that factor
(its lights stay as they are), for a scene whose ground would be too dark to read. --clean takes a mark out of the sky (a
streak, an aircraft's trail): the box X0,Y0-X1,Y1 (px of OUT) is filled, softly at its edges, with the sky DX px to its
side. --round makes an oval moon round: around X,Y (px of OUT) the picture is K times wider, easing to unchanged R px
away. --sky-cast adds R,G,B levels to the sky's darks at the top, easing to none at the skyline, for a scene whose sky
must meet another in colour. Writes a JPEG (quality 92) and prints the sky's median luma
(the top fifth) and the frame's.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter

SIZE = {'16x9': (2074, 1166), '9x16': (1166, 2074)}


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def clean(a, box, f=8):
    x0, y0, x1, y1, dx = box
    H, W = a.shape[:2]
    ax0, ay0, ax1, ay1 = max(0, x0 - f), max(0, y0 - f), min(W, x1 + f), min(H, y1 + f)
    assert 0 <= ax0 + dx and ax1 + dx <= W, f'--clean {box}: its source runs off the picture'
    yy, xx = np.mgrid[ay0:ay1, ax0:ax1]
    out = np.maximum(np.maximum(x0 - xx, xx - (x1 - 1)), np.maximum(y0 - yy, yy - (y1 - 1)))    # px outside the box
    m = (1.0 - smooth(0.0, float(f), out.astype(np.float32)))[..., None]
    dst, src = a[ay0:ay1, ax0:ax1], a[ay0:ay1, ax0 + dx:ax1 + dx].copy()
    ring = out > 0
    src += np.median(dst[ring], axis=0) - np.median(src[ring], axis=0)                          # the same sky brightness
    a[ay0:ay1, ax0:ax1] = dst * (1 - m) + src * m


def widen(a, spot, r0=24):
    cx, cy, R, k = spot
    H, W = a.shape[:2]
    x0, x1, y0, y1 = int(cx - R), int(cx + R) + 1, int(cy - R), int(cy + R) + 1
    assert 2 <= x0 and x1 + 2 <= W and 0 <= y0 and y1 <= H, f'--round {spot}: it runs off the picture'
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float64)
    s = 1.0 + (k - 1.0) * (1.0 - smooth(float(r0), float(R), np.hypot(xx - cx, yy - cy)))
    src = cx + (xx - cx) / s
    i = np.floor(src).astype(int); f = (src - i)[..., None]; rows = yy.astype(int)
    p = [a[rows, i + d].astype(np.float64) for d in (-1, 0, 1, 2)]                              # Catmull-Rom along the row
    a[y0:y1, x0:x1] = (p[1] + 0.5 * f * (p[2] - p[0] + f * (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]
                       + f * (3 * (p[1] - p[2]) + p[3] - p[0])))).astype(np.float32)


def grade(im, fmt, sky_end=0.5, x=0.5, ground=1.0, boxes=(), spot=None, sky_cast=None):
    W, H = SIZE[fmt]
    w, h = im.size
    if w / h > W / H:                                   # too wide: crop the sides
        cw = round(h * W / H); x0 = round((w - cw) * x); im = im.crop((x0, 0, x0 + cw, h))
    else:                                               # too tall: crop top and bottom evenly
        ch = round(w * H / W); y0 = (h - ch) // 2; im = im.crop((0, y0, w, y0 + ch))
    im = im.resize((W, H), Image.LANCZOS)
    a = np.array(im, dtype=np.float32)
    for b in boxes:
        clean(a, b)
    if spot:
        widen(a, spot)
    Y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    # the darks: x0.7 below luma 24, untouched above 110, smooth between (hue kept)
    g = 0.7 + 0.3 * smooth(24.0, 110.0, Y)
    # the sky: a further x0.72 at the top, easing to none at the skyline (a graduated filter)
    rows = (np.arange(H, dtype=np.float32) + 0.5) / H
    sky = 1.0 - 0.28 * (1.0 - smooth(0.0, sky_end, rows))[:, None]
    gain = g * np.where(Y < 110.0, sky, 1.0 - (1.0 - sky) * (1.0 - smooth(110.0, 160.0, Y)))
    # the ground: x --ground below the skyline, its lights (luma 110 to 160 and up) left as they are
    if ground != 1.0:
        gain = gain * (1.0 + (ground - 1.0) * smooth(sky_end - 0.01, sky_end + 0.05, rows)[:, None] * (1.0 - smooth(110.0, 160.0, Y)))
    out = a * gain[..., None]
    # a cool, faintly violet cast in the darks only (the films' sky is #06050E)
    cast = (1.0 - smooth(8.0, 70.0, Y))[..., None] * np.array([0.6, 0.0, 2.6], dtype=np.float32)
    if sky_cast:
        cast = cast + ((1.0 - smooth(8.0, 70.0, Y)) * (1.0 - smooth(0.0, sky_end, rows))[:, None])[..., None] * np.array(sky_cast, dtype=np.float32)
    out = np.clip(out + cast, 0, 255).astype(np.uint8)
    im = Image.fromarray(out, 'RGB').filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--format', required=True, choices=sorted(SIZE))
    ap.add_argument('--sky-end', type=float, default=0.5)
    ap.add_argument('--x', type=float, default=0.5)
    ap.add_argument('--ground', type=float, default=1.0)
    ap.add_argument('--clean', action='append', default=[], metavar='X0,Y0,X1,Y1,DX')
    ap.add_argument('--round', default=None, metavar='X,Y,R,K')
    ap.add_argument('--sky-cast', default=None, metavar='R,G,B')
    o = ap.parse_args()
    boxes = [tuple(int(v) for v in b.split(',')) for b in o.clean]
    spot, cast = ([float(v) for v in q.split(',')] if q else None for q in (o.round, o.sky_cast))
    im = grade(Image.open(o.src).convert('RGB'), o.format, o.sky_end, o.x, o.ground, boxes, spot, cast)
    im.save(o.dst, quality=92, subsampling=0)
    L = np.asarray(im.convert('L'), dtype=np.float32)
    print(f'{o.dst}: {im.size[0]}x{im.size[1]}  sky median luma {np.median(L[: L.shape[0] // 5]):.0f}  '
          f'frame median {np.median(L):.0f}')


if __name__ == '__main__':
    main()
