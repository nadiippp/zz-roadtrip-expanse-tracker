import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { CategoryValue, CheckpointValue } from "@/lib/constants";
import { deleteExpense, updateExpense } from "@/lib/repository";
import { updateExpenseSchema } from "@/lib/validation";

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
    const parsed = updateExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data perubahan tidak valid" },
        { status: 400 }
      );
    }

    const updated = await updateExpense(id, {
      ...(parsed.data.amount !== undefined ? { amount: parsed.data.amount } : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category as CategoryValue }
        : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.date !== undefined
        ? { date: new Date(parsed.data.date) }
        : {}),
      ...(parsed.data.checkpoint !== undefined
        ? { checkpoint: parsed.data.checkpoint as CheckpointValue | null }
        : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ expense: updated });
  } catch (error) {
    console.error("PATCH /api/admin/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah pengeluaran" },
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
  const deleted = await deleteExpense(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Pengeluaran tidak ditemukan" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, id });
}
