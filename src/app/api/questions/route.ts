import { NextResponse } from "next/server";
import { SEED_QUESTIONS } from "@/data/seed-questions";
import { createSubmission, listApproved } from "@/lib/db/questions";
import { submissionSchema } from "@/lib/questions/types";
import { allow, clientIp } from "@/lib/rateLimit";

/** A real submission is well under 2 KB; anything bigger is refused before it is parsed. */
const MAX_BODY_BYTES = 8 * 1024;
/** Per visitor: enough for a burst of genuine ideas, too few to flood the review queue. */
const SUBMIT_LIMIT = { count: 5, windowMs: 10 * 60 * 1000 };

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const questions = await listApproved();
    if (questions && questions.length > 0) {
      return NextResponse.json({ questions, source: "db" }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
    }
  } catch (err) {
    console.error("[questions] db read failed, serving seed", err);
  }
  return NextResponse.json({ questions: SEED_QUESTIONS, source: "seed" });
}

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "That submission is too large." }, { status: 413 });
  }
  if (!allow(`submit:${clientIp(req)}`, SUBMIT_LIMIT.count, SUBMIT_LIMIT.windowMs)) {
    return NextResponse.json({ error: "Too many questions at once. Try again in a few minutes." }, { status: 429 });
  }

  // content-length can be missing (chunked uploads), so measure what actually arrived too.
  const raw = await req.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "That submission is too large." }, { status: 413 });
  }
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {}

  // Honeypot: a hidden field people never see. Bots that fill it get a fake success, nothing is saved.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ id: "0", status: "PENDING" }, { status: 201 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid submission" }, { status: 400 });
  }
  try {
    const result = await createSubmission(parsed.data);
    if (result.kind === "offline") return NextResponse.json({ error: "Submissions are offline right now." }, { status: 503 });
    if (result.kind === "duplicate") return NextResponse.json({ error: "We already have that question!" }, { status: 409 });
    return NextResponse.json({ id: result.id, status: "PENDING" }, { status: 201 });
  } catch (err) {
    console.error("[questions] submission failed", err);
    return NextResponse.json({ error: "Couldn't save your question. Try again." }, { status: 500 });
  }
}
