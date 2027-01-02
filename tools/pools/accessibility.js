// Pool: accessibility and cognitive load. Who can use this at all, and how much it asks of them.
// The pool is marked for review: it adds Noor to the cast.
'use strict';
const { part, fix, version, change } = require('./shape.js');

module.exports = {
  key: 'accessibility', concept: 'accessibility', weeks: 4, review: true,
  cast: ['ana', 'leo', 'noor', 'sam', 'relay'],
  moral: 'If it can only be seen, some people can’t use it.',

  // Pictures without words and mouse-only actions trouble Noor and Relay alike, so an artifact has
  // either one of those or a flaw that troubles Relay alone, never both.
  FAILURES: [
    {
      key: 'results-page', kind: 'Results page', stage: 'daily-use', moral: 'A chart without words is a chart for some.',
      parts: [
        part('# Results, week 14'),
        part('[picture: chart1.png, no description]', ['labels'],
          'With no description, a screen reader or an agent gets “picture” and nothing more. The result is in there.',
          fix('Describe it: “Line chart: flux falls from 8.1 on Monday to 3.4 on Friday.”', ['labels'])),
        part('Show as: raw, smooth, masked, binned, stacked, ratio, residual, log, linear, polar, sum or mean', ['one-thing'],
          'Twelve choices at once, most of them rarely used, for someone who wants to see the result.',
          fix('Show the two common choices, and put the rest under “More”.', ['one-thing'])),
        part('The numbers are averaged in the customary way.', ['reference'],
          'A developer needs the exact method: which average, over how many rows.',
          fix('State it: the mean of the last 24 rows, leaving out masked ones.', ['reference'])),
        part('Updated every Monday at noon.'),
      ],
    },
    {
      key: 'settings-window', kind: 'Settings window', stage: 'daily-use', moral: 'A control with no name is a wall.',
      parts: [
        part('Settings for {tool}'),
        part('[ ◐ ]  [ ⟳ ]  [ ⌗ ]  (three buttons, no names)', ['labels'],
          'Without names, a screen reader says “button, button, button”, and an agent knows no more.',
          fix('Name them: Dark theme, Refresh, Show grid.', ['labels'])),
        part('All 64 settings are on this one page, in no groups.', ['one-thing'],
          'Sixty-four settings at once is too much to face for someone who needs one of them.',
          fix('Group them under five headings, with the common ones first.', ['one-thing'])),
        part('The allowed values are the sensible ones.', ['reference'],
          'A developer needs the actual range and default of each setting.',
          fix('List each setting with its type, range and default.', ['reference'])),
        part('Changes take effect at once, and can be undone.'),
      ],
    },
    {
      key: 'plot-editor', kind: 'Plot editor', stage: 'daily-use', moral: 'Not everyone holds a mouse.',
      parts: [
        part('Edit your plot'),
        part('To move a label, drag it with the mouse. There is no other way.', ['keyboard'],
          'Without a mouse, a label cannot be moved at all.',
          fix('Let the arrow keys move the selected label, and take positions as --label-at X,Y.', ['keyboard'])),
        part('For the house style, set it up as you normally would.', ['example'],
          'Someone who was last here in spring has no “normally”. One example would help.',
          fix('Show one: {tool} plot run1.csv --style house.', ['example', 'copyable'])),
        part('The file format of a saved plot: see the code.', ['reference'],
          'A developer needs the fields and their types.',
          fix('List the fields of a saved plot, with types and defaults.', ['reference'])),
        part('Saved plots are kept next to the data.'),
      ],
    },
    {
      key: 'file-picker', kind: 'File window', stage: 'daily-use', moral: 'The fastest path should not be the only path.',
      parts: [
        part('Choose a file to open'),
        part('Files open only with a double click.', ['keyboard'],
          'Without a mouse there is no double click, and the file stays closed.',
          fix('Let Enter open the selected file, and add {tool} open FILE.', ['keyboard'])),
        part('Every file on the computer is listed, newest to oldest, 4,812 in all.', ['one-thing'],
          'Thousands of files to face when the one wanted is in the project folder.',
          fix('Start in the project folder, and offer “Show all files”.', ['one-thing'])),
        part('Hidden kinds of file follow the standard pattern.', ['reference'],
          'Which pattern? A developer adding a file format needs it exactly.',
          fix('State it: names that start with a dot, and names ending in .tmp.', ['reference'])),
        part('Files in use by someone else say so.'),
      ],
    },
    {
      key: 'email-report', kind: 'Email report', stage: 'daily-use', moral: 'An email should read well when it is read aloud.',
      parts: [
        part('Subject: {tool} weekly report'),
        part('The whole report is one picture of a table.', ['labels'],
          'The email holds no words at all for a screen reader or an agent to read.',
          fix('Send the table as text.', ['labels', 'machine'])),
        part('Below it: 40 links of equal size, most of them to old reports.', ['one-thing'],
          'Forty equal links leave a busy reader to hunt for the one that matters.',
          fix('Lead with “This week’s report”, and link the archive once.', ['one-thing'])),
        part('To repeat an analysis, use {tool} run with --from and the name of the earlier run.', ['example'],
          'Someone who was last here in the spring has forgotten what a run name looks like. No example shows one.',
          fix('Show the command: {tool} run --from run-2026-03-14.', ['example', 'copyable'])),
        part('Sent every Friday at five.'),
      ],
    },
    {
      key: 'first-form', kind: 'Sign-up form', stage: 'first-run', moral: 'Ask for little, and answer in a form the reader can use.',
      parts: [
        part('Create your {tool} project'),
        // Labels and defaults, so this is too much only for people; written steps, so an agent can follow them (issue #39).
        part('Before the first run, look over all 31 settings. Each has a label and a default.', ['one-thing'],
          'Thirty-one settings at once, when two would be enough to start.',
          fix('Ask for the project name and the data folder; leave the rest for later.', ['one-thing', 'first-success'])),
        part('To copy an earlier project, follow the written steps below. No example is shown.', ['example'],
          'Someone back after months has forgotten the details. One worked example would do.',
          fix('Show one: {tool} new spring --like autumn.', ['example', 'copyable'])),
        part('Creating a project from a script? The reply is a web page, laid out for reading on a screen.', ['machine'],
          'An agent creates the project with a script, then needs its identifier to go on. In a page laid out for the eye, it has to guess which words are the identifier; JSON would name it.',
          fix('Return JSON with the project’s identifier.', ['machine'])),
        part('You can rename the project at any time.'),
      ],
    },
    {
      key: 'lesson-pages', kind: 'Tutorial', stage: 'first-run', moral: 'Teach one thing, then the next.',
      parts: [
        part('Learn {tool} in an hour'),
        part('Page 1 introduces all nine commands and their options together.', ['one-thing'],
          'Nine commands at once leaves a learner with none.',
          fix('Introduce one command per page, and let the reader try each.', ['one-thing', 'first-success'])),
        part('What each command returns is left as an exercise.', ['reference'],
          'A developer wants the return values stated.',
          fix('State what each command returns, and its type.', ['reference'])),
        part('Each page waits for a quiz answer before the next one loads.', ['no-prompt'],
          'An agent reading the tutorial for its user stops at the first quiz.',
          fix('Let every page load without the quiz.', ['no-prompt'])),
        part('The whole text can be read from the keyboard.'),
      ],
    },
    {
      key: 'sensor-list', kind: 'Sensor list', stage: 'daily-use', moral: 'Start small, and let people ask for more.',
      parts: [
        part('Sensors'),
        part('All 900 sensors are listed at once, with every reading from today.', ['one-thing'],
          'Nine hundred lists of readings, when a reader wants one region.',
          fix('Start with the 12 regions; open one to see its sensors.', ['one-thing'])),
        part('Positions use the customary coordinates.', ['reference'],
          'A developer cannot place a sensor without knowing which coordinates.',
          fix('Name them: longitude and latitude in degrees, WGS 84.', ['reference'])),
        part('The list is sent to programs as loose prose.', ['machine'],
          'A program would have to guess where each reading begins and ends.',
          fix('Offer the list as JSON.', ['machine'])),
        part('Press R to refresh.'),
      ],
    },
    {
      key: 'recover-window', kind: 'Error message', stage: 'daily-use', moral: 'When things go wrong, offer one good way out.',
      parts: [
        part('Saving failed: the disk is full. Free some space and save again.'),
        part('Or choose one of the fourteen ways to recover listed here.', ['one-thing'],
          'Fourteen ways out, at a bad moment, is as good as none.',
          fix('Offer the one safest way, and “Other ways to recover”.', ['one-thing'])),
        part('Recovered files use the usual naming.', ['reference'],
          'A developer whose code looks for recovered files needs the exact pattern.',
          fix('State it: NAME.recovered-N.csv, with N counting up from 1.', ['reference'])),
        part('Nothing else runs until someone answers this message.', ['no-prompt'],
          'With nobody there, it waits forever.',
          fix('With no one to answer, take the safest way and say so.', ['no-prompt'])),
      ],
    },
    {
      key: 'help-booking', kind: 'Booking page', stage: 'get-help', moral: 'Make the simple request simple.',
      parts: [
        part('Book a help session'),
        part('First choose a helper from 58, by reading their profiles.', ['one-thing'],
          'Fifty-eight profiles is a lot to read before asking for help.',
          fix('Offer “Any helper”, already chosen.', ['one-thing'])),
        part('To ask about an earlier analysis, give its run name and what you want to do with it.', ['example'],
          'What does a run name look like? A returning user needs to see one.',
          fix('Show one: “Topic: repeat run-2026-03-14 with new data”.', ['example'])),
        part('Booking asks you to confirm twice.', ['no-prompt'],
          "An agent booking for its user can't confirm.",
          fix('Book in one step, with the command to cancel shown afterward: {tool} cancel 5521.', ['no-prompt', 'copyable'])),
        part('Sessions last 20 minutes.'),
      ],
    },
  ],

  BETTER: [
    {
      key: 'chart-words', kind: 'Results page', stage: 'daily-use', situation: 'Two ways to publish the same chart.', moral: 'Say what the picture says.',
      versions: [
        version('[picture: flux.png]', { labels: 'The picture has no description, so a screen reader has nothing to say.' }),
        version('[picture: flux.png, described as “Flux by day: 8.1 on Monday,\nfalling to 3.4 on Friday”]'),
      ],
    },
    {
      key: 'menu-size', kind: 'Menu', stage: 'daily-use', situation: 'Two versions of the main menu.', moral: 'Choices cost attention.',
      versions: [
        version('New, Open, Convert, Merge, Fit, Plot, Export, Import, Sync, Clean,\nReplay, Diff, Share, Lock, Tag, Split, Audit, Report', { 'one-thing': 'Eighteen choices at once, with nothing to say which matter.' }),
        version('Open, Fit, Plot, More…'),
      ],
    },
    {
      key: 'shortcut-keys', kind: 'Documentation', stage: 'daily-use', situation: 'Two ways to let people mark a row to skip.', moral: 'Give every action a key.',
      versions: [
        version('Right-click the row with the mouse, then click Skip.', { keyboard: 'It can only be done with a mouse.' }),
        version('Move to the row and press S. (Or right-click it and choose Skip.)'),
      ],
    },
    {
      key: 'status-words', kind: 'Status page', stage: 'daily-use', situation: 'Two ways to show which steps finished.', moral: 'Color can help; it can’t be the only one talking.',
      versions: [
        version('ingest ●   clean ●   fit ●   (green is done, red is failed)', { 'not-visual': 'The answer is only in the colors of the dots.' }),
        version('ingest: done   clean: done   fit: FAILED'),
      ],
    },
    {
      key: 'setup-steps', kind: 'First run', stage: 'first-run', situation: 'Two ways to set up a new project.', moral: 'Start with one thing.',
      versions: [
        version('Choose your engine, precision, cache, theme, units, locale, backend,\nscheduler, solver and color map to begin:', { 'one-thing': 'Ten choices before anything has happened.', plain: 'Most of the words mean nothing to a newcomer.' }),
        version('Where is your data? (You can change everything else later.)'),
      ],
    },
    {
      key: 'report-first', kind: 'Email report', stage: 'daily-use', situation: 'Two ways to begin the weekly email.', moral: 'What is heard first matters most.',
      versions: [
        version('You get this email because you are on the list. To leave, see below.\nThis list is run by the data group. [...]\nAlert: two sensors failed on Tuesday.', { upfront: 'The alert comes after everything else.' }),
        version('Alert: two sensors failed on Tuesday.\n[...]\nYou get this email because you are on the list.'),
      ],
    },
  ],

  WHO: [
    {
      key: 'spoken-summary', kind: 'Results page', stage: 'daily-use', moral: 'Words in order serve anyone who listens.',
      text: 'Summary, read first: two sensors failed on Tuesday; flux fell from 8.1 to 3.4.\nEvery picture is described. Press S for sensors, P for plots.\nFiles: results.csv (opening it asks you to confirm).',
      fails: { plain: '“Flux” and “sensors” are never explained for Ana.', example: 'Leo gets no worked command for rerunning it.', reference: 'No types or defaults for Sam.', 'no-prompt': "Opening the file asks a question Relay can't answer." },
    },
    {
      key: 'guided-start', kind: 'First run', stage: 'first-run', moral: 'One step at a time is a kindness to a beginner.',
      text: 'Welcome. One step at a time, with the mouse:\n1. Drag your data file onto the picture of a folder.\n2. You will see your first plot. That’s it!\nExample: drag run1.raw, and you will see 12 peaks.',
      fails: { keyboard: 'Dragging with the mouse is the only way in, and Noor uses the keyboard.', reference: 'None of the exact details Sam needs.', 'not-visual': 'Pictures and plots carry the meaning, which Relay cannot see.' },
    },
    {
      key: 'key-table', kind: 'Keyboard reference', stage: 'daily-use', moral: 'A dense reference is a good tool in the right hands.',
      text: 'Key   Action          Argument            Default  Since\nS     skip_row        row: int            current  2.1\nP     plot            style: str          "line"   2.0\nG     goto            row: int            1        2.4\n(38 more keys on this page. Any error is reported with its cause.)',
      fails: { plain: 'Arguments and types are jargon to Ana.', 'one-thing': 'Forty-one keys at once is too much for Leo, who needs two of them.', machine: 'A padded text table is not output Relay can parse.', labels: 'The table’s columns have no labels a screen reader can attach to each cell, so Noor hears loose words.' },
    },
    {
      key: 'alerts-json', kind: 'Command output', stage: 'daily-use', moral: 'One reader’s noise is another’s interface.',
      text: '$ {tool} alerts --json\n{"alerts": [{"sensor": 14, "state": "failed", "cause": "no power"},\n            {"sensor": 15, "state": "failed", "cause": "no power"}],\n "next": "check the supply, then run {tool} resume", "version": "2.4"}',
      fails: { plain: 'Raw JSON is hard going for Ana.', example: 'No worked example for Leo.', reference: 'The fields’ types are not given for Sam.', upfront: 'Read aloud, the punctuation comes before the point, so Noor waits for it.' },
    },
  ],

  CHANGES: [
    change('ac-describe', 'Write a description for every chart in the weekly report.', ['labels']),
    change('ac-keys', 'Make every menu item reachable with the Tab and Enter keys.', ['keyboard']),
    change('ac-fewer', 'Show three choices first, and put the rest under “More”.', ['one-thing']),
    change('ac-confetti', 'Celebrate each finished run with falling confetti.', []),
    change('ac-words', 'Write “failed” beside every red dot.', ['not-visual']),
    change('ac-unattended', 'Let every window be skipped with a setting.', ['no-prompt']),
  ],
};
