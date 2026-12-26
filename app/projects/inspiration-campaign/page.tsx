import { ProjectPlaceholderPage } from '@/components/projects/ProjectPlaceholderPage';

const campaignGallery = Array.from(
  { length: 13 },
  (_, index) => `/inspiration-campaign/${123 + index}.png`,
);

const campaignGalleryWithDemo = [
  ...campaignGallery.slice(0, 6),
  {
    type: 'video' as const,
    src: '/september-17-demo.mp4',
    alt: '9月17日项目演示视频',
  },
  ...campaignGallery.slice(6, 8),
  {
    type: 'video' as const,
    src: '/final-demo.mp4',
    alt: '最终项目演示视频',
  },
  ...campaignGallery.slice(8),
];

export default function InspirationCampaignProjectPage() {
  return (
    <ProjectPlaceholderPage
      gallery={campaignGalleryWithDemo}
      number="03"
      title="“灵感创作计划”运营活动项目"
      image="/project-inspiration-campaign.webp"
    />
  );
}
