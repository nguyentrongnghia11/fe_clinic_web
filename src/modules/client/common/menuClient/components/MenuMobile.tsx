"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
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
  const pathname = usePathname();
  const openBookingModal = useBookingModalStore((state) => state.openBookingModal);
  const displayName = user?.fullName || user?.email?.split("@")[0] || "Khách";

  const patientLinks = [
    { href: "/profile/appointments", label: "Quản lý lịch khám", icon: Calendar },
    { href: "/profile/records", label: "Hồ sơ bệnh án", icon: FileText },
    { href: "/profile/edit", label: "Chỉnh sửa thông tin", icon: UserCog },
    { href: "/profile/change-password", label: "Đổi mật khẩu", icon: Key },
    { href: "/profile/transactions", label: "Lịch sử giao dịch", icon: CreditCard },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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
        className={`flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 transition-colors xl:hidden ${
          isTransparent && !search ? 'text-white' : 'bg-white border-b border-neutral-100 text-charcoal-800'
        }`}
      >
        {search ? (
          <div className="flex items-center gap-2 w-full">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-brand absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm chuyên khoa, bác sĩ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch();
                  if (e.key === 'Escape') toggleSearch();
                }}
                autoFocus
                className="w-full pl-9 pr-3 py-2 bg-neutral-100 text-charcoal-800 placeholder:text-neutral-400 rounded-lg text-sm border border-transparent focus:border-brand focus:bg-white outline-none transition-all"
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              className="px-3 py-2 bg-brand hover:bg-[#218838] text-white text-xs font-semibold rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              Tìm
            </button>
            <button
              type="button"
              onClick={toggleSearch}
              aria-label="Đóng tìm kiếm"
              className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-500 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={toggleMenu}
                aria-label="Mở menu điều hướng" aria-expanded={open} aria-controls="client-mobile-menu"
                className={`p-2 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  isTransparent ? 'text-white hover:bg-white/15' : 'hover:bg-cream-50'
                }`}
              >
                <Menu className={`w-6 h-6 ${isTransparent ? 'text-white' : 'text-charcoal-800'}`} />
              </button>
              <Link
                href="/"
                className="flex items-center py-0.5 shrink-0"
              >
                <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-11 sm:h-12 w-auto max-h-[48px] object-contain" />
              </Link>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={toggleSearch}
                aria-label="Mở tìm kiếm" aria-expanded={search}
                className={`p-2 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  isTransparent ? 'text-white hover:bg-white/15' : 'hover:bg-cream-50'
                }`}
              >
                <Search className={`w-6 h-6 ${isTransparent ? 'text-white' : 'text-charcoal-800'}`} />
              </button>
              <NotificationDropdown isTransparent={isTransparent} />
              <button
                type="button"
                onClick={openBookingModal}
                className="px-3.5 py-2 bg-brand hover:bg-[#218838] active:bg-[#1e7e34] text-white text-sm font-bold rounded-lg shadow-sm transition-colors shrink-0 cursor-pointer"
              >
                <span>Đặt khám</span>
              </button>
            </div>
          </>
        )}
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
                <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-12 w-auto max-h-[48px] object-contain" />
              </Link>
              <button onClick={toggleMenu} aria-label="Đóng menu điều hướng" className="p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer">
                <X className="text-neutral-600 w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Body: Nav items first, then Auth / Tiện ích bệnh nhân */}
            <div className="flex-1 overflow-y-auto">
              {/* Nav items */}
              <nav className="py-2 border-b border-neutral-100">
                <Link
                  href="/"
                  onClick={toggleMenu}
                  className={`flex items-center px-5 py-4 hover:bg-emerald-50 border-b border-neutral-50 transition-colors cursor-pointer ${
                    pathname === "/" ? "text-brand" : "text-charcoal-800"
                  }`}
                >
                  <Home className={`mr-4 w-4 h-4 ${pathname === "/" ? "text-brand" : "text-charcoal-800"}`} />
                  <span className="text-base font-semibold">Trang chủ</span>
                </Link>
                <button
                  onClick={() => setExpandedMenu(expandedMenu === 'services' ? null : 'services')}
                  className={`flex w-full items-center px-5 py-4 hover:bg-emerald-50 border-b border-neutral-50 cursor-pointer ${
                    expandedMenu === 'services' || pathname.startsWith('/dich-vu') ? "text-brand" : "text-charcoal-800"
                  }`}
                >
                  <Settings className={`mr-4 w-4 h-4 ${expandedMenu === 'services' || pathname.startsWith('/dich-vu') ? "text-brand" : "text-charcoal-800"}`} />
                  <span className="flex-1 text-left text-base font-semibold">Dịch vụ</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {expandedMenu === 'services' && <div className="px-5 py-2">{serviceGroups.map((group) => <div key={group.label} className="border-b border-neutral-100 last:border-b-0 py-3 pl-9"><p className="mb-1 text-sm font-bold text-charcoal-800">{group.number}. {group.label}</p>{group.items.map((item) => <Link key={item.label} href={item.href} onClick={toggleMenu} className="block py-1.5 pl-3 text-sm text-neutral-600 hover:text-brand">{item.label}</Link>)}</div>)}</div>}
                <button
                  onClick={() => setExpandedMenu(expandedMenu === 'departments' ? null : 'departments')}
                  className={`flex w-full items-center px-5 py-4 hover:bg-emerald-50 border-b border-neutral-50 cursor-pointer ${
                    expandedMenu === 'departments' ? "text-brand" : "text-charcoal-800"
                  }`}
                >
                  <Building2 className={`mr-4 w-4 h-4 ${expandedMenu === 'departments' ? "text-brand" : "text-charcoal-800"}`} />
                  <span className="flex-1 text-left text-base font-semibold">Chuyên khoa</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {expandedMenu === 'departments' && <div className="max-h-72 overflow-y-auto px-5 py-2">{(navigation?.specialties ?? navigation?.departments ?? []).map((specialty) => <div key={specialty.id} className="border-b border-neutral-100 last:border-b-0 py-3 pl-9"><Link href={`/dich-vu?specialtyId=${specialty.id}`} onClick={toggleMenu} className="font-semibold text-charcoal-800 hover:text-brand transition-colors">{specialty.name}</Link><p className="mt-1 text-sm leading-relaxed text-neutral-500">{specialty.description || 'Chuyên khoa khám bệnh'}</p></div>)}</div>}
                {navItems.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={toggleMenu}
                      className={`flex items-center px-5 py-4 hover:bg-emerald-50 border-b border-neutral-50 transition-colors cursor-pointer ${
                        isActive ? "text-brand" : "text-charcoal-800"
                      }`}
                    >
                      <span className={`mr-4 ${isActive ? "text-brand" : "text-charcoal-800"}`}>{item.icon}</span>
                      <span className="text-base font-semibold">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Auth + Tiện ích bệnh nhân */}
              <div className="p-4 space-y-3">
                {isAuthenticated ? (
                  <>
                    <div className="flex flex-col gap-1 pt-1">
                      <p className="px-1 text-xs font-semibold text-brand uppercase tracking-wider">Tiện ích bệnh nhân</p>
                      {patientLinks.map(({ href, label, icon: Icon }) => {
                        const isActive = pathname === href || pathname.startsWith(`${href}/`);
                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={toggleMenu}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-base font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? "bg-emerald-50 text-brand"
                                : "text-charcoal-800 hover:bg-emerald-50"
                            }`}
                          >
                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-brand" : "text-charcoal-800"}`} />
                            {label}
                          </Link>
                        );
                      })}
                    </div>
                    {hasAdminAccess() && (
                      <Link
                        href="/admin"
                        onClick={toggleMenu}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-semibold transition-colors cursor-pointer ${
                          pathname.startsWith("/admin")
                            ? "bg-emerald-50 text-brand"
                            : "text-charcoal-800 hover:bg-emerald-50"
                        }`}
                      >
                        <Shield className={`w-4 h-4 ${pathname.startsWith("/admin") ? "text-brand" : "text-charcoal-800"}`} />
                        Quản trị
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-base font-semibold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      Đăng xuất
                    </button>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-emerald-50 to-cream-50 rounded-2xl">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-emerald-600 flex items-center justify-center text-white font-bold text-lg">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold text-charcoal-800 truncate">
                          {displayName}
                        </p>
                        <Link
                          href="/profile"
                          onClick={toggleMenu}
                          className="text-sm text-brand hover:underline font-medium"
                        >
                          Xem hồ sơ
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={toggleMenu}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-[#218838] transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4" />
                      Tài khoản
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Social & Contact */}
            <div className="p-4 border-t border-neutral-100 flex justify-center gap-3">
              {phoneHref && (<a
                href={phoneHref}
                aria-label={`Gọi ${branch?.name || "cơ sở"}`}
                className="w-10 h-10 bg-neutral-50 text-charcoal-800 border border-neutral-200 p-2 rounded-lg hover:bg-brand hover:border-brand hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Phone className="w-5 h-5" />
              </a>)}
              {emailHref && (<a
                href={emailHref}
                aria-label="Email"
                className="w-10 h-10 bg-neutral-50 text-charcoal-800 border border-neutral-200 p-2 rounded-lg hover:bg-brand hover:border-brand hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Mail className="w-5 h-5" />
              </a>)}
              <a
                href="/"
                aria-label="Website VitaCare"
                className="w-10 h-10 bg-neutral-50 text-charcoal-800 border border-neutral-200 p-2 rounded-lg hover:bg-brand hover:border-brand hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                <Globe className="w-5 h-5" />
              </a>
              <ShareButton aria-label="Chia sẻ trang VitaCare"
                className="w-10 h-10 bg-neutral-50 text-charcoal-800 border border-neutral-200 p-2 rounded-lg hover:bg-brand hover:border-brand hover:text-white transition-all flex items-center justify-center cursor-pointer"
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
      </>, document.body)}
    </>
  );
};

export default MenuMobile;
