import { NextResponse } from "next/server";
import type { AnalyticsRange } from "@/lib/constants";
import { getAnalytics } from "@/lib/repository";
import { getSessionUserId } from "@/lib/session";
import { analyticsRangeSchema } from "@/lib/validation";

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
    const rawRange = searchParams.get("range") ?? "7d";
    const parsedRange = analyticsRangeSchema.safeParse(rawRange);

    if (!parsedRange.success) {
      return NextResponse.json(
        { error: "Parameter range harus salah satu dari: 1d, 3d, 7d, 1m" },
        { status: 400 }
      );
    }

    const data = await getAnalytics({
      userId: sessionUserId,
      range: parsedRange.data as AnalyticsRange,
    });

    return NextResponse.json({
      ...data,
      familyComparison: [],
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json(
      { error: "Gagal memuat analitik pengeluaran" },
      { status: 500 }
    );
  }
}
