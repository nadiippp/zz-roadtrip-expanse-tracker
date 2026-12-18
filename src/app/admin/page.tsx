import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  isDemoMode,
  listExpenses,
  listTrafficStatuses,
  listUsers,
} from "@/lib/repository";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { AdminLoginClient } from "@/components/AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLoginClient />;
  }

  const [families, expenses, traffic] = await Promise.all([
    listUsers(),
    listExpenses({}),
    listTrafficStatuses(),
  ]);

  return (
    <AdminDashboardClient
      initialFamilies={families}
      initialExpenses={expenses}
      initialTraffic={traffic}
      demoMode={isDemoMode()}
    />
  );
}
