import { config } from "dotenv";
config({ path: ".env.local" });

import { setupQuestionCollection } from "../src/lib/db/questions";

setupQuestionCollection()
  .then(() => {
    console.log(`Collection "${process.env.MONGODB_COLLECTION || "questions"}" ready: validator + indexes applied.`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
