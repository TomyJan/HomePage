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
