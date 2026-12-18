"""An original track for the Robotat ERP introduction film, synthesized from scratch: "Robotat ERP — One Clear View".

usage: python3 tools/make_robotat_theme.py          writes fit/robotat-erp-theme.mp3 (88 BPM, 20 bars, 54.5 s)

The client asked to change the film's music (2026-12-18) after the first cut on SoundSurfer's "Product Video". This
track is written to the film's own cuts, bar for bar (films/robotat-erp-intro, B(k) = k x 0.6818 s, a bar = 4 beats):
  bars 0-1   the hook: a low drone, a soft clock tick, the arpeggio far away under water, a filtered pad (Cmaj7, D)
  bar  2     the build: B sus4 to B, a riser, a snare roll that speeds up; its last beat drops out (the dim mark)
  bar  3     the drop on the logo (film k12): an impact, then the groove: kick, clap, hats, a sidechained bass,
             a wide pad and a 16th-note pluck arpeggio over Em - C - G - D, one chord a bar
  bar  10    a fill and a reversed cymbal into the gates' flash (film k44)
  bars 11-17 the groove lifts: a glass bell melody, a shaker, the arpeggio an octave up
  bar  18    the breakdown under "One clear view." (film k72): drums out, the pad and a bell motif, a riser
  bar  19    the last hit on the end card (film k76): an impact and the Em add9 chord, ringing out by 54.4 s
Everything is original: the chords, the arpeggio, the bass line, the melody, the arrangement and every sound, made in
numpy with the building blocks of tools/make_phonk.py. Nothing is sampled, so the track is cleared for any use
(fit/CREDITS.md). Its mix is balanced to the band spectrum of "Product Video"'s groove (fit_gains).
"""
import os, subprocess, sys, tempfile
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import make_phonk as mp  # noqa: E402  (saw, filters, kick, hat, clap, snare_hit, impact, riser, downlifter, reverb, lufs)

SR = mp.SR
BPM = 88.0
STEP = 60.0 / BPM / 4                         # a 16th note
BAR = 16 * STEP
BARS = 20
END = 54.5                                    # the film's length; the last chord has rung out by 54.4 s
N = int(round(END * SR))
rng = np.random.default_rng(88)
mp.rng = rng


def at(bar, step=0.0): return int(round((bar * 16 + step) * STEP * SR))
def tt(n): return np.arange(n) / SR
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def add(track, start, sig): mp.add(track, start, sig)
def fade(sig, a=0.002, r=0.01): return mp.fade(sig, a, r)


# ---------------------------------------------------------------- the harmony, one chord a bar
CH = {'Cmaj7': (36, [48, 52, 55, 59]), 'D': (38, [50, 54, 57, 62]), 'Bsus': (35, [47, 52, 54, 59]), 'B': (35, [47, 51, 54, 59]),
      'Em': (40, [52, 55, 59, 64]), 'C': (36, [48, 55, 60, 64]), 'G': (43, [55, 59, 62, 67]), 'Dl': (38, [50, 57, 62, 66]),
      'Em9': (40, [52, 55, 59, 64, 66])}
LOOP = ['Em', 'C', 'G', 'Dl']
PLAN = ['Cmaj7', 'D', 'Bsus'] + [LOOP[i % 4] for i in range(15)] + ['C', 'Em9']        # bars 0..19
ARP_TONES = {'Em': [64, 67, 71, 76], 'C': [64, 67, 72, 76], 'G': [62, 67, 71, 74], 'Dl': [62, 66, 69, 74],
             'Cmaj7': [64, 67, 71, 72], 'D': [62, 66, 69, 74], 'Bsus': [64, 66, 71, 76], 'B': [63, 66, 71, 75], 'Em9': [64, 66, 71, 76]}
ARP_PAT = [0, 1, 2, 3, 2, 1, 2, 3, 1, 2, 3, 2, 1, 0, 1, 2]                               # chord-tone index per 16th
SECTION = {'intro': (0, 2), 'build': (2, 3), 'grooveA': (3, 11), 'grooveB': (11, 18), 'break': (18, 19), 'final': (19, 20)}
def sec(bar):
    return next(k for k, (a, b) in SECTION.items() if a <= bar < b)


# ---------------------------------------------------------------- instruments
def supersaw(note, n, detune=(-18, -11, -5, 0, 5, 11, 18)):
    """a wide pad voice: seven detuned saws per ear (different phases, so the two ears differ)"""
    out = []
    for ch in range(2):
        x = np.zeros(n)
        for c in detune:
            f = midi(note) * 2 ** ((c + rng.uniform(-1.5, 1.5)) / 1200)
            x += mp.saw(np.full(n, f), rng.random())
        out.append(x / len(detune))
    return np.stack(out, 1)


def pluck(note, n, bright=1.0):
    """an additive pluck: bright on the attack, the upper harmonics dying first"""
    t = tt(n); f = midi(note); x = np.zeros(n)
    for k in range(1, 11):
        if f * k > 16000: break
        x += (1 / k) * np.sin(2 * np.pi * f * k * t + rng.random() * 6.28) * np.exp(-t * (5 + 3.2 * k ** 1.25 / bright))
    return fade(x * 0.5, 0.001, 0.02)


def bell(note, n, idx=2.4):
    """a glass bell: FM, the modulator at 3.5x, its index decaying"""
    t = tt(n); f = midi(note)
    mod = idx * np.exp(-t / 0.35) * np.sin(2 * np.pi * f * 3.5 * t)
    x = np.sin(2 * np.pi * f * t + mod) * (0.75 * np.exp(-t / 1.1) + 0.25 * np.exp(-t / 0.12))
    return fade(x, 0.002, 0.05)


def low(note):
    """the bass's octave: its root between 40 and 80 Hz, low enough for weight, high enough to be heard"""
    while midi(note) >= 80: note -= 12
    while midi(note) < 40: note += 12
    return note


def bass(note, n):
    """sub sine plus a soft, saturated saw an octave up through a low-pass: weight and presence"""
    t = tt(n); f = midi(note)
    sub = np.sin(2 * np.pi * f * t)
    mid = mp.filt(np.tanh(2.2 * mp.saw(np.full(n, f * 2))), 'lowpass', 620, 2) * 0.75
    env = np.minimum(1, t / 0.006) * np.exp(-t / 0.9)
    return fade((sub + mid) * env, 0.003, 0.03)


def kick():
    """a tight cinematic kick: a short 55 Hz body (tighter than the phonk 808), a knock and a click"""
    n = int(0.38 * SR); t = tt(n)
    f = 55 + (190 - 55) * np.exp(-t / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    knock = np.sin(2 * np.pi * np.cumsum(120 + 260 * np.exp(-t / 0.008)) / SR) * np.exp(-t / 0.04) * 0.55
    click = mp.filt(rng.standard_normal(n), 'highpass', 2500) * np.exp(-t / 0.0025) * 0.45
    return fade(np.tanh(2.4 * (body + knock + click)) / np.tanh(2.4), 0.0005, 0.03)


def tick(accent=1.0):
    n = int(0.05 * SR); t = tt(n)
    x = mp.filt(rng.standard_normal(n), 'bandpass', [1800, 5200]) * np.exp(-t / 0.006) * accent
    return fade(x, 0.0005, 0.01)


def crash(n=int(2.4 * SR), decay=1.0):
    t = tt(n)
    metal = sum(mp.square(np.full(n, f), rng.random()) for f in (437, 563, 711, 897, 1129, 1423)) / 6
    x = mp.filt(rng.standard_normal(n) * 0.8 + metal * 0.5, 'highpass', 3800, 2) * np.exp(-t / decay)
    return fade(x, 0.001, 0.2)


def shaker(accent=1.0):
    n = int(0.09 * SR); t = tt(n)
    x = mp.filt(rng.standard_normal(n), 'bandpass', [5000, 12000]) * (np.minimum(1, t / 0.012) * np.exp(-t / 0.03)) * accent
    return fade(x, 0.001, 0.01)


def drone(n, note):
    t = tt(n); f = midi(note)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t + 0.7)
    return np.tanh(1.4 * x) * np.minimum(1, t / 1.5)


def ping_pong(x, d=3, fb=0.38, mix=0.32):
    """a ping-pong echo every `d` 16ths, darker each time"""
    n = int(round(d * STEP * SR)); out = x.copy(); src = x.copy()
    for i in range(1, 6):
        src = mp.filt(src, 'lowpass', 5200, 1) * fb
        sh = np.zeros_like(x); sh[i * n:] = src[:len(x) - i * n] if i * n < len(x) else 0
        if i % 2: sh = sh[:, ::-1]
        out += sh * mix / fb
    return out


# ---------------------------------------------------------------- the song
def song():
    st = {k: np.zeros((N + SR * 3, 2)) for k in ('kick', 'clap', 'hats', 'bass', 'pad', 'arp', 'lead', 'fx')}
    mono = lambda a: np.stack([a, a], 1)
    kicks = []

    # ---- the pad: one chord a bar, its low-pass opening through the intro and the build, wide open in the grooves
    pad = np.zeros((N + SR * 3, 2))
    for b, name in enumerate(PLAN):
        notes = CH[name][1]; n = int(BAR * SR) + int(0.6 * SR)
        if sec(b) == 'final': n = N - at(b) + int(0.2 * SR)
        if sec(b) == 'build': n = at(2, 12) - at(2)                                     # the last beat of the build drops out
        for nt in notes:
            v = supersaw(nt, n)
            env = np.minimum(1, tt(n) / (0.5 if sec(b) in ('intro', 'break', 'final') else 0.08))
            rel = int(0.5 * SR); env[-rel:] *= np.linspace(1, 0, rel) ** 1.5
            add(pad, at(b), v * env[:, None] / len(notes))
    cut = np.full(len(pad), 2600.0)
    cut[:at(2)] = np.linspace(420, 1100, at(2))
    cut[at(2):at(3)] = np.linspace(1100, 3400, at(3) - at(2))
    cut[at(11):at(18)] = 3200
    cut[at(18):] = 1700
    for c in range(2): pad[:, c] = mp.sweep_lp(pad[:, c], cut)
    st['pad'] += pad

    # ---- drums, bass and arpeggio, bar by bar
    for b, name in enumerate(PLAN):
        s = sec(b); root = CH[name][0]
        if s in ('grooveA', 'grooveB'):
            kpat = [0, 7, 10] + ([3] if s == 'grooveB' and b % 2 else []) + ([14] if b % 4 == 3 else [])
            for k in kpat:
                add(st['kick'], at(b, k), mono(kick() * (1.0 if k in (0, 10) else 0.8))); kicks.append(at(b, k))
            for k in (4, 12):
                c = mp.clap() * 0.9; sn = mp.snare_hit(0.5); c[:len(sn)] += sn; add(st['clap'], at(b, k), mono(c))
            for k in range(16):
                acc = 1.0 if k % 4 == 2 else (0.55 if k % 2 == 0 else 0.32)
                if k == 14 and b % 2: add(st['hats'], at(b, k), mono(mp.hat(True, 0.8)))
                else: add(st['hats'], at(b, k + 0.06 * (k % 2)), mono(mp.hat(False, acc)))     # a touch of swing
                if s == 'grooveB': add(st['hats'], at(b, k + 0.5), mono(shaker(0.35 + 0.25 * (k % 4 == 0))))
            if b in (10, 17):                                                             # fills into the flash and the break
                for j, k in enumerate(range(8, 16)):
                    add(st['clap'], at(b, k), mono(mp.snare_hit(0.25 + 0.08 * j)))
            # the bass: syncopated on the root, the last hit leading to the next chord
            nxt = CH[PLAN[b + 1]][0] if b + 1 < len(PLAN) else root
            for k, ln, nt in ((0, 3, root), (3, 2, root), (6, 2, root), (8, 3, root), (11, 2, root), (14, 2, nxt if s == 'grooveB' else root)):
                add(st['bass'], at(b, k), mono(bass(low(nt), int(ln * STEP * SR))))
            # the arpeggio: 16ths over the chord's tones, accents on the beats; an octave up in the second groove
            tones = ARP_TONES[name]; up = 12 if s == 'grooveB' else 0
            for k in range(16):
                v = 0.9 if k % 4 == 0 else 0.62
                add(st['arp'], at(b, k), mono(pluck(tones[ARP_PAT[k]] + up, int(0.42 * SR), 1.0 + 0.4 * (s == 'grooveB')) * v))
        elif s == 'intro':
            add(st['fx'], at(b), mono(drone(int(BAR * SR) + int(0.4 * SR), 28) * 0.35))
            for k in range(0, 16, 2): add(st['fx'], at(b, k), mono(tick(1.0 if k % 4 == 0 else 0.6) * 0.5))
            tones = ARP_TONES[name]
            for k in range(16):                                                           # the arpeggio, far away
                add(st['arp'], at(b, k), mono(mp.filt(pluck(tones[ARP_PAT[k]], int(0.35 * SR), 0.6), 'lowpass', 900) * 0.45))
        elif s == 'build':
            add(st['fx'], at(b), mono(drone(at(b, 12) - at(b), 28) * 0.4))
            for k in range(0, 12, 2): add(st['fx'], at(b, k), mono(tick(1.0) * 0.6))
            for j, k in enumerate([4, 6, 8, 9, 10, 10.5, 11, 11.5]):                     # the roll speeds up into the gap
                add(st['clap'], at(b, k), mono(mp.snare_hit(0.25 + 0.09 * j)))
            for k in range(12):
                add(st['arp'], at(b, k), mono(mp.filt(pluck(ARP_TONES[name][ARP_PAT[k]], int(0.35 * SR), 0.8), 'lowpass', 900 + 260 * k) * 0.55))
            for k in (0, 3, 6, 8): add(st['bass'], at(b, k), mono(bass(low(root), int(2 * STEP * SR)) * 0.7))
        elif s == 'break':
            for k, nt in ((0, 76), (4, 71), (8, 79), (12, 78)):                             # the bell motif under "One clear view."
                add(st['lead'], at(b, k), mono(bell(nt, int(2.4 * SR), 2.0) * 0.8))
            add(st['bass'], at(b), mono(bass(low(root), int(BAR * SR)) * 0.5))
        elif s == 'final':
            add(st['bass'], at(b), mono(bass(28, N - at(b)) * 0.9))
            for k, nt in ((0, 76), (0, 83), (6, 71)):
                add(st['lead'], at(b, k), mono(bell(nt, int(2.6 * SR), 2.2) * 0.7))

    # ---- the second groove's glass-bell melody (two notes a bar: the chord's fifth, then its third)
    MEL = {'Em': [(0, 71, 6), (8, 67, 5), (14, 76, 2)], 'C': [(0, 72, 6), (8, 67, 5), (14, 74, 2)],
           'G': [(0, 74, 6), (8, 71, 5), (14, 69, 2)], 'Dl': [(0, 69, 6), (8, 66, 5), (14, 71, 2)]}
    for b in range(*SECTION['grooveB']):
        for k, nt, ln in MEL[PLAN[b]]:
            add(st['lead'], at(b, k), mono(bell(nt + 12, int(max(ln * STEP, 0.9) * SR), 1.6) * 0.55))

    # ---- transitions: risers, a reversed cymbal into each hit, the impacts, crashes on the section changes
    def rev_cym(end_sample, length):
        c = crash(int(length * SR), 0.6)[::-1]
        add(st['fx'], end_sample - len(c), mono(c * 0.8))
    add(st['fx'], at(2), mono(mp.riser(at(2, 15) - at(2)) * 0.9))
    rev_cym(at(3), 1.6)
    add(st['fx'], at(3), mono(mp.impact() * 1.0)); add(st['hats'], at(3), mono(crash() * 0.9))
    add(st['fx'], at(10), mono(mp.riser(at(11) - at(10)) * 0.6)); rev_cym(at(11), 1.2)
    add(st['hats'], at(11), mono(crash() * 0.85)); add(st['fx'], at(11), mono(mp.impact() * 0.55))
    for b in (13, 14, 15, 16, 17): add(st['hats'], at(b), mono(crash(int(1.6 * SR), 0.7) * 0.35))
    add(st['fx'], at(18), mono(mp.downlifter(int(1.6 * SR)) * 0.8))
    add(st['fx'], at(18, 4), mono(mp.riser(at(19) - at(18, 4)) * 0.7)); rev_cym(at(19), 1.4)
    add(st['fx'], at(19), mono(mp.impact() * 1.1)); add(st['hats'], at(19), mono(crash(int(3.0 * SR), 1.3) * 1.0))

    # ---- the sidechain: the bass, the pad and the arpeggio duck under each kick
    duck = np.ones(len(st['pad']))
    for k in kicks:
        n = min(int(0.32 * SR), len(duck) - k); t = tt(n)
        duck[k:k + n] = np.minimum(duck[k:k + n], 1 - 0.62 * np.exp(-t / 0.085))
    for name, depth in (('bass', 1.0), ('pad', 0.55), ('arp', 0.45)):
        st[name] *= (1 - depth * (1 - duck))[:, None]
    st['arp'] = ping_pong(st['arp'])
    # width: the hats a little to one side, the arpeggio and the lead spread by a short delay
    for name, d in (('arp', 0.011), ('lead', 0.017)):
        n = int(d * SR); st[name][n:, 1] = st[name][:-n, 1].copy()
    st['hats'][:, 0] *= 0.88
    return st


# the band balance of "Product Video"'s groove (track beats 100-164), measured below
BANDS = mp.BANDS


def target():
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', '68.2', '-t', '43.6', '-i', os.path.join(ROOT, 'fit', 'product-video.mp3'),
                          '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2)
    p = mp.band_power(x)
    return 100 * p / p.sum()


PRIOR = {'clap': (0.5, 0.25, 0.9), 'hats': (0.7, 0.3, 2.0), 'bass': (0.8, 0.3, 1.8), 'pad': (0.7, 0.25, 2.0),
         'arp': (0.7, 0.3, 1.8), 'lead': (0.45, 0.2, 1.0)}


def main():
    st = song()
    mp.TARGET = target(); mp.PRIOR = PRIOR
    print('target bands:', ' '.join(f'{v:.1f}' for v in mp.TARGET))
    fx = st.pop('fx')
    g = mp.fit_gains(st, [(at(3), at(18))])
    mix = sum(st[k] * g[k] for k in st) + fx * 0.5
    sends = {'clap': 0.35, 'arp': 0.25, 'pad': 0.3, 'lead': 0.55}
    send = sum(st[k] * g[k] * v for k, v in sends.items()) + fx * 0.25
    mix = mix + mp.convolve(send, mp.reverb_ir(3.0, 2.2, bright=0.45)) * 0.3
    mix = mix[:N]
    fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2          # rung out by the film's end
    mix = mp.filt(mix, 'highpass', 30, 2)
    mix = mix * 10 ** ((-16.0 - mp.lufs(mix)) / 20)
    mix = np.tanh(1.1 * mix) / np.tanh(1.1)                                         # a little glue
    mix = mix * 10 ** ((-13.0 - mp.lufs(mix)) / 20)
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, 'm.wav'); mp.write_wav(raw, mix)
        mp3 = os.path.join(ROOT, 'fit', 'robotat-erp-theme.mp3')
        af = f'aresample={4 * SR},alimiter=limit={10 ** (-1.5 / 20):.4f}:attack=1:release=60:level=disabled,aresample={SR}'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af', af, '-c:a', 'libmp3lame', '-b:a', '320k',
                        '-metadata', 'title=Robotat ERP — One Clear View', '-metadata', 'artist=Marsad motion (original, synthesized)', mp3],
                       check=True)
    print('wrote', os.path.relpath(mp3, ROOT))


if __name__ == '__main__':
    main()
