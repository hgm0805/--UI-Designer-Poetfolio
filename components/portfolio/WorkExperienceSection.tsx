import { sitePath } from '@/data/site-path';

export function WorkExperienceSection() {
  return (
    <section
      id="experience"
      data-snap-screen
      data-water-surface
      className="snap-screen grid min-h-[100svh] place-items-center overflow-hidden bg-black"
    >
      <img
        data-water-source
        src={sitePath('/work-experience-139.webp')}
        alt="工作经历与项目经历"
        className="block h-auto max-h-[100svh] w-full object-contain"
      />
    </section>
  );
}
