import { ObjectId, type WithId } from "mongodb";
import type { Question, Submission } from "@/lib/questions/types";
import { getDb } from "./mongo";

type QuestionDoc = Omit<Question, "id" | "createdAt"> & { seedId?: string; createdAt: Date };

async function collection() {
  const db = await getDb();
  return db?.collection<QuestionDoc>(process.env.MONGODB_COLLECTION || "questions") ?? null;
}

function toQuestion(doc: WithId<QuestionDoc>): Question {
  const { _id, seedId, createdAt, ...rest } = doc;
  return { ...rest, id: seedId ?? _id.toHexString(), createdAt: createdAt.toISOString() };
}

export async function ensureIndexes(): Promise<void> {
  const col = await collection();
  if (!col) return;
  await col.createIndexes([
    { key: { status: 1, type: 1 } },
    { key: { seedId: 1 }, unique: true, sparse: true },
  ]);
}

export async function listApproved(): Promise<Question[] | null> {
  const col = await collection();
  if (!col) return null;
  const docs = await col.find({ status: "APPROVED" }).toArray();
  return docs.map(toQuestion);
}

export async function listByStatus(status: Question["status"]): Promise<Question[] | null> {
  const col = await collection();
  if (!col) return null;
  const docs = await col.find({ status }).sort({ createdAt: -1 }).limit(200).toArray();
  return docs.map(toQuestion);
}

export async function createSubmission(input: Submission): Promise<string | null> {
  const col = await collection();
  if (!col) return null;
  const res = await col.insertOne({ ...input, status: "PENDING", source: "COMMUNITY", createdAt: new Date() });
  return res.insertedId.toHexString();
}

export async function setStatus(id: string, status: "APPROVED" | "REJECTED"): Promise<boolean> {
  const col = await collection();
  if (!col || !ObjectId.isValid(id)) return false;
  const res = await col.updateOne({ _id: new ObjectId(id) }, { $set: { status } });
  return res.matchedCount === 1;
}

export async function upsertSeed(questions: Question[]): Promise<number> {
  const col = await collection();
  if (!col) throw new Error("MONGODB_URI is not set");
  await ensureIndexes();
  const ops = questions.map(({ id, createdAt, ...q }) => ({
    updateOne: {
      filter: { seedId: id },
      update: { $set: { ...q, seedId: id, createdAt: new Date(createdAt) } },
      upsert: true,
    },
  }));
  const res = await col.bulkWrite(ops);
  return res.upsertedCount + res.modifiedCount;
}
