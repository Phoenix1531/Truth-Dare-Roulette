import { NextResponse } from "next/server";
import { gateOpen, NO_STORE, notFound, sessionExpiry } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const expiresAt = sessionExpiry(req);
  if (!expiresAt && !gateOpen(req)) return notFound();
  return NextResponse.json({ signedIn: !!expiresAt, expiresAt }, { headers: NO_STORE });
}
