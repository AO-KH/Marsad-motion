// Capture the real ROBOTAT screens the film shows, from the client's front end with sample data (app/mock.js).
// usage: node films/robotat-erp-intro/app/shoot.js [key ...]      (all states, or only the keys given)
//   The front end (the client's ROBOTAT-FRONTEND-main, not in this repo) must answer at BASE (default
//   http://localhost:3100): npm ci, npx next build, npx next start -p 3100. Its API is never called: every /api/v1
//   request is answered here from app/mock.js.
// Writes films/robotat-erp-intro/pages/<key>.png at DPR (default 3: a 1440 px page is 4320 px wide, sharp in close-ups)
// and pages/shots.json: each state's window size and the boxes (CSS px) of the parts the film points at.
// CSS transitions and animations are switched off, so every still is the settled state.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const mock = require('./mock.js');
const mockAr = require('./mock_ar.js');   // Arabic names and descriptions for the Arabic states
const BASE = process.env.BASE || 'http://localhost:3100';
const DPR = +(process.env.DPR || 3);
const CHROME = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const OUT = path.join(__dirname, '..', 'pages');
fs.mkdirSync(OUT, { recursive: true });

const sel = (p, i) => p.locator('main select').nth(i);
const tab = (p, name) => p.getByRole('tab', { name }).or(p.getByRole('button', { name, exact: true })).first();
const W = 1440, H = 900;
const chip = (text, n = 0) => async p => p.evaluate(([text, n]) => {   // the box of a pill: the parent of its label
  const hits = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && e.textContent.trim() === text);
  const e = hits[n] && hits[n].parentElement; if (!e) return null;
  const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };
}, [text, n]);
const card = (text, n = 0) => async p => p.evaluate(([text, n]) => {
  const hits = [...document.querySelectorAll('main *, [role=dialog] *')].filter(e => e.children.length === 0 && e.textContent.trim().startsWith(text));
  let e = hits[n]; if (!e) return null;
  for (let a = e; a && a !== document.body; a = a.parentElement) {
    const c = getComputedStyle(a);
    if (parseFloat(c.borderTopLeftRadius) >= 6 && (parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none')) { e = a; break; }
  }
  const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };
}, [text, n]);

// key, url, size, lang, auth (false: signed out), before (mock state), run (actions), boxes (name -> locator)
const STATES = [
  { key: 'login', url: '/login', auth: false,
    boxes: { hero: p => p.locator('text=Make every hectare').first(), form: p => p.locator('form').first(),
      email: p => p.locator('input[type=email]'), password: p => p.locator('input[type=password]'),
      signin: p => p.getByRole('button', { name: 'Sign in' }) } },
  { key: 'login_filled', url: '/login', auth: false,
    run: async p => { await p.locator('input[type=email]').fill('omer@robotat.sa'); await p.locator('input[type=password]').fill('robotat-2026'); },
    boxes: { signin: p => p.getByRole('button', { name: 'Sign in' }) } },
  { key: 'dash', url: '/dashboard', size: [W, 1180],
    boxes: { greet: p => p.getByText('Good morning').first(), k1: card('Total sites'), k2: card('Runs this month'), k3: card('Area this month'), k4: card('HSE incidents'),
      pulseCard: card('Operations pulse'), readyCard: card('Fleet readiness'), attention: card('Needs attention'), rate: card('Measured Mowing rate'),
      newrun: p => p.getByRole('link', { name: 'New run' }).or(p.getByRole('button', { name: 'New run' })).first(),
      pulse: p => p.locator('text=Operations pulse').first(), readiness: p => p.locator('text=Fleet readiness').first(),
      lang: p => p.locator('header select').first() } },
  { key: 'dash_ar', url: '/dashboard', lang: 'ar', size: [W, 1180],
    boxes: { greet: p => p.locator('h1').first(), lang: p => p.locator('header select').first(), k1: card('إجمالي المواقع'),
      pulseCard: card('نبض العمليات') } },
  { key: 'new_0', url: '/runs/new', size: [W, 1500],
    boxes: { site: p => sel(p, 0), plot: p => sel(p, 1), task: p => sel(p, 2), veg: p => sel(p, 3), title: p => p.locator('h1, h2').filter({ hasText: 'Create a new run' }).first() } },
  { key: 'new_1', url: '/runs/new', size: [W, 1500], run: async p => { await sel(p, 0).selectOption('WC6Q'); await p.waitForTimeout(400); } },
  { key: 'new_2', url: '/runs/new', size: [W, 1500], run: async p => { await sel(p, 0).selectOption('WC6Q'); await p.waitForTimeout(400); await sel(p, 1).selectOption('PLOT_001'); } },
  { key: 'new_3', url: '/runs/new', size: [W, 1500], run: async p => { await sel(p, 0).selectOption('WC6Q'); await p.waitForTimeout(400); await sel(p, 1).selectOption('PLOT_001');
      await sel(p, 2).selectOption('MOW'); await sel(p, 3).selectOption({ index: 1 }); },
    boxes: { create: p => p.locator('main form button').last(), form: p => p.locator('main form').first() } },
  { key: 'run', url: '/runs/WC6Q_MOW_LGT_R014',
    boxes: { title: p => p.locator('h1').first(), k1: card('Completed area'), k2: card('Throughput'), k3: card('Uptime'), k4: card('Run score'),
      checklist: p => tab(p, 'Checklist'), progress: card('Run progress'), info: card('Run information') } },
  { key: 'check_0', url: '/runs/WC6Q_MOW_LGT_R014', size: [W, 1760], before: () => { mock.state.answered = 0; },
    run: async p => { await tab(p, 'Checklist').click(); await p.waitForTimeout(600); },
    boxes: Object.fromEntries([['panel', card('Pre/post checklist')], ['count', p => p.locator('text=items answered').first()],
      ...['PRE_01', 'PRE_02', 'PRE_03', 'PRE_04', 'PRE_05', 'PRE_06', 'PRE_07', 'POST_01', 'POST_02', 'POST_03', 'POST_04', 'POST_05', 'POST_06'].map(c => [c, card(c + ' ·')])]) },
  { key: 'check_13', url: '/runs/WC6Q_MOW_LGT_R014', size: [W, 1760], before: () => { mock.state.answered = 13; },
    run: async p => { await tab(p, 'Checklist').click(); await p.waitForTimeout(600); } },
  { key: 'robot', url: '/robots/SHADDAD-01',
    boxes: { readiness: card('Readiness'), ready: card('Availability', 0), r1: chip('Availability', 1), r2: chip('Equipment'), r3: chip('Battery'), r4: chip('Calibration'),
      health: card('Health score'), title: p => p.locator('h1').first() } },
  { key: 'robots', url: '/robots' },
  { key: 'alerts', url: '/field-alerts', boxes: { a1: card('Frost risk'), a2: card('High wind'), a3: card('Irrigation need'), title: p => p.locator('h1').first() } },
  { key: 'baselines', url: '/baselines', boxes: { table: card('BL-MOW-001'), row1: p => p.locator('tr').filter({ hasText: 'BL-MOW-001' }).first(),
      title: p => p.locator('h1').first() } },
  { key: 'reports', url: '/reports', before: () => { mock.state.shares = []; },
    boxes: { row: p => p.locator('text=RPT-WC6Q-0007').first() } },
  { key: 'report_dialog', url: '/reports', before: () => { mock.state.shares = []; },
    run: async p => { await p.locator('text=RPT-WC6Q-0007').first().click(); await p.waitForTimeout(900); },
    boxes: { dialog: p => p.getByRole('dialog'), share: p => p.getByRole('button', { name: 'Create share link' }), docs: card('Documents') } },
  { key: 'report_shared', url: '/reports', before: () => { mock.state.shares = []; },
    run: async p => { await p.locator('text=RPT-WC6Q-0007').first().click(); await p.waitForTimeout(900);
      await p.getByRole('button', { name: 'Create share link' }).click(); await p.waitForTimeout(900); },
    boxes: { dialog: p => p.getByRole('dialog'), url: p => p.getByRole('dialog').locator('input').first() } },
  // the Arabic-first film (films/robotat-erp-intro-2): the same screens in Arabic, with Arabic sample data (app/mock_ar.js)
  ...arStates(),
];
function arStates() {
  const L = { lang: 'ar' }, CHECK_AR = 'قائمة التحقق';
  const fill = async p => { await p.locator('input[type=email]').fill('omer@robotat.sa'); await p.locator('input[type=password]').fill('robotat-2026'); };
  const site = async p => { await sel(p, 0).selectOption('WC6Q'); await p.waitForTimeout(400); };
  const openCheck = async p => { await tab(p, CHECK_AR).click(); await p.waitForTimeout(600); };
  const openReport = async p => { await p.locator('text=RPT-WC6Q-0007').first().click(); await p.waitForTimeout(900); };
  const codes = ['PRE_01', 'PRE_02', 'PRE_03', 'PRE_04', 'PRE_05', 'PRE_06', 'PRE_07', 'POST_01', 'POST_02', 'POST_03', 'POST_04', 'POST_05', 'POST_06'];
  return [
    { key: 'ar_login_filled', url: '/login', auth: false, ...L, run: fill,
      boxes: { hero: p => p.locator('text=اجعل كل هكتار').first(), form: p => p.locator('form').first(),
        signin: p => p.getByRole('button', { name: 'تسجيل الدخول' }) } },
    { key: 'ar_dash', url: '/dashboard', ...L, size: [W, 1180],
      boxes: { greet: p => p.getByText('صباح الخير').first(), k1: card('إجمالي المواقع'), k2: card('العمليات هذا الشهر'),
        k3: card('المساحة هذا الشهر'), k4: card('حوادث السلامة'), pulseCard: card('نبض العمليات'), readyCard: card('جاهزية الأسطول'),
        attention: card('بحاجة إلى انتباه'), rate: card('المعدل المقاس'),
        newrun: p => p.getByRole('link', { name: 'عملية جديدة' }).or(p.getByRole('button', { name: 'عملية جديدة' })).first(),
        lang: p => p.locator('header select').first() } },
    { key: 'ar_new_0', url: '/runs/new', ...L, size: [W, 1500],
      boxes: { site: p => sel(p, 0), plot: p => sel(p, 1), task: p => sel(p, 2), veg: p => sel(p, 3),
        title: p => p.locator('h1, h2').filter({ hasText: 'إنشاء عملية جديدة' }).first() } },
    { key: 'ar_new_1', url: '/runs/new', ...L, size: [W, 1500], run: site },
    { key: 'ar_new_2', url: '/runs/new', ...L, size: [W, 1500], run: async p => { await site(p); await sel(p, 1).selectOption('PLOT_001'); } },
    { key: 'ar_new_3', url: '/runs/new', ...L, size: [W, 1500], run: async p => { await site(p); await sel(p, 1).selectOption('PLOT_001');
        await sel(p, 2).selectOption('MOW'); await sel(p, 3).selectOption({ index: 1 }); },
      boxes: { create: p => p.locator('main form button').last(), form: p => p.locator('main form').first() } },
    { key: 'ar_run', url: '/runs/WC6Q_MOW_LGT_R014', ...L,
      boxes: { title: p => p.locator('h1').first(), k1: card('المساحة المكتملة'), k2: card('الإنتاجية'), k3: card('وقت التشغيل'),
        k4: card('تقييم العملية'), checklist: p => tab(p, CHECK_AR), progress: card('تقدم العملية'), info: card('معلومات العملية') } },
    { key: 'ar_check_0', url: '/runs/WC6Q_MOW_LGT_R014', ...L, size: [W, 1760], before: () => { mock.state.answered = 0; }, run: openCheck,
      boxes: Object.fromEntries([['panel', card('قائمة التحقق قبل/بعد')], ['count', p => p.locator('text=تمت الإجابة').first()],
        ...codes.map(c => [c, card(c + ' ·')])]) },
    { key: 'ar_check_13', url: '/runs/WC6Q_MOW_LGT_R014', ...L, size: [W, 1760], before: () => { mock.state.answered = 13; }, run: openCheck },
    { key: 'ar_robot', url: '/robots/SHADDAD-01', ...L,
      boxes: { readiness: card('الجاهزية'), ready: card('التوفر', 0), r1: chip('التوفر', 1), r2: chip('المعدات'), r3: chip('البطارية'),
        r4: chip('المعايرة'), health: card('درجة الصحة'), title: p => p.locator('h1').first() } },
    { key: 'ar_alerts', url: '/field-alerts', ...L,
      boxes: { a1: card('خطر الصقيع'), a2: card('رياح شديدة'), a3: card('احتياج الري'), title: p => p.locator('h1').first() } },
    { key: 'ar_baselines', url: '/baselines', ...L,
      boxes: { table: card('BL-MOW-001'), row1: p => p.locator('tr').filter({ hasText: 'BL-MOW-001' }).first(), title: p => p.locator('h1').first() } },
    { key: 'ar_report_dialog', url: '/reports', ...L, before: () => { mock.state.shares = []; }, run: openReport,
      boxes: { dialog: p => p.getByRole('dialog'), share: p => p.getByRole('button', { name: 'إنشاء رابط مشاركة' }), docs: card('المستندات') } },
    { key: 'ar_report_shared', url: '/reports', ...L, before: () => { mock.state.shares = []; },
      run: async p => { await openReport(p); await p.getByRole('button', { name: 'إنشاء رابط مشاركة' }).click(); await p.waitForTimeout(900); },
      // in the Arabic page the link's field is right-to-left, which moves its leading "/" to the far end
      // ("api/v1/…/k7Q2mXa9Rt/"): the capture sets the link and token fields left-to-right, still aligned right
      css: '[role=dialog] input{direction:ltr!important;text-align:right!important}',
      boxes: { dialog: p => p.getByRole('dialog'), url: p => p.getByRole('dialog').locator('input').first() } },
  ];
}

(async () => {
  const only = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: CHROME });
  const shots = fs.existsSync(path.join(OUT, 'shots.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'shots.json'), 'utf8')) : { dpr: DPR, states: {} };
  shots.dpr = DPR;
  for (const s of STATES) {
    if (only.length && !only.includes(s.key)) continue;
    const [w, h] = s.size || [W, H];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: DPR, locale: s.lang === 'ar' ? 'ar' : 'en-GB',
      timezoneId: 'Asia/Riyadh' });
    if (s.auth !== false) await ctx.addInitScript(mock.initScript, { lang: s.lang || 'en' });
    else await ctx.addInitScript(lang => { try { localStorage.setItem('robotat.locale', lang); } catch (e) {} }, s.lang || 'en');
    const log = [];
    await ctx.route('**/api/v1/**', async route => {
      const req = route.request(), u = new URL(req.url()), p = u.pathname.replace(/^\/api\/v1/, '');
      const r = mock.handle(req.method(), p, u.searchParams, req.postData());
      if (r && s.lang === 'ar') r.json = mockAr.tr(r.json);
      if (!r) log.push(`${req.method()} ${p}${u.search}`);
      return route.fulfill({ status: r ? (r.status || 200) : 404, contentType: 'application/json',
        body: JSON.stringify(r ? r.json : { error: { code: 'NOT_FOUND', message: 'no sample data' } }) });
    });
    if (s.before) s.before();
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log(`  ${s.key}: page error ${e.message.slice(0, 160)}`));
    await page.goto(BASE + s.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);
    if (s.run) await s.run(page);
    // the client asked for NASL's N mark to come off the ROBOTAT wordmark: the app's Brand lockup (sidebar, sign-in) is
    // [N mark] ROBOTAT, so the mark (aria-label "Robotat"; the wordmark's is "ROBOTAT") is hidden in every capture
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' +
      'svg[aria-label="Robotat"]{display:none!important}' + (s.css || '') });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.mouse.move(w - 2, h - 2);
    await page.screenshot({ path: path.join(OUT, `${s.key}.png`) });
    const boxes = {};
    for (const [name, fn] of Object.entries(s.boxes || {})) {
      const v = fn(page), b = v && typeof v.then === 'function' ? await v.catch(() => null) : await v.first().boundingBox().catch(() => null);
      if (!b) { console.log(`  ${s.key}: no box for ${name}`); continue; }
      boxes[name] = { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
    }
    shots.states[s.key] = { width: w, height: h, lang: s.lang || 'en', boxes };
    console.log(`${s.key}: ${w}x${h} @${DPR}x, boxes ${Object.keys(boxes).join(', ') || '-'}${log.length ? '\n  no sample data for: ' + [...new Set(log)].join(', ') : ''}`);
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(shots, null, 1));
  // pages.js (loaded before film.js): the logo's paths and every state's size and boxes
  fs.writeFileSync(path.join(__dirname, '..', 'pages.js'), '// generated by app/shoot.js: the Robotat logo paths (assets/logo-paths.js) and pages/shots.json\n' +
    fs.readFileSync(path.join(__dirname, '..', 'assets', 'logo-paths.js'), 'utf8') + 'window.RB_SHOTS = ' + JSON.stringify(shots) + ';\n');
  await browser.close();
})();
