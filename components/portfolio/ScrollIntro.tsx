'use client';

import { sitePath } from '@/data/site-path';

import { useEffect, useRef } from 'react';

import { useViewportVideo } from '@/components/media/ViewportVideo';

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const FALLBACK_PLAYBACK_DURATION_MS = 4042;
const WHEEL_GESTURE_IDLE_MS = 180;
const fadeProgress = (progress: number, start: number, end: number) => {
  const linearProgress = clamp((progress - start) / (end - start));
  return linearProgress * linearProgress * (3 - 2 * linearProgress);
};

const startRowTimings = [
  [0.03, 0.14],
  [0.08, 0.19],
  [0.13, 0.24],
  [0.18, 0.36],
  [0.34, 0.48],
  [0.43, 0.57],
  [0.5, 0.64],
] as const;

const aboutRowTimings = [
  [0.48, 0.6],
  [0.55, 0.67],
  [0.62, 0.74],
  [0.69, 0.81],
  [0.76, 0.88],
  [0.83, 0.95],
] as const;

const startArtworkClips = [
  'inset(0 0 30% 0)',
  'inset(70% 0 12% 0)',
  'inset(88% 0 0 0)',
] as const;

const aboutArtworkClips = [
  'inset(0 0 92% 0)',
  'inset(5% 0 69% 0)',
  'inset(30% 0 53% 0)',
  'inset(47% 0 39% 0)',
  'inset(59% 0 28% 0)',
  'inset(82% 0 0 0)',
] as const;

export function ScrollIntro() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const durationRef = useRef(0);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);

  useViewportVideo(videoRef, { resetOnExit: false });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const startRows = Array.from(
      section.querySelectorAll<HTMLElement>('[data-start-row]'),
    );
    const aboutRows = Array.from(
      section.querySelectorAll<HTMLElement>('[data-about-row]'),
    );

    let animationFrame = 0;
    let wheelGestureActive = false;
    let lastWheelEventAt = 0;
    let exitWheelLock = false;
    let exitWheelTimer = 0;
    let playbackAnimation: {
      durationMs: number;
      from: number;
      startedAt: number;
      to: number;
    } | null = null;
    const handleWheel = (event: WheelEvent) => {
      if (exitWheelLock) {
        event.preventDefault();
        return;
      }

      const sceneTop = section.getBoundingClientRect().top;
      const sceneIsActive = Math.abs(sceneTop) <= 2;
      if (!sceneIsActive || event.deltaY === 0) return;

      const now = window.performance.now();
      const movingForward = event.deltaY > 0;
      const currentProgress = smoothProgressRef.current;
      const atStart = currentProgress <= 0.001;
      const atEnd = currentProgress >= 0.999;
      const leavingScene = (movingForward && atEnd) || (!movingForward && atStart);

      if (playbackAnimation) {
        event.preventDefault();
        wheelGestureActive = true;
        lastWheelEventAt = now;
        return;
      }

      if (leavingScene) {
        // Momentum from the step that completed the video must not leave the
        // scene. The next deliberate downward gesture advances exactly one page.
        if (wheelGestureActive) {
          event.preventDefault();
          lastWheelEventAt = now;
          return;
        }

        if (movingForward && atEnd) {
          event.preventDefault();
          exitWheelLock = true;
          section.nextElementSibling?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
            block: 'start',
          });
          exitWheelTimer = window.setTimeout(() => {
            exitWheelLock = false;
          }, 900);
        }
        return;
      }

      event.preventDefault();
      wheelGestureActive = true;
      lastWheelEventAt = now;

      const nextProgress = movingForward ? 1 : 0;
      const remainingDistance = Math.abs(nextProgress - currentProgress);
      const sourceDurationMs = durationRef.current > 0
        ? durationRef.current * 1000
        : FALLBACK_PLAYBACK_DURATION_MS;

      targetProgressRef.current = nextProgress;
      playbackAnimation = {
        durationMs: Math.max(600, sourceDurationMs * remainingDistance),
        from: currentProgress,
        startedAt: now,
        to: nextProgress,
      };
    };

    const renderFrame = () => {
      const now = window.performance.now();

      if (playbackAnimation) {
        const elapsedProgress = clamp(
          (now - playbackAnimation.startedAt) / playbackAnimation.durationMs,
        );
        smoothProgressRef.current =
          playbackAnimation.from +
          (playbackAnimation.to - playbackAnimation.from) * elapsedProgress;

        if (elapsedProgress >= 1) {
          smoothProgressRef.current = playbackAnimation.to;
          playbackAnimation = null;
        }
      }

      if (
        wheelGestureActive &&
        !playbackAnimation &&
        now - lastWheelEventAt > WHEEL_GESTURE_IDLE_MS
      ) {
        wheelGestureActive = false;
      }

      const progress = smoothProgressRef.current;
      startRows.forEach((row, index) => {
        const [start, end] = startRowTimings[index];
        const rowProgress = fadeProgress(progress, start, end);
        row.style.opacity = String(1 - rowProgress);
        row.style.transform = `translateY(${-28 * rowProgress}px)`;
      });

      aboutRows.forEach((row, index) => {
        const [start, end] = aboutRowTimings[index];
        const rowProgress = fadeProgress(progress, start, end);
        row.style.opacity = String(rowProgress);
        row.style.transform = `translateY(${26 - 26 * rowProgress}px)`;
      });

      const video = videoRef.current;
      if (video && Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
      }

      if (video && durationRef.current > 0 && video.readyState >= 1) {
        try {
          const targetTime = progress * durationRef.current;
          if (Math.abs(video.currentTime - targetTime) >= 1 / 120) {
            video.currentTime = targetTime;
          }
        } catch {
          // Seeking can briefly fail while the browser switches media data.
        }
      }

      animationFrame = window.requestAnimationFrame(renderFrame);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    animationFrame = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(exitWheelTimer);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-scroll-scene
      data-water-surface
      className="scroll-scrub-section relative bg-black"
    >
      <div className="scroll-scrub-stage grid place-items-center overflow-hidden">
        <div className="scroll-scrub-canvas">
          <video
            ref={videoRef}
            data-water-source
            className="absolute inset-0 h-full w-full object-cover"
            src={sitePath('/intro-scrub-1080p.mp4')}
            poster={sitePath('/intro-poster-1080p.jpg')}
            width={1920}
            height={1080}
            playsInline
            preload="auto"
            aria-label="作品集首页人物动作视频"
            onLoadedMetadata={(event) => {
              durationRef.current = event.currentTarget.duration || 0;
              event.currentTarget.currentTime =
                targetProgressRef.current * durationRef.current;
            }}
          />

          <div className="pointer-events-none absolute inset-0 z-10 text-white" aria-label="2026 设计作品集首页">
            <div data-start-row className="intro-copy-row absolute left-[3.2%] top-[8.1%] text-[1.15vw] font-medium leading-[1.28] tracking-[0.08em] text-white/90">
              Designing AI into Better<br />Experiences.
            </div>
            <div data-start-row className="intro-copy-row absolute left-[33.1%] top-[8.1%] text-[1.15vw] font-medium leading-[1.28] tracking-[0.08em] text-white/90">
              Designing the Future<br />with AI.
            </div>
            <div data-start-row className="intro-copy-row absolute right-[3.2%] top-[8.1%] text-right text-[1.15vw] font-medium leading-[1.28] tracking-[0.08em] text-white/90">
              Designed by<br />Ganming Huang
            </div>
            <span className="sr-only">
              Hello. I&apos;m UI designer. 2026 Design Portfolio. 设计作品集.
              If you are interested in me, you can directly add my WeChat account HGM13767050929.
              AI产品设计、智能硬件、Vibe coding、运营活动。
            </span>
            {startArtworkClips.map((clipPath) => (
              <div
                key={clipPath}
                data-start-row
                className="intro-copy-row absolute left-[54.5%] top-[28%] w-[42.3%]"
                style={{ clipPath }}
              >
                <img
                  aria-hidden="true"
                  alt=""
                  className="block h-auto w-full select-none"
                  draggable={false}
                  height={5700}
                  src={sitePath('/intro-cover-2026.png')}
                  width={9840}
                />
              </div>
            ))}
            <div data-start-row className="intro-copy-row absolute bottom-[4.1%] right-[3.2%] text-right text-[0.9vw] font-semibold leading-[1.35] tracking-[0.08em] text-white/80">
              TIME_2026.04-08<br />(WORK UPDATE)
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 z-10 text-white" aria-label="关于我">
            <span className="sr-only">
              About me. 关于我. Designer. 黄干明. 意向岗位：UI设计师/体验设计师.
              「基本信息/BASIC INFORMATION. 专业：视觉传达设计，院校：大连艺术学院，学历：本科。
              Hi, I&apos;m Huang Ganming, a designer focused on UI design and AI innovation,
              skilled at quickly turning ideas into product experiences using AI and Vibe Coding.
            </span>
            {aboutArtworkClips.map((clipPath) => (
              <div
                key={clipPath}
                data-about-row
                className="about-copy-row absolute left-[61.6%] top-[33.1%] w-[35.36%]"
                style={{ clipPath }}
              >
                <img
                  aria-hidden="true"
                  alt=""
                  className="block h-auto w-full select-none"
                  draggable={false}
                  height={1956}
                  src={sitePath('/intro-text-about.png')}
                  width={2716}
                />
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute -bottom-[1.4%] left-[3%] z-10 w-[37.5%]">
            <img
              aria-hidden="true"
              alt=""
              className="block h-auto w-full select-none"
              draggable={false}
              height={1128}
              src={sitePath('/intro-signature.png')}
              width={8556}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
