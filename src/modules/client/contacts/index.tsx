"use client";

import { ContactFormSection } from "./components/ContactFormSection";
import { BranchDirectorySection } from "./components/BranchDirectorySection";

export const ContactClient = () => {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <ContactFormSection />
      <BranchDirectorySection />
    </main>
  );
};

export default ContactClient;
