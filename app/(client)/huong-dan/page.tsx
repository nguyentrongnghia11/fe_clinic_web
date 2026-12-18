'use client'

import { useState } from 'react'
import Link from 'next/link'
import ClientLayout from '@/modules/client/common/layouts/ClientLayout'
import {
  QrCode,
  Calendar,
  HelpCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
} from 'lucide-react'

export default function GuidePage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const steps = [
    {
      step: 1,
      title: 'Người bệnh đặt lịch khám',
      desc: 'Chọn dịch vụ, cơ sở và khung giờ phù hợp. Chọn hồ sơ người bệnh hoặc tạo hồ sơ mới, sau đó kiểm tra thông tin và hoàn tất đặt lịch.',
      icon: Calendar,
    },
    {
      step: 2,
      title: 'Nhân viên tiếp nhận check-in',
      desc: 'Khi đến cơ sở đã đặt, người bệnh xuất trình mã QR trên phiếu hẹn tại quầy tiếp nhận. Nhân viên kiểm tra lịch hẹn và xác nhận người bệnh đã đến trên phần mềm.',
      icon: QrCode,
    },
    {
      step: 3,
      title: 'Bác sĩ xem danh sách chờ khám',
      desc: 'Bác sĩ xem danh sách lịch chờ khám trên phần mềm sau khi nhân viên tiếp nhận check-in. Người bệnh chờ tại khu vực do nhân viên hướng dẫn.',
      icon: ClipboardList,
    },
  ]

  const faqs = [
    {
      q: 'Tôi nên đến phòng khám trước giờ hẹn bao lâu?',
      a: 'Bạn nên đến trước giờ hẹn từ 10 đến 15 phút và đến quầy tiếp nhận để nhân viên check-in.',
    },
    {
      q: 'Tôi có thể lấy mã QR Check-in ở đâu?',
      a: (
        <>
          Sau khi đặt lịch thành công, mở phiếu hẹn trong mục{' '}
          <Link href="/profile/appointments" className="font-semibold text-emerald-700 underline">
            Lịch hẹn
          </Link>{' '}
          để xem mã QR.
        </>
      ),
    },
    {
      q: 'Nếu tôi bị trễ giờ hẹn khám thì phải làm thế nào?',
      a: 'Liên hệ phòng khám hoặc báo với nhân viên tại quầy tiếp nhận để được hướng dẫn về lịch hẹn.',
    },
    {
      q: 'Tôi có thể đặt lịch khám cho người thân trong gia đình không?',
      a: 'Có. Bạn có thể tạo hồ sơ người thân trong tài khoản và chọn hồ sơ đó khi đặt lịch.',
    },
  ]

  return (
    <ClientLayout>
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <header className="border border-slate-300 bg-white px-6 py-10 rounded-xl shadow-sm text-center">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-4xl uppercase tracking-tight">
              Hướng dẫn đặt lịch và tiếp nhận khám
            </h1>
            <p className="mt-3 mx-auto max-w-3xl text-sm leading-relaxed text-slate-600">
              VitaCare hỗ trợ đặt lịch khám, xác nhận người bệnh đã đến tại quầy tiếp nhận và hiển thị danh sách chờ khám cho bác sĩ.
            </p>
          </header>

          <section className="mt-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold uppercase text-slate-900">Các bước thực hiện</h2>
              <Link href="/dat-lich" className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1">
                Đặt lịch khám ngay <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-5">
              {steps.map((item) => {
                const Icon = item.icon
                return (
                  <article
                    key={item.step}
                    className="flex flex-col md:flex-row gap-6 rounded-xl border border-slate-300 bg-white p-6 shadow-sm transition hover:border-emerald-700"
                  >
                    <div className="flex items-center md:flex-col justify-between md:justify-center gap-3 md:w-32 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-4">
                      <span className="text-3xl font-extrabold text-emerald-800">{item.step}</span>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 md:self-center">
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          {/* FAQ Accordion Section */}
          <section className="mt-12 border border-slate-300 bg-white p-6 sm:p-8 rounded-xl shadow-sm">
            <div className="mb-6 flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-emerald-700" />
              <h2 className="text-xl font-bold uppercase text-slate-900">Câu hỏi thường gặp (FAQ)</h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index
                return (
                  <div
                    key={index}
                    className="rounded-lg border border-slate-200 bg-slate-50/50 transition hover:border-slate-300"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between p-4 text-left font-bold text-slate-900 text-xs sm:text-sm"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-emerald-700 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-200 p-4 text-xs leading-relaxed text-slate-600 bg-white rounded-b-lg">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Bottom Action Banner */}
          <section className="mt-10 rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/dat-lich"
                className="rounded-lg bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition-colors shadow-sm"
              >
                Đặt lịch khám ngay
              </Link>
              <Link
                href="/bac-si"
                className="rounded-lg border border-emerald-700 bg-white px-6 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Tìm bác sĩ chuyên khoa
              </Link>
            </div>
          </section>
        </div>
      </main>
    </ClientLayout>
  )
}
