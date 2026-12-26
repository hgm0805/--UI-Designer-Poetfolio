import { ProjectPlaceholderPage } from '@/components/projects/ProjectPlaceholderPage';

const projectImages = [116, 117, 118, 119, 120, 121].map(
  (number) => `/vibe-coding-customer-service/${number}.webp`,
);

export default function CustomerServiceProjectPage() {
  return (
    <ProjectPlaceholderPage
      number="03"
      title="Vibe Coding搭建DEEPA内置智能客服"
      image={projectImages[0]}
      gallery={[
        ...projectImages.slice(1, -1),
        {
          type: 'video',
          src: '/customer-service-demo.mp4',
          alt: 'DEEPA 内置智能客服演示视频',
        },
        projectImages[projectImages.length - 1],
      ]}
    />
  );
}
