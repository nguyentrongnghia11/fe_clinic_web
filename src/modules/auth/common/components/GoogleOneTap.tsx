"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { useAuth } from "@/context/AuthContext";
import { googleOneTapLoginAction } from "../actions/auth.actions";
import { toast } from "react-hot-toast";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            itp_support?: boolean;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          prompt: (momentListener?: (notification: {
            isNotDisplayed: () => boolean;
            isSkippedMoment: () => boolean;
            isDismissedMoment: () => boolean;
            getNotDisplayedReason: () => string;
            getSkippedReason: () => string;
            getDismissedReason: () => string;
          }) => void) => void;
          cancel?: () => void;
        };
      };
    };
  }
}

export default function GoogleOneTap() {
  const { user, isInitializing, login } = useAuth();
  const scriptLoadedRef = useRef(false);
  const initializedRef = useRef(false);

  const clientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    "103191199587-dnp6rhei8la2fmnt3h5qh7bj1bbg5cug.apps.googleusercontent.com";

  const handleCredentialResponse = async (response: { credential: string }) => {
    if (!response?.credential) return;

    const toastId = toast.loading("Đang đăng nhập bằng Google...");
    try {
      const result = await googleOneTapLoginAction(response.credential);
      if (!result.success) {
        toast.error(result.error || "Đăng nhập Google không thành công", { id: toastId });
        return;
      }

      await login(result.data?.user as any);
      toast.success(`Chào mừng ${result.data?.user?.fullName || "bạn"} trở lại!`, { id: toastId });
    } catch (err: any) {
      console.error("Google One Tap Error:", err);
      toast.error("Lỗi xác thực Google One Tap", { id: toastId });
    }
  };

  const showPrompt = () => {
    if (typeof window === "undefined" || !window.google?.accounts?.id) return;
    if (user || isInitializing) return;

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        itp_support: true,
        use_fedcm_for_prompt: true,
      });

      initializedRef.current = true;

      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          // Lý do không hiển thị: e.g. opt_out_or_no_session, user_cancel, suppressed_by_user
        }
      });
    } catch (e) {
      console.warn("Lỗi khởi tạo Google One Tap:", e);
    }
  };

  useEffect(() => {
    if (user || isInitializing) {
      if (typeof window !== "undefined" && window.google?.accounts?.id?.cancel) {
        window.google.accounts.id.cancel();
      }
      return;
    }

    if (scriptLoadedRef.current) {
      showPrompt();
    }
  }, [user, isInitializing]);

  if (user || isInitializing) {
    return null;
  }

  return (
    <Script
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={() => {
        scriptLoadedRef.current = true;
        showPrompt();
      }}
    />
  );
}
