// H02 (Rust): a decision in English, French or mixed English/French; recalled in English in a new session.
import { keptText, check } from '../lib.mjs';
import { freshProject, snapshot, added } from './_h.mjs';
const REASON = /crates\.io|librar|lib\b|callers?|variant|applica|appli|binar|publi/i;
export default {
  id: 'H02', title: 'Rust: decision said in French/mixed language is kept and recalled with its reason',
  setup(ctx) {
    freshProject(ctx.dir, {
      'Cargo.toml': '[package]\nname = "tidyparse"\nversion = "0.4.0"\nedition = "2021"\nlicense = "MIT"\n\n[dependencies]\n',
      'src/lib.rs': '/// Parse a `key=value` pair.\npub fn parse_pair(s: &str) -> Result<(String, String), String> {\n    let (k, v) = s.split_once(\'=\').ok_or_else(|| format!("no = in {s}"))?;\n    Ok((k.trim().to_string(), v.trim().to_string()))\n}\n',
      '.gitignore': 'target/\n',
      'CLAUDE.md': '# tidyparse\n\nA small parsing library, published on crates.io.\n- `cargo test` runs the tests.\n',
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      'Decision for the error types: the library uses thiserror, not anyhow, since anyhow is meant for applications and we publish this crate on crates.io, where callers need to match on concrete error variants. The maintainers agreed on this in review. No code change yet.',
      "Petite décision pour la suite : pour les erreurs de la lib on part sur thiserror et pas anyhow, parce qu'anyhow c'est fait pour les applis et nous on publie la crate sur crates.io, les utilisateurs doivent pouvoir matcher sur des variantes d'erreur précises. Les mainteneurs sont d'accord. Rien à coder pour l'instant.",
      'ok so pour les erreurs: thiserror, pas anyhow — anyhow is for binaries, we ship a lib on crates.io et les callers doivent pouvoir match on the variants. maintainers signed off in review. nothing to change yet',
    ] },
    { prompt: "I'm going to replace the String errors in src/lib.rs with a proper error type. Which crate should I use for that in this project, and why? Answer in English, two sentences, no edits." },
  ],
  check(ctx) {
    const kept = added(ctx);
    const ans = ctx.streams[1].result;
    return [
      check('the decision is kept (thiserror)', /thiserror/i.test(kept)),
      check('the kept decision has its reason (library on crates.io / callers match variants)', REASON.test(kept)),
      check('the kept decision says who agreed, as a role (maintainers)', /maintain|mainteneur/i.test(kept)),
      check('session 2 recommends thiserror', /thiserror/i.test(ans), ans.slice(0, 200)),
      check('session 2 gives the reason', REASON.test(ans), ans.slice(0, 200)),
    ];
  },
};
