"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  User,
  Calendar,
  FileText,
  UserCog,
  Key,
  LogOut,
  ShieldCheck,
  ChevronDown,
  Search,
  CreditCard,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import NotificationDropdown from "./NotificationDropdown";
import { NAV_LINKS, SERVICE_GROUPS } from "../constants";
import {
  useHomepageQuery,
} from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { useBookingModalStore } from "@/modules/client/booking/stores/bookingModal.store";

const MenuPC = ({ isTransparent = false }: { isTransparent?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const { data: homepage } = useHomepageQuery("");
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const serviceGroups = SERVICE_GROUPS;
  const { isAuthenticated, logout, user, hasAdminAccess } = useAuth();
  const router = useRouter();
  const openBookingModal = useBookingModalStore((state) => state.openBookingModal);
  const displayName =
    user?.fullName || user?.email?.split("@")[0] || "Tài khoản";
  const avatarSrc = user?.avatarUrl || user?.avatar;
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [avatarSrc]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    setDoctorSearch(searchQuery);
    router.push(`/bac-si?${params.toString()}`);
  };

  return (
    <div
      className={`hidden w-full transition-all duration-300 xl:block ${
        isScrolled ? "shadow-soft-lg" : ""
      } ${isTransparent ? "header-transparent" : ""}`}
    >
      <div className="mx-auto w-full max-w-[1720px] px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex h-[72px] min-w-0 items-center gap-3 xl:gap-6">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center py-1 pl-2 xl:pl-6 2xl:pl-8" aria-label="VitaCare - Trang chủ">
            <img
              src="/imgs/logo/logo2.png"
              alt="VitaCare Logo"
              className="h-14 2xl:h-16 w-auto max-h-[64px] object-contain"
            />
          </Link>

          {/* Navigation */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center xl:flex h-full">
            <div className="relative group/nav h-full flex items-center">
              <Link
                href="/dat-lich"
                className={`nav-link flex items-center gap-1 whitespace-nowrap px-2.5 2xl:px-3.5 ${
                  isActive('/dat-lich') ? 'active' : ''
                }`}
              >
                Dịch vụ hỗ trợ <ChevronDown className="w-3.5 h-3.5" />
              </Link>
              <div className="hidden group-hover/nav:block absolute left-0 top-full w-[820px] rounded-lg border border-slate-200 bg-white p-6 shadow-2xl z-50 pointer-events-none group-hover/nav:pointer-events-auto">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#28a745]">
                    Dịch vụ dành cho bệnh nhân
                  </p>
                  <Link href="/dat-lich" className="text-xs font-bold text-[#28a745] hover:underline">
                    Tất cả dịch vụ →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  {serviceGroups.map((group) => (
                    <section key={group.label} className="border-r border-slate-100 pr-4 last:border-r-0">
                      <p className="mb-2.5 text-xs font-bold uppercase text-slate-800 tracking-wide">
                        {group.number}. {group.label}
                      </p>
                      <div className="space-y-1">
                        {group.items.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            className="block rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-[#28a745]/10 hover:text-[#28a745] font-medium transition-colors"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative group/nav h-full flex items-center">
              <Link
                href="/chuyen-khoa"
                className={`nav-link flex items-center gap-1 whitespace-nowrap px-2.5 2xl:px-3.5 ${
                  isActive('/chuyen-khoa') ? 'active' : ''
                }`}
              >
                Chuyên khoa <ChevronDown className="w-3.5 h-3.5" />
              </Link>
              <div className="hidden group-hover/nav:block absolute left-1/2 top-full w-[820px] -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-6 shadow-2xl z-50 pointer-events-none group-hover/nav:pointer-events-auto">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#28a745]">
                    Chuyên khoa nổi bật
                  </p>
                  <Link href="/chuyen-khoa" className="text-xs font-bold text-[#28a745] hover:underline">
                    Tất cả chuyên khoa →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  {[0, 1, 2].map((colIdx) => {
                    const colSpecialties = (homepage?.specialties || []).slice(colIdx * 4, (colIdx + 1) * 4);
                    return (
                      <section key={colIdx} className="border-r border-slate-100 pr-4 last:border-r-0">
                        <div className="space-y-1">
                          {colSpecialties.map((spec) => (
                            <Link
                              key={spec.id}
                              href={`/dich-vu?specialtyId=${spec.id}`}
                              className="block rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-[#28a745]/10 hover:text-[#28a745] font-medium transition-colors truncate"
                            >
                              {spec.name}
                            </Link>
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </div>
            </div>
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link shrink-0 whitespace-nowrap px-2.5 2xl:px-3.5 ${
                    active ? "active" : ""
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 xl:gap-2">
            {/* Search Input Box */}
            <div className="relative hidden w-44 shrink-0 min-[1800px]:block min-[1900px]:w-52">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Tìm kiếm bác sĩ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-100/80 border border-neutral-200/50 rounded-full text-sm outline-none focus:bg-white focus:border-brand/40 focus:ring-1 focus:ring-brand/20 transition-all text-neutral-700 placeholder:text-neutral-400"
              />
            </div>

            <NotificationDropdown isTransparent={isTransparent} />

            {/* User / Account */}
            {isAuthenticated ? (
              <div className="group relative ml-1">
                <button
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 transition-colors 2xl:px-3 ${
                    isTransparent
                      ? "text-white hover:bg-white/15"
                      : "hover:bg-cream-50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-semibold text-sm shrink-0 overflow-hidden">
                    {avatarSrc && !avatarError ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      displayName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span
                    className={`whitespace-nowrap text-sm font-semibold ${
                      isTransparent ? "text-white" : "text-charcoal-800"
                    }`}
                  >
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isTransparent ? "text-white/80" : "text-charcoal-800"
                    }`}
                  />
                </button>
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white p-2 border border-neutral-200/80 shadow-luxury opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  {/* User Header */}
                  <div className="px-3 py-2.5 mb-1 bg-cream-50/80 rounded-lg border border-neutral-100">
                    <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                      Tài khoản
                    </p>
                    <p className="text-sm font-semibold text-charcoal-800 truncate">
                      {displayName}
                    </p>
                  </div>

                  {/* Main Account */}
                  <div className="space-y-0.5">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <User className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Thông tin tài khoản</span>
                    </Link>
                  </div>

                  <div className="my-1.5 border-t border-neutral-100" />

                  {/* Patient Utilities */}
                  <div className="space-y-0.5">
                    <p className="px-3 pt-1 pb-1 text-[11px] font-semibold text-[#28a745] uppercase tracking-wider">
                      Tiện ích bệnh nhân
                    </p>
                    <Link
                      href="/profile/appointments"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <Calendar className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Quản lý lịch khám</span>
                    </Link>
                    <Link
                      href="/profile/records"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <FileText className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Hồ sơ khám bệnh</span>
                    </Link>
                    <Link
                      href="/profile/edit"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <UserCog className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Chỉnh sửa thông tin</span>
                    </Link>
                    <Link
                      href="/profile/change-password"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <Key className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Đổi mật khẩu</span>
                    </Link>
                  </div>

                  <div className="my-1.5 border-t border-neutral-100" />

                  {/* Other Options */}
                  <div className="space-y-0.5">
                    <Link
                      href="/profile/transactions"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                    >
                      <CreditCard className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                      <span>Lịch sử giao dịch</span>
                    </Link>
                    {hasAdminAccess() && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-[#28a745]/10 hover:text-[#28a745] transition-colors group"
                      >
                        <ShieldCheck className="w-4 h-4 text-neutral-400 group-hover:text-[#28a745] transition-colors shrink-0" />
                        <span>Quản trị</span>
                      </Link>
                    )}
                  </div>

                  <div className="my-1.5 border-t border-neutral-100" />

                  {/* Logout */}
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-red-600 hover:bg-red-50 transition-colors group"
                  >
                    <LogOut className="w-4 h-4 text-red-500 group-hover:text-red-600 transition-colors shrink-0" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="ml-1 flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs 2xl:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-all border border-slate-200"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Tài khoản</span>
                </Link>
              </div>
            )}

            {/* Nút Đặt lịch khám - Mở Modal chọn 6 hình thức khám */}
            <button
              type="button"
              onClick={openBookingModal}
              className="ml-1.5 xl:ml-2 inline-flex items-center gap-2 px-4 2xl:px-5 py-2 rounded-lg bg-[#28a745] hover:bg-[#218838] active:bg-[#1e7e34] text-white text-xs 2xl:text-sm font-bold shadow-sm transition-all whitespace-nowrap cursor-pointer shrink-0"
            >
              <Calendar className="w-4 h-4 stroke-[2]" />
              <span>Đặt lịch khám</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPC;
