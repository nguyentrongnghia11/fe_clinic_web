"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bed,
  Bathtub,
  Ruler,
  MapPin,
  Phone,
  User,
  CalendarBlank,
  Eye,
  ShareNetwork,
  Heart,
  Flag,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Compass,
  ChatCircleText,
} from "@phosphor-icons/react";
import { PropertyService } from "./services/property.service";
import { IPropertyPost } from "./models/property.model";
import { transformSunEditorHtml } from "@/utils/transformSunEditorHtml";
import { UserService } from "../users/services/user.service";
import { IUser } from "../users/models/user.model";

// ── Animation Variants ──
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

interface DetailPropertyPostProps {
  slug: string;
}

interface RelatedPropertiesProps {
  properties: IPropertyPost[];
  currentSlug: string;
}

const RelatedProperties: React.FC<RelatedPropertiesProps> = ({
  properties,
  currentSlug,
}) => {
  const formatPrice = (price: number, unit?: string) => {
    if (!price) return "Liên hệ";
    const formatter = new Intl.NumberFormat("vi-VN");
    return `${formatter.format(price)} ${unit || "VNĐ"}`;
  };

  if (!properties.length) {
    return (
      <p className="text-neutral-500 text-sm italic">
        Chưa có bất động sản tương tự.
      </p>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      {properties.map((property) => (
        <motion.div key={property.id} variants={fadeInUp}>
          <Link
            href={`/property/${property.slug}`}
            className={`group flex gap-3 rounded-2xl p-2.5 transition-all duration-300 hover:bg-emerald-50/50 hover:shadow-sm border border-transparent hover:border-emerald-100 ${
              property.slug === currentSlug
                ? "pointer-events-none opacity-50"
                : ""
            }`}
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 relative">
              <img
                src={property.albumUrls?.[0] || "/imgs/placeholder.jpg"}
                alt={property.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="min-w-0 flex-1 py-0.5 flex flex-col justify-between">
              <h4 className="line-clamp-2 text-xs font-bold text-neutral-800 group-hover:text-[#15803D] transition-colors leading-snug">
                {property.title}
              </h4>
              <div className="text-sm font-extrabold text-[#15803D]">
                {formatPrice(property.price, property.priceUnit)}
              </div>
              <div className="text-[11px] text-neutral-500 font-medium">
                {property.area} m² • {property.numberOfBedrooms || 0} PN
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
};

const DetailPropertyPost: React.FC<DetailPropertyPostProps> = ({ slug }) => {
  const [property, setProperty] = useState<IPropertyPost | null>(null);
  const [author, setAuthor] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showAllImages, setShowAllImages] = useState(false);
  const [relatedProperties, setRelatedProperties] = useState<IPropertyPost[]>(
    [],
  );
  const [loadingRelated, setLoadingRelated] = useState(true);

  useEffect(() => {
    const fetchPropertyAndAuthor = async () => {
      try {
        setLoading(true);
        setLoadingRelated(true);

        const data = await PropertyService.getPropertyBySlug(slug);
        setProperty(data);

        if (data.author && typeof data.author === "object" && data.author.id) {
          try {
            const authorData = await UserService.getUserById(data.author.id);
            setAuthor(authorData);
          } catch (err) {
            console.error("Error fetching author:", err);
          }
        }

        const relatedData = await PropertyService.getRelatedProperties(slug);
        setRelatedProperties(relatedData);

        setError(null);
      } catch (err) {
        console.error("Error fetching property:", err);
        setError("Không thể tải thông tin bất động sản. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
        setLoadingRelated(false);
      }
    };

    if (slug) {
      fetchPropertyAndAuthor();
    }
  }, [slug]);

  if (loading) {
    return <PropertyDetailSkeleton />;
  }

  if (error || !property) {
    return (
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-red-200/80 bg-red-50/50 p-8 text-center text-red-700 max-w-lg mx-auto shadow-sm"
        >
          <h3 className="mb-2 text-xl font-bold">Đã xảy ra lỗi</h3>
          <p className="text-sm text-red-600 mb-6">
            {error || "Không tìm thấy thông tin bất động sản"}
          </p>
          <Link
            href="/property"
            className="inline-flex items-center justify-center rounded-xl bg-[#15803D] px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-800 transition-all duration-200"
          >
            Quay lại danh sách
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 py-8 md:py-12 min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        {/* Gallery Section */}
        <PropertyGallery
          images={property.albumUrls || []}
          title={property.title}
          activeIndex={activeImageIndex}
          setActiveIndex={setActiveImageIndex}
          showAllImages={showAllImages}
          setShowAllImages={setShowAllImages}
        />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <PropertyBasicInfo property={property} />

            {/* Description */}
            <PropertyDescription description={property.description} />

            {/* Features */}
            <PropertyFeatures property={property} />

            {/* Location */}
            <PropertyLocation
              address={property.address || ""}
              coordinates={property.location?.type?.coordinates}
              iframe={property.iframe}
            />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Agent Card */}
            <PropertyContactCard
              contactName={
                author?.fullName ||
                (typeof property.author === "object"
                  ? property.author.name
                  : "") ||
                "Chủ nhà"
              }
              contactPhone={
                author?.phone ||
                (typeof property.author === "object"
                  ? property.author.phone
                  : "") ||
                ""
              }
              price={property.price}
              priceUnit={property.priceUnit}
            />

            {/* Similar Properties */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-neutral-800 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                Bất động sản tương tự
              </h3>
              {loadingRelated ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-20 h-20 bg-neutral-200 rounded-xl"></div>
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-neutral-200 rounded-lg w-3/4"></div>
                        <div className="h-4 bg-neutral-200 rounded-lg w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <RelatedProperties
                  properties={relatedProperties}
                  currentSlug={slug}
                />
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PropertyDetailSkeleton: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="animate-pulse space-y-8">
        <div className="aspect-[16/9] md:aspect-[21/9] bg-neutral-200 rounded-3xl w-full"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-10 bg-neutral-200 rounded-xl w-3/4"></div>
            <div className="h-6 bg-neutral-200 rounded-xl w-1/2"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 bg-neutral-200 rounded-2xl"></div>
              ))}
            </div>
            <div className="h-40 bg-neutral-200 rounded-3xl"></div>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <div className="h-64 bg-neutral-200 rounded-3xl"></div>
            <div className="h-80 bg-neutral-200 rounded-3xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PropertyGalleryProps {
  images: string[];
  title: string;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  showAllImages: boolean;
  setShowAllImages: (show: boolean) => void;
}

const PropertyGallery: React.FC<PropertyGalleryProps> = ({
  images,
  title,
  activeIndex,
  setActiveIndex,
}) => {
  const defaultImage = "/imgs/placeholder.jpg";
  const imageList = images.length > 0 ? images : [defaultImage];

  const handlePrevImage = () => {
    setActiveIndex((activeIndex - 1 + imageList.length) % imageList.length);
  };

  const handleNextImage = () => {
    setActiveIndex((activeIndex + 1) % imageList.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden p-3 max-w-7xl mx-auto"
    >
      {/* Main Image View */}
      <div className="relative aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-2xl bg-neutral-900 group">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full relative"
          >
            <Image
              src={imageList[activeIndex]}
              alt={`${title} - Ảnh ${activeIndex + 1}`}
              fill
              priority
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Controls */}
        {imageList.length > 1 && (
          <>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePrevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 shadow-lg backdrop-blur-md hover:bg-white text-neutral-800 transition-all duration-200"
              aria-label="Previous image"
            >
              <CaretLeft size={20} weight="bold" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleNextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 shadow-lg backdrop-blur-md hover:bg-white text-neutral-800 transition-all duration-200"
              aria-label="Next image"
            >
              <CaretRight size={20} weight="bold" />
            </motion.button>
          </>
        )}

        {/* Counter Badge */}
        <div className="absolute bottom-4 right-4 rounded-full bg-neutral-900/70 backdrop-blur-md px-3.5 py-1.5 text-xs font-extrabold text-white border border-white/10">
          {activeIndex + 1} / {imageList.length}
        </div>
      </div>

      {/* Thumbnails Row */}
      {imageList.length > 1 && (
        <div className="overflow-x-auto pt-3 pb-1 no-scrollbar">
          <div className="flex gap-2.5">
            {imageList.map((img, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveIndex(index)}
                className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                  index === activeIndex
                    ? "border-[#15803D] ring-2 ring-[#15803D]/20"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

interface PropertyBasicInfoProps {
  property: IPropertyPost;
}

const PropertyBasicInfo: React.FC<PropertyBasicInfoProps> = ({ property }) => {
  const formatPrice = (price: number, unit?: string) => {
    if (!price) return "Liên hệ";
    const formatter = new Intl.NumberFormat("vi-VN");
    return `${formatter.format(price)} ${unit || "VNĐ"}`;
  };

  const getFullAddress = () => {
    const addressParts = [];
    if (property.address) addressParts.push(property.address);
    if (property.ward) addressParts.push(property.ward);
    if (property.district) addressParts.push(property.district);
    if (property.city) addressParts.push(property.city);

    return addressParts.length > 0
      ? addressParts.join(", ")
      : "Đang cập nhật địa chỉ";
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 leading-tight">
            {property.title}
          </h1>
          <div className="flex items-start text-neutral-500 gap-1.5 text-xs md:text-sm">
            <MapPin
              weight="fill"
              className="text-[#15803D] shrink-0 mt-0.5"
              size={18}
            />
            <span>{getFullAddress()}</span>
          </div>
        </div>
        <div className="shrink-0 sm:text-right bg-emerald-50/60 border border-emerald-100 p-4 rounded-2xl sm:bg-transparent sm:border-0 sm:p-0">
          <div className="text-2xl md:text-3xl font-black text-[#15803D]">
            {formatPrice(property.price, property.priceUnit)}
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs font-bold text-neutral-500 sm:justify-end">
            <Ruler size={14} />
            {property.area} m²
          </div>
        </div>
      </div>

      {/* Grid Quick Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/60 text-[#15803D]">
            <Bed weight="fill" size={20} />
          </div>
          <div>
            <div className="text-base font-bold text-neutral-800">
              {property.numberOfBedrooms || "N/A"}
            </div>
            <div className="text-[11px] font-medium text-neutral-400">
              Phòng ngủ
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/60 text-[#15803D]">
            <Bathtub weight="fill" size={20} />
          </div>
          <div>
            <div className="text-base font-bold text-neutral-800">
              {property.numberOfBathrooms || "N/A"}
            </div>
            <div className="text-[11px] font-medium text-neutral-400">
              Phòng tắm
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/60 text-[#15803D]">
            <Ruler weight="fill" size={20} />
          </div>
          <div>
            <div className="text-base font-bold text-neutral-800">
              {property.area} m²
            </div>
            <div className="text-[11px] font-medium text-neutral-400">
              Diện tích
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/60 text-[#15803D]">
            <Compass weight="bold" size={20} />
          </div>
          <div>
            <div className="text-base font-bold text-neutral-800">
              {property.direction || "N/A"}
            </div>
            <div className="text-[11px] font-medium text-neutral-400">
              Hướng nhà
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="mb-6 flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full bg-emerald-100/80 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#15803D]">
          {property.propertyStatus}
        </span>
        {property.projectName && (
          <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
            {property.projectName}
          </span>
        )}
        {property.legalStatus && (
          <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
            {property.legalStatus}
          </span>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex flex-wrap items-center gap-4 border-t border-neutral-100 pt-4 text-xs font-medium text-neutral-500">
        <div className="flex items-center gap-1">
          <CalendarBlank size={14} />
          <span>
            Đăng ngày:{" "}
            {new Date(property.createdAt).toLocaleDateString("vi-VN")}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Eye size={14} />
          <span>{property.views || 0} lượt xem</span>
        </div>
        <div className="ml-auto flex gap-1">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-[#15803D] transition-colors"
            aria-label="Chia sẻ"
          >
            <ShareNetwork size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-red-500 transition-colors"
            aria-label="Yêu thích"
          >
            <Heart size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-amber-500 transition-colors"
            aria-label="Báo cáo tin đăng"
          >
            <Flag size={18} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

interface PropertyDescriptionProps {
  description: string;
}

const PropertyDescription: React.FC<PropertyDescriptionProps> = ({
  description,
}) => {
  const formattedDescription = transformSunEditorHtml(description || "");

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm"
    >
      <h2 className="text-base font-bold text-neutral-800 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#15803D]" />
        Mô tả chi tiết
      </h2>
      <div
        className="property-description text-neutral-700 text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formattedDescription }}
      />

      <style jsx global>{`
        .property-description img {
          border-radius: 1rem;
          margin: 1.25rem 0;
          max-width: 100%;
          height: auto;
        }
        .property-description h2 {
          font-size: 1.25rem;
          font-weight: 800;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          color: #171717;
        }
        .property-description h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
          color: #262626;
        }
        .property-description p {
          margin-bottom: 0.85rem;
        }
        .property-description ul {
          list-style-type: disc;
          padding-left: 1.25rem;
          margin: 0.85rem 0;
        }
        .property-description ol {
          list-style-type: decimal;
          padding-left: 1.25rem;
          margin: 0.85rem 0;
        }
      `}</style>
    </motion.div>
  );
};

interface PropertyFeaturesProps {
  property: IPropertyPost;
}

const PropertyFeatures: React.FC<PropertyFeaturesProps> = ({ property }) => {
  const amenities = property.amenities || [];

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm"
    >
      <h2 className="text-base font-bold text-neutral-800 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#15803D]" />
        Tiện ích
      </h2>

      {amenities.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {amenities.map((amenity, index) => (
            <div
              key={index}
              className="flex items-center gap-2.5 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 px-3.5 py-3"
            >
              <CheckCircle
                weight="fill"
                className="h-4 w-4 shrink-0 text-[#15803D]"
              />
              <span className="text-xs font-bold text-neutral-700">
                {amenity}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-neutral-500 text-sm italic">
          Chưa có thông tin về tiện ích.
        </p>
      )}
    </motion.div>
  );
};

interface PropertyLocationProps {
  address: string;
  coordinates?: number[];
  iframe?: string;
}

const PropertyLocation: React.FC<PropertyLocationProps> = ({
  address,
  coordinates,
  iframe,
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm"
    >
      <h2 className="text-base font-bold text-neutral-800 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#15803D]" />
        Vị trí
      </h2>

      <div className="mb-4">
        <div className="flex items-start gap-2 text-xs md:text-sm text-neutral-700">
          <MapPin
            weight="fill"
            className="mt-0.5 shrink-0 text-[#15803D]"
            size={18}
          />
          <span>{address || "Đang cập nhật địa chỉ"}</span>
        </div>
      </div>

      <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-neutral-100 border border-neutral-200/60">
        {iframe ? (
          <div
            dangerouslySetInnerHTML={{ __html: iframe }}
            className="w-full h-full"
          />
        ) : coordinates ? (
          <iframe
            src={`https://maps.google.com/maps?q=${coordinates[1]},${coordinates[0]}&z=15&output=embed`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs font-medium">
            Chưa có thông tin bản đồ
          </div>
        )}
      </div>
    </motion.div>
  );
};

interface PropertyContactCardProps {
  contactName: string;
  contactPhone: string;
  price: number;
  priceUnit?: string;
}

const PropertyContactCard: React.FC<PropertyContactCardProps> = ({
  contactName,
  contactPhone,
  price,
  priceUnit,
}) => {
  const formatPrice = (price: number, unit?: string) => {
    if (!price) return "Liên hệ";
    const formatter = new Intl.NumberFormat("vi-VN");
    return `${formatter.format(price)} ${unit || "VNĐ"}`;
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm sticky top-24 space-y-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-100 text-[#15803D] shrink-0">
          <User weight="fill" className="text-2xl" />
        </div>
        <div>
          <h3 className="font-extrabold text-neutral-800 text-base">
            {contactName}
          </h3>
          <p className="text-xs font-medium text-neutral-400">Người đăng bài</p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3.5">
        <span className="text-xs font-bold text-neutral-500">Giá bán</span>
        <span className="text-xl font-black text-[#15803D]">
          {formatPrice(price, priceUnit)}
        </span>
      </div>

      {contactPhone && (
        <motion.a
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          href={`tel:${contactPhone}`}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#16A34A] py-3.5 text-center text-xs font-bold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200"
        >
          <Phone weight="fill" size={18} />
          <span>{contactPhone}</span>
        </motion.a>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => {
          // Placeholder - chưa có tính năng nhắn tin
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-3.5 text-center text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition-colors"
      >
        <ChatCircleText size={18} weight="bold" />
        <span>Nhắn tin</span>
      </motion.button>
    </motion.div>
  );
};

export default DetailPropertyPost;
