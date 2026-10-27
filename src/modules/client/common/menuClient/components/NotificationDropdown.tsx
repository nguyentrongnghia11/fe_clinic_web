"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  CheckCheck,
  MessageSquare,
} from "lucide-react";
import { NotificationService } from "@/modules/client/notifications/services/notification.service";
import type { AppNotification, NotificationType } from "@/modules/client/notifications/models/notification.model";
import { useAuth } from "@/context/AuthContext";
import { useNotificationSocket } from "@/common/hooks/useNotificationSocket";

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case "APPOINTMENT_REMINDER":
      return {
        icon: <Clock className="w-4 h-4 text-amber-700" />,
        bg: "bg-amber-100",
      };
    case "BOOKING_CONFIRMED":
      return {
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-700" />,
        bg: "bg-emerald-100",
      };
    case "MEDICAL_RESULT":
      return {
        icon: <FileText className="w-4 h-4 text-blue-700" />,
        bg: "bg-blue-100",
      };
    case "CONTACT_REPLY":
      return {
        icon: <MessageSquare className="w-4 h-4 text-purple-700" />,
        bg: "bg-purple-100",
      };
    default:
      return {
        icon: <Info className="w-4 h-4 text-slate-700" />,
        bg: "bg-slate-100",
      };
  }
};

const formatTimeAgo = (dateStr: string) => {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays === 1) return "Hôm qua";
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  } catch {
    return "";
  }
};

const NotificationDropdown = ({
  isTransparent = false,
}: {
  isTransparent?: boolean;
}) => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await NotificationService.getNotifications({ limit: 20 });
      setNotifications(res?.items || []);
      setUnreadCount(res?.unreadCount || 0);
    } catch (error) {
      console.error("Lỗi lấy danh sách thông báo:", error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, fetchNotifications]);

  // Lắng nghe sự kiện realtime qua Socket.IO
  useNotificationSocket(
    useCallback((newNotif: AppNotification) => {
      setNotifications((prev) => [newNotif, ...prev.filter((n) => n.id !== newNotif.id)]);
      setUnreadCount((prev) => prev + 1);
    }, [])
  );

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (notif: AppNotification) => {
    if (!notif.isRead) {
      try {
        await NotificationService.markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error("Lỗi đánh dấu đã đọc", err);
      }
    }

    setOpen(false);

    // Điều hướng dựa trên payload
    if (
      notif.type === "APPOINTMENT_REMINDER" ||
      notif.type === "BOOKING_CONFIRMED" ||
      notif.data?.appointmentId
    ) {
      router.push("/profile");
    } else if (notif.type === "MEDICAL_RESULT" || notif.data?.recordId) {
      router.push("/profile");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Lỗi đánh dấu đã đọc tất cả", err);
    }
  };

  const displayedNotifications =
    filter === "UNREAD"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className={`relative p-2 rounded-full transition-colors ${
          isTransparent
            ? "text-white/90 hover:text-white hover:bg-white/15"
            : "text-charcoal-800 hover:bg-neutral-100"
        }`}
        title="Thông báo"
        aria-label="Thông báo"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full shadow-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2.5 w-84 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Thông báo</h3>
              {unreadCount > 0 && (
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} mới
                </span>
              )}
            </div>

            {isAuthenticated && unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Đọc tất cả
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          {isAuthenticated && notifications.length > 0 && (
            <div className="flex border-b border-slate-100 px-3 py-1.5 bg-white gap-2">
              <button
                onClick={() => setFilter("ALL")}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                  filter === "ALL"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                Tất cả ({notifications.length})
              </button>
              <button
                onClick={() => setFilter("UNREAD")}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                  filter === "UNREAD"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                Chưa đọc ({unreadCount})
              </button>
            </div>
          )}

          {/* Danh sách thông báo */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                <div className="animate-spin h-5 w-5 border-2 border-emerald-600 border-t-transparent rounded-full mx-auto mb-2" />
                Đang tải thông báo...
              </div>
            ) : !isAuthenticated ? (
              <div className="p-6 text-center text-xs text-slate-500">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Bell className="w-5 h-5 text-slate-400" />
                </div>
                <p className="font-medium mb-3">Đăng nhập để xem lịch hẹn và thông báo của bạn.</p>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-block px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            ) : displayedNotifications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="font-semibold text-slate-600">
                  {filter === "UNREAD" ? "Không có thông báo chưa đọc" : "Chưa có thông báo nào"}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Các nhắc nhở khám bệnh sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              displayedNotifications.map((notif) => {
                const { icon, bg } = getNotificationIcon(notif.type);
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleMarkAsRead(notif)}
                    className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 relative ${
                      notif.isRead
                        ? "bg-white hover:bg-slate-50/80"
                        : "bg-emerald-50/40 hover:bg-emerald-50/70"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center shrink-0 mt-0.5 shadow-2xs`}
                    >
                      {icon}
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <p
                          className={`text-xs ${
                            notif.isRead ? "font-bold text-slate-800" : "font-extrabold text-emerald-950"
                          } truncate`}
                        >
                          {notif.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                          {formatTimeAgo(notif.createdAt)}
                        </span>
                      </div>

                      <p
                        className={`text-xs leading-relaxed line-clamp-2 ${
                          notif.isRead ? "text-slate-500" : "text-slate-700"
                        }`}
                      >
                        {notif.content}
                      </p>
                    </div>

                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 mt-2" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {isAuthenticated && (
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="block py-2.5 px-4 text-center text-xs font-bold text-emerald-700 hover:bg-emerald-50/50 border-t border-slate-100 transition-colors"
            >
              Xem tất cả lịch hẹn trong Hồ sơ cá nhân →
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
