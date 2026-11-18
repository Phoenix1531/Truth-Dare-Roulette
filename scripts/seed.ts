import { config } from "dotenv";
config({ path: ".env.local" });

import { SEED_QUESTIONS } from "../src/data/seed-questions";
import { upsertSeed } from "../src/lib/db/questions";

upsertSeed(SEED_QUESTIONS)
  .then((n) => {
    console.log(`Seeded ${SEED_QUESTIONS.length} questions (${n} inserted/updated).`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
