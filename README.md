# UDXFables

Who is it for, and what do they need right now? A daily puzzle about user and developer experience (UDX). AI is not taking this work over. As AI automates more of the mechanics of building software, UDX becomes a larger part of what people do, working with AI: deciding who a product is for and what they need. Those builders and users now include AI agents as well as people. AI can produce a polished README, error message or API in seconds, but it does not know whether a particular person, or agent, can succeed with it. Part of the Fables family, built on [FablesCore](https://github.com/Collegeville/FablesCore).

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play UDXFables](https://collegeville.github.io/UDXFables/).

## How it plays

Each puzzle shows a small piece of a product's experience (README excerpts, install steps, error messages, command-line help and output, docstrings, release notes) and names who is using it.

| Label | Asks |
| --- | --- |
| Tap it | Tap the part that lets the named person down. |
| Pick one | Which version works better for them? |
| Who | Which person does this piece serve well? |
| Who gains | Does a change serve the people, the agent, both, or neither? |

The week climbs: Monday Who, Tuesday Pick one, Wednesday an error message, Thursday first contact (install and first run), Friday consistency, Saturday the agent's needs, and a Sunday capstone with three questions on one artifact. A person trips on one part, the agent on another, and then the player weighs a fix for the agent's problem. Every answer is a tap. Two tries per question, or one when there are only two choices. Every day ends with a one-line moral.

Each puzzle shows a journey stage: Discover, Install, First run, Daily use, Get help, Contribute.

## The cast

`tools/personas.js` holds the persona library: fictional personas, each with a goal, constraints and a list of needs.

- **Ana**, a first-year grad student: a person, a user, a first-timer.
- **Leo**, a lab scientist: a person, a user, an occasional visitor.
- **Sam**, a research software engineer: a person, a developer, a daily power user.
- **Relay**, an AI coding agent working for a user: an agent, a user, a daily power user.

Pools add **Noor**, a data analyst who uses a screen reader, **Forge**, an AI coding agent on the development team, and five stakeholders: a sponsor, a line manager, a project manager, a developer on a neighboring team and a teacher from outside.

## Nothing is a matter of taste: every answer follows from the cast

Every piece of an artifact in `tools/artifacts.js` lists the needs it fails, with a note saying why; every version, artifact and change does the same. `tools/build-bank.js` keeps a question only when exactly one choice fits the named person's needs, and stops if a hand-written answer disagrees. Whether a change serves the people, the agent or both is worked out from which side of the cast has the needs it meets. The tests re-derive every answer on their own.

So the answers are only as good as the persona model. Puzzles that involve the agent are marked for review. Open `review.html` from Finder to read them with their answers and explanations. The publish step does not copy that page to the site.

## The bank

`node tools/build-bank.js` (under a second) writes `puzzles/bank.js`. With every pool below, it now holds 182 days of daily puzzles, from 2026-11-23 through 2027-05-23, and 158 Unlimited questions. The first edition is four weeks of daily puzzles (28 days, 36 questions) from 2026-11-23, and 60 Unlimited questions across six concepts: know your persona, clarity and order, errors that help, first contact, consistency, and agent needs. No artifact appears twice in a week. Tool names (gridmerge, specfit, ...) are fictional.

Later material comes in **pools**, one file each in `tools/pools/` and listed in `tools/pools/index.js`. A pool is drawn only from its own artifacts and adds weeks of daily puzzles, plus Unlimited puzzles at the end of that list. The pools' days are interleaved from 2026-12-21: each week takes one day for each weekday level, from whichever pool has used the smallest share of its days, so every week climbs to a Sunday capstone, mixes several pools (the agents' among them), and never repeats an artifact, so adding a pool never changes an earlier puzzle (`test/fixtures/bank-v1.json` pins the first edition). Within a pool no question is asked twice, and no flaw in an artifact is asked about twice. Pools so far:

1. **Transitions:** upgrades, migrations and deprecations.
2. **Community:** asking for help, answering, reporting a problem, contributing.
3. **Accessibility:** pictures and controls without labels, mouse-only actions, meaning carried by color, and too many choices at once. Adds **Noor**, a data analyst who uses a screen reader, to the cast; earlier puzzles keep the cast they were made with. The whole pool is marked for review.
4. **Screens:** simple drawn screens and web pages, tapped piece by piece. Two weeks, marked for review.
5. **Journey:** what someone needs at this moment, and the order of the steps. Two weeks.
6. **Stakeholders:** status reports, roadmaps, funding updates and announcements, read by a sponsor, a line manager, a project manager, and people on neighboring teams and outside. Adds five people to the cast. Two weeks, marked for review.
7. **Tradeoffs:** versions that serve one person at another’s cost, and the one that serves both. Two weeks, marked for review.
8. **Agents that build:** **Forge**, an AI coding agent on the development team, needs a written specification with what “done” means, tests it can run and read, documentation a program can read (a JSON schema, an OpenAPI file) and instructions written for agents (an AGENTS.md file, an agent skill). The last two also help Relay find and use a tool. Two weeks, marked for review.

## Phases

- **Phase 1:** text artifacts, the persona library, the Tap it, Pick one, Who and Who gains questions, and concepts 1 to 6.
- **Phases 2 and 3:** added as pools (above): transitions, community, accessibility, drawn screens, journeys, stakeholders and tradeoffs.

## Preview

In GitHub Desktop, choose **Repository > Show in Finder** and double-click `index.html`. Add `?date=2026-11-28` to the address for an agent puzzle, or `?date=2026-11-29` for a Sunday capstone.

## Publishing and FablesCore

As for the other Fables games: `.github/workflows/publish.yml` tests, builds `dist/` with only daily puzzles through today, and deploys to GitHub Pages every day and on every push to `main` (one-time setup: **Settings > Pages**, source **GitHub Actions**). The `fables-core` folder is FablesCore, kept current by the **Update FablesCore** workflow (one-time setup: **Settings > Actions > General**, allow Actions to create pull requests).

## Tests

`npm test` (Node 20 or later): every need belongs to someone in the cast; artifacts use only known needs; each answer is re-derived from the personas and is the only one that fits; every puzzle involving the agent is flagged; the committed bank is what the builder makes; the week climbs to a Sunday capstone; no artifact repeats within a week; and the published site holds only puzzles through today.

## License

Code is under the [MIT License](LICENSE). Documents, written content, images, audio, and video are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); see [LICENSE-CONTENT](LICENSE-CONTENT). © 2026 Michael A. Heroux.

## Image policy

No photos or likenesses of any real person, living or dead, appear in this repo or on anything built from it. All images are created together with Claude, so Michael A. Heroux owns them and they are licensed CC BY 4.0. The only exception is Michael himself: his standard professional portrait and an occasional informal photo. Any other exception needs Michael's explicit approval for that specific case. Future contributors, including AI coding sessions, must follow this policy.
