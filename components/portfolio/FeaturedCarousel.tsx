'use client';

import { useState } from 'react';
import { featuredProjects } from '@/data/portfolio';

export function FeaturedCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = featuredProjects.length;

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + total) % total);
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % total);
  };

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="核心项目轮播"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') showPrevious();
        if (event.key === 'ArrowRight') showNext();
      }}
    >
      <div className="overflow-hidden rounded-[1.25rem] sm:rounded-[1.75rem]">
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {featuredProjects.map((project, index) => (
            <article
              key={project.id}
              className="relative min-w-full"
              aria-hidden={index !== activeIndex}
            >
              <div className="relative aspect-[16/10] max-h-[62svh] min-h-[17rem] overflow-hidden sm:min-h-[24rem]">
                {project.src ? (
                  <img
                    src={project.src}
                    alt={project.alt}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{
                      background: `linear-gradient(135deg, ${project.colors[0]}, ${project.colors[1]})`,
                    }}
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/55 to-transparent px-5 pb-5 pt-24 text-white sm:px-8 sm:pb-7">
                  <p className="text-sm font-medium tracking-wide sm:text-base">
                    {project.title}
                  </p>
                  <p className="text-xs tabular-nums text-white/65">
                    {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={showPrevious}
        aria-label="上一项核心作品"
        className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/20 text-xl text-white backdrop-blur-md transition hover:bg-black/40 sm:left-5 sm:h-12 sm:w-12"
      >
        ←
      </button>
      <button
        type="button"
        onClick={showNext}
        aria-label="下一项核心作品"
        className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/20 text-xl text-white backdrop-blur-md transition hover:bg-black/40 sm:right-5 sm:h-12 sm:w-12"
      >
        →
      </button>

      <div className="mt-5 flex items-center justify-center gap-2" aria-label="轮播分页">
        {featuredProjects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`查看第 ${index + 1} 项核心作品`}
            aria-current={index === activeIndex ? 'true' : undefined}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === activeIndex ? 'w-8 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/55'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
