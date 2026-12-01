import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  resources,
  ready,
  omitApprovedShadows,
  alignRuntimeLabels,
  applyApprovedIcons,
  compareScreenshots,
} from '../support/browser';

test('visual comparison accepts identical pixels and detects a one-pixel panel shift', async ({
  page,
}) => {
  await resources(page);
  await ready(page);
  const original = await page
    .locator('.dock')
    .screenshot({ animations: 'disabled' });
  expect((await compareScreenshots(page, original, original)).matches).toBe(
    true,
  );
  await page.locator('#content-host').evaluate((host) => {
    host.style.transform = 'translateX(1px)';
  });
  const shifted = await page
    .locator('.dock')
    .screenshot({ animations: 'disabled' });
  expect((await compareScreenshots(page, original, shifted)).matches).toBe(
    false,
  );
});

for (const width of [1440, 390, 320]) {
  test(`service, contact and article panels match frozen design at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await resources(page);
    await ready(page);
    const reference = await page.context().newPage();
    await reference.setViewportSize({ width, height: 900 });
    await resources(reference);
    await reference.route('**/avatar.png', (route) =>
      route.fulfill({
        path: resolve('docs/design/prototypes/avatar.png'),
        contentType: 'image/png',
      }),
    );
    await reference.route('**/__baseline', async (route) =>
      route.fulfill({
        body: (
          await readFile('docs/design/prototypes/video-first-v3.html', 'utf8')
        ).replace(
          '   <div class="footer-item filing" id="filing">',
          '    <a class="footer-item" data-footer-item="privacy" data-privacy-link href="/privacy.html">隐私政策</a>' +
            '\n   <div class="footer-item filing" id="filing">',
        ),
        contentType: 'text/html',
      }),
    );
    await reference.goto('/__baseline');
    await expect(reference.locator('#boot')).toBeHidden();
    await reference.addStyleTag({
      content: '.brand img { border-radius: 0 !important }',
    });
    await expect
      .poll(() =>
        reference
          .locator('.brand img')
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    // Apply approved service content and grid packing to the in-memory reference.
    // The frozen file remains unchanged.
    await reference.locator('#panel-services .tiles').evaluate((tiles) => {
      const cdn = tiles
        .querySelector<HTMLAnchorElement>(
          'a[href="https://mirror.tomys.top/"]',
        )!
        .cloneNode(true) as HTMLAnchorElement;
      cdn.href = 'https://cdn.amoe.cc/';
      const label = cdn.querySelector('.tile-label')!;
      label.firstChild!.textContent = 'MoeCDN';
      label.querySelector('small')!.textContent = '公共静态资源加速';
      tiles.insertBefore(
        cdn,
        tiles.querySelector('a[href="https://ai.amoe.cc/"]'),
      );
    });
    await reference.addStyleTag({
      content:
        '.tiles > .tile:first-child:nth-last-child(odd) + .tile { grid-column: 1 }',
    });
    await applyApprovedIcons(reference);
    await omitApprovedShadows(page);
    await omitApprovedShadows(reference);
    for (const name of ['服务导航', '联系支持', '博客文章']) {
      for (const target of [page, reference]) {
        await target.getByRole('button', { name, exact: true }).click();
        await expect
          .poll(() => target.locator('.panel:not([hidden])').count())
          .toBe(1);
        if (name === '博客文章')
          await expect(target.locator('.post')).toHaveCount(10);
        await target.mouse.move(width - 5, 5);
      }
      await Promise.all(
        [page, reference].map((target) =>
          target.locator('.dock').evaluate(async (dock) => {
            await Promise.all(
              dock
                .getAnimations({ subtree: true })
                .map((animation) => animation.finished.catch(() => {})),
            );
            await document.fonts.ready;
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            );
          }),
        ),
      );
      await alignRuntimeLabels(page, reference);
      const actual = await page
        .locator('.dock')
        .screenshot({ animations: 'disabled' });
      const expected = await reference
        .locator('.dock')
        .screenshot({ animations: 'disabled' });
      const comparison = await compareScreenshots(page, actual, expected);
      const matches = comparison.matches;
      if (!matches) console.log(`${name} screenshot comparison`, comparison);
      if (!matches) {
        await info.attach(`${name}-implementation`, {
          body: actual,
          contentType: 'image/png',
        });
        await info.attach(`${name}-reference`, {
          body: expected,
          contentType: 'image/png',
        });
      }
      expect(matches, `${name} at ${width}px`).toBe(true);
    }
    await reference.close();
  });
}
