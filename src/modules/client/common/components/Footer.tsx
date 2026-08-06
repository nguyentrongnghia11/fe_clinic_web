"use client";
import React from "react";
import Link from "next/link";
import {
  Globe,
  ShareNetwork,
  Envelope,
  MapPin
} from "@phosphor-icons/react";

const FooterClient = () => {
  return (
    <footer className="w-full bg-white border-t border-neutral-100 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 pb-12">
          
          {/* Column 1: Brand Info */}
          <div className="flex flex-col space-y-4">
            <Link href="/" className="inline-block">
              <span className="text-[20px] font-extrabold text-brand tracking-tight">
                MediLink Global
              </span>
            </Link>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-sm">
              Hệ thống chăm sóc sức khỏe toàn cầu, kết nối bệnh nhân với những giải pháp y tế tiên tiến nhất.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-4 pt-2">
              <a href="#" aria-label="Website" className="text-neutral-400 hover:text-brand transition-colors">
                <Globe className="w-5 h-5" />
              </a>
              <a href="#" aria-label="Share" className="text-neutral-400 hover:text-brand transition-colors">
                <ShareNetwork className="w-5 h-5" />
              </a>
              <a href="mailto:contact@medilink.global" aria-label="Email" className="text-neutral-400 hover:text-brand transition-colors">
                <Envelope className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Column 2: Về MediLink */}
          <div>
            <h3 className="text-sm font-bold text-neutral-800 mb-4 tracking-wide uppercase">
              Về MediLink
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  Hospital Careers
                </Link>
              </li>
              <li>
                <Link href="/tin-tuc" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  Medical Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Hỗ trợ */}
          <div>
            <h3 className="text-sm font-bold text-neutral-800 mb-4 tracking-wide uppercase">
              Hỗ trợ
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/contact" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-neutral-500 hover:text-brand transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Liên hệ */}
          <div className="flex flex-col space-y-3.5">
            <h3 className="text-sm font-bold text-neutral-800 mb-0.5 tracking-wide uppercase">
              Liên hệ
            </h3>
            <div className="text-sm text-neutral-500">
              <span className="font-semibold text-neutral-600">Hotline:</span> 1900 123 456
            </div>
            <div className="text-sm text-neutral-500">
              <span className="font-semibold text-neutral-600">Email:</span> contact@medilink.global
            </div>
            <div className="flex items-center gap-2 text-brand text-sm font-bold pt-1.5">
              <MapPin className="w-5 h-5 shrink-0" weight="fill" />
              <span>Hà Nội, Việt Nam</span>
            </div>
          </div>

        </div>

        {/* Separator */}
        <div className="border-t border-neutral-100 pt-8 flex items-center justify-between">
          <p className="text-xs sm:text-sm text-neutral-400">
            &copy; 2024 MediLink Healthcare Systems. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterClient;
