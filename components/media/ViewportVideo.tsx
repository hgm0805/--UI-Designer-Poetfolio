'use client';

import { useEffect, useRef, type RefObject, type VideoHTMLAttributes } from 'react';

type ViewportVideoOptions = {
  playOnEnter?: boolean;
  resetOnExit?: boolean;
};

export function useViewportVideo(
  videoRef: RefObject<HTMLVideoElement | null>,
  { playOnEnter = true, resetOnExit = true }: ViewportVideoOptions = {},
) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const stopVideo = () => {
      video.pause();
      video.muted = true;
      if (resetOnExit) video.currentTime = 0;
    };

    const startVideo = () => {
      video.muted = false;
      video.volume = 1;
      if (playOnEnter) {
        void video.play().catch(() => {
          // Browser autoplay policies may require the viewer to press play.
        });
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          startVideo();
        } else {
          stopVideo();
        }
      },
      { threshold: [0, 0.35] },
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      stopVideo();
    };
  }, [playOnEnter, resetOnExit, videoRef]);
}

type ViewportVideoProps = VideoHTMLAttributes<HTMLVideoElement> &
  ViewportVideoOptions;

export function ViewportVideo({
  playOnEnter,
  resetOnExit,
  ...videoProps
}: ViewportVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  useViewportVideo(videoRef, { playOnEnter, resetOnExit });

  return <video ref={videoRef} {...videoProps} />;
}
