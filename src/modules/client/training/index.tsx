"use client";

import { TrainingHeroSection } from "./components/TrainingHeroSection";
import { TrainingModulesSection } from "./components/TrainingModulesSection";
import { TrainingArticlesSection } from "./components/TrainingArticlesSection";
import { TrainingCtaSection } from "./components/TrainingCtaSection";

export const TrainingClient = () => {
  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-800">
      <TrainingHeroSection />
      <TrainingModulesSection />
      <TrainingArticlesSection />
      <TrainingCtaSection />
    </div>
  );
};

export default TrainingClient;
