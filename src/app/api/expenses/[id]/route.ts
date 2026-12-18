import { NextResponse } from "next/server";
import type { CategoryValue, CheckpointValue } from "@/lib/constants";
import {
  deleteExpense,
  getExpenseById,
  updateExpense,
} from "@/lib/repository";
import { getSessionUserId } from "@/lib/session";
import { updateExpenseSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const expense = await getExpenseById(id);
    if (!expense) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ expense });
  } catch (error) {
    console.error("GET /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail pengeluaran" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const sessionUserId = await getSessionUserId();
    if (!sessionUserId) {
      return NextResponse.json(
        { error: "Silakan pilih profil keluarga terlebih dahulu" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const existing = await getExpenseById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing.userId !== sessionUserId) {
      return NextResponse.json(
        { error: "Kamu hanya bisa mengubah pengeluaran milik keluargamu sendiri" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = updateExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data perubahan tidak valid",
          issues: parsed.error.issues,
        },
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

    return NextResponse.json({ expense: updated });
  } catch (error) {
    console.error("PATCH /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pengeluaran" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const sessionUserId = await getSessionUserId();
    if (!sessionUserId) {
      return NextResponse.json(
        { error: "Silakan pilih profil keluarga terlebih dahulu" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const existing = await getExpenseById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing.userId !== sessionUserId) {
      return NextResponse.json(
        { error: "Kamu hanya bisa menghapus pengeluaran milik keluargamu sendiri" },
        { status: 403 }
      );
    }

    const deleted = await deleteExpense(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Gagal menghapus pengeluaran" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("DELETE /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus pengeluaran" },
      { status: 500 }
    );
  }
}
