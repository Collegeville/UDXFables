// The UDXFables persona library: a small, fixed cast that every puzzle names and reuses, so players
// come to know them. Each persona's `needs` are what the bank builder checks answers against: a part
// of an artifact "fails" a persona when it fails one of that persona's needs. Personas are fictional
// composites, with no images of real people.
//
// The cast and the need list are the model behind every answer, so change them with care: the
// build re-checks every puzzle against them and stops if any answer stops being the only one.

'use strict';

// What a persona can need. Which side of the cast has each need (people, the agent, or both) is
// worked out from the personas below, and decides the answer to "who does this change serve?".
const NEEDS = {
  plain: { label: 'plain words, with any jargon explained' },
  prereq: { label: 'what to have before starting' },
  copyable: { label: 'an exact command to copy' },
  'first-success': { label: 'a quick first success' },
  example: { label: 'a worked example' },
  upfront: { label: 'the most important thing first' },
  reference: { label: 'exact details: types, defaults, return values' },
  version: { label: 'which version does what' },
  'next-step': { label: 'a next step after an error' },
  cause: { label: 'the cause of an error' },
  stable: { label: 'names and behavior that stay the same' },
  machine: { label: 'output a program can read' },
  'no-prompt': { label: 'a way to run without answering questions' },
  'not-visual': { label: 'meaning in words, not color, symbols or layout' },
  labels: { label: 'a text label on every control and picture' },
  keyboard: { label: 'a way that does not need a mouse' },
  'one-thing': { label: 'a few choices at a time' },
  impact: { label: 'what the work changed, and for whom' },
  decision: { label: 'the decision that is wanted, and by when' },
  workload: { label: 'who has too much to do, and where help is missing' },
  dates: { label: 'the next dates, and whether they will be met' },
  risk: { label: 'what could go wrong, by name' },
  affects: { label: 'what changes for other teams' },
  everyday: { label: 'what it is, in everyday words' },
  join: { label: 'how to take part' },
  // What an agent needs to build software, and to find and use a tool, beyond what people need.
  spec: { label: 'a written specification, with what “done” means' },
  checkable: { label: 'a test command whose result it can read' },
  'machine-docs': { label: 'documentation a program can read, such as a JSON schema or an OpenAPI file' },
  'agent-guide': { label: 'written instructions for agents, such as an AGENTS.md file or an agent skill' },
};

const PERSONAS = {
  ana: {
    name: 'Ana',
    who: 'a first-year grad student',
    kind: 'human', role: 'user', level: 'first-timer',
    goal: "Get the tool running today for her advisor's project.",
    constraints: "New to the command line. Copies commands exactly as written. Doesn't know the field's jargon yet.",
    needs: ['plain', 'prereq', 'copyable', 'first-success', 'next-step', 'upfront', 'one-thing'],
  },
  leo: {
    name: 'Leo',
    who: 'a lab scientist',
    kind: 'human', role: 'user', level: 'occasional visitor',
    goal: "Rerun last spring's analysis on new data.",
    constraints: 'Uses the tool a few times a year and forgets the details between visits. At home on the command line, but not a programmer.',
    needs: ['example', 'stable', 'next-step', 'upfront', 'one-thing'],
  },
  sam: {
    name: 'Sam',
    who: 'a research software engineer',
    kind: 'human', role: 'developer', level: 'daily power user',
    goal: 'Add support for a new file format to the tool.',
    constraints: 'Knows Python and the domain well, and reads the code. Needs exact behavior: types, defaults, return values, versions.',
    needs: ['reference', 'cause', 'version', 'stable'],
  },
  relay: {
    name: 'Relay',
    who: 'an AI coding agent working for a user',
    kind: 'agent', role: 'user', level: 'daily power user',
    goal: 'Run the tool for its user and report what happened.',
    constraints: "Reads text, not colors, symbols or screen layout. Can't answer questions mid-run. Acts only on what is written down.",
    needs: ['machine', 'no-prompt', 'not-visual', 'next-step', 'cause', 'stable', 'version', 'labels', 'keyboard', 'machine-docs', 'agent-guide'],
  },
  noor: {
    name: 'Noor',
    who: 'a data analyst who uses a screen reader',
    kind: 'human', role: 'user', level: 'weekly user',
    goal: 'Check this week’s results before the team meeting.',
    constraints: 'Hears the page read aloud, and works from the keyboard, not a mouse. Knows the tool well. A picture, a color or an unlabeled button says nothing unless words say it too.',
    needs: ['not-visual', 'labels', 'keyboard', 'upfront'],
  },
  // An agent on the development side. It shares every need an agent has as a user, since it reads
  // text and works unattended too.
  forge: {
    name: 'Forge',
    who: 'an AI coding agent on the development team',
    kind: 'agent', role: 'developer', level: 'daily contributor',
    goal: 'Build and fix features from the team’s tickets, and open changes for review.',
    constraints: 'Works from what is written in the repository and the ticket. Runs commands and reads their output, but can’t ask a colleague mid-task. Finds tools and conventions only where agents look for them.',
    needs: ['spec', 'checkable', 'machine-docs', 'agent-guide', 'reference', 'cause', 'stable', 'version', 'machine', 'no-prompt', 'not-visual', 'labels', 'keyboard'],
  },
  // Stakeholders: the people a project answers to and works with.
  imani: {
    name: 'Imani', who: 'the project’s sponsor', kind: 'human', role: 'sponsor', level: 'reads twice a year',
    goal: 'Decide whether to keep funding the work, and explain why.',
    constraints: 'Has ten minutes. Must be able to tell others what the money changed.',
    needs: ['impact', 'decision'],
  },
  victor: {
    name: 'Victor', who: 'the team’s line manager', kind: 'human', role: 'line manager', level: 'reads every month',
    goal: 'Keep the team healthy, and find help where it is missing.',
    constraints: 'Looks after people on several projects. Doesn’t use the tool.',
    needs: ['workload'],
  },
  mei: {
    name: 'Mei', who: 'the project manager', kind: 'human', role: 'project manager', level: 'reads every week',
    goal: 'Know whether the next date will be met, and what could stop it.',
    constraints: 'Plans several projects that depend on each other.',
    needs: ['dates', 'risk'],
  },
  tomas: {
    name: 'Tomas', who: 'a developer on a neighboring team', kind: 'human', role: 'internal community', level: 'builds on it daily',
    goal: 'Keep their own software working as this one changes.',
    constraints: 'Finds out about changes when something breaks, unless told.',
    needs: ['affects'],
  },
  grace: {
    name: 'Grace', who: 'a teacher who found the project online', kind: 'human', role: 'external community', level: 'new to it',
    goal: 'See whether the class could use it, and lend a hand.',
    constraints: 'Outside the field and the organization. Knows nobody on the team.',
    needs: ['everyday', 'join'],
  },
};

for (const [id, p] of Object.entries(PERSONAS)) {
  for (const n of p.needs) if (!NEEDS[n]) throw new Error(`${id} has an unknown need: ${n}`);
}

// The cast a puzzle is about. Edition 1 (the first four weeks) and most pools use the first four;
// a pool may name others. Puzzles already published keep the cast they were made with.
const FIRST_CAST = ['ana', 'leo', 'sam', 'relay'];

// 'human', 'agent', 'both', or null when no one in the cast has the need.
function sideOf(need, cast = FIRST_CAST) {
  const kinds = new Set(cast.map((id) => PERSONAS[id]).filter((p) => p.needs.includes(need)).map((p) => p.kind));
  return kinds.size === 2 ? 'both' : kinds.has('human') ? 'human' : kinds.has('agent') ? 'agent' : null;
}
for (const n of Object.keys(NEEDS)) if (!sideOf(n, Object.keys(PERSONAS))) throw new Error(`No one in the cast needs ${n}`);

module.exports = { NEEDS, PERSONAS, FIRST_CAST, sideOf };
