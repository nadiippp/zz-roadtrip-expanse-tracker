import { NextResponse } from "next/server";
import type { CategoryValue, CheckpointValue } from "@/lib/constants";
import {
  createExpense,
  getUserById,
  isDemoMode,
  listExpenses,
} from "@/lib/repository";
import { getSessionUserId } from "@/lib/session";
import { createExpenseSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const sessionUserId = await getSessionUserId();
    if (!sessionUserId) {
      return NextResponse.json(
        { error: "Silakan pilih profil keluarga terlebih dahulu" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const category = (searchParams.get("category") || undefined) as
      | CategoryValue
      | undefined;
    const checkpoint = (searchParams.get("checkpoint") || undefined) as
      | CheckpointValue
      | undefined;
    const search = searchParams.get("search")?.trim() || undefined;
    const dateFrom = searchParams.get("dateFrom") || undefined;
    const dateTo = searchParams.get("dateTo") || undefined;

    const expenses = await listExpenses({
      userId: sessionUserId,
      category,
      checkpoint,
      search,
      dateFrom,
      dateTo,
    });

    return NextResponse.json({
      expenses,
      demoMode: isDemoMode(),
    });
  } catch (error) {
    console.error("GET /api/expenses error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengeluaran" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const sessionUserId = await getSessionUserId();
    if (!sessionUserId) {
      return NextResponse.json(
        { error: "Sesi keluarga belum aktif. Silakan pilih profil terlebih dahulu." },
        { status: 401 }
      );
    }

    const user = await getUserById(sessionUserId);
    if (!user) {
      return NextResponse.json(
        { error: "Profil keluarga tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = createExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data pengeluaran tidak valid",
          issues: parsed.error.issues,
        },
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
    console.error("POST /api/expenses error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengeluaran" },
      { status: 500 }
    );
  }
}
