'use client';

import { useRef } from 'react';

import { useViewportVideo } from '@/components/media/ViewportVideo';

type ProjectVideoProps = {
  poster: string;
  src: string;
  title: string;
};

export function ProjectVideo({ poster, src, title }: ProjectVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  useViewportVideo(videoRef);

  return (
    <div className="project-detail-video">
      <video
        ref={videoRef}
        data-water-source
        className="project-detail-video__media"
        src={src}
        poster={poster}
        controls
        loop
        playsInline
        preload="auto"
        aria-label={`${title} 项目视频`}
      />
    </div>
  );
}
