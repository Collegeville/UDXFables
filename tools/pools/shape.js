// Helpers for writing a pool; the shapes are described in tools/artifacts.js.
'use strict';
module.exports = {
  part: (text, fails = [], note = null, fix = null) => ({ text, fails, note, fix }),
  fix: (text, meets) => ({ text, meets }),
  version: (text, fails = {}) => ({ text, fails }),
  change: (key, text, meets) => ({ key, text, meets }),
};
