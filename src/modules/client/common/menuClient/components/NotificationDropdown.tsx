"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { FaBell, FaCheckCircle } from "react-icons/fa";
import {
  ContactService,
  ContactNotification,
} from "@/modules/client/contacts/services/contact.service";
import { useAuth } from "@/context/AuthContext";

const NotificationDropdown = ({ isTransparent = false }: { isTransparent?: boolean }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<ContactNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await ContactService.getMyNotifications();
        setNotifications(res.items || []);
      } catch (error) {
        console.error("Lỗi khi tải thông báo:", error);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
    // Tự động tải lại mỗi 60 giây
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className={`relative p-2 rounded-full transition-colors ${
          isTransparent
            ? 'text-white/90 hover:text-white hover:bg-white/15'
            : 'text-charcoal-800 hover:bg-neutral-100'
        }`}
        title="Thông báo"
      >
        <FaBell className="text-lg" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100">
            <h3 className="text-sm font-bold text-neutral-800">Thông báo</h3>
            <p className="text-xs text-neutral-400">
              {!isAuthenticated
                ? "Đăng nhập để xem thông báo phản hồi"
                : unreadCount > 0
                ? `Bạn có ${unreadCount} phản hồi từ quản trị viên`
                : "Chưa có thông báo mới"}
            </p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-sm text-neutral-400">
                <div className="animate-spin h-5 w-5 border-2 border-brand border-t-transparent rounded-full mx-auto mb-2" />
                Đang tải...
              </div>
            ) : !isAuthenticated ? (
              <div className="p-6 text-center text-sm text-neutral-400">
                <FaBell className="text-neutral-300 text-3xl mx-auto mb-3" />
                <p className="mb-4">Vui lòng đăng nhập để xem thông báo của bạn.</p>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-block px-5 py-2 bg-brand text-white text-xs font-bold rounded-md hover:bg-primary-700 transition-colors shadow-sm"
                >
                  Đăng nhập
                </Link>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-neutral-400">
                <FaCheckCircle className="text-green-400 text-2xl mx-auto mb-2" />
                Không có thông báo nào
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-3 border-b border-gray-50 hover:bg-blue-50/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <FaCheckCircle className="text-green-600 text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 mb-0.5">
                        Phản hồi từ quản trị viên
                      </p>
                      <p className="text-xs text-neutral-500 line-clamp-2 mb-1">
                        <span className="font-medium">Bạn: </span>
                        {notif.message}
                      </p>
                      <div className="bg-green-50 border border-green-100 rounded-lg p-2 mb-1">
                        <p className="text-xs text-green-800">
                          <span className="font-semibold">Admin: </span>
                          {notif.adminReply}
                        </p>
                      </div>
                      <p className="text-[10px] text-neutral-400">
                        {notif.replyAt
                          ? new Date(notif.replyAt).toLocaleString("vi-VN")
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="block p-3 text-center text-xs font-semibold text-brand hover:bg-blue-50 border-t border-gray-100 transition-colors"
          >
            Gửi liên hệ mới
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
