import { config } from "dotenv";
config({ path: ".env.local" });

import { SEED_QUESTIONS } from "../src/data/seed-questions";
import { setupQuestionCollection, upsertSeed } from "../src/lib/db/questions";

setupQuestionCollection()
  .then(() => upsertSeed(SEED_QUESTIONS))
  .then(({ upserted, modified }) => {
    console.log(`Seeded ${SEED_QUESTIONS.length} questions (${upserted} new, ${modified} updated).`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
