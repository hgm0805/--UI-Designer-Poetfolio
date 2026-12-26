import { ContactSection } from '@/components/portfolio/ContactSection';
import { FeaturedSection } from '@/components/portfolio/FeaturedSection';
import { ScrollIntro } from '@/components/portfolio/ScrollIntro';
import { WorkExperienceSection } from '@/components/portfolio/WorkExperienceSection';

export default function Home() {
  return (
    <main className="overflow-x-clip bg-black text-white">
      <ScrollIntro />
      <WorkExperienceSection />
      <FeaturedSection />
      <ContactSection />
    </main>
  );
}
