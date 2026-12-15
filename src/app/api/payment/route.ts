import { NextRequest, NextResponse } from "next/server";
import { getSeatStatus, submitPaymentForLead } from "@/lib/store";
import type { PaymentMethod } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const leadId = String(body.leadId || "");
    const method: PaymentMethod = body.method === "Nagad" ? "Nagad" : "bKash";
    const trxId = String(body.trxId || "");

    const result = await submitPaymentForLead(leadId, method, trxId);
    if (result.error || !result.lead) {
      return NextResponse.json(
        { error: result.error || "পেমেন্ট সাবমিট করা যায়নি" },
        { status: 400 }
      );
    }

    const seatStatus = await getSeatStatus();
    return NextResponse.json({ lead: result.lead, seatStatus });
  } catch (err) {
    console.error("POST /api/payment error:", err);
    return NextResponse.json({ error: "পেমেন্ট প্রসেস করা যায়নি" }, { status: 500 });
  }
}
