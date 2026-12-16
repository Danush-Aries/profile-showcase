const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {chromium} = require('playwright');
const html = readFileSync('index.html', 'utf8');

(async () => {
  const browser = await chromium.launch();
  try {
    for (const limited of [false, true]) {
      const page = await browser.newPage({reducedMotion: 'reduce'});
      const errors = [];
      page.on('pageerror', err => errors.push(String(err)));
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.hostname === 'portfolio.test') {
          return route.fulfill({contentType:'text/html', body:html});
        }
        if (url.hostname !== 'api.github.com') return route.abort();
        if (limited) return route.fulfill({status:403, json:{}});
        const fixture = url.pathname.endsWith('/repos')
          ? [{name:'route-arena', description:'<b>plain text</b>', stargazers_count:2,
              language:'Python', updated_at:'2026-03-01T12:00:00Z'}]
          : {public_repos:1, followers:1, following:2};
        return route.fulfill({json:fixture});
      });
      await page.goto('https://portfolio.test/');
      if (limited) {
        await page.locator('#reposStatus').getByText(/could not reach/).waitFor();
        assert.equal(await page.locator('#repos a').count(), 1);
      } else {
        await page.locator('#repos .repo').waitFor();
        assert.equal(await page.locator('.repo p').textContent(), '<b>plain text</b>');
        assert.equal(await page.locator('.repo b').count(), 0);
        assert.equal(await page.locator('.repo a').getAttribute('href'),
          'https://github.com/Danush-Aries/route-arena');
      }
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({width, height:900});
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'Horizontal overflow at '+width);
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('Passed: GitHub success and rate limit, desktop and mobile widths');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
