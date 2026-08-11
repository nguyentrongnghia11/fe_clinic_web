import Link from "next/link";

type ServicePackageCardProps = {
  category: string;
  title: string;
  description: string;
  price: number | string;
  href: string;
  actionLabel?: string;
};

export default function ServicePackageCard({ category, title, description, price, href, actionLabel = "Chọn gói" }: ServicePackageCardProps) {
  return (
    <article className="flex min-h-56 flex-col bg-white p-6 shadow-[0_2px_14px_rgba(15,23,42,0.08)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{category}</p>
      <h3 className="mt-2 text-lg font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <p className="text-lg font-semibold text-emerald-700">{Number(price).toLocaleString("vi-VN")}đ</p>
        <Link href={href} className="bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800">
          {actionLabel}
        </Link>
      </div>
    </article>
  );
}
