'use client';

import { useEffect } from 'react';

const SNAP_LOCK_MS = 850;

export function ScrollSnapController() {
  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    let locked = false;
    let unlockTimer: number | undefined;

    const lockScroll = () => {
      locked = true;
      window.clearTimeout(unlockTimer);
      unlockTimer = window.setTimeout(() => {
        locked = false;
      }, SNAP_LOCK_MS);
    };

    const handleWheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        Math.abs(event.deltaY) < Math.abs(event.deltaX) ||
        Math.abs(event.deltaY) < 6
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-native-scroll], [aria-modal="true"]')) {
        return;
      }

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-snap-screen]'),
      );

      if (sections.length < 3) {
        return;
      }

      const lastSnapTop = sections[2].offsetTop;
      const pageTop = window.scrollY;

      if (pageTop > lastSnapTop + 32) {
        return;
      }

      if (locked) {
        event.preventDefault();
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;

      if (direction < 0 && pageTop > lastSnapTop + 2) {
        event.preventDefault();
        sections[2].scrollIntoView({ behavior: 'smooth', block: 'start' });
        lockScroll();
        return;
      }

      const currentIndex = sections.reduce((nearest, section, index) => {
        const currentDistance = Math.abs(sections[nearest].offsetTop - pageTop);
        const candidateDistance = Math.abs(section.offsetTop - pageTop);
        return candidateDistance < currentDistance ? index : nearest;
      }, 0);

      const nextIndex = currentIndex + direction;

      if (direction > 0 && currentIndex === sections.length - 1) {
        return;
      }

      if (nextIndex < 0 || nextIndex >= sections.length) {
        return;
      }

      event.preventDefault();
      sections[nextIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
      lockScroll();
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.clearTimeout(unlockTimer);
    };
  }, []);

  return null;
}
