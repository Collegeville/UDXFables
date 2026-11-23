#!/usr/bin/env node
// Builds the UDXFables puzzle bank: node tools/build-bank.js
//
// Every answer is checked against the persona library (tools/personas.js): a question is made only
// when exactly one choice fits the named persona's needs.
//   failure  exactly one part of the artifact fails one of the persona's needs
//   better   exactly one version fails none of the persona's needs
//   who      exactly one offered persona has none of its needs failed by the artifact
//   serves   the answer is the side of the cast (people, agent, both, neither) whose needs the change meets
// Puzzles that involve the agent are marked `review: true`, for Mike's review.

'use strict';
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const Fables = require('../fables-core/fables.js');
const { NEEDS, PERSONAS, sideOf } = require('./personas.js');
const { FAILURES, BETTER, WHO, CHANGES } = require('./artifacts.js');

const SEED = 'udxfables-v1';
const FIRST_MONDAY = '2026-11-23';
const WEEKS = 4;
const ROOT = join(__dirname, '..');
const TOOLS = ['tidyrun', 'gridmerge', 'specfit', 'cellcount', 'tracealign', 'meshprep', 'logsift', 'datapack'];
const STAGES = { discover: 'Discover', install: 'Install', 'first-run': 'First run', 'daily-use': 'Daily use', 'get-help': 'Get help', contribute: 'Contribute' };
const CONCEPTS = ['persona', 'clarity', 'errors', 'first-contact', 'consistency', 'agent'];
const LETTERS = ['A', 'B', 'C'];

function rng(seedText) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const shuffle = (arr) => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { next, int, shuffle, pick: (arr) => arr[int(0, arr.length - 1)] };
}

const fill = (text, tool) => text.replaceAll('{tool}', tool).replaceAll('{TOOL}', tool.toUpperCase());
const hits = (fails, persona) => fails.filter((n) => PERSONAS[persona].needs.includes(n));
const needList = (needs) => needs.map((n) => NEEDS[n].label).join(' and ');
const quote = (text) => `“${text.split('\n')[0].trim()}${text.includes('\n') ? ' …' : ''}”`;
const personaCard = (id) => {
  const p = PERSONAS[id];
  return { id, name: p.name, who: p.who, kind: p.kind, role: p.role, level: p.level, goal: p.goal, constraints: p.constraints };
};
const fail = (msg) => { throw new Error(msg); };

// ---------- the questions; each throws if its answer is not the only one that fits

const Q = {
  failure(a, persona, tool) {
    const bad = a.parts.map((p, i) => [i, hits(p.fails, persona)]).filter(([, h]) => h.length);
    if (bad.length !== 1) fail(`${a.key} for ${persona}: ${bad.length} parts fail`);
    const [answer, needs] = bad[0];
    const p = PERSONAS[persona];
    const others = a.parts.filter((x, i) => i !== answer && x.fails.length)
      .map((x) => ({ x, who: Object.keys(PERSONAS).filter((q) => hits(x.fails, q).length) }))
      .filter((o) => o.who.length);
    const aside = others.length ? ` The part ${quote(fill(others[0].x.text, tool))} doesn't trouble ${p.name}, though it would let ${others[0].who.map((q) => PERSONAS[q].name).join(' and ')} down.` : '';
    const concept = persona === 'relay' ? 'agent' : needs.includes('stable') ? 'consistency' : a.concept;
    return {
      kind: 'failure', source: a.key, label: 'Tap it', concept, persona: personaCard(persona), stage: a.stage, artifactKind: a.kind,
      prompt: `Tap the part that lets ${p.name} down.`,
      choices: a.parts.map((x) => ({ label: fill(x.text, tool) })), answer,
      explanation: `${p.name} needs ${needList(needs)}. ${fill(a.parts[answer].note, tool)}${aside}`,
      review: persona === 'relay', failsNeeds: needs,
    };
  },

  better(b, persona, tool, r) {
    const ok = b.versions.map((v, i) => [i, hits(Object.keys(v.fails), persona)]).filter(([, h]) => !h.length);
    if (ok.length !== 1) fail(`${b.key} for ${persona}: ${ok.length} versions fit`);
    const p = PERSONAS[persona];
    const order = r.shuffle(b.versions.map((_, i) => i));
    const answer = order.indexOf(ok[0][0]);
    const why = order.map((v, k) => [k, hits(Object.keys(b.versions[v].fails), persona).map((n) => b.versions[v].fails[n])]).filter(([, w]) => w.length)
      .map(([k, w]) => `Version ${LETTERS[k]}: ${w.join(' ')}`);
    return {
      kind: 'better', source: b.key, label: 'Pick one', concept: persona === 'relay' ? 'agent' : b.concept, persona: personaCard(persona), stage: b.stage, artifactKind: b.kind,
      situation: fill(b.situation, tool),
      prompt: `Which version works better for ${p.name}?`,
      choices: order.map((v, k) => ({ label: `Version ${LETTERS[k]}`, text: fill(b.versions[v].text, tool), version: v })), answer,
      explanation: `${p.name} needs ${needList(p.needs.filter((n) => order.some((v) => b.versions[v].fails[n])))}. ${why.join(' ')}`,
      review: persona === 'relay',
    };
  },

  who(w, tool, r) {
    const ids = Object.keys(PERSONAS);
    const served = ids.filter((q) => !hits(Object.keys(w.fails), q).length);
    const failed = ids.filter((q) => hits(Object.keys(w.fails), q).length);
    if (!served.length || !failed.length) fail(`${w.key}: served ${served}, failed ${failed}`);
    const target = r.pick(served);
    const order = r.shuffle([target, ...failed.slice(0, 2)]);
    const why = order.filter((q) => q !== target).map((q) => w.fails[hits(Object.keys(w.fails), q)[0]]);
    return {
      kind: 'who', source: w.key, label: 'Who', concept: target === 'relay' ? 'agent' : w.concept, stage: w.stage, artifactKind: w.kind,
      text: fill(w.text, tool),
      prompt: 'It serves one of these people well. Which one?',
      choices: order.map((q) => ({ label: PERSONAS[q].name, persona: personaCard(q) })), answer: order.indexOf(target),
      explanation: `It fits ${PERSONAS[target].name}'s needs. ${why.join(' ')}`,
      review: order.includes('relay'),
    };
  },

  serves(c, tool, extra = {}) {
    const sides = new Set(c.meets.map(sideOf));
    const human = sides.has('human') || sides.has('both');
    const agent = sides.has('agent') || sides.has('both');
    const answer = human && agent ? 2 : human ? 0 : agent ? 1 : 3;
    const who = (n) => Object.values(PERSONAS).filter((p) => p.needs.includes(n)).map((p) => p.name).join(' and ');
    const explanation = c.meets.length
      ? `It gives ${c.meets.map((n) => `${NEEDS[n].label} (needed by ${who(n)})`).join(', and ')}.`
      : "It meets no one's need in the cast. It may be pleasant, but nobody here was stuck without it.";
    return {
      kind: 'serves', source: c.key, label: 'Who gains', concept: agent ? 'agent' : 'persona', stage: extra.stage ?? 'daily-use',
      change: fill(c.text, tool),
      prompt: 'Who in the cast does this change serve?',
      choices: [{ label: 'The people: Ana, Leo, Sam' }, { label: 'The agent: Relay' }, { label: 'Both' }, { label: 'Neither' }], answer,
      explanation, review: agent, ...extra,
    };
  },
};

// ---------- what can be asked, checked once with a stand-in tool name

const tryQ = (f) => { try { return f(); } catch { return null; } };
const ids = Object.keys(PERSONAS);
const CANDIDATES = {
  failure: FAILURES.flatMap((a) => ids.filter((p) => tryQ(() => Q.failure(a, p, 'x'))).map((p) => ({ src: a, persona: p, q: Q.failure(a, p, 'x') }))),
  better: BETTER.flatMap((b) => ids.filter((p) => tryQ(() => Q.better(b, p, 'x', rng('c')))).map((p) => ({ src: b, persona: p }))),
  who: WHO.filter((w) => tryQ(() => Q.who(w, 'x', rng('c')))).map((w) => ({ src: w })),
  serves: CHANGES.map((c) => ({ src: c })),
};
// The Sunday capstone: one artifact that fails a person in one place and the agent in another, with
// a fix for the agent's problem to weigh.
const CAPSTONES = FAILURES.flatMap((a) => {
  const agentQ = tryQ(() => Q.failure(a, 'relay', 'x'));
  if (!agentQ || !a.parts[agentQ.answer].fix) return [];
  return ids.filter((p) => p !== 'relay').map((p) => [p, tryQ(() => Q.failure(a, p, 'x'))]).filter(([, q]) => q && q.answer !== agentQ.answer)
    .map(([p]) => ({ src: a, persona: p }));
});

const LEVELS = {
  1: { pool: () => CANDIDATES.who, make: (c, t, r) => [Q.who(c.src, t, r)] },
  2: { pool: () => CANDIDATES.better.filter((c) => c.persona !== 'relay'), make: (c, t, r) => [Q.better(c.src, c.persona, t, r)] },
  3: { pool: () => CANDIDATES.failure.filter((c) => c.src.kind === 'Error message' && c.persona !== 'relay'), make: (c, t) => [Q.failure(c.src, c.persona, t)] },
  4: { pool: () => CANDIDATES.failure.filter((c) => ['install', 'first-run'].includes(c.src.stage) && c.persona !== 'relay'), make: (c, t) => [Q.failure(c.src, c.persona, t)] },
  5: { pool: () => CANDIDATES.failure.filter((c) => c.q.failsNeeds.includes('stable') && c.persona !== 'relay'), make: (c, t) => [Q.failure(c.src, c.persona, t)] },
  6: {
    pool: () => [...CANDIDATES.failure.filter((c) => c.persona === 'relay').map((c) => ({ ...c, type: 'failure' })), ...CANDIDATES.better.filter((c) => c.persona === 'relay').map((c) => ({ ...c, type: 'better' }))],
    make: (c, t, r) => [c.type === 'better' ? Q.better(c.src, c.persona, t, r) : Q.failure(c.src, c.persona, t)],
  },
  7: {
    pool: () => CAPSTONES,
    make: (c, t) => {
      const human = Q.failure(c.src, c.persona, t);
      const agent = Q.failure(c.src, 'relay', t);
      const theFix = c.src.parts[agent.answer].fix;
      const serves = Q.serves({ key: `${c.src.key}#fix${agent.answer}`, text: `A fix for Relay's problem: ${theFix.text}`, meets: theFix.meets }, t, { stage: c.src.stage, artifactKind: c.src.kind, choicesFrom: 'fix' });
      return [human, agent, serves];
    },
  },
};
const LEVEL_SCORE = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 8 };

function draw(level, label, seen, weekUsed, r) {
  const pool = r.shuffle(LEVELS[level].pool()).filter((c) => !weekUsed.has(c.src.key));
  for (const c of pool) {
    for (const tool of r.shuffle(TOOLS)) {
      const fp = `${level}|${c.src.key}|${c.persona ?? ''}|${tool}`;
      const base = `${c.src.key}|${c.persona ?? ''}`;
      if (seen.has(fp) || seen.has(`base:${level}:${base}`)) continue;
      seen.add(fp);
      seen.add(`base:${level}:${base}`);
      return { c, tool, parts: LEVELS[level].make(c, tool, rng(`${SEED}:${label}:${tool}`)) };
    }
  }
  return null;
}

function dayFor(level, w, seen, r, weekUsed) {
  // Prefer an artifact not yet used in any week; fall back to reuse with another persona or tool.
  const got = draw(level, `w${w}-L${level}`, seen, weekUsed, r) ?? (() => {
    for (const k of [...seen]) if (k.startsWith(`base:${level}:`)) seen.delete(k);
    return draw(level, `w${w}-L${level}-again`, seen, weekUsed, r);
  })();
  if (!got) throw new Error(`No puzzle for level ${level} in week ${w + 1}`);
  weekUsed.add(got.c.src.key);
  const parts = got.parts.map((p) => ({ ...p, moral: undefined }));
  parts[parts.length - 1].moral = MORALS[got.c.src.key] ?? MORALS[parts[0].concept];
  const inputs = {
    level: LEVEL_SCORE[level],
    personas: new Set(parts.map((p) => p.persona?.id).filter(Boolean)).size,
    problems: parts.length,
    stages: 1,
    agent: parts.some((p) => p.review) ? 1 : 0,
  };
  const difficulty = Fables.difficultyScore(inputs, { level: 1, personas: 0.1, problems: 0.05, stages: 0.05, agent: 0.1 });
  return { parts, difficulty, difficultyInputs: inputs, concept: parts[0].concept, capstone: level === 7 };
}

// One-line morals: by artifact where one fits it best, otherwise by concept.
const MORALS = {
  persona: 'Good depends on who it is for.',
  clarity: 'Put what they need first where they look first.',
  errors: 'An error message is help at the moment it is needed most.',
  'first-contact': 'The first five minutes decide whether there is a sixth.',
  consistency: 'Every surprise costs someone a guess.',
  agent: "An agent can only act on what is written down.",
  'readme-convert': 'One README, four readers: each trips on a different line.',
  'error-shape': 'Report the problem in the user’s terms, not the code’s.',
  'install-guide': 'Every unstated prerequisite is a newcomer stuck on step two.',
  'onboarding-email': 'Say what it does, then say what to do first.',
  'getting-started': 'Tell newcomers exactly what to type, and tell agents in words when it worked.',
};

function unlimitedPuzzles(seen) {
  const out = [];
  const r = rng(`${SEED}:unlimited`);
  const plan = [['who', 10], ['better', 14], ['failure', 26], ['serves', 10]];
  for (const [type, count] of plan) {
    const pool = CANDIDATES[type];
    for (let k = 0, made = 0; made < count && k < count * 6; k++) {
      const c = pool[k % pool.length];
      const tool = TOOLS[(k + Math.floor(k / pool.length)) % TOOLS.length];
      const fp = `u|${type}|${c.src.key}|${c.persona ?? ''}|${tool}`;
      if (seen.has(fp)) continue;
      seen.add(fp);
      const qr = rng(`${SEED}:u:${fp}`);
      const q = type === 'failure' ? Q.failure(c.src, c.persona, tool) : type === 'better' ? Q.better(c.src, c.persona, tool, qr) : type === 'who' ? Q.who(c.src, tool, qr) : Q.serves(c.src, tool);
      const level = CONCEPTS.indexOf(q.concept) + 1;
      out.push({ ...q, level, difficulty: level, moral: MORALS[c.src.key] ?? MORALS[q.concept] });
      made++;
    }
  }
  return out;
}

const tidy = (q) => {
  const { failsNeeds, choicesFrom, ...rest } = q;
  return Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined));
};

function build() {
  const plan = rng(`${SEED}:plan`);
  const seen = new Set();
  const daily = [];
  for (let w = 0; w < WEEKS; w++) {
    const weekUsed = new Set();
    const capstone = dayFor(7, w, seen, rng(`${SEED}:w${w}:L7:${plan.int(0, 1e9)}`), weekUsed);
    const days = [...[1, 2, 3, 4, 5, 6].map((level) => dayFor(level, w, seen, rng(`${SEED}:w${w}:L${level}:${plan.int(0, 1e9)}`), weekUsed)), capstone];
    for (const [i, day] of Fables.planWeek(days, Fables.addDays(FIRST_MONDAY, 7 * w)).entries()) daily.push({ ...day, level: i === 6 ? 'capstone' : i + 1 });
  }
  const numberedDaily = Fables.assignSerials(daily).map((d) => {
    const id = `ux-d-${String(d.serial).padStart(4, '0')}`;
    const attempts = (p) => Math.max(1, Math.min(2, p.choices.length - 2));
    if (d.parts.length === 1) {
      const { parts, ...rest } = d;
      return { id, ...rest, ...tidy(parts[0]), maxAttempts: attempts(parts[0]) };
    }
    return { id, ...d, parts: d.parts.map((p, k) => ({ id: `${id}${'abc'[k]}`, ...tidy(p), maxAttempts: attempts(p) })) };
  });
  const unlimited = unlimitedPuzzles(seen).sort((a, b) => a.level - b.level);
  const numberedUnlimited = Fables.assignSerials(unlimited).map((p) => ({ id: `ux-u-${String(p.serial).padStart(4, '0')}`, ...tidy(p), maxAttempts: Math.max(1, Math.min(2, p.choices.length - 2)) }));
  const cast = Object.keys(PERSONAS).map(personaCard);
  const bank = { game: 'UDXFables', seed: SEED, generator: 'build-bank.js v1', firstDay: FIRST_MONDAY, cast, stages: STAGES, daily: numberedDaily, unlimited: numberedUnlimited };
  Fables.assertBank(bank);
  return bank;
}

module.exports = { build, Q, CANDIDATES, CAPSTONES };

if (require.main === module) {
  const bank = build();
  writeFileSync(join(ROOT, 'puzzles', 'bank.js'), `// Generated by tools/build-bank.js. Do not edit by hand.\nwindow.UDXFABLES_BANK = ${JSON.stringify(bank, null, 1)};\n`);
  const count = (list, f) => list.reduce((m, p) => ({ ...m, [f(p)]: (m[f(p)] ?? 0) + 1 }), {});
  const dailyQs = bank.daily.flatMap((d) => d.parts ?? [d]);
  const all = [...dailyQs, ...bank.unlimited];
  console.log(`Wrote ${bank.daily.length} daily days (${dailyQs.length} questions ${JSON.stringify(count(dailyQs, (q) => q.kind))}) and ${bank.unlimited.length} unlimited ${JSON.stringify(count(bank.unlimited, (q) => q.kind))}.`);
  console.log(`Flagged for review (agent involved): ${all.filter((q) => q.review).length} of ${all.length}. Concepts: ${JSON.stringify(count(all, (q) => q.concept))}`);
}
