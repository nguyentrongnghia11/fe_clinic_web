import type { NextConfig } from "next";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8011/api/v1').trim().replace(/\/+$/, '');
const serverUrl = apiBaseUrl.replace(/\/api\/v1$/, '');

const nextConfig: NextConfig = {
  // Cho phép truy cập dev server từ IP máy ảo hoặc IP LAN
  allowedDevOrigins: [
    '169.254.223.69',
    '169.254.223.69:3000',
    '192.168.1.37',
    '192.168.1.37:3000',
    'localhost:3000',
    '127.0.0.1:3000',
    '*.ngrok-free.app',
    '*.ngrok-free.dev',
    '*.ngrok.io',
  ],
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
