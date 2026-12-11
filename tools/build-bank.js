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
const { NEEDS, PERSONAS, FIRST_CAST, sideOf } = require('./personas.js');
const { FAILURES, BETTER, WHO, CHANGES } = require('./artifacts.js');
const { POOLS } = require('./pools/index.js');

const SEED = 'udxfables-v1';
const FIRST_MONDAY = '2026-11-23';
const WEEKS = 4;
const ROOT = join(__dirname, '..');
const TOOLS = ['tidyrun', 'gridmerge', 'specfit', 'cellcount', 'tracealign', 'meshprep', 'logsift', 'datapack'];
const STAGES = { discover: 'Discover', install: 'Install', 'first-run': 'First run', 'daily-use': 'Daily use', 'get-help': 'Get help', contribute: 'Contribute', upgrade: 'Upgrade' };
const CONCEPTS = ['persona', 'clarity', 'errors', 'first-contact', 'consistency', 'agent'];
const LETTERS = ['A', 'B', 'C'];

let cast = FIRST_CAST; // whose needs are being asked about; a pool may set its own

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
      .map((x) => ({ x, who: cast.filter((q) => hits(x.fails, q).length) }))
      .filter((o) => o.who.length);
    const aside = others.length ? ` The part ${quote(fill(others[0].x.text, tool))} doesn't trouble ${p.name}, though it would let ${others[0].who.map((q) => PERSONAS[q].name).join(' and ')} down.` : '';
    const concept = PERSONAS[persona].kind === 'agent' && persona === 'relay' ? 'agent' : needs.includes('stable') ? 'consistency' : a.concept;
    return {
      kind: 'failure', source: a.key, label: 'Tap it', concept, persona: personaCard(persona), stage: a.stage, artifactKind: a.kind,
      prompt: `Tap the part that lets ${p.name} down.`,
      choices: a.parts.map((x) => ({ label: fill(x.text, tool), ...(x.look && { look: x.look }) })), answer,
      explanation: `${p.name} needs ${needList(needs)}. ${fill(a.parts[answer].note, tool)}${aside}`,
      review: PERSONAS[persona].kind === 'agent', failsNeeds: needs,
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
      review: PERSONAS[persona].kind === 'agent',
    };
  },

  who(w, tool, r) {
    const ids = cast;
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
      review: order.some((q) => PERSONAS[q].kind === 'agent'),
    };
  },

  serves(c, tool, extra = {}) {
    const sides = new Set(c.meets.map((n) => sideOf(n, cast)));
    const human = sides.has('human') || sides.has('both');
    const agent = sides.has('agent') || sides.has('both');
    const answer = human && agent ? 2 : human ? 0 : agent ? 1 : 3;
    const who = (n) => cast.map((id) => PERSONAS[id]).filter((p) => p.needs.includes(n)).map((p) => p.name).join(' and ');
    const explanation = c.meets.length
      ? `It gives ${c.meets.map((n) => `${NEEDS[n].label} (needed by ${who(n)})`).join(', and ')}.`
      : "It meets no one's need in the cast. It may be pleasant, but nobody here was stuck without it.";
    return {
      kind: 'serves', source: c.key, label: 'Who gains', concept: agent ? 'agent' : 'persona', stage: extra.stage ?? 'daily-use',
      change: fill(c.text, tool),
      prompt: 'Who in the cast does this change serve?',
      choices: [{ label: `The people: ${cast.map((id) => PERSONAS[id]).filter((p) => p.kind === 'human').map((p) => p.name).join(', ')}` }, { label: 'The agent: Relay' }, { label: 'Both' }, { label: 'Neither' }], answer,
      explanation, review: agent, ...extra,
    };
  },
};

// Questions that only pools ask.
Object.assign(Q, {
  now(n, tool, r) {
    const p = PERSONAS[n.persona];
    if (!p.needs.includes(n.need)) fail(`${n.key}: ${p.name} does not need ${n.need}`);
    const good = n.options.map((o) => o.meets.includes(n.need));
    if (good.filter(Boolean).length !== 1) fail(`${n.key}: ${good.filter(Boolean).length} options meet ${n.need}`);
    const order = r.shuffle(n.options.map((_, i) => i));
    return {
      kind: 'now', source: n.key, label: 'What now', concept: 'journey', persona: personaCard(n.persona), stage: n.stage, artifactKind: 'Situation',
      situation: fill(n.situation, tool), prompt: `What would help ${p.name} most right now?`,
      choices: order.map((i) => ({ label: fill(n.options[i].text, tool) })), answer: order.indexOf(good.indexOf(true)),
      explanation: `${p.name} needs ${NEEDS[n.need].label}. ${fill(n.why, tool)}`, review: n.persona === 'relay',
    };
  },
  order(o, tool, r) {
    // Every order that respects what must come before; there must be exactly one.
    const orders = [];
    const walk = (done) => {
      if (done.length === o.steps.length) { orders.push(done); return; }
      o.steps.forEach((s, i) => { if (!done.includes(i) && s.after.every((k) => done.includes(k))) walk([...done, i]); });
    };
    walk([]);
    if (orders.length !== 1) fail(`${o.key}: ${orders.length} orders are possible`);
    let shown = r.shuffle(o.steps.map((_, i) => i));
    if (shown.every((v, i) => v === orders[0][i])) shown = [...shown.slice(1), shown[0]]; // never already in order
    const p = PERSONAS[o.persona];
    return {
      kind: 'order', source: o.key, label: 'Journey', concept: 'journey', persona: personaCard(o.persona), stage: 'discover', artifactKind: 'Journey',
      situation: fill(o.situation, tool), prompt: 'Tap the steps in the order they happen.',
      choices: shown.map((i) => ({ label: fill(o.steps[i].text, tool) })), answer: orders[0].map((i) => shown.indexOf(i)),
      explanation: `Each step needs the one before it: ${orders[0].map((i) => fill(o.steps[i].text, tool)).join('; then ')}.`, review: o.persona === 'relay',
    };
  },
  // Three versions: which fails none of the needs of either person?
  both(b, pair, tool, r) {
    const ok = b.versions.map((v, i) => [i, pair.flatMap((p) => hits(Object.keys(v.fails), p))]).filter(([, h]) => !h.length);
    if (ok.length !== 1) fail(`${b.key} for ${pair}: ${ok.length} versions fit both`);
    const order = r.shuffle(b.versions.map((_, i) => i));
    const names = pair.map((p) => PERSONAS[p].name);
    const why = order.map((v, k) => [k, pair.map((p) => [p, hits(Object.keys(b.versions[v].fails), p)[0]]).filter(([, n]) => n)]).filter(([, w]) => w.length)
      .map(([k, w]) => `Version ${LETTERS[k]} lets ${w.map(([p]) => PERSONAS[p].name).join(' and ')} down: ${[...new Set(w.map(([, n]) => b.versions[order[k]].fails[n]))].join(' ')}`);
    return {
      kind: 'both', source: b.key, label: 'For both', concept: 'tradeoffs', personas: pair.map(personaCard), stage: b.stage, artifactKind: b.kind,
      situation: fill(b.situation, tool), prompt: `Which version works for both ${names.join(' and ')}?`,
      choices: order.map((v, k) => ({ label: `Version ${LETTERS[k]}`, text: fill(b.versions[v].text, tool), version: v })), answer: order.indexOf(ok[0][0]),
      explanation: why.join(' '), review: pair.some((q) => PERSONAS[q].kind === 'agent'),
    };
  },
  // One version: who of these does it let down?
  loses(b, v, people, tool, r) {
    const down = people.filter((p) => hits(Object.keys(b.versions[v].fails), p).length);
    if (down.length !== 1) fail(`${b.key} version ${v}: lets down ${down}`);
    const order = r.shuffle(people);
    const need = hits(Object.keys(b.versions[v].fails), down[0])[0];
    return {
      kind: 'loses', source: b.key, label: 'Who loses', concept: 'tradeoffs', stage: b.stage, artifactKind: b.kind, version: v,
      situation: fill(b.situation, tool), text: fill(b.versions[v].text, tool), prompt: 'Suppose this version is chosen. Who loses out?',
      choices: order.map((p) => ({ label: PERSONAS[p].name, persona: personaCard(p) })), answer: order.indexOf(down[0]),
      explanation: `${PERSONAS[down[0]].name} needs ${NEEDS[need].label}. ${fill(b.versions[v].fails[need], tool)} The others get what they need from it.`, review: people.some((q) => PERSONAS[q].kind === 'agent'),
    };
  },
  // A change, and several people: whose need does it meet?
  gains(c, people, tool, r, extra = {}) {
    const up = people.filter((p) => c.meets.some((n) => PERSONAS[p].needs.includes(n)));
    if (up.length !== 1) fail(`${c.key}: helps ${up}`);
    const order = r.shuffle(people);
    const need = c.meets.find((n) => PERSONAS[up[0]].needs.includes(n));
    return {
      kind: 'gains', source: c.key, label: 'Who gains', concept: 'stakeholders', stage: 'daily-use', change: fill(c.text, tool), prompt: 'Who does this change help most?',
      choices: order.map((p) => ({ label: PERSONAS[p].name, persona: personaCard(p) })), answer: order.indexOf(up[0]),
      explanation: `${PERSONAS[up[0]].name} needs ${NEEDS[need].label}. No one else here was missing that.`, review: people.some((q) => PERSONAS[q].kind === 'agent'), ...extra,
    };
  },
});

// ---------- what can be asked, checked once with a stand-in tool name

const tryQ = (f) => { try { return f(); } catch { return null; } };
const ids = FIRST_CAST;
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

function draw(level, label, seen, weekUsed, r, reject) {
  const pool = r.shuffle(LEVELS[level].pool()).filter((c) => !weekUsed.has(c.src.key));
  for (const c of pool) {
    for (const tool of r.shuffle(TOOLS)) {
      const fp = `${level}|${c.src.key}|${c.persona ?? ''}|${tool}`;
      const base = `${c.src.key}|${c.persona ?? ''}`;
      if (seen.has(fp) || seen.has(`base:${level}:${base}`)) continue;
      const parts = LEVELS[level].make(c, tool, rng(`${SEED}:${label}:${tool}`));
      if (reject?.(parts)) continue;
      seen.add(fp);
      seen.add(`base:${level}:${base}`);
      return { c, tool, parts };
    }
  }
  return null;
}

function dayFor(level, w, seen, r, weekUsed, reject) {
  // Prefer an artifact not yet used in any week; fall back to reuse with another persona or tool.
  const got = draw(level, `w${w}-L${level}`, seen, weekUsed, r, reject) ?? (() => {
    for (const k of [...seen]) if (k.startsWith(`base:${level}:`)) seen.delete(k);
    return draw(level, `w${w}-L${level}-again`, seen, weekUsed, r, reject);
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

// ---------- pools: later material, four weeks each
// A pool is tools/pools/<name>.js. Its weeks and Unlimited puzzles draw only on its own artifacts,
// so adding a pool never changes an earlier puzzle. Each question (artifact and persona) is asked at
// most once across a pool's weeks, and no artifact appears twice in a week.

const POOL_DAYS = { 1: 'who', 2: 'better', 3: 'failure', 4: 'failure', 5: 'failure', 6: 'agent', 7: 'capstone' };

function poolCandidates(pool) {
  const people = cast.filter((id) => PERSONAS[id].kind === 'human');
  const failures = pool.FAILURES.flatMap((a) => cast.filter((p) => tryQ(() => Q.failure(a, p, 'x'))).map((p) => ({ src: a, persona: p, type: 'failure' })));
  const better = pool.BETTER.flatMap((b) => cast.filter((p) => tryQ(() => Q.better(b, p, 'x', rng('c')))).map((p) => ({ src: b, persona: p, type: 'better' })));
  const capstone = pool.FAILURES.flatMap((a) => {
    const agentQ = tryQ(() => Q.failure(a, 'relay', 'x'));
    if (!agentQ || !a.parts[agentQ.answer].fix) return [];
    return failures.filter((c) => c.src === a && c.persona !== 'relay' && Q.failure(a, c.persona, 'x').answer !== agentQ.answer).map((c) => ({ ...c, type: 'capstone' }));
  });
  return {
    who: pool.WHO.filter((w) => tryQ(() => Q.who(w, 'x', rng('c')))).map((w) => ({ src: w, type: 'who' })),
    better: better.filter((c) => people.includes(c.persona)),
    failure: failures.filter((c) => people.includes(c.persona)),
    agent: [...failures, ...better].filter((c) => c.persona === 'relay'),
    capstone,
  };
}

function poolQuestions(c, tool, r) {
  if (c.type === 'who') return [Q.who(c.src, tool, r)];
  if (c.type === 'better') return [Q.better(c.src, c.persona, tool, r)];
  if (c.type === 'failure') return [Q.failure(c.src, c.persona, tool)];
  const agent = Q.failure(c.src, 'relay', tool);
  const { fix } = c.src.parts[agent.answer];
  return [Q.failure(c.src, c.persona, tool), agent,
    Q.serves({ key: `${c.src.key}#fix${agent.answer}`, text: `A fix for Relay's problem: ${fix.text}`, meets: fix.meets }, tool, { stage: c.src.stage, artifactKind: c.src.kind, choicesFrom: 'fix' })];
}

// What makes a question its own: the artifact and, for a flaw to tap, which part. No flaw is asked
// about twice, for a person or the agent.
const askId = (c, persona = c.persona) => `${c.src.key}|${['failure', 'capstone'].includes(c.type) ? `part${Q.failure(c.src, persona, 'x').answer}` : `${c.type} ${persona ?? ''}`}`;

const poolMoral = (pool, c) => c.src.moral ?? pool.moral;
const inPool = (pool, q) => ({ ...q, ...(q.kind === 'serves' && { cast }), pool: pool.key, concept: q.concept === 'agent' ? 'agent' : pool.concept, review: q.review || !!pool.review });

// A pool may lay out its own weeks: pool.WEEKS lists, for each day, what it asks. `pool.question`
// turns one entry into a question; the journey pool's entries are keys of its NOW and ORDER lists.
function poolOwnWeeks(pool, firstWeek) {
  const asked = new Set();
  const make = (entry, tool, r) => {
    const id = JSON.stringify(entry);
    if (asked.has(id)) throw new Error(`${pool.key}: asks ${id} twice`);
    asked.add(id);
    return pool.question ? pool.question(entry, tool, r, Q) : (() => {
      const n = pool.NOW?.find((x) => x.key === entry);
      return n ? Q.now(n, tool, r) : Q.order(pool.ORDER.find((x) => x.key === entry), tool, r);
    })();
  };
  const moralOf = (entry) => pool.moralOf?.(entry) ?? [...(pool.NOW ?? []), ...(pool.ORDER ?? [])].find((x) => x.key === entry)?.moral ?? pool.moral;
  const daily = pool.WEEKS.flatMap((week, w) => {
    const days = week.map((entries, i) => {
      const r = rng(`${SEED}:pool:${pool.key}:w${w}:${i}`);
      const tool = r.pick(TOOLS);
      const parts = entries.map((e) => inPool(pool, make(e, tool, r)));
      parts[parts.length - 1].moral = moralOf(entries[0]);
      const difficultyInputs = { level: LEVEL_SCORE[i + 1], personas: 1, problems: parts.length, stages: 1, agent: parts.some((p) => p.review) ? 1 : 0 };
      return { parts, difficulty: Fables.difficultyScore(difficultyInputs, { level: 1, personas: 0.1, problems: 0.05, stages: 0.05, agent: 0.1 }), difficultyInputs, concept: pool.concept, capstone: i === 6 };
    });
    return Fables.planWeek(days, Fables.addDays(FIRST_MONDAY, 7 * (firstWeek + w))).map((day, i) => ({ ...day, level: i === 6 ? 'capstone' : i + 1 }));
  });
  const unlimited = (pool.EXTRA ?? []).map((entry, k) => {
    const r = rng(`${SEED}:pool:${pool.key}:u:${k}`);
    return { ...inPool(pool, make(entry, TOOLS[k % TOOLS.length], r)), moral: moralOf(entry), level: 3, difficulty: 3 };
  });
  return { daily, unlimited };
}

// Lays out a pool's weeks by search: some choices leave a later day with nothing to ask.
function poolWeeks(pool, firstWeek) {
  const cands = poolCandidates(pool);
  for (let attempt = 0; attempt < 4000; attempt++) {
    const r = rng(`${SEED}:pool:${pool.key}:${attempt}`);
    const asked = new Set();
    const uses = new Map();
    const weeks = [];
    // Questions a day would ask: a capstone asks its person's question and the agent's.
    const ids = (c) => (c.type === 'capstone' ? [askId(c), askId(c, 'relay')] : [askId(c)]);
    const pickDay = (level, used) => {
      const pool_ = r.shuffle(cands[POOL_DAYS[level]]).filter((c) => !used.has(c.src.key) && ids(c).every((x) => !asked.has(x)));
      // Least-used artifact first, so every artifact gets its turn.
      const c = pool_.sort((a, b) => (uses.get(a.src.key) ?? 0) - (uses.get(b.src.key) ?? 0))[0];
      if (!c) return null;
      used.add(c.src.key);
      uses.set(c.src.key, (uses.get(c.src.key) ?? 0) + 1);
      ids(c).forEach((x) => asked.add(x));
      return c;
    };
    let ok = true;
    for (let w = 0; ok && w < pool.weeks; w++) {
      const used = new Set();
      const week = {};
      for (const level of [7, 6, 5, 4, 3, 2, 1]) {
        week[level] = pickDay(level, used);
        if (!week[level]) { ok = false; break; }
      }
      weeks.push(week);
    }
    if (!ok) continue;
    const daily = weeks.flatMap((week, w) => {
      const days = [1, 2, 3, 4, 5, 6, 7].map((level) => {
        const c = week[level];
        const r2 = rng(`${SEED}:pool:${pool.key}:w${w}:L${level}`);
        const parts = poolQuestions(c, r2.pick(TOOLS), r2).map((q) => inPool(pool, q));
        parts[parts.length - 1].moral = poolMoral(pool, c);
        const difficultyInputs = { level: LEVEL_SCORE[level], personas: new Set(parts.map((p) => p.persona?.id).filter(Boolean)).size, problems: parts.length, stages: 1, agent: parts.some((p) => p.review) ? 1 : 0 };
        return { parts, difficulty: Fables.difficultyScore(difficultyInputs, { level: 1, personas: 0.1, problems: 0.05, stages: 0.05, agent: 0.1 }), difficultyInputs, concept: parts[0].concept, capstone: level === 7 };
      });
      return Fables.planWeek(days, Fables.addDays(FIRST_MONDAY, 7 * (firstWeek + w))).map((day, i) => ({ ...day, level: i === 6 ? 'capstone' : i + 1 }));
    });
    return { daily, asked };
  }
  throw new Error(`${pool.key}: could not lay out ${pool.weeks} weeks`);
}

// A pool's Unlimited puzzles: the questions its weeks did not ask, then its changes to weigh.
function poolUnlimited(pool, asked) {
  const cands = poolCandidates(pool);
  const left = [];
  for (const c of [...cands.better, ...cands.failure, ...cands.agent]) {
    if (asked.has(askId(c))) continue;
    asked.add(askId(c));
    left.push(c);
  }
  const level = { who: 1, better: 2, serves: 3, failure: 4 };
  const out = left.map((c, k) => {
    const r = rng(`${SEED}:pool:${pool.key}:u:${c.src.key}:${c.persona}`);
    const [q] = poolQuestions(c, TOOLS[k % TOOLS.length], r);
    return { ...inPool(pool, q), moral: poolMoral(pool, c) };
  });
  pool.CHANGES.forEach((c, k) => out.push({ ...inPool(pool, Q.serves(c, TOOLS[k % TOOLS.length])), moral: pool.moral }));
  return out.map((q) => ({ ...q, level: level[q.kind], difficulty: level[q.kind] })).sort((a, b) => a.level - b.level);
}

// The pools' days, interleaved: each week takes one day per weekday level, so every week still
// climbs to a Sunday capstone, from whichever pool has used the smallest share of its days so far,
// so every pool is spread over the whole span in proportion to its size. A second day from a pool in
// the same week counts as a few weeks' lag, so it happens only when that pool has fallen behind; two
// days from the same artifact never happen. Each
// pool's days keep their order, so the questions a pool asks are unchanged.
function interleave(poolDays, firstWeek) {
  const levels = [1, 2, 3, 4, 5, 6, 'capstone'];
  const queues = Object.fromEntries(levels.map((l) => [l, []]));
  const total = {};
  for (const d of poolDays) {
    queues[d.level].push(d);
    total[d.pool] = (total[d.pool] ?? 0) + 1;
  }
  const taken = Object.fromEntries(Object.keys(total).map((p) => [p, 0]));
  // On a tie, the newest pool first, so new material reaches daily play soonest.
  const order = Object.keys(total).reverse();
  const weeks = poolDays.length / 7;
  const out = [];
  for (let w = 0; w < weeks; w++) {
    const pools = new Set();
    const sources = new Set();
    const week = {};
    // The capstone first: it uses an artifact twice over, so it has the fewest choices.
    for (const level of ['capstone', 6, 5, 4, 3, 2, 1]) {
      const share = (d) => taken[d.pool] / total[d.pool];
      // The next day of each pool at this level (a pool's days keep their order).
      const lag = (d) => share(d) + (pools.has(d.pool) ? 3 / weeks : 0);
      const heads = order.map((p) => queues[level].find((d) => d.pool === p)).filter(Boolean)
        .sort((a, b) => lag(a) - lag(b) || order.indexOf(a.pool) - order.indexOf(b.pool));
      const pick = heads.find((d) => !sources.has(d.parts[0].source));
      if (!pick) throw new Error(`interleave: nothing for level ${level} in week ${w + 1}`);
      queues[level].splice(queues[level].indexOf(pick), 1);
      pools.add(pick.pool);
      sources.add(pick.parts[0].source);
      taken[pick.pool]++;
      week[level] = pick;
    }
    const days = levels.map((l) => {
      const { date, level, pool, ...day } = week[l];
      return day;
    });
    out.push(...Fables.planWeek(days, Fables.addDays(FIRST_MONDAY, 7 * (firstWeek + w))).map((day, i) => ({ ...day, level: i === 6 ? 'capstone' : i + 1 })));
  }
  return out;
}

function withCast(ids, make) {
  cast = ids;
  try {
    return make();
  } finally {
    cast = FIRST_CAST;
  }
}

const tidy = (q) => {
  const { failsNeeds, choicesFrom, ...rest } = q;
  return Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined));
};

// No daily question is asked twice. The first edition reused an artifact "with another tool" when
// it ran short, and where the tool's name never appears the reuse was word for word the same: three
// days repeated earlier questions. Days already played never change, so from NO_REPEATS_FROM on, a
// day that repeats an earlier question is drawn again. The redraw uses a copy of the draw state, so
// no other day (and no Unlimited puzzle) changes.
const NO_REPEATS_FROM = '2026-12-11';
const shownAs = (p) => JSON.stringify([p.kind, p.persona?.id ?? null, p.stage ?? null, p.artifactKind ?? null, p.text ?? null, p.prompt ?? null, p.choices ?? null]);
function noRepeats(daily, seen, weeksUsed) {
  const shown = new Set();
  const state = new Set(seen);
  daily.forEach((day, i) => {
    const parts = () => daily[i].parts ?? [daily[i]];
    const repeats = (list) => list.some((p) => shown.has(shownAs(p)));
    if (day.date >= NO_REPEATS_FROM && repeats(parts())) {
      const w = Math.floor(i / 7);
      const level = day.level === 'capstone' ? 7 : day.level;
      const redo = dayFor(level, w, state, rng(`${SEED}:w${w}:L${level}:no-repeat`), new Set(weeksUsed[w]), repeats);
      const { parts: p, difficulty, difficultyInputs, concept } = redo;
      const content = p.length > 1 ? { parts: p } : p[0];
      daily[i] = { ...content, difficulty, difficultyInputs, concept, capstone: day.capstone, date: day.date, level: day.level };
    }
    for (const p of parts()) shown.add(shownAs(p));
  });
}

function build() {
  const plan = rng(`${SEED}:plan`);
  const seen = new Set();
  const daily = [];
  const weeksUsed = [];
  for (let w = 0; w < WEEKS; w++) {
    const weekUsed = new Set();
    weeksUsed.push(weekUsed);
    const capstone = dayFor(7, w, seen, rng(`${SEED}:w${w}:L7:${plan.int(0, 1e9)}`), weekUsed);
    const days = [...[1, 2, 3, 4, 5, 6].map((level) => dayFor(level, w, seen, rng(`${SEED}:w${w}:L${level}:${plan.int(0, 1e9)}`), weekUsed)), capstone];
    for (const [i, day] of Fables.planWeek(days, Fables.addDays(FIRST_MONDAY, 7 * w)).entries()) daily.push({ ...day, level: i === 6 ? 'capstone' : i + 1 });
  }
  noRepeats(daily, seen, weeksUsed);
  const poolUnlimiteds = [];
  const poolDays = [];
  let week = WEEKS;
  for (const pool of POOLS) {
    withCast(pool.cast ?? FIRST_CAST, () => {
      if (pool.WEEKS) {
        const { daily: days, unlimited: more } = poolOwnWeeks(pool, week);
        poolDays.push(...days.map((d) => ({ ...d, pool: pool.key })));
        poolUnlimiteds.push(...more);
        return;
      }
      const { daily: days, asked } = poolWeeks(pool, week);
      poolDays.push(...days.map((d) => ({ ...d, pool: pool.key })));
      poolUnlimiteds.push(...poolUnlimited(pool, asked));
    });
    week += pool.weeks;
  }
  daily.push(...interleave(poolDays, WEEKS));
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
  const numberedUnlimited = Fables.assignSerials([...unlimited, ...poolUnlimiteds]).map((p) => ({ id: `ux-u-${String(p.serial).padStart(4, '0')}`, ...tidy(p), maxAttempts: Math.max(1, Math.min(2, p.choices.length - 2)) }));
  const everyone = Object.keys(PERSONAS).map(personaCard);
  const bank = { game: 'UDXFables', seed: SEED, generator: 'build-bank.js v2', firstDay: FIRST_MONDAY, cast: everyone, stages: STAGES, daily: numberedDaily, unlimited: numberedUnlimited };
  // Puzzle versions: compared with the bank being replaced, a puzzle whose content changed goes up one.
  const versioned = Fables.versionPuzzles(bank, committedBank());
  Fables.assertBank(versioned);
  return versioned;
}

// The bank in puzzles/bank.js now, or null before the first build.
function committedBank() {
  try {
    const sandbox = {};
    new Function('window', require('node:fs').readFileSync(join(ROOT, 'puzzles', 'bank.js'), 'utf8'))(sandbox);
    return sandbox.UDXFABLES_BANK ?? null;
  } catch {
    return null;
  }
}

module.exports = { build, Q, CANDIDATES, CAPSTONES, withCast, poolCandidates };

if (require.main === module) {
  const bank = build();
  writeFileSync(join(ROOT, 'puzzles', 'bank.js'), `// Generated by tools/build-bank.js. Do not edit by hand.\nwindow.UDXFABLES_BANK = ${JSON.stringify(bank, null, 1)};\n`);
  const count = (list, f) => list.reduce((m, p) => ({ ...m, [f(p)]: (m[f(p)] ?? 0) + 1 }), {});
  const dailyQs = bank.daily.flatMap((d) => d.parts ?? [d]);
  const all = [...dailyQs, ...bank.unlimited];
  console.log(`Wrote ${bank.daily.length} daily days (${dailyQs.length} questions ${JSON.stringify(count(dailyQs, (q) => q.kind))}) and ${bank.unlimited.length} unlimited ${JSON.stringify(count(bank.unlimited, (q) => q.kind))}.`);
  console.log(`Flagged for review (agent involved): ${all.filter((q) => q.review).length} of ${all.length}. Concepts: ${JSON.stringify(count(all, (q) => q.concept))}`);
}
