'use strict';
// Every answer follows from the persona library. These tests re-derive each answer from the
// artifacts and personas on their own, rebuild the bank to check the committed file, and check
// the published site.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const Fables = require('../fables-core/fables.js');
const { NEEDS, PERSONAS, FIRST_CAST, sideOf } = require('../tools/personas.js');
const { FAILURES, BETTER, WHO, CHANGES } = require('../tools/artifacts.js');
const { POOLS } = require('../tools/pools/index.js');
const { build } = require('../tools/build-bank.js');
const { buildSite, loadBank } = require('../tools/build-site.js');

// A version is metadata, not content: pins of published puzzles leave it out.
const unversioned = (list) => list.map(({ puzzleVersion, ...p }) => p);
const committed = loadBank();
const questions = [...committed.daily.flatMap((d) => d.parts ?? [d]), ...committed.unlimited];
const fails = (needs, persona) => needs.some((n) => PERSONAS[persona].needs.includes(n));
const byKey = (list) => Object.fromEntries(list.map((x) => [x.key, x]));
const all = (shape, first) => [...first, ...POOLS.flatMap((p) => p[shape])];
const SOURCES = { failure: byKey(all('FAILURES', FAILURES)), better: byKey(all('BETTER', BETTER)), who: byKey(all('WHO', WHO)), serves: byKey(all('CHANGES', CHANGES)) };
const castOf = (q) => POOLS.find((p) => p.key === q.pool)?.cast ?? FIRST_CAST;

// Everything published in the first edition must stay exactly as it was, IDs and numbers included.
test('adding pools never changes a puzzle that already exists', () => {
  const v1 = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'bank-v1.json'), 'utf8'));
  assert.deepEqual(unversioned(committed.daily.slice(0, v1.daily.length)), v1.daily);
  assert.deepEqual(unversioned(committed.unlimited.slice(0, v1.unlimited.length)), v1.unlimited);
});

test('every artifact has its own key', () => {
  const keys = ['FAILURES', 'BETTER', 'WHO', 'CHANGES'].flatMap((k) => all(k, { FAILURES, BETTER, WHO, CHANGES }[k]).map((x) => x.key));
  assert.equal(new Set(keys).size, keys.length);
});

test('a pool asks each question once across its weeks, and no flaw twice', () => {
  for (const pool of POOLS) {
    const asked = [...committed.daily, ...committed.unlimited].flatMap((d) => d.parts ?? [d]).filter((q) => q.pool === pool.key && !['serves', 'gains'].includes(q.kind))
      .map((q) => `${q.source}|${q.kind === 'failure' ? q.answer : q.kind === 'loses' ? `v${q.version}` : q.kind === 'both' ? `both ${q.personas.map((p) => p.id)}` : q.persona?.id ?? ''}`);
    assert.equal(new Set(asked).size, asked.length, pool.key);
  }
});

test('every pool contributes whole weeks', () => {
  for (const pool of POOLS) {
    const days = committed.daily.filter((d) => (d.parts ?? [d])[0].pool === pool.key);
    assert.equal(days.length, pool.weeks * 7, pool.key);
  }
});

test('every need belongs to someone in the cast, and needs split people from the agent', () => {
  for (const n of Object.keys(NEEDS)) assert.ok(sideOf(n, Object.keys(PERSONAS)), n);
  assert.equal(sideOf('machine'), 'agent');
  assert.equal(sideOf('plain'), 'human');
  assert.equal(sideOf('next-step'), 'both');
});

test('every artifact uses only needs from the library', () => {
  const used = [
    ...all('FAILURES', FAILURES).flatMap((a) => a.parts.flatMap((p) => [...p.fails, ...(p.fix?.meets ?? [])])),
    ...all('BETTER', BETTER).flatMap((b) => b.versions.flatMap((v) => Object.keys(v.fails))),
    ...all('WHO', WHO).flatMap((w) => Object.keys(w.fails)),
    ...all('CHANGES', CHANGES).flatMap((c) => c.meets),
  ];
  for (const n of used) assert.ok(NEEDS[n], `unknown need ${n}`);
  for (const a of all('FAILURES', FAILURES)) for (const p of a.parts) assert.equal(!!p.note, p.fails.length > 0, `${a.key}: a failing part needs a note, and only a failing part`);
});

// If one step is marked down for a tool it never names, no other step may lean on an unnamed tool
// without being marked too, or there are two fair answers (issues #28 and #35).
test('an unstated prerequisite is the only one in its artifact', () => {
  const leans = (text) => /git clone|conda |docker |npm |pip install (?!--upgrade)/.test(text) && !/needs|you need/i.test(text);
  for (const a of all('FAILURES', FAILURES)) {
    if (!a.parts.some((p) => p.fails.includes('prereq'))) continue;
    for (const p of a.parts) assert.ok(p.fails.includes('prereq') || !leans(p.text), `${a.key}: ${p.text}`);
  }
});

// An agent acts only on what is written down, so a line that sends the reader to memory or custom
// ("do as you did last time", "in the normal way") lets it down too. In a question about an agent,
// such a line may only be the answer (issue #39). The first edition is pinned, so it is left out.
test('no other choice asks an agent to follow steps that are not written down', () => {
  const unwritten = /\b(as|like) (you did|last time|before|in the (spring|summer|autumn|fall|winter)|for that one|others have)\b|\b(your|the|our) (usual|normal) (way|steps|scale|settings)\b|\bI usually\b|\bas needed\b|\bthe new way\b|\bwe use here\b/i;
  for (const line of ['do as you did last time', 'follow the same steps as for that one', 'Start a job like last time', 'in the normal way']) assert.match(line, unwritten);
  for (const q of questions.filter((x) => x.pool && x.kind === 'failure' && x.persona.kind === 'agent')) {
    q.choices.forEach((c, i) => assert.ok(i === q.answer || !unwritten.test(c.label), `${q.id}: ${c.label}`));
  }
});

test('each answer is the only choice that fits, re-derived from the personas', () => {
  for (const q of questions) {
    if (q.kind === 'failure') {
      const a = SOURCES.failure[q.source];
      const bad = a.parts.map((p, i) => i).filter((i) => fails(a.parts[i].fails, q.persona.id));
      assert.deepEqual(bad, [q.answer], q.id);
    } else if (q.kind === 'better') {
      const b = SOURCES.better[q.source];
      const fit = q.choices.map((c, i) => i).filter((i) => !fails(Object.keys(b.versions[q.choices[i].version].fails), q.persona.id));
      assert.deepEqual(fit, [q.answer], q.id);
    } else if (q.kind === 'who') {
      const w = SOURCES.who[q.source];
      const fit = q.choices.map((c, i) => i).filter((i) => !fails(Object.keys(w.fails), q.choices[i].persona.id));
      assert.deepEqual(fit, [q.answer], q.id);
    } else if (q.kind === 'serves') {
      const [key, fixPart] = q.source.split('#fix');
      const meets = fixPart === undefined ? SOURCES.serves[key].meets : SOURCES.failure[key].parts[Number(fixPart)].fix?.meets;
      assert.ok(meets, `${q.id}: fix not found`);
      const human = meets.some((n) => ['human', 'both'].includes(sideOf(n, castOf(q))));
      const agent = meets.some((n) => ['agent', 'both'].includes(sideOf(n, castOf(q))));
      assert.equal(q.answer, human && agent ? 2 : human ? 0 : agent ? 1 : 3, q.id);
    } else if (q.kind === 'now') {
      const n = POOLS.flatMap((p) => p.NOW ?? []).find((x) => x.key === q.source);
      assert.ok(PERSONAS[q.persona.id].needs.includes(n.need), q.id);
      const meets = (label) => n.options.find((o) => o.text === label || o.text.replaceAll('{tool}', '') === label).meets;
      assert.deepEqual(q.choices.map((c, i) => i).filter((i) => meets(q.choices[i].label).includes(n.need)), [q.answer], q.id);
    } else if (q.kind === 'order') {
      const o = POOLS.flatMap((p) => p.ORDER ?? []).find((x) => x.key === q.source);
      assert.deepEqual([...q.answer].sort(), o.steps.map((_, i) => i), q.id);
      const at = (k) => q.answer.findIndex((c) => q.choices[c].label === o.steps[k].text);
      o.steps.forEach((s, k) => s.after.forEach((b) => assert.ok(at(b) < at(k), q.id)));
      assert.notDeepEqual(q.answer, o.steps.map((_, i) => i), `${q.id} is shown already in order`);
    } else if (q.kind === 'both') {
      const b = SOURCES.better[q.source];
      const fit = q.choices.map((c, i) => i).filter((i) => q.personas.every((p) => !fails(Object.keys(b.versions[q.choices[i].version].fails), p.id)));
      assert.deepEqual(fit, [q.answer], q.id);
    } else if (q.kind === 'loses') {
      const b = SOURCES.better[q.source];
      assert.deepEqual(q.choices.map((c, i) => i).filter((i) => fails(Object.keys(b.versions[q.version].fails), q.choices[i].persona.id)), [q.answer], q.id);
    } else if (q.kind === 'gains') {
      const [key, fixPart] = q.source.split('#fix');
      const meets = fixPart === undefined ? SOURCES.serves[key].meets : SOURCES.failure[key].parts[Number(fixPart)].fix.meets;
      assert.deepEqual(q.choices.map((c, i) => i).filter((i) => fails(meets, q.choices[i].persona.id)), [q.answer], q.id);
    } else assert.fail(`unknown kind ${q.kind}`);
  }
});

test('every puzzle involving the agent is flagged for review', () => {
  for (const q of questions) {
    const agent = q.persona?.kind === 'agent' || (q.choices ?? []).some((c) => c.persona?.kind === 'agent') || (q.kind === 'serves' && [1, 2].includes(q.answer));
    if (agent) assert.equal(q.review, true, q.id);
  }
});

test('the committed bank is what the builder makes', () => {
  assert.deepEqual(committed, JSON.parse(JSON.stringify(build())));
});

test('the bank passes the core checks, with a climbing week and a Sunday capstone', () => {
  assert.deepEqual(Fables.validateBank(committed), { ok: true, errors: [] });
  assert.equal(committed.daily.length, 28 + 7 * POOLS.reduce((n, p) => n + p.weeks, 0));
  assert.ok(committed.unlimited.length >= 60);
  for (const day of committed.daily) {
    const parts = day.parts ?? [day];
    assert.equal(parts.length, day.capstone ? 3 : 1, day.id);
    assert.ok(parts.at(-1).moral, `${day.id} has no moral`);
  }
});

test('every question is well formed and names a persona or the cast', () => {
  for (const q of questions) {
    assert.ok(q.prompt && q.explanation && q.stage && committed.stages[q.stage], q.id);
    assert.ok(q.persona || ['who', 'serves', 'both', 'loses', 'gains'].includes(q.kind), `${q.id} names no persona`);
    assert.ok(!/\{tool\}|\{TOOL\}/.test(JSON.stringify(q)), `${q.id} has an unfilled tool name`);
    if (q.kind !== 'order') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, q.id);
    assert.equal(new Set(q.choices.map((c) => c.label)).size, q.choices.length, `${q.id} has duplicate choices`);
  }
});

test('no artifact appears twice in the same week', () => {
  for (let w = 0; w < committed.daily.length / 7; w++) {
    const sources = committed.daily.slice(w * 7, w * 7 + 7).map((d) => (d.parts ?? [d])[0].source);
    assert.equal(new Set(sources).size, sources.length, `week ${w + 1}`);
  }
});

test('the published site holds only daily puzzles through today', () => {
  const out = mkdtempSync(join(tmpdir(), 'ux-site-'));
  try {
    const first = committed.daily[0].date;
    const r = buildSite(Fables.addDays(first, 2), out);
    assert.equal(r.daily, 3);
    const sandbox = {};
    new Function('window', readFileSync(join(out, 'puzzles', 'bank.js'), 'utf8'))(sandbox);
    assert.equal(sandbox.UDXFABLES_BANK.daily.length, 3);
    assert.equal(sandbox.UDXFABLES_BANK.unlimited.length, committed.unlimited.length);
    assert.equal(sandbox.UDXFABLES_BANK.cast.length, Object.keys(PERSONAS).length);
    for (const f of ['index.html', 'game.js', 'game.css', 'icons/icon.svg', 'fables-core/fables.js']) readFileSync(join(out, f));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('the vendored core has a version', () => {
  assert.match(readFileSync(join(__dirname, '..', 'fables-core', 'VERSION'), 'utf8').trim(), /^\d+\.\d+\.\d+$/);
});
