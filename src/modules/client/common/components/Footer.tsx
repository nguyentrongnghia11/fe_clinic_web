'use client'

import Link from 'next/link'
import { Globe, Share2, Mail, MapPin, Phone } from 'lucide-react'
import { useClinicContact } from '../hooks/useClinicContact'
import ShareButton from './ShareButton'

const FooterClient = () => {
  const { branch, phone, email, phoneHref, emailHref, isLoading } = useClinicContact()
  return (
    <footer className="w-full bg-emerald-50/35 border-t border-emerald-100/80 pt-10 sm:pt-14 pb-8 sm:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 4-Column Balanced Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 pb-10 sm:pb-12">
          {/* Column 1: Brand Info */}
          <div className="flex flex-col space-y-4">
            <Link href="/" className="inline-flex items-center">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-12 sm:h-14 w-auto object-contain" />
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              Hệ thống chăm sóc sức khỏe thông minh, kết nối bệnh nhân với những giải pháp y tế tiên tiến nhất.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-1">
              <a href="/" aria-label="Trang chủ VitaCare" className="text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors p-2 rounded-lg bg-white border border-emerald-200 shadow-sm cursor-pointer">
                <Globe className="w-5 h-5" />
              </a>
              <ShareButton aria-label="Chia sẻ trang VitaCare" className="text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors p-2 rounded-lg bg-white border border-emerald-200 shadow-sm cursor-pointer">
                <Share2 className="w-5 h-5" />
              </ShareButton>
              {emailHref && <a href={emailHref} aria-label="Email" className="text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors p-2 rounded-lg bg-white border border-emerald-200 shadow-sm cursor-pointer">
                <Mail className="w-5 h-5" />
              </a>}
            </div>
          </div>

          {/* Column 2: Về VitaCare */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 mb-4 tracking-wider uppercase">
              Về VitaCare
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Giới thiệu phòng khám
                </Link>
              </li>
              <li>
                <Link href="/bac-si" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Đội ngũ Bác sĩ chuyên khoa
                </Link>
              </li>
              <li>
                <Link href="/huong-dan" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Quy trình & Hướng dẫn khám
                </Link>
              </li>
              <li>
                <Link href="/tin-tuc" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Tin tức & Kiến thức Y học
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Dịch vụ & Hỗ trợ */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 mb-4 tracking-wider uppercase">
              Dịch vụ & Hỗ trợ
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/dat-lich" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Đặt lịch hẹn khám online
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">
                  Trung tâm trợ giúp bệnh nhân
                </Link>
              </li>
              <li>
                <span className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">Chính sách bảo mật thông tin <span className="text-xs text-slate-500">(đang cập nhật)</span></span>
              </li>
              <li>
                <span className="text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors">Điều khoản sử dụng dịch vụ <span className="text-xs text-slate-500">(đang cập nhật)</span></span>
              </li>
            </ul>
          </div>

          {/* Column 4: Liên hệ */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 mb-1 tracking-wider uppercase">
              Thông tin liên hệ
            </h3>
            <p className="text-sm font-semibold text-slate-900">{branch?.name || (isLoading ? 'Đang tải cơ sở…' : 'Thông tin cơ sở đang cập nhật')}</p>
            {phoneHref && <a href={phoneHref} className="flex items-center gap-2.5 text-sm text-slate-600 font-medium"><Phone className="w-4 h-4 text-emerald-700 shrink-0" /><span>Điện thoại: <strong className="text-slate-900">{phone}</strong></span></a>}
            {emailHref && <a href={emailHref} className="flex items-center gap-2.5 text-sm text-slate-600 font-medium"><Mail className="w-4 h-4 text-emerald-700 shrink-0" /><span className="min-w-0 break-all">Email: <strong className="text-slate-900">{email}</strong></span></a>}
            {branch?.address && <p className="flex items-start gap-2.5 text-sm text-slate-600 font-medium"><MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Địa chỉ: <strong className="text-slate-900">{branch.address}</strong></span></p>}
          </div>
        </div>

        {/* App Download Banner Bar */}
        <div className="border-t border-emerald-100/80 py-6 sm:py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Tải ứng dụng y tế VitaCare</h4>
            <p className="text-sm text-slate-600 mt-1 font-medium">Liên kết tải ứng dụng đang được cập nhật. Bạn có thể đặt lịch ngay trên website.</p>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span
              className="bg-slate-900 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg font-bold flex items-center gap-2.5  transition-colors shadow-sm border border-slate-700 opacity-65"
            >
              <svg className="w-5 h-5 text-white shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.22.67-2.94 1.5-.64.73-1.2 1.87-1.05 2.97 1.12.09 2.27-.57 3-1.41z" />
              </svg>
              <div className="text-left leading-tight">
                <span className="text-[9px] block opacity-75 uppercase">Download on</span>
                <span className="text-xs sm:text-sm font-bold">App Store</span>
              </div>
            </span>
            <span
              className="bg-slate-900 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg font-bold flex items-center gap-2.5  transition-colors shadow-sm border border-slate-700 opacity-65"
            >
              <svg className="w-5 h-5 text-white shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M5.25 3.5a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5zm.968 4.606a.75.75 0 011.062 0L9.56 10.38a.75.75 0 11-1.062 1.062L6.218 9.172a.75.75 0 010-1.062z" />
                <path fillRule="evenodd" d="M4.822 2.038a.75.75 0 011.025.267L7.693 5.3a.75.75 0 11-1.292.76L4.555 3.063a.75.75 0 01.267-1.025zM12.923 8.358a.75.75 0 01.69 1.024L11.536 14.1a.75.75 0 11-1.381-.582l2.077-4.472a.75.75 0 01.691-.688zm.972-2.926a.75.75 0 10-1.382-.582l-2.076 4.472a.75.75 0 101.381.582l2.077-4.472z" clipRule="evenodd" />
                <path d="M3.25 11.25a.75.75 0 01.75-.75h12a.75.75 0 010 1.5H4a.75.75 0 01-.75-.75z" />
              </svg>
              <div className="text-left leading-tight">
                <span className="text-[9px] block opacity-75 uppercase">Get it on</span>
                <span className="text-xs sm:text-sm font-bold">Google Play</span>
              </div>
            </span>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-emerald-100/80 pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-center sm:text-left">
          <p className="text-xs sm:text-sm text-slate-600">
            &copy; {new Date().getFullYear()} VitaCare Healthcare Systems. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-600">
            <span>Thông tin giấy phép đang được cập nhật.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default FooterClient
