/* eslint-disable @next/next/no-html-link-for-pages */

import { sitePath } from '@/data/site-path';

import { ProjectVideo } from '@/components/projects/ProjectVideo';
import { ProjectGalleryReveal } from '@/components/projects/ProjectGalleryReveal';
import { ViewportVideo } from '@/components/media/ViewportVideo';

type ProjectPlaceholderPageProps = {
  gallery?: Array<string | { type: 'image' | 'video'; src: string; alt?: string }>;
  number: string;
  title: string;
  image: string;
  video?: string;
};

export function ProjectPlaceholderPage({
  gallery,
  number,
  title,
  image,
  video,
}: ProjectPlaceholderPageProps) {
  return (
    <main className="project-detail-page">
      <header className="project-detail-header" data-water-surface>
        <a className="project-detail-back" href={sitePath('/#featured')}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>
          返回项目列表
        </a>
        <p className="project-detail-name">
          <span>{number}</span>
          <span>{title}</span>
        </p>
      </header>

      <section
        className="project-detail-hero"
        aria-labelledby="project-detail-title"
        data-water-surface
      >
        <h1 id="project-detail-title" className="sr-only">
          {title}
        </h1>
        {video ? (
          <ProjectVideo poster={sitePath(image)} src={sitePath(video)} title={title} />
        ) : (
          <img data-water-source src={sitePath(image)} alt={`${title} 项目封面`} />
        )}
      </section>

      {gallery?.length ? (
        <section
          className="project-detail-gallery"
          aria-label={`${title} 项目页面展示`}
          data-water-surface
        >
          <ProjectGalleryReveal />
          {gallery.map((galleryItem, index) => {
            const item = typeof galleryItem === 'string'
              ? { type: 'image' as const, src: galleryItem }
              : galleryItem;

            return (
              <figure className="project-detail-gallery__page" key={`${item.type}-${item.src}`}>
                {item.type === 'video' ? (
                  <ViewportVideo
                    data-water-source
                    className="project-detail-gallery__video"
                    src={sitePath(item.src)}
                    loop
                    playsInline
                    preload="auto"
                    controls
                    aria-label={item.alt ?? `${title} 项目动效视频`}
                  />
                ) : (
                  <img
                    data-water-source
                    src={sitePath(item.src)}
                    alt={item.alt ?? `${title} 项目页面 ${index + 1}`}
                    className="project-detail-gallery__image"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                )}
              </figure>
            );
          })}
        </section>
      ) : (
        <section
          className="project-detail-content-slot"
          aria-label="项目内容预留区域"
          data-water-surface
        />
      )}
    </main>
  );
}
