import { expect, test } from '@playwright/test';

test('publishes truthful crawler discovery files and site-specific sitemap routes', async ({
  page,
  request,
}) => {
  const [robots, sitemap, sitemapPages, llms, home, privacy, missing, payment] =
    await Promise.all([
      request.get('/robots.txt'),
      request.get('/sitemap.xml'),
      request.get('/sitemap-pages.xml'),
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
  expect(robotsText.match(/^Sitemap:/gm)).toHaveLength(7);
  for (const sitemapUrl of [
    'https://blog.tomys.top/sitemap_index.xml',
    'https://status.tomys.top/sitemap.xml',
    'https://donate.tomys.top/sitemap.xml',
    'https://cdn.amoe.cc/sitemap.xml',
    'https://zi5.cc/sitemap.xml',
    'https://nai.amoe.cc/sitemap.xml',
  ])
    expect(robotsText).toContain(`Sitemap: ${sitemapUrl}`);
  for (const crawler of [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'GPTBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Google-Extended',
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
      root: document.documentElement.localName,
    };
  }, sitemapText);
  expect(sitemapData.parserError).toBeNull();
  expect(sitemapData.root).toBe('sitemapindex');
  expect(sitemapData.urls).toEqual([
    'https://www.tomys.top/sitemap-pages.xml',
    'https://blog.tomys.top/sitemap_index.xml',
    'https://status.tomys.top/sitemap.xml',
    'https://donate.tomys.top/sitemap.xml',
    'https://cdn.amoe.cc/sitemap.xml',
    'https://zi5.cc/sitemap.xml',
    'https://nai.amoe.cc/sitemap.xml',
  ]);
  expect(sitemapText).not.toMatch(/<lastmod>/);

  expect(sitemapPages.status()).toBe(200);
  expect(sitemapPages.headers()['content-type']).toMatch(
    /^(?:application|text)\/xml;\s*charset=utf-8$/i,
  );
  const sitemapPagesData = await page.evaluate(
    async (xml) => {
      const document = new DOMParser().parseFromString(xml, 'application/xml');
      return {
        parserError: document.querySelector('parsererror')?.textContent ?? null,
        root: document.documentElement.localName,
        urls: Array.from(
          document.getElementsByTagNameNS(
            'http://www.sitemaps.org/schemas/sitemap/0.9',
            'loc',
          ),
          (element) => element.textContent,
        ),
      };
    },
    await sitemapPages.text(),
  );
  expect(sitemapPagesData.parserError).toBeNull();
  expect(sitemapPagesData.root).toBe('urlset');
  expect(sitemapPagesData.urls).toEqual([
    'https://www.tomys.top/',
    'https://www.tomys.top/privacy.html',
  ]);

  expect(llms.status()).toBe(200);
  expect(llms.headers()['content-type']).toMatch(
    /^text\/(?:plain|markdown);\s*charset=utf-8$/i,
  );
  const llmsText = await llms.text();
  expect(llmsText).toMatch(/^# 荼蘼 TomyJan\s/m);
  expect(llmsText).toContain('> TomyJan 的个人主页与官方网站');
  expect(llmsText).toContain(
    '这里是 TomyJan 的个人主页，集中展示个人简介、正在维护的在线服务、博客入口和联系渠道。主页提供首页介绍、服务导航、文章列表与媒体背景控制；服务的实时状态、可用功能及使用条件以各服务页面为准。',
  );
  expect(llmsText).toContain(
    'TomyJan 的个人博客，主要记录实用软件、插件、操作系统、机器人和网站运维，也收录项目折腾与日常随笔。首页写着“114514年没更新”是故意保留的玩梗式自嘲；文章按分类、标签和时间轴整理，详情与更新情况以博客为准。',
  );
  for (const description of [
    '统一身份认证与单点登录服务，基于 Casdoor，为接入的 TomyJan 关联站点提供集中身份管理与登录入口。',
    'TomyJan 软件镜像站，整理软件、操作系统和项目相关文件的下载入口；当前可用分流、目录说明和文件范围以站内通知为准。',
    '永久免费、不限速的直链云盘，提供文件分享与下载入口，适合通过链接分发文件；具体文件和访问权限以云盘页面为准。',
    '公共库与静态资源 CDN 加速服务，支持目录浏览、资源搜索、在线预览和直链访问，方便网站引用公开静态文件。',
    '面向开发者的大模型 API 聚合与管理平台，提供统一的 AI API 接入入口；可用模型、渠道和账号能力以服务页面为准。',
    '图片托管与外链服务，为文章和网站提供可直接引用的图片地址，并通过 CDN 加速图片分发。',
    '用于缩短并跳转长网址的短链接工具。站点目前提示暂停游客生成短链，新版仍在监修中。',
    '免费公共 API 接口集合，提供一言、随机图片与壁纸、二维码、备案查询等数据或工具接口，供网站和小工具调用；完整接口清单及调用方式以 API 页面为准。',
    'TomyJan 的代码主页，用于查看开源项目、源代码及相关开发记录。',
    '捐赠入口，用于支持 TomyJan 及其个人项目、博客和在线服务的持续维护。',
    'TomyJan 的 Telegram 联系入口，可用于关注动态和交流。',
    'TomyJan 的 QQ 社群入口，供用户交流服务使用、项目建议与日常话题。',
    'TomyJan 在线服务的运行状态页面，用于查看已接入服务的可用性和运行事件。',
    'TomyJan 的公开捐赠站，展示捐赠记录和捐赠服务说明。',
    '面向音乐人王子健的粉丝站，展示音乐、影像、现场和片段内容。',
    '奶龙群与奶站公开目录，提供搜索、浏览和公开 JSON 数据入口。',
    '一个轻量的趣味导航站，提供学校相关网站、社群入口和少量互动内容。',
  ])
    expect(llmsText).toContain(description);
  expect(llmsText).toContain('[隐私政策](https://www.tomys.top/privacy.html)');
  expect(llmsText).toContain('[博客](https://blog.tomys.top/)');
  expect(llmsText).toContain('[服务状态](https://status.tomys.top/)');
  expect(llmsText).toContain('[Donate](https://donate.tomys.top/)');
  expect(llmsText).toContain('[遇健我](https://yujian.me/)');
  expect(llmsText).toContain('[NaiList](https://nai.amoe.cc/)');
  expect(llmsText).toContain(
    '[甘肃奶龙大学](https://xn--psszg58cy52cu6lj57b.com/)',
  );
  expect(llmsText).toContain(
    '[sitemap.xml](https://www.tomys.top/sitemap.xml)',
  );
  expect(llmsText).not.toContain('站点地图](https://');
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
  expect(sitemapPagesData.urls).not.toContain('https://www.tomys.top/pay.html');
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
