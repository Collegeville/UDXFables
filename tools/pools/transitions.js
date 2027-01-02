// Pool: upgrades, migrations and deprecations. What a change in the software asks of the people and
// the agents who already depend on it.
'use strict';
const { part, fix, version, change } = require('./shape.js');

module.exports = {
  key: 'transitions', concept: 'transitions', weeks: 4,
  moral: 'A change is finished when the people who depend on it have crossed over.',

  FAILURES: [
    {
      key: 'migrate-config', kind: 'Migration guide', stage: 'upgrade', moral: 'A migration guide that skips the mapping is only an announcement.',
      parts: [
        part('# Moving your settings from {tool} 1 to {tool} 2'),
        part('Port your settings to the new TOML schema.', ['plain', 'copyable'],
          '“TOML schema” is never explained, and there is no command to run.',
          fix('Give the command: {tool} migrate-settings. Say that it writes your settings in the new format, called TOML.', ['plain', 'copyable'])),
        part('Old keys map to new keys in the obvious way.', ['reference'],
          'Nothing lists which old key becomes which new one, or what the new defaults are.',
          fix('Add a table of every old key, its new name, type and default.', ['reference'])),
        part('The tool asks you to confirm each key it moves.', ['no-prompt'],
          "An agent can't answer a question for every key, so the migration never finishes.",
          fix('Give one command that moves every key without asking: {tool} migrate-settings --yes.', ['no-prompt', 'copyable'])),
        part('Your old file is kept as ~/.{tool}rc.bak.'),
      ],
    },
    {
      key: 'deprecation-output', kind: 'Command output', stage: 'upgrade', moral: 'A warning is only useful to someone who can tell what it warns about.',
      parts: [
        part('$ {tool} convert run1.raw --fast'),
        part('DeprecationWarning: legacy kwarg shim invoked', ['plain'],
          'Nothing a newcomer typed is called a “kwarg” or a “shim”; the warning never mentions --fast.',
          fix('Say it in the words the user typed: “--fast is going away. Use --quick instead.”', ['plain', 'next-step'])),
        part('The replacement takes different arguments.', ['reference'],
          'Which arguments, of what type, with what defaults? A developer has nothing to change the call to.',
          fix('Show the new signature: --quick takes a level from 1 to 3 (default 1).', ['reference'])),
        part('(Lines in orange need your attention.)', ['not-visual'],
          "An agent reads text, not orange. The lines that matter need a word in front of them.",
          fix('Start each such line with “ACTION:” and say what to do.', ['not-visual', 'next-step'])),
        part('wrote run1.csv (1,204 rows)'),
      ],
    },
    {
      key: 'breaking-notes', kind: 'Release note', stage: 'upgrade', moral: '“Modernized” is what it meant to the author, not to the reader.',
      parts: [
        part('# {tool} 3.0'),
        part('We modernized the I/O stack and dropped the legacy shims.', ['plain'],
          "A newcomer can't tell whether anything they do is affected.",
          fix('Say what changes for a user: “Files ending in .dat can no longer be read; convert them first.”', ['plain'])),
        part('load() now returns something more convenient.', ['reference'],
          'A developer needs the new return type, not a promise that it is nicer.',
          fix('State it: load() returns a Table; in 2.x it returned a list of rows.', ['reference', 'version'])),
        part('Removed commands are shown crossed out in the picture on our website.', ['not-visual'],
          'A picture of crossed-out names tells an agent nothing.',
          fix('List the removed commands as text.', ['not-visual'])),
        part('Upgrade with: pip install --upgrade {tool}'),
      ],
    },
    {
      key: 'old-results', kind: 'Upgrade guide', stage: 'upgrade', moral: 'Old data is part of the product.',
      parts: [
        part('## Result files made before 2.0'),
        part('Re-encode old files with the convert-old subcommand before use.', ['plain', 'copyable'],
          '“Re-encode” and “subcommand” are never explained, and there is no command to copy.',
          fix('Give it: {tool} convert-old results/ (this rewrites the files in the 2.0 format).', ['plain', 'copyable'])),
        part('To compare an old run with a new one, use {tool} compare and the names of the two runs.', ['example'],
          'Someone back after a year has forgotten what a run name looks like. One worked comparison would do it.',
          fix('Show one: {tool} compare run-2025-04-02 run-2026-04-02.', ['example', 'copyable'])),
        part('A wizard then asks about each file in turn.', ['no-prompt'],
          'Questions file by file stop an unattended run.',
          fix('Accept the answers once, as flags or in a settings file.', ['no-prompt'])),
        part('Files made with 2.0 or later open as they are.'),
      ],
    },
    {
      key: 'api-rename', kind: 'Upgrade guide', stage: 'upgrade', moral: 'Silence that looks like success is the costliest kind of change.',
      parts: [
        part('fit_model() is now fit(). Added in 2.4; fit_model() stops working in 3.0.'),
        part('The arguments have been tidied up.', ['reference'],
          'A developer needs each argument, its type and its default, old and new.',
          fix('List the old and new arguments side by side, with types and defaults.', ['reference'])),
        part('In your notebooks, change the calls to match.', ['example'],
          'No before-and-after example for someone who writes these calls twice a year.',
          fix('Show one: fit_model(data, 3) becomes fit(data, degree=3).', ['example'])),
        part('After 3.0, the old name does nothing and exits with status 0.', ['machine'],
          'Status 0 tells a program that the fit ran. Nothing ran.',
          fix('Exit with status 2, and say to call fit() instead.', ['machine', 'next-step'])),
      ],
    },
    {
      key: 'upgrade-steps', kind: 'Upgrade steps', stage: 'upgrade', moral: 'The step that says “as needed” is the step nobody can follow.',
      parts: [
        part('1. Close any open projects.'),
        part('2. Make sure your interpreter satisfies requires-python >=3.11.', ['plain'],
          "A newcomer doesn't know that this means having Python 3.11 or later, or how to check.",
          fix('Say it plainly: “You need Python 3.11 or later. To see which you have, type python --version.”', ['plain', 'prereq'])),
        part('3. Upgrade:\n    pip install --upgrade {tool}'),
        part('4. To redo an old analysis, use {tool} replay. Its options are listed in {tool} replay --help.', ['example'],
          'The options are listed, but a returning user needs one example of the whole command.',
          fix('Show one: {tool} replay run-2025-06-10 --engine new.', ['example', 'copyable'])),
        part('5. Press any key to finish.', ['no-prompt'],
          'There is no one at the keyboard when an agent runs this.',
          fix('Finish without waiting for a key.', ['no-prompt'])),
      ],
    },
    {
      key: 'two-versions', kind: 'Upgrade guide', stage: 'upgrade', moral: 'Help for a tangled setup has to untangle it, not name the knots.',
      parts: [
        part('## If two versions are installed'),
        part('Purge the stale egg-link from site-packages.', ['plain', 'copyable'],
          'Three unexplained terms and no command. A newcomer could delete the wrong thing.',
          fix('Give the command: pip uninstall {tool}, run until it says nothing is left; then install again.', ['plain', 'copyable'])),
        part('Plugins are looked up in the usual order.', ['reference'],
          'A developer debugging this needs the actual order, folder by folder.',
          fix('List it: the project folder, then ~/.{tool}/plugins, then the installed package.', ['reference'])),
        part('The version in use has a star beside it in the launcher window.', ['not-visual'],
          "A star in a window isn't text an agent can read.",
          fix('Give a command that prints it: {tool} --version.', ['not-visual', 'copyable'])),
        part('Your projects are not touched by any of this.'),
      ],
    },
    {
      key: 'retire-notice', kind: 'Deprecation notice', stage: 'upgrade', moral: 'Retiring something is a promise to say what comes next.',
      parts: [
        part('The report command is being retired. Its last release is 2.9, in June.'),
        part('It is superseded by the declarative templating layer.', ['plain'],
          "A newcomer can't tell from this which command to use now.",
          fix('Name the new command in everyday words: “Use {tool} page instead. It makes the same report.”', ['plain'])),
        part('The new output has roughly the same fields.', ['reference'],
          '“Roughly” is no use to someone whose code reads those fields.',
          fix('List the fields of the new output, with types, and mark what changed.', ['reference'])),
        part('Until June, report prints a decorative banner around the table.', ['machine'],
          'A banner mixed into the output breaks every program that reads the table.',
          fix('Keep the table clean for programs, and print the notice separately.', ['machine'])),
      ],
    },
    {
      key: 'plugin-check', kind: 'Command output', stage: 'upgrade', moral: 'A compatibility check should end with something to do.',
      parts: [
        part('$ {tool} plugins check'),
        part('spectra 1.2: ABI mismatch', ['plain'],
          '“ABI mismatch” tells a newcomer nothing about what is wrong or which plugin version to get.',
          fix('Say it plainly: “spectra 1.2 was made for an older {tool}. Get spectra 2.0.”', ['plain'])),
        part('plot 0.9: hook signature differs', ['reference'],
          'Differs how? The plugin’s developer needs the expected signature and the one found.',
          fix('Print both: expected draw(table, axes), found draw(table).', ['reference'])),
        part('Disable both and continue? [Y/n]', ['no-prompt'],
          "An agent can't answer, so the check stops here.",
          fix('Stop without asking, and say which version of each to install.', ['no-prompt', 'next-step'])),
        part('maps 3.0: ok'),
      ],
    },
    {
      key: 'roll-back', kind: 'Upgrade guide', stage: 'upgrade', moral: 'An upgrade you can’t undo is one people will put off.',
      parts: [
        part('## Going back to 1.x'),
        part('Pin {tool} below 2 in your environment, then reinstall it.', ['plain', 'copyable'],
          '“Pin” is never explained, and someone who has never rolled anything back has nothing to copy.',
          fix('Give the command: pip install "{tool}<2".', ['plain', 'copyable'])),
        part('To open a run made with 2.x in 1.x, first use {tool} export with the format option set to 1.', ['example'],
          'The option is described, but one example of the command would spare a returning user an afternoon.',
          fix('Show it: {tool} export run-2026-05-01 --format 1.', ['example', 'copyable'])),
        part('When the light on the status page turns green, the rollback is complete.', ['not-visual'],
          'A green light on a page is not something an agent can read.',
          fix('Print “Rollback complete: now at 1.8” in the terminal.', ['not-visual'])),
        part('Rolling back never deletes results.'),
      ],
    },
  ],

  BETTER: [
    {
      key: 'deprecate-line', kind: 'Command output', stage: 'upgrade', situation: 'Three ways {tool} could warn about an option that is going away.', moral: 'A deprecation needs a date and a destination.',
      versions: [
        version('warning: --fast is deprecated', { 'next-step': 'It offers nothing to use instead.', version: "It doesn't say when --fast stops working." }),
        version('warning: --fast is deprecated; use --quick', { version: "It doesn't say when --fast stops working." }),
        version('warning: --fast stops working in 3.0; use --quick (added in 2.4)'),
      ],
    },
    {
      key: 'upgrade-order', kind: 'Release note', stage: 'upgrade', situation: 'The top of a release announcement, written two ways.', moral: 'Put what breaks before what shines.',
      versions: [
        version('{tool} 3.0 has a new logo, a faster parser and a tidier website!\nMany thanks to everyone who helped.\n[...]\nOld project files must be converted before you open them.', { upfront: 'The one thing every user must do comes last, after the celebration.' }),
        version('Before you open old projects in {tool} 3.0, convert them:\n    {tool} convert-old my-project\nAlso new: a faster parser.'),
      ],
    },
    {
      key: 'migrate-show', kind: 'Migration guide', stage: 'upgrade', situation: 'Two ways to explain the renamed replay command.', moral: 'One line before and one line after beats a paragraph.',
      versions: [
        version('replay has been folded into run, which accepts the identifier of an\nearlier run through its source option.', { example: 'It describes the new form without ever showing it.', copyable: 'There is no command to copy.' }),
        version('Before:  {tool} replay run-2025-06-10\nNow:     {tool} run --from run-2025-06-10'),
      ],
    },
    {
      key: 'changes-table', kind: 'Upgrade guide', stage: 'upgrade', situation: 'Two ways to list what changed in the programming interface.', moral: 'Developers upgrade from a list, not a story.',
      versions: [
        version('We rethought how loading works. It is now simpler and more flexible,\nand most code will need only small changes.', { reference: 'No names, types or defaults to change code against.' }),
        version('load(path) -> list            becomes  load(path, strict=True) -> Table\nsave(rows, path, mode="w")    becomes  save(table, path)'),
      ],
    },
    {
      key: 'upgrade-run', kind: 'Command output', stage: 'upgrade', situation: 'Two ways the upgrade command could run.', moral: 'Unattended means nobody is there to say yes.',
      versions: [
        version('$ {tool} upgrade\nThis will convert 14 projects. Continue? [y/N]', { 'no-prompt': 'It waits for an answer that an unattended run can never give.' }),
        version('$ {tool} upgrade --yes\nConverted 14 projects. Backups are in backups/.'),
      ],
    },
    {
      key: 'support-dates', kind: 'Support policy', stage: 'upgrade', situation: 'Two ways to say which releases are still supported.', moral: '“Recent” is not a version number.',
      versions: [
        version('We support recent releases for a reasonable time.', { version: 'Neither “recent” nor “reasonable” says whether a given version is covered.' }),
        version('3.x: supported. 2.9: fixes until June 2027. 2.8 and earlier: not supported.'),
      ],
    },
  ],

  WHO: [
    {
      key: 'upgrade-short', kind: 'Upgrade steps', stage: 'upgrade', moral: 'Short steps serve the person who only wants to get back to work.',
      text: 'You need Python 3.11 or later. Check with:\n    python3 --version\nUpgrade:\n    pip install --upgrade {tool}\nTry it, and answer the two questions it asks:\n    {tool} demo',
      fails: { reference: 'Nothing about what changed in the interface, which Sam has to code against.', 'no-prompt': "The demo asks questions, and Relay can't answer them." },
    },
    {
      key: 'removal-table', kind: 'Upgrade guide', stage: 'upgrade', moral: 'A precise table is a gift to some readers and a wall to others.',
      text: 'Removed in 3.0         Since  Use instead\nfit_model(data, k: int) 2.4   fit(data, degree: int = 1) -> Fit\nread_raw(path: str)     2.6   load(path: str, strict: bool = True) -> Table\nCalls to a removed name exit with status 2 and name the replacement.',
      fails: { plain: 'Signatures and exit statuses mean nothing to a newcomer like Ana.', example: 'No worked call for Leo to copy.' },
    },
    {
      key: 'before-now', kind: 'Upgrade guide', stage: 'upgrade', moral: 'Returning users need a bridge from what they remember.',
      text: 'If you last used {tool} a year ago:\n    before:  {tool} replay run-2025-06-10\n    now:     {tool} run --from run-2025-06-10\n    before:  {tool} report\n    now:     {tool} page',
      fails: { reference: 'Commands only: none of the types or return values Sam needs.', prereq: 'It assumes the new version is installed and working, so Ana would be stuck at the start.' },
    },
    {
      key: 'migrate-json', kind: 'Command output', stage: 'upgrade', moral: 'Output made for programs should say everything, and need no explaining to them.',
      text: '$ {tool} migrate-settings --yes --json\n{"from": "1.8", "to": "2.0", "moved": 11, "failed": 1,\n "error": "threads: expected a whole number, found many",\n "next": "set threads to a number, then run this again"}\nexit status 3',
      fails: { plain: 'Raw JSON and an exit status are hard going for Ana.', example: 'Leo gets no example of a settings line that would work.', reference: 'It names one bad key; Sam needs every key with its type and default.' },
    },
  ],

  CHANGES: [
    change('tr-dates', 'Give every deprecated command the release in which it will be removed.', ['version']),
    change('tr-undo', 'Add a worked example of going back to the previous release.', ['example']),
    change('tr-unattended', 'Let the upgrade run from start to finish without asking anything.', ['no-prompt']),
    change('tr-party', 'Announce each release with a longer celebration video.', []),
    change('tr-needs', 'Start each upgrade guide with what must be installed first.', ['prereq']),
    change('tr-plan-json', 'Print the upgrade plan as JSON before changing anything.', ['machine']),
  ],
};
