import type { NextConfig } from "next";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8011/api/v1').trim().replace(/\/+$/, '');
const serverUrl = apiBaseUrl.replace(/\/api\/v1$/, '');

const nextConfig: NextConfig = {
  // Chỉ bật standalone khi chạy Docker (Vercel tự tối ưu Serverless)
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined, 
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "http", hostname: "**" },
      { protocol: "https", hostname: "**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${serverUrl}/api/v1/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${serverUrl}/uploads/:path*`,
      },
      {
        source: "/imageapi/:path*",
        destination: `${serverUrl}/imageapi/:path*`,
      },
    ];
  },
};

export default nextConfig;
