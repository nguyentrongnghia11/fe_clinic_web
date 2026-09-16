import { Button, type ButtonVariant } from '@/modules/client/common/components/ui'

type ServicePackageCardProps = {
  category: string
  title: string
  description: string
  price: number | string
  href: string
  actionLabel?: string
  image?: string
  buttonVariant?: ButtonVariant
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
  actionLabel = 'Đặt khám ngay',
  image,
  buttonVariant = 'soft-emerald',
}: ServicePackageCardProps) {
  const formattedPrice = Number(price).toLocaleString('vi-VN') + 'đ'
  const imgSrc = getPackageImage(image, title + category)

  return (
    <article className="flex flex-col rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-all duration-300 hover:border-emerald-300 hover:shadow-md group">
      {/* Top Image: Chiếm tỉ lệ 4/10 của card */}
      <div className="h-36 sm:h-38 w-full overflow-hidden bg-slate-100 relative">
        <img
          src={imgSrc}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Body Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4 justify-between">
        <div>
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
            {category}
          </span>
          <h3 className="mt-0.5 text-sm sm:text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug">
            {title}
          </h3>
          <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Footer Area: Giá dịch vụ & Nút bấm Full-width gọn gàng */}
        <div className="mt-3 pt-2.5 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[11px] font-medium text-slate-400">Chi phí trọn gói</span>
            <span className="text-base font-extrabold text-emerald-700 tracking-tight">
              {formattedPrice}
            </span>
          </div>
          <Button href={href} fullWidth size="sm" variant={buttonVariant} className="py-2 text-xs font-bold rounded-lg">
            {actionLabel}
          </Button>
        </div>
      </div>
    </article>
  )
}
