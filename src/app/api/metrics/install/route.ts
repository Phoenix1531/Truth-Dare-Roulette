import { NextResponse } from "next/server";
import { z } from "zod";
import { INSTALL_PLATFORMS, recordInstall } from "@/lib/db/admin";
import { allow, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ platform: z.enum(INSTALL_PLATFORMS) });

/** Counts an app install. Public by necessity, so it's rate-limited per visitor to keep the counter honest. */
export async function POST(req: Request) {
  if (!allow(`install:${clientIp(req)}`, 3, 24 * 60 * 60 * 1000)) return new NextResponse(null, { status: 204 });
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid." }, { status: 400 });
  await recordInstall(parsed.data.platform).catch(() => {});
  return new NextResponse(null, { status: 204 });
}
