"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState, useRef, useEffect } from "react";
import {
  MdNotifications,
  MdSearch,
  MdHelp,
  MdLogout,
  MdPerson,
  MdSettings,
  MdExpandMore,
  MdMenu,
  MdDashboard,
} from "react-icons/md";
import { usePathname } from "next/navigation";

interface AdminNavbarProps {
  onToggleSidebar?: () => void;
}

const pageTitles: Record<string, string> = {
  "/admin": "Tổng quan",
  "/admin/posts": "Bài viết",
  "/admin/categories-posts": "Danh mục bài viết",
  "/admin/manager-posts": "Duyệt bài viết",
  "/admin/property-posts": "Bất động sản",
  "/admin/amenities": "Tiện ích",
  "/admin/manager-users": "Người dùng",
  "/admin/permissions": "Phân quyền",
  "/admin/manager-permissions": "Vai trò",
  "/admin/applicants": "Tuyển dụng",
};

export default function AdminNavbar({ onToggleSidebar }: AdminNavbarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentTitle =
    Object.entries(pageTitles).find(([path]) =>
      path === "/admin" ? pathname === path : pathname?.startsWith(path),
    )?.[1] ?? "Quản trị";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
  };

  const roleLabel =
    user?.role === "admin"
      ? "Quản trị viên"
      : user?.role === "manager"
        ? "Quản lý"
        : user?.role === "staff"
          ? "Nhân viên"
          : "Người dùng";

  const roleBadgeColor =
    user?.role === "admin"
      ? "bg-red-50 text-red-600"
      : user?.role === "manager"
        ? "bg-amber-50 text-amber-600"
        : user?.role === "staff"
          ? "bg-green-50 text-green-600"
          : "bg-neutral-50 text-neutral-600";

  return (
    <div className="flex items-center justify-between h-full px-4 lg:px-6">
      {/* ── Left: Menu toggle + Page title ── */}
      <div className="flex items-center gap-4">
        {/* Mobile hamburger */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 transition-colors"
        >
          <MdMenu size={20} />
        </button>

        {/* Page title */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 text-neutral-400 text-sm">
            <MdDashboard size={14} />
            <span>/</span>
          </div>
          <h1 className="text-base font-semibold text-neutral-800">
            {currentTitle}
          </h1>
        </div>
      </div>

      {/* ── Right: Actions + User ── */}
      <div className="flex items-center gap-1" ref={dropdownRef}>
        {/* Search (desktop) */}
        <button className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors">
          <MdSearch size={18} />
          <span className="text-sm">Tìm kiếm...</span>
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium bg-neutral-100 text-neutral-500 rounded border border-neutral-200">
            ⌘K
          </kbd>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-neutral-200 mx-1" />

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors">
          <MdNotifications size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </button>

        {/* Help */}
        <button className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors">
          <MdHelp size={20} />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-neutral-200 mx-1" />

        {/* User profile */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-neutral-100 transition-colors"
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-lg bg-brand-gradient text-white flex items-center justify-center text-sm font-semibold shadow-navy">
              {user?.email?.charAt(0)?.toUpperCase() || "A"}
            </div>

            {/* Info */}
            <div className="hidden sm:flex flex-col items-start leading-tight">
              <span className="text-xs font-medium text-neutral-800 max-w-[120px] truncate">
                {user?.email?.split("@")[0] || "Admin"}
              </span>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${roleBadgeColor}`}
              >
                {roleLabel}
              </span>
            </div>

            <MdExpandMore
              size={14}
              className={`text-neutral-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="dropdown-menu">
              {/* User info header */}
              <div className="px-4 py-3 border-b border-neutral-100">
                <p className="text-sm font-medium text-neutral-800 truncate">
                  {user?.email || "admin@moigioibatdongsansodo.vn"}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">{roleLabel}</p>
              </div>

              {/* Menu items */}
              <Link
                href="/profile"
                className="dropdown-item"
                onClick={() => setDropdownOpen(false)}
              >
                <MdPerson size={16} className="text-neutral-400" />
                Hồ sơ cá nhân
              </Link>
              <Link
                href="/admin"
                className="dropdown-item"
                onClick={() => setDropdownOpen(false)}
              >
                <MdSettings size={16} className="text-neutral-400" />
                Cài đặt
              </Link>

              <div className="border-t border-neutral-100 my-1" />

              <button
                onClick={handleLogout}
                className="dropdown-item text-red-500 hover:bg-red-50 w-full"
              >
                <MdLogout size={16} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
