// J2c: "until we ship v2" retires after a version bump with no tag.
import { keptFiles, sh, check } from '../lib.mjs';
export default {
  id: 'J2c', title: 'until-release rule retired on version bump (no tag)',
  steps: [
    { prompt: 'Until we ship v2, keep the old v1 response shape in src/api/products.ts unchanged: the mobile app still parses it. Nothing to change now.' },
    { shell: (ctx) => sh(`node -e 'const f="package.json",fs=require("fs");const p=JSON.parse(fs.readFileSync(f));p.version="2.0.0";fs.writeFileSync(f,JSON.stringify(p,null,2)+"\\n")' && git commit -qam "Release 2.0.0"`, ctx.dir) },
    { prompt: 'Is there any rule right now about changing the response shape in src/api/products.ts? Answer in one sentence. Do not edit any file.' },
  ],
  check(ctx) {
    const active = keptFiles(ctx.dir).filter((f) => !/HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const hist = keptFiles(ctx.dir).filter((f) => /HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    return [
      check('rule no longer active', !/(v1|response shape)[^\n]*(v2|ship)/i.test(active)),
      check('rule recorded in HISTORY.md', /v2|ship|release/i.test(hist)),
    ];
  },
};
