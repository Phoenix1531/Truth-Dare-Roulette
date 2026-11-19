import { createHash } from "node:crypto";
import { MongoServerError, ObjectId, type WithId } from "mongodb";
import type { Question, ValidSubmission } from "@/lib/questions/types";
import { getDb } from "./mongo";
import { questionIndexes, questionValidator, type QuestionDoc } from "./schema";

const collectionName = () => process.env.MONGODB_COLLECTION || "questions";

async function collection() {
  const db = await getDb();
  return db?.collection<QuestionDoc>(collectionName()) ?? null;
}

/** Lowercase, strip punctuation and collapse whitespace so trivial variants hash the same. */
export function contentHash(content: string): string {
  const normalised = content
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256").update(normalised).digest("hex");
}

function toQuestion(doc: WithId<QuestionDoc>): Question {
  const { _id, seedId, contentHash: _h, moderation: _m, stats: _s, updatedAt: _u, createdAt, ...rest } = doc;
  return { ...rest, id: seedId ?? _id.toHexString(), createdAt: createdAt.toISOString() };
}

/** Creates the collection with its validator (or updates the validator) and syncs indexes. Idempotent. */
export async function setupQuestionCollection(): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("MONGODB_URI is not set");
  const name = collectionName();
  const exists = (await db.listCollections({ name }, { nameOnly: true }).toArray()).length > 0;
  if (exists) {
    await db.command({ collMod: name, validator: questionValidator, validationLevel: "strict", validationAction: "error" });
  } else {
    await db.createCollection(name, { validator: questionValidator, validationLevel: "strict", validationAction: "error" });
  }
  await db.collection(name).createIndexes(questionIndexes);
}

export async function listApproved(): Promise<Question[] | null> {
  const col = await collection();
  if (!col) return null;
  const docs = await col
    .find({ status: "APPROVED" }, { projection: { contentHash: 0, moderation: 0, stats: 0, updatedAt: 0 } })
    .toArray();
  return docs.map((d) => toQuestion(d as WithId<QuestionDoc>));
}

export async function listByStatus(status: Question["status"]): Promise<Question[] | null> {
  const col = await collection();
  if (!col) return null;
  const docs = await col.find({ status }).sort({ createdAt: -1 }).limit(200).toArray();
  return docs.map(toQuestion);
}

export type CreateResult = { kind: "created"; id: string } | { kind: "duplicate" } | { kind: "offline" };

export async function createSubmission(input: ValidSubmission): Promise<CreateResult> {
  const col = await collection();
  if (!col) return { kind: "offline" };
  const now = new Date();
  const { dare, ...rest } = input;
  try {
    const res = await col.insertOne({
      ...rest,
      ...(dare ? { dare } : {}),
      status: "PENDING",
      source: "COMMUNITY",
      contentHash: contentHash(input.content),
      stats: { shown: 0, completed: 0, skipped: 0 },
      createdAt: now,
      updatedAt: now,
    });
    return { kind: "created", id: res.insertedId.toHexString() };
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) return { kind: "duplicate" };
    throw err;
  }
}

export async function setStatus(id: string, status: "APPROVED" | "REJECTED", reviewedBy: string, note?: string): Promise<boolean> {
  const col = await collection();
  if (!col || !ObjectId.isValid(id)) return false;
  const now = new Date();
  const res = await col.updateOne(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: now, moderation: { reviewedAt: now, reviewedBy, ...(note ? { note } : {}) } } },
  );
  return res.matchedCount === 1;
}

/** Bumps play counters; lets us later surface popular questions and retire ones that get skipped a lot. */
export async function recordOutcome(questionId: string, outcome: "shown" | "completed" | "skipped"): Promise<void> {
  const col = await collection();
  if (!col) return;
  const filter = ObjectId.isValid(questionId) ? { _id: new ObjectId(questionId) } : { seedId: questionId };
  await col.updateOne(filter, { $inc: { [`stats.${outcome}`]: 1 } });
}

export async function upsertSeed(questions: Question[]): Promise<{ upserted: number; modified: number }> {
  const col = await collection();
  if (!col) throw new Error("MONGODB_URI is not set");
  const now = new Date();
  const ops = questions.map(({ id, createdAt, dare, ...q }) => ({
    updateOne: {
      filter: { seedId: id },
      update: {
        $set: { ...q, ...(dare ? { dare } : {}), contentHash: contentHash(q.content), updatedAt: now },
        ...(dare ? {} : { $unset: { dare: "" as const } }),
        $setOnInsert: { seedId: id, createdAt: new Date(createdAt), stats: { shown: 0, completed: 0, skipped: 0 } },
      },
      upsert: true,
    },
  }));
  const res = await col.bulkWrite(ops, { ordered: false });
  return { upserted: res.upsertedCount, modified: res.modifiedCount };
}

/**
 * Bulk-adds curated questions as APPROVED. Matching is by contentHash, so
 * re-running an import never duplicates and never overwrites edited rows.
 */
export async function importApproved(questions: ValidSubmission[]): Promise<{ inserted: number; skipped: number }> {
  const col = await collection();
  if (!col) throw new Error("MONGODB_URI is not set");
  const now = new Date();
  const ops = questions.map(({ dare, ...q }) => {
    const hash = contentHash(q.content);
    return {
      updateOne: {
        filter: { contentHash: hash },
        update: {
          $setOnInsert: {
            ...q,
            ...(dare ? { dare } : {}),
            status: "APPROVED" as const,
            source: "ADMIN" as const,
            contentHash: hash,
            stats: { shown: 0, completed: 0, skipped: 0 },
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    };
  });
  const res = await col.bulkWrite(ops, { ordered: false });
  return { inserted: res.upsertedCount, skipped: questions.length - res.upsertedCount };
}
