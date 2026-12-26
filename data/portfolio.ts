export type PortfolioMedia = {
  id: string;
  title: string;
  alt: string;
  src?: string;
  width: number;
  height: number;
  colors: [string, string];
};

// Replace these empty paths with the final media files in later iterations.
export const heroMedia = {
  videoSrc: '',
  posterSrc: '',
};

export const profileMedia = {
  src: '',
  alt: '设计师个人照片',
};

export const featuredProjects: PortfolioMedia[] = [
  {
    id: 'featured-01',
    title: '核心项目 01',
    alt: '核心项目图片占位 01',
    width: 1600,
    height: 1000,
    colors: ['#ddd9cf', '#a8a496'],
  },
  {
    id: 'featured-02',
    title: '核心项目 02',
    alt: '核心项目图片占位 02',
    width: 1600,
    height: 1000,
    colors: ['#aeb8bb', '#596569'],
  },
  {
    id: 'featured-03',
    title: '核心项目 03',
    alt: '核心项目图片占位 03',
    width: 1600,
    height: 1000,
    colors: ['#c8b9ae', '#74645b'],
  },
  {
    id: 'featured-04',
    title: '核心项目 04',
    alt: '核心项目图片占位 04',
    width: 1600,
    height: 1000,
    colors: ['#c6c9bc', '#6d7565'],
  },
  {
    id: 'featured-05',
    title: '核心项目 05',
    alt: '核心项目图片占位 05',
    width: 1600,
    height: 1000,
    colors: ['#b9b4c2', '#5f586d'],
  },
  {
    id: 'featured-06',
    title: '核心项目 06',
    alt: '核心项目图片占位 06',
    width: 1600,
    height: 1000,
    colors: ['#c8c0ab', '#746d58'],
  },
];

const galleryRatios = [
  [1200, 1500],
  [1400, 1000],
  [1200, 1800],
  [1600, 1200],
  [1200, 1350],
  [1200, 1650],
  [1500, 1000],
  [1200, 1500],
  [1200, 1750],
  [1600, 1100],
  [1200, 1450],
  [1400, 1700],
] as const;

const galleryColors: Array<[string, string]> = [
  ['#d8d4ca', '#9b9588'],
  ['#bcc4c5', '#707b7d'],
  ['#d2c1b6', '#8e7567'],
  ['#c4c8b9', '#727966'],
  ['#c5bdcc', '#786d82'],
  ['#ddd1b8', '#948361'],
  ['#b9c5ce', '#687986'],
  ['#d0c7bf', '#83756b'],
  ['#c3c8bd', '#70786b'],
  ['#c8bec1', '#806f75'],
  ['#d8cfbc', '#8f8065'],
  ['#b9bdc7', '#696f7e'],
];

export const galleryProjects: PortfolioMedia[] = galleryRatios.map(
  ([width, height], index) => ({
    id: `gallery-${String(index + 1).padStart(2, '0')}`,
    title: `其他作品 ${String(index + 1).padStart(2, '0')}`,
    alt: `其他作品图片占位 ${String(index + 1).padStart(2, '0')}`,
    width,
    height,
    colors: galleryColors[index],
  }),
);

export const contactPlaceholders = {
  phone: '13767050929',
  email: 'hgm20050805@gmail.com',
  wechatQrSrc: '/wechat-qr.jpg',
};
