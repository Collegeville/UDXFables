// The pools, in the order they were added. Append only: a pool's weeks follow the ones before it,
// so reordering or removing a pool would change puzzles that are already published.
'use strict';
const POOLS = [
  require('./transitions.js'),
  require('./community.js'),
  require('./accessibility.js'),
  require('./screens.js'),
  require('./journey.js'),
  require('./stakeholders.js'),
  require('./tradeoffs.js'),
  require('./agent-builders.js'),
];
module.exports = { POOLS };
