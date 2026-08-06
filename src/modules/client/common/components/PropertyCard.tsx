'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Bed, Bath, Square, Heart, Share2, Eye } from 'lucide-react';
import { Badge } from './ui/Badge';

interface Property {
  id: string;
  title: string;
  slug: string;
  thumbnail?: string;
  price: number;
  priceUnit?: string;
  area?: number;
  location?: string;
  address?: string;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  transactionType?: string;
  viewCount?: number;
  isFeatured?: boolean;
  images?: string[];
}

interface PropertyCardProps {
  property: Property;
  variant?: 'default' | 'horizontal' | 'compact';
  showActions?: boolean;
  showStats?: boolean;
  className?: string;
}

function formatPrice(price: number, unit?: string): string {
  if (price >= 1e9) {
    return `${(price / 1e9).toFixed(1)} tỷ`;
  } else if (price >= 1e6) {
    return `${(price / 1e6).toFixed(0)} triệu`;
  }
  return `${price.toLocaleString('vi-VN')}${unit ? `/${unit}` : ''}`;
}

export function PropertyCard({
  property,
  variant = 'default',
  showActions = true,
  showStats = true,
  className = '',
}: PropertyCardProps) {
  const {
    id,
    title,
    slug,
    thumbnail,
    price,
    priceUnit,
    area,
    location,
    address,
    bedrooms,
    bathrooms,
    propertyType,
    transactionType,
    viewCount,
    isFeatured,
  } = property;

  const [isFavorite, setIsFavorite] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  const fallbackImage = '/imgs/logo/Logo-full.png';

  if (variant === 'horizontal') {
    return (
      <div className={`property-card flex flex-col md:flex-row ${className}`}>
        <div className="property-card-image md:w-1/3">
          <Link href={`/property/${slug}`}>
            {!imageError && thumbnail ? (
              <Image
                src={thumbnail}
                alt={title}
                fill
                className="object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <Image
                src={fallbackImage}
                alt={title}
                fill
                className="object-contain p-4"
              />
            )}
          </Link>
          {isFeatured && (
            <div className="property-card-badge">Nổi bật</div>
          )}
        </div>
        <div className="property-card-content flex-1 flex flex-col justify-between">
          <div>
            <Link href={`/property/${slug}`}>
              <h3 className="property-card-title">{title}</h3>
            </Link>
            {location && (
              <div className="flex items-center gap-1 text-sm text-neutral-500 mt-1">
                <MapPin className="w-3 h-3" />
                <span>{location}</span>
              </div>
            )}
            {showStats && (
              <div className="property-card-meta mt-3">
                {bedrooms && (
                  <span className="flex items-center gap-1">
                    <Bed className="w-4 h-4" />
                    {bedrooms} PN
                  </span>
                )}
                {bathrooms && (
                  <span className="flex items-center gap-1">
                    <Bath className="w-4 h-4" />
                    {bathrooms} NT
                  </span>
                )}
                {area && (
                  <span className="flex items-center gap-1">
                    <Square className="w-4 h-4" />
                    {area} m²
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-100">
            <span className="text-lg font-bold text-gold-600">
              {formatPrice(price, priceUnit)}
            </span>
            {showActions && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  <Heart
                    className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-neutral-400'}`}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`property-card ${className}`}>
      {/* Image */}
      <div className="property-card-image">
        <Link href={`/property/${slug}`}>
          {!imageError && thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImageError(true)}
            />
          ) : (
            <Image
              src={fallbackImage}
              alt={title}
              fill
              className="object-contain p-8"
            />
          )}
        </Link>
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isFeatured && (
            <Badge variant="gold">Nổi bật</Badge>
          )}
          {transactionType && (
            <Badge variant="charcoal">{transactionType}</Badge>
          )}
        </div>
        {/* Price */}
        <div className="property-card-price">
          {formatPrice(price, priceUnit)}
        </div>
      </div>

      {/* Content */}
      <div className="property-card-content">
        {/* Property Type */}
        {propertyType && (
          <span className="text-xs font-medium text-gold-600 uppercase tracking-wider">
            {propertyType}
          </span>
        )}

        {/* Title */}
        <Link href={`/property/${slug}`}>
          <h3 className="property-card-title hover:text-gold-600 transition-colors">
            {title}
          </h3>
        </Link>

        {/* Location */}
        {(location || address) && (
          <div className="flex items-center gap-1 text-sm text-neutral-500 mt-1">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{location || address}</span>
          </div>
        )}

        {/* Stats */}
        {showStats && (bedrooms || bathrooms || area) && (
          <div className="property-card-meta mt-3">
            {bedrooms && (
              <span className="flex items-center gap-1" title="Phòng ngủ">
                <Bed className="w-4 h-4" />
                {bedrooms}
              </span>
            )}
            {bathrooms && (
              <span className="flex items-center gap-1" title="Phòng tắm">
                <Bath className="w-4 h-4" />
                {bathrooms}
              </span>
            )}
            {area && (
              <span className="flex items-center gap-1" title="Diện tích">
                <Square className="w-4 h-4" />
                {area} m²
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="property-card-actions">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="btn-icon"
              title={isFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`}
              />
            </button>
            <button className="btn-icon" title="Chia sẻ">
              <Share2 className="w-4 h-4" />
            </button>
            {viewCount !== undefined && (
              <span className="ml-auto flex items-center gap-1 text-xs text-neutral-400">
                <Eye className="w-3 h-3" />
                {viewCount}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PropertyCard;
