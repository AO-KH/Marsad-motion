#!/usr/bin/env python3
"""Derive films/marsad-how-it-works/pages/ from the captures; `--check` verifies them.

Each lifting part sits over its own slot in a page base where that slot is
blanked in the page's own colour. Boxes are PIL crop boxes in source pixels
(left, upper, right, lower), right/lower exclusive.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'pages'
APP = ROOT / 'films/app-pages/pages'
JUP = ROOT / 'films/style-jupiter/pages'

PAD = 2     # blanked area grows this much around the slot
RING = 3    # colour is sampled from this band just outside the padded slot
INSET = 4   # the check looks inside the slot shrunk by this much

# name, source, blanked boxes, expected size
# Monitors and Decisions also lose their page subtitle line (measured lit-text extents
# x 1582-2301 / 1623-2303, padded ~6 px): it carries banned text. Underline, heading and
# breadcrumbs stay untouched.
BASES = [
    ('monitors-base.png', APP / 'monitors.png', [(66, 745, 2302, 867), (1576, 442, 2307, 497)], (2880, 1610)),
    ('decisions-base.png', APP / 'decisions.png', [(64, 952, 2304, 1364), (1617, 485, 2309, 530)], (2880, 1610)),
    ('passport-base.png', JUP / 'passport-modal.png', [(105, 570, 3255, 888)], (3360, 5530)),
]
SEAL = ('passport-seal.png', JUP / 'passport-modal.png', (105, 570, 3255, 888), (3150, 318))
# projects-base.png already exists (never modified): f1-f4 of the Projects shot, x2
PROJ_SLOTS = [(101, 349, 374, 72), (101, 425, 374, 72), (101, 501, 374, 72), (101, 577, 374, 72)]


def grow(box, n):
    l, u, r, d = box
    return (l - n, u - n, r + n, d + n)


def ring_median(a, box):
    """Per-channel median of the band between box grown PAD and grown PAD+RING."""
    inner, outer = grow(box, PAD), grow(box, PAD + RING)
    m = np.zeros(a.shape[:2], bool)
    m[outer[1]:outer[3], outer[0]:outer[2]] = True
    m[inner[1]:inner[3], inner[0]:inner[2]] = False
    return np.median(a[m], axis=0)


def blank(src, boxes, out):
    """Fill each box, padded PAD px, with the median colour of the ring around it (measured on the source)."""
    im = Image.open(src)
    a = np.array(im)
    fills = [(grow(b, PAD), np.round(ring_median(a, b)).astype(a.dtype)) for b in boxes]
    for (l, u, r, d), c in fills:
        a[u:d, l:r] = c
    Image.fromarray(a, im.mode).save(out)


def crop(src, box_px, out):
    Image.open(src).crop(box_px).save(out)


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, src, boxes, _ in BASES:
        blank(src, boxes, OUT / name)
    crop(SEAL[1], SEAL[2], OUT / SEAL[0])


def check():
    fails = 0

    def rep(ok, msg):
        nonlocal fails
        print(('PASS ' if ok else 'FAIL ') + msg)
        fails += 0 if ok else 1

    for name, src, boxes, size in BASES:
        p = OUT / name
        if not p.exists():
            rep(False, f'{name} exists'); continue
        b, s = Image.open(p), Image.open(src)
        rep(b.size == size and b.mode == s.mode, f'{name} is {size[0]}x{size[1]} {s.mode} (got {b.size} {b.mode})')
        if b.size != s.size or b.mode != s.mode:
            continue
        ab, as_ = np.array(b), np.array(s)
        outside = np.ones(ab.shape[:2], bool)
        for box in boxes:
            l, u, r, d = grow(box, PAD)
            outside[u:d, l:r] = False
        nd = int((ab[outside] != as_[outside]).any(axis=-1).sum())
        rep(nd == 0, f'{name} equals its source outside the slot padded {PAD} px ({nd} differing px)')
        for box in boxes:
            l, u, r, d = grow(box, -INSET)
            inside = ab[u:d, l:r].reshape(-1, ab.shape[2])
            span = (inside.max(0).astype(int) - inside.min(0).astype(int)).max()
            dev = np.abs(inside.astype(float) - ring_median(as_, box)).max()
            rep(span <= 2 and dev <= 3, f'{name} box {box} is empty and matches the page (span {span}, off ring median {dev:.1f})')

    p = OUT / SEAL[0]
    if not p.exists():
        rep(False, f'{SEAL[0]} exists')
    else:
        s = Image.open(p)
        ref = Image.open(SEAL[1]).crop(SEAL[2])
        rep(s.size == SEAL[3] and s.mode == ref.mode and np.array_equal(np.array(s), np.array(ref)),
            f'{SEAL[0]} equals passport-modal.png cropped at {SEAL[2]} ({s.size})')

    pb, pr = np.array(Image.open(APP / 'projects-base.png')), np.array(Image.open(APP / 'projects.png'))
    diff = (pb != pr).any(axis=-1) if pb.shape == pr.shape else None
    if diff is None:
        rep(False, 'projects-base.png has the size of projects.png')
    else:
        allowed = np.zeros(diff.shape, bool)
        ok_uniform = True
        for x, y, w, h in PROJ_SLOTS:
            l, u, r, d = grow((2 * x, 2 * y, 2 * (x + w), 2 * (y + h)), PAD)
            allowed[u:d, l:r] = True
            inner = pb[2 * y + INSET:2 * (y + h) - INSET, 2 * x + INSET:2 * (x + w) - INSET].reshape(-1, pb.shape[2])
            ok_uniform &= bool((inner.max(0).astype(int) - inner.min(0).astype(int)).max() <= 2)
        stray = int((diff & ~allowed).sum())
        rep(stray == 0, f'projects-base.png differs from projects.png only inside f1-f4 ({stray} stray px)')
        rep(ok_uniform, 'projects-base.png f1-f4 slots are uniform')
    return fails


if __name__ == '__main__':
    if '--check' in sys.argv:
        sys.exit(1 if check() else 0)
    build()
