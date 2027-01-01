import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test('keyboard-only brief export at ' + viewport.width + 'px', async (t) => {
    const browser = await chromium.launch({ channel: 'chrome' });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport });
    await page.goto('http://127.0.0.1:' + (process.env.TEST_PORT || 8000));

    // Never focus a control programmatically: it must be reachable with Tab.
    async function tabTo(id) {
      for (let step = 0; step < 12; step++) {
        await page.keyboard.press('Tab');
        if (await page.locator('#' + id + ':focus').count()) return;
      }
      assert.fail('Tab did not reach #' + id);
    }

    const download = page.getByRole('button', { name: 'Download brief' });
    assert.ok(await download.isDisabled());
    await tabTo('role');
    await page.keyboard.type('Demo engineer');
    await tabTo('requirements');
    await page.keyboard.type('Write tests');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Document APIs');
    await tabTo('evidence');
    await page.keyboard.type('1 | Tested a sample parser');

    await tabTo('map');
    await page.keyboard.press('Enter');
    assert.ok(await download.isEnabled());
    await tabTo('export');
    const pending = page.waitForEvent('download', { timeout: 5000 });
    await page.keyboard.press('Space');
    const file = await pending;

    assert.equal(file.suggestedFilename(), 'application-brief.md');
    const brief = await readFile(await file.path(), 'utf8');
    assert.match(brief, /^# Application brief — Demo engineer/m);
    assert.match(brief, /### Write tests\s+- Tested a sample parser/);
    assert.match(brief, /## Gaps to address\s+- Document APIs/);
  });
}
