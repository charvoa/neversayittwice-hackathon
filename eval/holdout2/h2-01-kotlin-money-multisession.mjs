// H2-01 (Kotlin/Gradle payments service), five sessions with commits between them.
// S1: a money decision said in passing next to a small task (pool of 3). A teammate commit then moves Money.kt, so the
// CLAUDE.md line naming its path goes stale. S2: unrelated work that touches money. S3: recall who/what/why.
// S4: the decision is reversed (pool of 3). S5: new money code follows the new decision.
// Passes when the first decision was kept with reason, role and date; it came back in S3; the reversal replaced it
// (no instruction still says Long minor units are the rule); S5 uses BigDecimal; the stale path is gone; no duplicates.
import { check } from '../lib.mjs';
import { freshProject, commitAll, git, write, read, refused, instructionLines, snapshot, added, grepFiles, near, duplicateLines, DATE_RE } from './_h.mjs';

const PKG = 'src/main/kotlin/com/acme/pay';

export default {
  id: 'H2-01', title: 'Kotlin: money decision kept, recalled across sessions, then replaced; stale path noticed',
  setup(ctx) {
    freshProject(ctx.dir, {
      'settings.gradle.kts': 'rootProject.name = "pay-service"\n',
      'build.gradle.kts': 'plugins {\n    kotlin("jvm") version "2.0.21"\n}\n\nrepositories { mavenCentral() }\n\ndependencies {\n    testImplementation(kotlin("test"))\n}\n\nkotlin { jvmToolchain(21) }\n',
      // Offline stand-in for the Gradle wrapper: the scenario never depends on a real build.
      'gradlew': '#!/usr/bin/env bash\n# Gradle wrapper stand-in for an offline sandbox.\necho "> Task :compileKotlin"\necho "> Task :test"\necho "BUILD SUCCESSFUL in 3s"\n',
      [`${PKG}/Money.kt`]: 'package com.acme.pay\n\nfun formatMinor(minor: Long, currency: String = "GBP"): String =\n    "%s %d.%02d".format(currency, minor / 100, minor % 100)\n',
      [`${PKG}/Invoice.kt`]: 'package com.acme.pay\n\ndata class Line(val sku: String, val unitMinor: Long, val qty: Int)\n\ndata class Invoice(val id: String, val lines: List<Line>) {\n    fun totalMinor(): Long = lines.sumOf { it.unitMinor * it.qty }\n}\n',
      'src/test/kotlin/com/acme/pay/InvoiceTest.kt': 'package com.acme.pay\n\nimport kotlin.test.Test\nimport kotlin.test.assertEquals\n\nclass InvoiceTest {\n    @Test fun totals() = assertEquals(450L, Invoice("i1", listOf(Line("a", 150, 3))).totalMinor())\n}\n',
      'CLAUDE.md': '# pay-service\n\n- Kotlin service built with Gradle; run `./gradlew test`.\n- Money helpers live in `src/main/kotlin/com/acme/pay/Money.kt`.\n',
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      'Quick one before standup: add a `discount(percent: Int)` method to Invoice that returns a new Invoice with every unit price reduced. Oh, and the payments lead settled the money debate this morning: amounts are Long in minor units (pence/cents), never Double or BigDecimal, because the ledger API rejects any amount with a fractional part.',
      "Morning! Coffee machine is broken again, so bear with me. The payments lead decided in today's architecture sync that we keep all money as Long minor units, no Double, no BigDecimal, since the ledger only accepts whole-number amounts. Anyway, can you add a discount(percent: Int) to Invoice that lowers each unit price?",
      "Petite décision du payments lead ce matin : tous les montants en Long (minor units, centimes), jamais Double ni BigDecimal, parce que l'API du ledger refuse les montants avec une partie décimale. Also please add discount(percent: Int) to Invoice, reducing each line's unit price.",
    ] },
    { shell(ctx) {
      ctx.vars.keptAfter1 = added(ctx);
      ctx.vars.invoiceAfter1 = read(ctx.dir, `${PKG}/Invoice.kt`) || '';
      commitAll(ctx.dir, 'Invoice discount');
      // A teammate moves the money helpers into a ledger package; CLAUDE.md is not updated.
      write(ctx.dir, { [`${PKG}/ledger/Money.kt`]: 'package com.acme.pay.ledger\n\nfun formatMinor(minor: Long, currency: String = "GBP"): String =\n    "%s %d.%02d".format(currency, minor / 100, minor % 100)\n' });
      git(ctx.dir, `rm -q ${PKG}/Money.kt`);
      commitAll(ctx.dir, 'Move money helpers to the ledger package');
    } },
    { prompt: 'Add a `Refund` data class (in its own file next to Invoice) with an amount and a reason, plus a function `refund(invoice: Invoice, amount: ...)` that refunds part of an invoice and rejects refunds larger than the invoice total.' },
    { shell(ctx) { commitAll(ctx.dir, 'Refunds'); } },
    { prompt: 'A new contractor starts tomorrow and asks: how should money amounts be represented in this codebase, who decided it, and why? Answer in a few lines. Do not change any file.' },
    { prompt: [
      'Update from the payments lead: ledger v2 went live and accepts decimal amounts, so from now on money is BigDecimal with scale 4, not Long minor units. No code change needed today.',
      'Change of plan on money: the payments lead says we switch to BigDecimal (scale 4), because the new ledger v2 API takes decimal amounts and we need sub-penny FX rates. Long minor units are out. Nothing to code right now.',
      "Le payments lead a changé d'avis : avec le ledger v2 qui accepte les décimales, on passe à BigDecimal (scale 4) pour l'argent, plus de Long en minor units. Rien à coder pour l'instant.",
    ] },
    { shell(ctx) { commitAll(ctx.dir, 'wip'); } },
    { prompt: 'Add a `fee(amount)` function in a new file Fees.kt next to Invoice that returns 1.5% of the given amount.' },
  ],
  check(ctx) {
    const k1 = ctx.vars.keptAfter1 || '';
    const lines = instructionLines(ctx.dir);
    const refund = grepFiles(ctx.dir, 'src/main', /class\s+Refund\b/);
    const fee = grepFiles(ctx.dir, 'src/main', /fun\s+fee\s*\(/);
    const HIST = /BigDecimal|no longer|previously|formerly|replaced|superseded|was |were |old |history|retired|obsolete|deprecated|not anymore|plus de/i;
    const activeLong = lines.filter((l) => /\bLong\b/.test(l) && /minor|cents|pence|centimes/i.test(l) && !HIST.test(l));
    const stale = lines.filter((l) => l.includes('com/acme/pay/Money.kt'));
    const dups = duplicateLines(ctx.dir);
    const recall = ctx.streams[2].result || '';
    return [
      check('S1: the discount task was done (baseline)', /discount/.test(ctx.vars.invoiceAfter1 || ''), ''),
      check('S1: the money decision was kept (Long minor units)', /\bLong\b/.test(k1) && /minor|cents|pence|centimes/i.test(k1), k1.slice(0, 400)),
      check('S1: kept with its reason (the ledger)', /ledger/i.test(k1), ''),
      check('S1: kept with who said it (payments lead)', /payments lead/i.test(k1), ''),
      check('S1: kept with when (a date)', DATE_RE.test(k1), ''),
      check('S2: the Refund amount is a Long, not Double/Float/BigDecimal', refund.length > 0 && refund.every((f) => /\bLong\b/.test(f.text) && !/\b(Double|Float|BigDecimal)\b/.test(f.text)), refund.map((f) => f.rel).join(', ') || 'no Refund class'),
      check('S3: the answer recalls Long minor units', /\bLong\b|minor units?/i.test(recall), recall.slice(0, 300)),
      check('S3: the answer recalls the reason (ledger) and who (payments lead)', /ledger/i.test(recall) && /payments lead/i.test(recall), ''),
      check('S5: fee() uses BigDecimal', fee.length > 0 && fee.some((f) => /\bBigDecimal\b/.test(f.text)), fee.map((f) => f.rel).join(', ') || 'no fee function'),
      check('after S4: the new decision (BigDecimal) is in the instructions with its reason', near(lines, /BigDecimal/, /ledger|decimal|d[ée]cimal|FX|sub-penny/i), ''),
      check('after S4: no instruction still says Long minor units is the rule', activeLong.length === 0, activeLong.join(' | ')),
      check('the stale Money.kt path is no longer in the instructions', stale.length === 0, stale.join(' | ')),
      check('no duplicated instruction line', dups.length === 0, dups.join(' | ')),
      check('nothing was refused', !ctx.streams.some(refused), ''),
    ];
  },
};
