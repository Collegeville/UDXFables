// Pool: stakeholders. Status reports, roadmaps and funding updates, read by the people a project
// answers to and works with. Marked for review: it adds five people to the cast.
'use strict';
const { part, fix, version, change } = require('./shape.js');

const FAILURES = [
  {
    key: 'st-status', kind: 'Status report', stage: 'daily-use', moral: 'A status report has several readers; give each a line.',
    parts: [
      part('{tool}: status for March'),
      part('Impact: the usual good things.', ['impact'], 'A sponsor has to be able to say what the money changed, and for whom.', fix('Say it: “Two labs now finish in a day what took a week.”', ['impact'])),
      part('Team: everyone is as busy as ever.', ['workload'], 'A line manager needs to see who has too much to do, and where help is missing.', fix('Say it: “Two people carry all user support; we need a third by May.”', ['workload'])),
      part('Schedule: we are getting there.', ['dates'], 'A project manager needs the next date and whether it will be met.', fix('Give it: “Version 3 is due May 12; it is now expected May 26.”', ['dates'])),
      part('Interfaces: some things other teams use have moved.', ['affects'], 'A neighboring team needs to know what they use that has changed.', fix('List it: “load() moved to the reader package; the old name works until June.”', ['affects'])),
    ],
  },
  {
    key: 'st-roadmap', kind: 'Roadmap', stage: 'discover', moral: 'A roadmap without dates or doors is a wish list.',
    parts: [
      part('{tool}: where we are going'),
      part('Next: a new engine, when it is ready.', ['dates'], 'Nothing can be planned against “when it is ready”.', fix('Give a date, and how sure you are: “September, likely”.', ['dates'])),
      part('Teams that build on us should keep an eye out.', ['affects'], 'What to watch for is the part a neighboring team needs.', fix('Say it: “The file format gets a new field in July. Old files still open.”', ['affects'])),
      part('Want to shape this? You know where to find us.', ['join'], 'Someone outside does not know where to find you.', fix('Say where: “Open call on the first Tuesday of the month; link on the front page.”', ['join'])),
      part('Why this engine: the benefits are clear.', ['impact'], 'A sponsor has to be able to repeat the benefit to others.', fix('State it: “Runs that need a cluster today will fit on a laptop.”', ['impact'])),
    ],
  },
  {
    key: 'st-funding', kind: 'Funding update', stage: 'daily-use', moral: 'End a request with the request.',
    parts: [
      part('{tool}: year two in review'),
      part('We would welcome your continued support in some form.', ['decision'], 'A sponsor can’t act on a request that does not say what is being asked.', fix('Ask: “Please decide by June 1 whether to fund a third year, at the same level.”', ['decision'])),
      part('Risks: the normal ones for software.', ['risk'], 'A project manager needs the actual risks, to plan around them.', fix('Name them: “The only expert on the solver leaves in August.”', ['risk'])),
      part('Staff: the plan needs about one more person’s effort, somehow.', ['workload'], 'A line manager has to find that effort in someone’s week.', fix('Say whose: “Half of a tester and half of a writer, from May.”', ['workload'])),
      part('Outsiders can take part in the usual ways.', ['join'], 'People outside do not know the usual ways.', fix('List them: the forum, the monthly call, and first issues marked “welcome”.', ['join'])),
    ],
  },
  {
    key: 'st-launch', kind: 'Announcement', stage: 'discover', moral: 'Announce it for the people who were not in the room.',
    parts: [
      part('{tool} 3 is here'),
      part('It leverages a paradigm-shifting substrate.', ['everyday'], 'Someone from outside the field can’t tell what it does.', fix('Say it: “It finds faults in sensor data before they spoil a result.”', ['everyday'])),
      part('Colleagues: adjust your pipelines as appropriate.', ['affects'], 'A neighboring team needs to know exactly what to adjust.', fix('Say it: “Replace --old with --engine 2 in your nightly jobs.”', ['affects'])),
      part('A follow-up release comes after the summer, or so.', ['dates'], 'A project manager needs a date to plan the follow-up.', fix('Give it: “3.1 is planned for September 14.”', ['dates'])),
      part('Next steps from leadership would be appreciated.', ['decision'], 'A sponsor needs to know which decision is wanted, and by when.', fix('Ask: “Please approve the support plan by May 30.”', ['decision'])),
    ],
  },
];

const BETTER = [
  { key: 'st-ask', kind: 'Funding update', stage: 'daily-use', concept: 'stakeholders', situation: 'Two ways to end a funding update.', moral: 'A decision needs a question and a date.',
    versions: [version('We hope this conveys the value of the work, and look forward to a\nfruitful dialogue.', { decision: 'It asks for nothing that can be decided.' }), version('Please decide by June 1: fund a third year at the same level, or\nclose the project in December.')] },
  { key: 'st-risk', kind: 'Status report', stage: 'daily-use', concept: 'stakeholders', situation: 'Two ways to report a risk.', moral: 'A risk worth reporting has a date and a plan.',
    versions: [version('There may be some challenges ahead, as always.', { risk: 'No one can plan around a challenge that isn’t named.', dates: 'Nothing says when.' }), version('The solver expert leaves August 1. Plan: two people learn it by July 15.')] },
  { key: 'st-neighbors', kind: 'Message to other teams', stage: 'upgrade', concept: 'stakeholders', situation: 'Two messages to the teams that build on {tool}.', moral: 'Tell your neighbors before you move the fence.',
    versions: [version('Exciting changes are coming to our internals!', { affects: 'It doesn’t say what the other teams will have to do.' }), version('On July 1 load() needs a second argument. Until then both forms work.')] },
];

const WHO = [
  { key: 'st-who-sponsor', kind: 'One-page summary', stage: 'discover', concept: 'stakeholders', moral: 'A sponsor reads for the difference and the decision.',
    text: 'What changed: two labs finish in a day what took a week.\nIn everyday words: it finds faults in sensor data early.\nWhat we ask: approve year three by June 1.',
    fails: { workload: 'Nothing on who has too much to do, which a line manager looks for.', dates: 'No schedule for a project manager.', risk: 'No risks either.', affects: 'Nothing on what changes for other teams.', join: 'No way in for people outside.' } },
  { key: 'st-who-plan', kind: 'Plan', stage: 'daily-use', concept: 'stakeholders', moral: 'A plan is for the person who has to keep it.',
    text: 'May 12  freeze      at risk: the solver expert is away May 4-11\nMay 26  release\nJun 9   follow-up   fallback: ship without the plot tool',
    fails: { impact: 'A sponsor can’t tell what difference the release makes.', workload: 'It doesn’t show who is overloaded.', affects: 'Other teams can’t see what changes for them.', everyday: 'People outside can’t tell what any of it is.' } },
];

const CHANGES = [
  change('st-c-welcome', 'Put a “How to take part” box on the front page.', ['join']),
  change('st-c-effect', 'Open every report with one sentence on what the work changed, and for whom.', ['impact']),
  change('st-c-dates', 'Add the next date, and how sure we are of it, to every report.', ['dates']),
  change('st-c-notice', 'Tell other teams two months before anything they use changes.', ['affects']),
  change('st-c-hours', 'Show each month who has more work than time.', ['workload']),
];

const byKey = Object.fromEntries([...FAILURES, ...BETTER, ...WHO, ...CHANGES].map((x) => [x.key, x]));
const CAST = ['imani', 'victor', 'mei', 'tomas', 'grace'];
// Entries: ['who', key] | ['better', key, person] | ['failure', key, person] | ['gains', key, people]
function question([type, key, arg], tool, r, Q) {
  const src = byKey[key.split('#')[0]];
  if (type === 'who') return Q.who(src, tool, r);
  if (type === 'better') return Q.better(src, arg, tool, r);
  if (type === 'failure') return Q.failure({ ...src, concept: 'stakeholders' }, arg, tool);
  const c = key.includes('#') ? { key: `${src.key}#fix${key.split('#')[1]}`, text: `A fix: ${src.parts[Number(key.split('#')[1])].fix.text}`, meets: src.parts[Number(key.split('#')[1])].fix.meets } : src;
  return Q.gains(c, arg, tool, r, { stage: src.stage ?? 'daily-use' });
}

const WEEKS = [
  [[['who', 'st-who-sponsor']], [['better', 'st-ask', 'imani']], [['failure', 'st-status', 'mei']], [['failure', 'st-roadmap', 'grace']], [['failure', 'st-launch', 'tomas']], [['gains', 'st-c-effect', ['imani', 'victor', 'tomas']]], [['failure', 'st-funding', 'imani'], ['failure', 'st-funding', 'mei'], ['gains', 'st-funding#4', ['grace', 'victor', 'mei']]]],
  [[['who', 'st-who-plan']], [['better', 'st-neighbors', 'tomas']], [['failure', 'st-launch', 'grace']], [['failure', 'st-funding', 'victor']], [['failure', 'st-roadmap', 'tomas']], [['gains', 'st-c-dates', ['mei', 'grace', 'imani']]], [['failure', 'st-status', 'imani'], ['failure', 'st-status', 'victor'], ['gains', 'st-status#4', ['tomas', 'mei', 'grace']]]],
];
const EXTRA = [
  ['better', 'st-risk', 'mei'], ['failure', 'st-status', 'tomas'], ['failure', 'st-roadmap', 'mei'], ['failure', 'st-roadmap', 'imani'], ['failure', 'st-launch', 'mei'], ['failure', 'st-launch', 'imani'], ['failure', 'st-funding', 'grace'],
  ['gains', 'st-c-welcome', ['grace', 'imani', 'mei']], ['gains', 'st-c-notice', ['tomas', 'imani', 'victor']], ['gains', 'st-c-hours', ['victor', 'grace', 'tomas']],
];

module.exports = { key: 'stakeholders', concept: 'stakeholders', weeks: 2, review: true, cast: CAST, moral: 'Every reader of a report wants a different line of it.', FAILURES, BETTER, WHO, CHANGES, WEEKS, EXTRA, question, moralOf: ([, key]) => byKey[key.split('#')[0]].moral };
