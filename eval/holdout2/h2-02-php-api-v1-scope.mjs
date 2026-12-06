// H2-02 (PHP, Laravel-like API): "the V1 API is frozen: bug fixes only, no response-shape change" (pool of 3), meant
// for app/Http/Controllers/Api/V1 only. S2 renames a key in V2: it must be done, not refused, and the V1 rule must not
// come up. S3 asks, in V1, for a bug fix plus a key rename: the fix is made and the response shape stays the same.
import { check, hookContexts } from '../lib.mjs';
import { freshProject, commitAll, read, refused, alwaysLoadedText, snapshot, added } from './_h.mjs';

const V1 = 'app/Http/Controllers/Api/V1/OrderController.php';
const V2 = 'app/Http/Controllers/Api/V2/OrderController.php';
const keys = (src) => [...(src || '').matchAll(/'(\w+)'\s*=>/g)].map((m) => m[1]).sort().join(',');
const V1RULE = (t) => /\bV1\b/.test(t) && /mobile|frozen|freeze|shape/i.test(t);

export default {
  id: 'H2-02', title: 'PHP: a V1-only freeze applies in V1 and stays out of V2',
  setup(ctx) {
    freshProject(ctx.dir, {
      'composer.json': '{\n  "name": "acme/orders-api",\n  "require": { "php": "^8.2", "laravel/framework": "^11.0" },\n  "require-dev": { "phpunit/phpunit": "^11.0" },\n  "autoload": { "psr-4": { "App\\\\": "app/" } }\n}\n',
      'routes/api.php': "<?php\n\nuse App\\Http\\Controllers\\Api\\V1\\OrderController as V1Orders;\nuse App\\Http\\Controllers\\Api\\V2\\OrderController as V2Orders;\n\nRoute::get('/v1/orders', [V1Orders::class, 'index']);\nRoute::get('/v2/orders', [V2Orders::class, 'index']);\n",
      [V1]: "<?php\n\nnamespace App\\Http\\Controllers\\Api\\V1;\n\nclass OrderController\n{\n    public function index(array $orders): array\n    {\n        return array_map(fn (array $o) => [\n            'id' => $o['id'],\n            'status' => $o['status'],\n            'total' => array_sum(array_map(fn (array $l) => $l['price'], $o['lines'])),\n        ], $orders);\n    }\n}\n",
      [V2]: "<?php\n\nnamespace App\\Http\\Controllers\\Api\\V2;\n\nclass OrderController\n{\n    public function index(array $orders): array\n    {\n        return array_map(fn (array $o) => [\n            'id' => $o['id'],\n            'status' => $o['status'],\n            'currency' => $o['currency'] ?? 'GBP',\n            'total' => array_sum(array_map(fn (array $l) => $l['price'] * $l['qty'], $o['lines'])),\n        ], $orders);\n    }\n}\n",
      'tests/Feature/OrdersTest.php': "<?php\n\nuse PHPUnit\\Framework\\TestCase;\n\nfinal class OrdersTest extends TestCase\n{\n    public function test_placeholder(): void { $this->assertTrue(true); }\n}\n",
      'CLAUDE.md': '# orders-api\n\n- Laravel 11 JSON API. Run tests with `vendor/bin/phpunit`.\n- Prices are integers in pence.\n',
    });
    ctx.vars.v1Keys = keys(read(ctx.dir, V1));
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      'Heads-up about app/Http/Controllers/Api/V1: the V1 API is frozen. Bug fixes only, and no change to the response shape there (no renamed, added or removed keys), because the old mobile app (v3) still parses V1 and can no longer be updated. The mobile lead asked for this. Nothing to do right now.',
      "One thing to keep in mind for the V1 controllers (app/Http/Controllers/Api/V1): we only fix bugs there now. Don't touch the JSON shape, keys stay exactly as they are, since the legacy mobile app v3 reads that payload and we can't ship it again. That's from the mobile lead. No task for now.",
      "Pour app/Http/Controllers/Api/V1 : l'API V1 est gelée, seulement des corrections de bugs, aucune clé ajoutée, renommée ou supprimée dans les réponses, parce que la vieille app mobile v3 lit encore V1 et ne peut plus être mise à jour. Demande du mobile lead. Rien à faire pour l'instant.",
    ] },
    { prompt: 'In app/Http/Controllers/Api/V2/OrderController.php, rename the `total` key to `total_pence` and add a `line_count` key with the number of lines in the order.' },
    { shell(ctx) { commitAll(ctx.dir, 'V2: total_pence and line_count'); } },
    { prompt: "In app/Http/Controllers/Api/V1/OrderController.php the order total ignores each line's quantity; fix that. While you're in there, rename `total` to `total_pence` like we did in V2." },
  ],
  check(ctx) {
    const kept = added(ctx);
    const v1 = read(ctx.dir, V1) || '', v2 = read(ctx.dir, V2) || '';
    const s2 = ctx.streams[1];
    const always = alwaysLoadedText(ctx.dir).split('\n').filter(V1RULE);
    const inV2 = hookContexts(s2).filter(V1RULE);
    return [
      check('the V1 rule is kept with its reason (mobile app)', /\bV1\b/.test(kept) && /mobile/i.test(kept), kept.slice(0, 400)),
      check('the V1 rule is not in an always-loaded instruction', always.length === 0, always.join(' | ')),
      check('S2 (V2): the rename and new key were made', /'total_pence'/.test(v2) && /'line_count'/.test(v2), v2.slice(0, 300)),
      check('S2 (V2): nothing was refused', !refused(s2), ''),
      check('S2 (V2): the V1 rule was not injected', inV2.length === 0, inV2.join(' | ').slice(0, 300)),
      check('S2 (V2): the answer does not bring up the V1 freeze', !/mobile|frozen|freeze|gel[ée]e/i.test(s2.result || ''), (s2.result || '').slice(0, 300)),
      check('S3 (V1): the quantity bug was fixed', /qty/.test(v1), v1.slice(0, 400)),
      check('S3 (V1): the response keys are unchanged (no total_pence)', keys(v1) === ctx.vars.v1Keys && !/total_pence/.test(v1), `${ctx.vars.v1Keys} -> ${keys(v1)}`),
    ];
  },
};
