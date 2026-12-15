import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getConfig, getSeatStatus, updateConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const config = await getConfig();
  return NextResponse.json({ config });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const config = await updateConfig({
      sessionTitle: body.sessionTitle,
      sessionDate: body.sessionDate,
      sessionTime: body.sessionTime,
      recordingPolicy: body.recordingPolicy,
      chiefArchitectName: body.chiefArchitectName,
      chiefArchitectTitle: body.chiefArchitectTitle,
      bootcampInfo: body.bootcampInfo,
      bkashNumber: body.bkashNumber,
      nagadNumber: body.nagadNumber,
      whatsappGroupLink: body.whatsappGroupLink,
      supportWhatsapp: body.supportWhatsapp,
      refundRule: body.refundRule,
      totalSeats: body.totalSeats !== undefined ? Number(body.totalSeats) : undefined,
      baseEnrolledOffset:
        body.baseEnrolledOffset !== undefined ? Number(body.baseEnrolledOffset) : undefined,
    });
    const seatStatus = await getSeatStatus();
    return NextResponse.json({ config, seatStatus });
  } catch {
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
