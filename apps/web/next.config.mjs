/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["ui", "core", "config"],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
