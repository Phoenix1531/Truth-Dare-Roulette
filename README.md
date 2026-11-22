# Truth or Dare Roulette

A party game for one phone and a whole group. Spin the wheel, pick truth or dare, and never run out of things to ask.

Live: https://truth-or-dare-roulette.embarko.app

## The idea

Truth or Dare is one of the easiest games to start and one of the hardest to keep going. This app keeps the part people love, the laughing, the nerves, the confessions, and quietly takes care of the parts that usually kill the mood.

## The problem

Two things go wrong every time a group plays.

The first is the bottle. Someone has to find one, and a surface to spin it on. That is fine at home and awkward everywhere else: on a trek, at a restaurant table, in a hostel room, or in the back of a car.

The second, and the bigger one, is running out of questions. The first few rounds are easy. Then the group starts recycling the same three ideas, someone spends five minutes thinking of a dare, and the energy is gone before the game is.

## Who it is for

- Friends at a cafe or restaurant who want something quick and low-key at the table.
- Hostel and dorm nights where the questions can get a little more personal.
- Treks, campfires and beach days, where the dares can be loud and physical.
- Road trips, with seated, talk-and-sing dares that never distract the driver.
- Classrooms and offices, where everything has to stay harmless and quiet.
- House parties, where anything goes, including the 18+ set for groups who switch it on.

The game asks where you are, and the dares change to suit the place.

## What it does

- **A spinning wheel instead of a bottle.** Add everyone's names and spin. A fair-turns option makes sure the same person is not picked over and over.
- **A large question library.** Hundreds of truths and dares, sorted by category, difficulty and place, with an optional mature set for adults.
- **No repeats.** Questions are not shown twice in a game, skips included. Each player gets up to three swaps per turn.
- **Built for one phone.** No accounts, no sign-up, no second device. The game saves itself, so a closed tab is not a lost game.
- **Mid-game changes.** Add or remove players, change the place, or adjust the house rules without starting over.
- **An end-of-game card.** Final scores, truths and dares per player, an MVP, and a few awards.
- **Works offline.** After one visit, the whole game and every question are saved on the device.
- **Installable.** It can be added to a home screen on Android, iPhone and desktop and opens like an app.
- **Community questions.** Anyone can submit a question. Nothing goes live until it is reviewed.
- **A private admin panel.** Install numbers, the full question library to edit or remove, and a review queue for submissions. It is password protected and only works online.

## How it is built

- **Next.js and TypeScript.** One app for the pages and the API.
- **MongoDB.** Stores the question library, with a schema that rejects malformed records and an index that blocks duplicate questions.
- **Plain CSS.** A small design system built on CSS variables, with no UI framework.
- **GSAP and Framer Motion.** The wheel spin, screen transitions and card reveals.
- **A service worker.** Handles offline play and refreshes the saved copy on each deploy.
- **Security.** Input validation with Zod, rate limiting on submissions and admin sign-in, signed short-lived admin sessions, and standard security headers.

Built with pnpm and Node 22.

## Running it locally

You will need Node 20 or newer, pnpm, and a MongoDB database. Without a database the game still runs on a small built-in set of questions.

```bash
git clone https://github.com/Phoenix1531/Truth-Dare-Roulette.git
cd Truth-Dare-Roulette
pnpm install
cp .env.example .env.local
```

Open `.env.local` and fill in:

- `MONGODB_URI`, `MONGODB_DB` and `MONGODB_COLLECTION` for your database.
- `ADMIN_PASSWORD`, at least 10 characters, to switch on the admin panel. Wrap it in quotes if it starts with `#`.

Then prepare the database and start the app:

```bash
pnpm db:setup           # create the collection, its rules and indexes
pnpm seed               # load the built-in questions
pnpm import:questions   # load the question packs in data/questions
pnpm dev                # start at http://localhost:3000
```

Other commands:

```bash
pnpm build && pnpm start   # production build, needed to test offline mode and installing
pnpm lint                  # type check
```

Offline mode and installing only work in the production build, not in `pnpm dev`.
