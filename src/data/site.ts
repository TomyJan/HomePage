import type { IconName } from '../lib/icons';

interface SiteLink {
  title: string;
  description: string;
  href: string;
  icon: IconName;
}

export const siteMetadata = {
  title: '荼蘼 TomyJan - 个人主页与官方网站',
  description:
    'TomyJan 的个人主页与官方网站，提供博客文章、服务导航及联系信息。',
};

export const privacyMetadata = {
  path: '/privacy.html',
  title: '隐私政策 · 荼蘼 TomyJan',
  description:
    'TomyJan 个人主页隐私政策，说明网站访问、隐私提示及相关信息的使用与保护方式。',
};

// Cross-site sitemap submission requires verified ownership of each listed host.
// Keep direct sitemap files separate from a site's own sitemap index: sitemap
// indexes cannot contain another sitemap index.
export const crossSiteSitemaps = [
  {
    site: 'MoeCDN',
    sitemaps: ['https://cdn.amoe.cc/sitemap.xml'],
  },
  {
    site: 'UptimePage',
    sitemaps: ['https://status.tomys.top/sitemap.xml'],
  },
  {
    site: 'Donate',
    sitemaps: ['https://donate.tomys.top/sitemap.xml'],
  },
  {
    site: '遇健我',
    sitemaps: ['https://yujian.me/sitemap.xml'],
  },
  {
    site: 'NaiList',
    sitemaps: ['https://nai.amoe.cc/sitemap.xml'],
  },
  {
    site: '甘肃奶龙大学',
    sitemaps: ['https://xn--psszg58cy52cu6lj57b.com/sitemap.xml'],
  },
  {
    site: 'MoeURL',
    sitemaps: ['https://zi5.cc/sitemap.xml'],
  },
] as const;

// robots.txt may point to a verified site's own sitemap index. This keeps the
// blog's complete, maintained list discoverable without nesting it in ours.
export const crossSiteSitemapIndexes = [
  {
    site: '博客',
    sitemap: 'https://blog.tomys.top/sitemap_index.xml',
  },
] as const;

export const crossSiteSitemapSubmission = {
  enabled: true,
};

export const llmsMetadata = {
  overview:
    '这里是 TomyJan 的个人主页，集中展示个人简介、正在维护的在线服务、博客入口和联系渠道。主页提供首页介绍、服务导航、文章列表与媒体背景控制；服务的实时状态、可用功能及使用条件以各服务页面为准。',
  blogDescription:
    'TomyJan 的个人博客，主要记录实用软件、插件、操作系统、机器人和网站运维，也收录项目折腾与日常随笔。首页写着“114514年没更新”是故意保留的玩梗式自嘲；文章按分类、标签和时间轴整理，详情与更新情况以博客为准。',
  services: {
    MoeAuth:
      '统一身份认证与单点登录服务，基于 Casdoor，为接入的 TomyJan 关联站点提供集中身份管理与登录入口。',
    镜像站:
      'TomyJan 软件镜像站，整理软件、操作系统和项目相关文件的下载入口；当前可用分流、目录说明和文件范围以站内通知为准。',
    荼蘼云盘:
      '永久免费、不限速的直链云盘，提供文件分享与下载入口，适合通过链接分发文件；具体文件和访问权限以云盘页面为准。',
    MoeCDN:
      '公共库与静态资源 CDN 加速服务，支持目录浏览、资源搜索、在线预览和直链访问，方便网站引用公开静态文件。',
    MoeAI:
      '面向开发者的大模型 API 聚合与管理平台，提供统一的 AI API 接入入口；可用模型、渠道和账号能力以服务页面为准。',
    'Moe 图床':
      '图片托管与外链服务，为文章和网站提供可直接引用的图片地址，并通过 CDN 加速图片分发。',
    Zi5短链:
      '用于缩短并跳转长网址的短链接工具。站点目前提示暂停游客生成短链，新版仍在监修中。',
    'TomyJan API':
      '免费公共 API 接口集合，提供一言、随机图片与壁纸、二维码、备案查询等数据或工具接口，供网站和小工具调用；完整接口清单及调用方式以 API 页面为准。',
  } as Record<string, string>,
  contacts: {
    GitHub: 'TomyJan 的代码主页，用于查看开源项目、源代码及相关开发记录。',
    支持小站:
      '捐赠入口，用于支持 TomyJan 及其个人项目、博客和在线服务的持续维护。',
    Telegram: 'TomyJan 的 Telegram 联系入口，可用于关注动态和交流。',
    'QQ 群': 'TomyJan 的 QQ 社群入口，供用户交流服务使用、项目建议与日常话题。',
  } as Record<string, string>,
  relatedSites: {
    服务状态:
      'TomyJan 在线服务的运行状态页面，用于查看已接入服务的可用性和运行事件。',
    Donate: 'TomyJan 的公开捐赠站，展示捐赠记录和捐赠服务说明。',
    遇健我: '面向音乐人王子健的粉丝站，展示音乐、影像、现场和片段内容。',
    NaiList: '奶龙群与奶站公开目录，提供搜索、浏览和公开 JSON 数据入口。',
    甘肃奶龙大学:
      '一个轻量的趣味导航站，提供学校相关网站、社群入口和少量互动内容。',
  } as Record<string, string>,
};

export const videoSources = [
  'https://1253934854.vod2.myqcloud.com/a89107cevodcq1253934854/e208855e3270835015471114876/iAbeVyX87O8A.mp4?bili-avid=95473051',
  'https://1253934854.vod2.myqcloud.com/a89107cevodcq1253934854/9e4c871a3270835015446138405/A2whnUfubTgA.mp4?bili-avid=802039278',
  'https://1253934854.vod2.myqcloud.com/a89107cevodcq1253934854/ccf9295d3270835015467515037/khX5M4cLkukA.mp4?bili-avid=89474889',
];
export const services = [
  {
    title: '博客',
    description: '114514年没更新',
    href: 'https://blog.tomys.top/',
    icon: 'blog',
  },
  {
    title: 'MoeAuth',
    description: '统一身份认证服务',
    href: 'https://auth.amoe.cc/',
    icon: 'key',
  },
  {
    title: '镜像站',
    description: '软件镜像下载加速',
    href: 'https://mirror.tomys.top/',
    icon: 'download',
  },
  {
    title: '荼蘼云盘',
    description: '不限速的直链网盘',
    href: 'https://pan.tomys.top/',
    icon: 'drive',
  },
  {
    title: 'MoeCDN',
    description: '公共静态资源加速',
    href: 'https://cdn.amoe.cc/',
    icon: 'globe',
  },
  {
    title: 'MoeAI',
    description: '大模型聚合网关',
    href: 'https://ai.amoe.cc/',
    icon: 'robot',
  },
  {
    title: 'Moe 图床',
    description: '全球CDN加速图床',
    href: 'https://img.amoe.cc/',
    icon: 'image',
  },
  {
    title: 'Zi5短链',
    description: '新版绝赞监修中...',
    href: 'https://zi5.cc/',
    icon: 'link',
  },
  {
    title: 'TomyJan API',
    description: '公共免费API服务',
    href: 'https://api.tomys.top/',
    icon: 'api',
  },
] satisfies SiteLink[];
export const contact = [
  {
    title: 'GitHub',
    description: '@TomyJan',
    href: 'https://github.com/TomyJan',
    icon: 'github',
  },
  {
    title: '支持小站',
    description: '谢谢你的喜欢',
    href: 'https://donate.tomys.top/',
    icon: 'heart',
  },
  {
    title: 'Telegram',
    description: '@tomyjan',
    href: 'https://t.me/tomyjan/',
    icon: 'telegram',
  },
  {
    title: 'QQ 群',
    description: '来聊一会儿',
    href: 'https://qun.tomys.top/',
    icon: 'qq',
  },
] satisfies SiteLink[];
export const resources = {
  avatar: 'https://public-cdn.tomys.top/head.png',
  fonts: [
    {
      weight: '400',
      href: 'https://cdn.amoe.cc/web-static/public/font/misans/misans/400.css',
    },
    {
      weight: '500',
      href: 'https://cdn.amoe.cc/web-static/public/font/misans/misans/500.css',
    },
  ],
  fallback: 'https://api.tomys.top/api/acgimg',
  posts: 'https://blog.tomys.top/wp-json/wp/v2/posts',
  analytics: 'https://umami.amoe.cc/script.js',
  websiteId: '456b5804-762e-4747-a9b1-c6b82061a177',
};

export const privacyPolicy = {
  version: '2026-10-30',
  updated: '2026 年 10 月 30 日',
  storageKey: 'tomyjan:privacy-notice',
  intro:
    '本政策适用于由 TomyJan 维护的个人主页，说明您浏览本网站时有关信息的使用与保护方式。',
  sections: [
    {
      title: '浏览本网站',
      paragraphs: [
        '本网站用于展示个人介绍、博客入口及相关链接，不提供账号注册或在线交易。浏览主页无需主动提交姓名、电话等身份信息。',
        '为正常展示网页、维护运行安全和了解访问情况，本站及提供页面资源的服务可能处理访问时间、浏览页面、访问来源和设备概况等基本访问信息。',
      ],
    },
    {
      title: 'Cookie 与类似存储',
      paragraphs: [
        '本站会在您的设备上记住隐私提示的确认状态，避免重复提醒。您可以通过浏览器设置清除相关记录，清除后可能再次看到提示。',
        '点击“知道了”仅表示您已知晓此项告知，不代表同意与浏览本网站无关的信息处理，也不会改变现有访问统计的使用方式。',
      ],
    },
    {
      title: '信息的使用与保护',
      paragraphs: [
        '相关信息用于提供网页、维护安全、了解整体访问情况及回应您主动提出的联系事项。我们遵循必要、适度的原则，不将相关信息用于与上述目的无关的活动。',
        '我们采取与信息处理情况相适应的保护措施。相关信息在实现上述目的所需的期限内保留；不再需要或依法应当删除时，予以删除或作不可识别处理。设备上的提示确认记录由您通过浏览器管理。',
      ],
    },
    {
      title: '外部资源与链接',
      paragraphs: [
        '页面中的图像、视频及其他展示资源可能由外部服务提供。访问这些资源时，相关服务会在提供内容所需的范围内接收请求信息。',
        '主页链接到的博客、工具和其他网站可能有各自的隐私规则。本政策适用于本主页；访问其他网站时，请另行了解其相关说明。',
      ],
    },
    {
      title: '您的选择与联系',
      paragraphs: [
        '您可以通过浏览器管理本地记录及相关访问设置。对本政策或有关信息处理有疑问，或希望依法提出查阅、更正、删除等请求时，可通过主页“联系支持”所列方式联系 TomyJan。我们会在核实必要情况后依法处理。',
      ],
    },
    {
      title: '政策更新',
      paragraphs: [
        '本政策会根据网站功能及实际需要适时更新，并在本页标明更新日期。涉及重要变化时，我们会以适当方式提示您重新查阅。',
      ],
    },
  ],
};
