import type { Category, DareRequirements, Difficulty, Environment, Question, QuestionType, Rating, Target } from "@/lib/questions/types";

type Row = [content: string, category: Category, difficulty: Difficulty, environments: Environment[], rating?: Rating];

const TRUTHS: Row[] = [
  ["What's the most embarrassing thing you've searched online?", "AWKWARD", "MEDIUM", ["GENERAL"]],
  ["Who in this group would you call first in an emergency, and why?", "DEEP", "EASY", ["GENERAL"]],
  ["What's a lie you told that got completely out of hand?", "FUNNY", "MEDIUM", ["GENERAL"]],
  ["What's the most childish thing you still do?", "FUNNY", "EASY", ["GENERAL"]],
  ["What's one thing you'd change about yourself if you could?", "DEEP", "MEDIUM", ["GENERAL"]],
  ["Which person here would survive longest in a zombie apocalypse?", "FUNNY", "EASY", ["GENERAL"]],
  ["What's your most irrational fear?", "AWKWARD", "EASY", ["GENERAL"]],
  ["What's the last thing you cried about?", "DEEP", "MEDIUM", ["GENERAL"]],
  ["Have you ever pretended to like a gift? Which one?", "AWKWARD", "EASY", ["GENERAL"]],
  ["What's the worst date you've ever been on?", "ROMANTIC", "MEDIUM", ["GENERAL"]],
  ["What's a secret talent nobody here knows about?", "CREATIVE", "EASY", ["GENERAL"]],
  ["What was your first impression of the person to your left?", "SOCIAL", "MEDIUM", ["GENERAL"]],
  ["What's the pettiest reason you stopped talking to someone?", "FUNNY", "MEDIUM", ["GENERAL"]],
  ["If you could swap lives with someone here for a day, who would it be?", "SOCIAL", "EASY", ["GENERAL"]],
  ["What's the biggest risk you've ever taken?", "DEEP", "MEDIUM", ["GENERAL"]],
  ["What's something you've never told your parents?", "DEEP", "EXTREME", ["GENERAL"]],
  ["Who was your first crush?", "ROMANTIC", "EASY", ["GENERAL"]],
  ["What's the most trouble you've ever been in at school or college?", "FUNNY", "MEDIUM", ["GENERAL"]],
  ["What's a habit you're secretly proud of?", "CREATIVE", "EASY", ["GENERAL"]],
  ["What's your biggest regret from the last year?", "DEEP", "EXTREME", ["GENERAL"]],
  ["Which app do you waste the most time on, and how long yesterday?", "FUNNY", "EASY", ["GENERAL"]],
  ["What's the weirdest dream you remember?", "FUNNY", "EASY", ["GENERAL"]],
  ["Have you ever had a crush on someone in this group?", "ROMANTIC", "EXTREME", ["GENERAL"]],
  ["What's something you pretend to understand but really don't?", "AWKWARD", "EASY", ["GENERAL"]],
  ["What's the most money you've wasted on something useless?", "FUNNY", "MEDIUM", ["GENERAL"]],
  ["What do you think people misunderstand about you most?", "DEEP", "MEDIUM", ["GENERAL"]],
  ["Read out the last text you sent. No context allowed.", "AWKWARD", "MEDIUM", ["GENERAL"]],
  ["What's the most embarrassing thing in your camera roll right now?", "AWKWARD", "EXTREME", ["GENERAL"]],
  ["Who here gives the worst advice?", "SOCIAL", "EASY", ["GENERAL"]],
  ["What's a rule you broke and never got caught for?", "FUNNY", "MEDIUM", ["GENERAL"]],
  ["What's the most romantic thing you've ever done for someone?", "ROMANTIC", "MEDIUM", ["GENERAL"]],
  ["When did you last feel genuinely proud of yourself?", "DEEP", "EASY", ["GENERAL"]],
  ["What's the strangest thing you've eaten?", "FUNNY", "EASY", ["GENERAL"]],
  ["Which teacher or boss did you secretly hate, and why?", "AWKWARD", "MEDIUM", ["GENERAL"]],
  ["What's one thing you'd do if nobody would ever find out?", "DEEP", "EXTREME", ["GENERAL"], "MATURE"],
  ["What's the most awkward thing that happened to you on a trip?", "AWKWARD", "MEDIUM", ["GENERAL"]],
];

const DARES: Row[] = [
  // Restaurant / Cafe — subtle
  ["Describe your best friend's personality using only three food items.", "CREATIVE", "EASY", ["RESTAURANT", "GENERAL"]],
  ["Order your next item using a fake accent of the group's choice.", "FUNNY", "MEDIUM", ["RESTAURANT"]],
  ["Build the tallest tower you can from things on the table in 60 seconds.", "CREATIVE", "EASY", ["RESTAURANT", "INDOOR"]],
  ["Review the last thing you ate like a dramatic food critic.", "FUNNY", "EASY", ["RESTAURANT", "INDOOR"]],
  ["Talk only in questions until your next turn.", "FUNNY", "MEDIUM", ["RESTAURANT", "ROAD_TRIP", "GENERAL"]],
  ["Compliment the person on your right in the most poetic way possible.", "SOCIAL", "EASY", ["RESTAURANT", "GENERAL"]],
  ["Let the group choose one menu item you must try.", "SOCIAL", "MEDIUM", ["RESTAURANT"]],
  ["Use your napkin to fold something recognisable in 45 seconds.", "CREATIVE", "EASY", ["RESTAURANT"]],
  // Hostel / Bedroom — funny, personal
  ["Recreate the most embarrassing moment you've experienced in college.", "AWKWARD", "MEDIUM", ["HOSTEL", "INDOOR"]],
  ["Let the group post one emoji of their choice on your story.", "SOCIAL", "EXTREME", ["HOSTEL", "INDOOR"]],
  ["Do your best runway walk across the room with full commitment.", "FUNNY", "EASY", ["HOSTEL", "INDOOR"]],
  ["Show the group the 5th photo in your gallery.", "AWKWARD", "MEDIUM", ["HOSTEL", "GENERAL"]],
  ["Wear your clothes inside-out until the next round.", "FUNNY", "MEDIUM", ["HOSTEL"]],
  ["Text a family member 'I know what you did' and show the reply.", "FUNNY", "EXTREME", ["HOSTEL", "INDOOR"]],
  ["Do 15 push-ups while the group counts out loud.", "PHYSICAL", "MEDIUM", ["HOSTEL", "OUTDOOR", "INDOOR"]],
  ["Let someone style your hair however they want.", "FUNNY", "MEDIUM", ["HOSTEL", "INDOOR"]],
  // Outdoor / Trekking — physical, adventurous
  ["Give a dramatic motivational speech to the entire group for 30 seconds.", "SOCIAL", "EASY", ["OUTDOOR", "INDOOR", "GENERAL"]],
  ["Narrate the next minute of the walk like a wildlife documentary.", "CREATIVE", "EASY", ["OUTDOOR"]],
  ["Find the most interesting rock or leaf nearby and sell it to the group.", "CREATIVE", "EASY", ["OUTDOOR"]],
  ["Hold a plank for 45 seconds.", "PHYSICAL", "MEDIUM", ["OUTDOOR", "HOSTEL", "INDOOR"]],
  ["Lead the group in a 30-second stretching routine.", "PHYSICAL", "EASY", ["OUTDOOR", "INDOOR"]],
  ["Shout your favourite movie quote as loud as you can.", "FUNNY", "MEDIUM", ["OUTDOOR"]],
  ["Carry someone's bag for the next 10 minutes.", "PHYSICAL", "MEDIUM", ["OUTDOOR"]],
  ["Do your best animal impression until someone guesses it.", "FUNNY", "EASY", ["OUTDOOR", "HOSTEL", "INDOOR"]],
  // Classroom / College — creative, harmless
  ["Explain a random subject the group picks as if you're the professor.", "CREATIVE", "EASY", ["CLASSROOM"]],
  ["Draw a portrait of the person opposite you in 60 seconds.", "CREATIVE", "EASY", ["CLASSROOM", "RESTAURANT", "INDOOR"]],
  ["Write a 4-line poem about the room you're in.", "CREATIVE", "EASY", ["CLASSROOM", "GENERAL"]],
  ["Pitch a ridiculous startup idea in 30 seconds.", "CREATIVE", "MEDIUM", ["CLASSROOM", "INDOOR", "GENERAL"]],
  ["Speak like a news anchor until your next turn.", "FUNNY", "MEDIUM", ["CLASSROOM", "ROAD_TRIP"]],
  ["Spell your full name backwards without writing it down.", "FUNNY", "EASY", ["CLASSROOM", "ROAD_TRIP", "GENERAL"]],
  // Hotel / Indoor gathering — social, expressive
  ["Dance with no music for 20 seconds.", "PHYSICAL", "MEDIUM", ["INDOOR", "HOSTEL"]],
  ["Do a dramatic reading of the last message in the group chat.", "FUNNY", "MEDIUM", ["INDOOR", "HOSTEL", "GENERAL"]],
  ["Act out a movie scene; the group has to guess it.", "CREATIVE", "EASY", ["INDOOR", "HOSTEL", "CLASSROOM"]],
  ["Impersonate someone in the group until they're guessed.", "FUNNY", "MEDIUM", ["INDOOR", "HOSTEL", "GENERAL"]],
  ["Give everyone in the group a new nickname.", "SOCIAL", "EASY", ["INDOOR", "GENERAL"]],
  // Road trip — verbal, musical
  ["Sing the chorus of the next song that plays.", "FUNNY", "MEDIUM", ["ROAD_TRIP", "INDOOR"]],
  ["Make up a theme song for this trip, at least four lines long.", "CREATIVE", "MEDIUM", ["ROAD_TRIP"]],
  ["Be the group's tour guide for whatever you pass next.", "CREATIVE", "EASY", ["ROAD_TRIP", "OUTDOOR"]],
  ["Don't say the words 'yes' or 'no' until your next turn.", "FUNNY", "MEDIUM", ["ROAD_TRIP", "GENERAL"]],
  ["Beatbox for 20 seconds.", "FUNNY", "EASY", ["ROAD_TRIP", "INDOOR", "HOSTEL"]],
  ["Let the group pick the next song, and no complaining allowed.", "SOCIAL", "EASY", ["ROAD_TRIP"]],
  // General
  ["Let the person on your left send a harmless emoji to anyone in your contacts.", "SOCIAL", "EXTREME", ["GENERAL"]],
  ["Tell a joke. If nobody laughs, you go again next round.", "FUNNY", "EASY", ["GENERAL"]],
  ["Say something nice and specific about every player.", "SOCIAL", "EASY", ["GENERAL"]],
  ["Talk without closing your mouth for 30 seconds.", "FUNNY", "EASY", ["GENERAL"]],
  ["Let the group read your last three search queries.", "AWKWARD", "EXTREME", ["GENERAL"]],
  ["Hum a song. The group gets three guesses.", "FUNNY", "EASY", ["GENERAL"]],
  // Added later — appended so existing seed ids stay stable.
  // Office / Workplace — polite, low-key, nothing that disrupts colleagues
  ["Describe your job using only emojis while the group guesses what you do.", "CREATIVE", "EASY", ["OFFICE", "GENERAL"]],
  ["Give a 20-second motivational speech to your coffee mug.", "FUNNY", "EASY", ["OFFICE", "INDOOR"]],
  ["Narrate the last meeting you had like a sports commentator.", "FUNNY", "MEDIUM", ["OFFICE"]],
  ["Write a haiku about Mondays on a sticky note and read it out.", "CREATIVE", "EASY", ["OFFICE", "CLASSROOM"]],
  ["Do your best impression of a boss announcing a surprise deadline.", "FUNNY", "MEDIUM", ["OFFICE"]],
  ["Pitch the group's lunch order like a startup investor deck in 30 seconds.", "CREATIVE", "MEDIUM", ["OFFICE", "RESTAURANT"]],
  // Beach / Pool
  ["Build the best sandcastle you can in 2 minutes.", "CREATIVE", "EASY", ["BEACH"]],
  ["Do your most dramatic slow-motion run along the shore.", "FUNNY", "MEDIUM", ["BEACH", "OUTDOOR"]],
  ["Write the group's name in the sand as big as you can.", "SOCIAL", "EASY", ["BEACH"]],
  ["Strike your best swimsuit-model pose for a group photo.", "FUNNY", "MEDIUM", ["BEACH"]],
  ["Lead the group in 30 seconds of beach aerobics.", "PHYSICAL", "MEDIUM", ["BEACH", "OUTDOOR"]],
  ["Do a cannonball (or your best splash) into the pool or the waves.", "PHYSICAL", "EXTREME", ["BEACH"]],
];

// Seed rows stay terse; the richer schema fields are derived from the wording.
// Anything these rules get wrong can be corrected per-question in the database.
function inferTarget(content: string): Target {
  if (/\b(group|everyone|every player|each player|all players)\b/i.test(content)) return "GROUP";
  if (/\b(person|someone|left|right|opposite|best friend|in this group|here)\b/i.test(content)) return "PLAYER";
  return "SELF";
}

function inferDare(content: string, category: Category): DareRequirements {
  const secs = content.match(/(\d+)[\s-]*(second|minute)/i);
  return {
    durationSec: secs ? Number(secs[1]) * (secs[2].toLowerCase() === "minute" ? 60 : 1) : null,
    physical: category === "PHYSICAL" || /\b(dance|walk|carry|push-ups|plank|stretch)/i.test(content),
    loud: /\b(shout|sing|beatbox|loud|speech)/i.test(content),
    needsPhone: /\b(text|photo|gallery|story|contacts|search|message|emoji)/i.test(content),
    needsProps: /\b(napkin|tower|draw|write)\b/i.test(content),
  };
}

function build(type: QuestionType, rows: Row[]): Question[] {
  return rows.map(([content, category, difficulty, environments, rating = "GENERAL"], i) => {
    const target = inferTarget(content);
    return {
      id: `seed-${type.toLowerCase()}-${String(i + 1).padStart(3, "0")}`,
      content,
      type,
      category,
      tags: [category.toLowerCase()],
      difficulty,
      environments,
      rating,
      language: "en",
      target,
      minPlayers: target === "GROUP" ? 3 : 2,
      ...(type === "DARE" ? { dare: inferDare(content, category) } : {}),
      status: "APPROVED",
      source: "ADMIN",
      createdAt: "2026-11-19T00:00:00.000Z",
    };
  });
}

export const SEED_QUESTIONS: Question[] = [...build("TRUTH", TRUTHS), ...build("DARE", DARES)];
