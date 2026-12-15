import { NextRequest, NextResponse } from "next/server";
import { logAnalyticsEvent } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const event = String(body.event || "").slice(0, 64);
    if (!event) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await logAnalyticsEvent(
      event,
      body.leadId ? String(body.leadId) : undefined,
      body.screen ? String(body.screen) : undefined,
      body.meta && typeof body.meta === "object" ? body.meta : undefined
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
