// Pool: what do they need now, and the order of a journey. A `now` question names someone's situation
// and the one need it leaves unmet; exactly one offered help meets it. An `order` question's steps
// each say what must come before; there must be exactly one order that respects them all.
'use strict';
const now = (key, persona, stage, situation, need, why, moral, ...options) => ({ key, persona, stage, situation, need, why, moral, options: options.map(([text, ...meets]) => ({ text, meets })) });
const order = (key, persona, situation, moral, ...steps) => ({ key, persona, situation, moral, steps: steps.map(([text, ...after]) => ({ text, after })) });

const NOW = [
  now('now-stuck-install', 'ana', 'install', 'Ana typed the install command and got “command not found”. The page says nothing about what must be there first.', 'prereq', 'The command failed because something it depends on is missing.', 'Before the first step comes step zero.',
    ['A list of what to install first, with a command to check each', 'prereq'], ['The full list of options, with types and defaults', 'reference'], ['The history of releases and what each changed', 'version'], ['An option that prints results as JSON', 'machine']),
  now('now-first-hour', 'ana', 'first-run', 'Ana has installed {tool} and has an hour before class. She wants to know whether it will work for her at all.', 'first-success', 'One working result now would tell her; everything else can wait.', 'Let people win early.',
    ['A command that runs on sample data and shows a result', 'first-success'], ['A chapter on how the file format works', 'reference'], ['A note on which version added which command', 'version'], ['A way to run without any questions', 'no-prompt']),
  now('now-back-again', 'leo', 'daily-use', 'Leo last used {tool} in spring, and knows what to do with the new data, but not how the command goes.', 'example', 'One line to copy and change would bring it all back.', 'A returning user needs a reminder, not a course.',
    ['A worked example of the same analysis', 'example'], ['A tour for first-time users', 'first-success'], ['The type of each argument', 'reference'], ['A list of what to install first', 'prereq']),
  now('now-error-end', 'leo', 'get-help', 'Leo’s run stopped. The message says exactly what was wrong with the file, and then ends.', 'next-step', 'The cause is known; what to do about it is not.', 'A diagnosis is not a treatment.',
    ['A line saying what to try', 'next-step'], ['A more exact description of the cause', 'cause'], ['A reference for the file format', 'reference'], ['The version that found the problem', 'version']),
  now('now-renamed', 'leo', 'upgrade', 'Leo’s command from last year no longer works. The option in it has a new name.', 'stable', 'What Leo learned should have kept working.', 'What people have learned is part of the product.',
    ['The old name kept working as an alias', 'stable'], ['A longer tutorial', 'first-success'], ['An explanation of each technical word', 'plain'], ['A list of every type', 'reference']),
  now('now-build-on', 'sam', 'contribute', 'Sam is writing a plugin and has the tutorial open. It shows three nice examples of calls.', 'reference', 'Examples show some calls; a plugin has to handle all of them.', 'Examples start a plugin; a reference finishes it.',
    ['Each function’s types, defaults and return values', 'reference'], ['A fourth worked example', 'example'], ['Plainer wording in the tutorial', 'plain'], ['A shorter page', 'one-thing']),
  now('now-which-release', 'sam', 'get-help', 'A user reports that merge drops columns. Sam cannot repeat it and suspects it depends on what they have installed.', 'version', 'Without knowing which release does what, Sam is guessing.', 'First ask which version; make it easy to answer.',
    ['A list of which releases have the problem', 'version'], ['A friendlier report form', 'plain'], ['A sample report', 'example'], ['A quicker way to install', 'first-success']),
  now('now-why-failed', 'sam', 'daily-use', 'Sam’s nightly run failed. The log says “failed, try again later”.', 'cause', 'Trying again will not help until it is clear what went wrong.', '“Try again” is not a reason.',
    ['The cause of the failure, in the log', 'cause'], ['A worked example of a run', 'example'], ['An animated progress bar'], ['A shorter log with fewer choices', 'one-thing']),
  now('now-agent-asked', 'relay', 'daily-use', 'Relay started a cleanup for its user. The tool is showing “Delete 52 files? [y/N]”.', 'no-prompt', 'It cannot answer, so nothing more will happen.', 'A question needs someone to ask.',
    ['An option to go ahead without asking', 'no-prompt'], ['A clearer picture of the files'], ['A worked example', 'example'], ['A glossary', 'plain']),
  now('now-agent-symbols', 'relay', 'daily-use', 'Relay has to tell its user which step failed. The tool printed “● ● ○ ●”.', 'not-visual', 'The answer is there, but only for eyes.', 'Say it in words, and everyone can pass it on.',
    ['The state of each step in words', 'not-visual'], ['Larger symbols'], ['A list of options with types', 'reference'], ['A quick tour', 'first-success']),
  now('now-jargon', 'ana', 'discover', 'Ana is deciding whether {tool} is for her. The page opens with “a declarative orchestration layer for heterogeneous tensors”.', 'plain', 'She can’t tell what it does, so she can’t tell whether she needs it.', 'If they can’t tell what it is, they can’t tell it is for them.',
    ['One sentence saying what it does, in everyday words', 'plain'], ['Each function’s signature', 'reference'], ['Results as JSON', 'machine'], ['A list of changes by version', 'version']),
  now('now-buried', 'leo', 'daily-use', 'Leo opens the weekly report between two meetings. Page 1 is thanks, page 2 is history, and the warning about Leo’s data is on page 9.', 'upfront', 'There is a minute to read, and the part that matters is on page 9.', 'Lead with what they came for.',
    ['The warning at the top of page 1', 'upfront'], ['The exact types in each table', 'reference'], ['A version number on each page', 'version'], ['The report as JSON', 'machine']),
];

const ORDER = [
  order('order-first-day', 'ana', 'Ana’s first day with {tool}.', 'People arrive one step at a time.',
    ['Reads one sentence saying what it does'], ['Checks that she has what it needs', 0], ['Installs it', 1], ['Runs it on the sample data', 2]),
  order('order-return', 'leo', 'Leo comes back after half a year.', 'Returning is a journey of its own.',
    ['Remembers doing this analysis before'], ['Finds last spring’s run in the list', 0], ['Repeats that run on the new data', 1], ['Compares the two results', 2]),
  order('order-problem', 'sam', 'Sam meets a problem in {tool} and ends up fixing it.', 'Every fix began as someone’s confusion.',
    ['Sees a wrong result'], ['Finds the smallest file that shows it', 0], ['Reports it with that file', 1], ['Opens a pull request that refers to the report', 2]),
  order('order-upgrade', 'leo', 'Leo upgrades {tool}.', 'Look before, and check after.',
    ['Reads what the upgrade will change'], ['Backs up the projects before going on', 0], ['Upgrades', 1], ['Checks that an old project still opens', 2]),
  order('order-agent', 'relay', 'Relay runs {tool} for its user.', 'Trust is the last step, not the first.',
    ['Reads how to run it without questions'], ['Runs it with those options', 0], ['Reads the exit status and the cause of any failure', 1], ['Reports to its user what happened', 2]),
  order('order-contribute', 'ana', 'From newcomer to contributor.', 'Contributors are grown from users.',
    ['Uses it every week and knows her way around'], ['Answers a newcomer’s question', 0], ['Corrects the page that confused them both', 1], ['Is thanked in the release notes for that correction', 2]),
];

// Two weeks: Mon, Tue, Thu, Sat ask what is needed now; Wed and Fri an order; Sunday an order and two needs.
const WEEKS = [
  [['now-jargon'], ['now-back-again'], ['order-first-day'], ['now-why-failed'], ['order-return'], ['now-agent-asked'], ['order-upgrade', 'now-renamed', 'now-buried']],
  [['now-stuck-install'], ['now-error-end'], ['order-agent'], ['now-build-on'], ['order-contribute'], ['now-agent-symbols'], ['order-problem', 'now-which-release', 'now-first-hour']],
];

module.exports = { key: 'journey', concept: 'journey', weeks: 2, moral: 'What people need depends on where they are.', NOW, ORDER, WEEKS, FAILURES: [], BETTER: [], WHO: [], CHANGES: [] };
