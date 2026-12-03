# EdgeOne Makers 部署与回滚

## 构建配置

本项目只发布 `dist/` 静态文件，不需要适配器、云函数、服务端环境或部署密钥。

1. 在 EdgeOne Makers 导入 `TomyJan/HomePage`，选择生产分支 `master`，根目录为仓库根。
2. 根目录 `edgeone.json` 指定平台已提供的 Node.js 24.18.0、pnpm 冻结安装、构建命令和输出 `dist`。`.nvmrc` 与该版本一致，CI 验证同一部署版本。
3. 配置正式域名并检查部署日志。构建来自 Git checkout 时自动携带提交版本；源码压缩包没有 `.git` 时设置 `SITE_REVISION` 为源提交完整 SHA，并在构建和产物校验时使用同一环境变量。版本解析规则由 `src/lib/version.ts` 统一维护。
4. 预览域名通常属于未知域名，将展示未知域名提示；正式备案按浏览器实际域名独立匹配，见最终规格。

安装和构建分别使用 `corepack pnpm install --frozen-lockfile`、`corepack pnpm build`，由 Corepack 读取 `package.json#packageManager` 选择 pnpm，不依赖平台预装的 pnpm 版本，也不在命令中重复版本号。升级 pnpm 时更新 `packageManager` 与锁文件；升级 Node 时同时更新 `.nvmrc` 和 `nodeVersion`，并先确认平台支持。

配置字段依据 [EdgeOne Makers edgeone.json 文档](https://pages.edgeone.ai/document/edgeone-json)。源配置声明了旧地址跳转和指纹资源缓存，未配置所有路径回退到主页，未知路径应返回真正的 404。

## 保留的旧入口

| 请求                       | 行为                                                                         |
| -------------------------- | ---------------------------------------------------------------------------- |
| `/pay.php*`                | 301 到 `/pay.html?from=old_paycode`                                          |
| `/feed*`                   | 301 到 `https://donate.tomys.top/?from=old_feed`                             |
| `/pay.html`                | 5 秒后到旧收款码新地址 `https://web-static.tomys.top/paycode/`，提供直接链接 |
| 不存在的路径               | 独立 `404.html`，返回首页入口                                                |
| `/robots.txt`              | 构建生成，允许访问公开页面，并声明本站 sitemap 与博客主索引                  |
| `/sitemap.xml`             | 构建生成的 sitemap index，包含本站页面表和 MoeCDN 有效子 sitemap             |
| `/sitemap-pages.xml`       | 仅含本站首页与可索引的隐私政策页                                             |
| `/llms.txt`                | 构建生成，按站点数据提供首页、博客、服务、联系与站点地图入口                 |
| `/ads.txt`、`/sitemap.txt` | 保留旧内容；sitemap.txt 是旧版跨站点链接清单，不在 robots.txt 中声明         |

`/sitemap.xml` 的直接跨站引用目前只适用于已在同一 Google Search Console 账号中验证的网域资源；在 Search Console 提交该 index。当前直接清单覆盖 MoeCDN、UptimePage、Donate、遇健我、NaiList、甘肃奶龙大学和 MoeURL。博客自己的主索引通过本站 `robots.txt` 单独声明，避免把 sitemap index 嵌套进本站 index；新增服务站点前先确认其 sitemap 返回真实 XML。若外站尚未部署最新生成文件，主站索引会先反映代码约定，生产冒烟需在对应站点发布后复测。

`/_astro/*` 为构建指纹资源，缓存一年并标记 immutable。其他资源沿用平台策略。响应带 `nosniff` 和 `strict-origin-when-cross-origin`。不禁止 iframe，因为原域名判断明确支持嵌入情形。

## CI 与发布边界

GitHub Actions 在 master push、PR 和手动触发时运行：

- 格式、类型、单元测试、生产依赖高危审计、静态构建与产物校验；成功后保存 `dist` artifact。
- 单独运行 Playwright 浏览器行为与冻结设计对照，始终保存报告。
- checkout 不持久化凭据，默认只读权限，冻结锁文件，并取消同分支过时检查。

CI 不直接发布，也不创建部署凭据。EdgeOne 的 Git 集成可按平台配置触发部署；CI 成功、平台部署成功和正式域名验收是不同证据，必须分别查看。建议平台启用“检查通过后发布”或相应的部署保护。

## 验收与回滚

发布后检查首屏加载、视频循环与手动暂停、声音、隐藏 UI、四页内容和文章分页；分别核对正式域名备案、窄屏页脚、404 与旧跳转。MiSans 和 Umami 在各自 CDN，随机图来自旧 API，均允许独立失败；视频和图片不阻塞 UI。

需要回滚时，在 EdgeOne 控制台恢复已验证部署，或重新部署 `master` 的已验证提交。旧站保留在 `legacy`，恢复前另行核对目标提交及平台构建配置。两个分支历史独立，不通过 merge 旧站进行回滚，不重写已有历史。
