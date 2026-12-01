import { test, expect } from '@playwright/test';
import { ready, resources } from '../support/browser';

test('a failed font file cannot block entry or cause an unhandled rejection', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await resources(page);
  await page.route(
    'https://cdn.amoe.cc/web-static/public/font/misans/misans/*.css',
    (route) => {
      const weight = new URL(route.request().url()).pathname.includes('500')
        ? '500'
        : '400';
      return route.fulfill({
        contentType: 'text/css',
        body: `@font-face { font-family: MiSans; font-weight: ${weight}; src: url(https://cdn.amoe.cc/unavailable.woff2) format('woff2'); font-display: swap; }`,
      });
    },
  );
  await ready(page);
  await expect(
    page.getByRole('button', { name: '服务导航', exact: true }),
  ).toBeEnabled();
  expect(errors).toEqual([]);
});

test('preloads only the MiSans weights used by the interface', async ({
  page,
}) => {
  const requestedFontStylesheets: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (
      url.hostname === 'cdn.amoe.cc' &&
      url.pathname.startsWith('/web-static/public/font/misans/')
    )
      requestedFontStylesheets.push(url.pathname);
  });
  await resources(page);
  await ready(page);

  const preloadedWeights = await page
    .locator('link[rel="preload"][as="style"][data-font-weight]')
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLLinkElement).dataset.fontWeight!).sort(),
    );
  expect(preloadedWeights).toEqual(['400', '500']);

  const activeStylesheets = await page
    .locator('link[rel="stylesheet"][data-resource="misans"]')
    .evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLLinkElement).href).pathname)
        .sort(),
    );
  expect(activeStylesheets).toEqual([
    '/web-static/public/font/misans/misans/400.css',
    '/web-static/public/font/misans/misans/500.css',
  ]);
  expect(requestedFontStylesheets.sort()).toEqual(activeStylesheets);
});
