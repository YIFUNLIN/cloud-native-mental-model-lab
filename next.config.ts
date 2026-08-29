import type { NextConfig } from 'next';

const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';
const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const basePath = configuredBasePath === '/' ? '' : configuredBasePath.replace(/\/$/, '');

if (basePath && !basePath.startsWith('/')) {
  throw new Error('NEXT_PUBLIC_BASE_PATH must be empty or start with /.');
}

const nextConfig: NextConfig = {
  ...(staticExport ? { output: 'export' as const, trailingSlash: true } : {}),
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
