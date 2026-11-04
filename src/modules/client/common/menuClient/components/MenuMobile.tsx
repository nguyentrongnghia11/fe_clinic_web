"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { NAV_LINKS, SERVICE_GROUPS } from "../constants";
import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { useBookingModalStore } from "@/modules/client/booking/stores/bookingModal.store";
import NotificationDropdown from "./NotificationDropdown";
import { useClinicContact } from "../../hooks/useClinicContact";
import ShareButton from "../../components/ShareButton";
import {
  Menu,
  Search,
  X,
  ChevronDown,
  Home,
  Building2,
  Newspaper,
  Mail,
  User,
  LogOut,
  Settings,
  Calendar,
  FileText,
  UserCog,
  Key,
  Shield,
  CreditCard,
  Phone,
  Globe,
  Share2,
} from "lucide-react";

const MenuMobile = ({ isTransparent = false }: { isTransparent?: boolean }) => {
  const { branch, phoneHref, emailHref } = useClinicContact();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const { data: navigation } = useNavigationQuery();
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const serviceGroups = SERVICE_GROUPS;
  const { isAuthenticated, logout, user, hasAdminAccess } = useAuth();
  const router = useRouter();
  const openBookingModal = useBookingModalStore((state) => state.openBookingModal);
  const displayName = user?.fullName || user?.email?.split("@")[0] || "Khách";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open && !search) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, search]);

  const toggleMenu = () => setOpen((prev) => !prev);
  const toggleSearch = () => setSearch((prev) => !prev);

  const handleLogout = () => {
    logout();
    toggleMenu();
  };

  const handleSearch = () => {
    setDoctorSearch(searchQuery);
    router.push(`/bac-si?q=${searchQuery}`);
    toggleSearch();
  };

  const getIconForHref = (href: string) => {
    switch (href) {
      case "/dich-vu":
        return <Settings className="w-4 h-4" />;
      case "/phong-kham":
        return <Home className="w-4 h-4" />;
      case "/bac-si":
        return <User className="w-4 h-4" />;
      case "/tin-tuc":
        return <Newspaper className="w-4 h-4" />;
      default:
        return <Building2 className="w-4 h-4" />;
    }
  };

  const navItems = [
    ...NAV_LINKS.map((link) => ({
      type: "link" as const,
      label: link.label,
      href: link.href,
      icon: getIconForHref(link.href),
    })),
    {
      type: "link" as const,
      label: "Liên hệ",
      href: "/contact",
      icon: <Mail className="w-4 h-4" />,
    },
  ];

  return (
    <>
      {/* Header mobile */}
      <div
        className={`flex items-center justify-between px-3 sm:px-4 py-2.5 transition-colors xl:hidden ${
          isTransparent ? 'text-white' : 'bg-white border-b border-neutral-100'
        }`}
      >
        <button
          onClick={toggleMenu}
          aria-label="Mở menu điều hướng" aria-expanded={open} aria-controls="client-mobile-menu"
          className={`p-2 rounded-lg shrink-0 transition-colors ${
            isTransparent ? 'text-white hover:bg-white/15' : 'hover:bg-cream-50'
          }`}
        >
          <Menu className={`w-5 h-5 ${isTransparent ? 'text-white' : 'text-charcoal-800'}`} />
        </button>
        <Link
          href="/"
          className="flex justify-center items-center py-0.5"
        >
          <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-9 sm:h-10 w-auto max-h-[40px] object-contain" />
        </Link>
        <div className="flex items-center gap-1.5">
          <NotificationDropdown isTransparent={isTransparent} />
          <button
            type="button"
            onClick={openBookingModal}
            className="px-3 py-1.5 bg-[#28a745] hover:bg-[#218838] active:bg-[#1e7e34] text-white text-xs font-bold rounded-lg shadow-sm transition-colors shrink-0 cursor-pointer"
          >
            <span>Đặt khám</span>
          </button>
          <button
            onClick={toggleSearch}
            aria-label="Mở tìm kiếm" aria-expanded={search}
            className={`p-1.5 rounded-lg shrink-0 transition-colors ${
              isTransparent ? 'text-white hover:bg-white/15' : 'hover:bg-cream-50'
            }`}
          >
            <Search className={`w-5 h-5 ${isTransparent ? 'text-white' : 'text-charcoal-800'}`} />
          </button>
        </div>
      </div>

      {mounted && createPortal(<>
        {/* Slide menu is portaled to body so the blurred header cannot constrain it. */}
        <aside id="client-mobile-menu"
          className={`fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white shadow-luxury z-[10001] transform transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"
            }`}
          aria-hidden={!open}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-neutral-100 flex justify-between items-center bg-cream-50">
              <Link
                href="/"
                onClick={toggleMenu}
                className="flex items-center"
              >
                <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-10 w-auto object-contain" />
              </Link>
              <button onClick={toggleMenu} aria-label="Đóng menu điều hướng" className="p-2 rounded-lg hover:bg-neutral-100 transition-colors">
                <X className="text-neutral-500 w-5 h-5" />
              </button>
            </div>

            {/* Auth + Đăng tin */}
            <div className="p-4 space-y-3 border-b border-neutral-100">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-emerald-50 to-cream-50 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-emerald-600 flex items-center justify-center text-white font-bold text-lg">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-charcoal-800 truncate">
                        {displayName}
                      </p>
                      <Link
                        href="/profile"
                        onClick={toggleMenu}
                        className="text-xs text-brand hover:underline font-medium"
                      >
                        Xem hồ sơ
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <p className="px-1 text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">Tiện ích bệnh nhân</p>
                    <Link
                      href="/profile/appointments"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-neutral-50 text-charcoal-800 hover:bg-emerald-50 rounded-lg text-sm font-normal transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                      Quản lý lịch khám
                    </Link>
                    <Link
                      href="/profile/records"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-neutral-50 text-charcoal-800 hover:bg-emerald-50 rounded-lg text-sm font-normal transition-colors"
                    >
                      <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                      Hồ sơ bệnh án
                    </Link>
                    <Link
                      href="/profile/edit"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-neutral-50 text-charcoal-800 hover:bg-emerald-50 rounded-lg text-sm font-normal transition-colors"
                    >
                      <UserCog className="w-4 h-4 text-emerald-700 shrink-0" />
                      Chỉnh sửa thông tin
                    </Link>
                    <Link
                      href="/profile/change-password"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-neutral-50 text-charcoal-800 hover:bg-emerald-50 rounded-lg text-sm font-normal transition-colors"
                    >
                      <Key className="w-4 h-4 text-emerald-700 shrink-0" />
                      Đổi mật khẩu
                    </Link>
                    <Link
                      href="/profile/transactions"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-neutral-50 text-charcoal-800 hover:bg-emerald-50 rounded-lg text-sm font-normal transition-colors"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-700 shrink-0" />
                      Lịch sử giao dịch
                    </Link>
                  </div>
                  {hasAdminAccess() && (
                    <Link
                      href="/admin"
                      onClick={toggleMenu}
                      className="flex items-center gap-3 px-4 py-3 bg-emerald-50 text-brand hover:bg-emerald-100 rounded-lg text-sm font-normal transition-colors"
                    >
                      <Shield className="w-4 h-4 text-emerald-700" />
                      Quản trị
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-sm font-normal transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-600" />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={toggleMenu}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-700 text-white rounded-lg text-sm font-semibold hover:bg-emerald-800 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    Tài khoản
                  </Link>
                </div>
              )}
            </div>

            {/* Nav items */}
            <nav className="flex-1 overflow-y-auto py-2">
              <Link
                href="/"
                onClick={toggleMenu}
                className="flex items-center px-5 py-4 text-brand hover:bg-emerald-50 border-b border-neutral-50 transition-colors"
              >
                <Home className="mr-4 w-4 h-4 text-brand" />
                <span className="text-base font-semibold">Trang chủ</span>
              </Link>
              <button onClick={() => setExpandedMenu(expandedMenu === 'services' ? null : 'services')} className="flex w-full items-center px-5 py-4 text-charcoal-800 hover:bg-emerald-50 border-b border-neutral-50">
                <Settings className="mr-4 w-4 h-4 text-brand" /><span className="flex-1 text-left text-base font-semibold">Dịch vụ</span><ChevronDown className="w-4 h-4" />
              </button>
              {expandedMenu === 'services' && <div className="bg-emerald-50/60 px-5 py-2">{serviceGroups.map((group) => <div key={group.label} className="border-b border-emerald-100 py-3 pl-9"><p className="mb-1 text-sm font-bold text-charcoal-800">{group.number}. {group.label}</p>{group.items.map((item) => <Link key={item.label} href={item.href} onClick={toggleMenu} className="block py-1.5 pl-3 text-sm text-neutral-600 hover:text-brand">• {item.label}</Link>)}</div>)}</div>}
              <button onClick={() => setExpandedMenu(expandedMenu === 'departments' ? null : 'departments')} className="flex w-full items-center px-5 py-4 text-charcoal-800 hover:bg-emerald-50 border-b border-neutral-50">
                <Building2 className="mr-4 w-4 h-4 text-brand" /><span className="flex-1 text-left text-base font-semibold">Chuyên khoa</span><ChevronDown className="w-4 h-4" />
              </button>
              {expandedMenu === 'departments' && <div className="max-h-72 overflow-y-auto bg-emerald-50/60 px-5 py-2">{(navigation?.specialties ?? navigation?.departments ?? []).map((specialty) => <div key={specialty.id} className="border-b border-emerald-100 py-3 pl-9"><Link href={`/dich-vu?specialtyId=${specialty.id}`} onClick={toggleMenu} className="font-semibold text-brand">{specialty.name}</Link><p className="mt-1 text-xs text-neutral-500">{specialty.description || 'Chuyên khoa khám bệnh'}</p></div>)}</div>}
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={toggleMenu}
                  className="flex items-center px-5 py-4 text-charcoal-800 hover:bg-emerald-50 border-b border-neutral-50 transition-colors"
                >
                  <span className="mr-4 text-brand">{item.icon}</span>
                  <span className="text-base font-semibold">{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* Social & Contact */}
            <div className="p-4 border-t border-neutral-100 flex justify-center gap-3">
              {phoneHref && (<a
                href={phoneHref}
                aria-label={`Gọi ${branch?.name || "cơ sở"}`}
                className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200 p-2 rounded-lg hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Phone className="w-5 h-5" />
              </a>)}
              {emailHref && (<a
                href={emailHref}
                aria-label="Email"
                className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200 p-2 rounded-lg hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Mail className="w-5 h-5" />
              </a>)}
              <a
                href="/"
                aria-label="Website VitaCare"
                className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200 p-2 rounded-lg hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Globe className="w-5 h-5" />
              </a>
              <ShareButton aria-label="Chia sẻ trang VitaCare"
                className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200 p-2 rounded-lg hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Share2 className="w-5 h-5" />
              </ShareButton>
            </div>
          </div>
        </aside>

        {/* Backdrop */}
        {open && (
          <div
            className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-sm z-[10000] transition-opacity"
            onClick={toggleMenu}
          />
        )}

        {/* Search Modal Overlay */}
        {search && (
          <div className="fixed inset-0 z-[10002] flex flex-col">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm"
              onClick={toggleSearch}
            />

            {/* Search panel */}
            <div className="relative z-10 w-full max-w-2xl mx-auto mt-16 px-4 animate-scale-in">
              <div className="bg-white rounded-2xl shadow-luxury overflow-hidden">
                {/* Search bar */}
                <div className="p-4 border-b border-neutral-100">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Tìm chuyên khoa, bác sĩ..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        autoFocus
                        className="w-full pl-11 pr-4 py-3.5 bg-cream-50 border-2 border-neutral-200 rounded-lg text-sm focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all"
                      />
                    </div>
                    <button
                      onClick={toggleSearch}
                      aria-label="Đóng tìm kiếm"
                      className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Quick searches */}
                <div className="px-4 py-3 flex flex-wrap gap-2">
                  {["Nội Tổng Quát", "Tim Mạch", "Nhi Khoa", "Thần Kinh", "Da Liễu"].map(
                    (item) => (
                      <button
                        key={item}
                        onClick={() => setSearchQuery(item)}
                        className="px-4 py-2 bg-neutral-100 hover:bg-emerald-100 hover:text-brand text-charcoal-700 rounded-lg text-sm font-medium transition-colors"
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                {/* Popular searches */}
                <div className="px-4 pb-4">
                  <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Xu hướng tìm kiếm
                  </p>
                  <div className="space-y-1">
                    {[
                      "Bác sĩ tim mạch giỏi",
                      "Khám tổng quát ở đâu",
                      "Phòng khám nhi uy tín",
                      "Đặt lịch khám online",
                    ].map((term) => (
                      <button
                        key={term}
                        onClick={() => setSearchQuery(term)}
                        className="w-full flex items-center gap-3 px-3 py-3 text-charcoal-700 hover:bg-cream-50 rounded-lg text-sm transition-colors group"
                      >
                        <Search className="w-4 h-4 text-neutral-300 group-hover:text-brand" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Footer CTA */}
                <div className="px-4 py-3 bg-cream-50 border-t border-neutral-100 flex items-center justify-between">
                  <button
                    onClick={handleSearch}
                    className="btn-primary text-sm flex items-center gap-1.5"
                  >
                    <Search className="w-4 h-4" />
                    Tìm kiếm ngay
                  </button>
                  <Link
                    href="/bac-si"
                    onClick={toggleSearch}
                    className="text-xs text-neutral-400 hover:text-brand transition-colors"
                  >
                    Xem tất cả bác sĩ
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </>, document.body)}
    </>
  );
};

export default MenuMobile;
