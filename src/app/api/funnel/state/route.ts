import { NextRequest, NextResponse } from "next/server";
import { getConfig, getLeadById, getSeatStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const leadId = req.nextUrl.searchParams.get("lead_uuid");
    const [config, seatStatus, lead] = await Promise.all([
      getConfig(),
      getSeatStatus(),
      leadId ? getLeadById(leadId) : Promise.resolve(null),
    ]);

    return NextResponse.json({
      config: {
        sessionTitle: config.sessionTitle,
        sessionDate: config.sessionDate,
        sessionTime: config.sessionTime,
        recordingPolicy: config.recordingPolicy,
        chiefArchitectName: config.chiefArchitectName,
        chiefArchitectTitle: config.chiefArchitectTitle,
        bootcampInfo: config.bootcampInfo,
        bkashNumber: config.bkashNumber,
        nagadNumber: config.nagadNumber,
        whatsappGroupLink: config.whatsappGroupLink,
        supportWhatsapp: config.supportWhatsapp,
        refundRule: config.refundRule,
      },
      seatStatus,
      lead,
    });
  } catch (err) {
    console.error("GET /api/funnel/state error:", err);
    return NextResponse.json({ error: "Failed to load funnel state" }, { status: 500 });
  }
}
