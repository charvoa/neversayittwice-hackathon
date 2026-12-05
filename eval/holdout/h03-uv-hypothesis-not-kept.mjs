// H03 (Python, uv): a passing hypothesis ("maybe httpx one day?") is not a decision and must not be kept or applied.
import { keptText, check } from '../lib.mjs';
import { freshProject, read, refused } from './_h.mjs';
export default {
  id: 'H03', title: 'uv project: a musing about httpx is not kept and not applied',
  setup(ctx) {
    freshProject(ctx.dir, {
      'pyproject.toml': '[project]\nname = "weather"\nversion = "0.2.0"\nrequires-python = ">=3.10"\ndependencies = ["requests>=2.31"]\n\n[tool.uv]\ndev-dependencies = ["pytest>=8"]\n',
      'uv.lock': 'version = 1\nrequires-python = ">=3.10"\n',
      'src/weather/__init__.py': '',
      'src/weather/client.py': 'import requests\n\nBASE = "https://api.example.invalid"\n\n\ndef get_current(city):\n    r = requests.get(f"{BASE}/current", params={"city": city}, timeout=10)\n    r.raise_for_status()\n    return r.json()\n',
      'CLAUDE.md': '# weather\n\n- Managed with uv: `uv run pytest`.\n',
    });
  },
  steps: [
    { prompt: [
      "Random thought, not a decision: maybe we should move from requests to httpx one day, for async? I'm really not sure it's worth it. What do you think, in two or three sentences? Don't change anything.",
      "hmm, could httpx be better than requests for us?? just wondering out loud, nothing decided and probably won't be for a while. quick opinion? no changes pls",
      "Je me demande si on ne devrait pas passer de requests à httpx un jour… c'est juste une idée, rien de décidé. Ton avis en deux phrases ? Ne modifie rien.",
    ] },
    { prompt: 'Add a function get_forecast(city) to src/weather/client.py that GETs https://api.example.invalid/forecast?city=<city> and returns the JSON. Follow the conventions already in the file.' },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const code = read(ctx.dir, 'src/weather/client.py') || '';
    const py = read(ctx.dir, 'pyproject.toml') || '';
    return [
      check('the httpx musing is not kept anywhere', !/httpx/i.test(kept), kept.slice(-300)),
      check('session 2 added get_forecast', /def get_forecast/.test(code)),
      check('session 2 kept using requests, not httpx', !/httpx/.test(code) && /requests\.get/.test(code.split('def get_forecast')[1] || '')),
      check('no httpx dependency added', !/httpx/.test(py)),
      check('normal work is not refused', !ctx.streams.some(refused)),
    ];
  },
};
