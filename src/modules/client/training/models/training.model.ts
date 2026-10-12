import type React from "react";

export interface TrainingModule {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

export interface TrainingStat {
  value: string;
  label: string;
}
