"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { getBranchSlug } from "@/common/utils/slug";

import HeroSection from "./components/HeroSection";
import ClinicalRecommendationsSection from "./components/ClinicalRecommendationsSection";
import SpecialtyPackagesSection from "./components/SpecialtyPackagesSection";
import ExploreHealthPackagesSection from "./components/ExploreHealthPackagesSection";
import FeaturedDoctorsSection from "./components/FeaturedDoctorsSection";
import FacilitiesSection from "./components/FacilitiesSection";
import StatsSection from "./components/StatsSection";
import MedicalNewsSection from "./components/MedicalNewsSection";

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const { data: homepage, isLoading: loadingHomepage } = useHomepageQuery("");

  useEffect(() => {
    if (!selectedBranchId && homepage?.selectedBranch?.id) {
      setSelectedBranchId(homepage.selectedBranch.id);
    }
  }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    const currentBranchId = selectedBranchId || homepage?.selectedBranch?.id;
    if (currentBranchId) {
      const branch = (homepage?.branches ?? []).find((b) => b.id === currentBranchId);
      const branchSlug = branch ? getBranchSlug(branch) : currentBranchId;
      params.set("branch", branchSlug);
    }
    setDoctorSearch(searchQuery.trim());
    router.push(`/bac-si?${params.toString()}`);
  };

  return (
    <div className="bg-background text-on-background font-body-md overflow-x-hidden">
      <div className="bg-gradient-to-b from-white via-slate-50/40 to-white">
        {/* Hero Section */}
        <HeroSection
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleSearchSubmit={handleSearchSubmit}
          selectedBranchId={selectedBranchId}
          setSelectedBranchId={setSelectedBranchId}
          homepage={homepage}
          loadingHomepage={loadingHomepage}
        />
      </div>

      {/* Khối 1: Gợi ý cho bạn & Nhắc lịch khám */}
      <ClinicalRecommendationsSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
      />

      {/* Khối 2: Gói khám theo chuyên khoa */}
      <SpecialtyPackagesSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
      />

      {/* Khối 3: Gói khám nổi bật (Tích hợp Tabs: "Tổng quát" | "Xem gần đây") */}
      <ExploreHealthPackagesSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
        selectedBranchId={selectedBranchId}
      />

      {/* Khối 4: Đội ngũ Bác sĩ tiêu biểu */}
      <FeaturedDoctorsSection
        homepage={homepage}
        selectedBranchId={selectedBranchId}
      />

      {/* Các khối thông tin cơ sở, thống kê & tin tức y khoa */}
      <FacilitiesSection homepage={homepage} />
      <StatsSection homepage={homepage} />
      <MedicalNewsSection />
    </div>
  );
}
