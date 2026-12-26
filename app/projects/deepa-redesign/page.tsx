import { ProjectPlaceholderPage } from '@/components/projects/ProjectPlaceholderPage';

const deepaGallery = Array.from(
  { length: 18 },
  (_, index) => `/deepa-redesign/${104 + index}.png`,
);

const deepaGalleryWithLoadingMotion = [
  ...deepaGallery.slice(0, 9),
  {
    type: 'video' as const,
    src: '/loading-motion.mp4',
    alt: 'Loading 动效视频',
  },
  ...deepaGallery.slice(9, 10),
  {
    type: 'video' as const,
    src: '/empty-state-motion.mp4',
    alt: '缺省页动效展示视频',
  },
  ...deepaGallery.slice(10, 17),
  {
    type: 'video' as const,
    src: '/customer-service-demo.mp4',
    alt: '客服 DEMO 视频',
  },
  deepaGallery[17],
];

export default function DeepaRedesignProjectPage() {
  return (
    <ProjectPlaceholderPage
      gallery={deepaGalleryWithLoadingMotion}
      number="01"
      title="DEEPA智能助手设计改版项目"
      image="/project-deepa-redesign.webp"
    />
  );
}
