// Pool: community and support. Asking for help, answering, reporting a problem, contributing.
'use strict';
const { part, fix, version, change } = require('./shape.js');

module.exports = {
  key: 'community', concept: 'community', weeks: 4,
  moral: 'A community is only as open as its first instructions.',

  FAILURES: [
    {
      key: 'issue-form', kind: 'Problem report form', stage: 'get-help', moral: 'Ask for what you need in words the reporter knows.',
      parts: [
        part('## Report a problem with {tool}'),
        part('Attach a minimal reproducer and a backtrace.', ['plain'],
          'Two unexplained terms, so a newcomer with a real problem gives up here.',
          fix('Say it plainly: “Attach the smallest file that shows the problem, and everything {tool} printed.”', ['plain'])),
        part('Set the severity from 1 (worst) to 4 (least).', ['reference'],
          'The numbers are given, but not what each one means, or the default. A developer filing this needs both.',
          fix('List it: 1 data lost, 2 wrong result, 3 crash, 4 cosmetic. The default is 3.', ['reference'])),
        part('Drag a picture of your screen onto the dotted box.', ['not-visual'],
          'An agent has text to report, not a screen to photograph or a box to drag to.',
          fix('Accept pasted text, or a file named on the command line.', ['not-visual'])),
        part('A maintainer replies within a week.'),
      ],
    },
    {
      key: 'where-to-ask', kind: 'Support page', stage: 'get-help', moral: 'Help that needs insider words only helps insiders.',
      parts: [
        part('# Where to ask'),
        part('Ping the on-call triager on the community bridge.', ['plain'],
          'A newcomer knows neither who a “triager” is nor what a “bridge” is.',
          fix('Say where to go: “Post your question on the forum at forum.example.org. No account needed.”', ['plain'])),
        part('Questions about a past analysis: give the run’s name, the version, and what you expected.', ['example'],
          'The parts are listed, but no sample question shows an occasional visitor how they fit together.',
          fix('Show one: “My run-2026-03-14 gives 12 peaks in 2.6 and 11 in 2.7. Why?”', ['example'])),
        part('For live help, click the blue bubble at the bottom right.', ['not-visual'],
          'A colored shape in a corner of the screen means nothing to an agent.',
          fix('Give a command that opens it: {tool} help --live.', ['not-visual', 'copyable'])),
        part('Most questions are answered within two days.'),
      ],
    },
    {
      key: 'forum-answer', kind: 'Forum answer', stage: 'get-help', moral: 'An answer is written for the person who asked, and everyone after.',
      parts: [
        part('Question: merge drops my last column. What can I do?'),
        part('Answer: rebuild from HEAD with the trailing-delim patch.', ['plain', 'copyable'],
          'The asker gets jargon and nothing to type.',
          fix('Give the command: pip install --upgrade {tool}. Version 2.7 keeps the last column.', ['plain', 'copyable'])),
        part('Or use the --columns option, which changes how columns are read.', ['reference'],
          'With what values, and what default? A developer needs its exact form.',
          fix('Give them: --columns strict|loose (default strict).', ['reference'])),
        part('Then press OK in the window that asks if it is fixed.', ['no-prompt'],
          "An agent can't press OK, so the run never finishes.",
          fix('Report the outcome without asking.', ['no-prompt'])),
        part('The fix reached everyone in release 2.7.'),
      ],
    },
    {
      key: 'contribute-setup', kind: 'Contributing guide', stage: 'contribute', moral: 'The first contribution is mostly setup; write for it.',
      parts: [
        part('1. On the project’s web page, fork the repository (this makes your own copy).'), // needs no tool, so step 2's unnamed tools are the one gap (issue #35)
        part('2. Bootstrap the dev environment from dev-requirements.txt, then run the make test target.', ['plain', 'copyable'],
          'Unexplained terms, and no command to copy. A first contributor is stuck before writing a line.',
          fix('Give the commands: pip install -r dev-requirements.txt, then make test.', ['plain', 'copyable'])),
        part('3. New file formats must match the existing reader interface.', ['reference'],
          'The interface is not given: no function names, types or return values to write against.',
          fix('State it: read(path: str) -> Table, raising FormatError when the file is not recognized.', ['reference'])),
        part('4. Pick a reviewer when the script asks.', ['no-prompt'],
          'An agent preparing the change cannot pick from a question.',
          fix('Take the reviewer as --reviewer NAME, and choose one automatically without it.', ['no-prompt'])),
        part('5. Open a pull request against main.'),
      ],
    },
    {
      key: 'review-bot', kind: 'Review comment', stage: 'contribute', moral: 'Feedback that cannot be acted on is only a verdict.',
      parts: [
        part('Automatic review of change 88'),
        part('Style: E501, W605', ['plain'],
          'Codes without words tell a first contributor nothing about what to change.',
          fix('Say it: “Line 14 is longer than 100 characters; line 30 has a backslash that needs doubling.”', ['plain'])),
        part('Interface: a public function changed.', ['reference'],
          'Which function, from what to what? The developer has to go and find out.',
          fix('Show it: load(path) is now load(path, strict=True).', ['reference'])),
        part('Overall: 🙂 🙂 🙁', ['not-visual'],
          'Three faces do not tell an agent which check failed.',
          fix('Say “interface: failed. Next: restore load(path).”', ['not-visual', 'next-step'])),
        part('To run this again: {tool} check 88'),
      ],
    },
    {
      key: 'faq-empty', kind: 'Frequently asked question', stage: 'get-help', moral: 'A good FAQ answers the question in the asker’s words.',
      parts: [
        part('Why is my plot empty?'),
        part('Usually because the mask is all-true.', ['plain'],
          '“All-true mask” explains one puzzle with another.',
          fix('Say it: “Every row is marked to be skipped. The mask column says which rows to skip.”', ['plain'])),
        part('Compare your settings with those of a run that worked, using {tool} diff and the two run names.', ['example'],
          'The command is named, but a returning user needs one comparison shown.',
          fix('Show it: {tool} diff run-2026-03-14 run-2026-05-02.', ['example', 'copyable'])),
        part('Still stuck? The send-file tool asks six questions, then sends us your file.', ['no-prompt'],
          "Six questions an agent can't answer stand between it and help.",
          fix('Let the file be sent in one command: {tool} send-file plot.csv --about "empty plot".', ['no-prompt', 'copyable'])),
        part('Empty plots are never saved over good ones.'),
      ],
    },
    {
      key: 'issue-page', kind: 'Issue page', stage: 'get-help', moral: 'Status should say what it means for the person waiting.',
      parts: [
        part('Issue 214: fit gives different results each time'),
        part('State: triaged, won’t-fix, upstream', ['plain'],
          "The person who reported it can't tell whether anyone is going to fix it.",
          fix('Say it: “We found the cause. It is in another project, which we have told; we won’t change {tool}.”', ['plain'])),
        part('Affects: fit, with some inputs', ['reference'],
          'Which inputs? A developer needs the exact condition to work around it.',
          fix('State it: affects fit when threads is greater than 1 and seed is not set.', ['reference'])),
        part('Priority: see the color of the card', ['not-visual'],
          'An agent sorting issues cannot see the color of a card.',
          fix('Write it: priority: high.', ['not-visual'])),
        part('Opened 12 May. Last reply 14 May.'),
      ],
    },
    {
      key: 'first-issue', kind: 'Good first issue', stage: 'contribute', moral: 'A “good first issue” is one a first-timer can start.',
      parts: [
        part('Good first issue: make load faster for small files'),
        part('You’ll want the profiling extras installed.', ['prereq', 'copyable'],
          'A first-timer has no idea what these are or how to install them.',
          fix('Give the command: pip install "{tool}[profile]".', ['prereq', 'copyable'])),
        part('It should keep doing what the old loader did.', ['reference'],
          'What exactly did it do? Without types and return values there is nothing to keep to.',
          fix('State it: load(path) returns a Table, with empty cells as None.', ['reference'])),
        part('To claim it, click the squares that show a telescope.', ['not-visual'],
          'A picture test shuts out an agent working for a contributor.',
          fix('Claim it with one command: {tool} claim 231.', ['not-visual', 'copyable'])),
        part('Ask anything in the issue itself.'),
      ],
    },
    {
      key: 'list-digest', kind: 'Mailing list digest', stage: 'get-help', moral: '“Solved, thanks!” solves it for one person.',
      parts: [
        part('{tool} users: this week on the list'),
        part('1. ABI bump lands in the spack recipe', ['plain'],
          "A newcomer can't tell whether this is about them.",
          fix('Say it: “If you installed {tool} on a cluster with spack, reinstall it this week.”', ['plain'])),
        part('2. How do I rerun last year’s fit? (Solved, thanks!)', ['example'],
          'Exactly the question a returning user has, with the answer left out.',
          fix('Include the answer: {tool} run --from run-2025-06-10.', ['example', 'copyable'])),
        part('3. Results of the poll: see the pie chart', ['not-visual'],
          'A chart with no numbers in text gives an agent nothing to report.',
          fix('Add the numbers: 61 for, 12 against.', ['not-visual'])),
        part('To leave the list, reply with the word STOP.'),
      ],
    },
    {
      key: 'support-reply', kind: 'Support reply', stage: 'get-help', moral: 'Every reply should leave the person able to take the next step.',
      parts: [
        part('Thank you for writing. Your ticket number is 5521.'),
        part('Kindly furnish the stderr stream and the lockfile.', ['plain'],
          'A newcomer knows neither word, so the conversation stalls.',
          fix('Say it: “Send us the red text {tool} printed, and the file named {tool}.lock.”', ['plain'])),
        part('Meanwhile, rerun it with the threads option set to 1 and the seed option set to 7.', ['example'],
          'The settings are described, but not the command. One example would do for someone who is back after months.',
          fix('Show it: {tool} run --threads 1 --seed 7.', ['example', 'copyable'])),
        part('To see the rest of this reply, first rate it from 1 to 5.', ['no-prompt'],
          'An agent collecting the answer cannot get past the question.',
          fix('Show the whole reply, and ask for a rating after it.', ['no-prompt'])),
        part('We answer on weekdays.'),
      ],
    },
  ],

  BETTER: [
    {
      key: 'reply-three', kind: 'Support reply', stage: 'get-help', situation: 'Three replies to “merge dropped my last column”.', moral: 'A reply is finished when the person knows what to do.',
      versions: [
        version('Works for me. Closing this.', { cause: 'It gives no cause.', 'next-step': 'It leaves the person with nothing to try.' }),
        version('Your file’s last column has no name, and 2.6 drops such columns.', { 'next-step': 'It explains the problem but not what to do about it.' }),
        version('Your file’s last column has no name, and 2.6 drops such columns.\nGive it a name and merge again, or upgrade to 2.7, which keeps it.'),
      ],
    },
    {
      key: 'known-problems', kind: 'Known problems', stage: 'get-help', situation: 'Two lists of known problems.', moral: 'A known problem needs a known version.',
      versions: [
        version('- fit can be slow.\n- merge sometimes loses a column.', { version: "It doesn't say which releases have these problems, or whether any is fixed." }),
        version('- fit is slow in 2.5 and 2.6; fixed in 2.7.\n- merge loses unnamed columns up to 2.6; fixed in 2.7.'),
      ],
    },
    {
      key: 'contribute-story', kind: 'Contributing guide', stage: 'contribute', situation: 'Two ways to explain how to add a file format.', moral: 'Contributors build against an interface, not an attitude.',
      versions: [
        version('We love new formats! Look at how the others are done, use your\njudgment, and we’ll work out the details together in review.', { reference: 'No names, types or return values to write against.' }),
        version('Add formats/NAME.py with:\n    read(path: str) -> Table\n    can_read(path: str) -> bool\nRaise FormatError if the file is not recognized.'),
      ],
    },
    {
      key: 'faq-answer', kind: 'Frequently asked question', stage: 'get-help', situation: 'Two answers to “How do I repeat an old analysis?”', moral: 'Show it once, and nobody has to ask twice.',
      versions: [
        version('Pass the identifier of the earlier run through the source option.', { example: 'It never shows the command.', copyable: 'There is nothing to copy.' }),
        version('List your runs, then repeat one:\n    {tool} runs\n    {tool} run --from run-2026-03-14'),
      ],
    },
    {
      key: 'forum-top', kind: 'Forum post', stage: 'get-help', situation: 'Two ways a maintainer could announce a problem on the forum.', moral: 'Lead with what people must do.',
      versions: [
        version('Hello everyone! It has been a busy month. We met in person, welcomed\ntwo new maintainers, and redesigned our stickers. [...]\nPlease do not use 2.8: it can overwrite results.', { upfront: 'The warning that matters comes last, after the news.' }),
        version('Do not use 2.8: it can overwrite results. Stay on 2.7 or get 2.8.1.\nOther news this month: two new maintainers. [...]'),
      ],
    },
    {
      key: 'report-command', kind: 'Problem report', stage: 'get-help', situation: 'Two ways to send a problem report.', moral: 'Make reporting something a script can do.',
      versions: [
        version('$ {tool} report\nWhat were you doing? >\nHow bad is it (1-5)? >', { 'no-prompt': 'It asks questions, so a report cannot be sent unattended.' }),
        version('$ {tool} report --about "merge lost a column" --severity 2\nSent as issue 231.'),
      ],
    },
  ],

  WHO: [
    {
      key: 'ask-steps', kind: 'Support page', stage: 'get-help', moral: 'Plain steps welcome the people who need help most.',
      text: 'Getting help\n1. You need a free forum account: sign up at forum.example.org.\n2. Run this; it asks two questions and prints a short summary:\n    {tool} summary\n3. Paste the summary into a new post, and say what you expected.\nExample: “I expected 12 rows in all.csv and got 11.”',
      fails: { reference: 'None of the exact details, such as what the summary contains, that Sam would look for.', 'no-prompt': "The summary command asks questions, and Relay can't answer them." },
    },
    {
      key: 'reader-spec', kind: 'Contributing guide', stage: 'contribute', moral: 'A specification speaks clearly to those who need one.',
      text: 'Readers (since 2.4)\n  read(path: str, strict: bool = True) -> Table\n  can_read(path: str) -> bool\n  Raise FormatError(line: int, reason: str) when a file is not recognized.\n  Names are stable until 4.0.',
      fails: { plain: 'Signatures and error types are jargon to Ana.', example: 'No worked example for Leo to follow.' },
    },
    {
      key: 'recipes', kind: 'Frequently asked questions', stage: 'get-help', moral: 'Recipes serve the cook who comes back twice a year.',
      text: 'Common questions, one command each\n  Repeat an old run:      {tool} run --from run-2026-03-14\n  See what changed:       {tool} diff run-2026-03-14 run-2026-05-02\n  Find a lost result:     {tool} runs --all',
      fails: { reference: 'Commands without the options, types or defaults Sam needs.', prereq: 'Nothing on what must be installed first, so Ana would be stuck.' },
    },
    {
      key: 'issue-json', kind: 'Issue tracker output', stage: 'get-help', moral: 'Structured answers are for structured readers.',
      text: '$ {tool} issue 214 --json\n{"state": "closed", "fixed_in": "2.7", "priority": "high",\n "cause": "unnamed last column is dropped",\n "next": "upgrade to 2.7, or name the column"}',
      fails: { plain: 'Raw JSON gives Ana nothing she can read easily.', example: 'Leo gets no example of a file that works.', reference: 'It has the outcome, not the types and defaults Sam works from.' },
    },
  ],

  CHANGES: [
    change('co-plainform', 'Rewrite the problem report form without any technical terms.', ['plain']),
    change('co-samplequestion', 'Show a sample question at the top of the forum.', ['example']),
    change('co-noask', 'Let a problem report be sent without answering any questions.', ['no-prompt']),
    change('co-stickers', 'Mail stickers to everyone who asks a question.', []),
    change('co-fixedin', 'Mark every closed issue with the release that fixed it.', ['version']),
    change('co-steps', 'End every support reply with what to try next.', ['next-step']),
  ],
};
