export function sitePath(path: string) {
  return path.startsWith('/') ? `${process.env.NEXT_PUBLIC_PORTFOLIO_BASE ?? ''}${path}` : path;
}
