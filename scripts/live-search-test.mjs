import { chromium } from 'playwright';

const URL = 'https://amrgoma813.github.io/newskin/store/category/';
const b = await chromium.launch();
const out = {};
for (const [vp, w, mob] of [['1440', 1440, false], ['390', 390, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob });
  const p = await c.newPage();
  const bad = [];
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  p.on('console', m => { if (m.type() === 'error') bad.push('console: ' + m.text().slice(0, 100)); });
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  await p.click('#search');
  await p.waitForSelector('.pagefind-ui__search-input', { timeout: 25000 });
  const res = {};
  for (const q of ['رخام', 'NS-MRB-0001', 'زهور']) {
    await p.fill('.pagefind-ui__search-input', '');
    await p.fill('.pagefind-ui__search-input', q);
    await p.waitForTimeout(2600);
    res[q] = await p.evaluate(() => ({
      msg: [...document.querySelectorAll('.pagefind-ui__message')].map(e => e.innerText).join(' | '),
      n: document.querySelectorAll('.pagefind-ui__result').length,
      titles: [...document.querySelectorAll('.pagefind-ui__result-title')].slice(0, 4).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 70)),
    }));
  }
  out[vp] = { searches: res, bad: bad.slice(0, 6) };
  await p.screenshot({ path: `/downloads/newskin/previews/live-search-${vp}.png`, fullPage: false });
  await c.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
