// Final 27x3 of session 20, Dated #2: for "until 2026-12-09" Claude kept `date_after=2026-12-08` (it read "until" as
// "up to but not including"). The guidance now says which date to give: the one the person said; the rule holds
// through that day and ends the day after. Wording only: nothing is refused more or less.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../lib/text');

test('the end guidance says to give the date the person said, held through that day', () => {
  for (const s of [T.ENDS_HOW, T.UNTIL, T.STANDING]) {
    assert.match(s, /date_after=<the date said/, 'names which date');
    assert.match(s, /through that day/);
  }
  const skill = fs.readFileSync(path.join(__dirname, '..', 'skills', 'remember', 'SKILL.md'), 'utf8');
  assert.match(skill, /date_after=<the date said[^\n]*through that day/);
});
