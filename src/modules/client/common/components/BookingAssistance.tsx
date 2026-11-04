"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export const isBookingTask = (pathname: string | null) => Boolean(pathname && /^(\/dat-lich|\/booking|\/thanh-toan|\/profile\/appointments)(\/|$)/.test(pathname));

export default function BookingAssistance() {
  const pathname = usePathname();
  if (!isBookingTask(pathname)) return null;
  return <aside aria-label="Trợ giúp đặt khám" className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-x-4 px-4 py-1">
    <Link href="/contact" className="inline-flex min-h-11 items-center text-sm text-slate-600 hover:underline">Liên hệ cơ sở</Link>
    <button type="button" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event("open-ai-chat"))} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#218838] hover:bg-brand/5">
      <MessageCircle className="h-4 w-4" aria-hidden="true" />Hỏi trợ lý VitaCare
    </button>
  </aside>;
}
