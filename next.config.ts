import type { NextConfig } from "next";

const serverUrl = process.env.NEXT_PUBLIC_API_URL;

if (!serverUrl?.startsWith("http")) {
  console.warn("Lưu ý: NEXT_PUBLIC_API_URL nên bắt đầu bằng http:// hoặc https://");
}

const nextConfig: NextConfig = {
  // BẮT BUỘC: Build ở chế độ standalone để tối ưu Docker size
  output: "standalone", 
  eslint: {
    ignoreDuringBuilds: true,
  },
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
