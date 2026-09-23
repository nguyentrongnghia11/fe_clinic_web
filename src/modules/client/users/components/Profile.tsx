"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProfile } from "../hooks/useProfile";

const valueOrEmpty = (value?: string) => value?.trim() || "Chưa cập nhật";

export default function Profile() {
  const { user, loading } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent("/profile")}`);
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl animate-pulse space-y-4"><div className="h-32 bg-slate-100"/><div className="h-72 bg-slate-100"/></div>;
  }

  const gender = user.gender === "male" ? "Nam" : user.gender === "female" ? "Nữ" : user.gender === "other" ? "Khác" : "Chưa cập nhật";

  return <div className="mx-auto max-w-5xl space-y-5">
    <header className="border border-slate-200 bg-white px-6 py-6 sm:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="h-20 w-20 shrink-0 overflow-hidden border border-slate-200 bg-slate-50">
          {user.avatar ? <Image src={user.avatar} alt="Ảnh hồ sơ" width={80} height={80} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-2xl font-semibold text-emerald-700">{user.fullName?.charAt(0)?.toUpperCase() || "BN"}</div>}
        </div>
        <div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Hồ sơ bệnh nhân</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">{valueOrEmpty(user.fullName)}</h1><p className="mt-1 text-sm text-slate-500">{user.email}</p></div>
        <Link href="/profile/edit" className="border border-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-emerald-700 hover:bg-emerald-50">Cập nhật hồ sơ</Link>
      </div>
    </header>

    <section className="border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-6 py-4 sm:px-8"><h2 className="font-semibold text-slate-950">Thông tin cá nhân</h2><p className="mt-1 text-sm text-slate-500">Thông tin dùng khi đăng ký và tiếp nhận khám.</p></div>
      <dl className="grid sm:grid-cols-2">
        <Field label="Họ và tên" value={valueOrEmpty(user.fullName)}/>
        <Field label="Số điện thoại" value={valueOrEmpty(user.phone)}/>
        <Field label="Ngày sinh" value={valueOrEmpty(user.birthday)}/>
        <Field label="Giới tính" value={gender}/>
        <Field label="Email" value={user.email}/>
        <Field label="Địa chỉ" value={valueOrEmpty(user.address)}/>
      </dl>
    </section>

    <section className="border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-6 py-4 sm:px-8"><h2 className="font-semibold text-slate-950">Tiện ích bệnh nhân</h2></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4">
        <Action href="/profile/appointments" title="Quản lý lịch khám" description="Xem lịch hẹn và mã QR check-in"/>
        <Action href="/profile/records" title="Hồ sơ bệnh án" description="Xem lịch sử khám và chẩn đoán"/>
        <Action href="/profile/edit" title="Chỉnh sửa thông tin" description="Cập nhật hồ sơ cá nhân"/>
        <Action href="/profile/change-password" title="Đổi mật khẩu" description="Bảo mật tài khoản"/>
      </div>
    </section>

  </div>;
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-slate-100 px-6 py-4 sm:border-r sm:px-8"><dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-1.5 text-sm font-medium text-slate-800">{value}</dd></div>;
}

function Action({ href, title, description }: { href: string; title: string; description: string }) {
  return <Link href={href} className="border-b border-slate-100 px-6 py-5 transition hover:bg-emerald-50/50 sm:border-b-0 sm:border-r sm:px-8"><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-1 text-sm text-slate-500">{description}</p><span className="mt-3 block text-sm font-semibold text-emerald-700">Xem chi tiết →</span></Link>;
}
