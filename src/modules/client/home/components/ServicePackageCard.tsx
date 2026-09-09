import { CheckCircle2 } from 'lucide-react'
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
    <article className="flex min-h-[360px] flex-col rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-all duration-200 hover:border-emerald-300 hover:shadow-md group">
      {/* Top Half Sample Image */}
      <div className="h-36 w-full overflow-hidden bg-slate-100 relative">
        <img
          src={imgSrc}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Meta Ribbon */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs flex justify-between items-center text-slate-500 font-medium">
        <span className="text-emerald-700 font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" /> Gói chuẩn Y tế
        </span>
        <span className="font-bold text-slate-800">{formattedPrice}</span>
      </div>

      {/* Body Content */}
      <div className="flex flex-1 flex-col p-4 justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            {category}
          </span>
          <h3 className="mt-1 text-sm sm:text-base font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Full Width Action Button */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <Button href={href} fullWidth variant={buttonVariant}>
            {actionLabel}
          </Button>
        </div>
      </div>
    </article>
  )
}
