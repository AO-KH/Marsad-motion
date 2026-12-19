"""The app film's music: the second reference clip's track (the client, 2026-12-19: "use this sound", then "only the
music, not people's voices"), its voices taken out and fitted to the film's cuts without moving a frame.

usage: python3 films/robotat-app-intro/app/music.py <the clip> [<its instrumental, to skip the separation>]
       -> fit/robotat-app-music.wav (48 kHz stereo; NOT licensed, like the clip: fit/*.wav stays out of git)

1. The voices: Demucs (htdemucs_ft, two shifts) estimates the vocals; the music is the clip's audio minus that estimate.
   Its four stem models do not add up to the mix (their sum loses the bridge's pad), so the mix minus the vocals keeps
   all of the music. A second pass over the result found no voice left (under -69 dB where the voices were).
2. The tempo: the track runs at 168 BPM in a half-time groove (84); rubberband stretches it to 176 (x 1.0476, pitch
   kept), so two of its beats make one of the film's (88 BPM, the grid from 0.638 s that every scene change sits on).
3. The edit: three sections, crossfaded over 30 ms where the music is near silent:
   - the intro, its biggest hit (k 15) on the cut to the fourth macro shot (4.57 s) and k 7's hit on the first cut
     (1.84 s); 0.53 of a beat of its hit's sustain is taken out so that
   - the groove's first downbeat (k 18) lands on the pull-back's beat (5.41 s): H2 8.82 s on k 28, H3 12.23 s on k 38;
   - its break bar (k 41-48, between two of the groove's stops) is taken out; then H4 14.96 s on k 54, H5 19.73 s on k 68,
     H6 23.14 s on k 78, the bridge under the language scene, and the end card (27.23 s) on k 90, the track's strongest
     downbeat. Its tail rings under the fade; the clip's platform jingle (k 103) never plays.
k counts the clip's beats from 1.235 s (tools/beats.py); k 18, 26, 34 ... are its bars' first beats.
"""
import os, random, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
OUT = os.path.join(ROOT, 'fit', 'robotat-app-music.wav')
SR = 48000
BPM, B0 = 168.0, 1.235                 # the clip's tempo and its beat k = 0
R = 176.0 / BPM                        # the stretch
KB = 60.0 / BPM / R                    # one of its beats after the stretch: half a film beat (0.3409 s)
FB, PH = 60.0 / 88, 0.638              # the film's beat and its first downbeat
b = lambda n: PH + n * FB              # the film's beat n
# (the section's last beat k, the film time of its anchor beat, that beat k): each section starts where the last ended
SECTIONS = [(16.30, 4.57, 15), (40.75, b(7), 18), (98.6, b(19), 50)]
XF = int(0.03 * SR)


def decode(path, sr):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vn', '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def write(path, x, sr):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le',
                    path], input=np.ascontiguousarray(x, dtype='<f4').tobytes(), check=True)


def instrumental(clip):
    import torch
    from demucs.pretrained import get_model
    from demucs.apply import apply_model
    model = get_model('htdemucs_ft'); model.eval()
    x = torch.from_numpy(decode(clip, model.samplerate).T.copy())
    ref = x.mean(0); mu, sd = ref.mean(), ref.std()
    torch.manual_seed(0); random.seed(0)
    with torch.no_grad():
        st = apply_model(model, ((x - mu) / sd)[None], device='cpu', shifts=2, split=True, overlap=0.25, progress=False)[0]
    voc = st[model.sources.index('vocals')] * sd + mu
    return (x - voc).numpy().T, model.samplerate


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    with tempfile.TemporaryDirectory() as tmp:
        if len(sys.argv) > 2:
            inst = sys.argv[2]
        else:
            y, sr = instrumental(sys.argv[1])
            inst = os.path.join(tmp, 'inst.wav'); write(inst, y, sr)
        st = os.path.join(tmp, 'stretched.wav')
        # rubberband adds no delay here (measured: the stretched onsets sit on the original's / 1.0476 within a sample)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', inst, '-af',
                        f'rubberband=tempo={R:.10f}:pitch=1:transients=crisp:detector=compound:channels=together:pitchq=quality,'
                        f'aresample={SR}', '-c:a', 'pcm_f32le', st], check=True)
        x = decode(st, SR)
    t = lambda k: (B0 + k * 60.0 / BPM) / R
    parts, start = [], 0.0
    for end_k, at, anchor in SECTIONS:
        from_k = anchor - (at - start) / KB
        i, j = int(round(t(from_k) * SR)), int(round(t(end_k) * SR))
        parts.append(x[i - (XF if parts else 0):j])
        print(f'k {from_k:7.3f} - {end_k:6.2f}  at {start:6.3f} s  (k {anchor} on {at:.3f} s)')
        start = at + (end_k - anchor) * KB
    out = parts[0]
    for p in parts[1:]:                # each later section starts 30 ms early, so its beats keep their times
        w = np.linspace(0, np.pi / 2, XF)[:, None]
        out = np.concatenate([out[:-XF], out[-XF:] * np.cos(w) + p[:XF] * np.sin(w), p[XF:]])
    write(OUT, out, SR)
    print(f'{os.path.relpath(OUT, ROOT)}: {len(out) / SR:.2f} s')


if __name__ == '__main__':
    main()
