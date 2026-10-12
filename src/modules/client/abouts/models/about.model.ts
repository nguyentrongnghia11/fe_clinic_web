import type { LucideIcon } from "lucide-react";

export interface AboutStat {
  value: string;
  label: string;
  icon?: LucideIcon;
}

export interface AboutValue {
  icon: LucideIcon;
  title: string;
  description: string;
}
