import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(
  new URL('../../scripts/verify-build.mjs', import.meta.url),
);
const revision = '1234567890abcdef1234567890abcdef12345678';
let archive: string;

beforeEach(() => {
  archive = mkdtempSync(join(tmpdir(), 'homepage-build-verification-'));
  mkdirSync(join(archive, 'dist'));
  mkdirSync(join(archive, 'docs'));
  cpSync(
    new URL('../../docs/design/', import.meta.url),
    join(archive, 'docs/design'),
    {
      recursive: true,
    },
  );
  cpSync(
    new URL('../../edgeone.json', import.meta.url),
    join(archive, 'edgeone.json'),
  );
  for (const name of [
    '404.html',
    'pay.html',
    'privacy.html',
    'ads.txt',
    'sitemap.txt',
  ])
    writeFileSync(join(archive, 'dist', name), 'fixture');
  writeFileSync(
    join(archive, 'dist', 'robots.txt'),
    'User-agent: *\nAllow: /\nSitemap: https://www.tomys.top/sitemap.xml\nSitemap: https://blog.tomys.top/sitemap_index.xml\nSitemap: https://status.tomys.top/sitemap.xml\nSitemap: https://donate.tomys.top/sitemap.xml\nSitemap: https://cdn.amoe.cc/sitemap.xml\nSitemap: https://zi5.cc/sitemap.xml\nSitemap: https://nai.amoe.cc/sitemap.xml\n',
  );
  writeFileSync(
    join(archive, 'dist', 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://www.tomys.top/sitemap-pages.xml</loc></sitemap><sitemap><loc>https://blog.tomys.top/sitemap_index.xml</loc></sitemap><sitemap><loc>https://status.tomys.top/sitemap.xml</loc></sitemap><sitemap><loc>https://donate.tomys.top/sitemap.xml</loc></sitemap><sitemap><loc>https://cdn.amoe.cc/sitemap.xml</loc></sitemap><sitemap><loc>https://zi5.cc/sitemap.xml</loc></sitemap><sitemap><loc>https://nai.amoe.cc/sitemap.xml</loc></sitemap></sitemapindex>',
  );
  writeFileSync(
    join(archive, 'dist', 'sitemap-pages.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.tomys.top/</loc></url><url><loc>https://www.tomys.top/privacy.html</loc></url></urlset>',
  );
  writeFileSync(
    join(archive, 'dist', 'llms.txt'),
    '# 荼蘼 TomyJan\n\n[隐私政策](https://www.tomys.top/privacy.html)\n[博客](https://blog.tomys.top/)\n[TomyJan API](https://api.tomys.top/)\n[服务状态](https://status.tomys.top/)\n[Donate](https://donate.tomys.top/)\n[遇健我](https://yujian.me/)\n[NaiList](https://nai.amoe.cc/)\n[甘肃奶龙大学](https://xn--psszg58cy52cu6lj57b.com/)\n[sitemap.xml](https://www.tomys.top/sitemap.xml)\n',
  );
  writeFileSync(
    join(archive, 'dist/index.html'),
    `<style></style><link data-font-weight="400"><link data-font-weight="500"><div data-min-duration="1200"></div><video></video><a href="/HomePage/commit/${revision}">version</a>`,
  );
});

afterEach(() => {
  rmSync(archive, { recursive: true, force: true });
});

function verify(extra: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, [script], {
    cwd: archive,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_DIR: undefined,
      GIT_WORK_TREE: undefined,
      SITE_REVISION: '',
      GITHUB_SHA: '',
      CI_COMMIT_SHA: '',
      COMMIT_SHA: '',
      ...extra,
    },
  });
}

describe('build verification without a Git checkout', () => {
  it.each(['SITE_REVISION', 'GITHUB_SHA'])(
    'accepts matching output when %s supplies the full revision',
    (key) => {
      const result = verify({ [key]: revision });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toContain('version ' + revision.slice(0, 7));
    },
  );

  it('rejects an archive without a valid revision', () => {
    const result = verify({ SITE_REVISION: 'invalid' });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('A full Git commit SHA is required');
  });

  it('rejects output built with a different revision', () => {
    const result = verify({ SITE_REVISION: 'f'.repeat(40) });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Build must embed checkout SHA');
  });
});
