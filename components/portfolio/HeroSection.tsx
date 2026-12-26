import { heroMedia } from '@/data/portfolio';
import { ViewportVideo } from '@/components/media/ViewportVideo';

export function HeroSection() {
  return (
    <section
      id="home"
      data-snap-screen
      className="snap-screen relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#11110f] text-white"
    >
      {heroMedia.videoSrc ? (
        <ViewportVideo
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          loop
          playsInline
          poster={heroMedia.posterSrc || undefined}
          aria-hidden="true"
          src={heroMedia.videoSrc}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_68%_28%,#484842_0%,#242421_30%,#11110f_72%)]"
        />
      )}

      <div className="absolute inset-0 -z-10 bg-black/20" aria-hidden="true" />

      <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-5 sm:px-8 lg:px-12">
        <div className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.32em] text-white/55 backdrop-blur-sm sm:text-xs">
          Fullscreen video placeholder
        </div>
      </div>

      <a
        href="#about"
        aria-label="滚动到个人介绍"
        className="animate-arrow-drift absolute bottom-[max(2rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 p-3"
      >
        <span className="h-3 w-3 rotate-45 border-b border-r border-white/90" />
        <span className="h-3 w-3 rotate-45 border-b border-r border-white/45" />
      </a>
    </section>
  );
}
