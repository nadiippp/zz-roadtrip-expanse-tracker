import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { CategoryValue, CheckpointValue } from "@/lib/constants";
import { createExpense, getUserById, resetExpenses } from "@/lib/repository";
import { createExpenseSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    if (!userId) {
      return NextResponse.json(
        { error: "Pilih keluarga pemilik pengeluaran" },
        { status: 400 }
      );
    }

    const user = await getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { error: "Keluarga tidak ditemukan" },
        { status: 404 }
      );
    }

    const parsed = createExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pengeluaran tidak valid" },
        { status: 400 }
      );
    }

    const expense = await createExpense({
      userId: user.id,
      amount: parsed.data.amount,
      category: parsed.data.category as CategoryValue,
      description: parsed.data.description,
      date: new Date(parsed.data.date),
      checkpoint: (parsed.data.checkpoint as CheckpointValue | null) ?? null,
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/expenses error:", error);
    return NextResponse.json(
      { error: "Gagal menambah pengeluaran" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId")?.trim() || undefined;
    const deletedCount = await resetExpenses(userId);
    return NextResponse.json({ ok: true, deletedCount });
  } catch (error) {
    console.error("DELETE /api/admin/expenses error:", error);
    return NextResponse.json(
      { error: "Gagal mengosongkan pengeluaran" },
      { status: 500 }
    );
  }
}
