import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { resolveRevision } from '../src/lib/version.ts';

for (const file of [
  'index.html',
  '404.html',
  'pay.html',
  'privacy.html',
  'ads.txt',
  'sitemap.txt',
  'robots.txt',
  'sitemap.xml',
  'sitemap-pages.xml',
  'llms.txt',
])
  assert((await stat(`dist/${file}`)).isFile(), `Missing ${file}`);
const robots = await readFile('dist/robots.txt', 'utf8');
assert(robots.includes('Sitemap: https://www.tomys.top/sitemap.xml'));
assert.equal((robots.match(/^Sitemap:/gm) || []).length, 7);
assert(!robots.includes('Sitemap: https://www.tomys.top/sitemap.txt'));
for (const sitemapUrl of [
  'https://blog.tomys.top/sitemap_index.xml',
  'https://status.tomys.top/sitemap.xml',
  'https://donate.tomys.top/sitemap.xml',
  'https://cdn.amoe.cc/sitemap.xml',
  'https://zi5.cc/sitemap.xml',
  'https://nai.amoe.cc/sitemap.xml',
])
  assert(robots.includes(`Sitemap: ${sitemapUrl}`));
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
assert(sitemap.includes('<sitemapindex '));
assert.deepEqual(
  Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]),
  [
    'https://www.tomys.top/sitemap-pages.xml',
    'https://blog.tomys.top/sitemap_index.xml',
    'https://status.tomys.top/sitemap.xml',
    'https://donate.tomys.top/sitemap.xml',
    'https://cdn.amoe.cc/sitemap.xml',
    'https://zi5.cc/sitemap.xml',
    'https://nai.amoe.cc/sitemap.xml',
  ],
);
assert(!sitemap.includes('<lastmod>'));
const sitemapPages = await readFile('dist/sitemap-pages.xml', 'utf8');
assert(sitemapPages.includes('<urlset '));
assert.deepEqual(
  Array.from(sitemapPages.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]),
  ['https://www.tomys.top/', 'https://www.tomys.top/privacy.html'],
);
assert(!sitemapPages.includes('<lastmod>'));
const llms = await readFile('dist/llms.txt', 'utf8');
assert(llms.startsWith('# 荼蘼 TomyJan\n'));
assert(llms.includes('[隐私政策](https://www.tomys.top/privacy.html)'));
assert(llms.includes('[博客](https://blog.tomys.top/)'));
assert(llms.includes('[服务状态](https://status.tomys.top/)'));
assert(llms.includes('[TomyJan API](https://api.tomys.top/)'));
assert(llms.includes('[sitemap.xml](https://www.tomys.top/sitemap.xml)'));
assert(llms.includes('[服务状态](https://status.tomys.top/)'));
assert(llms.includes('[Donate](https://donate.tomys.top/)'));
assert(llms.includes('[遇健我](https://yujian.me/)'));
assert(llms.includes('[NaiList](https://nai.amoe.cc/)'));
assert(llms.includes('[甘肃奶龙大学](https://xn--psszg58cy52cu6lj57b.com/)'));
assert(!llms.includes('站点地图](https://'));
const frozen = JSON.parse(
  await readFile('docs/design/frozen-sha256.json', 'utf8'),
);
for (const [file, hash] of Object.entries(frozen)) {
  let bytes = await readFile(`docs/design/${file}`);
  if (/\.(html|md)$/.test(file))
    bytes = Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n'));
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    hash,
    `Frozen design modified: ${file}`,
  );
}
const sha = resolveRevision(process.env, () =>
  execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }),
);
const html = await readFile('dist/index.html', 'utf8');
const fontPreloads = Array.from(
  html.matchAll(/<link\b[^>]*data-font-weight="(400|500)"[^>]*>/g),
  (match) => match[1],
);
assert.deepEqual(
  fontPreloads,
  ['400', '500'],
  'Only used MiSans weights should be preloaded',
);
assert(
  !html.includes('/misans.css'),
  'Do not import the all-weights MiSans stylesheet',
);
assert(
  html.includes(`/HomePage/commit/${sha}`),
  'Build must embed checkout SHA',
);
assert.equal(
  (html.match(/<video\b/g) || []).length,
  1,
  'Only one persistent video is allowed',
);
assert(
  html.includes('<style>') && html.includes('data-min-duration="1200"'),
  'Critical loader styles must be in HTML',
);
assert(
  !html.includes('ssr:') && !html.includes('/docs/design/'),
  'Static build must not expose internal source',
);
assert(
  !html.includes('googletagmanager') && !html.includes('mastodon.social'),
  'Unselected legacy integrations must be absent',
);
const files = await readdir('dist', { recursive: true });
assert(
  !files.some((file) => file.startsWith('server') || file.startsWith('docs')),
  'Only public static output may ship',
);
let scriptBytes = 0;
for (const file of files.filter((file) => file.endsWith('.js')))
  scriptBytes += gzipSync(await readFile(`dist/${file}`)).byteLength;
assert(scriptBytes < 25000, `Client scripts exceed 25 kB gzip: ${scriptBytes}`);
const config = JSON.parse(await readFile('edgeone.json', 'utf8'));
assert.equal(config.outputDirectory, 'dist');
assert.equal(config.redirects.length, 2);
assert.equal(config.redirects[0].destination, '/pay.html?from=old_paycode');
assert.equal(
  config.redirects[1].destination,
  'https://donate.tomys.top/?from=old_feed',
);
console.log(
  `Verified static routes, frozen design, version ${sha.slice(0, 7)}, redirects and ${scriptBytes} B gzip client JS.`,
);
