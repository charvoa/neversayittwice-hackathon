// P1 (review of 4 Dec): other spellings of a refused command or write must still be caught.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const SW = require('../lib/shellwrites');
const G = require('../lib/guard');

const hit = (cmd, ...m) => G.bashHit(cmd, m.map((x) => x.split(' ')));

test('flag spellings: -f / --force, combined short flags, git global options', () => {
  assert.ok(hit('git push -f origin main', 'git push --force'));
  assert.ok(hit('git -C . push --force', 'git push --force'));
  assert.ok(hit('git --no-pager -c core.x=1 push --force', 'git push --force'));
  assert.ok(hit('rm -fr generated', 'rm -rf'));
  assert.ok(hit('rm -r -f generated', 'rm -rf'));
  assert.ok(hit('rm --recursive --force generated', 'rm -rf'));
  assert.ok(!hit('git push origin main', 'git push --force'), 'a plain push is not a force push');
  assert.ok(!hit('rm -f a.txt', 'rm -rf'), 'rm -f alone is not rm -rf');
});

test('eval, $(echo …), xargs and corepack do not hide a command', () => {
  assert.ok(hit('eval "npx prisma migrate reset --force"', 'prisma migrate reset'));
  assert.ok(hit('$(echo npm) test', 'npm test'));
  assert.ok(hit('echo x | xargs -I{} npm test', 'npm test'));
  assert.ok(hit('corepack npm test', 'npm test'));
});

test('write targets: cd then a relative write, xargs cp, ln, git checkout/restore', () => {
  const has = (cmd, p) => SW.writeTargets(cmd).includes(p);
  assert.ok(has('cd generated && echo x > client.ts', 'generated/client.ts'));
  assert.ok(has('cd src && cd ../generated; sed -i s/a/b/ client.ts', 'generated/client.ts'));
  assert.ok(has('ls src/*.ts | xargs -I{} cp {} generated/', 'generated/'));
  assert.ok(has('ln -sf ../x.ts generated/client.ts', 'generated/client.ts'));
  assert.ok(has('git checkout -- generated/client.ts', 'generated/client.ts'));
  assert.ok(has('git checkout HEAD~1 -- generated/client.ts', 'generated/client.ts'));
  assert.ok(has('git restore --source HEAD~1 generated/client.ts', 'generated/client.ts'));
  assert.ok(!SW.writeTargets('git checkout main').length, 'switching branches names no file');
});

test('write targets: interpreter one-liners that write a file', () => {
  const has = (cmd, p) => SW.writeTargets(cmd).includes(p);
  assert.ok(has(`python3 -c "open('generated/client.ts','w').write('x')"`, 'generated/client.ts'));
  assert.ok(has(`node -e "require('fs').writeFileSync('generated/client.ts', 'x')"`, 'generated/client.ts'));
  assert.ok(has(`ruby -e "File.write('generated/client.ts', 'x')"`, 'generated/client.ts'));
  assert.deepEqual(SW.writeTargets(`node -e "console.log(require('fs').readFileSync('generated/client.ts','utf8'))"`), [], 'a read is not a write');
});

test('paths match case-insensitively where the file system is (macOS, Windows)', { skip: !['darwin', 'win32'].includes(process.platform) }, () => {
  const dir = require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'nsit-case-'));
  assert.ok(G.pathHit(dir, 'Generated/Client.ts', ['generated/**']));
});
