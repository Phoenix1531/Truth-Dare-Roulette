import { NextResponse } from "next/server";
import {
  checkPassword,
  cookieHeader,
  createToken,
  GATE_COOKIE,
  gateOpen,
  isAdmin,
  NO_STORE,
  notFound,
  sameOrigin,
  SESSION_COOKIE,
  SESSION_MINUTES,
} from "@/lib/adminAuth";
import { allow, clientIp, isLimited, record } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/** Per visitor: room for typos, useless for guessing. */
const PER_VISITOR = { limit: 5, windowMs: 15 * 60 * 1000 };
/** Across everyone: stops a guessing attack spread over many addresses. */
const GLOBAL_FAILURES = { limit: 30, windowMs: 60 * 60 * 1000 };

export async function POST(req: Request) {
  // Only reachable with an unlock pass from the crown (or an active session).
  if (!(gateOpen(req) || isAdmin(req)) || !sameOrigin(req)) return notFound();

  const ip = clientIp(req);
  if (isLimited("admin-login-failures", GLOBAL_FAILURES.limit, GLOBAL_FAILURES.windowMs)) {
    return NextResponse.json({ error: "Admin sign-in is locked for a while. Try again later." }, { status: 429, headers: NO_STORE });
  }
  if (!allow(`admin-login:${ip}`, PER_VISITOR.limit, PER_VISITOR.windowMs)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429, headers: NO_STORE });
  }

  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  if (!checkPassword(typeof body?.password === "string" ? body.password : "")) {
    record("admin-login-failures");
    console.warn(`[admin] failed sign-in from ${ip}`);
    await new Promise((r) => setTimeout(r, 600)); // slow every wrong guess
    return NextResponse.json({ error: "Wrong password." }, { status: 401, headers: NO_STORE });
  }

  console.info(`[admin] signed in from ${ip}`);
  const { token, expiresAt } = createToken("session", SESSION_MINUTES);
  const res = NextResponse.json({ ok: true, expiresAt }, { headers: NO_STORE });
  // Fixed 10-minute session; the unlock pass is spent.
  res.headers.append("Set-Cookie", cookieHeader(SESSION_COOKIE, token, SESSION_MINUTES * 60));
  res.headers.append("Set-Cookie", cookieHeader(GATE_COOKIE, "", 0));
  return res;
}
