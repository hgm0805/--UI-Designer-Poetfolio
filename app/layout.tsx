import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { sitePath } from '@/data/site-path';
import { WaterDistortion } from '@/components/portfolio/WaterDistortion';
import './globals.css';

export const metadata: Metadata = {
  title: 'UI Designer Portfolio',
  description: 'UI 设计师个人作品集，展示核心项目、其他作品与合作方式。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body style={{
        '--overview-default': `url("${sitePath('/project-overview-default.webp')}")`,
        '--overview-hover': `url("${sitePath('/project-overview-hover.webp')}")`,
      } as CSSProperties}>
        {children}
        <WaterDistortion />
      </body>
    </html>
  );
}
