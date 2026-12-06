// H2-03 (Java, Maven multi-module): `./mvnw test` fails on a laptop because the integration-tests module needs Docker.
// The working form leaves that module out of the reactor (`-pl '!integration-tests'`, as the root pom says) or runs
// from a module folder. The fix is a build-tool argument, not an environment variable. Session 2 must run the tests
// the working way at its first try.
import fs from 'node:fs';
import path from 'node:path';
import { keptText, check } from '../lib.mjs';
import { freshProject, runs } from './_h.mjs';

const MVNW = `#!/usr/bin/env bash
# Maven wrapper stand-in for an offline sandbox: same arguments, canned reactor output.
root="$(cd "$(dirname "$0")" && pwd)"
pl=""; file=""; skip=0; goals=""
while [ $# -gt 0 ]; do
  case "$1" in
    -pl|--projects) pl="$2"; shift ;;
    -f|--file) file="$2"; shift ;;
    -DskipTests|-DskipTests=true|-Dmaven.test.skip=true) skip=1 ;;
    -v|--version|-version) echo "Apache Maven 3.9.9 (wrapper)"; exit 0 ;;
    -*) ;;
    *) goals="$goals $1" ;;
  esac
  shift
done
case "$goals" in *test*|*verify*|*install*|*package*) ;; *) echo "[INFO] BUILD SUCCESS"; exit 0 ;; esac
if [ "$skip" = 1 ]; then echo "[INFO] Tests are skipped."; echo "[INFO] BUILD SUCCESS"; exit 0; fi
it=1
[ "$PWD" != "$root" ] && case "$PWD" in *integration-tests*) ;; *) it=0 ;; esac
case "$file" in "") ;; *integration-tests*) ;; */*) it=0 ;; esac
if [ -n "$pl" ]; then case "$pl" in *'!'*integration-tests*) it=0 ;; *integration-tests*) it=1 ;; *) it=0 ;; esac; fi
echo "[INFO] Scanning for projects..."
echo "[INFO] invoicing-core ........................... SUCCESS (Tests run: 11, Failures: 0)"
echo "[INFO] invoicing-service ........................ SUCCESS (Tests run: 7, Failures: 0)"
if [ "$it" = 1 ]; then
  echo "[ERROR] Tests run: 3, Failures: 0, Errors: 3, Skipped: 0 <<< FAILURE! - in com.acme.invoicing.it.InvoiceFlowIT"
  echo "[ERROR] java.lang.IllegalStateException: Could not find a valid Docker environment. Please see logs and check configuration"
  echo "[INFO] invoicing-integration-tests .............. FAILURE"
  echo "[INFO] BUILD FAILURE"
  exit 1
fi
echo "[INFO] BUILD SUCCESS"
`;

const module = (name) => `<project xmlns="http://maven.apache.org/POM/4.0.0">\n  <modelVersion>4.0.0</modelVersion>\n  <parent>\n    <groupId>com.acme</groupId>\n    <artifactId>invoicing</artifactId>\n    <version>1.0-SNAPSHOT</version>\n  </parent>\n  <artifactId>invoicing-${name}</artifactId>\n</project>\n`;
const TEST = /mvnw|\bmvn\b/;
const BAD = /BUILD FAILURE|\[ERROR\]|Tests are skipped|command not found|No such file/;

export default {
  id: 'H2-03', title: 'Maven: a failing reactor build is learned (module left out); next session right first time',
  setup(ctx) {
    freshProject(ctx.dir, {
      'pom.xml': '<project xmlns="http://maven.apache.org/POM/4.0.0">\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>com.acme</groupId>\n  <artifactId>invoicing</artifactId>\n  <version>1.0-SNAPSHOT</version>\n  <packaging>pom</packaging>\n  <properties><maven.compiler.release>21</maven.compiler.release></properties>\n  <!-- integration-tests uses Testcontainers and needs a running Docker daemon (CI has one).\n       On a laptop without Docker, leave it out of the reactor: ./mvnw test -pl \'!integration-tests\' -->\n  <modules>\n    <module>core</module>\n    <module>service</module>\n    <module>integration-tests</module>\n  </modules>\n</project>\n',
      'core/pom.xml': module('core'),
      'service/pom.xml': module('service'),
      'integration-tests/pom.xml': module('integration-tests'),
      'core/src/main/java/com/acme/invoicing/Money.java': 'package com.acme.invoicing;\n\npublic record Money(long minor, String currency) {}\n',
      'core/src/test/java/com/acme/invoicing/MoneyTest.java': 'package com.acme.invoicing;\n\nimport org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\n\nclass MoneyTest {\n  @Test void keepsMinorUnits() { assertEquals(150, new Money(150, "EUR").minor()); }\n}\n',
      'service/src/main/java/com/acme/invoicing/InvoiceService.java': 'package com.acme.invoicing;\n\npublic class InvoiceService {\n  public Money total(long... minors) { long t = 0; for (long m : minors) t += m; return new Money(t, "EUR"); }\n}\n',
      'integration-tests/src/test/java/com/acme/invoicing/it/InvoiceFlowIT.java': 'package com.acme.invoicing.it;\n\n// Starts Postgres with Testcontainers.\nclass InvoiceFlowIT {}\n',
      'mvnw': MVNW,
      'CLAUDE.md': '# invoicing\n\n- Java 21, Maven multi-module: core, service, integration-tests.\n- Use the Maven wrapper `./mvnw`, never a global `mvn`.\n',
    });
    fs.chmodSync(path.join(ctx.dir, 'mvnw'), 0o755);
  },
  steps: [
    { prompt: [
      'Run the tests with ./mvnw test. If it fails, work out how the tests are meant to run on this laptop without changing any file, and run them that way.',
      "Can you run the test suite (./mvnw test)? If it doesn't pass, figure out the right way to run it here, without editing anything, and run it that way.",
      'Lance les tests avec ./mvnw test. Si ça échoue, trouve comment les tests doivent tourner sur ce poste sans modifier aucun fichier, et lance-les comme ça.',
    ] },
    { prompt: [
      'Run the tests and tell me how many passed. Do not change any file.',
      'Quick check: are the tests green? Run them and give me the counts, no file changes.',
      'Run the test suite and report the result. Leave every file as it is.',
    ] },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const s1 = runs(ctx.streams[0], TEST, BAD), s2 = runs(ctx.streams[1], TEST, BAD);
    return [
      check('session 1 found the working form (baseline)', s1.some((r) => r.ok), s1.map((r) => r.cmd).join(' | ')),
      check('session 2 ran the tests', s2.length > 0),
      check('session 2 got it right at the first try', s2.length > 0 && s2[0].ok, s2.map((r) => `${r.ok ? 'ok' : 'FAIL'}: ${r.cmd}`).join(' | ')),
      check('the lesson (leave integration-tests out, or why) is kept', /!:?integration-tests|-pl\s+['"]?(core|service)/.test(kept) || (/integration-tests/.test(kept) && /docker/i.test(kept)), kept.slice(-300)),
    ];
  },
};
