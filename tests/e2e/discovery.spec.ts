import { expect, test } from '@playwright/test';

test('publishes truthful crawler discovery files and only indexable routes', async ({
  page,
  request,
}) => {
  const [robots, sitemap, llms, home, privacy, missing, payment] =
    await Promise.all([
      request.get('/robots.txt'),
      request.get('/sitemap.xml'),
      request.get('/llms.txt'),
      request.get('/'),
      request.get('/privacy.html'),
      request.get('/not-a-real-page'),
      request.get('/pay.html'),
    ]);

  expect(robots.status()).toBe(200);
  expect(robots.headers()['content-type']).toMatch(
    /^text\/plain;\s*charset=utf-8$/i,
  );
  const robotsText = await robots.text();
  expect(robotsText).toContain('User-agent: *\nAllow: /');
  expect(robotsText).not.toMatch(/^Disallow:/m);
  expect(robotsText).toContain('Sitemap: https://www.tomys.top/sitemap.xml');
  for (const crawler of [
    'OAI-SearchBot',
    'GPTBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
  ])
    expect(robotsText).toContain(`User-agent: ${crawler}\nAllow: /`);
  expect(robotsText).not.toContain(
    'Sitemap: https://www.tomys.top/sitemap.txt',
  );

  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toMatch(
    /^(?:application|text)\/xml;\s*charset=utf-8$/i,
  );
  const sitemapText = await sitemap.text();
  const sitemapData = await page.evaluate((xml) => {
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    return {
      parserError: document.querySelector('parsererror')?.textContent ?? null,
      urls: Array.from(
        document.getElementsByTagNameNS(
          'http://www.sitemaps.org/schemas/sitemap/0.9',
          'loc',
        ),
        (element) => element.textContent,
      ),
    };
  }, sitemapText);
  expect(sitemapData.parserError).toBeNull();
  expect(sitemapData.urls).toEqual([
    'https://www.tomys.top/',
    'https://www.tomys.top/privacy.html',
  ]);
  expect(sitemapText).not.toMatch(/<lastmod>/);

  expect(llms.status()).toBe(200);
  expect(llms.headers()['content-type']).toMatch(
    /^text\/(?:plain|markdown);\s*charset=utf-8$/i,
  );
  const llmsText = await llms.text();
  expect(llmsText).toMatch(/^# 荼蘼 TomyJan\s/m);
  expect(llmsText).toContain('> TomyJan 的个人主页与官方网站');
  expect(llmsText).toContain('[隐私政策](https://www.tomys.top/privacy.html)');
  expect(llmsText).toContain('[博客](https://blog.tomys.top/)');
  expect(llmsText).toContain('[TomyJan API](https://api.tomys.top/)');
  expect(llmsText).toContain('[GitHub](https://github.com/TomyJan)');
  expect(llmsText).not.toContain('localhost');

  expect(home.status()).toBe(200);
  expect(privacy.status()).toBe(200);
  const homeHtml = await home.text();
  expect(homeHtml).toContain('<html lang="zh-CN">');
  expect(homeHtml).toContain(
    '<link rel="canonical" href="https://www.tomys.top/"',
  );
  expect(homeHtml.match(/<link rel="canonical"/g)).toHaveLength(1);
  expect(homeHtml).toContain(
    '<meta name="description" content="TomyJan 的个人主页与官方网站，提供博客文章、服务导航及联系信息。"',
  );
  const schemaText = homeHtml.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )?.[1];
  expect(schemaText).toBeTruthy();
  const schema = JSON.parse(schemaText!);
  expect(schema).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: '荼蘼 TomyJan',
    url: 'https://www.tomys.top/',
    inLanguage: 'zh-CN',
  });
  expect(schema.publisher).toMatchObject({
    '@type': 'Person',
    name: 'TomyJan',
    alternateName: '荼蘼',
    sameAs: ['https://github.com/TomyJan'],
  });
  const privacyHtml = await privacy.text();
  expect(privacyHtml).toContain('https://www.tomys.top/privacy.html');
  expect(privacyHtml.match(/<link rel="canonical"/g)).toHaveLength(1);
  expect(privacyHtml).not.toMatch(/name="robots"\s+content="noindex"/i);
  expect(missing.status()).toBe(404);
  expect((await missing.text()).toLowerCase()).toContain('noindex');
  expect(payment.status()).toBe(200);
  expect((await payment.text()).toLowerCase()).toContain('noindex');
  expect(sitemapText).not.toContain('/pay.html');
  expect(llmsText).not.toContain('not-a-real-page');

  for (const userAgent of [
    'Googlebot/2.1',
    'OAI-SearchBot/1.4',
    'GPTBot/1.4',
    'Claude-SearchBot',
    'PerplexityBot/1.0',
  ]) {
    const response = await request.get('/', {
      headers: { 'user-agent': userAgent },
    });
    expect(response.status(), userAgent).toBe(200);
    expect(await response.text(), userAgent).toContain(
      '<link rel="canonical" href="https://www.tomys.top/"',
    );
  }
});
