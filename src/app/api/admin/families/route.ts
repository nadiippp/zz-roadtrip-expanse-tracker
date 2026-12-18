import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createFamilyUser } from "@/lib/repository";

const createFamilySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama keluarga minimal 2 karakter")
    .max(60, "Nama keluarga maksimal 60 karakter"),
  initials: z
    .string()
    .trim()
    .min(1, "Inisial wajib diisi")
    .max(2, "Inisial maksimal 2 huruf"),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Warna aksen harus format hex seperti #1D3557"),
});

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createFamilySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data keluarga tidak valid" },
        { status: 400 }
      );
    }

    const family = await createFamilyUser(parsed.data);
    return NextResponse.json({ family }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("sudah terdaftar")
        ? error.message
        : "Gagal menambahkan keluarga baru (pastikan nama belum digunakan)";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
