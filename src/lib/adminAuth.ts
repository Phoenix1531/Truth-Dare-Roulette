import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Admin auth, in two steps:
 *  1. Unlock pass ("gate"): 15 taps on the home crown get a 2-minute signed cookie.
 *     Without it /admin and the login endpoint answer 404, as if they didn't exist.
 *  2. Session: the right password swaps the pass for a fixed 10-minute session.
 * Both are HMAC-signed with a key derived from the password, so changing the
 * password invalidates every pass and session. No password set = admin is off.
 */
export const SESSION_COOKIE = "tdr_admin";
export const GATE_COOKIE = "tdr_gate";
export const SESSION_MINUTES = 10;
export const GATE_MINUTES = 2;
const MIN_PASSWORD_LENGTH = 10;

type Kind = "session" | "gate";

function password(): string | null {
  const p = process.env.ADMIN_PASSWORD || process.env.ADMIN_TOKEN || "";
  return p.length >= MIN_PASSWORD_LENGTH && p !== "change-me" ? p : null;
}

export const adminConfigured = () => password() !== null;

const sha256 = (s: string) => createHash("sha256").update(s).digest();

/** Constant-time compare on digests, so length and content never leak through timing. */
export function checkPassword(attempt: string): boolean {
  const real = password();
  if (!real || typeof attempt !== "string") return false;
  return timingSafeEqual(sha256(attempt), sha256(real));
}

const key = () => sha256(`tdr-admin|${password()}`);
const sign = (payload: string) => createHmac("sha256", key()).update(payload).digest("base64url");

/** A signed token of one kind, valid for `minutes`. The kind is signed in, so a pass can't be used as a session. */
export function createToken(kind: Kind, minutes: number): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + minutes * 60_000;
  const payload = Buffer.from(JSON.stringify({ k: kind, exp: expiresAt })).toString("base64url");
  return { token: `${payload}.${sign(payload)}`, expiresAt };
}

/** Returns the token's expiry (ms) if it is genuine, of the right kind and not expired; otherwise null. */
export function verifyToken(token: string | undefined | null, kind: Kind): number | null {
  if (!token || !adminConfigured()) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { k, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return k === kind && typeof exp === "number" && exp > Date.now() ? exp : null;
  } catch {
    return null;
  }
}

export function readCookie(req: Request, name: string): string | null {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export const sessionExpiry = (req: Request) => verifyToken(readCookie(req, SESSION_COOKIE), "session");
export const gateOpen = (req: Request) => verifyToken(readCookie(req, GATE_COOKIE), "gate") !== null;
export const isAdmin = (req: Request) => sessionExpiry(req) !== null;

/** Blocks cross-site requests: a state-changing call must come from this site. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // SameSite=Strict cookies already keep cross-site calls unauthenticated
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

export const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

/** Indistinguishable from any unknown route, so nothing reveals that admin exists. */
export const notFound = () => NextResponse.json({ error: "Not found." }, { status: 404, headers: NO_STORE });

/** Returns the response to send when the request isn't allowed, or null when it is. */
export function guard(req: Request): NextResponse | null {
  if (!isAdmin(req)) return notFound();
  if (req.method !== "GET" && !sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403, headers: NO_STORE });
  return null;
}

export function cookieHeader(name: string, value: string, maxAgeSec: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secure}`;
}

export { sameOrigin };
