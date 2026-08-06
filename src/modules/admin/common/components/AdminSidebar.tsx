"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdDashboard,
  MdArticle,
  MdCategory,
  MdPeople,
  MdSecurity,
  MdManageAccounts,
  MdHome,
  MdHandyman,
  MdChevronLeft,
  MdChevronRight,
  MdViewList,
  MdImage,
  MdAssignment,
  MdContactMail,
} from "react-icons/md";
import { useAuth } from "@/context/AuthContext";

interface AdminSidebarProps {
  collapsed: boolean;
  toggleSidebar: () => void;
}

interface MenuItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  group: string;
  requiredPermission?: {
    resource: string;
    action: string;
  };
}

export default function AdminSidebar({
  collapsed,
  toggleSidebar,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, hasPermission, fetchUserPermissions } = useAuth();

  useEffect(() => {
    if (user && (!user.permissions || user.permissions.length === 0)) {
      fetchUserPermissions();
    }
  }, [user, fetchUserPermissions]);

  const menuItems: MenuItem[] = [
    // ── Tổng quan ──
    {
      href: "/admin",
      icon: <MdDashboard size={20} />,
      label: "Tổng quan",
      group: "Tổng quan",
    },
    // ── Nội dung ──
    {
      href: "/admin/posts",
      icon: <MdArticle size={20} />,
      label: "Bài viết",
      group: "Nội dung",
      requiredPermission: { resource: "posts", action: "read" },
    },
    {
      href: "/admin/categories-posts",
      icon: <MdCategory size={20} />,
      label: "Danh mục bài viết",
      group: "Nội dung",
      requiredPermission: { resource: "categories-posts", action: "read" },
    },
    {
      href: "/admin/manager-posts",
      icon: <MdViewList size={20} />,
      label: "Duyệt bài viết",
      group: "Nội dung",
      requiredPermission: { resource: "posts", action: "read" },
    },
    {
      href: "/admin/banner",
      icon: <MdImage size={20} />,
      label: "Banner",
      group: "Nội dung",
      requiredPermission: { resource: "posts", action: "read" },
    },
    // ── Bất động sản ──
    {
      href: "/admin/property-posts",
      icon: <MdHome size={20} />,
      label: "Bất động sản",
      group: "Bất động sản",
      requiredPermission: { resource: "property-posts", action: "read" },
    },
    {
      href: "/admin/amenities",
      icon: <MdHandyman size={20} />,
      label: "Tiện ích",
      group: "Bất động sản",
      requiredPermission: { resource: "amenities", action: "read" },
    },
    {
      href: "/admin/consignments",
      icon: <MdAssignment size={20} />,
      label: "Ký gửi nhà đất",
      group: "Bất động sản",
      requiredPermission: { resource: "consignments", action: "read" },
    },
    // ── Quản lý ──
    {
      href: "/admin/manager-users",
      icon: <MdPeople size={20} />,
      label: "Người dùng",
      group: "Quản lý",
      requiredPermission: { resource: "users", action: "read" },
    },
    {
      href: "/admin/permissions",
      icon: <MdSecurity size={20} />,
      label: "Phân quyền",
      group: "Quản lý",
      requiredPermission: { resource: "permissions", action: "read" },
    },
    {
      href: "/admin/manager-permissions",
      icon: <MdManageAccounts size={20} />,
      label: "Vai trò",
      group: "Quản lý",
      requiredPermission: { resource: "manager-permissions", action: "read" },
    },
    // ── Tuyển dụng ──
    {
      href: "/admin/applicants",
      icon: <MdPeople size={20} />,
      label: "Tuyển dụng",
      group: "Quản lý",
      requiredPermission: { resource: "applicants", action: "read" },
    },
    // ── Liên hệ ──
    {
      href: "/admin/contacts",
      icon: <MdContactMail size={20} />,
      label: "Liên hệ tư vấn",
      group: "Quản lý",
      requiredPermission: { resource: "contacts", action: "read" },
    },
  ];

  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.requiredPermission || user?.role === "admin") return true;
    return hasPermission(
      item.requiredPermission.resource,
      item.requiredPermission.action,
    );
  });

  const groupedItems = filteredMenuItems.reduce(
    (acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    },
    {} as Record<string, MenuItem[]>,
  );

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-neutral-100">
      {/* ── Header: Logo + Toggle ── */}
      <div className="relative flex items-center h-16 px-4 border-b border-neutral-100 flex-shrink-0">
        {/* Logo */}
        <Link
          href="/admin"
          className="flex items-center no-underline flex-shrink-0"
        >
          {/* Icon-only logo – only when collapsed */}
          {collapsed && (
            <div className="w-8 h-8">
              <img
                src="/imgs/logo/Logo-full.png"
                alt="Bất động sản sổ đỏ"
                className="w-full h-full object-contain"
              />
            </div>
          )}

          {/* Full logo (icon + chữ) – only when expanded */}
          {!collapsed && (
            <div className="h-8 w-auto flex items-center gap-2">
              <img
                src="/imgs/logo/Logo-full.png"
                alt="Bất động sản sổ đỏ"
                className="h-12 w-auto object-contain"
              />
              <div className="flex flex-col">
                <span className="text-red-600 text-base font-bold uppercase tracking-tight">
                  Quản trị hệ thống
                </span>
              </div>
            </div>
          )}
        </Link>

        {/* Toggle button – centered when collapsed */}
        <button
          onClick={toggleSidebar}
          className={`
            absolute flex items-center justify-center w-7 h-7 rounded-full
            bg-neutral-100 text-neutral-500
            hover:bg-green-50 hover:text-brand
            transition-all duration-200
            focus:outline-none focus:ring-brand focus:ring-offset-1
            ${collapsed ? "right-0 -translate-y-1/2 translate-x-1/2 top-1/2" : "-right-3.5 top-1/2 -translate-y-1/2 shadow-sm border border-neutral-200"}
          `}
          aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
        >
          {collapsed ? (
            <MdChevronRight size={14} />
          ) : (
            <MdChevronLeft size={14} />
          )}
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-hide">
        {/* Grouped menu */}
        {Object.entries(groupedItems).map(([group, items]) => (
          <div key={group} className="mb-5">
            {/* Group label */}
            {!collapsed && (
              <p className="px-2 mb-1.5 text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                {group}
              </p>
            )}

            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-xl
                        transition-all duration-150 group relative
                        no-underline
                        ${
                          active
                            ? "bg-brand text-white shadow-navy"
                            : "text-neutral-600 hover:bg-green-50 hover:text-brand"
                        }
                        ${collapsed ? "justify-center" : ""}
                      `}
                    >
                      {/* Active indicator dot */}
                      {active && !collapsed && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-brand rounded-r-full" />
                      )}

                      <span
                        className={`flex-shrink-0 ${active ? "text-white" : "text-neutral-400 group-hover:text-brand"} transition-colors`}
                      >
                        {item.icon}
                      </span>

                      {!collapsed && (
                        <span
                          className={`text-sm font-medium ${active ? "text-white" : ""}`}
                        >
                          {item.label}
                        </span>
                      )}

                      {/* Tooltip on collapsed */}
                      {collapsed && (
                        <div
                          className="
                          absolute left-full ml-2 px-2.5 py-1.5 bg-neutral-800 text-white text-xs
                          rounded-lg whitespace-nowrap opacity-0 invisible
                          group-hover:opacity-100 group-hover:visible
                          transition-all duration-150 z-50 shadow-lg
                          pointer-events-none
                        "
                        >
                          {item.label}
                          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-neutral-800" />
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      {!collapsed && (
        <div className="flex-shrink-0 px-4 py-4 border-t border-neutral-100">
          <p className="text-center text-[11px] text-neutral-400 leading-relaxed">
            &copy; {new Date().getFullYear()} Bất động sản sổ đỏ
            <br />
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:text-primary-700 no-underline"
            >
              Xem trang chủ
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
