"use client";

import { useState, type ButtonHTMLAttributes } from "react";

export default function ShareButton({ children, ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick">) {
  const [message, setMessage] = useState("");
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "VitaCare Clinic", url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setMessage("Đã sao chép liên kết.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Chưa thể chia sẻ. Bạn có thể sao chép đường dẫn trên thanh địa chỉ.");
    }
  };
  return <><button {...props} type="button" onClick={() => void share()}>{children}</button><span role="status" className="sr-only">{message}</span></>;
}
