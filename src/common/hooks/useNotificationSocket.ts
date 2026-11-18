"use client";

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/context/AuthContext";
import type { AppNotification } from "@/modules/client/notifications/models/notification.model";

export const useNotificationSocket = (
  onNewNotification?: (notification: AppNotification) => void
) => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const notifCallbackRef = useRef(onNewNotification);
  notifCallbackRef.current = onNewNotification;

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
      if (notifCallbackRef.current) {
        notifCallbackRef.current(notification);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit("leave:room", `user:${user.id}`);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, user?.id]);

  return { socket: socketRef.current };
};
