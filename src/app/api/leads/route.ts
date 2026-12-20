import { NextRequest, NextResponse } from "next/server";
import { normalizePhone, validBdPhone } from "@/lib/funnel-data";
import { getSeatStatus, upsertLead } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const normalizedPhone = body.phone !== undefined ? normalizePhone(String(body.phone)) : undefined;
    if (normalizedPhone !== undefined && normalizedPhone !== "" && !validBdPhone(normalizedPhone)) {
      return NextResponse.json(
        { error: "সঠিক WhatsApp নম্বর দাও (কমপক্ষে ১০ ডিজিট, যেমন: 01XXXXXXXXX)।" },
        { status: 400 }
      );
    }

    const result = await upsertLead({
      id: body.id,
      topicId: body.topicId,
      scammerType: body.scammerType,
      answers: body.answers,
      income: body.income,
      name: body.name,
      phone: normalizedPhone,
      currentScreen: body.currentScreen,
      method: body.method,
    });

    if (result.duplicatePhoneError) {
      return NextResponse.json(
        { error: result.duplicatePhoneError, lead: result.lead },
        { status: 409 }
      );
    }

    const seatStatus = await getSeatStatus();
    return NextResponse.json({ lead: result.lead, seatStatus });
  } catch (err) {
    console.error("POST /api/leads error:", err);
    return NextResponse.json({ error: "লিড সেভ করা যায়নি" }, { status: 500 });
  }
}
