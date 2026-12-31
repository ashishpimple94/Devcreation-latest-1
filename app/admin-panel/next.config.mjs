const buildMode = process.env.DEVCREATION_BUILD_MODE;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(buildMode === 'export' ? { output: 'export' } : {}),
  ...(buildMode === 'standalone' ? { output: 'standalone' } : {}),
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
