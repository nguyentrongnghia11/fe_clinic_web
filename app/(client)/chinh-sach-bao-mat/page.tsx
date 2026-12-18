'use client'

import Link from 'next/link'
import ClientLayout from '@/modules/client/common/layouts/ClientLayout'
import { PRIVACY_POLICY_INTRO, PRIVACY_POLICY_SECTIONS } from '@/modules/client/common/constants/privacyPolicy'

export default function PrivacyPolicyPage() {
  return (
    <ClientLayout>
      <main className="bg-white py-10 sm:py-14">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">
          <header className="pb-6 border-b border-slate-200">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Chính sách bảo mật &amp; Dữ liệu y tế cá nhân (2026)
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {PRIVACY_POLICY_INTRO}
            </p>
          </header>

          <div className="mt-8 space-y-8">
            {PRIVACY_POLICY_SECTIONS.map((section) => (
              <section key={section.key} className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {section.title}
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <footer className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>Áp dụng cho hệ thống đặt lịch và Hồ sơ bệnh án điện tử VitaCare Clinic.</span>
            <Link
              href="/contact"
              className="font-semibold text-[#28a745] hover:text-[#218838] hover:underline"
            >
              Liên hệ hỗ trợ
            </Link>
          </footer>
        </article>
      </main>
    </ClientLayout>
  )
}
