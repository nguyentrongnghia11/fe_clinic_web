import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ProfileTransactionsPage from "@/modules/client/users/components/ProfileTransactions";

export default function TransactionsApp() {
  return (
    <ClientLayout>
      <div className="container mx-auto py-8">
        <ProfileTransactionsPage />
      </div>
    </ClientLayout>
  );
}
