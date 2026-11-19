import { config } from "dotenv";
config({ path: ".env.local" });

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash, importApproved, setupQuestionCollection } from "../src/lib/db/questions";
import { submissionSchema, type ValidSubmission } from "../src/lib/questions/types";

// Usage: pnpm import:questions [dir]   (default: data/questions)
const dir = process.argv[2] ?? "data/questions";
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

const valid: ValidSubmission[] = [];
const seen = new Set<string>();
let invalid = 0;
let dupes = 0;

for (const file of files) {
  const rows: unknown[] = JSON.parse(readFileSync(join(dir, file), "utf8"));
  rows.forEach((row, i) => {
    const parsed = submissionSchema.safeParse(row);
    if (!parsed.success) {
      invalid++;
      console.warn(`✗ ${file}[${i}]: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`);
      return;
    }
    const hash = contentHash(parsed.data.content);
    if (seen.has(hash)) {
      dupes++;
      return;
    }
    seen.add(hash);
    valid.push(parsed.data);
  });
}

setupQuestionCollection()
  .then(() => importApproved(valid))
  .then(({ inserted, skipped }) => {
    console.log(`${files.length} file(s): ${valid.length} valid, ${invalid} invalid, ${dupes} duplicate in files.`);
    console.log(`MongoDB: ${inserted} inserted, ${skipped} already present.`);
    process.exit(invalid ? 1 : 0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
