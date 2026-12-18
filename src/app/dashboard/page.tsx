import { redirect } from "next/navigation";
import {
  getAnalytics,
  getUserById,
  listExpenses,
  listUsers,
} from "@/lib/repository";
import { getSessionUserId } from "@/lib/session";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sessionUserId = await getSessionUserId();
  if (!sessionUserId) {
    redirect("/");
  }

  const activeUser = await getUserById(sessionUserId);
  if (!activeUser) {
    redirect("/");
  }

  const [rawFamilies, rawAnalytics, initialExpenses] = await Promise.all([
    listUsers(),
    getAnalytics({ userId: activeUser.id, range: "7d" }),
    listExpenses({ userId: activeUser.id }),
  ]);

  const families = rawFamilies.map(
    ({ id, name, slug, initials, accentColor }) => ({
      id,
      name,
      slug,
      initials,
      accentColor,
    })
  );

  const initialAnalytics = {
    ...rawAnalytics,
    familyComparison: [],
  };

  return (
    <DashboardClient
      initialUser={activeUser}
      initialFamilies={families}
      initialAnalytics={initialAnalytics}
      initialExpenses={initialExpenses}
    />
  );
}
