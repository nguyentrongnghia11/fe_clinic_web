import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import HealthSurveyWizard from "@/modules/client/home/components/HealthSurveyWizard";

export default function HealthSurveyPage() {
  return (
    <ClientLayout>
      <main className="min-h-screen bg-white px-4 py-4 sm:px-6 sm:py-6">
        <HealthSurveyWizard />
      </main>
    </ClientLayout>
  );
}
