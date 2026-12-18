import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteFamilyUser, updateFamilyUser } from "@/lib/repository";

const updateFamilySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama keluarga minimal 2 karakter")
    .max(60, "Nama keluarga maksimal 60 karakter")
    .optional(),
  initials: z
    .string()
    .trim()
    .min(1, "Inisial minimal 1 huruf")
    .max(2, "Inisial maksimal 2 huruf")
    .optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Format warna harus hex seperti #1D3557")
    .optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateFamilySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await updateFamilyUser(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Keluarga tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ family: updated });
  } catch (error) {
    console.error("PATCH /api/admin/families/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah data keluarga" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteFamilyUser(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Keluarga tidak ditemukan atau gagal dihapus" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
