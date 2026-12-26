'use client';

import { sitePath } from '@/data/site-path';

import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useState } from 'react';

const interactiveProjects = [
  {
    number: '01',
    href: '/projects/hover-imaging',
    title: 'HAVER 哈浮智能影像体验升级',
  },
  {
    number: '02',
    href: '/projects/deepa-redesign',
    title: 'DEEPA智能助手设计改版项目',
  },
  {
    number: '03',
    href: '/projects/vibe-coding-customer-service',
    title: 'Vibe Coding搭建DEEPA内置智能客服',
  },
  {
    number: '04',
    href: '/projects/inspiration-campaign',
    title: '“灵感创作计划”运营活动与AI宣传视频项目',
  },
] as const;

export function FeaturedSection() {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (window.location.hash !== '#featured') {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document.getElementById('featured')?.scrollIntoView({ block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const openProject = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    setIsLeaving(true);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => window.location.assign(sitePath(href)), reduceMotion ? 0 : 280);
  };

  return (
    <section
      id="featured"
      data-snap-screen
      data-water-surface
      className="snap-screen grid min-h-[100svh] place-items-center overflow-hidden bg-black"
    >
      <div className="featured-stage project-overview" aria-label="Project Experience 项目经历">
        <img
          data-water-source
          src={sitePath('/project-overview-default.webp')}
          alt="多个项目，多个复杂问题的解法。"
          className="featured-stage__background"
        />

        <div className="project-overview__grid">
        {interactiveProjects.map((project, index) => (
          <a
            key={project.number}
            href={sitePath(project.href)}
            aria-label={`查看 ${project.number} ${project.title}`}
            className="project-overview__card"
            style={{ '--card-x': `${(133 + 1020 * index) / (4256 - 931) * 100}%` } as CSSProperties}
            onClick={(event) => openProject(event, project.href)}
          >
            <span className="project-overview__hover" aria-hidden="true" />
            <span className="project-overview__arrow" aria-hidden="true" />
          </a>
        ))}
        </div>

        <span
          className="featured-stage__transition"
          data-active={isLeaving}
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
