import { NextResponse } from "next/server";
import { cookieHeader, GATE_COOKIE, NO_STORE, SESSION_COOKIE } from "@/lib/adminAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE });
  res.headers.append("Set-Cookie", cookieHeader(SESSION_COOKIE, "", 0));
  res.headers.append("Set-Cookie", cookieHeader(GATE_COOKIE, "", 0));
  return res;
}
