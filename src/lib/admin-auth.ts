import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ww_admin_session";

function getSecret(): string {
  return process.env.ADMIN_PASSWORD || "wife-win-admin-2026";
}

function signToken(secret: string): string {
  return crypto.createHmac("sha256", secret).update("admin-authenticated").digest("hex");
}

export function verifyPassword(password: string): boolean {
  const expected = getSecret();
  if (!password) return false;
  return password === expected;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return token === signToken(getSecret());
}

export function getAdminCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: signToken(getSecret()),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function getAdminLogoutCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
