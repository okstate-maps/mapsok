import type { NextConfig } from 'next'
const nextConfig: NextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA)
  distDir: 'build', // Changes the build output directory to `build`
  basePath: '/mapsok',
  assetPrefix: '/mapsok/',
  images: { unoptimized: true },
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    agentUpgrade: 'security',
  },
}
export default nextConfig