import { redirect } from "next/navigation";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BookingSuccessRedirectPage({ searchParams }: PageProps) {
  const sParams = await searchParams;
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(sParams)) {
    if (typeof value === "string") {
      search.set(key, value);
    }
  }

  const query = search.toString();
  redirect(query ? `/thanh-toan/ket-qua?${query}` : `/thanh-toan/ket-qua`);
}
