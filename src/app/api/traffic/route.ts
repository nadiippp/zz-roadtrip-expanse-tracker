import { NextResponse } from "next/server";
import type { TrafficConditionValue } from "@/lib/constants";
import {
  isDemoMode,
  listTrafficStatuses,
  updateTrafficStatus,
} from "@/lib/repository";
import { updateTrafficSchema } from "@/lib/validation";

export async function GET() {
  try {
    const statuses = await listTrafficStatuses();
    return NextResponse.json({
      statuses,
      demoMode: isDemoMode(),
    });
  } catch (error) {
    console.error("GET /api/traffic error:", error);
    return NextResponse.json(
      { error: "Gagal memuat status arus lalu lintas" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = updateTrafficSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Data pembaruan lalu lintas tidak valid",
        },
        { status: 400 }
      );
    }

    const updated = await updateTrafficStatus({
      id: parsed.data.id,
      condition: parsed.data.condition as TrafficConditionValue,
      note: parsed.data.note,
      reportedBy: parsed.data.reportedBy,
    });

    return NextResponse.json({ status: updated });
  } catch (error) {
    console.error("POST /api/traffic error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status arus lalu lintas" },
      { status: 500 }
    );
  }
}
