'use client';

import { useEffect, useState } from 'react';
import { galleryProjects, type PortfolioMedia } from '@/data/portfolio';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export function GallerySection() {
  const [selected, setSelected] = useState<PortfolioMedia | null>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);

  useEffect(() => {
    if (!selected) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
      if (event.key === '+' || event.key === '=') {
        setZoom((current) => Math.min(MAX_ZOOM, current + ZOOM_STEP));
      }
      if (event.key === '-') {
        setZoom((current) => Math.max(MIN_ZOOM, current - ZOOM_STEP));
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selected]);

  const openPreview = (project: PortfolioMedia) => {
    setSelected(project);
    setZoom(MIN_ZOOM);
  };

  const changeZoom = (delta: number) => {
    setZoom((current) =>
      Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current + delta)),
    );
  };

  const previewWidth = selected
    ? `min(${75 * zoom}vw, ${(75 * selected.width * zoom) / selected.height}vh)`
    : undefined;

  return (
    <>
      <section
        id="gallery"
        className="flow-section bg-[#f4f2ed] px-3 py-24 sm:px-6 sm:py-28 lg:px-8 lg:py-32"
      >
        <div className="mx-auto max-w-[96rem]">
          <div className="mb-12 flex flex-col gap-5 px-2 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
                More work
              </p>
              <h2 className="text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.06em]">
                其余作品
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-black/45">
              点击作品进入全屏预览，可使用按钮或键盘加减键缩放。
            </p>
          </div>

          <div className="columns-2 gap-3 sm:gap-5 lg:columns-4">
            {galleryProjects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                onClick={() => openPreview(project)}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl text-left sm:mb-5 sm:rounded-2xl"
                aria-label={`放大预览${project.title}`}
              >
                <div
                  className="relative w-full overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  style={{ aspectRatio: `${project.width} / ${project.height}` }}
                >
                  {project.src ? (
                    <img
                      src={project.src}
                      alt={project.alt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{
                        background: `linear-gradient(${125 + index * 7}deg, ${project.colors[0]}, ${project.colors[1]})`,
                      }}
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/55 to-transparent px-4 pb-4 pt-14 text-xs font-medium text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
                    {project.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title}图片预览`}
          className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-3 text-white backdrop-blur-sm sm:p-6"
          onClick={() => setSelected(null)}
        >
          <div className="absolute left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1.5 backdrop-blur-xl">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                changeZoom(-ZOOM_STEP);
              }}
              disabled={zoom <= MIN_ZOOM}
              aria-label="缩小图片"
              className="grid h-9 w-9 place-items-center rounded-full text-lg transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
            >
              −
            </button>
            <span className="min-w-14 text-center text-xs tabular-nums text-white/65">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                changeZoom(ZOOM_STEP);
              }}
              disabled={zoom >= MAX_ZOOM}
              aria-label="放大图片"
              className="grid h-9 w-9 place-items-center rounded-full text-lg transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="关闭图片预览"
            className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-10 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/45 text-lg backdrop-blur-xl transition hover:bg-white/10"
          >
            ×
          </button>

          <div
            data-native-scroll
            className="h-[75vh] w-[75vw] overflow-auto overscroll-contain"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="grid min-h-full min-w-full place-items-center p-1">
              <div
                className="relative shrink-0 overflow-hidden rounded-lg shadow-2xl"
                style={{
                  width: previewWidth,
                  aspectRatio: `${selected.width} / ${selected.height}`,
                }}
              >
                {selected.src ? (
                  <img
                    src={selected.src}
                    alt={selected.alt}
                    className="h-full w-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <div
                    className="grid h-full w-full place-items-center"
                    style={{
                      background: `linear-gradient(135deg, ${selected.colors[0]}, ${selected.colors[1]})`,
                    }}
                  >
                    <span className="text-xs font-medium uppercase tracking-[0.25em] text-black/40">
                      Image placeholder
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
