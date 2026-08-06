import type { ReactNode } from "react";

export interface CompanyValue {
  icon: ReactNode;
  label: string;
  desc: string;
}

export interface Position {
  id: string;
  badge?: string;
  icon: ReactNode;
  title: string;
  quantity: string;
  salary: string;
  location: string;
  type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  details?: PositionDetailItem[];
}

export interface PositionDetailItem {
  id: string;
  title: string;
  content?: string;
  items?: string[];
}

export interface FormState {
  fullName: string;
  phone: string;
  email: string;
  position: string;
  message: string;
}