"use client";

import { HeroSection } from "./components/HeroSection";
import { StatsSection } from "./components/StatsSection";
import { CompanySection } from "./components/CompanySection";
import { PurposeSection } from "./components/PurposeSection";
import { ContactSection } from "./components/ContactSection";

export const AboutClient = () => {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <StatsSection />
      <CompanySection />
      <PurposeSection />
      <ContactSection />
    </main>
  );
};

export default AboutClient;
