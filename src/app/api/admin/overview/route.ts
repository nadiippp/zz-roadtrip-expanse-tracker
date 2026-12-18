import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  isDemoMode,
  listExpenses,
  listTrafficStatuses,
  listUsers,
} from "@/lib/repository";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  try {
    const [families, expenses, traffic] = await Promise.all([
      listUsers(),
      listExpenses({}),
      listTrafficStatuses(),
    ]);

    return NextResponse.json({
      families,
      expenses,
      traffic,
      demoMode: isDemoMode(),
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data admin" },
      { status: 500 }
    );
  }
}
