import { NextResponse } from "next/server";
import { guard, NO_STORE } from "@/lib/adminAuth";
import { installStats, questionCounts } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const [installs, questions] = await Promise.all([installStats(), questionCounts()]);
  return NextResponse.json({ installs, questions }, { headers: NO_STORE });
}
