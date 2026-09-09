"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { HiSearch, HiChevronDown } from "react-icons/hi";
import { FaChevronDown } from "react-icons/fa";
import {
  User,
  Calendar,
  FileText,
  UserCog,
  Key,
  Heart,
  LogOut,
  ShieldCheck,
  Stethoscope,
  Eye,
  Activity,
  Zap,
  Sparkles,
  Baby,
  Wind,
  Building2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import NotificationDropdown from "./NotificationDropdown";
import { Question } from "@phosphor-icons/react";
import { NAV_LINKS, SERVICE_GROUPS } from "../constants";
import {
  useHomepageQuery,
  useNavigationQuery,
} from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { useBookingModalStore } from "@/modules/client/booking/stores/bookingModal.store";

const getSpecialtyMenuIcon = (name: string) => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('mắt')) return Eye;
  if (lower.includes('răng') || lower.includes('hàm')) return Sparkles;
  if (lower.includes('tim')) return Heart;
  if (lower.includes('nhi')) return Baby;
  if (lower.includes('thần kinh')) return Zap;
  if (lower.includes('hô hấp')) return Wind;
  if (lower.includes('tai') || lower.includes('mũi') || lower.includes('họng')) return Activity;
  return Stethoscope;
};

const MenuPC = ({ isTransparent = false }: { isTransparent?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const { data: navigation } = useNavigationQuery();
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const { data: homepage } = useHomepageQuery(selectedBranchId);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const serviceGroups = homepage?.bookingMethods.length
    ? [
        {
          number: 1,
          label: "Hình thức đặt khám",
          items: homepage.bookingMethods.map((method) => ({
            label: method.displayName,
            href: method.route || "/dat-lich",
          })),
        },
        ...SERVICE_GROUPS.slice(1),
      ]
    : SERVICE_GROUPS;
  const { isAuthenticated, logout, user, hasAdminAccess } = useAuth();
  const router = useRouter();
  const openBookingModal = useBookingModalStore((state) => state.openBookingModal);
  const displayName =
    user?.fullName || user?.email?.split("@")[0] || "Tài khoản";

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
                Dịch vụ hỗ trợ <HiChevronDown className="text-sm" />
              </Link>
              <div className="hidden group-hover/nav:block absolute left-0 top-full w-[820px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl z-50 pointer-events-none group-hover/nav:pointer-events-auto">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    Dịch vụ dành cho bệnh nhân
                  </p>
                  <Link href="/dat-lich" className="text-xs font-bold text-emerald-700 hover:underline">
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
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 font-medium transition-colors"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                            <span>{item.label}</span>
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
                Chuyên khoa <HiChevronDown className="text-sm" />
              </Link>
              <div className="hidden group-hover/nav:block absolute left-1/2 top-full w-[720px] -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-4 shadow-2xl z-50 pointer-events-none group-hover/nav:pointer-events-auto">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-200">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                    Chuyên khoa khám chữa bệnh
                  </span>
                  <Link href="/bac-si" className="text-[11px] font-bold text-emerald-700 hover:underline">
                    Tất cả chuyên khoa →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-x-5 gap-y-3.5">
                  {(navigation?.specialties ?? navigation?.departments ?? []).map((specialty) => (
                    <div key={specialty.id} className="min-w-0">
                      <Link
                        href={`/bac-si?specialtyId=${specialty.id}`}
                        className="flex items-center gap-2 rounded-lg p-2 text-xs font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                        title={specialty.name}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span className="truncate">{specialty.name}</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/bac-si"
              className={`nav-link whitespace-nowrap px-2.5 2xl:px-3.5 ${
                isActive('/bac-si') ? 'active' : ''
              }`}
            >
              Đội ngũ Bác sĩ
            </Link>
            {NAV_LINKS.filter((link) => link.href !== "/bac-si").map((link) => {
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
              <HiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-lg" />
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
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-2 py-2 transition-colors 2xl:px-3 ${
                    isTransparent
                      ? "text-white hover:bg-white/15"
                      : "hover:bg-cream-50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <span
                    className={`whitespace-nowrap text-sm font-semibold ${
                      isTransparent ? "text-white" : "text-charcoal-800"
                    }`}
                  >
                    {displayName}
                  </span>
                  <FaChevronDown
                    className={`text-xs shrink-0 ${
                      isTransparent ? "text-white/80" : "text-charcoal-800"
                    }`}
                  />
                </button>
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white p-2 border border-neutral-200/80 shadow-luxury opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  {/* User Header */}
                  <div className="px-3 py-2.5 mb-1 bg-cream-50/80 rounded-xl border border-neutral-100">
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
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <User className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
                      <span>Thông tin tài khoản</span>
                    </Link>
                  </div>

                  <div className="my-1.5 border-t border-neutral-100" />

                  {/* Patient Utilities */}
                  <div className="space-y-0.5">
                    <p className="px-3 pt-1 pb-1 text-[11px] font-semibold text-brand uppercase tracking-wider">
                      Tiện ích bệnh nhân
                    </p>
                    <Link
                      href="/profile/appointments"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <Calendar className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
                      <span>Quản lý lịch khám</span>
                    </Link>
                    <Link
                      href="/profile/records"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <FileText className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
                      <span>Hồ sơ bệnh án</span>
                    </Link>
                    <Link
                      href="/profile/edit"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <UserCog className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
                      <span>Chỉnh sửa thông tin</span>
                    </Link>
                    <Link
                      href="/profile/change-password"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <Key className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
                      <span>Đổi mật khẩu</span>
                    </Link>
                  </div>

                  <div className="my-1.5 border-t border-neutral-100" />

                  {/* Other Options */}
                  <div className="space-y-0.5">
                    <Link
                      href="/favorite"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                    >
                      <Heart className="w-4 h-4 text-neutral-400 group-hover:text-red-500 transition-colors shrink-0" />
                      <span>Yêu thích</span>
                    </Link>
                    {hasAdminAccess() && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-slate-700 hover:bg-emerald-50 hover:text-brand transition-colors group"
                      >
                        <ShieldCheck className="w-4 h-4 text-neutral-400 group-hover:text-brand transition-colors shrink-0" />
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
              className="ml-1.5 xl:ml-2 inline-flex items-center gap-2 px-4 2xl:px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs 2xl:text-sm font-bold shadow-sm transition-all whitespace-nowrap cursor-pointer shrink-0"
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
