import "../src/styles/globals.css";
import "../src/styles/suneditor.min.css";
import QueryProvider from "@/modules/admin/common/providers/QueryProvider";
import { AuthProvider } from "@/context/AuthContext";
import TokenHandler from "@/common/components/TokenHandler";

import BackToTop from "@/modules/client/common/components/BackToTop";
import { Toaster } from "react-hot-toast";
import { Suspense } from "react";
// 1. Tích hợp Google Font Manrope chuẩn hóa tiếng Việt siêu đẹp
import { Manrope } from "next/font/google";

// Cấu hình font chữ Manrope
const manrope = Manrope({
  subsets: ["latin", "vietnamese"], // Bắt buộc phải có subset vietnamese
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta", // Giữ nguyên tên biến để không làm gãy các biến CSS hiện tại
});

export const metadata = {
  title: "Môi giới bất động sản sổ đỏ",
  description:
    "Bất động sản sổ đỏ - Nền tảng môi giới bất động sản sổ đỏ uy tín, minh bạch pháp lý, đa dạng sản phẩm đất nền, nhà phố, căn hộ có sổ đỏ rõ ràng.",
  applicationName: "Bất động sản sổ đỏ",
  keywords: [
    "bất động sản sổ đỏ",
    "môi giới bất động sản",
    "mua bán đất sổ đỏ",
    "nhà phố sổ đỏ",
    "căn hộ sổ đỏ",
    "đất nền sổ đỏ",
    "pháp lý minh bạch",
  ],
  authors: [{ name: "Bất động sản sổ đỏ" }],
  icons: {
    icon: [
      { url: "/favicons/favicon.ico", sizes: "any" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [
      {
        url: "/favicons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    other: [
      {
        rel: "android-chrome-192x192",
        url: "/favicons/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "android-chrome-512x512",
        url: "/favicons/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        rel: "mstile-150x150",
        url: "/favicons/mstile-150x150.png",
        sizes: "150x150",
        type: "image/png",
      },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Môi giới bất động sản sổ đỏ",
    description:
      "Nền tảng môi giới bất động sản sổ đỏ uy tín, minh bạch pháp lý.",
    type: "website",
    locale: "vi_VN",
    siteName: "Bất động sản sổ đỏ",
  },
  other: {
    "msapplication-TileColor": "#15803D",
    "msapplication-config": "/browserconfig.xml",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="scroll-smooth">
      <head>
        <meta name="theme-color" content="#15803D" />
      </head>
      {/* Áp dụng font và bật chế độ làm mịn nét chữ antialiased */}
      <body
        className={`${manrope.className} antialiased text-gray-900 bg-white`}
        suppressHydrationWarning
      >
        <Suspense>
          <QueryProvider>
            <AuthProvider>
              <TokenHandler />
              {children}
              <BackToTop />
              <Toaster position="top-right" />
            </AuthProvider>
          </QueryProvider>
        </Suspense>
      </body>
    </html>
  );
}
