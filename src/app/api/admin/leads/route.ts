import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getAllLeads,
  getAnalyticsSummary,
  getSeatStatus,
  updatePaymentStatus,
} from "@/lib/store";
import type { LeadScoreTag, PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const SCORE_ORDER: Record<LeadScoreTag, number> = {
  "Hot lead": 0,
  "Warm lead": 1,
  "Entertainment-only": 2,
};

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [leads, seatStatus, analytics] = await Promise.all([
    getAllLeads(),
    getSeatStatus(),
    getAnalyticsSummary(),
  ]);

  const sorted = [...leads].sort((a, b) => {
    const scoreDiff = SCORE_ORDER[a.leadScore] - SCORE_ORDER[b.leadScore];
    if (scoreDiff !== 0) return scoreDiff;
    return b.updatedAt - a.updatedAt;
  });

  return NextResponse.json({ leads: sorted, seatStatus, analytics });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const leadId = String(body.leadId || "");
    const status = body.paymentStatus as PaymentStatus;
    if (!leadId || !["verified", "rejected", "pending_verification", "none"].includes(status)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const updated = await updatePaymentStatus(leadId, status);
    if (!updated) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    const seatStatus = await getSeatStatus();
    return NextResponse.json({ lead: updated, seatStatus });
  } catch {
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}
