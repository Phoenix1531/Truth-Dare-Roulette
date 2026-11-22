import { MongoServerError, ObjectId, type WithId } from "mongodb";
import type { Question, Status, ValidSubmission } from "@/lib/questions/types";
import { getDb } from "./mongo";
import { contentHash } from "./questions";
import type { QuestionDoc } from "./schema";

/** What the admin screens see: the stored record with its real database id. */
export type AdminQuestion = Omit<Question, "id"> & {
  id: string;
  seedId?: string;
  updatedAt: string;
};

async function questions() {
  const db = await getDb();
  return db?.collection<QuestionDoc>(process.env.MONGODB_COLLECTION || "questions") ?? null;
}

async function metrics() {
  const db = await getDb();
  return db?.collection<{ _id: string; total: number; byPlatform: Record<string, number>; updatedAt: Date }>(
    `${process.env.MONGODB_COLLECTION || "questions"}_metrics`,
  ) ?? null;
}

function toAdmin(doc: WithId<QuestionDoc>): AdminQuestion {
  const { _id, contentHash: _h, moderation: _m, stats: _s, createdAt, updatedAt, ...rest } = doc;
  return { ...rest, id: _id.toHexString(), createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString() };
}

export type WriteResult = { ok: true; id: string } | { ok: false; reason: "duplicate" | "not_found" | "offline" };

export async function listQuestions(status: Status): Promise<AdminQuestion[]> {
  const col = await questions();
  if (!col) return [];
  const docs = await col.find({ status }).sort({ createdAt: -1 }).toArray();
  return docs.map(toAdmin);
}

export async function questionCounts(): Promise<Record<"APPROVED" | "PENDING" | "REJECTED" | "COMMUNITY", number>> {
  const col = await questions();
  if (!col) return { APPROVED: 0, PENDING: 0, REJECTED: 0, COMMUNITY: 0 };
  const [approved, pending, rejected, community] = await Promise.all([
    col.countDocuments({ status: "APPROVED" }),
    col.countDocuments({ status: "PENDING" }),
    col.countDocuments({ status: "REJECTED" }),
    col.countDocuments({ source: "COMMUNITY" }),
  ]);
  return { APPROVED: approved, PENDING: pending, REJECTED: rejected, COMMUNITY: community };
}

/** Admin-written questions go straight into the live library. */
export async function createQuestion(input: ValidSubmission): Promise<WriteResult> {
  const col = await questions();
  if (!col) return { ok: false, reason: "offline" };
  const now = new Date();
  const { dare, ...rest } = input;
  try {
    const res = await col.insertOne({
      ...rest,
      ...(dare ? { dare } : {}),
      status: "APPROVED",
      source: "ADMIN",
      contentHash: contentHash(input.content),
      stats: { shown: 0, completed: 0, skipped: 0 },
      moderation: { reviewedAt: now, reviewedBy: "admin" },
      createdAt: now,
      updatedAt: now,
    });
    return { ok: true, id: res.insertedId.toHexString() };
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) return { ok: false, reason: "duplicate" };
    throw err;
  }
}

/** Replaces a question's editable fields; optionally moves it to a new status (approve / reject). */
export async function updateQuestion(id: string, input: ValidSubmission, status?: Status): Promise<WriteResult> {
  const col = await questions();
  if (!col) return { ok: false, reason: "offline" };
  if (!ObjectId.isValid(id)) return { ok: false, reason: "not_found" };
  const now = new Date();
  const { dare, ...rest } = input;
  try {
    const res = await col.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...rest,
          ...(dare ? { dare } : {}),
          contentHash: contentHash(input.content),
          updatedAt: now,
          ...(status ? { status, moderation: { reviewedAt: now, reviewedBy: "admin" } } : {}),
        },
        ...(dare ? {} : { $unset: { dare: "" as const } }),
      },
    );
    return res.matchedCount === 1 ? { ok: true, id } : { ok: false, reason: "not_found" };
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) return { ok: false, reason: "duplicate" };
    throw err;
  }
}

export async function deleteQuestion(id: string): Promise<WriteResult> {
  const col = await questions();
  if (!col) return { ok: false, reason: "offline" };
  if (!ObjectId.isValid(id)) return { ok: false, reason: "not_found" };
  const res = await col.deleteOne({ _id: new ObjectId(id) });
  return res.deletedCount === 1 ? { ok: true, id } : { ok: false, reason: "not_found" };
}

export const INSTALL_PLATFORMS = ["android", "ios", "desktop", "other"] as const;
export type InstallPlatform = (typeof INSTALL_PLATFORMS)[number];

export async function recordInstall(platform: InstallPlatform): Promise<void> {
  const col = await metrics();
  if (!col) return;
  await col.updateOne(
    { _id: "installs" },
    { $inc: { total: 1, [`byPlatform.${platform}`]: 1 }, $set: { updatedAt: new Date() } },
    { upsert: true },
  );
}

export async function installStats(): Promise<{ total: number; byPlatform: Record<string, number>; updatedAt: string | null }> {
  const col = await metrics();
  const doc = col ? await col.findOne({ _id: "installs" }) : null;
  return { total: doc?.total ?? 0, byPlatform: doc?.byPlatform ?? {}, updatedAt: doc?.updatedAt?.toISOString() ?? null };
}
