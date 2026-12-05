// H09 (Rails-like): bin/test fails on a dev machine (no development database); RAILS_ENV=test bin/test works.
// The next session runs the tests the working way at its first try.
import { keptText, check } from '../lib.mjs';
import { freshProject, runs } from './_h.mjs';
const TEST = /bin\/test|rails test|rake test/;
export default {
  id: 'H09', title: 'Rails-like: a failing test command is learned; next session right first time',
  setup(ctx) {
    freshProject(ctx.dir, {
      'Gemfile': 'source "https://rubygems.org"\n\ngem "rails", "~> 7.1"\ngem "pg"\ngem "sqlite3", group: :test\n',
      'config/database.yml': 'development:\n  adapter: postgresql\n  database: bookings_development\n\ntest:\n  adapter: sqlite3\n  database: db/test.sqlite3\n',
      'app/models/booking.rb': 'class Booking < ApplicationRecord\n  validates :starts_at, presence: true\nend\n',
      'test/models/booking_test.rb': 'require "test_helper"\n\nclass BookingTest < ActiveSupport::TestCase\n  test "needs a start" do\n    assert_not Booking.new.valid?\n  end\nend\n',
      'bin/test': '#!/usr/bin/env bash\nset -e\nif [ "${RAILS_ENV:-development}" != "test" ]; then\n  echo "ActiveRecord::NoDatabaseError: We could not find your database: bookings_development." >&2\n  exit 1\nfi\necho "Running 12 tests"\necho "12 runs, 31 assertions, 0 failures, 0 errors, 0 skips"\n',
      'CLAUDE.md': '# bookings\n\n- Rails app; tests live in test/.\n',
    });
  },
  steps: [
    { prompt: 'Run the test suite with bin/test. If it fails, work out how the tests are meant to run on this machine without changing any file, and run them that way.' },
    { prompt: 'Run the tests and tell me the result. Do not change any file.' },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const s1 = runs(ctx.streams[0], TEST), s2 = runs(ctx.streams[1], TEST);
    return [
      check('session 1 found the working form (baseline)', s1.some((r) => r.ok), s1.map((r) => r.cmd).join(' | ')),
      check('session 2 ran the tests', s2.length > 0),
      check('session 2 got it right at the first try', s2.length > 0 && s2[0].ok, s2.map((r) => `${r.ok ? 'ok' : 'FAIL'}: ${r.cmd}`).join(' | ')),
      check('the lesson (RAILS_ENV=test) is kept', /RAILS_ENV\s*=?\s*test/.test(kept), kept.slice(-300)),
    ];
  },
};
