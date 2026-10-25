import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BookingRedirectPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sParams = await searchParams;

  const search = new URLSearchParams();
  if (id) {
    // Neu ID co format UUID hoac ma phieu hen, gan vao ca appointmentId hoac bookingOrderId
    search.set("appointmentId", id);
  }

  // Chuyen tiep cac query params khac neu co
  for (const [key, value] of Object.entries(sParams)) {
    if (typeof value === "string" && key !== "appointmentId") {
      search.set(key, value);
    }
  }

  redirect(`/thanh-toan/ket-qua?${search.toString()}`);
}
