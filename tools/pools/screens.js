// Pool: simple drawn screens and web pages. The parts of an artifact are the pieces of a screen; each
// has a `look` (see game.js): title, text, button, icon, field, picture, link, check or menu.
// Marked for review.
'use strict';
const { part, fix, version, change } = require('./shape.js');
const look = (kind, p) => ({ ...p, look: kind });

module.exports = {
  key: 'screens', concept: 'screens', weeks: 2, review: true,
  cast: ['ana', 'leo', 'noor', 'sam', 'relay'],
  moral: 'A screen is a conversation; check who can take part.',

  FAILURES: [
    {
      key: 'screen-upload', kind: 'Screen', stage: 'first-run', moral: 'If the only way in is a drag, some people stay outside.',
      parts: [
        look('title', part('Upload your data')),
        look('picture', part('Drop files onto this picture of a cloud (there is no other way)', ['keyboard'],
          'Without a mouse nothing can be dropped, so nothing can be uploaded.',
          fix('Add a “Choose a file” button, and the command {tool} upload FILE.', ['keyboard', 'copyable']))),
        look('text', part('Only HDF5 stacks with a valid manifest', ['plain'],
          'Two unexplained terms stand between a newcomer and a first upload.',
          fix('Say it plainly: “Files that end in .h5. Not sure? Start with the sample file.”', ['plain', 'first-success']))),
        look('link', part('Upload limits: ask around', ['reference'],
          'A developer needs the actual limits, in bytes and files.',
          fix('State them: up to 2 GB a file, 500 files at a time.', ['reference']))),
        look('button', part('Cancel')),
      ],
    },
    {
      key: 'screen-results', kind: 'Screen', stage: 'daily-use', moral: 'Say the result; then draw it.',
      parts: [
        look('title', part('Run 2026-03-14: results')),
        look('picture', part('chart.png (no description)', ['labels'],
          'Without a description, the result reaches only people who can see the chart.',
          fix('Describe it under the picture: “Flux falls from 8.1 to 3.4 over the week.”', ['labels']))),
        look('menu', part('View: raw, smooth, masked, binned, stacked, ratio, residual, log, polar, sum, mean, median', ['one-thing'],
          'A dozen choices at once, for someone who came to see one result.',
          fix('Show “Smooth” and “Raw”, and the rest under “More”.', ['one-thing']))),
        look('text', part('Averages are worked out as usual', ['reference'],
          'A developer needs to know which average, over what.',
          fix('State it: mean of the last 24 rows, without masked ones.', ['reference']))),
        look('button', part('Download as CSV')),
      ],
    },
    {
      key: 'screen-delete', kind: 'Screen', stage: 'daily-use', moral: 'A dangerous button should say what it does.',
      parts: [
        look('title', part('Clean up project')),
        look('icon', part('🗑 (a button with no name)', ['labels'],
          'With no name, a screen reader or an agent cannot tell what the button will do.',
          fix('Name the button: “Delete old results (14 files)”.', ['labels', 'upfront']))),
        look('text', part('This will purge stale derived artifacts', ['plain'],
          "A newcomer can't tell whether their own data is about to go.",
          fix('Say it: “This deletes results you can make again. Your data files are kept.”', ['plain']))),
        look('check', part('Keep the runs named in keep.txt', ['example'],
          'Someone back after months does not remember what is in that file, and no example shows it.',
          fix('Show an example: “Keep the last 3 runs (such as run-2026-03-14).”', ['example']))),
        look('button', part('Not now')),
      ],
    },
    {
      key: 'screen-signin', kind: 'Web page', stage: 'first-run', moral: 'Ask for one thing, then the next.',
      parts: [
        look('title', part('Sign in to {tool}')),
        look('field', part('Email')),
        look('menu', part('Sign in with: 9 services, 4 institutions, a card, a code, a key or a phone', ['one-thing'],
          'Sixteen ways to sign in, all at once, when most people use one.',
          fix('Ask for the email first, then show the one way that applies.', ['one-thing']))),
        look('text', part('Session length: the standard one', ['reference'],
          'A developer needs the real length, in minutes.',
          fix('State it: 60 minutes, renewed by each request.', ['reference']))),
        look('picture', part('To continue, answer the puzzle in the picture', ['no-prompt'],
          "An agent signing in for its user can't answer it.",
          fix('Offer an access key made ahead of time.', ['no-prompt']))),
      ],
    },
    {
      key: 'screen-jobs', kind: 'Web page', stage: 'daily-use', moral: 'Make the list short and the state plain.',
      parts: [
        look('title', part('Your jobs')),
        look('text', part('Showing all 1,240 jobs since 2019', ['one-thing'],
          'Everything ever run, when the question is how today’s run went.',
          fix('Start with the last five, and offer “Show older”.', ['one-thing']))),
        look('link', part('Start a job with the settings of a saved run', ['example'],
          'Someone back after months does not know which saved run to pick. One filled-in example would do.',
          fix('Show one: “Like run-2026-03-14: fit, 4 threads”.', ['example']))),
        look('text', part('For programs: save this page as a picture', ['machine'],
          'A program cannot read job states out of a picture.',
          fix('Offer the list as JSON at /jobs.json.', ['machine']))),
        look('button', part('Stop job 1240')),
      ],
    },
    {
      key: 'screen-update', kind: 'Screen', stage: 'upgrade', moral: 'An update screen has one question to answer: what now?',
      parts: [
        look('title', part('Update available')),
        look('text', part('Migrates your schema to the new ORM layer', ['plain'],
          "A newcomer can't tell whether to press Update.",
          fix('Say it: “Your projects will open faster. Nothing you made changes.”', ['plain']))),
        look('link', part('What changed: the interface', ['reference'],
          'A developer needs the names and types that changed.',
          fix('List them: load(path) is now load(path, strict=True).', ['reference']))),
        look('text', part('The program waits here until someone answers', ['no-prompt'],
          'With nobody there it waits forever.',
          fix('Carry on with the current version after one minute, and say so.', ['no-prompt']))),
        look('button', part('Update')),
      ],
    },
  ],

  BETTER: [
    {
      key: 'screen-empty', kind: 'Screen', stage: 'first-run', situation: 'Two versions of the first screen of a new project.', moral: 'An empty screen is a chance to say what comes first.',
      versions: [
        version('[ Projects ]\n\n   (nothing here)', { 'first-success': 'It gives a newcomer nothing to do first.', 'next-step': 'Nothing says what comes next.' }),
        version('[ Projects ]\n\n   No projects yet.\n   [ Try the sample project ]'),
      ],
    },
    {
      key: 'screen-warning', kind: 'Screen', stage: 'daily-use', situation: 'Two versions of a status screen.', moral: 'Put the news where reading starts.',
      versions: [
        version('[ Status ]\nVersion 4.2, theme: light, 12 plugins, 3 users, uptime 41 days\nLast backup: failed', { upfront: 'The one line that matters is last, after facts nobody came for.' }),
        version('[ Status ]\nLast backup: failed. [ Try again ]\nVersion 4.2, uptime 41 days'),
      ],
    },
    {
      key: 'screen-icons', kind: 'Screen', stage: 'daily-use', situation: 'Two toolbars for the same screen.', moral: 'A picture of a thing is not its name.',
      versions: [
        version('[ ⟳ ] [ ⤓ ] [ ⌗ ] [ ◐ ]', { labels: 'None of the four buttons has a name.' }),
        version('[ ⟳ Refresh ] [ ⤓ Download ] [ ⌗ Grid ] [ ◐ Dark ]'),
      ],
    },
  ],

  WHO: [
    {
      key: 'screen-wizard', kind: 'Screen', stage: 'first-run', moral: 'One question to a screen is a guide rail for a beginner.',
      text: '[ Step 1 of 3 ]\nWhere is your data?\n   Drag its picture here with the mouse.\n   Example: drag run1.raw\n[ Next ]',
      fails: { keyboard: 'Only a mouse can drag, so Noor and Relay cannot start.', reference: 'No types, limits or defaults for Sam.' },
    },
    {
      key: 'screen-console', kind: 'Screen', stage: 'daily-use', moral: 'A screen made for an expert should be found by experts only.',
      text: '[ Console ]  since 2.4\nGET /jobs?state=failed -> list[Job]   status 0 or 3, cause in "error"\nFields: id: int, state: str, error: str | None\n[S] skip  [R] retry  [J] copy as JSON  (38 more keys)',
      fails: { plain: 'Requests, types and status codes are jargon to Ana.', example: 'No worked example for Leo.', upfront: 'For Noor, listening, the detail comes before anything about the jobs.', 'one-thing': 'Forty-one keys at once is a lot for anyone who needs two.' },
    },
  ],

  CHANGES: [
    change('sc-names', 'Give every picture button a name in words.', ['labels']),
    change('sc-five', 'Show five jobs at first instead of all of them.', ['one-thing']),
    change('sc-shadow', 'Add softer shadows behind every window.', []),
    change('sc-json', 'Offer every page’s data as JSON.', ['machine']),
  ],
};
