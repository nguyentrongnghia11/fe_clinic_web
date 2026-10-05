"use client";

import React, { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { AppNotification } from "@/modules/client/notifications/services/notification.service";

export const useNotificationSocket = (
  onNewNotification?: (notification: AppNotification) => void
) => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const socketBase = apiUrl.replace(/\/api\/v1\/?$/, "");

    const socket = io(socketBase, {
      transports: ["websocket", "polling"],
      withCredentials: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join:room", `user:${user.id}`);
    });

    socket.on("notification:new", (notification: AppNotification) => {
      // Hiển thị toast thông báo
      toast(
        (t) => (
          React.createElement(
            "div",
            { className: "flex items-start gap-3" },
            React.createElement(
              "div",
              {
                className:
                  "w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 font-bold text-sm",
              },
              "🔔"
            ),
            React.createElement(
              "div",
              { className: "flex-1" },
              React.createElement(
                "p",
                { className: "text-xs font-bold text-slate-900" },
                notification.title
              ),
              React.createElement(
                "p",
                { className: "text-xs text-slate-600 mt-0.5 line-clamp-2" },
                notification.content
              )
            )
          )
        ),
        {
          duration: 6000,
          position: "top-right",
          style: {
            background: "#ffffff",
            color: "#0f172a",
            boxShadow:
              "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "12px",
          },
        }
      );

      if (onNewNotification) {
        onNewNotification(notification);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit("leave:room", `user:${user.id}`);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, user?.id, onNewNotification]);

  return { socket: socketRef.current };
};
