import { redirect } from "next/navigation";
import {
  getUserById,
  isDemoMode,
  listTrafficStatuses,
  listUsers,
} from "@/lib/repository";
import { getSessionUserId } from "@/lib/session";
import { FamilyLoginClient } from "@/components/FamilyLoginClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessionUserId = await getSessionUserId();
  if (sessionUserId) {
    const existing = await getUserById(sessionUserId);
    if (existing) {
      redirect("/dashboard");
    }
  }

  const [rawUsers, trafficStatuses] = await Promise.all([
    listUsers(),
    listTrafficStatuses(),
  ]);
  const demoMode = isDemoMode();

  // Do not expose family spending totals before profile login
  const users = rawUsers.map(({ id, name, slug, initials, accentColor }) => ({
    id,
    name,
    slug,
    initials,
    accentColor,
  }));

  return (
    <FamilyLoginClient
      initialUsers={users}
      initialTraffic={trafficStatuses}
      demoMode={demoMode}
    />
  );
}
