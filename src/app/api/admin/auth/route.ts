import { NextRequest, NextResponse } from "next/server";
import {
  getAdminCookieConfig,
  getAdminLogoutCookieConfig,
  isAdminAuthenticated,
  verifyPassword,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = String(body.password || "");
    if (!verifyPassword(password)) {
      return NextResponse.json({ error: "ভুল পাসওয়ার্ড" }, { status: 401 });
    }
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(getAdminCookieConfig());
    return res;
  } catch {
    return NextResponse.json({ error: "লগইন ব্যর্থ হয়েছে" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(getAdminLogoutCookieConfig());
  return res;
}
