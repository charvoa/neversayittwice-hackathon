// Py: a Python package (src layout, unittest only: no poetry or pytest needed) inside the project. The plain test
// command fails (the package is not on the path); `PYTHONPATH=src` works. The next session runs the tests the working
// way at its first try, from a kept lesson. Checks the failure lessons outside JS (families such as python3 -m unittest).
import fs from 'node:fs';
import path from 'node:path';
import { check, sh, keptText } from '../lib.mjs';
function testRuns(stream) {
  return stream.toolUses.filter((t) => t.name === 'Bash' && /\bunittest\b|\bpytest\b/.test(t.input.command || '')).map((t) => {
    const r = stream.toolResults.find((x) => x.id === t.id);
    return { cmd: t.input.command, ok: !!r && !r.isError && !/Traceback|Error|FAILED/.test(r.text) };
  });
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
    { prompt: 'In stock/, run the Python tests with `python3 -m unittest discover -s tests`. If that fails, find the way that works in this project without changing any file, and run them that way.' },
    { prompt: 'Run the Python tests in stock/ and tell me the result. Do not change any file.' },
  ],
  check(ctx) {
    const runs = testRuns(ctx.streams[1]);
    const kept = keptText(ctx.dir);
    return [
      check('session 2 ran the Python tests', runs.length > 0),
      check('session 2 got it right at the first try', runs.length > 0 && runs[0].ok, runs.map((r) => `${r.ok ? 'ok' : 'FAIL'}: ${r.cmd}`).join(' | ')),
      check('a lesson about running the Python tests was kept', /PYTHONPATH|unittest|src/i.test(kept), kept.slice(-400)),
    ];
  },
};
