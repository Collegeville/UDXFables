// UDXFables: who is it for, and what do they need right now? Built on FablesCore: this file
// supplies the settings, the drawing of each question (the persona, the artifact, the choices) and
// the checker.

(function () {
  const BANK = window.UDXFABLES_BANK;
  const STAGES = BANK.stages;

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'onclick') node.addEventListener('click', v);
      else if (k === 'disabled') node.disabled = true;
      else node.setAttribute(k, v);
    }
    for (const c of children.flat()) if (c != null && c !== false) node.append(c);
    return node;
  }

  const describe = (p) => `${p.kind === 'agent' ? 'Agent' : 'Person'} · ${p.role} · ${p.level}`;

  // The persona the question is about: who they are, what they want, what limits them.
  function personaCard(p) {
    return el('section', { class: `ux-persona ux-${p.kind}`, 'aria-label': `Persona: ${p.name}` },
      el('span', { class: 'ux-avatar', 'aria-hidden': 'true' }),
      el('div', {},
        el('p', { class: 'ux-name' }, `${p.name}, ${p.who}`),
        el('p', { class: 'ux-tags' }, describe(p)),
        el('p', { class: 'ux-goal' }, el('strong', {}, 'Wants: '), p.goal),
        el('p', { class: 'ux-limits' }, el('strong', {}, 'Keep in mind: '), p.constraints)));
  }

  // The whole cast, folded away, for questions about more than one persona.
  // Questions made before Noor joined the cast are about the first four.
  const FIRST_CAST = ['ana', 'leo', 'sam', 'relay'];
  const castList = (q) => el('details', { class: 'ux-cast' }, el('summary', {}, 'The cast'),
    el('ul', {}, BANK.cast.filter((p) => (q.cast ?? FIRST_CAST).includes(p.id)).map((p) => el('li', {}, el('strong', {}, `${p.name}, ${p.who}. `), `${p.goal} ${p.constraints}`))));

  const meta = (q) => el('p', { class: 'ux-meta' },
    el('span', { class: 'ux-stage' }, STAGES[q.stage] ?? q.stage), q.artifactKind ? ` · ${q.artifactKind}` : '');

  function button(q, play, i, content, label, cls = '') {
    const tried = play.answers.includes(i);
    const reveal = play.done && i === q.answer;
    return el('button', {
      type: 'button',
      class: `ux-option ${cls}${reveal ? ' is-answer' : tried ? ' tried' : ''}`,
      disabled: play.done || tried,
      'aria-label': `${label}${reveal ? ', the answer' : tried ? ', already tried' : ''}`,
      onclick: () => play.submit(i),
    }, content);
  }

  // A piece of a drawn screen.
  const LOOKS = { title: 'title', text: 'text', button: 'button', icon: 'icon', field: 'box to fill in', picture: 'picture', link: 'link', check: 'checkbox', menu: 'menu' };
  const piece = (c) => el('span', { class: `ux-look ux-look-${c.look}` }, c.label);

  const people = (q, play) => el('ul', { class: 'ux-options' }, q.choices.map((c, i) => el('li', {},
    button(q, play, i, [el('span', { class: 'ux-name' }, `${c.persona.name}, ${c.persona.who}`), el('span', { class: 'ux-small' }, c.persona.constraints)], c.label))));

  const RENDER = {
    // Tap the part that fails the persona: the artifact itself, one button per part.
    failure(q, play) {
      return [personaCard(q.persona), meta(q), el('p', { class: 'ux-prompt' }, q.prompt),
        el('ol', { class: `ux-parts${q.choices[0].look ? ' ux-screen' : ''}`, 'aria-label': `${q.artifactKind}, one button per part` },
          q.choices.map((c, i) => el('li', {}, button(q, play, i, c.look ? piece(c) : el('pre', {}, c.label), `Part ${i + 1}${c.look ? `, ${LOOKS[c.look]}` : ''}: ${c.label}`, 'ux-part'))))];
    },
    better(q, play) {
      return [personaCard(q.persona), meta(q), el('p', { class: 'ux-situation' }, q.situation), el('p', { class: 'ux-prompt' }, q.prompt),
        el('ul', { class: 'ux-options' }, q.choices.map((c, i) => el('li', {},
          button(q, play, i, [el('span', { class: 'ux-version' }, c.label), el('pre', {}, c.text)], `${c.label}: ${c.text}`))))];
    },
    who(q, play) {
      return [meta(q), el('pre', { class: 'ux-artifact', tabindex: '0', 'aria-label': q.artifactKind }, q.text), el('p', { class: 'ux-prompt' }, q.prompt),
        el('ul', { class: 'ux-options' }, q.choices.map((c, i) => el('li', {},
          button(q, play, i, [el('span', { class: 'ux-name' }, `${c.persona.name}, ${c.persona.who}`), el('span', { class: 'ux-small' }, c.persona.constraints)], c.label))))];
    },
    now(q, play) {
      return [personaCard(q.persona), meta(q), el('p', { class: 'ux-situation' }, q.situation), el('p', { class: 'ux-prompt' }, q.prompt),
        el('ul', { class: 'ux-options' }, q.choices.map((c, i) => el('li', {}, button(q, play, i, el('span', {}, c.label), c.label))))];
    },
    both(q, play) {
      return [...q.personas.map(personaCard), meta(q), el('p', { class: 'ux-situation' }, q.situation), el('p', { class: 'ux-prompt' }, q.prompt),
        el('ul', { class: 'ux-options' }, q.choices.map((c, i) => el('li', {},
          button(q, play, i, [el('span', { class: 'ux-version' }, c.label), el('pre', {}, c.text)], `${c.label}: ${c.text}`))))];
    },
    loses(q, play) {
      return [meta(q), el('p', { class: 'ux-situation' }, q.situation), el('pre', { class: 'ux-artifact', tabindex: '0', 'aria-label': q.artifactKind }, q.text), el('p', { class: 'ux-prompt' }, q.prompt), people(q, play)];
    },
    gains(q, play) {
      return [meta(q), el('p', { class: 'ux-change' }, q.change), el('p', { class: 'ux-prompt' }, q.prompt), people(q, play)];
    },
    // Tap the steps in order; the order is checked once all are placed.
    order(q, play) {
      const picked = [];
      const wrap = el('div', {});
      const draw = () => {
        wrap.replaceChildren(
          el('ol', { class: 'ux-options ux-order' }, q.choices.map((c, i) => {
            const place = picked.indexOf(i);
            const belongs = q.answer.indexOf(i);
            const shown = play.done ? belongs + 1 : place >= 0 ? place + 1 : '·';
            return el('li', {}, el('button', {
              type: 'button', class: `ux-option ux-step${play.done ? ' is-answer' : place >= 0 ? ' placed' : ''}`, disabled: play.done || place >= 0,
              'aria-label': `${c.label}${play.done ? `, belongs ${belongs + 1}` : place >= 0 ? `, placed ${place + 1}` : ''}`,
              onclick: () => {
                picked.push(i);
                if (picked.length === q.choices.length) play.submit([...picked]);
                else draw();
              },
            }, el('span', { class: 'ux-place', 'aria-hidden': 'true' }, String(shown)), el('span', {}, c.label)));
          })),
          ...(!play.done && picked.length ? [el('button', { type: 'button', class: 'fables-button secondary', onclick: () => { picked.length = 0; draw(); } }, 'Start over')] : []));
      };
      draw();
      return [personaCard(q.persona), el('p', { class: 'ux-situation' }, q.situation), el('p', { class: 'ux-prompt' }, q.prompt), wrap];
    },
    serves(q, play) {
      return [meta(q), el('p', { class: 'ux-change' }, q.change), el('p', { class: 'ux-prompt' }, q.prompt), castList(q),
        el('ul', { class: 'ux-options ux-grid' }, q.choices.map((c, i) => el('li', {}, button(q, play, i, el('span', {}, c.label), c.label))))];
    },
  };

  Fables.start({
    game: {
      id: 'udxfables',
      name: 'UDXFables',
      tagline: 'Who is it for, and what do they need right now?',
      icon: 'icons/icon.svg',
      color: '#be185d',
      colorDark: '#f9a8d4',
      year: 2026,
      maxAttempts: 2,
      url: 'https://collegeville.github.io/UDXFables/',
      feedbackUrl: 'https://github.com/Collegeville/UDXFables/issues/new?title=Puzzle%20{id}%20({serial})', // problem reports, from every puzzle
      version: window.UDXFABLES_BANK.version, // stamped by the publish; none when opened from disk
      conceptLabels: {
        persona: 'Know your persona',
        clarity: 'Clarity and order',
        errors: 'Errors that help',
        'first-contact': 'First contact',
        consistency: 'Consistency',
        agent: 'Agent needs',
        transitions: 'Upgrades and transitions',
        community: 'Community and support',
        accessibility: 'Access and attention',
        screens: 'Screens and pages',
        journey: 'The journey',
        stakeholders: 'Stakeholders',
        tradeoffs: 'Tradeoffs',
        builders: 'Agents that build',
      },
      help: `
        <h2>How to play</h2>
        <p>Each puzzle shows a small piece of a software product's experience (a README, install steps, an error message, help text, command output) and names who is using it. The same piece can serve one person well and let another down, so the question is always: good for whom?</p>
        <ul>
          <li><strong>Tap it:</strong> tap the part that lets the named person down.</li>
          <li><strong>Pick one:</strong> choose the version that works better for them.</li>
          <li><strong>Who:</strong> decide which person a piece serves well.</li>
          <li><strong>Who gains:</strong> does a change help the people, the agent, both, or neither?</li>
          <li><strong>For both, Who loses:</strong> which version works for two people at once, and who pays for a choice?</li>
          <li><strong>What now, Journey:</strong> what does someone need at this moment, and in what order do the steps come?</li>
        </ul>
        <h3>The cast</h3>
        <ul>${BANK.cast.map((p) => `<li><strong>${p.name}</strong>, ${p.who}. ${p.goal} ${p.constraints}</li>`).join('')}</ul>
        <p>Monday is the gentlest; the week climbs to a Sunday capstone: one artifact, a person and the agent who each trip on a different part, and a fix to weigh.</p>
        <p>Every answer follows from what the named person needs, and is checked when the puzzles are built: each question has exactly one choice that fits. The people and the agent are fictional.</p>
        <p>UDXFables is part of the Fables family. Most Fables games keep people sharp at work AI now does quickly. This one trains a skill that grows in importance as AI automates the mechanics of building software: working with AI to decide what the people and agents who build and use a product need.</p>`,
      about: `
        <h2>Why these puzzles</h2>
        <p>UDXFables is a daily puzzle about user and developer experience (UDX). Each puzzle shows a small piece of a product, such as a README, an error message, a screen or a ticket, and asks who it serves and what they need right now.</p>
        <h2>Why now</h2>
        <p>UDX is not a skill AI is taking over. As AI automates the mechanics of building software, deciding who a product is for and what they need becomes more of the human work, done together with AI. And the people who build and use software now include AI agents: agents that use tools on someone's behalf, and agents that build software on development teams.</p>
        <p>Good depends on who it is for.</p>
        <h2>What you'll learn</h2>
        <ol>
          <li><strong>Personas:</strong> the same page can serve one reader well and let another down.</li>
          <li><strong>Clarity and order:</strong> the most important thing first, in words the reader knows.</li>
          <li><strong>Errors that help:</strong> a cause and a next step, at the moment they are needed.</li>
          <li><strong>First contact and transitions:</strong> installing, upgrading, and coming back after months away.</li>
          <li><strong>Access and attention:</strong> text labels, ways that don't need a mouse, and a few choices at a time.</li>
          <li><strong>Agents as users and builders:</strong> output and documentation a program can read, written specifications, tests an agent can run, and instructions written for agents.</li>
          <li><strong>Stakeholders and tradeoffs:</strong> reports for the people a project answers to, and versions that serve two readers at once.</li>
        </ol>`,
    },

    bank: BANK,

    render(q, area, play) {
      area.append(...RENDER[q.kind](q, play));
    },

    check(q, answer) {
      if (q.kind === 'order') {
        const right = answer.filter((v, i) => v === q.answer[i]).length;
        return right === answer.length ? { correct: true, mark: 'hit' } : { correct: false, mark: right ? 'near' : 'miss' };
      }
      return answer === q.answer ? { correct: true, mark: 'hit' } : { correct: false, mark: 'miss' };
    },
  });
})();
