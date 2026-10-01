'use client'

import { useState } from 'react'
import Link from 'next/link'
import ClientLayout from '@/modules/client/common/layouts/ClientLayout'
import {
  QrCode,
  Calendar,
  UserCheck,
  FileText,
  CreditCard,
  Clock,
  HelpCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  Building2,
  Pill,
} from 'lucide-react'

export default function GuidePage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const steps = [
    {
      step: '01',
      title: 'Đặt lịch hẹn khám online',
      desc: 'Chủ động chọn Chuyên khoa, Bác sĩ chỉ định hoặc Khám ngoài giờ. Điền thông tin bệnh nhân và thanh toán qua PayOS (VietQR) hoặc giữ chỗ.',
      icon: Calendar,
      badge: 'Nhanh chóng & Tiết kiệm thời gian',
      details: [
        'Hệ thống tự động giữ chỗ slot khám trong 10 phút để hoàn tất thanh toán.',
        'Hỗ trợ đặt khám cho bản thân hoặc hồ sơ người thân trong gia đình.',
        'Xác nhận lịch hẹn tức thì qua tin nhắn và Hồ sơ cá nhân.',
      ],
    },
    {
      step: '02',
      title: 'Quét mã QR Check-in tự động tại Kiosk',
      desc: 'Khi tới phòng khám, bệnh nhân chỉ cần đưa mã QR trên phiếu hẹn điện tử vào máy Kiosk Check-in để nhận Số thứ tự khám ngay lập tức.',
      icon: QrCode,
      badge: 'Không cần xếp hàng lấy số',
      details: [
        'Kiosk tự động nhận diện hồ sơ bệnh nhân qua QR Code hoặc Số điện thoại.',
        'Đối với lịch Khám Chuyên khoa: Hệ thống tự động chọn Bác sĩ đang trực và phân bổ vào danh sách khám.',
        'In phiếu STT và chỉ dẫn lối vào phòng khám cụ thể.',
      ],
    },
    {
      step: '03',
      title: 'Vào thăm khám lâm sàng',
      desc: 'Bệnh nhân di chuyển đến trước phòng khám ghi trên phiếu STT. Theo dõi màn hình hiển thị điện tử ngoài cửa phòng bác sĩ.',
      icon: Stethoscope,
      badge: 'Đúng số thứ tự & Minh bạch',
      details: [
        'Bác sĩ gọi tên theo số thứ tự hiển thị tự động trên hệ thống.',
        'Thăm khám lâm sàng, hỏi tiền sử bệnh và đưa ra chẩn đoán ban đầu.',
        'Nếu có chỉ định cận lâm sàng (Xét nghiệm/X-quang), mã QR chỉ định sẽ được tạo tự động.',
      ],
    },
    {
      step: '04',
      title: 'Thực hiện Cận lâm sàng (nếu có)',
      desc: 'Quét mã QR chỉ định tại phòng Xét nghiệm / Siêu âm / X-quang. Kết quả cận lâm sàng sẽ tự động liên thông tới máy Bác sĩ.',
      icon: FileText,
      badge: 'Kết quả liên thông tự động',
      details: [
        'Không cần cầm bản giấy đi lại giữa các phòng ban.',
        'Kỹ thuật viên cập nhật kết quả trực tiếp lên hệ thống quản lý.',
        'Bác sĩ quay lại màn hình tư vấn khi có đầy đủ kết quả.',
      ],
    },
    {
      step: '05',
      title: 'Nhận đơn thuốc & Hoàn tất khám',
      desc: 'Bác sĩ kết luận chẩn đoán ICD-10, kê đơn thuốc điện tử. Bệnh nhân nhận thuốc tại Nhà thuốc phòng khám và xem lại Hồ sơ bệnh án online.',
      icon: Pill,
      badge: 'Lưu trữ Hồ sơ trọn đời',
      details: [
        'Đơn thuốc được đồng bộ tức thì xuống quầy Nhà thuốc.',
        'Xem lại lịch sử khám, đơn thuốc và kết quả cận lâm sàng trong mục Hồ sơ cá nhân mọi lúc.',
        'Hệ thống gửi nhắc lịch tái khám tự động qua SMS/App.',
      ],
    },
  ]

  const faqs = [
    {
      q: 'Tôi nên đến phòng khám trước giờ hẹn bao lâu?',
      a: 'Bạn nên đến trước giờ hẹn từ 10 - 15 phút để thực hiện quét mã QR Check-in tại máy Kiosk hoặc quầy Lễ tân, đảm bảo vào khám đúng khung giờ đã đặt.',
    },
    {
      q: 'Nếu tôi đặt lịch khám theo Chuyên khoa (chưa chọn Bác sĩ cụ thể) thì ai sẽ khám cho tôi?',
      a: 'Khi bạn đến phòng khám và quét mã QR Check-in, hệ thống sẽ tự động kiểm tra danh sách Bác sĩ đang trực thuộc chuyên khoa đó và phân bổ bạn vào danh sách khám của Bác sĩ phù hợp nhất.',
    },
    {
      q: 'Tôi có thể lấy mã QR Check-in ở đâu?',
      a: 'Sau khi đặt lịch thành công, mã QR Check-in sẽ được hiển thị ngay trên màn hình hoàn tất, gửi qua tin nhắn SMS và lưu trữ trong mục "Hồ sơ cá nhân > Lịch hẹn của tôi".',
    },
    {
      q: 'Nếu tôi bị trễ giờ hẹn khám thì phải làm thế nào?',
      a: 'Nếu bị trễ khung giờ đặt trước quá 15 phút, khi bạn quét mã QR Check-in tại Kiosk, hệ thống sẽ hỗ trợ chuyển sang chế độ chờ xếp số theo lượt thực tế của ca trực đó.',
    },
    {
      q: 'Tôi có thể đặt lịch khám cho người thân trong gia đình không?',
      a: 'Có, bạn hoàn toàn có thể tạo thêm Hồ sơ người thân (Bố mẹ, con cái, người giám hộ) trong tài khoản cá nhân và chủ động chọn hồ sơ cần đặt lịch.',
    },
  ]

  return (
    <ClientLayout>
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Header Banner */}
          <header className="border border-slate-300 bg-white px-6 py-10 rounded-xl shadow-sm text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <ShieldCheck className="h-4 w-4" /> Hướng dẫn bệnh nhân
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-4xl uppercase tracking-tight">
              Quy trình Kiosk Check-in & Hướng dẫn Đặt khám
            </h1>
            <p className="mt-3 mx-auto max-w-3xl text-sm leading-relaxed text-slate-600">
              Quy trình khám chữa bệnh thông minh tại VitaCare – Giúp bệnh nhân chủ động thời gian, quét mã QR Check-in tự động tại Kiosk và không cần xếp hàng chờ đợi.
            </p>
          </header>

          {/* Feature Highlight Cards: Dual Kiosk & MoMo */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Check-in tự động tại Kiosk</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Chỉ cần đưa mã QR trên phiếu hẹn vào máy Kiosk tại sảnh phòng khám để nhận Số thứ tự khám và phân phòng tự động trong 3 giây.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                <CreditCard className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Thanh toán PayOS (VietQR) & Giữ chỗ tức thì</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Giữ slot khám trong 10 phút, tích hợp cổng thanh toán VietQR tự động hoặc giữ chỗ thanh toán trực tiếp tại quầy.
                </p>
              </div>
            </div>
          </div>

          {/* 5 Steps Guide */}
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Các bước thực hiện</span>
                <h2 className="text-2xl font-bold uppercase text-slate-900">5 Bước quy trình thăm khám</h2>
              </div>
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

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                        <span className="rounded bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 font-medium">{item.desc}</p>

                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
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
            <h3 className="text-xl font-bold text-emerald-900">Bạn đã sẵn sàng trải nghiệm đặt khám thông minh?</h3>
            <p className="mt-2 text-xs text-emerald-700 max-w-xl mx-auto">
              Đặt lịch khám ngay hôm nay để nhận mã QR Check-in tự động và trải nghiệm dịch vụ chăm sóc sức khỏe toàn diện.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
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
