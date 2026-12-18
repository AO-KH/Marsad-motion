// Probe: which API calls does each ROBOTAT screen make? Visits routes with a logging mock (unknown calls get [] or {}).
// usage: node probe.js /dashboard /runs/new ...   (the front end must answer at BASE, default http://localhost:3100)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:3100';
const CHROME = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const mock = require('./mock.js');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(mock.initScript, mock.initArgs || {});
  const calls = [];
  await ctx.route('**/api/v1/**', async route => {
    const req = route.request(), u = new URL(req.url());
    const p = u.pathname.replace(/^\/api\/v1/, '');
    const r = mock.handle(req.method(), p, u.searchParams, req.postData());
    calls.push(`${r ? 'ok ' : 'NEW'} ${req.method()} ${p}${u.search}`);
    if (r) return route.fulfill({ status: r.status || 200, contentType: 'application/json', body: JSON.stringify(r.json) });
    const list = /\/$/.test(p) || /(s|ies|list|all|waiting|pending|timeseries)$/.test(p);
    return route.fulfill({ status: 200, contentType: 'application/json', body: list ? '[]' : '{}' });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => calls.push('PAGE ERROR ' + e.message.slice(0, 200)));
  for (const r of process.argv.slice(2)) {
    calls.length = 0;
    await page.goto(BASE + r, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const shot = path.join(process.env.OUT || '/tmp', 'probe' + r.replace(/[^a-z0-9]+/gi, '_') + '.png');
    await page.screenshot({ path: shot });
    console.log(`== ${r} -> ${page.url().replace(BASE, '')}\n  ` + [...new Set(calls)].join('\n  '));
  }
  await browser.close();
})();
