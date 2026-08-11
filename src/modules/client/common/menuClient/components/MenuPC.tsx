"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HiSearch, HiChevronDown } from "react-icons/hi";
import { FaHome, FaUserCircle, FaSignOutAlt, FaChevronDown, FaHeart } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";
import NotificationDropdown from "./NotificationDropdown";
import { Question } from "@phosphor-icons/react";
import { NAV_LINKS, SERVICE_GROUPS } from "../constants";
import { useHomepageQuery, useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";

const MenuPC = ({ isTransparent = false }: { isTransparent?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: navigation } = useNavigationQuery();
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const { data: homepage } = useHomepageQuery(selectedBranchId);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const serviceGroups = homepage?.bookingMethods.length ? [{ number: 1, label: 'Hình thức đặt khám', items: homepage.bookingMethods.map((method) => ({ label: method.displayName, href: method.route || '/dat-lich' })) }, ...SERVICE_GROUPS.slice(1)] : SERVICE_GROUPS;
  const { isAuthenticated, logout, user, hasAdminAccess } = useAuth();
  const router = useRouter();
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
        isScrolled ? 'shadow-soft-lg' : ''
      } ${isTransparent ? 'header-transparent' : ''}`}
    >
      <div className="mx-auto w-full max-w-[1920px] px-4 lg:px-5 2xl:px-7">
        <div className="flex h-[72px] min-w-0 items-center gap-3 xl:gap-4">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="MediLink Global - Trang chủ">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${isTransparent ? 'bg-white/15 text-white' : 'bg-brand text-white'}`}>
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span className={`whitespace-nowrap text-lg font-extrabold tracking-tight 2xl:text-xl ${isTransparent ? 'text-white' : 'text-brand'}`}>
              MediLink <span className="hidden min-[1500px]:inline">Global</span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center xl:flex">
            <Link
              href="/"
              className={`nav-link flex shrink-0 items-center px-2 py-5 font-bold text-brand 2xl:px-3 ${
                isTransparent ? "hover:!text-white" : "hover:text-brand"
              }`}
            >
              <FaHome
                className={`text-lg ${
                  isTransparent ? "text-white" : "text-brand"
                }`}
              />
            </Link>
            <div className="relative group/nav">
              <Link href="/dat-lich" className="nav-link flex items-center gap-1 whitespace-nowrap px-2 py-5 text-sm font-semibold 2xl:px-3 2xl:text-base">
                Dịch vụ hỗ trợ <HiChevronDown className="text-sm" />
              </Link>
              <div className="invisible absolute left-0 top-full w-[820px] translate-y-2 rounded-2xl border border-emerald-100 bg-white p-5 opacity-0 shadow-luxury transition-all group-hover/nav:visible group-hover/nav:translate-y-0 group-hover/nav:opacity-100">
                <p className="mb-4 border-b border-neutral-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-brand">Dịch vụ dành cho bệnh nhân</p>
                <div className="grid grid-cols-3 gap-5">
                  {serviceGroups.map((group) => <section key={group.label} className="border-r border-neutral-100 pr-4 last:border-r-0">
                    <p className="mb-2 font-bold text-charcoal-800">{group.number}. {group.label}</p>
                    <div className="space-y-1">{group.items.map((item) => <Link key={item.label} href={item.href} className="flex items-start gap-2 rounded-lg px-2 py-2 text-sm text-neutral-600 hover:bg-emerald-50 hover:text-brand"><span className="mt-1 text-[8px]">●</span><span>{item.label}</span></Link>)}</div>
                  </section>)}
                </div>
              </div>
            </div>
            <div className="relative group/nav">
              <Link href="/chuyen-khoa" className="nav-link flex items-center gap-1 whitespace-nowrap px-2 py-5 text-sm font-semibold 2xl:px-3 2xl:text-base">
                Chuyên khoa <HiChevronDown className="text-sm" />
              </Link>
              <div className="invisible absolute left-1/2 top-full w-[760px] -translate-x-1/2 translate-y-2 rounded-2xl border border-emerald-100 bg-white p-5 opacity-0 shadow-luxury transition-all group-hover/nav:visible group-hover/nav:translate-y-0 group-hover/nav:opacity-100">
                <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                  {navigation?.departments.map((department) => <div key={department.id}>
                    <Link href={`/bac-si?departmentId=${department.id}`} className="font-bold text-brand hover:underline">{department.name}</Link>
                    <div className="mt-2 space-y-1.5">{department.specialties.slice(0, 5).map((specialty) => <Link key={specialty.id} href={`/bac-si?departmentId=${department.id}&specialtyId=${specialty.id}`} className="block text-sm text-neutral-600 hover:text-brand">{specialty.name}</Link>)}</div>
                  </div>)}
                </div>
              </div>
            </div>
            <Link href="/bac-si" className="nav-link whitespace-nowrap px-2 py-5 text-sm font-semibold 2xl:px-3 2xl:text-base">Đội ngũ Bác sĩ</Link>
            <div className="relative group/nav">
              <Link href="/phong-kham" className="nav-link flex items-center gap-1 whitespace-nowrap px-2 py-5 text-sm font-semibold 2xl:px-3 2xl:text-base">
                Cơ sở y tế <HiChevronDown className="text-sm" />
              </Link>
              <div className="invisible absolute right-0 top-full w-96 translate-y-2 rounded-2xl border border-emerald-100 bg-white p-3 opacity-0 shadow-luxury transition-all group-hover/nav:visible group-hover/nav:translate-y-0 group-hover/nav:opacity-100">
                {navigation?.branches.map((branch) => <Link key={branch.id} href={`/phong-kham?branchId=${branch.id}`} className="block rounded-xl p-3 hover:bg-emerald-50">
                  <p className="font-bold text-charcoal-800">{branch.name}</p><p className="mt-1 line-clamp-1 text-xs text-neutral-500">{branch.address || branch.phoneNumber || 'Xem thông tin cơ sở'}</p>
                </Link>)}
              </div>
            </div>
            {NAV_LINKS.filter((link) => link.href !== '/bac-si').map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link shrink-0 whitespace-nowrap px-2 py-5 text-sm font-semibold 2xl:px-3 2xl:text-base"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 xl:gap-2">
            {/* Search Input Box */}
            <div className="relative hidden w-44 shrink-0 min-[1450px]:block min-[1800px]:w-60">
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

            <Link
              href="/contact"
              className={`p-2 rounded-xl transition-colors hover:text-brand ${
                isTransparent
                  ? "text-white/80 hover:bg-white/15"
                  : "text-neutral-500 hover:bg-cream-100"
              }`}
              title="Trợ giúp"
            >
              <Question className="text-xl" />
            </Link>

            {/* User / Account */}
            {isAuthenticated ? (
              <div className="group relative ml-1">
                <button
                  className={`flex max-w-[190px] items-center gap-2 rounded-xl px-2 py-2 transition-colors 2xl:px-3 ${
                    isTransparent
                      ? 'text-white hover:bg-white/15'
                      : 'hover:bg-cream-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-semibold text-sm">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <span
                    className={`hidden max-w-24 truncate text-sm font-semibold min-[1500px]:block min-[1800px]:max-w-32 ${
                      isTransparent ? 'text-white' : 'text-charcoal-800'
                    }`}
                  >
                    {displayName}
                  </span>
                  <FaChevronDown
                    className={`text-xs ${
                      isTransparent ? 'text-white/80' : 'text-neutral-400'
                    }`}
                  />
                </button>
                <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-neutral-200 rounded-2xl shadow-luxury opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3.5 text-charcoal-800 hover:bg-cream-50 transition-colors text-sm rounded-t-2xl"
                  >
                    <FaUserCircle className="text-lg text-gold-500" />
                    Thông tin tài khoản
                  </Link>
                  <Link
                    href="/favorite"
                    className="flex items-center gap-3 px-4 py-3.5 text-charcoal-800 hover:bg-cream-50 transition-colors text-sm"
                  >
                    <FaHeart className="text-base text-red-500" />
                    Yêu thích
                  </Link>
                  <Link
                    href="/post-property"
                    className="flex items-center gap-3 px-4 py-3.5 text-charcoal-800 hover:bg-cream-50 transition-colors text-sm"
                  >
                    <svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Quản lý tin đăng
                  </Link>
                  {hasAdminAccess() && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-3 px-4 py-3.5 text-charcoal-800 hover:bg-cream-50 transition-colors text-sm"
                    >
                      <svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Quản trị
                    </Link>
                  )}
                  <div className="border-t border-neutral-100 my-1" />
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-red-600 hover:bg-red-50 transition-colors text-sm rounded-b-2xl"
                  >
                    <FaSignOutAlt className="text-base" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <div className="ml-1 flex items-center gap-2">
                <Link
                  href="/login"
                  className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-all 2xl:px-4 ${
                    isTransparent
                      ? 'text-white hover:text-white/80 underline-offset-4 hover:underline'
                      : 'bg-brand text-white hover:bg-primary-700 shadow-sm'
                  }`}
                >
                  <FaUserCircle className="text-base" />
                  Tài khoản
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPC;
