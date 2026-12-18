"use client";

import { useEffect, useState } from 'react';
import type { MyAppointment } from '../models/booking.model';

export function useAppointmentClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);
  return now;
}

export function getAppointmentEligibility(item: MyAppointment, now: number) {
  const timestamp = (time: string | null) => item.appointmentDate && time
    ? Date.parse(`${item.appointmentDate.slice(0, 10)}T${time.slice(0, 5)}:00+07:00`)
    : NaN;
  const startsAt = timestamp(item.startTime);
  const endsAt = timestamp(item.endTime);
  const isFuture = Number.isFinite(startsAt) && startsAt > now;
  const holdExpired = item.status === 'HOLD' && !!item.holdExpiresAt && Date.parse(item.holdExpiresAt) <= now;
  const active = ['HOLD', 'CONFIRMED', 'CHECKED_IN'].includes(item.status) && !holdExpired;
  const createdAt = Date.parse(item.createdAt);
  const withinGracePeriod = createdAt <= now && now - createdAt <= 30 * 60_000;
  return {
    isUpcoming: active && Number.isFinite(startsAt) && (Number.isFinite(endsAt) ? endsAt : startsAt) > now,
    canCancel: isFuture && !holdExpired && ['HOLD', 'CONFIRMED'].includes(item.status),
    canReschedule: isFuture && item.status === 'CONFIRMED' && (item.rescheduleCount ?? 0) < 2
      && (withinGracePeriod || startsAt - now >= 6 * 60 * 60_000),
  };
}

export function getTelehealthEntry(item: Pick<MyAppointment, 'appointmentDate' | 'startTime' | 'endTime' | 'status'>, now: number) {
  if (!['CONFIRMED', 'CHECKED_IN'].includes(item.status)) return { canJoin: false, label: 'Phòng tư vấn không khả dụng' };
  const appointmentDay = item.appointmentDate?.slice(0, 10);
  if (!appointmentDay) return { canJoin: false, label: 'Chưa xác định ngày tư vấn' };
  const today = new Date(now + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (appointmentDay !== today) return { canJoin: false, label: 'Chỉ vào phòng tư vấn trong ngày khám' };
  return { canJoin: true, label: 'Vào phòng tư vấn' };
}
