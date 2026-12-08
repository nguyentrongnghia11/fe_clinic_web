"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProfile } from "./hooks/useProfile";

export { ProfileAppointments } from "./components/ProfileAppointments";
export { ProfileEdit } from "./components/ProfileEdit";
export { ProfileMedicalRecords } from "./components/ProfileMedicalRecords";
export { ProfileTransactions } from "./components/ProfileTransactions";
export { ChangePassword } from "./components/ChangePassword";
export { RescheduleModal } from "./components/RescheduleModal";

const valueOrEmpty = (value?: string) => value?.trim() || "Chưa cập nhật";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-5 py-3.5 sm:px-7">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 text-xs sm:text-sm font-medium text-slate-800 break-words">{value}</dd>
    </div>
  );
}

function Action({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="p-5 transition hover:bg-emerald-50/40 flex flex-col justify-between group cursor-pointer"
    >
      <div>
        <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>
      <span className="mt-3.5 block text-xs font-bold text-emerald-700 group-hover:translate-x-1 transition-transform">
        Xem chi tiết →
      </span>
    </Link>
  );
}

export default function Profile() {
  const { user, loading } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent("/profile")}`);
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-4">
        <div className="h-32 bg-slate-100 rounded-xl" />
        <div className="h-72 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  const gender =
    user.gender === "male"
      ? "Nam"
      : user.gender === "female"
      ? "Nữ"
      : user.gender === "other"
      ? "Khác"
      : "Chưa cập nhật";

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-1 sm:px-0">
      <header className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-emerald-50/50">
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt="Ảnh hồ sơ"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-2xl font-bold text-emerald-800">
                {user.fullName?.charAt(0)?.toUpperCase() || "BN"}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Hồ sơ bệnh nhân
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-950 truncate">
              {valueOrEmpty(user.fullName)}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 truncate">{user.email}</p>
          </div>
          <Link
            href="/profile/edit"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-emerald-700 bg-white px-4 py-2.5 text-center text-xs sm:text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
          >
            Cập nhật hồ sơ
          </Link>
        </div>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
          <h2 className="font-bold text-slate-950 text-sm sm:text-base">Thông tin cá nhân</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Thông tin dùng khi đăng ký và tiếp nhận khám tại VitaCare.
          </p>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <div className="divide-y divide-slate-100">
            <Field label="Họ và tên" value={valueOrEmpty(user.fullName)} />
            <Field label="Số điện thoại" value={valueOrEmpty(user.phone)} />
            <Field label="Ngày sinh" value={valueOrEmpty(user.birthday)} />
          </div>
          <div className="divide-y divide-slate-100">
            <Field label="Giới tính" value={gender} />
            <Field label="Email" value={user.email} />
            <Field label="Địa chỉ" value={valueOrEmpty(user.address)} />
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
          <h2 className="font-bold text-slate-950 text-sm sm:text-base">Tiện ích bệnh nhân</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <Action
            href="/profile/appointments"
            title="Quản lý lịch khám"
            description="Xem lịch hẹn và mã QR check-in"
          />
          <Action
            href="/profile/records"
            title="Hồ sơ khám bệnh"
            description="Xem lịch sử khám và chẩn đoán"
          />
          <Action
            href="/profile/transactions"
            title="Lịch sử thanh toán"
            description="Hóa đơn & giao dịch đặt khám"
          />
          <Action
            href="/profile/change-password"
            title="Đổi mật khẩu"
            description="Bảo mật tài khoản"
          />
        </div>
      </section>
    </div>
  );
}
