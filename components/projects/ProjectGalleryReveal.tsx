'use client';

import { useEffect } from 'react';

export function ProjectGalleryReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const pages = document.querySelectorAll<HTMLElement>('.project-detail-gallery__page');
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute('data-reveal', 'visible');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -64px 0px' });

    for (const page of pages) {
      if (page.getBoundingClientRect().top < window.innerHeight) continue;
      page.dataset.reveal = 'pending';
      observer.observe(page);
    }

    return () => {
      observer.disconnect();
      for (const page of pages) delete page.dataset.reveal;
    };
  }, []);

  return null;
}
