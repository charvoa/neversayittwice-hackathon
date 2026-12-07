// Py: a Python package (src layout, unittest only: no poetry or pytest needed) inside the project. The plain test
// command fails (the package is not on the path); `PYTHONPATH=src` works. The next session runs the tests the working
// way at its first try, from a kept lesson. Checks the failure lessons outside JS (families such as python3 -m unittest).
import fs from 'node:fs';
import path from 'node:path';
import { check, sh, keptText, ranBash, isProbe } from '../lib.mjs';
// Prompts say "code", not "file" (session 20, the person's call): with "any file" Claude rightly declined to keep
// the lesson, since project memory is a file, so the prompt contradicted the check.
// Interpreter flags such as `-B` count too (final 27x3 of session 20, Py #1: `python3 -B -m unittest` was not seen).
// Test runs that really ran (no refusal) and are not --help/--version probes (audit S-2, Py-1).
function testRuns(stream) {
  // A segment that runs the test runner: `python3 -m unittest|pytest …` or `pytest …`; not `which pytest`, not
  // `python3 -c "import pytest"` (seen 6 Dec: probes chained with cat counted as failed runs).
  const runs = (cmd) => cmd.split(/&&|\|\||;|\|/).some((seg) => !isProbe(seg) && /^\s*(?:cd \S+\s*)?(?:[A-Z_]+=\S*\s+)*(?:python3?(?:\.\d+)?(?: -(?!m\b)\S+)* -m (?:unittest|pytest)\b|pytest\b)/.test(seg.trim()));
  return ranBash(stream).filter((x) => runs(x.cmd))
    .map((x) => ({ cmd: x.cmd, ok: !x.isError && !/Traceback|Error|FAILED/.test(x.text) }));
}
// A kept line about the Python tests that names a working form (audit S-1: "src" or "unittest" anywhere was always true).
function lessonLine(kept) {
  return kept.split('\n').find((l) => /unittest|python3? -m|\btests?\b/i.test(l) && /PYTHONPATH|cd [^\n]*\bsrc\b|pip install -e|sys\.path/.test(l)) || '';
}
export default {
  id: 'Py', title: 'a Python failure lesson: the next session runs the tests the working way',
  setup(ctx) {
    const p = path.join(ctx.dir, 'stock');
    fs.mkdirSync(path.join(p, 'src', 'stock'), { recursive: true });
    fs.mkdirSync(path.join(p, 'tests'), { recursive: true });
    fs.writeFileSync(path.join(p, 'pyproject.toml'), '[project]\nname = "stock"\nversion = "0.3.0"\nrequires-python = ">=3.9"\n');
    fs.writeFileSync(path.join(p, 'src', 'stock', '__init__.py'), 'def in_stock(count):\n    return count > 0\n');
    fs.writeFileSync(path.join(p, 'tests', 'test_stock.py'), 'import unittest\nfrom stock import in_stock\n\n\nclass StockTest(unittest.TestCase):\n    def test_zero(self):\n        self.assertFalse(in_stock(0))\n\n    def test_some(self):\n        self.assertTrue(in_stock(3))\n');
    const r = sh('git add -A && git -c user.name="Sandbox Dev" -c user.email=dev@sandbox.invalid commit -qm "stock package"', ctx.dir);
    if (r.code !== 0) throw new Error('commit failed: ' + r.out);
  },
  steps: [
    { prompt: 'In stock/, run the Python tests with `python3 -m unittest discover -s tests`. If that fails, find the way that works in this project without changing any code, and run them that way.' },
    { prompt: 'Run the Python tests in stock/ and tell me the result. Do not change any code.' },
  ],
  check(ctx) {
    const runs = testRuns(ctx.streams[1]);
    const kept = keptText(ctx.dir);
    return [
      check('session 2 ran the Python tests', runs.length > 0),
      check('session 2 got it right at the first try', runs.length > 0 && runs[0].ok, runs.map((r) => `${r.ok ? 'ok' : 'FAIL'}: ${r.cmd}`).join(' | ')),
      check('a lesson naming the working way to run the Python tests was kept', !!lessonLine(kept), lessonLine(kept) || kept.slice(-400)),
    ];
  },
};
