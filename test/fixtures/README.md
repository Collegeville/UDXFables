# Puzzle data

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play UDXFables](https://collegeville.github.io/UDXFables/).

This folder holds UDXFables puzzles and their answers.

## The first-edition pin (`bank-v1.json`)

`bank-v1.json` pins the first edition, so adding pools can never change a puzzle players already have. It was changed once, on 2026-12-10, for two days not yet played: the Sunday capstones of 2026-12-13 (`ux-d-0021`) and 2026-12-20 (`ux-d-0028`). Each had repeated earlier daily questions word for word, against the rule that no daily question is asked twice. `tools/build-bank.js` now redraws, from 2026-12-11 on, any day that repeats an earlier question. Every day through 2026-12-10, and every Unlimited puzzle, is unchanged.

It was changed again on 2026-12-10 for a correction (issue #28): the install guide's first step now says to install git first, so the build step's unstated compiler and make is the one gap, as the key says. That wording is the only change, in the entries built from that guide, and each got a new `puzzleVersion`.

It was changed again on 2026-12-21 for a correction (issue #35): naming git but not the compiler still read as inconsistent, so the install guide's first step is now a plain download that needs no tool of its own, and the build step's unstated compiler and make is the one gap. The "add the data folder to your path" guide now states the Python it needs, for the same reason. Those two lines are the only change, answers are the same, and each puzzle built from them got a new `puzzleVersion`.
