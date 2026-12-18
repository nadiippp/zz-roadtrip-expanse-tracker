import { NextResponse } from "next/server";
import { isDemoMode, listUsers } from "@/lib/repository";

export async function GET() {
  try {
    const rawUsers = await listUsers();
    const users = rawUsers.map(({ id, name, slug, initials, accentColor }) => ({
      id,
      name,
      slug,
      initials,
      accentColor,
    }));
    return NextResponse.json({
      users,
      demoMode: isDemoMode(),
    });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar profil keluarga" },
      { status: 500 }
    );
  }
}
