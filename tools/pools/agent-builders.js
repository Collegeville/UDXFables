// Pool: agents on the development side. Forge, an AI coding agent on the team, builds from what is
// written down: a specification with what "done" means, tests it can run and read, documentation a
// program can read (a JSON schema, an OpenAPI file), and instructions written for agents (an
// AGENTS.md file, an agent skill). The last two also help Relay find and use a tool. Marked for review.
'use strict';
const { part, fix, version, change } = require('./shape.js');

const FAILURES = [
  {
    key: 'ab-contributing', kind: 'Contributing guide', stage: 'contribute', moral: 'Write the house rules where every new contributor will look, agents included.',
    parts: [
      part('# Contributing to {tool}'),
      part('Architecture: an idempotent DAG of stages behind a thin shim.', ['plain'],
        'Four unexplained terms in one line: a newcomer can’t tell how the parts fit.',
        fix('Say it plainly: each step reads a file and writes a new one, and steps can be rerun safely.', ['plain'])),
      part('Coding agents: there are no instructions for you. Do what the people do.', ['agent-guide'],
        'An agent can’t watch the people. Setup, tests and conventions have to be written where agents look.',
        fix('Add an AGENTS.md file: the setup command, the test command, the style check, and what never to edit by hand.', ['agent-guide'])),
      part('To see how a past fix was done, search the history yourself.', ['example'],
        'Someone who contributes twice a year needs one past fix pointed out.',
        fix('Link one: pull request 188 shows a typical fix, with its test.', ['example'])),
      part('Pull requests need one approving review.'),
    ],
  },
  {
    key: 'ab-ticket', kind: 'Ticket', stage: 'contribute', moral: 'A ticket says what to build only when it says what done means.',
    parts: [
      part('Ticket 412: export is slow'),
      part('Make it faster, as we discussed in the meeting.', ['spec'],
        'The meeting isn’t in the ticket. Nothing says how fast is fast enough, or how anyone would check.',
        fix('Say what done means: exporting 10,000 rows takes under 2 seconds, checked by test_export_speed.', ['spec', 'checkable'])),
      part('Background: the exporter flushes through the buffered sink of the IO layer.', ['plain'],
        'Unexplained internals, so a newcomer can’t follow the background.',
        fix('Say it plainly: export writes the file in small pieces, and each piece waits for the disk.', ['plain'])),
      part('Last time this happened, someone fixed it somehow.', ['example'],
        'The earlier fix would show how; nobody has linked it.',
        fix('Link it: the fix for ticket 287 did the same for import.', ['example'])),
      part('Assigned to: the export team.'),
    ],
  },
  {
    key: 'ab-tests', kind: 'Test guide', stage: 'contribute', moral: 'A test result has to reach whoever made the change, in a form they can read.',
    parts: [
      part('## Running the tests'),
      part('Open the test dashboard and check that every bar is green.', ['not-visual', 'checkable'],
        'Colored bars on a dashboard are no result for an agent: it needs a command, and an answer in words and in the exit status.',
        fix('Run make test. It prints “41 passed, 1 failed: test_merge” and exits with status 1 when anything fails.', ['not-visual', 'checkable', 'machine'])),
      part('The suite is hermetic and runs under the fixture harness.', ['plain'],
        'A newcomer can’t tell what that means for them.',
        fix('Say it plainly: the tests use their own sample files and never touch yours.', ['plain'])),
      part('Write new tests the way the old ones are written.', ['example'],
        'Point to one. Someone who rarely writes tests here can’t guess which is typical.',
        fix('Point to one: tests/test_merge.py is a good model.', ['example'])),
    ],
  },
  {
    key: 'ab-api', kind: 'API documentation', stage: 'daily-use', moral: 'Document an interface twice: once for people, once for programs.',
    parts: [
      part('{tool} web API'),
      part('Documented only as web pages, with diagrams.', ['machine-docs'],
        'An agent writing code against the API has to scrape pages and guess at types.',
        fix('Publish openapi.json with every endpoint, its parameters and its responses.', ['machine-docs'])),
      part('Every endpoint is described in the vocabulary of its designers.', ['plain'],
        'A newcomer can’t tell what an endpoint is for.',
        fix('Open each endpoint with one plain sentence: “Lists the runs you can see.”', ['plain'])),
      part('No sample request is shown.', ['example'],
        'A returning user needs one call to copy and change.',
        fix('Show one: GET /runs?since=2026-01-01, and its answer.', ['example'])),
    ],
  },
  {
    key: 'ab-help', kind: 'Command-line help', stage: 'daily-use', moral: 'Let a program ask a tool what it can do.',
    parts: [
      part('$ {tool} --help'),
      part('All 40 commands, in one long list, in no particular order.', ['one-thing'],
        'Forty commands at once, when most people need four.',
        fix('Show the five most used, and {tool} help all for the rest.', ['one-thing'])),
      part('There is no help a program can read: no JSON, no list of commands and options.', ['machine-docs'],
        'An agent using the tool has to parse prose meant for people.',
        fix('Add {tool} help --json: every command, option, type and default.', ['machine-docs', 'reference'])),
      part('Run {tool} help COMMAND for the details of one command.'),
    ],
  },
  {
    key: 'ab-listing', kind: 'Package listing', stage: 'discover', moral: 'A tool that agents can’t find is a tool their users won’t use.',
    parts: [
      part('{tool} on the package index'),
      part('Description: “A synergistic pipeline orchestration substrate.”', ['plain'],
        'A newcomer can’t tell what it does.',
        fix('Say it: “{tool} turns instrument files into tables.”', ['plain'])),
      part('No agent skill or tool description is published. An agent asked to use {tool} has to guess how.', ['agent-guide'],
        'Agents look for a skill or a tool description; without one they guess at commands.',
        fix('Publish a skill: a SKILL.md saying when to use {tool}, its commands, and how to read its results.', ['agent-guide', 'machine-docs'])),
      part('Install: pip install {tool}'),
      part('The example notebook was removed.', ['example'],
        'An occasional user loses the one worked example there was.',
        fix('Put a short worked example back on the listing.', ['example'])),
    ],
  },
  {
    key: 'ab-design', kind: 'Design document', stage: 'contribute', moral: 'A goal you can’t test is a wish.',
    parts: [
      part('# Design: a cache for repeat queries'),
      part('Goal: make things better for users.', ['spec'],
        'Nothing in it could be built to, or checked.',
        fix('List what it must do, each with a test: a repeat query returns in under 50 ms; the cache never holds more than 1 GB.', ['spec', 'checkable'])),
      part('It uses LRU eviction with write-through.', ['plain'],
        'Jargon a newcomer can’t unpack.',
        fix('Say it plainly: when the cache is full it drops what was used longest ago, and every change is saved at once.', ['plain'])),
      part('How much faster a typical query gets is left for you to try.', ['example'],
        'One worked example of a query before and after would show it to a returning reader.',
        fix('Show one: a monthly report took 4 seconds, and with the cache takes 0.1.', ['example'])),
    ],
  },
  {
    key: 'ab-build', kind: 'Build output', stage: 'daily-use', moral: 'Say in words what happened, and say it in the exit status too.',
    parts: [
      part('$ make check'),
      part('✓ ✓ ✗ ✓ ✓  (red means failed)', ['not-visual'],
        'Symbols and a color: an agent can’t tell from this which check failed.',
        fix('Print “4 passed, 1 failed: lint” and exit with status 1.', ['not-visual', 'checkable', 'machine'])),
      part('Checks: lint, typecheck, then the unit suite.', ['plain'],
        'A newcomer can’t tell what each check is for.',
        fix('Say it plainly: style first, then whether the pieces fit together, then the tests.', ['plain'])),
      part('To check one part only, set ONLY to its name.', ['example'],
        'Someone back after months needs to see the whole command once.',
        fix('Show it: make check ONLY=lint.', ['example'])),
    ],
  },
];

const BETTER = [
  { key: 'ab-b-agents', kind: 'Repository file', stage: 'contribute', situation: 'Two ways to tell coding agents how to work in this repository.', moral: 'Agents read what is written for them.',
    versions: [
      version('(Nothing for agents. They read the README written for people,\nwhich starts with the project’s history.)', { 'agent-guide': 'Nothing is written for agents, so setup, tests and conventions are guesses.' }),
      version('AGENTS.md\n  Setup:   make setup\n  Test:    make test   (exit 0 means everything passed)\n  Style:   make lint before every commit\n  Never edit files in generated/ by hand.'),
    ] },
  { key: 'ab-b-ticket', kind: 'Ticket', stage: 'contribute', situation: 'Two tickets for the same work.', moral: 'Done is a test, not a feeling.',
    versions: [
      version('Improve the import.', { spec: 'Improve how, and when is it finished?', checkable: 'Nothing says how the work would be checked.' }),
      version('Import: accept .tsv files as well as .csv.\nDone when tests/test_import_tsv.py passes and the docs list .tsv.'),
    ] },
  { key: 'ab-b-config', kind: 'Documentation', stage: 'daily-use', situation: 'Two ways to document the settings file.', moral: 'A schema is documentation a program can check.',
    versions: [
      version('Settings live in {tool}.toml. Most are what you would expect,\nand the defaults are sensible.', { 'machine-docs': 'There is nothing a program can read to know the settings, their types or defaults.' }),
      version('{tool}.schema.json describes every setting:\n  { "threads": { "type": "integer", "default": 4, "minimum": 1 },\n    "out":     { "type": "string",  "default": "results/" } }'),
    ] },
  { key: 'ab-b-skill', kind: 'Package listing', stage: 'discover', situation: 'Two ways to help agents use {tool}.', moral: 'Make the tool easy to find for those who search by reading.',
    versions: [
      version('Agents: see our website for everything you need.', { 'agent-guide': 'A website made for people, with nothing written for agents to find and follow.' }),
      version('skills/{tool}/SKILL.md\n  Use {tool} to turn instrument files into tables.\n  Commands: {tool} convert FILE, {tool} merge A B --out C\n  Results: a CSV file; exit status 0 on success.'),
    ] },
  { key: 'ab-b-both', kind: 'Documentation', stage: 'daily-use', situation: 'Three ways to document the run command.', moral: 'Write it for people, and publish it for programs.',
    versions: [
      version('run.schema.json\n  { "input": "string", "threads": "integer (default 4)", "returns": "path" }', { plain: 'A schema alone is hard going for a newcomer.', example: 'No worked example.' }),
      version('To run an analysis, give it your data file:\n    {tool} run data.csv\nIt writes the results next to the file.', { 'machine-docs': 'Nothing a program can read.', reference: 'No types or defaults.' }),
      version('To run an analysis, give it your data file:\n    {tool} run data.csv\nIt writes the results next to the file.\nFor programs: run.schema.json lists every option, type and default.'),
    ] },
];

const WHO = [
  { key: 'ab-w-agentsmd', kind: 'Repository file', stage: 'contribute', moral: 'Instructions for agents are a new kind of documentation, with its own readers.',
    text: 'AGENTS.md\n  Setup: make setup.  Test: make test (exit 0 = pass; failures name the test).\n  Interfaces: see api/openapi.json and {tool}.schema.json.\n  Done means: the ticket’s tests pass and make lint is clean.',
    fails: { plain: 'Commands, exit statuses and file names with no explanation: hard going for Ana.', example: 'No worked example for Leo.', upfront: 'It doesn’t open with what the tool is for.' } },
  { key: 'ab-w-tour', kind: 'Getting started guide', stage: 'first-run', moral: 'A friendly tour can leave out everyone who can’t see it.',
    text: 'Welcome! Here’s a quick tour.\n  [picture: the main window, with the Run button circled]\nClick Run, and watch the bar turn green.\nExample: open sample.csv, click Run, and you’ll see 12 rows.',
    fails: { 'not-visual': 'The tour is pictures and colors, which Forge and Relay can’t see.', keyboard: 'It needs a mouse.', reference: 'No exact details for Sam.' } },
];

const CHANGES = [
  change('ab-c-agentsmd', 'Add an AGENTS.md with the setup, test and style commands.', ['agent-guide']),
  change('ab-c-openapi', 'Publish openapi.json for the web API.', ['machine-docs']),
  change('ab-c-done', 'Write in every ticket what “done” means, with the test that checks it.', ['spec', 'checkable']),
  change('ab-c-example', 'Add a worked example to every how-to page.', ['example']),
  change('ab-c-skill', 'Publish an agent skill that explains when and how to use the tool.', ['agent-guide']),
];

const byKey = Object.fromEntries([...FAILURES, ...BETTER, ...WHO, ...CHANGES].map((x) => [x.key, x]));
// Entries: ['who', key] | ['better', key, person] | ['failure', key, person] | ['both', key, [two]] | ['gains', key, people]
function question([type, key, arg], tool, r, Q) {
  const src = byKey[key.split('#')[0]];
  if (type === 'who') return Q.who(src, tool, r);
  if (type === 'better') return Q.better(src, arg, tool, r);
  if (type === 'failure') return Q.failure({ ...src, concept: 'builders' }, arg, tool);
  if (type === 'both') return { ...Q.both(src, arg, tool, r), concept: 'builders' };
  const c = key.includes('#') ? { key: `${src.key}#fix${key.split('#')[1]}`, text: `A fix: ${src.parts[Number(key.split('#')[1])].fix.text}`, meets: src.parts[Number(key.split('#')[1])].fix.meets } : src;
  return { ...Q.gains(c, arg, tool, r, { stage: src.stage ?? 'contribute' }), concept: 'builders' };
}

const WEEKS = [
  [[['who', 'ab-w-agentsmd']], [['better', 'ab-b-ticket', 'forge']], [['failure', 'ab-ticket', 'forge']], [['failure', 'ab-tests', 'ana']], [['failure', 'ab-api', 'forge']], [['gains', 'ab-c-example', ['leo', 'forge', 'relay']]],
    [['failure', 'ab-contributing', 'ana'], ['failure', 'ab-contributing', 'forge'], ['gains', 'ab-contributing#2', ['leo', 'forge', 'sam']]]],
  [[['who', 'ab-w-tour']], [['better', 'ab-b-agents', 'forge']], [['failure', 'ab-design', 'forge']], [['failure', 'ab-help', 'relay']], [['both', 'ab-b-both', ['ana', 'forge']]], [['failure', 'ab-listing', 'relay']],
    [['failure', 'ab-build', 'leo'], ['failure', 'ab-build', 'forge'], ['gains', 'ab-build#1', ['ana', 'forge', 'leo']]]],
];
const EXTRA = [
  ['failure', 'ab-tests', 'forge'], ['failure', 'ab-api', 'ana'], ['failure', 'ab-ticket', 'ana'], ['failure', 'ab-design', 'ana'], ['failure', 'ab-help', 'ana'],
  ['failure', 'ab-listing', 'leo'], ['failure', 'ab-build', 'ana'], ['better', 'ab-b-config', 'forge'], ['better', 'ab-b-skill', 'relay'],
  ['gains', 'ab-c-openapi', ['sam', 'forge', 'leo']], ['gains', 'ab-c-done', ['ana', 'forge', 'leo']], ['gains', 'ab-c-agentsmd', ['ana', 'leo', 'forge']], ['gains', 'ab-c-skill', ['ana', 'sam', 'relay']],
];

module.exports = {
  key: 'agent-builders', concept: 'builders', weeks: 2, review: true, cast: ['ana', 'leo', 'sam', 'forge', 'relay'],
  moral: 'Agents build from what is written down; write it down.', FAILURES, BETTER, WHO, CHANGES, WEEKS, EXTRA, question,
  moralOf: ([, key]) => byKey[key.split('#')[0]].moral,
};
