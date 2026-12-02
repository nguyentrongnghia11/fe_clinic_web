import Link from 'next/link'
import { Button, type ButtonVariant } from '@/modules/client/common/components/ui'

type ServicePackageCardProps = {
  category: string
  title: string
  description: string
  price: number | string
  href: string
  detailHref?: string
  actionLabel?: string
  image?: string
  buttonVariant?: ButtonVariant
  expandDescription?: boolean
  onClick?: () => void
}

const DEFAULT_PACKAGE_IMAGES = [
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80',
]

const getPackageImage = (imageUrl?: string, keyString?: string) => {
  if (imageUrl && imageUrl.trim()) return imageUrl
  const hash = (keyString || 'pkg').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return DEFAULT_PACKAGE_IMAGES[hash % DEFAULT_PACKAGE_IMAGES.length]
}

export default function ServicePackageCard({
  category,
  title,
  description,
  price,
  href,
  detailHref,
  actionLabel = 'Đặt khám ngay',
  image,
  buttonVariant = 'primary',
  expandDescription = false,
  onClick,
}: ServicePackageCardProps) {
  const formattedPrice = Number(price).toLocaleString('vi-VN') + 'đ'
  const imgSrc = getPackageImage(image, title + category)

  return (
    <article
      onClick={onClick}
      className="flex flex-col rounded-lg border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-all duration-300 hover:border-slate-300 hover:shadow-md group"
    >
      {/* Top Image: Chiếm tỉ lệ 4/10 của card */}
      {detailHref ? (
        <Link href={detailHref} className="h-24 sm:h-38 w-full overflow-hidden bg-slate-100 relative block cursor-pointer">
          <img
            src={imgSrc}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      ) : (
        <div className="h-24 sm:h-38 w-full overflow-hidden bg-slate-100 relative">
          <img
            src={imgSrc}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}

      {/* Body Content */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4 justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 line-clamp-1">
            {category}
          </span>
          {detailHref ? (
            <Link href={detailHref} className="block cursor-pointer">
              <h3 className="mt-0.5 text-sm sm:text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug hover:text-emerald-700 transition">
                {title}
              </h3>
            </Link>
          ) : (
            <h3 className="mt-0.5 text-sm sm:text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug">
              {title}
            </h3>
          )}
          <p
            title={description}
            className={`mt-1 sm:mt-1.5 text-xs text-slate-500 leading-relaxed ${
              expandDescription ? '' : 'line-clamp-1 sm:line-clamp-2'
            }`}
          >
            {description}
          </p>
        </div>

        {/* Footer Area: Giá dịch vụ & Nút bấm Full-width gọn gàng */}
        <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-2.5 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-1 mb-1.5 sm:mb-2">
            <span className="text-[11px] font-medium text-slate-400 truncate">Chi phí trọn gói</span>
            <span className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight shrink-0">
              {formattedPrice}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            {detailHref && (
              <Link
                href={detailHref}
                className="px-2.5 sm:flex-1 py-1.5 sm:py-2 text-center text-[11px] sm:text-xs font-semibold rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                Chi tiết
              </Link>
            )}
            <Button
              href={href}
              fullWidth={!detailHref}
              size="sm"
              variant={buttonVariant}
              className={`py-1.5 sm:py-2 !px-1.5 sm:!px-3 text-[11px] sm:text-xs font-bold rounded whitespace-nowrap ${detailHref ? 'flex-1 min-w-0' : ''}`}
            >
              {actionLabel}
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
