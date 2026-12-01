import {
  contact,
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

export function createSitemap(site: URL) {
  const entries = indexablePages
    .map(
      ({ path }) =>
        `  <url>\n    <loc>${escapeXml(absoluteUrl(site, path))}</loc>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function createRobotsTxt(site: URL) {
  return [
    '# Public pages and the resources needed to render them are crawlable.',
    'User-agent: *',
    'Allow: /',
    '',
    '# AI search/indexing is configured separately from model training and user-triggered retrieval.',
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
    '',
  ].join('\n');
}

function linkLine(title: string, href: string, description: string) {
  return `- [${title}](${href}): ${description}`;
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
    .map(({ title, description, href }) => linkLine(title, href, description));
  const contactLinks = contact.map(({ title, description, href }) =>
    linkLine(title, href, description),
  );

  return [
    '# 荼蘼 TomyJan',
    '',
    `> ${siteMetadata.description}`,
    '',
    '主页以静态 HTML 提供个人介绍、服务导航和联系入口。博客文章正文由独立博客发布；引用文章时请使用对应的文章页面。',
    `第三方视频、头像和字体由外部服务提供，相关权利与使用条件以各自提供方说明为准。`,
    '',
    '## 本站页面',
    ...pages,
    '',
    '## 博客',
    linkLine(blog.title, blog.href, blog.description),
    linkLine(
      '博客站点地图',
      'https://blog.tomys.top/sitemap_index.xml',
      '由独立博客维护的文章与页面索引。',
    ),
    '',
    '## 服务导航',
    ...serviceLinks,
    '',
    '## 联系方式',
    ...contactLinks,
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
