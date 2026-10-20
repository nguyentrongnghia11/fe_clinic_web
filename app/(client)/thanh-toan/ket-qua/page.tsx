import { Suspense } from "react";
import { redirect } from "next/navigation";
import PaymentResultClient from "./PaymentResultClient";
import { syncPaymentAction } from "@/modules/client/booking/actions/booking.actions";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PaymentResultPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const cancelled = String(params.cancel || "").toLowerCase() === "true";
  const status = String(params.status || "").toUpperCase();

  if (cancelled || status === "CANCELLED" || status === "CANCELED") {
    const orderCode = typeof params.orderCode === "string" ? params.orderCode : undefined;
    const appointmentId = typeof params.appointmentId === "string" ? params.appointmentId : undefined;
    if (orderCode || appointmentId) {
      await syncPaymentAction({ orderCode, appointmentId });
    }
    redirect("/");
  }

  return (
    <Suspense fallback={null}>
      <PaymentResultClient />
    </Suspense>
  );
}
