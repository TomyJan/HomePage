import { expect, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { icons } from '../../src/lib/icons';
import { services, contact } from '../../src/data/site';
// External services are the only substitutes: tests exercise the real built UI.
export async function resources(page: Page, posts = 21) {
  const fixture = await readFile(resolve('tests/fixtures/loop.webm'));
  await page.route('https://**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.href === 'https://public-cdn.tomys.top/head.png')
      return route.fulfill({
        path: resolve('docs/design/prototypes/avatar.png'),
        contentType: 'image/png',
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    if (url.pathname.includes('/wp-json/')) {
      const n = Number(url.searchParams.get('page')),
        start = (n - 1) * 10;
      return route.fulfill({
        json: Array.from(
          { length: Math.min(10, Math.max(0, posts - start)) },
          (_, i) => ({
            id: start + i + 1,
            date: '2026-10-20T12:00:00',
            title: { rendered: `文章 ${start + i + 1} &amp; 标题` },
            link: `https://blog.tomys.top/post/${start + i + 1}`,
          }),
        ),
        headers: {
          'X-WP-Total': String(posts),
          'X-WP-TotalPages': String(Math.ceil(posts / 10)),
        },
      });
    }
    if (url.hostname.includes('myqcloud.com')) {
      const range = /^bytes=(\d+)-(\d*)$/.exec(
        route.request().headers().range || '',
      );
      const start = range ? Number(range[1]) : 0;
      const end =
        range && range[2]
          ? Math.min(Number(range[2]), fixture.length - 1)
          : fixture.length - 1;
      return route.fulfill({
        status: range ? 206 : 200,
        body: fixture.subarray(start, end + 1),
        contentType: 'video/webm',
        headers: {
          'Accept-Ranges': 'bytes',
          ...(range
            ? { 'Content-Range': `bytes ${start}-${end}/${fixture.length}` }
            : {}),
        },
      });
    }
    if (url.pathname.endsWith('.css'))
      return route.fulfill({ body: '', contentType: 'text/css' });
    if (url.pathname.includes('acgimg'))
      return route.fulfill({
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#4c6568"/></svg>',
        contentType: 'image/svg+xml',
      });
    return route.abort();
  });
}
export async function ready(page: Page) {
  await page.goto('/');
  await expect(page.locator('#stage')).toHaveClass(/is-ready/);
  await expect(page.locator('#boot')).toBeHidden();
  await acknowledgeNotice(page);
}
// Approved shadows have independent pixel coverage; the frozen layout stays immutable.
export async function omitApprovedShadows(page: Page) {
  await page.addStyleTag({
    content:
      '.text-panel::before,.text-surface::before,.posts-layout::before,.tiles::before{display:none!important}.text-surface,.posts-layout{filter:none!important}.text-panel,.text-panel *{text-shadow:none!important}.entry{box-shadow:none!important}',
  });
}
// Apply the approved icon assets only; preserve the frozen layout and content.
export async function applyApprovedIcons(page: Page) {
  await page.evaluate(
    ({ icons, links }) => {
      document.querySelector('.icon-defs defs')!.innerHTML = icons
        .map(
          ({ name, viewBox, content }) =>
            `<symbol id="i-${name}" viewBox="${viewBox}">${content}</symbol>`,
        )
        .join('');
      for (const { href, icon } of links) {
        document
          .querySelector(`.tile[href="${href}"] .icon use`)
          ?.setAttribute('href', `#i-${icon}`);
      }
    },
    {
      icons,
      links: [...services, ...contact].map(({ href, icon }) => ({
        href,
        icon,
      })),
    },
  );
  await page.addStyleTag({
    content: '.icon { fill: currentColor; stroke: none }',
  });
}
export interface RuntimeLabels {
  revisionHref: string;
  revisionText: string;
  uptime: string | null;
}
export async function readRuntimeLabels(page: Page): Promise<RuntimeLabels> {
  const [revision, uptime] = await Promise.all([
    page.locator('.commit-link').evaluate((link) => ({
      href: (link as HTMLAnchorElement).getAttribute('href')!,
      text: link.textContent!,
    })),
    page.locator('#uptime').textContent(),
  ]);
  return { revisionHref: revision.href, revisionText: revision.text, uptime };
}
export async function setRuntimeLabels(page: Page, labels: RuntimeLabels) {
  await page.locator('.commit-link').evaluate((link, value) => {
    link.setAttribute('href', value.revisionHref);
    link.textContent = value.revisionText;
  }, labels);
  await page.locator('#uptime').evaluate((element, value) => {
    element.textContent = value;
  }, labels.uptime);
}
export async function alignRuntimeLabels(source: Page, reference: Page) {
  await setRuntimeLabels(reference, await readRuntimeLabels(source));
  await reference.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.dispatchEvent(new Event('resize'));
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}
export async function compareScreenshots(
  page: Page,
  actual: Buffer,
  expected: Buffer,
) {
  return page.evaluate(
    async ({ actual, expected }) => {
      async function decode(source: string) {
        const image = new Image();
        image.src = `data:image/png;base64,${source}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return {
          width: image.width,
          height: image.height,
          data: context.getImageData(0, 0, image.width, image.height).data,
        };
      }
      const [left, right] = await Promise.all([
        decode(actual),
        decode(expected),
      ]);
      if (left.width !== right.width || left.height !== right.height)
        return { matches: false, differingPixels: Infinity, pixelCount: 0 };
      let differingPixels = 0;
      for (let index = 0; index < left.data.length; index += 4) {
        const difference = Math.max(
          Math.abs(left.data[index] - right.data[index]),
          Math.abs(left.data[index + 1] - right.data[index + 1]),
          Math.abs(left.data[index + 2] - right.data[index + 2]),
          Math.abs(left.data[index + 3] - right.data[index + 3]),
        );
        if (difference > 12) differingPixels++;
      }
      // Ignore slight glyph rasterization differences between page surfaces.
      // Larger differences may affect at most 0.1% of the cropped image.
      const pixelCount = left.width * left.height;
      return {
        matches: differingPixels <= pixelCount * 0.001,
        differingPixels,
        pixelCount,
      };
    },
    {
      actual: actual.toString('base64'),
      expected: expected.toString('base64'),
    },
  );
}
export async function acknowledgeNotice(page: Page) {
  const notice = page.locator('#cookie-notice');
  if (await notice.isVisible()) {
    const confirm = notice.getByRole('button', { name: '知道了', exact: true });
    if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches))
      await confirm.tap();
    else await confirm.click();
    await expect(notice).toBeHidden();
  }
}
