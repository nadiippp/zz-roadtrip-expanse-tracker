import { NextResponse } from "next/server";
import { getUserById } from "@/lib/repository";
import { setSessionCookie } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
        { status: 400 }
      );
    }

    const user = await getUserById(parsed.data.userId);
    if (!user) {
      return NextResponse.json(
        { error: "Profil keluarga tidak ditemukan" },
        { status: 404 }
      );
    }

    await setSessionCookie(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { error: "Gagal masuk ke profil keluarga" },
      { status: 500 }
    );
  }
}
