import { NextResponse } from "next/server";
import { z } from "zod";
import { guard, NO_STORE } from "@/lib/adminAuth";
import { deleteQuestion, updateQuestion, type WriteResult } from "@/lib/db/admin";
import { STATUSES, submissionSchema } from "@/lib/questions/types";

export const dynamic = "force-dynamic";

const statusSchema = z.object({ status: z.enum(STATUSES).optional() });

function failure(result: Extract<WriteResult, { ok: false }>) {
  const map = { duplicate: [409, "Another question already has that wording."], not_found: [404, "Question not found."], offline: [503, "Database unavailable."] } as const;
  const [status, error] = map[result.reason];
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

/** Edit a question; with `status` it also approves or rejects it (review queue). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid question." }, { status: 400, headers: NO_STORE });
  const { status } = statusSchema.parse(body ?? {});
  const result = await updateQuestion(id, parsed.data, status);
  return result.ok ? NextResponse.json({ ok: true }, { headers: NO_STORE }) : failure(result);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const { id } = await params;
  const result = await deleteQuestion(id);
  return result.ok ? NextResponse.json({ ok: true }, { headers: NO_STORE }) : failure(result);
}
