import "../src/styles/globals.css";
import "../src/styles/suneditor.min.css";
import QueryProvider from "@/common/providers/QueryProvider";
import { AuthProvider } from "@/context/AuthContext";
import TokenHandler from "@/common/components/TokenHandler";
import GoogleOneTap from "@/modules/auth/common/components/GoogleOneTap";

import BackToTop from "@/modules/client/common/components/BackToTop";
import MedicalChatbotWidget from "@/modules/client/ai-assistant/components/MedicalChatbotWidget";
import { Toaster } from "react-hot-toast";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata = {
  title: "VitaCare - Đặt lịch khám trực tuyến",
  description:
    "Hệ thống đặt lịch khám trực tuyến, quản lý hồ sơ bệnh nhân và kết nối bác sĩ tại các cơ sở VitaCare.",
  applicationName: "VitaCare",
  keywords: [
    "đặt lịch khám",
    "phòng khám",
    "bác sĩ",
    "chăm sóc sức khỏe",
    "hồ sơ bệnh nhân",
    "VitaCare",
  ],
  authors: [{ name: "VitaCare" }],
  icons: {
    icon: [
      { url: "/imgs/logo/logo_favicon.png", sizes: "any", type: "image/png" },
      { url: "/imgs/logo/logo_favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/imgs/logo/logo_favicon.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/imgs/logo/logo_favicon.png",
    apple: [
      {
        url: "/imgs/logo/logo_favicon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "VitaCare - Đặt lịch khám trực tuyến",
    description:
      "Đặt lịch khám và quản lý chăm sóc sức khỏe trực tuyến tại VitaCare.",
    type: "website",
    locale: "vi_VN",
    siteName: "VitaCare",
  },
  other: {
    "msapplication-TileColor": "#059669",
    "msapplication-config": "/browserconfig.xml",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${plusJakartaSans.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#059669" />
        <link rel="icon" href="/imgs/logo/logo_favicon.png" type="image/png" />
        <link rel="shortcut icon" href="/imgs/logo/logo_favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/imgs/logo/logo_favicon.png" />
      </head>
      <body
        className="font-sans antialiased text-slate-900 bg-white font-[450]"
        suppressHydrationWarning
      >
        <Suspense>
          <QueryProvider>
            <AuthProvider>
              <TokenHandler />
              <GoogleOneTap />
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
