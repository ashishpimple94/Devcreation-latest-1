const buildMode = process.env.DEVCREATION_BUILD_MODE;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hostinger Node.js runs a Next server by default; static export is opt-in.
  ...(buildMode === 'export' ? { output: 'export' } : {}),
  ...(buildMode === 'standalone' ? { output: 'standalone' } : {}),
  ...(buildMode === 'export' ? {} : {
    async redirects() {
      return [
        { source: '/dev-creation-candles.html', destination: '/', permanent: true },
        { source: '/index.html', destination: '/', permanent: true },
        { source: '/our-story.html', destination: '/our-story/', permanent: true },
      ];
    },
  }),
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '**' },
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
