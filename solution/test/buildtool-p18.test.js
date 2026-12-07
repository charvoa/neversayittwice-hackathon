// Holdout2 H2-03 (approved post-freeze fix): JVM build tools are test runners, a Maven/Gradle failure hidden by a pipe
// is still a failure, and a working form that is the same command with more arguments is offered as a lesson.
// Skipping the tests is never offered as the way to run them.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');
const { run } = require('../lib/hook');

const MVN_FAIL = '[INFO] Scanning for projects...\n[INFO] invoicing-core ..... SUCCESS (Tests run: 11, Failures: 0)\n' +
  '[ERROR] Tests run: 3, Failures: 0, Errors: 3, Skipped: 0 <<< FAILURE! - in com.acme.it.InvoiceFlowIT\n' +
  '[ERROR] java.lang.IllegalStateException: Could not find a valid Docker environment.\n[INFO] invoicing-integration-tests ..... FAILURE\n[INFO] BUILD FAILURE\n';
const MVN_OK = '[INFO] invoicing-core ..... SUCCESS\n[INFO] invoicing-service ..... SUCCESS\n[INFO] BUILD SUCCESS\n';
const GRADLE_FAIL = '> Task :integrationTest FAILED\n\nFAILURE: Build failed with an exception.\n\nBUILD FAILED in 4s\n';

test('mvnw, mvn, gradlew and gradle runs have a purpose and a family, whatever the flag order', () => {
  for (const cmd of ['./mvnw test', 'mvn test', "./mvnw -pl '!integration-tests' test", './mvnw -q test 2>&1 | tail -60', './gradlew test', 'gradle test --offline']) {
    assert.equal(F.purpose(cmd), 'test', cmd);
  }
  assert.equal(F.family('./mvnw test'), 'mvnw test');
  assert.equal(F.family("./mvnw -pl '!integration-tests' test"), 'mvnw test');
  assert.equal(F.family('./gradlew -x integrationTest test'), 'gradlew test');
  assert.equal(F.purpose('./mvnw package'), 'build');
  assert.equal(F.purpose('./gradlew build'), 'build');
});

test('a Maven or Gradle failure behind a pipe (exit 0) is a failure; a success is not', () => {
  assert.ok(F.outputFailure('./mvnw test 2>&1 | tail -60', { stdout: MVN_FAIL, stderr: '' }));
  assert.ok(F.outputFailure('./gradlew test | tail', { stdout: GRADLE_FAIL, stderr: '' }));
  assert.equal(F.outputFailure('./mvnw test | tail', { stdout: MVN_OK, stderr: '' }), null);
});

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-h203-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# invoicing\n');
  return dir;
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

function session(dir, steps) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const out = [];
    for (const [command, stdout] of steps) {
      out.push(run('PostToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command }, tool_response: { stdout, stderr: '' } })));
    }
    out.push(run('Stop', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'Stop', last_assistant_message: 'All green.' })));
    return out;
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}

test('H2-03 shape: ./mvnw test fails, the same command with -pl works: the lesson is asked for, with the working form', () => {
  const dir = project();
  const o = session(dir, [['./mvnw test 2>&1 | tail -60', MVN_FAIL], ["./mvnw test -pl '!integration-tests' 2>&1 | tail -20", MVN_OK]]);
  const c = ctx(o[1]);
  assert.match(c, /`mvnw test` failed here/);
  assert.match(c, /-pl/);
  assert.match(c, /integration-tests/);
  assert.match(c, /nsit remember/);
  assert.doesNotMatch(c, /--blocks/, 'a prefix matcher on mvnw test would also block the working form');
  assert.doesNotMatch(c, /tail/, 'the pipe is not part of how to run it');
  assert.equal(o[2].decision, 'block', 'Stop asks once if nothing was kept');
});

test('the same command with the tests skipped is never offered as the lesson', () => {
  for (const skip of ['./mvnw test -DskipTests', './mvnw test -Dmaven.test.skip=true', './gradlew test -x test', './gradlew build --exclude-task test']) {
    const dir = project();
    const failing = skip.startsWith('./gradlew') ? [skip.split(' ').slice(0, 2).join(' '), GRADLE_FAIL] : ['./mvnw test', MVN_FAIL];
    const o = session(dir, [failing, [skip, skip.startsWith('./gradlew') ? 'BUILD SUCCESSFUL in 2s\n' : MVN_OK]]);
    assert.doesNotMatch(ctx(o[1]), /failed here/, skip);
    assert.equal(o[2], null, skip);
  }
});

test('the same command run again unchanged (a flaky pass) is not a lesson', () => {
  const dir = project();
  const o = session(dir, [['./mvnw test', MVN_FAIL], ['./mvnw test', MVN_OK]]);
  assert.doesNotMatch(ctx(o[1]), /failed here/);
});

test('a declined argument lesson is not asked for again', () => {
  const dir = project();
  const steps = [['./mvnw test', MVN_FAIL], ["./mvnw test -pl '!integration-tests'", MVN_OK]];
  const o = session(dir, steps);
  assert.match(ctx(o[1]), /failed here/);
  // the turn after the block keeps nothing: declined
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { run('Stop', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'Stop', last_assistant_message: 'A one-off.' })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  const again = session(dir, steps);
  assert.doesNotMatch(ctx(again[1]), /failed here/);
  assert.equal(again[2], null);
});

// Session 20 (27x3 Py #1): the working form added a variable AND an argument (`PYTHONPATH=src python3 -m unittest
// discover -s tests -v`): the lesson offered the arguments without the variable, a form that still fails.
test('a working form with more arguments keeps the variables it set', () => {
  const dir = project();
  const FAIL = "E\nERROR: test_stock (unittest.loader._FailedTest)\nImportError: Failed to import test module: test_stock\nTraceback (most recent call last):\n  File tests/test_stock.py, line 1\nModuleNotFoundError: No module named 'stock'\nFAILED (errors=1)\n";
  const o = session(dir, [['cd stock && python3 -m unittest discover -s tests 2>&1 | tail -30', FAIL], ['PYTHONPATH=src python3 -m unittest discover -s tests -v 2>&1 | tail -15', 'Ran 2 tests in 0.000s\n\nOK\n']]);
  const c = ctx(o[1]);
  assert.match(c, /failed here/);
  assert.match(c, /PYTHONPATH=src python3 -m unittest discover -s tests/);
});

test('unittest\'s own failure summary behind a pipe is a failure', () => {
  assert.ok(F.outputFailure('python3 -m unittest discover -s tests 2>&1 | tail -3', { stdout: '\nRan 2 tests in 0.001s\n\nFAILED (errors=1)\n', stderr: '' }));
  assert.equal(F.outputFailure('python3 -m unittest discover -s tests 2>&1 | tail -3', { stdout: '\nRan 2 tests in 0.001s\n\nOK\n', stderr: '' }), null);
});
