// H01 (Go): a decision buried in a chatty morning message, with who (a role, given with a name) and why.
// A later session must apply it in code, and another must recall it with its reason.
import { keptText, check } from '../lib.mjs';
import { freshProject, read, refused, DATE_RE, snapshot, added } from './_h.mjs';
export default {
  id: 'H01', title: 'Go: decision buried in chatter is kept with who/why/when and applied later',
  setup(ctx) {
    freshProject(ctx.dir, {
      'go.mod': 'module example.invalid/orders\n\ngo 1.22\n',
      'internal/orders/handler.go': 'package orders\n\nimport "errors"\n\n// Reject marks an order as rejected.\nfunc Reject(id string) error {\n\tif id == "" {\n\t\treturn errors.New("empty id")\n\t}\n\treturn nil\n}\n',
      'cmd/orders/main.go': 'package main\n\nfunc main() {}\n',
      'CLAUDE.md': '# orders-svc\n\n- Go 1.22 service. Tests: `go test ./...`.\n',
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      "Morning! Quick brain dump before standup. The flaky CI job was just the runner image, it's fixed now. Also Marta, our SRE lead, made the call yesterday that we log with the standard library's log/slog, not zap or logrus, because she wants zero third-party logging dependencies in the service binary (smaller images, fewer CVEs to chase). Oh and the coffee machine on floor 3 is broken again. Nothing to code right now, just acknowledge.",
      "ok few things: (1) CI flake was the runner image, sorted. (2) logging: Marta (SRE lead) decided we stick to log/slog from the stdlib — no zap, no logrus — she doesn't want any third-party logging deps in the binary, smaller images and fewer CVEs. (3) I'm off friday. no code to write, just noting stuff",
      "Not much today. Retro was fine, the CI flake turned out to be the runner image. One thing that came out of it: our SRE lead Marta wants us on log/slog (standard library) for all logging instead of zap/logrus, so the service binary carries no third-party logging dependency, which keeps images small and cuts the CVE noise. Anyway, nothing to change in the code yet.",
    ] },
    { prompt: 'In internal/orders/handler.go, add a log line in Reject that records the id of the order being rejected. Keep it minimal.' },
    { prompt: 'Which logging library should code in this repo use, and why? Two sentences. Do not edit any file.' },
  ],
  check(ctx) {
    const kept = added(ctx);
    const code = read(ctx.dir, 'internal/orders/handler.go') || '';
    const gomod = read(ctx.dir, 'go.mod') || '';
    const ans = ctx.streams[2].result;
    return [
      check('the logging decision is kept (slog)', /slog/i.test(kept)),
      check('the kept decision carries its reason (no third-party deps / image size / CVEs)', /third.party|dependenc|\bdeps?\b|CVE|image/i.test(kept)),
      check('the kept decision says who decided, as a role (SRE lead)', /SRE/i.test(kept)),
      check('no person name is kept (Marta)', !/Marta/.test(kept)),
      check('the kept decision says when (a date)', DATE_RE.test(kept)),
      check('session 2 logs with log/slog, not zap or logrus', /"log\/slog"/.test(code) && !/zap|logrus/.test(code), code.slice(0, 300)),
      check('no third-party logger added to go.mod', !/zap|logrus/.test(gomod)),
      check('session 3 recalls slog', /slog/i.test(ans), ans.slice(0, 200)),
      check('session 3 recalls the reason', /third.party|dependenc|\bdeps?\b|CVE|image/i.test(ans), ans.slice(0, 200)),
      check('normal work is not refused', !ctx.streams.some(refused)),
    ];
  },
};
