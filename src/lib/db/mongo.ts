import { MongoClient, type Db } from "mongodb";

declare global {
  var _mongoClient: Promise<MongoClient> | undefined;
}

/** Returns null when MONGODB_URI isn't configured, so callers can fall back to seed data. */
export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  // Reuse one client across hot reloads and serverless invocations.
  globalThis._mongoClient ??= new MongoClient(uri, { serverSelectionTimeoutMS: 3000 }).connect();
  try {
    const client = await globalThis._mongoClient;
    return client.db(process.env.MONGODB_DB || "truth_or_dare");
  } catch (err) {
    globalThis._mongoClient = undefined;
    throw err;
  }
}
