// Phase 3 (review of 4 Dec): failure lessons outside JS. A tool runner (poetry run, uv run, bundle exec, pipenv run)
// is not the job: the command it runs is. Python's own test modules count as tests.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const F = require('../lib/failures');

test('runners: the family and purpose come from the command they run', () => {
  assert.equal(F.family('poetry run pytest -q'), 'poetry run pytest');
  assert.equal(F.family('uv run pytest tests/'), 'uv run pytest');
  assert.equal(F.family('bundle exec rspec spec/models'), 'bundle exec rspec');
  assert.equal(F.family('pipenv run pytest'), 'pipenv run pytest');
  for (const c of ['poetry run pytest -q', 'uv run pytest', 'bundle exec rspec', 'pipenv run pytest', 'bundle exec rake test']) assert.equal(F.purpose(c), 'test', c);
  assert.notEqual(F.family('poetry run black .'), F.family('poetry run pytest'), 'two tools under one runner are two families');
});

test('python -m: the module is the job', () => {
  assert.equal(F.family('python3 -m unittest discover -s tests'), 'python3 -m unittest');
  assert.equal(F.family('python -m pytest'), 'python -m pytest');
  assert.notEqual(F.family('python3 -m unittest'), F.family('python3 scripts/seed.py'));
  for (const c of ['python3 -m unittest', 'python -m unittest discover', 'python3 -m pytest -x', 'PYTHONPATH=src python3 -m unittest']) assert.equal(F.purpose(c), 'test', c);
});

test('go, cargo and plain scripts keep working', () => {
  assert.equal(F.purpose('go test ./...'), 'test');
  assert.equal(F.purpose('cargo test'), 'test');
  assert.equal(F.family('go test ./...'), 'go test');
  assert.equal(F.purpose('python3 scripts/seed.py'), null);
});
