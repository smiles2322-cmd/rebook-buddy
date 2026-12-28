
import { chromium } from '/workspace/hotel-aurelian-puzzle-night/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const base = process.argv[2] || 'https://rebook-buddy.vercel.app';
const RAW = '/workspace/rebook-buddy-prep/raw';
fs.mkdirSync(RAW, { recursive: true });
const devices = [
  { key: 'iphone-6.9', w: 440, h: 956, dsf: 3 },
  { key: 'iphone-6.5', w: 414, h: 896, dsf: 3 },
  { key: 'ipad-13', w: 1032, h: 1376, dsf: 2 },
  { key: 'pay', w: 430, h: 932, dsf: 3 },
];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
for (const d of devices) {
  const ctx = await b.newContext({ viewport: { width: d.w, height: d.h }, deviceScaleFactor: d.dsf, isMobile: d.key !== 'ipad-13', hasTouch: true, colorScheme: 'dark' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(d.key + ' ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(d.key + ' console ' + m.text()); });
  const shot = async (n) => { await p.waitForTimeout(3200); await p.screenshot({ path: RAW + '/' + d.key + '-' + n + '.png' }); };
  await p.goto(base + '/?nosw', { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  if (await p.locator('#tour').evaluate(e => e.open)) await p.click('#tourSkip');
  await shot('01-your-flight-empty');
  await p.click('#btnExample');
  await shot('02-example-flight');
  await p.click('#btnCancelled');
  await p.waitForTimeout(400);
  for (let i = 0; i < 4; i++) { await p.click('#btnStep'); await p.waitForTimeout(120); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('03-rebooking-line');
  await p.click('#tabbar button[data-view="rescue"]');
  await p.waitForTimeout(500);
  await p.click('#t-flight');
  await p.waitForTimeout(700);
  const alt = p.locator('#altList .alt').first();
  if (await alt.count()) await alt.click();
  await shot('04-checklist-next-flight');
  await p.click('#t-flight');
  await p.click('#t-voucher');
  await p.locator('#t-voucher').scrollIntoViewIfNeeded();
  await shot('05-vouchers-rights');
  await p.click('#tabbar button[data-view="call"]');
  await p.waitForTimeout(300);
  await p.click('#btnHold'); await p.waitForTimeout(73000);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('06-call-helper');
  await p.click('#tabbar button[data-view="chat"]');
  await p.waitForTimeout(300);
  await p.fill('#chatIn', 'Can I get a hotel tonight?');
  await p.click('#chatForm button[type="submit"]');
  await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('07-ask-buddy');
  await p.goto(base + '/?nosw&paywall', { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  if (await p.locator('#tour').evaluate(e => e.open)) { await p.click('#tourSkip'); await p.waitForTimeout(300); }
  await shot('08-paywall');
  await ctx.close();
}
console.log('errors', JSON.stringify(errs));
await b.close();
