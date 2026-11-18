import { NextResponse } from "next/server";
import { SEED_QUESTIONS } from "@/data/seed-questions";
import { createSubmission, listApproved } from "@/lib/db/questions";
import { submissionSchema } from "@/lib/questions/types";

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
  const body = await req.json().catch(() => null);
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
