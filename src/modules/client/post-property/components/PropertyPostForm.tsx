"use client";

import React, { useEffect, useState } from "react";

import { toast } from "react-hot-toast";
import { useImages } from "@/common/hooks/useImages";
import { useAuth } from "@/context/AuthContext";
import {
  IPropertyPostCreate,
  IPropertySEO,
  PostVisibility,
  PropertyStatus,
  HouseDirection,
  PropertyType,
  LegalStatus,
  TransactionType,
} from "../../property/models/property.model";
import { usePropertyPost } from "../hooks/usePropertyPost";
import { useAmenities } from "../hooks/useAmenities";
import ImageUpload from "./ImageUpload";
import PropertyLocation from "./PropertyLocation";
import SunEditer from "../../common/components/SunEditer";

interface PropertyPostFormProps {
  initialValues?: Partial<IPropertyPostCreate>;
  slug?: string;
  onSuccess?: () => void;
}

// Chuyển tiếng Việt có dấu sang không dấu và thay khoảng trắng bằng dấu gạch ngang
const removeVietnameseTones = (str: string) => {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/ /g, "-");
};

const generateSlug = (title: string) => {
  if (!title) return "";

  const noTone = removeVietnameseTones(title);
  return noTone
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w-]+/g, "") // Remove all non-word chars except -
    .replace(/-+/g, "-"); // Replace multiple - with single -
};

const PropertyPostForm: React.FC<PropertyPostFormProps> = ({
  initialValues,
  slug,
  onSuccess,
}) => {
  const { createPropertyPost, updatePropertyPost, loading } = usePropertyPost();
  const { uploadImage, uploadMultipleImages } = useImages();
  const { user } = useAuth();
  const { amenities: availableAmenities, loading: loadingAmenities } =
    useAmenities();
  const [formData, setFormData] = useState<Partial<IPropertyPostCreate>>({
    slug: generateSlug(initialValues?.title || ""),
    title: "",
    price: 0,
    area: 0,
    description: "",
    propertyStatus: PropertyStatus.AVAILABLE,
    visibility: PostVisibility.PUBLIC,
    thumbnailUrl: "",
    albumUrls: [],
    direction: "",
    numberOfBedrooms: 0,
    numberOfBathrooms: 0,
    amenities: [],
    transactionType: TransactionType.SELL,
    propertyType: undefined,
    legalStatus: undefined,
    projectName: "",
    contactPhone: "",
    contactName: "",
    ...initialValues,
  });

  const [newAmenity, setNewAmenity] = useState("");
  // Remove hardcoded commonAmenities array since we're using the API now

  // Remove useEffect for author update since we don't need it anymore

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [albumFiles, setAlbumFiles] = useState<(File | string)[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // SEO state
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [ogImageFile, setOgImageFile] = useState<File | null>(null);
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [robotsIndex, setRobotsIndex] = useState("index");
  const [robotsFollow, setRobotsFollow] = useState("follow");

  // Scheduling state
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  // Preview modal state
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (initialValues) {
      setFormData(initialValues);
      if (initialValues.albumUrls) {
        setAlbumFiles(initialValues.albumUrls);
      }
      if (initialValues.seo) {
        const s = initialValues.seo;
        setSeoTitle(s.seoTitle || "");
        setMetaDescription(s.metaDescription || "");
        setKeywords(s.keywords || "");
        setExcerpt(s.excerpt || "");
        setOgImageUrl(s.ogImage || "");
        setOgTitle(s.ogTitle || "");
        setOgDescription(s.ogDescription || "");
        setCanonicalUrl(s.canonicalUrl || "");
        if (s.robotsMeta) {
          setRobotsIndex(
            s.robotsMeta.includes("noindex") ? "noindex" : "index",
          );
          setRobotsFollow(
            s.robotsMeta.includes("nofollow") ? "nofollow" : "follow",
          );
        }
      }
    }
  }, [initialValues]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    // Convert numeric fields to numbers
    let processedValue: string | number = value;
    if (
      [
        "price",
        "area",
        "numberOfBedrooms",
        "numberOfBathrooms",
        "numberOfFloors",
        "yearBuilt",
        "frontageWidth",
        "roadWidth",
      ].includes(name)
    ) {
      const numValue = value === "" ? 0 : parseFloat(value);
      if (isNaN(numValue)) {
        setErrors((prev) => ({ ...prev, [name]: "Giá trị phải là số" }));
        return;
      }
      if (numValue < 0) {
        setErrors((prev) => ({
          ...prev,
          [name]: "Giá trị không được nhỏ hơn 0",
        }));
        return;
      }
      processedValue = numValue;
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: processedValue,
      };

      // Auto-generate slug when title changes
      if (name === "title") {
        newData.slug = generateSlug(value);
      }

      return newData;
    });
  };

  const handleLocationChange = (locationData: {
    address: string;
    ward: string;
    district: string;
    city: string;
    latitude: number;
    longitude: number;
    iframe: string;
  }) => {
    console.log("Location data received:", locationData);
    console.log("Iframe data received:", locationData.iframe); // Add this line to debug iframe data
    setFormData((prev) => {
      const newData = {
        ...prev,
        address: locationData.address,
        ward: locationData.ward,
        district: locationData.district,
        city: locationData.city,
        iframe: locationData.iframe,
        location: {
          type: {
            type: "Point",
            coordinates: [locationData.longitude, locationData.latitude],
          },
        },
      };
      console.log("Updated form data:", newData);
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if user is logged in
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để đăng tin");
      return;
    }

    // Validate form before submission
    if (!validateForm()) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      // Start with current thumbnailUrl from formData or empty string
      let thumbnailUrl = formData.thumbnailUrl || "";
      let albumUrls: string[] = [];

      // Upload thumbnail if a new file is selected
      if (thumbnailFile) {
        try {
          const thumbnailResult = await uploadImage(thumbnailFile);
          if (thumbnailResult?.url) {
            thumbnailUrl = thumbnailResult.url;
          } else if (thumbnailResult?.imageUrl) {
            thumbnailUrl = thumbnailResult.imageUrl;
          } else if (thumbnailResult?.path) {
            thumbnailUrl = thumbnailResult.path;
          } else {
            toast.error("Không thể lấy đường dẫn ảnh đại diện");
            return;
          }
        } catch (error) {
          toast.error("Lỗi khi tải lên ảnh đại diện");
          return;
        }
      }

      // Upload album images if new files are selected
      const newAlbumFiles = albumFiles.filter(
        (file) => file instanceof File,
      ) as File[];
      const existingAlbumUrls = albumFiles.filter(
        (file) => typeof file === "string",
      ) as string[];

      if (newAlbumFiles.length > 0) {
        try {
          const albumResults = await uploadMultipleImages(newAlbumFiles);
          const newAlbumUrls = albumResults
            .map((result) => result.url || result.imageUrl || result.path)
            .filter((url) => url) as string[];
          albumUrls = [...existingAlbumUrls, ...newAlbumUrls];
        } catch (error) {
          toast.error("Lỗi khi tải lên album ảnh");
          return;
        }
      } else {
        albumUrls = existingAlbumUrls;
      }

      // Upload OG image if new file selected
      let ogImageFinalUrl = ogImageUrl;
      if (ogImageFile) {
        try {
          const ogResult = await uploadImage(ogImageFile);
          if (ogResult?.url) ogImageFinalUrl = ogResult.url;
          else if (ogResult?.imageUrl) ogImageFinalUrl = ogResult.imageUrl;
          else if (ogResult?.path) ogImageFinalUrl = ogResult.path;
        } catch {
          console.error("Upload OG image thất bại");
        }
      }

      // Build robots meta value
      const robotsMetaValue = [robotsIndex, robotsFollow]
        .filter((r, i) => {
          const defaults = ["index", "follow"];
          return r !== defaults[i];
        })
        .join(", ");

      // Prepare data for submission
      const dataToSubmit: IPropertyPostCreate = {
        ...formData,
        slug: formData.slug || generateSlug(formData.title || ""),
        title: formData.title || "",
        price: Number(formData.price) || 0,
        area: Number(formData.area) || 0,
        description: formData.description || "",
        propertyStatus: formData.propertyStatus || PropertyStatus.AVAILABLE,
        visibility: formData.visibility || PostVisibility.PUBLIC,
        thumbnailUrl,
        albumUrls,
        direction: (formData.direction as HouseDirection) || "",
        numberOfBedrooms: Number(formData.numberOfBedrooms) || 0,
        numberOfBathrooms: Number(formData.numberOfBathrooms) || 0,
        amenities: formData.amenities || [],
        address: formData.address || "",
        ward: formData.ward || "",
        district: formData.district || "",
        city: formData.city || "",
        iframe: formData.iframe,
        location: formData.location,
        numberOfFloors: formData.numberOfFloors
          ? Number(formData.numberOfFloors)
          : undefined,
        yearBuilt: formData.yearBuilt ? Number(formData.yearBuilt) : undefined,
        frontageWidth: formData.frontageWidth
          ? Number(formData.frontageWidth)
          : undefined,
        roadWidth: formData.roadWidth ? Number(formData.roadWidth) : undefined,
        transactionType: formData.transactionType,
        propertyType: (formData.propertyType as PropertyType) || undefined,
        legalStatus: (formData.legalStatus as LegalStatus) || undefined,
        projectName: formData.projectName || undefined,
        contactPhone: formData.contactPhone || undefined,
        contactName: formData.contactName || undefined,
        seo: {
          seoTitle: seoTitle.trim(),
          metaDescription: metaDescription.trim(),
          excerpt: excerpt.trim(),
          keywords: keywords.trim(),
          ogImage: ogImageFinalUrl,
          ogTitle: ogTitle.trim(),
          ogDescription: ogDescription.trim(),
          canonicalUrl: canonicalUrl.trim(),
          robotsMeta: robotsMetaValue,
        } as IPropertySEO,
        ...(isScheduled &&
          scheduleDate && {
            scheduledAt: new Date(
              `${scheduleDate}T${scheduleTime || "00:00"}`,
            ).toISOString(),
          }),
      } as IPropertyPostCreate;

      if (slug) {
        await updatePropertyPost(slug, dataToSubmit);
        toast.success("Cập nhật dự án thành công");
      } else {
        await createPropertyPost(dataToSubmit);
        toast.success("Tạo dự án mới thành công");
      }
      onSuccess?.();
    } catch (error: any) {
      console.error("Error submitting form:", error);
      toast.error(error.message || "Có lỗi xảy ra khi gửi form");
    }
  };

  // Handle thumbnail upload separately to update formData immediately
  const handleThumbnailSelected = (file: File | null) => {
    setThumbnailFile(file);
    // Clear the error if a file is selected
    if (file) {
      setErrors((prev) => ({ ...prev, thumbnailUrl: "" }));
    }
  };

  const handleAddAmenity = () => {
    if (newAmenity.trim()) {
      setFormData((prev) => ({
        ...prev,
        amenities: [...(prev.amenities || []), newAmenity.trim()],
      }));
      setNewAmenity("");
    }
  };

  const handleRemoveAmenity = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities?.filter((_, i) => i !== index),
    }));
  };

  const handleToggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const currentAmenities = prev.amenities || [];
      if (currentAmenities.includes(amenity)) {
        return {
          ...prev,
          amenities: currentAmenities.filter((a) => a !== amenity),
        };
      } else {
        return {
          ...prev,
          amenities: [...currentAmenities, amenity],
        };
      }
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Tiêu đề là bắt buộc";
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = "Giá phải lớn hơn 0";
    }

    if (!formData.area || formData.area <= 0) {
      newErrors.area = "Diện tích phải lớn hơn 0";
    }

    if (!formData.thumbnailUrl && !thumbnailFile) {
      newErrors.thumbnailUrl = "Hình ảnh đại diện là bắt buộc";
    }

    // Validate location fields
    if (!formData.address?.trim()) {
      newErrors.address = "Địa chỉ là bắt buộc";
    }
    if (!formData.ward?.trim()) {
      newErrors.ward = "Phường/Xã là bắt buộc";
    }
    if (!formData.district?.trim()) {
      newErrors.district = "Quận/Huyện là bắt buộc";
    }
    if (!formData.city?.trim()) {
      newErrors.city = "Tỉnh/Thành phố là bắt buộc";
    }

    // Validate numeric fields
    const numericFields = [
      "numberOfBedrooms",
      "numberOfBathrooms",
      "numberOfFloors",
      "yearBuilt",
      "frontageWidth",
      "roadWidth",
    ];
    numericFields.forEach((field) => {
      const value = formData[field as keyof typeof formData];
      if (value !== undefined && value !== null) {
        if (typeof value !== "number") {
          newErrors[field] = "Giá trị phải là số";
        } else if (value < 0) {
          newErrors[field] = "Giá trị không được nhỏ hơn 0";
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="relative">
      {/* 3-column grid layout: 3-6-3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24">
        {/* === COL 1 (3/12): Images + Details + Contact === */}
        <div className="lg:col-span-3 space-y-6">
          {/* Hình ảnh dự án */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Hình ảnh dự án
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Hình ảnh đại diện <span className="text-red-500">*</span>
                </label>
                <ImageUpload
                  imageUrl={formData.thumbnailUrl}
                  onImageSelected={handleThumbnailSelected}
                  aspectRatio={16 / 9}
                />
                {errors.thumbnailUrl && (
                  <p className="mt-1.5 text-sm text-red-500">
                    {errors.thumbnailUrl}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Album hình ảnh
                </label>
                <ImageUpload
                  multiple
                  imageUrl={formData.albumUrls}
                  onImagesSelected={setAlbumFiles}
                  maxCount={10}
                />
              </div>
            </div>
          </div>

          {/* Thông tin chi tiết */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Thông tin chi tiết
              </h2>
            </div>
            <div className="space-y-4">
              {/* Loại giao dịch */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Loại giao dịch
                </label>
                <div className="flex gap-2">
                  {Object.values(TransactionType).map((type) => (
                    <label
                      key={type}
                      className={`flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm ${
                        formData.transactionType === type
                          ? "border-brand bg-brand/5 text-brand font-medium"
                          : "border-neutral-200 hover:border-neutral-300 text-neutral-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="transactionType"
                        value={type}
                        checked={formData.transactionType === type}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>

              {/* Loại bất động sản */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Loại bất động sản
                </label>
                <select
                  name="propertyType"
                  value={formData.propertyType || ""}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400 bg-white"
                >
                  <option value="">Chọn loại</option>
                  {Object.values(PropertyType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grid 2 cột */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Hướng nhà
                  </label>
                  <select
                    name="direction"
                    value={formData.direction || ""}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400 bg-white"
                  >
                    <option value="">Chọn</option>
                    {Object.entries(HouseDirection).map(([, value]) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Số tầng
                  </label>
                  <input
                    type="number"
                    name="numberOfFloors"
                    value={formData.numberOfFloors || ""}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Phòng ngủ
                  </label>
                  <input
                    type="number"
                    name="numberOfBedrooms"
                    value={formData.numberOfBedrooms || ""}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Phòng tắm
                  </label>
                  <input
                    type="number"
                    name="numberOfBathrooms"
                    value={formData.numberOfBathrooms || ""}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Năm xây
                  </label>
                  <input
                    type="number"
                    name="yearBuilt"
                    value={formData.yearBuilt || ""}
                    onChange={handleInputChange}
                    min="1800"
                    max={new Date().getFullYear()}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="2020"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Mặt tiền (m)
                  </label>
                  <input
                    type="number"
                    name="frontageWidth"
                    value={formData.frontageWidth || ""}
                    onChange={handleInputChange}
                    min="0"
                    step="0.1"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Đường vào (m)
                  </label>
                  <input
                    type="number"
                    name="roadWidth"
                    value={formData.roadWidth || ""}
                    onChange={handleInputChange}
                    min="0"
                    step="0.1"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nội thất
                  </label>
                  <input
                    type="text"
                    name="interior"
                    value={formData.interior || ""}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                    placeholder="VD: Đầy đủ"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Thông tin liên hệ */}
        </div>

        {/* === COL 2 (6/12): Basic Info + Location === */}
        <div className="lg:col-span-6 space-y-6">
          {/* Thông tin cơ bản */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Thông tin cơ bản
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Tiêu đề <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-4 py-2.5 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${errors.title ? "border-red-400 bg-red-50" : "border-neutral-300 hover:border-neutral-400"}`}
                  placeholder="Nhập tiêu đề dự án"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Giá{" "}
                    {formData.transactionType === TransactionType.RENT
                      ? "(VNĐ/tháng)"
                      : "(VNĐ)"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className={`w-full px-4 py-2.5 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${errors.price ? "border-red-400 bg-red-50" : "border-neutral-300 hover:border-neutral-400"}`}
                    placeholder="0"
                  />
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-500">{errors.price}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Diện tích (m²) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="area"
                    value={formData.area}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className={`w-full px-4 py-2.5 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${errors.area ? "border-red-400 bg-red-50" : "border-neutral-300 hover:border-neutral-400"}`}
                    placeholder="0"
                  />
                  {errors.area && (
                    <p className="mt-1 text-sm text-red-500">{errors.area}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Mô tả <span className="text-red-500">*</span>
                </label>
                <SunEditer
                  postData={formData.description || ""}
                  setPostData={(value) =>
                    handleInputChange({
                      target: { name: "description", value },
                    } as React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
                    >)
                  }
                />
              </div>
            </div>
          </div>

          {/* Vị trí */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">Vị trí</h2>
            </div>
            <PropertyLocation
              initialValues={initialValues}
              onChange={handleLocationChange}
            />
          </div>

          {/* SEO */}
          <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">SEO</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  maxLength={70}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: Mua bán nhà đất TP.HCM giá rẻ | TintucBDS"
                />
                <p className="mt-1 text-xs text-neutral-400">
                  {seoTitle.length}/70 ký tự
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Mô tả ngắn
                </label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  maxLength={200}
                  rows={2}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: Nhà mặt tiền 4PN, diện tích 120m², view đẹp, gần trường học."
                />
                <p className="mt-1 text-xs text-neutral-400">
                  {excerpt.length}/200 ký tự
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Meta Description
                </label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  maxLength={160}
                  rows={2}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: Cập nhật tin tức và mua bán bất động sản TP.HCM mới nhất."
                />
                <p className="mt-1 text-xs text-neutral-400">
                  {metaDescription.length}/160 ký tự
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Keywords
                </label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: nhà đất, bất động sản, mua nhà tphcm"
                />
              </div>
              <hr className="border-neutral-200" />
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setOgImageFile(e.target.files[0]);
                      setOgImageUrl("");
                    }
                  }}
                  className="text-sm"
                />
                <p className="mt-1 text-xs text-neutral-400">
                  Khuyến nghị: 1200×630
                </p>
                {ogImageFile ? (
                  <img
                    src={URL.createObjectURL(ogImageFile)}
                    alt="OG preview"
                    className="mt-2 w-40 h-24 object-cover rounded-lg border"
                  />
                ) : ogImageUrl ? (
                  <img
                    src={ogImageUrl}
                    alt="OG preview"
                    className="mt-2 w-40 h-24 object-cover rounded-lg border"
                  />
                ) : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Title
                </label>
                <input
                  type="text"
                  value={ogTitle}
                  onChange={(e) => setOgTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="Tiêu đề khi share lên Facebook, Zalo..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Description
                </label>
                <textarea
                  value={ogDescription}
                  onChange={(e) => setOgDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="Mô tả ngắn hấp dẫn khi share link"
                />
              </div>
              <hr className="border-neutral-200" />
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Canonical URL
                </label>
                <input
                  type="url"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="https://tintucbds.vn/duong-dan-chinh"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Robots Meta
                </label>
                <div className="flex gap-5">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={robotsIndex === "index"}
                      onChange={(e) =>
                        setRobotsIndex(e.target.checked ? "index" : "noindex")
                      }
                      className="w-4 h-4 accent-brand"
                    />
                    <span className="text-sm text-neutral-700">Index</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={robotsFollow === "follow"}
                      onChange={(e) =>
                        setRobotsFollow(
                          e.target.checked ? "follow" : "nofollow",
                        )
                      }
                      className="w-4 h-4 accent-brand"
                    />
                    <span className="text-sm text-neutral-700">Follow</span>
                  </label>
                </div>
                <p className="mt-1.5 text-xs text-neutral-400">
                  Robots: {robotsIndex}, {robotsFollow}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* === COL 3 (3/12): Amenities + Status + Legal === */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tiện ích */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Tiện ích
              </h2>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-neutral-700 mb-3">
                Tiện ích có sẵn
              </label>
              {loadingAmenities ? (
                <div className="flex items-center justify-center py-6">
                  <div className="w-6 h-6 border-2 border-neutral-200 border-t-brand rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-2">
                  {availableAmenities.map((amenity) => (
                    <label
                      key={amenity._id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-50 cursor-pointer transition-colors group"
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities?.includes(amenity.name)}
                        onChange={() => handleToggleAmenity(amenity.name)}
                        className="w-4 h-4 rounded border-neutral-300 text-brand focus:ring-brand"
                      />
                      <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                        {amenity.name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Thêm tiện ích khác
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (e.preventDefault(), handleAddAmenity())
                  }
                  className="flex-1 px-3.5 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                  placeholder="Nhập tiện ích..."
                />
                <button
                  type="button"
                  onClick={handleAddAmenity}
                  className="px-4 py-2 bg-brand text-white rounded-lg text-sm font-medium hover:bg-brand/90 transition-colors shrink-0"
                >
                  Thêm
                </button>
              </div>
              {formData.amenities &&
                formData.amenities.filter(
                  (a) => !availableAmenities.some((x) => x.name === a),
                ).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.amenities
                      .filter(
                        (a) => !availableAmenities.some((x) => x.name === a),
                      )
                      .map((amenity, index) => {
                        const globalIndex =
                          formData.amenities!.indexOf(amenity);
                        return (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-brand/10 text-brand"
                          >
                            {amenity}
                            <button
                              type="button"
                              onClick={() => handleRemoveAmenity(globalIndex)}
                              className="hover:bg-brand/20 rounded-full p-0.5 transition-colors"
                            >
                              <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          </span>
                        );
                      })}
                  </div>
                )}
            </div>
          </div>

          {/* Trạng thái */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Trạng thái
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Trạng thái
                </label>
                <select
                  name="propertyStatus"
                  value={formData.propertyStatus}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400 bg-white"
                >
                  <option value={PropertyStatus.AVAILABLE}>Còn trống</option>
                  <option value={PropertyStatus.SOLD}>Đã bán</option>
                  <option value={PropertyStatus.RENTED}>Đã cho thuê</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Hiển thị
                </label>
                <select
                  name="visibility"
                  value={formData.visibility}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400 bg-white"
                >
                  <option value={PostVisibility.PUBLIC}>Công khai</option>
                  <option value={PostVisibility.PRIVATE}>Riêng tư</option>
                  <option value={PostVisibility.DRAFT}>Bản nháp</option>
                </select>
              </div>
            </div>
          </div>

          {/* Giấy tờ pháp lý */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Giấy tờ pháp lý
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Tình trạng giấy tờ
                </label>
                <select
                  name="legalStatus"
                  value={formData.legalStatus || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400 bg-white"
                >
                  <option value="">Chọn tình trạng giấy tờ</option>
                  {Object.values(LegalStatus).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Số giấy chứng nhận
                </label>
                <input
                  type="text"
                  name="certificateNumber"
                  value={formData.certificateNumber || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                  placeholder="VD: SH-123456"
                />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-brand"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Thông tin liên hệ
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Tên liên hệ
                </label>
                <input
                  type="text"
                  name="contactName"
                  value={formData.contactName || ""}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                  placeholder="VD: Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone || ""}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                  placeholder="VD: 0912 345 678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Tên dự án
                </label>
                <input
                  type="text"
                  name="projectName"
                  value={formData.projectName || ""}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-neutral-400"
                  placeholder="VD: Chung cư Dream House"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky submit bar */}
      <div className="fixed bottom-0 left-0 right-0 z-10 bg-white border-t border-neutral-200 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          {/* Scheduling toggle */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="w-4 h-4 accent-brand"
              />
              <span className="text-sm font-medium text-neutral-700">
                Hẹn giờ đăng
              </span>
            </label>
            {isScheduled && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="px-2 py-1 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="px-2 py-1 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-100 text-neutral-700 rounded-xl text-sm font-medium hover:bg-neutral-200 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              Xem trước
            </button>
            <button
              type="submit"
              disabled={loading}
              form="property-post-form"
              className="inline-flex items-center gap-2 px-8 py-3 bg-brand text-white rounded-xl font-semibold text-base hover:bg-brand/90 transition-all shadow-sm hover:shadow disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={slug ? "M5 13l4 4L19 7" : "M12 4v16m8-8H4"}
                    />
                  </svg>
                  <span>
                    {slug
                      ? "Cập nhật"
                      : isScheduled
                        ? "Hẹn giờ đăng"
                        : "Đăng tin"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-neutral-900">
                Xem trước bài đăng
              </h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5 text-neutral-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Google SERP Preview */}
              <div>
                <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">
                  Kết quả tìm kiếm Google
                </h4>
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
                  <p className="text-green-700 text-sm truncate">
                    {canonicalUrl ||
                      (formData.city
                        ? `https://tintucbds.vn/${formData.city.toLowerCase().replace(/\s+/g, "-")}`
                        : "https://tintucbds.vn/")}
                  </p>
                  <h2 className="text-xl text-[#1a0dab] hover:underline cursor-pointer font-normal mt-0.5">
                    {seoTitle || formData.title || "Tiêu đề bài viết"}
                  </h2>
                  <p className="text-[#006621] text-sm mt-1 leading-snug">
                    {metaDescription ||
                      excerpt ||
                      formData.description
                        ?.replace(/<[^>]+>/g, "")
                        .substring(0, 160) ||
                      "Mô tả SEO sẽ hiển thị ở đây..."}
                  </p>
                </div>
              </div>

              {/* Social Share Preview */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">
                    Facebook / Zalo
                  </h4>
                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    {(
                      ogImageFile
                        ? URL.createObjectURL(ogImageFile)
                        : ogImageUrl || formData.thumbnailUrl
                    ) ? (
                      <img
                        src={
                          ogImageFile
                            ? URL.createObjectURL(ogImageFile)
                            : ogImageUrl
                              ? ogImageUrl
                              : `${process.env.NEXT_PUBLIC_API_URL}${formData.thumbnailUrl || ""}`
                        }
                        alt="OG preview"
                        className="w-full h-36 object-cover"
                      />
                    ) : (
                      <div className="w-full h-36 bg-neutral-100 flex items-center justify-center">
                        <span className="text-neutral-400 text-sm">
                          Chưa có ảnh OG
                        </span>
                      </div>
                    )}
                    <div className="p-3">
                      <p className="text-xs text-neutral-500 uppercase font-bold">
                        {ogTitle || formData.title || "tintucbds.vn"}
                      </p>
                      <p className="text-sm font-medium text-neutral-900 mt-0.5 line-clamp-2">
                        {ogDescription ||
                          metaDescription ||
                          excerpt ||
                          "Mô tả chia sẻ..."}
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">
                    Card chia sẻ
                  </h4>
                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="p-3 border-b border-neutral-100">
                      <p className="text-xs text-neutral-500 uppercase font-bold">
                        tintucbds.vn
                      </p>
                      <p className="text-sm font-medium text-neutral-900 mt-0.5 line-clamp-2">
                        {ogTitle || formData.title || "Tiêu đề chia sẻ"}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                        {ogDescription || metaDescription || "Mô tả ngắn..."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Post preview */}
              <div>
                <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">
                  Xem trước bài đăng
                </h4>
                <div className="border border-neutral-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    {formData.thumbnailUrl ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}${formData.thumbnailUrl}`}
                        alt="thumb"
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : thumbnailFile ? (
                      <img
                        src={URL.createObjectURL(thumbnailFile)}
                        alt="thumb"
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-neutral-100" />
                    )}
                    <div>
                      <h1 className="text-2xl font-bold text-neutral-900">
                        {formData.title || "Tiêu đề bài viết"}
                      </h1>
                      <p className="text-sm text-neutral-500 mt-1">
                        {formData.address
                          ? `${formData.address}${formData.ward ? `, ${formData.ward}` : ""}${formData.district ? `, ${formData.district}` : ""}${formData.city ? `, ${formData.city}` : ""}`
                          : "Chưa có địa chỉ"}
                        {formData.price
                          ? ` • ${formData.price.toLocaleString("vi-VN")}${formData.priceUnit || " VND"}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.amenities?.map((a, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-brand/10 text-brand text-xs rounded-full"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                  <div
                    className="text-neutral-700 text-sm leading-relaxed line-clamp-4"
                    dangerouslySetInnerHTML={{
                      __html: formData.description || "",
                    }}
                  />
                  {isScheduled && scheduleDate && (
                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>
                        Đăng lúc:{" "}
                        {new Date(
                          `${scheduleDate}T${scheduleTime || "00:00"}`,
                        ).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden form wraps everything for the external submit button */}
      <form
        id="property-post-form"
        onSubmit={handleSubmit}
        className="hidden"
      />
    </div>
  );
};

export default PropertyPostForm;
