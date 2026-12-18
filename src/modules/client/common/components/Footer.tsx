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
                  Hướng dẫn khám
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
