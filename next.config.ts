import type { NextConfig } from 'next';

const nextConfig: NextConfig = process.env.PORTFOLIO_PAGES_BASE
  ? {
      output: 'export',
      basePath: process.env.PORTFOLIO_PAGES_BASE,
      trailingSlash: true,
      env: { NEXT_PUBLIC_PORTFOLIO_BASE: process.env.PORTFOLIO_PAGES_BASE },
    }
  : {};

export default nextConfig;
