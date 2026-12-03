import {
  contact,
  crossSiteSitemaps,
  crossSiteSitemapIndexes,
  crossSiteSitemapSubmission,
  llmsMetadata,
  privacyMetadata,
  services,
  siteMetadata,
  resources,
} from '../data/site';

export const indexablePages = [
  {
    path: '/',
    label: '个人主页',
    title: siteMetadata.title,
    description: siteMetadata.description,
  },
  {
    path: privacyMetadata.path,
    label: '隐私政策',
    title: privacyMetadata.title,
    description: privacyMetadata.description,
  },
] as const;

function absoluteUrl(site: URL, path: string) {
  return new URL(path, site).href;
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function requireSite(site: URL | undefined): URL {
  if (!site)
    throw new Error('Astro site must be configured for discovery files.');
  return site;
}

export function createSitemapPages(site: URL) {
  const entries = indexablePages
    .map(
      ({ path }) =>
        `  <url>\n    <loc>${escapeXml(absoluteUrl(site, path))}</loc>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function createSitemapIndex(site: URL) {
  const locations = [
    absoluteUrl(site, '/sitemap-pages.xml'),
    ...(crossSiteSitemapSubmission.enabled
      ? crossSiteSitemaps.flatMap(({ sitemaps }) => sitemaps)
      : []),
  ];
  const entries = locations
    .map(
      (location) =>
        `  <sitemap>\n    <loc>${escapeXml(location)}</loc>\n  </sitemap>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;
}

export function createRobotsTxt(site: URL) {
  return [
    '# Public pages and the resources needed to render them are crawlable.',
    'User-agent: *',
    'Allow: /',
    '',
    '# AI search/indexing is configured separately from model training and user-triggered retrieval.',
    'User-agent: Googlebot',
    'Allow: /',
    'User-agent: Bingbot',
    'Allow: /',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    '# Preserve the existing allow-all policy for documented training crawlers.',
    'User-agent: GPTBot',
    'Allow: /',
    'User-agent: ClaudeBot',
    'Allow: /',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    '# User-triggered fetchers are separate; providers may apply robots.txt differently.',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'User-agent: Claude-User',
    'Allow: /',
    'User-agent: Perplexity-User',
    'Allow: /',
    '',
    `Sitemap: ${absoluteUrl(site, '/sitemap.xml')}`,
    ...(crossSiteSitemapSubmission.enabled
      ? crossSiteSitemapIndexes.map(({ sitemap }) => `Sitemap: ${sitemap}`)
      : []),
    '',
  ].join('\n');
}

function linkLine(title: string, href: string, description: string) {
  return `- [${title}](${href}): ${description}`;
}

function requiredDescription(
  kind: 'service' | 'contact',
  title: string,
  descriptions: Record<string, string>,
) {
  const description = descriptions[title]?.trim();
  if (!description)
    throw new Error(`Missing detailed LLM ${kind} description for ${title}.`);
  return description;
}

export function createLlmsTxt(site: URL) {
  const blog = services.find(({ title }) => title === '博客');
  const github = contact.find(({ title }) => title === 'GitHub');
  if (!blog || !github)
    throw new Error('The blog and GitHub links are required for llms.txt.');

  const pages = indexablePages.map(({ path, label, description }) =>
    linkLine(label, absoluteUrl(site, path), description),
  );
  const serviceLinks = services
    .filter(({ title }) => title !== '博客')
    .map(({ title, href }) =>
      linkLine(
        title,
        href,
        requiredDescription('service', title, llmsMetadata.services),
      ),
    );
  const contactLinks = contact.map(({ title, href }) =>
    linkLine(
      title,
      href,
      requiredDescription('contact', title, llmsMetadata.contacts),
    ),
  );
  const relatedSiteLinks = [
    {
      title: '服务状态',
      href: 'https://status.tomys.top/',
    },
    {
      title: 'Donate',
      href: 'https://donate.tomys.top/',
    },
    {
      title: '遇健我',
      href: 'https://yujian.me/',
    },
    {
      title: 'NaiList',
      href: 'https://nai.amoe.cc/',
    },
    {
      title: '甘肃奶龙大学',
      href: 'https://xn--psszg58cy52cu6lj57b.com/',
    },
  ].map(({ title, href }) =>
    linkLine(
      title,
      href,
      requiredDescription('service', title, llmsMetadata.relatedSites),
    ),
  );

  return [
    '# 荼蘼 TomyJan',
    '',
    `> ${siteMetadata.description}`,
    '',
    `Base URL: ${absoluteUrl(site, '/')}`,
    '',
    llmsMetadata.overview,
    '博客正文由独立博客发布；介绍与服务摘要用于快速定位，具体内容、实时状态和使用条件以各服务页面为准。',
    `第三方视频、头像和字体由外部服务提供，相关权利与使用条件以各自提供方说明为准。`,
    '',
    '## 本站页面',
    ...pages,
    '',
    '## 发现文件',
    linkLine(
      'robots.txt',
      absoluteUrl(site, '/robots.txt'),
      '公开抓取规则和 sitemap 入口。',
    ),
    linkLine(
      'sitemap.xml',
      absoluteUrl(site, '/sitemap.xml'),
      '本站页面及已验证子站的直接 sitemap 清单。',
    ),
    '',
    '## 博客',
    linkLine(blog.title, blog.href, llmsMetadata.blogDescription),
    '',
    '## 服务导航',
    ...serviceLinks,
    '',
    '## 联系方式',
    ...contactLinks,
    '',
    '## 其他站点',
    ...relatedSiteLinks,
    '',
    '## 站点地图',
    linkLine(
      '主站站点地图',
      absoluteUrl(site, '/sitemap.xml'),
      '包含主站可索引页面，以及已验证加入的直接子站地图。',
    ),
    linkLine(
      '博客站点地图',
      'https://blog.tomys.top/sitemap_index.xml',
      '博客维护的主索引，汇总文章、页面、说说、分类、标签和作者等叶子 sitemap。',
    ),
    linkLine(
      'MoeCDN 站点地图',
      'https://cdn.amoe.cc/sitemap.xml',
      'MoeCDN 公共静态资源目录的站点地图。',
    ),
    linkLine(
      '服务状态站点地图',
      'https://status.tomys.top/sitemap.xml',
      'UptimePage 状态页的公开页面清单。',
    ),
    linkLine(
      'Donate 站点地图',
      'https://donate.tomys.top/sitemap.xml',
      'Donate 公开捐赠页面清单。',
    ),
    linkLine(
      '遇健我站点地图',
      'https://yujian.me/sitemap.xml',
      '遇健我公开音乐、影像、现场和片段页面清单。',
    ),
    linkLine(
      'NaiList 站点地图',
      'https://nai.amoe.cc/sitemap.xml',
      'NaiList 公开目录和政策页面清单。',
    ),
    linkLine(
      '甘肃奶龙大学站点地图',
      'https://xn--psszg58cy52cu6lj57b.com/sitemap.xml',
      '甘肃奶龙大学公开导航页面清单。',
    ),
    linkLine(
      'MoeURL 站点地图',
      'https://zi5.cc/sitemap.xml',
      'MoeURL 短链服务稳定公开首页清单。',
    ),
    '',
  ].join('\n');
}

export function createWebsiteSchema(site: URL) {
  const github = contact.find(({ title }) => title === 'GitHub');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: '荼蘼 TomyJan',
    alternateName: 'TomyJan',
    url: absoluteUrl(site, '/'),
    description: siteMetadata.description,
    inLanguage: 'zh-CN',
    publisher: {
      '@type': 'Person',
      name: 'TomyJan',
      alternateName: '荼蘼',
      image: resources.avatar,
      ...(github ? { sameAs: [github.href] } : {}),
    },
  };
}
