import type { NextConfig } from "next";

const serverUrl = process.env.NEXT_PUBLIC_API_URL;
if (!serverUrl?.startsWith("http")) {
  console.warn("Lưu ý: NEXT_PUBLIC_API_URL nên bắt đầu bằng http:// hoặc https://");
}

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
