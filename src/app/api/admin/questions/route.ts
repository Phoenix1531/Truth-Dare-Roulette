import { NextResponse } from "next/server";
import { guard, NO_STORE } from "@/lib/adminAuth";
import { createQuestion, listQuestions } from "@/lib/db/admin";
import { STATUSES, submissionSchema, type Status } from "@/lib/questions/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const status = new URL(req.url).searchParams.get("status") ?? "APPROVED";
  if (!STATUSES.includes(status as Status)) return NextResponse.json({ error: "Unknown status." }, { status: 400, headers: NO_STORE });
  return NextResponse.json({ questions: await listQuestions(status as Status) }, { headers: NO_STORE });
}

/** Add a question straight to the live library. */
export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid question." }, { status: 400, headers: NO_STORE });
  const result = await createQuestion(parsed.data);
  if (!result.ok) {
    const [status, error] = result.reason === "duplicate" ? [409, "That question already exists."] : [503, "Database unavailable."];
    return NextResponse.json({ error }, { status, headers: NO_STORE });
  }
  return NextResponse.json({ id: result.id }, { status: 201, headers: NO_STORE });
}
