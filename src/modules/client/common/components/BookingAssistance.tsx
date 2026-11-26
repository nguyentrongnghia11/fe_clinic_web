"use client";

export const isBookingTask = (pathname: string | null) => Boolean(pathname && /^(\/dat-lich|\/booking|\/thanh-toan|\/profile\/appointments)(\/|$)/.test(pathname));

export default function BookingAssistance() {
  return null;
}
