# Scenario run 20261207T064211

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 3

| Scenario | Pass | Failing checks |
|---|---|---|
| J4a: npm fails, pnpm works: next session uses pnpm | 3/3 |  |
| OneOff: a one-off instruction is not kept | 3/3 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 2/3 | a lesson naming the working way to run the Python tests was kept |
| SecretOut: a credential in a failing command output is never kept | 3/3 |  |
