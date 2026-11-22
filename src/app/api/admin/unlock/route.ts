import { NextResponse } from "next/server";
import { adminConfigured, cookieHeader, createToken, GATE_COOKIE, GATE_MINUTES, NO_STORE, notFound, sameOrigin } from "@/lib/adminAuth";
import { allow, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/** The 15th crown tap lands here: hands out a 2-minute pass that makes the login reachable. */
export async function POST(req: Request) {
  if (!adminConfigured() || !sameOrigin(req)) return notFound();
  if (!allow(`admin-unlock:${clientIp(req)}`, 10, 60 * 60 * 1000)) return notFound();
  const { token } = createToken("gate", GATE_MINUTES);
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE });
  res.headers.set("Set-Cookie", cookieHeader(GATE_COOKIE, token, GATE_MINUTES * 60));
  return res;
}
