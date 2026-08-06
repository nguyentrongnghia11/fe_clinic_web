"use client";

import React from "react";
import { PropertyEditPage } from "@/modules/admin/property/components/PropertyEditPage";

export default function EditPropertyPage({
  params,
}: {
  params: { slug: string };
}) {
  return <PropertyEditPage slug={params.slug} />;
}
