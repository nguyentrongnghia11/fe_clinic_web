"use client";

import React, { use } from "react";
import PatientTelehealthRoom from "@/modules/client/telehealth/components/PatientTelehealthRoom";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TelehealthConsultationPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const appointmentId = resolvedParams.id;

  return (
    <PatientTelehealthRoom
      appointmentId={appointmentId}
    />
  );
}
