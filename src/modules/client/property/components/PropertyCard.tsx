import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Ruler, Heart, Share2, Eye } from "@phosphor-icons/react";
import { IPropertyPost } from "../models/property.model";
import { IUser } from "../../users/models/user.model";
import { getThumbnailPath } from "../../../../utils/getThumbnailPath";

interface ExtendedPropertyPost extends IPropertyPost {
  authorData?: IUser | null;
}

interface PropertyCardProps {
  property: ExtendedPropertyPost;
}

const STATUS_VARIANTS: Record<string, "green" | "amber" | "gray" | "red"> = {
  "Có sẵn": "green",
  available: "green",
  "Đã bán": "gray",
  sold: "gray",
  "Đã cho thuê": "gray",
  rented: "gray",
  "Đang chờ": "amber",
  pending: "amber",
};

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  const formatPrice = (price: number, unit?: string) => {
    if (!price) return "Liên hệ";
    if (price >= 1e9) {
      return `${(price / 1e9).toFixed(1)} tỷ`;
    } else if (price >= 1e6) {
      return `${(price / 1e6).toFixed(0)} triệu`;
    }
    return `${price.toLocaleString("vi-VN")} ${unit || "VNĐ"}`;
  };

  const getImageSrc = () => {
    if (imageError) return "/imgs/placeholder.jpg";
    if (property.albumUrls && property.albumUrls.length > 0) {
      return getThumbnailPath(property.albumUrls[0]);
    }
    if (property.thumbnailUrl) {
      return getThumbnailPath(property.thumbnailUrl);
    }
    return "/imgs/placeholder.jpg";
  };

  const statusVariant = property.propertyStatus
    ? STATUS_VARIANTS[property.propertyStatus] || "green"
    : "green";

  const statusColors = {
    green: "bg-emerald-500",
    amber: "bg-amber-500",
    gray: "bg-neutral-500",
    red: "bg-red-500",
  };

  return (
    <div className="property-card group">
      {/* Image */}
      <div className="property-card-image">
        <Link href={`/property/${property.slug}`}>
          <Image
            src={getImageSrc()}
            alt={property.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            onError={() => setImageError(true)}
          />
        </Link>

        {/* Status Badge */}
        {property.propertyStatus && (
          <div className="property-card-badge">
            <span className={`h-2 w-2 rounded-full ${statusColors[statusVariant]} mr-1.5`} />
            {property.propertyStatus}
          </div>
        )}

        {/* Price */}
        <div className="property-card-price">
          {formatPrice(property.price, property.priceUnit)}
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setIsFavorite(!isFavorite);
          }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-all hover:scale-110"
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-neutral-600"}`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="property-card-content">
        {/* Title */}
        <Link href={`/property/${property.slug}`}>
          <h3 className="property-card-title hover:text-gold-600">
            {property.title}
          </h3>
        </Link>

        {/* Address */}
        {property.address && (
          <div className="flex items-center gap-1.5 text-sm text-neutral-500 mt-1">
            <MapPin className="w-4 h-4 text-gold-500 shrink-0" />
            <span className="truncate">{property.address}</span>
          </div>
        )}

        {/* Meta Info */}
        <div className="flex items-center gap-4 mt-3 text-sm text-neutral-500">
          {property.area && (
            <span className="flex items-center gap-1">
              <Ruler className="w-4 h-4" />
              {property.area} m²
            </span>
          )}
          {(property.viewCount !== undefined ||
            (property as { views?: number }).views !== undefined) && (
            <span className="flex items-center gap-1 ml-auto">
              <Eye className="w-4 h-4" />
              {property.viewCount ??
                (property as { views?: number }).views ??
                0}
            </span>
          )}
        </div>

        {/* Author */}
        {property.authorData?.fullName && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-neutral-100">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white text-xs font-semibold">
              {property.authorData.fullName.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-neutral-500 truncate">
              {property.authorData.fullName}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;
