// UDXFables artifacts: short, plain text pieces of a software product's experience (README excerpts,
// install steps, error messages, command-line help and output, docstrings), each tagged against the
// persona needs in tools/personas.js. The builder (tools/build-bank.js) turns them into questions
// and keeps a question only when its answer is the only one that fits the named persona.
//
// Four shapes:
//   FAILURES  an artifact in parts. Each part lists the needs it fails, with a note saying why, and
//             may carry a fix (text plus the needs it would meet). "Tap the part that fails Ana" is
//             asked only when exactly one part fails one of Ana's needs.
//   BETTER    two or three versions of one artifact, each with the needs it fails. "Which version is
//             better for Leo?" is asked only when exactly one version fails none of Leo's needs.
//   WHO       one artifact with the needs it fails as a whole. "Who is this written for?" offers the
//             one persona it fails nothing for, and others it fails.
//   CHANGES   a proposed change and the needs it meets. "Who does it serve?" is worked out from which
//             side of the cast has those needs: people, the agent, both, or neither.
//
// {tool} is replaced by a fictional tool name. stage: discover, install, first-run, daily-use,
// get-help, contribute. concept: persona, clarity, errors, first-contact, consistency, agent.

'use strict';

const part = (text, fails = [], note = null, fix = null) => ({ text, fails, note, fix });
const fix = (text, meets) => ({ text, meets });

const FAILURES = [
  {
    key: 'readme-convert', kind: 'README', stage: 'discover', concept: 'persona',
    parts: [
      part('# {tool}\n{tool} turns raw instrument files into tidy CSV tables.'),
      part('## Install\nInstall it the usual way, then point it at your HDF5 stack.', ['plain', 'copyable'],
        "“The usual way” gives a newcomer no command to type, and “HDF5 stack” is never explained.",
        fix('Give the command: pip install {tool}. Then say what HDF5 is, or drop it if it is not needed yet.', ['copyable', 'plain'])),
      part('## Example\n    {tool} convert run1.raw --out run1.csv\n    wrote 1204 rows to run1.csv'),
      part('## Options\nSee the source code.', ['reference'],
        "Sam needs each option's type and default; “see the source” is not documentation.",
        fix('List every option with its type, default and meaning.', ['reference'])),
      part('Progress shows as a bar that turns red when a file is skipped.', ['not-visual'],
        "An agent can't see red. A skipped file has to be reported in words or in the exit status.",
        fix('Print a line for each skipped file and why, and exit with status 3 if any were skipped.', ['not-visual', 'machine'])),
    ],
  },
  {
    key: 'error-merge', kind: 'Error message', stage: 'daily-use', concept: 'errors',
    parts: [
      part('$ {tool} merge a.csv b.csv'),
      part('Reading a.csv (812 rows)\nReading b.csv (790 rows)'),
      part('Something went wrong. Please try again.', ['cause', 'next-step'],
        'It names no cause and no next step, and trying again will fail the same way.',
        fix('Say what went wrong and what to do: “b.csv has no column sample_id. Rename the column, or pass --key to match on another one.”', ['cause', 'next-step'])),
      part('exit status 0', ['machine'],
        'A failed run that exits with status 0 tells a script or an agent that everything worked.',
        fix('Exit with a nonzero status when the merge fails.', ['machine'])),
    ],
  },
  {
    key: 'error-auth', kind: 'Error message', stage: 'daily-use', concept: 'errors',
    parts: [
      part('$ {tool} fetch --dataset ocean-2024'),
      part('Connecting to data.example.org ... ok'),
      part('ERROR 401', ['plain', 'next-step'],
        "A bare code. It doesn't say that the access token has expired, or how to get a new one.",
        fix('Say it and give the next step: “Your access token expired on May 2. Run {tool} login to get a new one.”', ['plain', 'next-step', 'cause'])),
      part('Log written to ~/.{tool}/log.txt'),
    ],
  },
  {
    key: 'error-shape', kind: 'Error message', stage: 'daily-use', concept: 'errors',
    parts: [
      part('$ {tool} fit spectrum.csv'),
      part('Traceback (most recent call last):\n  File "{tool}/core.py", line 212, in fit\n    y = A @ x', ['plain'],
        'To a newcomer a traceback from inside the tool is noise: it shows where the code broke, not what was wrong with the input.',
        fix('Hide the traceback unless --debug is given.', ['plain'])),
      part('ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0', ['cause'],
        'It reports an internal symptom, not the cause: the file has 3 columns where the fit needs 4.',
        fix('Say it in terms of the input: “spectrum.csv has 3 columns; fit needs 4 (wavelength, flux, error, mask).”', ['cause', 'next-step'])),
    ],
  },
  {
    key: 'error-config', kind: 'Error message', stage: 'get-help', concept: 'errors',
    parts: [
      part('$ {tool} run'),
      part('Loading settings from ~/.{tool}rc'),
      part('Invalid value.', ['cause', 'next-step'],
        "It doesn't say which value, on which line, or what was expected.",
        fix('Name it: “~/.{tool}rc line 4: threads = many. Expected a whole number, such as threads = 4.”', ['cause', 'next-step'])),
      part('Run with --debug for more information.'),
    ],
  },
  {
    key: 'error-network', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    parts: [
      part('$ {tool} upload results/'),
      part('Partial upload: 37 of 52 files sent.'),
      part('Upload failed (timeout after 30 s). Retry now? [y/N]', ['no-prompt'],
        "A question in the middle of a run: an agent can't answer it, so the run hangs or fails.",
        fix('Retry three times on its own, then exit with status 4; add --retry N to change the count.', ['no-prompt', 'machine'])),
      part('Files not sent are listed in upload-failed.txt.'),
    ],
  },
  {
    key: 'install-guide', kind: 'Install steps', stage: 'install', concept: 'first-contact',
    parts: [
      part('1. Download the code and unpack it:\n    https://example.org/{tool}.zip'), // needs no tool of its own, so the build step's unstated compiler and make is the one gap (issues #28, #35)
      part('2. Build it:\n    cd {tool} && make', ['prereq'],
        'It assumes a C compiler and make are already installed, and never says so. A newcomer gets “command not found” here.',
        fix('List what to install first (a C compiler and make), with the command to check each.', ['prereq'])),
      part('3. Run the tests:\n    make check'),
      part('4. Answer the setup questions (y/n) to finish.', ['no-prompt'],
        "An agent can't answer questions; it needs a flag such as --yes, or a settings file.",
        fix('Add a --yes flag that accepts the defaults without asking.', ['no-prompt'])),
    ],
  },
  {
    key: 'getting-started', kind: 'Getting started guide', stage: 'first-run', concept: 'first-contact',
    parts: [
      part('# Getting started with {tool}'),
      part('First, set up a conda environment with the usual dependencies.', ['plain', 'copyable'],
        "“The usual dependencies” is not a list, and there's no exact command to run.",
        fix('Give the commands: conda create -n {tool} python=3.11, then conda activate {tool}.', ['copyable', 'plain'])),
      part('Then run:\n    {tool} demo'),
      part("If it works you'll see a green check ✔.", ['not-visual'],
        'Success shown only as a green mark: an agent reads text, and needs a message or an exit status.',
        fix('Print “Demo finished: 3 files converted” and exit with status 0.', ['not-visual', 'machine'])),
      part('All options: {tool} --help'),
    ],
  },
  {
    key: 'quickstart-buried', kind: 'README', stage: 'first-run', concept: 'first-contact',
    parts: [
      part('## Quick start'),
      part('Before your first run, read the design notes, the project history, and the settings guide.', ['first-success'],
        'A newcomer wants one working result first. Three documents before the first command buries it.',
        fix('Lead with one command that works on the sample data; link the reading for later.', ['first-success'])),
      part('    {tool} run examples/basic.toml'),
      part('The run writes results/summary.csv.'),
      part('Add --format json for output another program can read.'),
    ],
  },
  {
    key: 'path-step', kind: 'Install steps', stage: 'install', concept: 'first-contact',
    parts: [
      part('Install (needs Python 3.10 or later):\n    pip install {tool}'), // states Python, as install-prereq asks (issue #35)
      part('Then add the data folder to your path.', ['plain', 'copyable'],
        'Which folder, which “path”, and how? A newcomer has nothing concrete to do.',
        fix('Give the command and say what it does: export {TOOL}_DATA=~/{tool}-data (this tells {tool} where your files are).', ['plain', 'copyable'])),
      part('Check that it worked:\n    {tool} doctor\n    all checks passed'),
      part('If doctor finds a problem, it prints the fix next to it.'),
    ],
  },
  {
    key: 'onboarding-email', kind: 'Welcome email', stage: 'discover', concept: 'persona',
    parts: [
      part('Subject: Welcome to {tool}!'),
      part('Thanks for signing up. Leverage our synergistic pipeline ecosystem to accelerate insights.', ['plain'],
        "Buzzwords with no content: a newcomer still doesn't know what the tool does or what to do first.",
        fix('Say what it does and the first step: “{tool} turns instrument files into tables. Start with: {tool} demo.”', ['plain', 'first-success'])),
      part('Your access key is in the dashboard, under the gear icon at the top right.', ['not-visual'],
        'Directions by icon and screen position mean nothing to an agent; it needs a command or an API call.',
        fix('Add the command that prints the key: {tool} auth show-key.', ['not-visual', 'copyable'])),
      part('Reply to this email if you get stuck.'),
    ],
  },
  {
    key: 'cli-help', kind: 'Command-line help', stage: 'daily-use', concept: 'consistency',
    parts: [
      part('usage: {tool} COMMAND [options]'),
      part('convert   --out FILE      where to write the table (default: input name with .csv)'),
      part('merge     --output FILE   where to write the merged table (default: merged.csv)', ['stable'],
        'One command says --out and the next says --output for the same thing. A returning user, or an agent, will guess wrong.',
        fix('Use --out everywhere, and keep --output working as an alias.', ['stable'])),
      part('fit       --out FILE      where to write the fit (default: fit.csv)'),
    ],
  },
  {
    key: 'cli-force', kind: 'Command-line help', stage: 'daily-use', concept: 'consistency',
    parts: [
      part('{tool} export --force    overwrite files that already exist'),
      part('{tool} sync --dry-run    show what would change, change nothing'),
      part('{tool} clean --force     also delete the raw data, not just results', ['stable'],
        'The same flag means “overwrite” in one command and “delete the raw data too” in another: a surprise that can destroy data.',
        fix('Give the dangerous one its own name: {tool} clean --include-raw.', ['stable'])),
      part('{tool} export writes to ./out unless you pass --dir.'),
    ],
  },
  {
    key: 'version-drift', kind: 'Release note', stage: 'daily-use', concept: 'consistency',
    parts: [
      part('# {tool} 2.0'),
      part('Check what you have with: {tool} --version'),
      part('The run command now writes a table; it used to write a list.', ['version'],
        "It doesn't say in which version the output changed, so you can't tell which one a given install has.",
        fix('Say when: “Since 2.0, run writes a table; 1.x wrote a list.”', ['version'])),
      part('--quiet now prints warnings too; use --silent for no output at all.', ['stable'],
        '--quiet changed meaning between releases. Scripts and agents that relied on it now get output they did not expect.',
        fix('Keep --quiet as it was, and add --show-warnings for the new behavior.', ['stable'])),
    ],
  },
  {
    key: 'replay-docs', kind: 'Documentation', stage: 'daily-use', concept: 'persona',
    parts: [
      part('## Rerunning an analysis'),
      part('Use the replay subcommand with the appropriate run identifier.', ['example', 'copyable'],
        'No worked example: someone back after months away has to guess the syntax, and where the identifier comes from.',
        fix('Show it: {tool} replay run-2026-03-14 (list your runs with {tool} runs).', ['example', 'copyable'])),
      part('replay(run_id: str, data_dir: Path = "./data") -> Path'),
      part('Returns the folder that holds the new results.'),
    ],
  },
  {
    key: 'status-output', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    parts: [
      part('$ {tool} status'),
      part('✔ ingest   ✔ clean   ✖ fit   ◌ report', ['not-visual'],
        "Status carried by symbols laid out across a line: an agent can't reliably tell which step failed.",
        fix('Add --json: {"ingest": "ok", "clean": "ok", "fit": "failed", "report": "waiting"}.', ['machine', 'not-visual'])),
      part("Run '{tool} logs fit' to see why fit failed."),
    ],
  },
  {
    key: 'contributing', kind: 'Contributing guide', stage: 'contribute', concept: 'agent',
    parts: [
      part('# Contributing to {tool}'),
      part('Run ./setup.sh. It asks for your name, email and preferred editor.', ['no-prompt'],
        "An agent preparing a contribution can't answer the questions; it needs flags or a settings file.",
        fix('Let setup.sh take the answers as flags: ./setup.sh --name ... --email ... --editor ...', ['no-prompt'])),
      part('The pre-commit hook checks code style.'),
      part('Open a pull request against main. A maintainer replies within a week.'),
    ],
  },
  {
    key: 'rate-limit', kind: 'API response', stage: 'daily-use', concept: 'agent',
    parts: [
      part('HTTP 429 Too Many Requests'),
      part('Retry-After: 30'),
      part('<html><h1>Slow down!</h1><img src="turtle.gif"></html>', ['machine'],
        'An HTML page with a picture: a program calling the API needs data it can read.',
        fix('Return JSON: {"error": "rate_limited", "retry_after_seconds": 30}.', ['machine', 'next-step'])),
    ],
  },
];

const version = (text, fails = {}) => ({ text, fails });

const BETTER = [
  {
    key: 'readme-order', kind: 'README', stage: 'discover', concept: 'clarity',
    situation: 'The top of the {tool} README, written two ways.',
    versions: [
      version('# {tool}\nIt began in 2019 as a weekend project in our lab, and grew over three\nyears of student theses into the tool it is today. [...three more paragraphs...]\n\n## Install\n    pip install {tool}',
        { 'first-success': 'The first command is buried under the history; a newcomer may give up before reaching it.', upfront: "What it does and how to start come after four paragraphs of history." }),
      version('# {tool}\nTurns instrument files into tidy tables.\n\n    pip install {tool}\n    {tool} convert run1.raw\n\n## History\nIt began in 2019 as a weekend project. [...]'),
    ],
  },
  {
    key: 'error-buried', kind: 'Command output', stage: 'daily-use', concept: 'clarity',
    situation: 'Two ways {tool} could end a run that failed.',
    versions: [
      version('warning: option --fast is deprecated\nwarning: locale not set, using C\nread 1,204 rows\nwarning: 12 rows have empty notes\nerror: results/ does not exist; create it or pass --dir',
        { upfront: 'The one line that matters comes last, after three warnings; a skimming reader stops before it.' }),
      version('error: results/ does not exist; create it or pass --dir\n(read 1,204 rows; 3 warnings, shown with --verbose)'),
    ],
  },
  {
    key: 'install-common', kind: 'Install steps', stage: 'install', concept: 'clarity',
    situation: 'Two ways to open the install section.',
    versions: [
      version("## Install\nOn Linux with a GPU, see section 4. On a cluster, see section 7.\nOn Windows, see the wiki. Otherwise:\n    pip install {tool}",
        { upfront: "The common case comes last, after three special cases most readers don't have." }),
      version('## Install\n    pip install {tool}\nUsing a GPU, a cluster or Windows? See the notes below.'),
    ],
  },
  {
    key: 'error-three', kind: 'Error message', stage: 'daily-use', concept: 'errors',
    situation: 'Three ways {tool} could report the same bad row.',
    versions: [
      version('Error: invalid input', { cause: 'It names no cause.', 'next-step': 'It gives no next step.' }),
      version('Error: line 14 of samples.csv has 5 fields; the header has 6.\nFix that row, or pass --skip-bad-rows to leave it out.'),
      version('Error: line 14 of samples.csv has 5 fields; the header has 6.', { 'next-step': 'It finds the problem but gives no next step.' }),
    ],
  },
  {
    key: 'output-shape', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    situation: 'The last line {tool} prints after a run, two ways.',
    versions: [
      version('Processed 1,204 rows 🎉 (3 warnings, see above)', { machine: 'A sentence with an emoji: a program has to guess how to pull the numbers out.' }),
      version('{"rows": 1204, "warnings": 3, "status": "ok"}', { plain: 'Raw JSON is harder for a newcomer to read than a sentence.' }),
    ],
  },
  {
    key: 'docs-depth', kind: 'Documentation', stage: 'daily-use', concept: 'persona',
    situation: 'Two ways to document the convert command.',
    versions: [
      version('convert(path: str, out: str | None = None, delimiter: str = ",") -> int\n  out defaults to path with .csv in place of the extension.\n  Returns the number of rows written.\n  Raises FileNotFoundError if path does not exist (exit status 2).',
        { example: 'No worked example to copy.', plain: 'Type hints and exception names are jargon to a first-timer.' }),
      version('To convert a file:\n    {tool} convert run1.raw\nThis writes run1.csv next to it.',
        { reference: 'No types, defaults or return values to build on.' }),
    ],
  },
  {
    key: 'install-prereq', kind: 'Install steps', stage: 'install', concept: 'first-contact',
    situation: 'Two versions of the install section.',
    versions: [
      version('## Install\n    pip install {tool}', { prereq: "It doesn't say which Python is needed; on an old Python the install fails with a confusing error." }),
      version('## Install\nNeeds Python 3.10 or later. Check with:\n    python3 --version\nThen:\n    pip install {tool}'),
    ],
  },
  {
    key: 'confirm', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    situation: 'Two ways to clear old results with {tool}.',
    versions: [
      version('$ {tool} clean\nDelete 52 files? [y/N]', { 'no-prompt': "It stops to ask, and an agent can't answer." }),
      version('$ {tool} clean --yes\nDeleted 52 files from results/.'),
    ],
  },
  {
    key: 'flag-names', kind: 'Command-line help', stage: 'daily-use', concept: 'consistency',
    situation: 'Two versions of the {tool} help text.',
    versions: [
      version('{tool} convert --out FILE\n{tool} merge   --output FILE\n{tool} fit     -o FILE', { stable: 'Three spellings for one idea: whoever learned one will guess wrong on the others.' }),
      version('{tool} convert --out FILE\n{tool} merge   --out FILE\n{tool} fit     --out FILE'),
    ],
  },
  {
    key: 'test-summary', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    situation: 'Two ways the test run could end.',
    versions: [
      version('Tests: 41 passed, 1 failed (test_merge_keys)\nSee test-report.txt for details.'),
      version('Tests: ●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●○\n(a hollow dot is a failure)',
        { 'not-visual': 'The result is a picture made of dots.', cause: "It doesn't say which test failed.", 'next-step': 'Nothing says where to look next.' }),
    ],
  },
  {
    key: 'release-detail', kind: 'Release note', stage: 'daily-use', concept: 'consistency',
    situation: 'Two release notes for the same update.',
    versions: [
      version('{tool} 2.1: various fixes and improvements.', { version: "You can't tell whether the bug you hit is fixed, or whether anything you rely on changed." }),
      version('{tool} 2.1\n- merge no longer drops rows with empty keys (#212).\n- --quiet now hides warnings too.'),
    ],
  },
];

const WHO = [
  {
    key: 'cheat-sheet', kind: 'Cheat sheet', stage: 'daily-use', concept: 'persona',
    text: '{tool} cheat sheet\n  Convert one file:   {tool} convert run1.raw\n  Merge two tables:   {tool} merge a.csv b.csv --out all.csv\n  Rerun a past run:   {tool} replay run-2026-03-14',
    fails: {
      reference: 'No types, defaults or return values, which Sam needs to extend the tool.',
      prereq: 'Nothing on what to install first, so Ana would be stuck before the first line.',
    },
  },
  {
    key: 'api-reference', kind: 'API reference', stage: 'daily-use', concept: 'persona',
    text: 'convert(path: str, out: str | None = None, delimiter: str = ",") -> int\n  Writes a CSV table. out defaults to path with .csv in place of the extension.\n  Returns the number of rows written.\n  Raises FileNotFoundError if path does not exist (exit status 2).',
    fails: {
      example: 'No worked example: Leo, back after months away, has to work out the call from the signature.',
      plain: 'Type hints and exception names are jargon to a first-timer like Ana.',
    },
  },
  {
    key: 'first-steps', kind: 'Getting started guide', stage: 'first-run', concept: 'first-contact',
    text: 'Before you start, you need Python 3.10 or later. Check with:\n    python3 --version\nInstall:\n    pip install {tool}\nTry it on the sample data that comes with it:\n    {tool} demo\nYou should see: Demo finished: 3 files converted.\nThe first time, answer the two setup questions it asks.',
    fails: {
      reference: 'No options, types or defaults for Sam to build on.',
      'no-prompt': "Setup questions in the first run: Relay can't answer them.",
    },
  },
  {
    key: 'status-json', kind: 'Command output', stage: 'daily-use', concept: 'agent',
    text: '$ {tool} status --json\n{"ingest": "ok", "fit": "failed",\n "error": "spectrum.csv: 3 columns, fit needs 4",\n "next": "add the mask column, then run {tool} fit again"}\nexit status 3',
    fails: {
      plain: 'Raw JSON with no explanation is hard going for a newcomer like Ana.',
    },
  },
  {
    key: 'changelog', kind: 'Release note', stage: 'daily-use', concept: 'persona',
    text: '{tool} 3.0.0\n- Breaking: merge --output is now --out (the old name works until 4.0).\n- Fixed: fit ignored the mask column (#88).\n- Requires Python 3.10+ (was 3.8+).',
    fails: {
      plain: "Version numbers, issue numbers and “breaking” assume you already know the tool; Ana doesn't yet.",
      example: 'No example of the new usage for Leo to copy.',
    },
  },
];

const change = (key, text, meets) => ({ key, text, meets });

const CHANGES = [
  change('json-flag', 'Add a --json flag that prints the results as JSON.', ['machine']),
  change('yes-flag', 'Add a --yes flag that skips every confirmation question.', ['no-prompt']),
  change('next-line', 'End every error message with a line starting “Next:” that says what to try.', ['next-step']),
  change('tutorial', 'Add a five-minute tutorial that ends with a working plot.', ['first-success']),
  change('font', 'Switch the documentation website to a friendlier font.', []),
  change('abbrev', 'Explain each abbreviation the first time the docs use it.', ['plain']),
  change('exit-status', 'Report success or failure in the exit status, not only in the printed text.', ['machine']),
  change('aliases', 'When an option is renamed, keep the old name working as an alias for a year.', ['stable']),
  change('cheatsheet', 'Add a one-page cheat sheet with one example for each command.', ['example']),
  change('logo', 'Show an animated logo at the start of every run.', []),
  change('pinned', 'List the exact version of each dependency in the install guide.', ['prereq', 'version']),
  change('schema', 'Publish a machine-readable list of every command and option, with types and defaults.', ['machine', 'reference']),
  change('missing-file', 'In the “file not found” error, name the file and the folder that was searched.', ['cause']),
  change('install-top', 'Move the install command to the top of the README.', ['first-success']),
  change('progress-color', 'Make the progress bar more colorful.', []),
  change('summary-line', 'End each run with “3 of 52 files failed; see failed.txt”.', ['cause', 'next-step']),
  change('settings-file', 'Accept a settings file, so every setup answer can be given ahead of time.', ['no-prompt']),
  change('before-box', 'Add a “What you need before you start” box to the guide.', ['prereq']),
  change('thanks', 'Print a thank-you message after every successful run.', []),
  change('since-notes', 'Mark each documented option with the version that added it.', ['version']),
];

module.exports = { FAILURES, BETTER, WHO, CHANGES };
