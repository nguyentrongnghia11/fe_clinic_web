import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import HealthSurveyWizard from "@/modules/client/home/components/HealthSurveyWizard";

export default function HealthSurveyPage() {
  return (
    <ClientLayout>
      <main className="min-h-screen bg-slate-50/70 px-4 py-8 sm:px-6 sm:py-12">
        <HealthSurveyWizard />
      </main>
    </ClientLayout>
  );
}
