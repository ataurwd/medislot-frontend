import type { NextConfig } from 'next';

// Backend origin the frontend proxies API calls to (server-side only, no trailing slash).
// Proxying keeps the auth cookie first-party, so browsers that block third-party
// cookies (Chrome, Safari, incognito) still send it after deployment.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${BACKEND_URL}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
