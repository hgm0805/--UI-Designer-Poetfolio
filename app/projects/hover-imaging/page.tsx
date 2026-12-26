import { ProjectPlaceholderPage } from '@/components/projects/ProjectPlaceholderPage';

const projectImages = Array.from(
  { length: 14 },
  (_, index) => `/hover-imaging/${String(index + 1).padStart(2, '0')}.webp`,
);

export default function HoverImagingProjectPage() {
  return (
    <ProjectPlaceholderPage
      number="01"
      title="HAVER 哈浮智能影像体验升级"
      image={projectImages[0]}
      gallery={[
        ...projectImages.slice(1, 5),
        {
          type: 'video',
          src: '/hover-imaging/device-connection-demo.mp4',
          alt: '设备连接页动效演示',
        },
        ...projectImages.slice(5, 9),
        {
          type: 'video',
          src: '/hover-imaging/carousel-card-demo.mp4',
          alt: '轮盘卡片动效演示',
        },
        ...projectImages.slice(9, 12),
        {
          type: 'video',
          src: '/hover-imaging/dual-mic-demo.mp4',
          alt: 'H16X 双麦已连接演示',
        },
        projectImages[12],
        {
          type: 'video',
          src: '/hover-imaging/no-fly-zone-demo.mp4',
          alt: '禁飞区提醒与起飞判断动效演示',
        },
        projectImages[13],
      ]}
    />
  );
}
