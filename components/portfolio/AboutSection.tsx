import { profileMedia } from '@/data/portfolio';

export function AboutSection() {
  return (
    <section
      id="about"
      data-snap-screen
      className="snap-screen flex min-h-[100svh] items-center bg-[#f4f2ed] px-5 py-20 sm:px-8 lg:px-12 lg:py-12"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 xl:gap-28">
        <div className="max-w-2xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
            About me
          </p>
          <h1 className="text-[clamp(2.75rem,7vw,6.75rem)] font-semibold leading-[0.92] tracking-[-0.065em]">
            个人作品集
          </h1>
          <div className="mt-10 space-y-5 text-base leading-8 text-black/55 sm:text-lg sm:leading-9">
            <p>个人简介、设计经验与当前职位内容占位。</p>
            <p>过往服务公司、代表项目与职责内容占位。</p>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
          <div className="absolute -inset-4 rounded-[2rem] border border-black/8 sm:-inset-6" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#d8d5cd]">
            {profileMedia.src ? (
              <img
                src={profileMedia.src}
                alt={profileMedia.alt}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center bg-[linear-gradient(145deg,#e3e0d8,#c7c2b7)]">
                <span className="text-xs font-medium uppercase tracking-[0.28em] text-black/35">
                  Portrait placeholder
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
