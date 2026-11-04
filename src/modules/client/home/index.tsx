"use client";

import { useEffect } from "react";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";

import HeroSection from "./components/HeroSection";
import ClinicalRecommendationsSection from "./components/ClinicalRecommendationsSection";
import SpecialtyPackagesSection from "./components/SpecialtyPackagesSection";
import ExploreHealthPackagesSection from "./components/ExploreHealthPackagesSection";
import FeaturedDoctorsSection from "./components/FeaturedDoctorsSection";
import FacilitiesSection from "./components/FacilitiesSection";
import StatsSection from "./components/StatsSection";
import MedicalNewsSection from "./components/MedicalNewsSection";

export default function Home() {
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const { data: homepage, isLoading: loadingHomepage } = useHomepageQuery("");

  useEffect(() => {
    if (!selectedBranchId && homepage?.selectedBranch?.id) {
      setSelectedBranchId(homepage.selectedBranch.id);
    }
  }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  return (
    <div className="bg-background text-on-background font-body-md overflow-x-hidden">
      <div className="bg-gradient-to-b from-white via-slate-50/40 to-white">
        {/* Hero Section */}
        <HeroSection
          selectedBranchId={selectedBranchId}
          homepage={homepage}
        />
      </div>

      {/* Khối 1: Gợi ý cho bạn & Nhắc lịch khám */}
      <ClinicalRecommendationsSection />

      {/* Khối 2: Gói khám theo chuyên khoa */}
      <SpecialtyPackagesSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
      />

      {/* Khối 3: Gói khám nổi bật (Tích hợp Tabs: "Tổng quát" | "Xem gần đây") */}
      <ExploreHealthPackagesSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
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
