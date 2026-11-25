// Pool: tradeoffs across several personas. Three versions of one artifact: one serves one person at
// another's cost, one the reverse, and one serves both. Marked for review.
'use strict';
const { version } = require('./shape.js');
const b = (key, kind, stage, situation, moral, ...versions) => ({ key, kind, stage, situation, moral, concept: 'tradeoffs', versions });

const BETTER = [
  b('tr-error', 'Error message', 'daily-use', 'Three ways {tool} could report a bad file.', 'Plain and exact can share a line.',
    version('Error 17: header arity 6 != row arity 5 (parser.c:212)', { plain: 'A newcomer can’t tell what is wrong with the file.', 'next-step': 'Nothing says what to do.' }),
    version('Oops! Something is off with your file. Please fix it and try again.', { cause: 'It names no cause.', reference: 'It gives no code, line or count.' }),
    version('Line 14 of samples.csv has 5 values; the first line names 6.\nAdd the missing value, then run this again. (Error 17)')),
  b('tr-output', 'Command output', 'daily-use', 'Three ways {tool} could end a run.', 'Say it for people, and offer it for programs.',
    version('{"rows":1204,"skipped":3,"status":3}', { plain: 'Raw JSON is hard going for a newcomer.', upfront: 'Nothing is said first, in words.' }),
    version('All done! A few rows were skipped, no worries 🙂', { machine: 'A program can’t get the count from this.', cause: 'It doesn’t say why rows were skipped.' }),
    version('3 of 1,204 rows were skipped: they have no date. See skipped.csv.\n(For programs: --json. Exit status 3.)')),
  b('tr-install', 'Install steps', 'install', 'Three install sections.', 'Lead with the common case; link the rest.',
    version('See the 40-page guide for your platform, compiler and library versions.', { 'first-success': 'A newcomer is far from a first result.', plain: 'Most of it will mean nothing to a newcomer.', copyable: 'There is nothing to copy.' }),
    version('Just run the magic installer! It picks everything for you.', { version: 'It doesn’t say which versions it installs.', reference: 'Nothing to build on or pin.' }),
    version('Needs Python 3.10 or later. Then:\n    pip install {tool}\nExact versions of every dependency: versions.txt')),
  b('tr-confirm', 'Command output', 'daily-use', 'Three ways {tool} could delete old results.', 'Guard the person without locking out the program.',
    version('$ {tool} clean\nReally delete 52 files? Type the project name: ', { 'no-prompt': 'An agent can’t answer, so it can’t clean up.' }),
    version('$ {tool} clean\n(done)', { upfront: 'It doesn’t say first what was deleted.', plain: 'A newcomer can’t tell what happened.', 'next-step': 'Nothing says how to get the files back.' }),
    version('$ {tool} clean\nMoved 52 old results to trash/. To bring them back: {tool} restore')),
  b('tr-docs', 'Documentation', 'daily-use', 'Three ways to document replay.', 'One example and one signature: room for both.',
    version('replay(run_id: str, data_dir: Path = "./data") -> Path', { example: 'No worked example to copy.', plain: 'A signature is jargon to a newcomer.' }),
    version('Try it:\n    {tool} replay run-2026-03-14', { reference: 'No types, defaults or return value.' }),
    version('Try it:\n    {tool} replay run-2026-03-14\nreplay(run_id: str, data_dir: Path = "./data") -> Path')),
  b('tr-rename', 'Release note', 'upgrade', 'Three ways to rename an option.', 'Move forward and leave a bridge.',
    version('--output is now --out. The old name stops working today.', { stable: 'Everything that uses the old name breaks today.' }),
    version('--output stays. We will not say what --out is for.', { reference: 'A developer can’t tell what the new option does.', version: 'Nothing says which release has what.' }),
    version('Since 3.0, --out FILE replaces --output. The old name works until 4.0.')),
  b('tr-menu', 'Command-line help', 'daily-use', 'Three versions of the main help text.', 'Show a little, and keep the rest one step away.',
    version('All 64 commands, with every option, in one list:\n  audit, bin, cast, clean, convert, copy, ... (12 more screens)', { 'one-thing': 'Sixty-four commands at once, for someone who needs one.', upfront: 'The common ones are lost among the rest.' }),
    version('open, fit, plot. (That’s all you need!)', { reference: 'The other 61 commands are nowhere to be found.' }),
    version('Most used: open, fit, plot.\nAll 64, with types and defaults: {tool} help --all')),
  b('tr-alert', 'Alert', 'daily-use', 'Three ways to send an alert.', 'An alert has to reach everyone it is for.',
    version('[a red lamp blinks on the dashboard]', { 'not-visual': 'Only someone looking at the lamp, and able to see it, will know.', cause: 'It doesn’t say what is wrong.', labels: 'The lamp has no words.' }),
    version('{"sensor":14,"code":7}', { plain: 'A newcomer can’t tell what happened.', 'next-step': 'Nothing says what to do.' }),
    version('Sensor 14 has no power (code 7). Check its plug, then press Resume.')),
];
const byKey = Object.fromEntries(BETTER.map((x) => [x.key, x]));

// Entries: ['both', key, [two people]] | ['loses', key, version, [three people]] | ['better', key, person]
function question([type, key, arg, people], tool, r, Q) {
  const src = byKey[key];
  if (type === 'both') return { ...Q.both(src, arg, tool, r), concept: 'tradeoffs' };
  if (type === 'loses') return Q.loses(src, arg, people, tool, r);
  return Q.better(src, arg, tool, r);
}
const WEEKS = [
  [[['loses', 'tr-docs', 1, ['ana', 'leo', 'sam']]], [['both', 'tr-rename', ['leo', 'sam']]], [['loses', 'tr-install', 1, ['ana', 'leo', 'sam']]], [['both', 'tr-error', ['ana', 'sam']]], [['loses', 'tr-alert', 1, ['ana', 'sam', 'noor']]], [['both', 'tr-confirm', ['ana', 'relay']]], [['both', 'tr-output', ['ana', 'relay']], ['loses', 'tr-output', 0, ['ana', 'sam', 'relay']], ['both', 'tr-output', ['leo', 'sam']]]],
  [[['loses', 'tr-confirm', 0, ['ana', 'leo', 'relay']]], [['both', 'tr-install', ['ana', 'sam']]], [['loses', 'tr-rename', 1, ['ana', 'leo', 'sam']]], [['both', 'tr-docs', ['leo', 'sam']]], [['both', 'tr-menu', ['leo', 'sam']]], [['both', 'tr-alert', ['ana', 'noor']]], [['both', 'tr-error', ['leo', 'relay']], ['loses', 'tr-error', 1, ['ana', 'leo', 'sam']], ['loses', 'tr-error', 0, ['ana', 'noor', 'sam']]]],
];
const EXTRA = [['loses', 'tr-menu', 1, ['ana', 'noor', 'sam']], ['loses', 'tr-menu', 0, ['ana', 'sam', 'relay']], ['loses', 'tr-install', 0, ['ana', 'sam', 'relay']], ['both', 'tr-alert', ['ana', 'relay']], ['both', 'tr-docs', ['ana', 'sam']]];

module.exports = { key: 'tradeoffs', concept: 'tradeoffs', weeks: 2, review: true, cast: ['ana', 'leo', 'noor', 'sam', 'relay'], moral: 'Look for the version that does not make someone pay for someone else.', FAILURES: [], BETTER, WHO: [], CHANGES: [], WEEKS, EXTRA, question, moralOf: ([, key]) => byKey[key].moral };
