# Truth or Dare Roulette
## Product Concept & Implementation Plan

**Product:** Truth or Dare Roulette  
**Category:** Digital Social / Party Game  
**Platform:** Mobile-first Web Application
**Primary Experience:** Single-device, group-based gameplay

---

## 1. The Origin of the Idea

The idea originated from a simple observation about how people actually play Truth or Dare.

Whenever a group of friends decides to play, two recurring problems interrupt the experience.

### Problem 1: The physical selection mechanism

Traditional Truth or Dare requires a bottle, spinner, or some other physical object to randomly select a player.

This creates unnecessary dependency on the environment. What happens when a group is:
- Trekking in a forest?
- Sitting at a restaurant?
- Travelling together?
- Staying in a hostel room?
- Hanging out somewhere without a suitable table or bottle?

The game itself is simple, but the physical mechanism required to play it becomes an unnecessary obstacle.

### Problem 2: Running out of questions

The second and arguably bigger problem is the lack of interesting questions.

A person gets selected, chooses Truth or Dare, and everyone starts thinking about what to ask.

Initially, questions come naturally. But after one or two rounds, the group starts struggling to come up with something interesting.

People spend five to ten minutes brainstorming questions, repeating old ones, or settling for boring challenges.

Eventually, the game loses its momentum.

The problem isn't that people don't enjoy Truth or Dare. It's that they run out of ideas.

---

## 2. The Proposed Solution

Truth or Dare Roulette solves these two problems through three primary mechanisms.

### A. Digital Roulette Wheel

Replace the physical bottle with an animated digital roulette wheel.

- Users add the names of everyone participating.
- The names appear as segments on a circular wheel.
- A spin animation randomly selects one participant.
- The selected player gets to choose Truth or Dare.
- The game maintains turn history to distribute chances fairly.

The wheel recreates the anticipation and randomness of physically spinning a bottle, without requiring any physical object.

### B. Community-Driven Question Library

Build a centralized database of interesting, witty, funny, awkward, embarrassing, creative, and challenging Truth or Dare questions.

Instead of depending on the group to invent questions, the platform supplies them instantly.

Questions should be organized by:
- Truth or Dare.
- Category.
- Difficulty.
- Content rating.
- Environment or gameplay context.
- Language.

The objective is to provide enough variety that groups can play multiple rounds without running out of interesting questions.

### C. Question Uniqueness and History

A major part of the experience is ensuring that questions don't become repetitive.

The application should maintain a local session-level history of questions already displayed.

By default:
- A question should not repeat within the same game session.
- Different players should receive different questions.
- Skipped questions should also be excluded from immediate redisplay.
- Once the eligible question pool is exhausted, the application can notify the group and offer the option to reuse questions.

Users should also have an option to disable question uniqueness and allow repeated questions.

This gives groups control over how they want to play.

---

## 3. The Context-Aware Gameplay System

One additional feature that differentiates this product is adapting questions to the group's current environment.

Truth questions can generally be shared across different situations. However, dares are highly dependent on where people are playing.

For example, asking someone to shout something loudly might be entertaining in an open trekking area but inappropriate in a restaurant or classroom.

Therefore, before starting the game, users can select their current environment.

### Environment categories

| Environment | Dare question direction |
|---|---|
| Restaurant / Cafe | Subtle, socially appropriate challenges |
| Hostel / Bedroom | Funny, embarrassing and personal challenges |
| Outdoor / Trekking | Physical, adventurous and group activities |
| Classroom / College | Creative, harmless and student-oriented challenges |
| Hotel / Indoor gathering | Social, expressive and entertaining challenges |
| Road Trip | Verbal, musical and group-participation challenges |
| Anywhere / General | Universally applicable challenges |

The environment selection primarily affects Dare questions.

Truth questions can remain common across environments unless a specific context-based question category is selected.

### Context-aware question retrieval

For example:

**Environment: Restaurant**

A suitable dare might be:

"Describe your best friend's personality using only three food items."

**Environment: Outdoor / Trekking**

A suitable dare might be:

"Give a dramatic motivational speech to the entire group for 30 seconds."

**Environment: Hostel**

A suitable dare might be:

"Recreate the most embarrassing moment you've experienced in college."

The objective is to make questions relevant to the actual situation rather than blindly generating random challenges.

Users should always be able to skip a question. Environment filtering should also prioritize safety, consent, and respect for bystanders and venue rules.

---

## 4. Community Question Contribution

The question library should not be restricted to questions created by the product owner.

The platform should allow anyone to contribute their own interesting questions.

This creates an opportunity for the question database to grow organically.

### Contribution experience

A separate section of the website should allow users to submit questions.

Required information:
- Question text.
- Type: Truth or Dare.
- Category.
- Difficulty.
- Environment applicability.
- Content rating.
- Language.

No registration should be required for basic submissions.

### Moderation workflow

Every user-submitted question enters a pending state.

**Submission → Pending Review → Approved / Rejected → Published**

Initially, moderation will be performed manually through an internal admin dashboard.

Only approved questions become part of the public question library.

This helps maintain quality, prevent duplicates, and filter out inappropriate or unsafe challenges.

Future improvements can include community voting, reporting, and automated duplicate detection.

---

## 5. Complete Gameplay Flow

The intended user experience should be extremely simple.

1. Open the website.
2. Select Start Playing.
3. Add the names of all participating players.
4. Select the group's environment.
5. Configure optional gameplay preferences, such as difficulty, categories, and question repetition.
6. Start the roulette wheel.
7. The wheel spins and randomly selects a participant.
8. The selected participant chooses Truth or Dare.
9. The question engine retrieves an appropriate question from the database.
10. The question appears in a full-screen card.
11. The player completes the challenge or skips it.
12. The game updates the player's turn history and question history.
13. Spin again.

The entire experience should work using a single phone passed around between participants.

No accounts, registration, room creation, or additional devices should be necessary.

---

## 6. Core Product Features

| Feature | Description | Priority |
|---|---|---|
| Player Management | Add, remove and manage player names | P0 |
| Digital Roulette | Animated random player selection | P0 |
| Truth / Dare Selection | Let selected players choose | P0 |
| Question Library | Curated public question database | P0 |
| Question History | Prevent unwanted repetition | P0 |
| Environment Selection | Adapt dares to surroundings | P0 |
| Question Filters | Category, difficulty and content rating | P1 |
| Question Contribution | Allow public submissions | P1 |
| Admin Moderation | Review and publish questions | P1 |
| Question Skip | Replace unsuitable questions | P0 |
| Offline Question Cache | Continue playing without internet | P1 |
| Sound and Haptics | Improve gameplay immersion | P1 |
| Group Reactions | React to completed challenges | P2 |
| Special Game Modes | Introduce additional gameplay variations | P2 |

P0 represents essential gameplay, P1 represents the initial content platform and quality improvements, and P2 represents future expansion.

---

## 7. Technical Implementation Plan

The product should be built as a lightweight monolithic web application.

There is no requirement for microservices, WebSockets, or complicated real-time infrastructure.

### Recommended technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js + TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Animations | Framer Motion |
| Wheel Rendering | SVG |
| Database | Supabase PostgreSQL |
| Backend | Next.js Route Handlers |
| Validation | Zod |
| Admin Authentication | Supabase Auth |
| Hosting | Vercel |
| Local Persistence | LocalStorage / IndexedDB |
| Offline Support | PWA + Service Worker |

### Core architectural modules

**1. Game Engine**

Responsible for:
- Player management.
- Random selection.
- Turn distribution.
- Game state.
- Round history.
- Question history.

This module should operate primarily on the client.

**2. Question Engine**

Responsible for:
- Retrieving questions.
- Applying Truth / Dare filters.
- Applying environment filters.
- Applying category and difficulty preferences.
- Excluding previously displayed questions.
- Managing fallback when the question pool is exhausted.

**3. Content Management System**

Responsible for:
- Question creation.
- Public submissions.
- Moderation.
- Categories.
- Environment tags.
- Content ratings.

**4. Offline Engine**

Responsible for:
- Caching approved question packs.
- Persisting game state.
- Allowing gameplay without an internet connection.
- Synchronizing pending submissions when connectivity returns.

### Suggested question data model

Each question should contain:

| Field | Description |
|---|---|
| id | Unique question ID |
| content | Actual question |
| type | TRUTH / DARE |
| category | Funny, awkward, deep, etc. |
| difficulty | Easy / Medium / Extreme |
| environment | Applicable environments |
| content_rating | General / Mature |
| language | Question language |
| status | Pending / Approved / Rejected |
| source | Admin / Community |
| created_at | Creation timestamp |

Environment should support multiple values per question rather than restricting a question to exactly one environment.

For example, a general outdoor dare could be applicable to both trekking and road-trip gatherings.

---

## 8. Design Philosophy

Truth or Dare Roulette should feel like a digital party game, not a conventional website.

The product is mobile-first because the natural usage environment is a group of people sharing one phone.

### Visual direction: Midnight Carnival

- Deep purple backgrounds.
- Electric violet accents.
- Coral and pink highlights.
- Bright yellow emphasis.
- Rounded typography.
- Playful avatars.
- Large interactive wheel.
- Smooth animations and transitions.

The two most important screens are the roulette wheel and the question reveal.

The wheel should create suspense, while the question card should immediately become the focus of everyone's attention.

### Essential screens

1. Home / Start Game.
2. Player Setup.
3. Environment Selection.
4. Game Preferences.
5. Roulette Wheel.
6. Player Reveal.
7. Truth or Dare Selection.
8. Question Reveal.
9. Round Recap.
10. Question Contribution.
11. Admin Moderation.

---

## 9. Development Roadmap

### Phase 1 — Build the Game

- Set up Next.js application.
- Implement mobile-first design system.
- Build player management.
- Implement roulette wheel.
- Implement random selection and turn history.
- Build Truth / Dare selection.
- Create initial local question database.
- Implement question history and skip functionality.

**Deliverable:** A fully playable game using local question data.

### Phase 2 — Build the Question Engine

- Set up Supabase.
- Create question and category tables.
- Implement question retrieval APIs.
- Introduce difficulty and category filters.
- Implement environment-based filtering.
- Implement question deduplication.
- Add local caching and offline gameplay.

**Deliverable:** A complete game backed by a centralized question library.

### Phase 3 — Build the Community Platform

- Create question submission interface.
- Implement submission API.
- Create admin authentication.
- Build moderation dashboard.
- Implement approval and rejection.
- Publish approved submissions.

**Deliverable:** A growing community-driven question database.

### Phase 4 — Polish and Launch

- Finalize animations and sound.
- Add haptic feedback.
- Optimize mobile performance.
- Test offline functionality.
- Add basic analytics.
- Deploy the PWA.
- Seed the database with an initial curated question collection.

**Deliverable:** Public launch of Truth or Dare Roulette.

---

## 10. Product Philosophy and Scope

The fundamental principle behind Truth or Dare Roulette is simple:

**Don't let the group run out of fun.**

The product is not intended to replace the social experience of Truth or Dare. It is intended to remove the friction surrounding it.

It replaces the physical bottle with an interactive roulette wheel, replaces brainstorming with a curated question library, prevents repetitive questions through session history, and makes the experience context-aware through environment-based challenges.

The community contribution mechanism ensures that the platform can continuously acquire fresh questions from people who actually enjoy playing the game.

The first release should remain deliberately simple:

- One phone.
- One group.
- One roulette wheel.
- A great question library.
- No unnecessary complexity.

Everything else should support these fundamentals rather than distract from them.

**Truth or Dare Roulette — Spin. Choose. Play.**
