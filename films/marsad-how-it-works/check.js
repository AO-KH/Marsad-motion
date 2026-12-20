/* Checks for "How Marsad works" (Playwright). Build first: python3 tools/make_demo.py marsad-how-it-works
   usage: node films/marsad-how-it-works/check.js [group ...]      (default: all)
          node films/marsad-how-it-works/check.js --print-cuts     (window.CUTS as seconds, for tools/qa.py)
   Fixed values come from the spec (SPEC); only builder-chosen beats are read from window.TIMING. */
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.resolve(DIR, '..', '..');
const PAGE = path.join(ROOT, 'build', 'marsad-how-it-works-16x9.html');
const B = k => k * 60 / 115;
const eq = (a, b) => assert.deepStrictEqual(a, b);
const ok = (c, m) => assert.ok(c, m);
const longestRun = bools => { let best = 0, run = 0; for (const b of bools) { run = b ? run + 1 : 0; if (run > best) best = run; } return best; };

// the spec's fixed values (§5.1, §5.7). Task 3 adds SPEC.copy.
const SPEC = {
  music: { file: 'fit/lightbeats-joyful-rhythm-walk-funk.mp3', bpm: 115, downbeat: 0.538,
    edit: [[0, 16], [8, 16], [16, 48], [64, 96], [48, 64], [64, 76]], fade_out: 2.4, true_peak: -3 },
  sfx: [
    { type: 'swoosh', beat: 24, gain: -3, seed: 61, dur: 1.4, rise: 0.75, f1: 4200, body: 0.6, pan0: 0, pan1: 0, width: 0.55 },
    { file: 'fit/sfx/cinematic-start-dsm.wav', beat: 24, gain: -4 },
    { type: 'swoosh', beat: 57, gain: -6, seed: 64, f1: 3000, body: 0.6, pan0: 0.3, pan1: -0.3 },
    { type: 'swoosh', beat: 87, gain: -6, seed: 67, f1: 3000, body: 0.7, f2: 1200, pan0: -0.3, pan1: 0.3 },
    { type: 'swoosh', beat: 104, gain: -2, seed: 69, dur: 1.4, rise: 0.75, f1: 4200, body: 0.6, pan0: 0, pan1: 0, width: 0.55 },
    { file: 'fit/sfx/cinematic-wake-dsm.wav', beat: 104, gain: -2 },
  ],
  cuts: [32, 38, 44, 50, 56, 62, 70, 76, 84, 90, 96, 104],
  // the lines (§5.2): en = its words joined by spaces; g / d = its gradient and grey words in order; ar; its window in beats
  copy: {
    hook: { en: "Your company's data is everywhere.", g: [], d: ['is', 'everywhere.'], ar: 'بيانات شركتك مبعثرة في كل مكان.', k0: 0, k1: 10 },
    problem: { en: 'When you need a quick answer, your system makes you wait.', g: [], d: ['your', 'system', 'makes', 'you', 'wait.'],
      ar: 'حين تحتاج إجابة سريعة، يجعلك نظامك تنتظر.', k0: 10, k1: 24 },
    c1: { en: 'Odoo, your files, your chats. One map.', g: ['One', 'map.'], d: [], ar: 'Odoo وملفاتك ومحادثاتك… في خريطة واحدة.', k0: 32, k1: 44 },
    c2: { en: 'You set the rules. Marsad watches.', g: ['Marsad', 'watches.'], d: [], ar: 'أنت تضع القواعد… ومرصد يراقب.', k0: 44, k1: 56 },
    c3: { en: 'What Marsad finds becomes a decision. With its evidence.', g: ['With', 'its', 'evidence.'], d: [],
      ar: 'ما يرصده مرصد يصبح قراراً… مع دليله.', k0: 56, k1: 70 },
    c4: { en: 'Approve or reject. Your call.', g: ['Your', 'call.'], d: [], ar: 'وافق أو ارفض… والقرار لك.', k0: 70, k1: 84 },
    c5: { en: 'Every decision, sealed in its Decision Passport.', g: ['Decision', 'Passport.'], d: [], ar: 'وكل قرار يُختم في جواز القرار.', k0: 84, k1: 96 },
    breath: { en: 'Marsad watches. You decide.', g: ['You', 'decide.'], d: [], ar: 'مرصد يراقب. وأنت تقرّر.', k0: 96, k1: 104 },
    end: { en: 'Book your demo.', g: [], d: [], ar: 'احجز عرضك التجريبي.', k0: 104, k1: 116 },
  },
};

const checks = [];
const check = (group, name, fn) => checks.push({ group, name, fn });

// seek to t and run fn(arg) in the page
const at = async (page, t, fn, arg) => page.evaluate(([t, src, arg]) => { window.SEEK(t); return (0, eval)('(' + src + ')')(arg); }, [t, fn.toString(), arg]);
// seek t0, t0+step, … up to t1 and run fn(arg) at each, in one call; returns the results
const sweep = async (page, t0, t1, step, fn, arg) => page.evaluate(([t0, t1, step, src, arg]) => {
  const f = (0, eval)('(' + src + ')'), out = [];
  for (let i = 0; t0 + i * step <= t1 + 1e-9; i++) { window.SEEK(t0 + i * step); out.push(f(arg)); }
  return out;
}, [t0, t1, step, fn.toString(), arg]);

// helpers installed in the page
const PAGE_HELPERS = () => {
  window.__vis = el => {
    if (!el) return 0;
    let o = 1;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity);
    }
    return o;
  };
  window.__words = el => el ? [...el.querySelectorAll('.en .w')].map(w => w.textContent).join(' ') : '';
};

/* ---------------- config, cuts, label, scale (Task 1) ---------------- */
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 60.5); eq(j.formats, ['16x9']); eq(j.music, SPEC.music);
  eq(j.sfx, SPEC.sfx); eq(j.sfx_level, -23);
});
check('config', 'page', async page => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm]), [60.5, 115]);
  ok(await page.evaluate(() => document.fonts.check('500 40px PlexAR') && document.fonts.check('500 76px Inter')));
});
check('cuts', 'on the beats', async page => {
  const ks = (await page.evaluate(() => window.CUTS)).map(c => c * 115 / 60);
  ok(ks.every(k => Math.abs(k - Math.round(k)) < 1e-6));
  eq(ks.map(Math.round), SPEC.cuts);
});
check('label', 'sample data through the app shots', async page => {
  const v = await sweep(page, B(31), B(97), 0.25, () => __vis(document.querySelector('.rx-label')));
  v.forEach((x, i) => {
    const t = B(31) + i * 0.25;
    if (t >= B(32) + 0.1 && t <= B(96) - 0.1) ok(x >= 0.9, `label hidden at ${t.toFixed(2)} s`);
    if (t < B(32) - 0.1 || t > B(96) + 0.6) ok(x < 0.02, `label shown at ${t.toFixed(2)} s`);
  });
});
check('scale', 'no image past its capture', async page => {      // Review Focus 3
  const bad = await sweep(page, 0, 60.5, 0.1, () => [...document.querySelectorAll('[data-ppx]')]
    .filter(e => __vis(e) > 0.01 && e.getBoundingClientRect().width > e.dataset.w * e.dataset.ppx * 1.04)
    .map(e => e.style.backgroundImage));
  eq(bad.flat(), []);
});

/* ---------------- lines, copy, the turn (Task 3) ---------------- */
function lineChecks(key) {   // one .jt per line; its emphasis; its Arabic; its holds; its window
  check(key, 'line ' + key, async page => {
    const L = SPEC.copy[key];
    const r = await sweep(page, B(L.k0) - 0.5, Math.min(B(L.k1) + 0.5, 60.5), 1 / 30, en => {
      const e = [...document.querySelectorAll('.jt')].find(j => __words(j) === en); if (!e) return null;
      const ws = [...e.querySelectorAll('.en .w')], ar = e.querySelector('.ar');
      return { g: ws.filter(w => w.classList.contains('g')).map(w => w.textContent.trim()),
               d: ws.filter(w => w.classList.contains('dim')).map(w => w.textContent.trim()),
               ar: ar.textContent, arPx: parseFloat(getComputedStyle(ar).fontSize), arOn: __vis(ar),
               enMax: __vis(e) * Math.max(...ws.map(w => +getComputedStyle(w).opacity)),
               enMin: __vis(e) * Math.min(...ws.map(w => +getComputedStyle(w).opacity)) };
    }, L.en);
    ok(r.some(Boolean), 'line not found');  const s = r.find(Boolean);
    eq(s.g, L.g || []); eq(s.d, L.d || []); eq(s.ar, L.ar);
    ok(L.ar.split(/\s+/).length <= 7); ok(s.arPx >= 36);
    const times = r.map((x, i) => B(L.k0) - 0.5 + i / 30);
    const shown = r.map(x => !!x && x.enMax > 0.05), full = r.map(x => !!x && x.enMin >= 0.95), arShown = r.map(x => !!x && x.arOn > 0.05);
    if (key !== 'end') { ok(longestRun(shown) / 30 >= 3.0, 'shown < 3 s'); ok(longestRun(full) / 30 >= 1.0, 'never formed for 1 s');
                         ok(longestRun(arShown) / 30 >= 1.3, 'Arabic < 1.3 s'); }
    ok(times.every((t, i) => !(shown[i] || arShown[i]) || (t >= B(L.k0) - 1e-3 && t <= B(L.k1) + 1e-3)), 'outside its segment');
  });
}
lineChecks('hook'); lineChecks('problem');
lineChecks('c1'); lineChecks('c2');
check('c12', 'Odoo starts its Arabic line', async page => {          // Review Focus 2
  const r = await at(page, B(40), () => { const ar = [...document.querySelectorAll('.jt .ar')].find(a => a.textContent.startsWith('Odoo'));
    const tn = ar.firstChild, all = document.createRange(), odoo = document.createRange();
    all.selectNodeContents(ar); odoo.setStart(tn, 0); odoo.setEnd(tn, 4);
    return [getComputedStyle(ar).direction, all.getBoundingClientRect().right, odoo.getBoundingClientRect().right]; });
  eq(r[0], 'rtl'); ok(Math.abs(r[1] - r[2]) <= 2);
});
check('c12', 'the real pages', async page => {
  const bg = (t) => at(page, t, () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  const a = await bg(B(35)); ok(a.includes('projects-base.png'));
  ok(['projects-f1.png', 'projects-f2.png', 'projects-f3.png', 'projects-f4.png'].every(f => a.includes(f)));
  ok((await bg(B(41))).includes('map.png'));
  const m = await bg(B(47)); ok(m.includes('monitors-base.png') && m.includes('monitors-rule.png'));
  ok((await bg(B(52.5))).includes('monitors-bell-pop.png'));
});
check('c12', 'the map lights its neighbours one per 8th', async page => {
  const want = ['INV-2291', 'INV-2318', 'طلب توريد عاجل — متاجر الواحة', 'عقد توريد سنوي — متاجر الواحة'];
  for (let i = 0; i < 4; i++) {
    const v = await at(page, B(40 + 0.5 * i) + 0.3, l => __vis(document.querySelector(`.hw-outline[data-label="${l}"]`)), want[i]);
    ok(v >= 0.9);
    const before = await at(page, B(40 + 0.5 * i) - 0.05, l => __vis(document.querySelector(`.hw-outline[data-label="${l}"]`)), want[i]);
    ok(before < 0.1);
  }
  ok(await at(page, B(39.5) + 0.3, () => __vis(document.querySelector('.hw-outline[data-label="متاجر الواحة"]'))) >= 0.9);
});
check('copy', 'no banned words, headings or Arabic-Indic digits', async page => {
  const txt = await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT,
    { acceptNode: n => n.parentElement.closest('script,style') ? 2 : 1 }); let s = ''; while (w.nextNode()) s += w.currentNode.data + '\n'; return s; });
  ok(!/real[- ]?time|executed|purchase order|forecast|sovereign|PDPL|unhackable|blockchain|certified|how it works|\bsteps?\b|\bAI\b/i.test(txt));
  ok(!/الوقت الفعلي|أمر شراء|تنبؤ|سيادي|كيف يعمل|الخطوة|الخطوات|الذكاء الاصطناعي/.test(txt));
  ok(!/[\u0660-\u0669\u06F0-\u06F9]/.test(txt));
});
check('intro', 'the mark lands without overshoot', async page => {
  const s = await sweep(page, B(23.5), B(28), 1 / 120, () => { const m = document.querySelector('#hw-mark');
    const v = /scale\(([\d.]+)\)/.exec(m.style.transform); return __vis(m) > 0.01 && v ? +v[1] : null; });
  ok(s.filter(v => v != null).every(v => v <= 1.0001));
  const i0 = Math.round((B(24) - B(23.5)) * 120), land = s.slice(i0, i0 + 90).filter(v => v != null);   // the 0.75 s landing
  ok(land.every((v, i) => i === 0 || v >= land[i - 1] - 1e-6));           // later it may shrink as it rises (48 s film)
});
check('intro', 'hero, chat and tiles', async page => {
  const h = await at(page, B(27), () => { const j = document.querySelector('.jh');
    return { v: __vis(j), t: j.textContent, ar: j.querySelector('.ar').textContent }; });
  ok(h.v >= 0.95); ok(h.t.includes('Marsad') && h.t.includes('changes that.')); eq(h.ar, 'مرصد يغيّر المعادلة.');
  const c = await at(page, B(16), () => { const q = document.querySelector('.ch-card .q'); return [q.textContent, __vis(q)]; });
  eq(c[0], 'وين وصل مخزون فرع الرياض؟'); ok(c[1] >= 0.95);
  const tiles = await at(page, B(4), () => [...document.querySelectorAll('.k-tile')].map(e => e.textContent));
  ok(tiles.length >= 6 && tiles.every(s => !/SAP|Salesforce|Oracle|Shopify|QuickBooks/.test(s)));
  const chips = await at(page, B(4), () => [...document.querySelectorAll('.jf')].map(e => e.textContent.trim()));
  eq(chips.sort(), ['invoices_q3.xlsx', 'sales_by_branch_q3.csv', 'ملخص مبيعات الربع الثالث.pdf', 'طلبات واتساب — سبتمبر'].sort());
  const gone = await at(page, B(24) + 0.05, () => [...document.querySelectorAll('.k-tile,.jf')].map(__vis));
  ok(gone.every(v => v < 0.05));                                     // all gathered into the mark as it lands on k24
});

/* ---------------- chapters 3 and 4 (Task 5) ---------------- */
lineChecks('c3'); lineChecks('c4');
check('c34', 'the decision and its evidence, one per beat', async page => {
  const bg = await at(page, B(58), () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  ok(bg.includes('decisions-base.png') && bg.includes('decisions-card.png'));
  for (let i = 1; i <= 4; i++) {
    const v = (t) => at(page, t, n => __vis(document.querySelector(`.hw-evidence[data-i="${n}"]`)), i);
    ok(await v(B(62 + i) - 0.05) < 0.1); ok(await v(B(62 + i) + 0.3) >= 0.9);
  }
});
async function pressCheck(page, p) {      // the press lands 0.15 s before its beat; the result shows from the beat
  const hit = await at(page, B(p.at) - 0.15, w => { const c = [...document.querySelectorAll('.jp-cur')].find(e => __vis(e) > 0.5);
    const r = c.getBoundingClientRect(), b = document.querySelector(`[data-press="${w}"]`).getBoundingClientRect();
    const x = r.left + 10, y = r.top + 5; return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }, p.target);
  ok(hit, 'cursor off ' + p.target);
  const res = (t) => at(page, t, w => __vis(document.querySelector(`[data-result="${w}"]`)), p.target);
  ok(await res(B(p.at) - 0.05) < 0.05); ok(await res(B(p.at) + 0.3) >= 0.5);
}
check('c34', 'presses on approve and confirm', async page => {
  const press = await page.evaluate(() => window.TIMING.press);
  for (const p of press.filter(p => p.target !== 'passport')) await pressCheck(page, p);
});

/* ---------------- chapter 5, the breath and the end (Task 6) ---------------- */
lineChecks('c5'); lineChecks('breath'); lineChecks('end');
check('c5end', 'the passport and its seal', async page => {
  const press = (await page.evaluate(() => window.TIMING.press)).find(p => p.target === 'passport');
  eq(press.at, 87); await pressCheck(page, press);
  const bg = await at(page, B(92.5), () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  ok(bg.includes('passport-base.png') && bg.includes('passport-seal.png'));
});
check('c5end', 'the last frame', async page => {                   // Review Focus 5
  const f = await at(page, 60.5 - 1 / 30, () => ({
    end: ['.jcap', '.jmk', '.jbook', '.jft'].map(s => __vis(document.querySelector(s))),
    url: document.querySelector('.jcap').textContent.trim(),
    book: document.querySelector('.jbook').textContent, ftr: document.querySelector('.jft').textContent.replace(/\s+/g, ' ') }));
  ok(f.end.slice(0, 3).every(v => v >= 0.95) && f.end[3] >= 0.5);   // the footer settles at 0.55, as approved
  eq(f.url, 'marsadnasl.com'); ok(f.book.includes('Book your demo') && f.book.includes('احجز عرضك التجريبي'));
  eq(f.ftr, 'NASL TECHNOLOGIES · RIYADH');
  const leak = await sweep(page, B(98), 60.5, 0.1, () =>
    [...document.querySelectorAll('[data-ppx], #hw-strip, #hw-thread, .rx-label')].filter(e => __vis(e) > 0.02).length);
  ok(leak.every(n => n === 0));
  const book = await sweep(page, B(104), 60.5, 1 / 30, () => __vis(document.querySelector('.jbook')));
  ok(book.filter(v => v >= 0.95).length / 30 >= 2.5);              // quality-bar: the end holds 2.5 s or more
});

/* ---------------- the step strip and the thread (Task 7) ---------------- */
const PILLS = [['1', 'Connect', 'الربط'], ['2', 'Watch', 'المراقبة'], ['3', 'Recommend', 'التوصية'], ['4', 'Approve', 'الموافقة'], ['5', 'Seal', 'الختم']];
const pills = () => [...document.querySelectorAll('#hw-strip .hw-pill')].map(p => ({
  on: p.classList.contains('on'), past: p.classList.contains('past'), r: p.getBoundingClientRect().toJSON(),
  t: [p.querySelector('.n').textContent, p.querySelector('.en').textContent, p.querySelector('.ar').textContent],
  px: [parseFloat(getComputedStyle(p.querySelector('.en')).fontSize), parseFloat(getComputedStyle(p.querySelector('.ar')).fontSize)] }));
check('strip', 'words and sizes', async page => {
  const p = await at(page, B(36), pills); eq(p.map(x => x.t), PILLS); ok(p.every(x => x.px[1] >= x.px[0]));
});
check('strip', 'when it shows', async page => {
  const v = (t) => at(page, t, () => __vis(document.querySelector('#hw-strip')));
  ok(await v(B(27.9)) < 0.02); ok(await v(B(36)) >= 0.95); ok(await v(B(98) + 0.05) < 0.02);
});
check('strip', 'the turn: lit one per 8th, then into the foot', async page => {
  for (let i = 0; i < 5; i++) { ok(!(await at(page, B(28 + 0.5 * i) - 0.05, pills))[i].on); ok((await at(page, B(28 + 0.5 * i) + 0.05, pills))[i].on); }
  const s = await at(page, B(32) + 0.05, () => document.querySelector('#hw-strip').getBoundingClientRect().toJSON());
  ok(s.bottom <= 1026 + 1 && s.bottom >= 960 && Math.abs((s.left + s.right) / 2 - 960) <= 4 && s.left >= 54 && s.right <= 1866);
  const u = await at(page, B(30.2), () => document.querySelector('#hw-strip').getBoundingClientRect().toJSON());
  ok(u.left >= 54 && u.right <= 1866 && u.top >= 780, 'turn state off the safe area or over the hero');
});
check('strip', 'the current step per chapter', async page => {
  const ch = (await page.evaluate(() => window.TIMING.ch));
  for (const c of ch) { const p = await at(page, B((c.k0 + c.k1) / 2), pills); eq(p.length, 5);
    p.forEach((x, i) => { eq(x.on, i === c.n - 1); eq(x.past, i < c.n - 1); }); }
  const b = await at(page, B(96.5), pills); eq(b.length, 5); ok(b.every(x => x.on));
});
check('strip', 'the past steps keep their edge through the k96 cut', async page => {   // §5.5: it doesn't cut with the shots
  for (const t of [B(96) - 1 / 30, B(96) + 1 / 30]) { const p = await at(page, t, pills); eq(p.length, 5);
    p.slice(0, 4).forEach((x, i) => ok(x.past, `pill ${i + 1} loses its lit edge at ${t.toFixed(3)} s`)); }
});
check('strip', 'the light runs only in each chapter\'s last beat', async page => {
  for (const k of [44, 56, 70, 84]) { const lt = (t) => at(page, t, () => __vis(document.querySelector('#hw-strip .lt')));
    ok(await lt(B(k - 0.5)) >= 0.5); ok(await lt(B(k - 3)) < 0.05); }
});
check('thread', 'on its targets, one way', async page => {      // Review Focus 4
  const ch = await page.evaluate(() => window.TIMING.ch);
  const headAnd = ([sel, i]) => { const hd = document.querySelector('#hw-thread-head'), h = hd.getBoundingClientRect();
    const t = sel ? document.querySelectorAll(sel)[i].getBoundingClientRect().toJSON() : null;
    return { x: (h.left + h.right) / 2, y: (h.top + h.bottom) / 2, v: __vis(hd), t }; };
  const inside = (p, m) => p.x >= p.t.left - m && p.x <= p.t.right + m && p.y >= p.t.top - m && p.y <= p.t.bottom + m;
  for (const c of ch) {
    ok(inside(await at(page, B(c.arrive), headAnd, [`[data-thread-in="${c.n}"]`, 0]), 24), `head off target ${c.n}`);
    ok(inside(await at(page, B(c.out + 1), headAnd, ['#hw-strip .hw-pill', c.n - 1]), 12), `head off pill ${c.n}`);
    const up = (await sweep(page, B(c.k0) + 0.02, B(c.arrive), 1 / 30, headAnd, [null])).filter(h => h.v > 0.5);
    const down = (await sweep(page, B(c.out), B(c.out + 1), 1 / 30, headAnd, [null])).filter(h => h.v > 0.5);
    ok(up.every((h, i) => i === 0 || h.y <= up[i - 1].y + 0.5), `rise ${c.n} not one way`);
    ok(down.every((h, i) => i === 0 || h.y >= down[i - 1].y - 0.5), `descent ${c.n} not one way`);
    ok((await at(page, B(c.arrive + 2), headAnd, [null])).v < 0.05, `thread lingers ${c.n}`);
  }
});
check('thread', 'the strip\'s light starts where the descent lands', async page => {   // chapters 1-4: one hand-off, no jump
  const ch = (await page.evaluate(() => window.TIMING.ch)).filter(c => c.n < 5);
  const ctr = sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect();
    return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, v: __vis(e) }; };
  for (const c of ch) {
    const h = await at(page, B(c.out + 1), ctr, '#hw-thread-head'), l = await at(page, B(c.out + 1) + 0.05, ctr, '#hw-strip .lt');
    ok(h.v >= 0.5 && l.v >= 0.05, `chapter ${c.n}: the head or the light is not showing`);
    const d = Math.hypot(h.x - l.x, h.y - l.y);
    ok(d <= 40, `chapter ${c.n}: the light starts ${d.toFixed(0)} px from where the thread lands`);
  }
});
check('layout', 'lines clear of the label and the strip, inside the safe area', async page => {   // Review Focus 1
  const bad = await sweep(page, 0, 60.5, 0.1, () => {
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const shown = s => [...document.querySelectorAll(s)].filter(e => __vis(e) > 0.05).map(e => e.getBoundingClientRect());
    const tr = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };  // the text, not its block
    const lines = [...document.querySelectorAll('.jt .en .w, .jt .ar, .jh .big.m, .jh .sm, .jh .ar')]
      .filter(e => __vis(e) > 0.05).map(tr);
    const others = [...shown('.rx-label'), ...shown('#hw-strip')];
    return lines.filter(l => l.left < 54 || l.right > 1866 || others.some(o => hit(l, o))).length;
  });
  ok(bad.every(n => n === 0));
});

/* ---------------- runner ---------------- */
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + PAGE);
  await page.waitForFunction('typeof window.SEEK === "function"');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(PAGE_HELPERS);
  if (args.includes('--print-cuts')) {
    console.log((await page.evaluate(() => window.CUTS)).map(c => c.toFixed(3)).join(','));
    await browser.close(); return;
  }
  const groups = args.length ? args : ['all'];
  let fails = 0;
  for (const c of checks) {
    if (!groups.includes('all') && !groups.includes(c.group)) continue;
    try { await c.fn(page); console.log(`PASS ${c.group}/${c.name}`); }
    catch (e) { fails++; console.log(`FAIL ${c.group}/${c.name}: ${String(e.message).split('\n')[0]}`); }
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
